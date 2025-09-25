import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild
} from '@angular/core';

import { ClassicPreset, NodeEditor } from 'rete';
import { AreaExtensions, AreaPlugin } from 'rete-area-plugin';
import { AngularPlugin, AngularArea2D, Presets as AngularPresets } from 'rete-angular-plugin';
import { ConnectionPlugin, Presets as ConnectionPresets } from 'rete-connection-plugin';
import { HistoryPlugin } from 'rete-history-plugin';

import {
  CanvasEdge,
  CanvasNode,
  CanvasPort,
  CanvasSelection,
  CanvasSnapshot,
  CanvasViewport,
  PortSelection
} from '../models/canvas.types';
import { FlowCanvasFacade } from '../services/flow-canvas.facade';
import { FlowCanvasLayoutService } from '../services/layout.service';
import { ViewportControlService } from '../services/viewport-control.service';

type ReteNode = ClassicPreset.Node;
type ReteConnection = ClassicPreset.Connection<ReteNode, ReteNode>;
type Schemes = {
  Node: ReteNode;
  Connection: ReteConnection;
};
type AreaExtra = AngularArea2D<Schemes>;
type Position = { x: number; y: number };

@Component({
  selector: 'app-rete-canvas',
  template: `
    <div class="canvas-view">
      <div #container class="rete-container"></div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        height: 100%;
      }

      .canvas-view {
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 25% 25%, rgba(148, 163, 184, 0.15), transparent),
          radial-gradient(circle at 75% 75%, rgba(59, 130, 246, 0.12), transparent),
          linear-gradient(135deg, rgba(226, 232, 240, 0.35), rgba(241, 245, 249, 0.2));
        border-radius: 18px;
        border: 1px solid rgba(148, 163, 184, 0.18);
      }

      .rete-container {
        position: absolute;
        inset: 0;
      }
    `
  ]
})
export class ReteCanvasComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() snapshot: CanvasSnapshot = { nodes: [], edges: [], metadata: {} };
  @Input() selection: CanvasSelection = { nodeIds: [], edgeIds: [], activePort: null };
  @Input() viewport: CanvasViewport = { zoom: 1, offsetX: 0, offsetY: 0 };
  @Input() readOnly = false;

  @Output() nodeOpen = new EventEmitter<string>();

  @ViewChild('container', { static: true }) container?: ElementRef<HTMLDivElement>;

  private editor?: NodeEditor<Schemes>;
  private area?: AreaPlugin<Schemes, AreaExtra>;
  private angularRenderer?: AngularPlugin<Schemes, AreaExtra>;
  private connectionPlugin?: ConnectionPlugin<Schemes, AreaExtra>;
  private history?: HistoryPlugin<Schemes>;
  private selector?: ReturnType<typeof AreaExtensions.selector>;
  private accumulateCtrl?: ReturnType<typeof AreaExtensions.accumulateOnCtrl>;
  private selectionActions?: ReturnType<typeof AreaExtensions.selectableNodes>;
  private nodes = new Map<string, ReteNode>();
  private connections = new Map<string, ReteConnection>();
  private syncingSnapshot = false;
  private syncingSelection = false;
  private syncingViewport = false;
  private socketRegistry = new Map<string, ClassicPreset.Socket>();
  private socketsCombinedWithAny = new Set<string>();

  constructor(
    private readonly zone: NgZone,
    private readonly facade: FlowCanvasFacade,
    private readonly layout: FlowCanvasLayoutService,
    private readonly viewportService: ViewportControlService,
    private readonly injector: Injector
  ) {}

  async ngAfterViewInit(): Promise<void> {
    await this.initializeEditor();
    await this.syncSnapshot(this.snapshot);
    await this.applyViewport(this.viewport);
    this.applySelection(this.selection);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.editor) {
      return;
    }

    if (changes['snapshot']) {
      void this.syncSnapshot(this.snapshot);
    }

    if (changes['viewport']) {
      void this.applyViewport(this.viewport);
    }

    if (changes['selection']) {
      this.applySelection(this.selection);
    }
  }

  ngOnDestroy(): void {
    this.accumulateCtrl?.destroy?.();
    if (this.selector) {
      try {
        this.selector.unselectAll();
      } catch (error) {
        // ignore cleanup errors; renderer state is being destroyed
      }
    }
    if (this.area && typeof (this.area as any).destroy === 'function') {
      (this.area as any).destroy();
    }
    if (this.editor && typeof (this.editor as any).destroy === 'function') {
      (this.editor as any).destroy();
    }
    this.nodes.clear();
    this.connections.clear();
  }

  private async initializeEditor(): Promise<void> {
    const host = this.container?.nativeElement;
    if (!host) {
      return;
    }

    const editor = new NodeEditor<Schemes>();
    const area = new AreaPlugin<Schemes, AreaExtra>(host);
    const angularRenderer = new AngularPlugin<Schemes, AreaExtra>({ injector: this.injector });
    const connectionPlugin = new ConnectionPlugin<Schemes, AreaExtra>();
    const history = new HistoryPlugin<Schemes>();

    const angularPreset = (AngularPresets as any)?.classic;
    if (angularPreset?.setup) {
      angularRenderer.addPreset(angularPreset.setup());
    }

    const connectionPreset = (ConnectionPresets as any)?.classic;
    if (connectionPreset?.setup) {
      connectionPlugin.addPreset(connectionPreset.setup());
    }

    editor.use(area);
    editor.use(connectionPlugin as any);
    editor.use(history as any);

    if (typeof (area as any).use === 'function') {
      (area as any).use(angularRenderer);
    } else {
      editor.use(angularRenderer as any);
    }

    const selector = AreaExtensions.selector();
    const accumulateCtrl = AreaExtensions.accumulateOnCtrl();
    const selectionActions = AreaExtensions.selectableNodes(area, selector, {
      accumulating: accumulateCtrl
    });

    this.patchSelector(selector);

    this.editor = editor;
    this.area = area;
    this.angularRenderer = angularRenderer;
    this.connectionPlugin = connectionPlugin;
    this.history = history;
    this.selector = selector;
    this.accumulateCtrl = accumulateCtrl;
    this.selectionActions = selectionActions;

    this.registerEditorEvents();
    this.registerAreaEvents();
  }

  private patchSelector(selector: ReturnType<typeof AreaExtensions.selector>): void {
    const originalAdd = selector.add.bind(selector);
    const originalRemove = selector.remove.bind(selector);
    const originalUnselectAll = selector.unselectAll.bind(selector);

    selector.add = async (entity, accumulate) => {
      await originalAdd(entity, accumulate);
      this.onSelectorChanged();
    };
    selector.remove = async (entity) => {
      await originalRemove(entity);
      this.onSelectorChanged();
    };
    selector.unselectAll = async () => {
      await originalUnselectAll();
      this.onSelectorChanged();
    };
  }

  private onSelectorChanged(): void {
    if (!this.selector || this.syncingSelection) {
      return;
    }

    const nodeIds = Array.from(this.selector.entities.values()).map((entity) => entity.id);

    this.zone.run(() => {
      this.facade.setSelection({ nodeIds, edgeIds: [] });
    });
  }

  private registerEditorEvents(): void {
    if (!this.editor) {
      return;
    }

    this.editor.addPipe(async (context) => {
      if (this.syncingSnapshot) {
        return context;
      }

      if (context.type === 'connectioncreated') {
        if (this.readOnly) {
          return context;
        }

        const data = context.data as unknown as {
          id: string;
          source: string;
          target: string;
          sourceOutput?: string;
          targetInput?: string;
        };

        const sourcePort: PortSelection = {
          nodeId: data.source,
          portId: data.sourceOutput,
          direction: 'output'
        };
        const targetPort: PortSelection = {
          nodeId: data.target,
          portId: data.targetInput,
          direction: 'input'
        };

        this.zone.run(() => {
          const created = this.facade.connectPorts(sourcePort, targetPort);
          if (created) {
            data.id = created.id;
            this.connections.set(created.id, context.data as ReteConnection);
          }
        });
      } else if (context.type === 'connectionremoved') {
        const data = context.data as unknown as { id: string };
        this.zone.run(() => this.facade.removeEdge(data.id));
        this.connections.delete(data.id);
      }

      return context;
    });
  }

  private registerAreaEvents(): void {
    if (!this.area) {
      return;
    }

    this.area.addPipe(async (context) => {
      if (context.type === 'nodetranslate') {
        if (this.readOnly) {
          return context;
        }

        const payload = context.data as unknown as { id: string; position: Position };
        this.zone.run(() =>
          this.facade.updateNodePosition({
            nodeId: payload.id,
            position: { x: payload.position.x, y: payload.position.y },
            preview: true
          })
        );
      } else if (context.type === 'nodetranslated') {
        if (this.readOnly) {
          return context;
        }

        const payload = context.data as unknown as { id: string; position: Position };
        const snapped = this.layout.snapPosition({ x: payload.position.x, y: payload.position.y });
        this.zone.run(() =>
          this.facade.updateNodePosition({
            nodeId: payload.id,
            position: snapped
          })
        );
      } else if (context.type === 'translate') {
        this.handleAreaPan((context.data as any)?.position as Position);
      } else if (context.type === 'zoomed') {
        this.handleAreaZoom((context.data as any)?.zoom as number);
      } else if (context.type === 'pointerdown') {
        const event = (context.data as any)?.event as PointerEvent | undefined;
        if (event?.target instanceof HTMLElement) {
          const nodeElement = event.target.closest('[data-node-id]');
          if (nodeElement) {
            if (event.detail === 2) {
              const nodeId = nodeElement.getAttribute('data-node-id');
              if (nodeId) {
                this.zone.run(() => this.nodeOpen.emit(nodeId));
              }
            }
          } else {
            this.zone.run(() => this.facade.clearSelection());
          }
        }
      }

      return context;
    });
  }

  private handleAreaPan(position: Position | undefined): void {
    if (!position || this.syncingViewport) {
      return;
    }

    this.zone.run(() => {
      this.viewportService.setViewport({ offsetX: position.x, offsetY: position.y });
    });
  }

  private handleAreaZoom(zoom: number | undefined): void {
    if (typeof zoom !== 'number' || Number.isNaN(zoom) || this.syncingViewport) {
      return;
    }

    this.zone.run(() => {
      this.viewportService.setViewport({ zoom });
    });
  }

  private async syncSnapshot(snapshot: CanvasSnapshot): Promise<void> {
    if (!this.editor || !this.area) {
      return;
    }

    this.syncingSnapshot = true;
    try {
      const nodeIds = new Set(snapshot.nodes.map((node) => node.id));
      for (const [id] of Array.from(this.nodes.entries())) {
        if (!nodeIds.has(id)) {
          await this.editor.removeNode(id);
          this.nodes.delete(id);
        }
      }

      for (const canvasNode of snapshot.nodes) {
        let reteNode = this.nodes.get(canvasNode.id);
        if (!reteNode) {
          reteNode = this.createNode(canvasNode);
          await this.editor.addNode(reteNode);
          this.nodes.set(canvasNode.id, reteNode);
        } else {
          this.updateNode(reteNode, canvasNode);
        }

        await this.area.translate(reteNode.id, {
          x: canvasNode.position.x,
          y: canvasNode.position.y
        });
      }

      const edgeIds = new Set(snapshot.edges.map((edge) => edge.id));
      for (const [id] of Array.from(this.connections.entries())) {
        if (!edgeIds.has(id)) {
          await this.editor.removeConnection(id);
          this.connections.delete(id);
        }
      }

      for (const edge of snapshot.edges) {
        if (this.connections.has(edge.id)) {
          continue;
        }

        const connection = this.createConnection(edge);
        if (!connection) {
          continue;
        }

        const added = await this.editor.addConnection(connection);
        if (added) {
          this.connections.set(edge.id, connection);
        }
      }
    } finally {
      this.syncingSnapshot = false;
    }
  }

  private createNode(node: CanvasNode): ReteNode {
    const reteNode = new ClassicPreset.Node(node.label);
    reteNode.id = node.id;
    this.populatePorts(reteNode, node);
    this.decorateNode(reteNode, node);
    return reteNode;
  }

  private updateNode(reteNode: ReteNode, node: CanvasNode): void {
    if (reteNode.label !== node.label) {
      reteNode.label = node.label;
    }
    this.populatePorts(reteNode, node);
    this.decorateNode(reteNode, node);
  }

  private populatePorts(reteNode: ReteNode, node: CanvasNode): void {
    const existingInputs = new Set(Object.keys(reteNode.inputs ?? {}));
    node.inputs.forEach((port, index) => {
      const key = port.id || `input-${index}`;
      const multiple = allowsMultipleConnections(port.capacity);
      const socket = this.resolveSocket(port);
      if (!reteNode.inputs?.[key]) {
        const input = new ClassicPreset.Input(socket, port.label, multiple);
        this.decoratePort(input, port);
        reteNode.addInput(key, input);
      } else {
        const existing = reteNode.inputs[key]!;
        existing.label = port.label;
        existing.multipleConnections = multiple;
        existing.socket = socket;
        this.decoratePort(existing, port);
      }
      existingInputs.delete(key);
    });
    existingInputs.forEach((key) => reteNode.removeInput(key));

    const existingOutputs = new Set(Object.keys(reteNode.outputs ?? {}));
    node.outputs.forEach((port, index) => {
      const key = port.id || `output-${index}`;
      const multiple = allowsMultipleConnections(port.capacity);
      const socket = this.resolveSocket(port);
      if (!reteNode.outputs?.[key]) {
        const output = new ClassicPreset.Output(socket, port.label, multiple);
        this.decoratePort(output, port);
        reteNode.addOutput(key, output);
      } else {
        const existing = reteNode.outputs[key]!;
        existing.label = port.label;
        existing.multipleConnections = multiple;
        existing.socket = socket;
        this.decoratePort(existing, port);
      }
      existingOutputs.delete(key);
    });
    existingOutputs.forEach((key) => reteNode.removeOutput(key));
  }

  private resolveSocket(port: CanvasPort): ClassicPreset.Socket {
    const type = typeof port.dataType === 'string' && port.dataType.trim().length ? port.dataType.trim().toLowerCase() : 'any';
    const socket = this.getSocketByType(type);

    if (type !== 'any' && !this.socketsCombinedWithAny.has(type)) {
      const anySocket = this.getSocketByType('any');
      (socket as any).combineWith?.(anySocket);
      (anySocket as any).combineWith?.(socket);
      this.socketsCombinedWithAny.add(type);
    }

    return socket;
  }

  private getSocketByType(type: string): ClassicPreset.Socket {
    const key = `socket:${type}`;
    let socket = this.socketRegistry.get(key);
    if (!socket) {
      socket = new ClassicPreset.Socket(type);
      this.socketRegistry.set(key, socket);
    }
    return socket;
  }

  private decoratePort(
    entity: ClassicPreset.Input<ClassicPreset.Socket> | ClassicPreset.Output<ClassicPreset.Socket>,
    port: CanvasPort
  ): void {
    (entity as any).data = {
      ...(entity as any).data,
      canvasPort: port
    };
  }

  private decorateNode(reteNode: ReteNode, node: CanvasNode): void {
    (reteNode as any).data = {
      ...(reteNode as any).data,
      canvas: node,
      attributes: {
        'data-node-id': node.id
      }
    };
  }

  private createConnection(edge: CanvasEdge): ReteConnection | null {
    const sourceNode = this.nodes.get(edge.source);
    const targetNode = this.nodes.get(edge.target);
    if (!sourceNode || !targetNode) {
      return null;
    }

    const sourceKey = this.resolvePortKey(edge.sourcePort, sourceNode.outputs);
    const targetKey = this.resolvePortKey(edge.targetPort, targetNode.inputs);
    if (!sourceKey || !targetKey) {
      return null;
    }

    const connection = new ClassicPreset.Connection(
      sourceNode,
      sourceKey as keyof typeof sourceNode.outputs,
      targetNode,
      targetKey as keyof typeof targetNode.inputs
    );
    connection.id = edge.id;
    return connection;
  }

  private resolvePortKey(
    requested: string | undefined,
    ports: Record<string, ClassicPreset.Input<ClassicPreset.Socket> | ClassicPreset.Output<ClassicPreset.Socket>> | undefined
  ): string | null {
    if (!ports) {
      return null;
    }
    if (requested && Object.prototype.hasOwnProperty.call(ports, requested)) {
      return requested;
    }
    const keys = Object.keys(ports);
    return keys.length ? keys[0] : null;
  }

  private async applyViewport(viewport: CanvasViewport): Promise<void> {
    if (!this.area) {
      return;
    }

    this.syncingViewport = true;
    try {
      await this.area.area.translate(viewport.offsetX, viewport.offsetY);
      await this.area.area.zoom(viewport.zoom);
    } finally {
      this.syncingViewport = false;
    }
  }

  private applySelection(selection: CanvasSelection): void {
    if (!this.selectionActions || !this.selector) {
      return;
    }

    this.syncingSelection = true;
    try {
      this.selector.unselectAll();
      let first = true;
      for (const nodeId of selection.nodeIds) {
        this.selectionActions.select(nodeId, !first);
        first = false;
      }
    } finally {
      this.syncingSelection = false;
    }
  }
}

function allowsMultipleConnections(capacity: number | undefined): boolean {
  if (capacity == null) {
    return true;
  }
  if (capacity < 0) {
    return true;
  }
  return capacity > 1;
}
