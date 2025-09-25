import { Injectable, Type, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { Store } from '@ngrx/store';

import { FlowConnection, FlowNode, FlowNodeIO } from '../canvas/flow-types';
import {
  NODE_TEMPLATES,
  NodeTemplate,
  buildDefaultFlow,
  getDefaultNodeData
} from '../templates/node-templates';
import { AppState, CatalogNodeDescriptor, CatalogPortDescriptor } from '../../../../../store/app.state';
import * as CatalogSelectors from '../../../../../store/selectors/catalog.selectors';
import * as CatalogActions from '../../../../../store/actions/catalog.actions';
import { DataNodeComponent } from '../nodes/data-node.component';
import { IndicatorNodeComponent } from '../nodes/indicator-node.component';
import { ConditionNodeComponent } from '../nodes/condition-node.component';
import { ActionNodeComponent } from '../nodes/action-node.component';
import { UtilityNodeComponent } from '../nodes/utility-node.component';
import { SubgraphNodeComponent } from '../nodes/subgraph-node.component';

@Injectable({ providedIn: 'root' })
export class NodeFactoryService {
  private readonly store = inject(Store<AppState>);
  private readonly templatesSubject = new BehaviorSubject<NodeTemplate[]>(NODE_TEMPLATES);

  readonly templates$ = this.templatesSubject.asObservable();

  private readonly componentRegistry: Record<string, Type<unknown>> = {
    'data-node': DataNodeComponent,
    data: DataNodeComponent,
    datanodecomponent: DataNodeComponent,
    'data-node-component': DataNodeComponent,
    'indicator-node': IndicatorNodeComponent,
    indicator: IndicatorNodeComponent,
    indicatornodecomponent: IndicatorNodeComponent,
    'indicator-node-component': IndicatorNodeComponent,
    'condition-node': ConditionNodeComponent,
    condition: ConditionNodeComponent,
    conditionnodecomponent: ConditionNodeComponent,
    'condition-node-component': ConditionNodeComponent,
    'action-node': ActionNodeComponent,
    action: ActionNodeComponent,
    actionnodecomponent: ActionNodeComponent,
    'action-node-component': ActionNodeComponent,
    'utility-node': UtilityNodeComponent,
    utility: UtilityNodeComponent,
    utilitynodecomponent: UtilityNodeComponent,
    'utility-node-component': UtilityNodeComponent,
    'subgraph-node': SubgraphNodeComponent,
    subgraph: SubgraphNodeComponent,
    subgraphnodecomponent: SubgraphNodeComponent,
    'subgraph-node-component': SubgraphNodeComponent
  };

  constructor() {
    this.store
      .select(CatalogSelectors.selectCatalogNodes)
      .pipe(
        map(descriptors => this.mergeWithFallback(descriptors)),
        distinctUntilChanged((previous, current) => this.templatesEqual(previous, current))
      )
      .subscribe(templates => this.templatesSubject.next(templates));

    // Attempt to hydrate the catalog immediately; duplicate requests are deduplicated by effects
    this.store.dispatch(CatalogActions.loadCatalog({ force: false }));
  }

  getCurrentTemplates(): NodeTemplate[] {
    return this.templatesSubject.value;
  }

  getTemplateById(id: string | null | undefined): NodeTemplate | undefined {
    if (!id) {
      return undefined;
    }
    return this.getCurrentTemplates().find(template => template.id === id);
  }

  getTemplateByType(type: string | null | undefined): NodeTemplate | undefined {
    if (!type) {
      return undefined;
    }
    return this.getCurrentTemplates().find(template => template.type === type);
  }

  buildDefaultFlow(
    generateId: () => string,
    currentAsset: string = 'BTC/USD',
    currentTimeframe: string = '1h'
  ): { nodes: FlowNode[]; connections: FlowConnection[] } {
    return buildDefaultFlow(generateId, this.getCurrentTemplates(), currentAsset, currentTimeframe);
  }

  ensureCatalogForNodeIds(nodeIds: string[]): void {
    if (!nodeIds || nodeIds.length === 0) {
      return;
    }
    this.store.dispatch(CatalogActions.ensureCatalogEntries({ nodeIds }));
  }

  hydrateNodes(nodes: any[] | undefined | null): FlowNode[] {
    if (!Array.isArray(nodes)) {
      return [];
    }
    return nodes.map(node => this.hydrateNode(node));
  }

  hydrateNode(node: any): FlowNode {
    const template = this.resolveTemplateForNode(node);
    const type = (template?.type ?? node?.type ?? 'utility') as FlowNode['type'];
    const defaultData = template?.defaultData ?? getDefaultNodeData(type);
    const inputs = this.mergePorts(node?.inputs, template?.inputs);
    const outputs = this.mergePorts(node?.outputs, template?.outputs);

    return {
      id: node?.id ?? this.generateNodeId(),
      type,
      position: node?.position ?? { x: 0, y: 0 },
      data: { ...defaultData, ...(node?.data || {}) },
      connections: node?.connections ?? [],
      selected: node?.selected ?? false,
      label: node?.label ?? template?.label ?? type,
      description: node?.description ?? template?.description,
      inputs,
      outputs,
      locked: node?.locked ?? false,
      hidden: node?.hidden ?? false,
      customColor: node?.customColor ?? template?.metadata?.['customColor'],
      notes: node?.notes
    };
  }

  createNodeFromTemplate(
    template: NodeTemplate,
    position: { x: number; y: number },
    overrides: Partial<FlowNode> = {}
  ): FlowNode {
    const base: FlowNode = {
      id: this.generateNodeId(),
      type: template.type,
      position,
      data: { ...template.defaultData },
      connections: [],
      label: template.label,
      description: template.description,
      inputs: this.clonePorts(template.inputs) ?? [],
      outputs: this.clonePorts(template.outputs) ?? []
    };

    return {
      ...base,
      ...overrides,
      id: overrides.id ?? base.id,
      type: overrides.type ?? base.type,
      position: overrides.position ?? base.position,
      data: { ...base.data, ...(overrides.data || {}) },
      connections: overrides.connections ?? base.connections,
      label: overrides.label ?? base.label,
      description: overrides.description ?? base.description,
      inputs: overrides.inputs ?? base.inputs,
      outputs: overrides.outputs ?? base.outputs
    };
  }

  createNodeFromType(type: string, position: { x: number; y: number }, overrides: Partial<FlowNode> = {}): FlowNode {
    const template = this.getTemplateByType(type) ?? this.getCurrentTemplates()[0];
    if (template) {
      return this.createNodeFromTemplate(template, position, overrides);
    }

    const fallback: FlowNode = {
      id: this.generateNodeId(),
      type: type as FlowNode['type'],
      position,
      data: getDefaultNodeData(type as FlowNode['type']),
      connections: [],
      label: type,
      inputs: [],
      outputs: []
    };

    return {
      ...fallback,
      ...overrides,
      id: overrides.id ?? fallback.id,
      position: overrides.position ?? fallback.position,
      data: { ...fallback.data, ...(overrides.data || {}) },
      connections: overrides.connections ?? fallback.connections,
      label: overrides.label ?? fallback.label,
      inputs: overrides.inputs ?? fallback.inputs,
      outputs: overrides.outputs ?? fallback.outputs
    };
  }

  private mergeWithFallback(descriptors: CatalogNodeDescriptor[] | undefined | null): NodeTemplate[] {
    if (!descriptors || descriptors.length === 0) {
      return NODE_TEMPLATES;
    }

    const dynamicTemplates = descriptors.map(descriptor => this.mapDescriptorToTemplate(descriptor));
    const merged = new Map<string, NodeTemplate>();

    for (const template of NODE_TEMPLATES) {
      merged.set(template.id || template.type, template);
    }

    for (const template of dynamicTemplates) {
      merged.set(template.id || template.type, template);
    }

    return Array.from(merged.values());
  }

  private mapDescriptorToTemplate(descriptor: CatalogNodeDescriptor): NodeTemplate {
    const fallback =
      NODE_TEMPLATES.find((template: any) => template.id === descriptor.id) ||
      NODE_TEMPLATES.find((template: any) => template.type === (descriptor.type as FlowNode['type']));

    const type = (descriptor.type || fallback?.type || 'utility') as FlowNode['type'];
    const componentKey = descriptor.component || fallback?.componentKey || descriptor.type;

    const inputs = this.convertPorts(descriptor.inputs || descriptor.ports || [], 'input', fallback?.inputs);
    const outputs = this.convertPorts(descriptor.outputs || descriptor.ports || [], 'output', fallback?.outputs);

    return {
      id: descriptor.id || fallback?.id || type,
      type,
      label: descriptor.label || fallback?.label || type,
      description: descriptor.description || fallback?.description || '',
      icon: descriptor.icon || fallback?.icon || 'pi pi-cog',
      category: (descriptor.category as NodeTemplate['category']) || fallback?.category || 'utility',
      defaultData: descriptor.defaultConfig || fallback?.defaultData || getDefaultNodeData(type),
      inputs,
      outputs,
      tags: descriptor.tags || fallback?.tags,
      difficulty: (descriptor.metadata?.['difficulty'] as NodeTemplate['difficulty']) || fallback?.difficulty,
      usageCount: descriptor.metadata?.['usageCount'] ?? fallback?.usageCount,
      isOfficial: descriptor.metadata?.['isOfficial'] ?? fallback?.isOfficial ?? true,
      createdAt: descriptor.metadata?.['createdAt'] ?? fallback?.createdAt,
      updatedAt: descriptor.metadata?.['updatedAt'] ?? fallback?.updatedAt,
      componentKey,
      component: this.resolveComponent(componentKey),
      metadata: { ...fallback?.metadata, ...descriptor.metadata }
    };
  }

  private convertPorts(
    ports: (CatalogPortDescriptor | FlowNodeIO)[] | undefined,
    direction: 'input' | 'output',
    fallback?: FlowNodeIO[]
  ): FlowNodeIO[] {
    if (!ports || ports.length === 0) {
      return fallback ? this.clonePorts(fallback) ?? [] : [];
    }

    const normalized = ports
      .map(port => this.toFlowNodeIO(port, direction))
      .filter((port): port is FlowNodeIO => !!port && port.type === direction);

    if (normalized.length === 0 && fallback) {
      return this.clonePorts(fallback) ?? [];
    }

    return normalized;
  }

  private mergePorts(current: FlowNodeIO[] | undefined, fallback?: FlowNodeIO[]): FlowNodeIO[] {
    if (current && current.length > 0) {
      return this.clonePorts(current) ?? [];
    }
    if (fallback && fallback.length > 0) {
      return this.clonePorts(fallback) ?? [];
    }
    return [];
  }

  private toFlowNodeIO(port: CatalogPortDescriptor | FlowNodeIO, fallbackDirection: 'input' | 'output'): FlowNodeIO | null {
    if (!port) {
      return null;
    }

    if ((port as FlowNodeIO).type) {
      const existing = port as FlowNodeIO;
      return { ...existing };
    }

    const descriptor = port as CatalogPortDescriptor;
    const type = (descriptor.direction as FlowNodeIO['type']) || fallbackDirection;

    return {
      id: descriptor.id || `${type}-${Math.random().toString(36).slice(2, 8)}`,
      label: descriptor.label || descriptor.id || type,
      type,
      dataType: descriptor.dataType,
      required: descriptor.required,
      connected: false
    };
  }

  private clonePorts(ports?: FlowNodeIO[]): FlowNodeIO[] | undefined {
    return ports ? ports.map(port => ({ ...port })) : undefined;
  }

  private resolveComponent(key: string | undefined): Type<unknown> | undefined {
    if (!key) {
      return undefined;
    }

    const normalizedKey = key.toLowerCase();
    return this.componentRegistry[key] || this.componentRegistry[normalizedKey];
  }

  private resolveTemplateForNode(node: any): NodeTemplate | undefined {
    return (
      this.getTemplateById(
        node?.definitionId ||
        node?.definition_id ||
        node?.catalogId ||
        node?.catalog_id ||
        node?.templateId ||
        node?.template_id
      ) ||
      this.getTemplateByType(node?.nodeType || node?.type)
    );
  }

  private templatesEqual(previous: NodeTemplate[], current: NodeTemplate[]): boolean {
    if (previous === current) {
      return true;
    }
    if (!previous || !current || previous.length !== current.length) {
      return false;
    }

    for (let i = 0; i < previous.length; i++) {
      const prevSignature = this.buildTemplateSignature(previous[i]);
      const currentSignature = this.buildTemplateSignature(current[i]);
      if (prevSignature !== currentSignature) {
        return false;
      }
    }

    return true;
  }

  private buildTemplateSignature(template: NodeTemplate): string {
    const base = {
      id: template.id,
      type: template.type,
      label: template.label,
      description: template.description,
      icon: template.icon,
      category: template.category,
      updatedAt: template.updatedAt,
      componentKey: template.componentKey,
      inputs: (template.inputs || []).map(port => ({
        id: port.id,
        label: port.label,
        type: port.type,
        dataType: port.dataType,
        required: port.required
      })),
      outputs: (template.outputs || []).map(port => ({
        id: port.id,
        label: port.label,
        type: port.type,
        dataType: port.dataType,
        required: port.required
      })),
      metadataVersion: template.metadata?.['version'],
      metadataUpdatedAt: template.metadata?.['updatedAt'],
      metadataDigest: template.metadata ? JSON.stringify(template.metadata) : null,
      defaultDataDigest: template.defaultData ? JSON.stringify(template.defaultData) : null
    };

    return JSON.stringify(base);
  }

  private generateNodeId(): string {
    return `node-${Math.random().toString(36).slice(2, 11)}`;
  }
}
