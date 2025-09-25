import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DraggablePanelDirective } from '../flow-canvas/directives/draggable-panel.directive';
import { FlowNode, FlowConnection } from '../flow-canvas/canvas/flow-types';

export interface NodeGroup {
  id: string;
  name: string;
  nodes: string[];
  collapsed: boolean;
  color?: string;
}

export interface OutlineNode {
  id: string;
  label: string;
  type: FlowNode['type'];
  level: number;
  parentGroup?: string;
  visible: boolean;
  locked: boolean;
  selected: boolean;
}

@Component({
  selector: 'app-outline-panel',
  standalone: true,
  imports: [CommonModule, DraggablePanelDirective],
  template: `
    <div class="outline-panel" appDraggablePanel dragRootSelector=".builder-canvas-area" dragHandleSelector=".panel-header" storageKey="outlinePanelPos">
      <div class="panel-header">
        <h3>Strategy Outline</h3>
        <div class="header-actions">
          <button type="button" class="btn-icon" (click)="toggleAllGroups()" title="Toggle all groups">
            <i class="pi pi-sitemap"></i>
          </button>
          <button type="button" class="btn-icon" (click)="createGroup()" title="Create new group">
            <i class="pi pi-plus"></i>
          </button>
        </div>
      </div>

      <div class="panel-content">
        <!-- Groups Section -->
        <div class="section">
          <div class="section-header">
            <h4>Groups</h4>
            <button type="button" class="btn-text" (click)="createGroup()">+ New</button>
          </div>
          <div class="groups-list">
            <div class="group-item" *ngFor="let group of groups" [class.selected]="selectedGroupId === group.id">
              <div class="group-header" (click)="selectGroup(group.id)" (keydown.enter)="selectGroup(group.id)" (keydown.space)="$event.preventDefault(); selectGroup(group.id)" tabindex="0" role="button" [attr.aria-label]="'Select group ' + group.name">
                <button type="button" class="btn-icon" (click)="$event.stopPropagation(); toggleGroup(group.id)" title="Toggle group">
                  <i class="pi" [class]="group.collapsed ? 'pi-chevron-right' : 'pi-chevron-down'"></i>
                </button>
                <span class="group-name">{{ group.name }}</span>
                <span class="group-count">({{ group.nodes.length }})</span>
                <div class="group-actions">
                  <button type="button" class="btn-icon" (click)="$event.stopPropagation(); editGroup(group.id)" title="Edit group">
                    <i class="pi pi-pencil"></i>
                  </button>
                  <button type="button" class="btn-icon" (click)="$event.stopPropagation(); deleteGroup(group.id)" title="Delete group">
                    <i class="pi pi-trash"></i>
                  </button>
                </div>
              </div>
              <div class="group-nodes" *ngIf="!group.collapsed">
                <div class="outline-node" *ngFor="let nodeId of group.nodes" 
                     [class.selected]="getNodeById(nodeId)?.selected"
                     [class.locked]="getNodeById(nodeId)?.locked"
                     [class.hidden]="!getNodeById(nodeId)?.visible">
                  <button type="button" class="node-item" (click)="selectNode(nodeId)">
                    <i class="pi" [class]="getNodeIcon(getNodeById(nodeId))"></i>
                    <span class="node-label">{{ getNodeById(nodeId)?.label || 'Unknown' }}</span>
                    <span class="node-type">{{ getNodeById(nodeId)?.type }}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Ungrouped Nodes -->
        <div class="section">
          <div class="section-header">
            <h4>Ungrouped Nodes</h4>
            <button type="button" class="btn-text" (click)="selectAllUngrouped()">Select All</button>
          </div>
          <div class="nodes-list">
            <div class="outline-node" *ngFor="let node of ungroupedNodes" 
                 [class.selected]="node.selected"
                 [class.locked]="node.locked"
                 [class.hidden]="!node.visible">
              <button type="button" class="node-item" (click)="selectNode(node.id)">
                <i class="pi" [class]="getNodeIcon(node)"></i>
                <span class="node-label">{{ node.label || 'Unnamed' }}</span>
                <span class="node-type">{{ node.type }}</span>
              </button>
              <div class="node-actions">
                <button type="button" class="btn-icon" (click)="$event.stopPropagation(); addToGroup(node.id)" title="Add to group">
                  <i class="pi pi-folder-plus"></i>
                </button>
                <button type="button" class="btn-icon" (click)="$event.stopPropagation(); toggleNodeVisibility(node.id)" title="Toggle visibility">
                  <i class="pi" [class]="node.visible ? 'pi-eye' : 'pi-eye-slash'"></i>
                </button>
                <button type="button" class="btn-icon" (click)="$event.stopPropagation(); toggleNodeLock(node.id)" title="Toggle lock">
                  <i class="pi" [class]="node.locked ? 'pi-lock' : 'pi-lock-open'"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .outline-panel {
      width: 300px;
      height: 100%;
      background: var(--theme-bg-elevated);
      border-left: 1px solid var(--theme-border-primary);
      display: flex;
      flex-direction: column;
    }

    .panel-header {
      padding: var(--space-4);
      border-bottom: 1px solid var(--theme-border-primary);
      background: var(--theme-bg-secondary);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .panel-header h3 {
      margin: 0;
      font-size: var(--font-size-base);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .header-actions {
      display: flex;
      gap: var(--space-2);
    }

    .btn-icon {
      width: 28px;
      height: 28px;
      border: none;
      background: transparent;
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--theme-text-secondary);
      transition: all 0.2s;
    }

    .btn-icon:hover {
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-primary);
    }

    .panel-content {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-3);
    }

    .section {
      margin-bottom: var(--space-6);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-3);
      padding-bottom: var(--space-2);
      border-bottom: 1px solid var(--theme-border-secondary);
    }

    .section-header h4 {
      margin: 0;
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--theme-text-primary);
    }

    .btn-text {
      background: transparent;
      border: none;
      color: var(--primary-600);
      font-size: var(--font-size-xs);
      cursor: pointer;
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      transition: background-color 0.2s;
    }

    .btn-text:hover {
      background: var(--theme-bg-tertiary);
    }

    .groups-list, .nodes-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .group-item {
      border: 1px solid var(--theme-border-secondary);
      border-radius: var(--radius-md);
      background: var(--theme-bg-primary);
    }

    .group-item.selected {
      border-color: var(--primary-500);
      background: var(--primary-50);
    }

    .group-header {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-3);
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .group-header:hover {
      background: var(--theme-bg-tertiary);
    }

    .group-name {
      flex: 1;
      font-size: var(--font-size-sm);
      font-weight: 500;
      color: var(--theme-text-primary);
    }

    .group-count {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
    }

    .group-actions {
      display: flex;
      gap: var(--space-1);
      opacity: 0;
      transition: opacity 0.2s;
    }

    .group-item:hover .group-actions {
      opacity: 1;
    }

    .group-nodes {
      padding: var(--space-2) var(--space-3);
      border-top: 1px solid var(--theme-border-secondary);
      background: var(--theme-bg-secondary);
    }

    .outline-node {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      transition: background-color 0.2s;
    }

    .outline-node:hover {
      background: var(--theme-bg-tertiary);
    }

    .outline-node.selected {
      background: var(--primary-100);
    }

    .outline-node.locked {
      opacity: 0.6;
    }

    .outline-node.hidden {
      opacity: 0.4;
    }

    .node-item {
      flex: 1;
      display: flex;
      align-items: center;
      gap: var(--space-2);
      background: transparent;
      border: none;
      padding: 0;
      cursor: pointer;
      text-align: left;
      color: var(--theme-text-primary);
    }

    .node-item i {
      font-size: 12px;
      color: var(--theme-text-secondary);
      min-width: 16px;
    }

    .node-label {
      flex: 1;
      font-size: var(--font-size-sm);
      font-weight: 500;
    }

    .node-type {
      font-size: var(--font-size-xs);
      color: var(--theme-text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .node-actions {
      display: flex;
      gap: var(--space-1);
      opacity: 0;
      transition: opacity 0.2s;
    }

    .outline-node:hover .node-actions {
      opacity: 1;
    }
  `]
})
export class OutlinePanelComponent implements OnChanges {
  @Input() nodes: FlowNode[] = [];
  @Input() connections: FlowConnection[] = [];
  @Output() nodeSelected = new EventEmitter<string>();
  @Output() groupCreated = new EventEmitter<NodeGroup>();
  @Output() groupUpdated = new EventEmitter<NodeGroup>();
  @Output() groupDeleted = new EventEmitter<string>();
  @Output() nodeGrouped = new EventEmitter<{ nodeId: string; groupId: string }>();
  @Output() nodeUngrouped = new EventEmitter<string>();
  @Output() nodeVisibilityToggled = new EventEmitter<string>();
  @Output() nodeLockToggled = new EventEmitter<string>();

  groups: NodeGroup[] = [];
  selectedGroupId: string | null = null;
  ungroupedNodes: OutlineNode[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['nodes'] || changes['connections']) {
      this.updateOutline();
    }
  }

  private updateOutline(): void {
    // Create default groups based on node types
    if (this.groups.length === 0) {
      this.groups = [
        { id: 'data', name: 'Data Sources', nodes: [], collapsed: false },
        { id: 'analysis', name: 'Technical Analysis', nodes: [], collapsed: false },
        { id: 'logic', name: 'Logic & Conditions', nodes: [], collapsed: false },
        { id: 'actions', name: 'Trading Actions', nodes: [], collapsed: false },
        { id: 'utilities', name: 'Utilities', nodes: [], collapsed: false }
      ];
    }

    // Reset group nodes
    this.groups.forEach(group => group.nodes = []);

    // Categorize nodes by type
    this.nodes.forEach(node => {
      const group = this.groups.find(g => g.id === node.type);
      if (group) {
        group.nodes.push(node.id);
      }
    });

    // Create ungrouped nodes list
    this.ungroupedNodes = this.nodes.map(node => ({
      id: node.id,
      label: node.label || 'Unnamed',
      type: node.type,
      level: 0,
      visible: !node.hidden,
      locked: !!node.locked,
      selected: !!node.selected
    }));
  }

  selectGroup(groupId: string): void {
    this.selectedGroupId = this.selectedGroupId === groupId ? null : groupId;
  }

  toggleGroup(groupId: string): void {
    const group = this.groups.find(g => g.id === groupId);
    if (group) {
      group.collapsed = !group.collapsed;
    }
  }

  toggleAllGroups(): void {
    const allCollapsed = this.groups.every(g => g.collapsed);
    this.groups.forEach(group => group.collapsed = !allCollapsed);
  }

  createGroup(): void {
    const newGroup: NodeGroup = {
      id: 'group_' + Date.now(),
      name: 'New Group',
      nodes: [],
      collapsed: false
    };
    this.groups.push(newGroup);
    this.groupCreated.emit(newGroup);
  }

  editGroup(groupId: string): void {
    const group = this.groups.find(g => g.id === groupId);
    if (group) {
      const newName = prompt('Enter group name:', group.name);
      if (newName && newName.trim()) {
        group.name = newName.trim();
        this.groupUpdated.emit(group);
      }
    }
  }

  deleteGroup(groupId: string): void {
    const group = this.groups.find(g => g.id === groupId);
    if (group && confirm(`Delete group "${group.name}"?`)) {
      this.groups = this.groups.filter(g => g.id !== groupId);
      this.groupDeleted.emit(groupId);
    }
  }

  selectNode(nodeId: string): void {
    this.nodeSelected.emit(nodeId);
  }

  selectAllUngrouped(): void {
    // Implementation for selecting all ungrouped nodes
    console.log('Select all ungrouped nodes');
  }

  addToGroup(nodeId: string): void {
    if (this.selectedGroupId) {
      this.nodeGrouped.emit({ nodeId, groupId: this.selectedGroupId });
    } else {
      // Show group selection dialog
      const groupId = prompt('Enter group ID to add node to:');
      if (groupId) {
        this.nodeGrouped.emit({ nodeId, groupId });
      }
    }
  }

  toggleNodeVisibility(nodeId: string): void {
    this.nodeVisibilityToggled.emit(nodeId);
  }

  toggleNodeLock(nodeId: string): void {
    this.nodeLockToggled.emit(nodeId);
  }

  getNodeById(nodeId: string): OutlineNode | undefined {
    return this.ungroupedNodes.find(n => n.id === nodeId);
  }

  getNodeIcon(node: OutlineNode | undefined): string {
    if (!node) return 'pi pi-circle';
    switch (node.type) {
      case 'data': return 'pi pi-database';
      case 'indicator': return 'pi pi-chart-line';
      case 'condition': return 'pi pi-sitemap';
      case 'action': return 'pi pi-play';
      case 'utility': return 'pi pi-cog';
      case 'subgraph': return 'pi pi-box';
      default: return 'pi pi-circle';
    }
  }
}
