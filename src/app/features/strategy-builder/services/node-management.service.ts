import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { FlowNode, FlowNodeIO, FlowConnection } from '../components/flow-canvas/canvas/flow-types';
import { NodeTemplate } from '../components/flow-canvas/templates/node-templates';
import { NodeFactoryService } from '../components/flow-canvas/services/node-factory.service';
import { Store } from '@ngrx/store';
import { AppState } from '../../../store/app.state';
import * as UiActions from '../../../store/actions/ui.actions';

export interface NodeValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  suggestions: string[];
}

export interface NodeCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  nodeCount: number;
  isExpanded: boolean;
}

export interface NodeSearchResult {
  node: NodeTemplate;
  relevanceScore: number;
  matchedFields: string[];
}

@Injectable({
  providedIn: 'root'
})
export class NodeManagementService {
  private nodeTemplates = new BehaviorSubject<NodeTemplate[]>([]);
  private favoriteNodes = new BehaviorSubject<Set<string>>(new Set());
  private recentNodes = new BehaviorSubject<NodeTemplate[]>([]);
  private searchHistory = new BehaviorSubject<string[]>([]);

  // Observables
  nodeTemplates$ = this.nodeTemplates.asObservable();
  favoriteNodes$ = this.favoriteNodes.asObservable();
  recentNodes$ = this.recentNodes.asObservable();
  searchHistory$ = this.searchHistory.asObservable();

  private store = inject(Store<AppState>);
  private nodeFactory = inject(NodeFactoryService);
  private recentNodeIds: string[] = [];

  constructor() {
    this.loadUserPreferences();
    this.nodeFactory.templates$
      .subscribe(templates => {
        this.nodeTemplates.next(templates);
        this.updateRecentNodesFromIds();
      });
  }

  syncUserPreferencesToAPI(): Observable<any> {
    const preferences = {
      favorites: Array.from(this.favoriteNodes.value),
      recentNodes: [...this.recentNodeIds],
      searchHistory: this.searchHistory.value,
      lastUpdated: Date.now()
    };

    // Note: This would need a backend endpoint for user preferences
    // For now, we'll just store locally
    try {
      localStorage.setItem('strategy-builder-user-preferences', JSON.stringify(preferences));
      this.showSuccessNotification('Preferences saved');
      return of(preferences);
    } catch (error) {
      this.showErrorNotification('Failed to save preferences');
      throw error;
    }
  }

  loadUserPreferencesFromAPI(): Observable<any> {
    // Note: This would need a backend endpoint for user preferences
    // For now, we'll load from localStorage
    try {
      const preferences = localStorage.getItem('strategy-builder-user-preferences');
      if (preferences) {
        const data = JSON.parse(preferences);
        this.favoriteNodes.next(new Set(data.favorites || []));
        const storedIds = Array.isArray(data.recentNodes)
          ? data.recentNodes
          : Array.isArray(data.recent)
            ? (data.recent as Array<{ id: string }>).map(item => item.id)
            : [];
        this.recentNodeIds = storedIds;
        this.updateRecentNodesFromIds();
        this.searchHistory.next(data.searchHistory || []);
      }
      return of({ success: true });
    } catch (error) {
      console.error('Failed to load user preferences:', error);
      return of({ success: false, error });
    }
  }

  // Template Management
  getNodeTemplates(): NodeTemplate[] {
    return this.nodeTemplates.value;
  }

  getNodeTemplate(templateId: string): NodeTemplate | undefined {
    return this.nodeTemplates.value.find(template => template.id === templateId);
  }

  getNodeTemplatesByCategory(category: string): NodeTemplate[] {
    if (category === 'all') {
      return this.nodeTemplates.value;
    }
    return this.nodeTemplates.value.filter(template => template.category === category);
  }

  getNodeTemplatesByType(type: FlowNode['type']): NodeTemplate[] {
    return this.nodeTemplates.value.filter(template => template.type === type);
  }

  // Node Creation
  createNodeFromTemplate(templateId: string, position: { x: number; y: number }): FlowNode {
    const template = this.getNodeTemplate(templateId);
    if (!template) {
      throw new Error(`Node template ${templateId} not found`);
    }

    const node = this.nodeFactory.createNodeFromTemplate(template, position);

    this.addToRecentNodes(template);

    return node;
  }

  createNode(type: FlowNode['type'], position: { x: number; y: number }, data?: any): FlowNode {
    const node = this.nodeFactory.createNodeFromType(type, position);
    if (data) {
      node.data = { ...node.data, ...data };
    }

    const template = this.nodeTemplates.value.find(t => t.type === node.type);
    if (template) {
      this.addToRecentNodes(template);
    }

    return node;
  }

  // Node Validation
  validateNode(node: FlowNode, allNodes: FlowNode[], connections: FlowConnection[]): NodeValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const suggestions: string[] = [];

    // Basic validation
    if (!node.id) {
      errors.push('Node must have an ID');
    }

    if (!node.type) {
      errors.push('Node must have a type');
    }

    // Type-specific validation
    switch (node.type) {
      case 'data':
        this.validateDataNode(node, errors, warnings, suggestions);
        break;
      case 'indicator':
        this.validateIndicatorNode(node, errors, warnings, suggestions);
        break;
      case 'condition':
        this.validateConditionNode(node, errors, warnings, suggestions);
        break;
      case 'action':
        this.validateActionNode(node, errors, warnings, suggestions);
        break;
    }

    // Connection validation
    this.validateNodeConnections(node, allNodes, connections, errors, warnings);

    // Performance suggestions
    this.generatePerformanceSuggestions(node, suggestions);

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      suggestions
    };
  }

  private validateDataNode(node: FlowNode, errors: string[], warnings: string[], suggestions: string[]): void {
    if (!node.data?.symbol) {
      errors.push('Data node must specify a trading symbol');
    }

    if (!node.data?.timeframe) {
      warnings.push('Data node should specify a timeframe');
      suggestions.push('Consider setting timeframe to match your strategy requirements');
    }

    if (node.outputs && node.outputs.length === 0) {
      warnings.push('Data node has no output connections');
      suggestions.push('Connect this data node to indicators or conditions');
    }
  }

  private validateIndicatorNode(node: FlowNode, errors: string[], warnings: string[], suggestions: string[]): void {
    if (!node.data?.period && !node.data?.length) {
      errors.push('Indicator node must specify a period or length parameter');
    }

    if (node.inputs && node.inputs.length === 0) {
      errors.push('Indicator node must have input data');
      suggestions.push('Connect a data node to provide price information');
    }

    if (node.outputs && node.outputs.length === 0) {
      warnings.push('Indicator has no output connections');
      suggestions.push('Connect this indicator to conditions or other indicators');
    }

    // Period validation
    const period = node.data?.period || node.data?.length;
    if (period && (period < 1 || period > 1000)) {
      warnings.push('Period should be between 1 and 1000');
    }
  }

  private validateConditionNode(node: FlowNode, errors: string[], warnings: string[], suggestions: string[]): void {
    if (node.inputs && node.inputs.length === 0) {
      errors.push('Condition node must have input data');
      suggestions.push('Connect indicators or data nodes to provide comparison values');
    }

    if (!node.data?.operator) {
      warnings.push('Condition node should specify a comparison operator');
      suggestions.push('Set operator (>, <, =, etc.) for the condition');
    }

    if (node.outputs && node.outputs.length === 0) {
      warnings.push('Condition has no output connections');
      suggestions.push('Connect this condition to action nodes');
    }
  }

  private validateActionNode(node: FlowNode, errors: string[], warnings: string[], suggestions: string[]): void {
    if (node.inputs && node.inputs.length === 0) {
      errors.push('Action node must have input signals');
      suggestions.push('Connect condition nodes to trigger this action');
    }

    if (!node.data?.actionType) {
      warnings.push('Action node should specify action type');
      suggestions.push('Set action type (buy, sell, hold, etc.)');
    }

    if (!node.data?.amount && !node.data?.percentage) {
      warnings.push('Action should specify amount or percentage');
      suggestions.push('Set trade amount or percentage of portfolio');
    }
  }

  private validateNodeConnections(
    node: FlowNode,
    allNodes: FlowNode[],
    connections: FlowConnection[],
    errors: string[],
    warnings: string[]
  ): void {
    // Check for required inputs
    if (node.inputs) {
      node.inputs.forEach(input => {
        if (input.required) {
          const hasConnection = connections.some(conn =>
            conn.target === node.id && conn.targetHandle === input.id
          );
          if (!hasConnection) {
            errors.push(`Required input "${input.label}" is not connected`);
          }
        }
      });
    }

    // Check for circular dependencies
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const hasCircularDependency = (nodeId: string): boolean => {
      if (recursionStack.has(nodeId)) return true;
      if (visited.has(nodeId)) return false;

      visited.add(nodeId);
      recursionStack.add(nodeId);

      const outgoingConnections = connections.filter(conn => conn.source === nodeId);
      for (const conn of outgoingConnections) {
        if (hasCircularDependency(conn.target)) {
          return true;
        }
      }

      recursionStack.delete(nodeId);
      return false;
    };

    if (hasCircularDependency(node.id)) {
      errors.push('Node is part of a circular dependency');
    }
  }

  private generatePerformanceSuggestions(node: FlowNode, suggestions: string[]): void {
    switch (node.type) {
      case 'indicator':
        if (node.data?.period > 50) {
          suggestions.push('Consider shorter periods for faster signal generation');
        }
        break;
      case 'data':
        if (!node.data?.cache) {
          suggestions.push('Enable data caching to improve performance');
        }
        break;
    }
  }

  // Favorites Management
  addToFavorites(templateId: string): void {
    const currentFavorites = this.favoriteNodes.value;
    const newFavorites = new Set(currentFavorites);
    newFavorites.add(templateId);
    this.favoriteNodes.next(newFavorites);
    this.saveUserPreferences();
  }

  removeFromFavorites(templateId: string): void {
    const currentFavorites = this.favoriteNodes.value;
    const newFavorites = new Set(currentFavorites);
    newFavorites.delete(templateId);
    this.favoriteNodes.next(newFavorites);
    this.saveUserPreferences();
  }

  isFavorite(templateId: string): boolean {
    return this.favoriteNodes.value.has(templateId);
  }

  getFavoriteTemplates(): NodeTemplate[] {
    const favoriteIds = this.favoriteNodes.value;
    return this.nodeTemplates.value.filter(template => favoriteIds.has(template.id));
  }

  // Recent Nodes Management
  private addToRecentNodes(template: NodeTemplate): void {
    const filteredIds = this.recentNodeIds.filter(id => id !== template.id);
    this.recentNodeIds = [template.id, ...filteredIds].slice(0, 10);
    this.updateRecentNodesFromIds();
    this.saveUserPreferences();
  }

  getRecentTemplates(): NodeTemplate[] {
    return this.recentNodes.value;
  }

  clearRecentNodes(): void {
    this.recentNodeIds = [];
    this.updateRecentNodesFromIds();
    this.saveUserPreferences();
  }

  // Search and Filtering
  searchNodes(query: string): NodeSearchResult[] {
    if (!query.trim()) {
      return [];
    }

    const results: NodeSearchResult[] = [];
    const searchTerm = query.toLowerCase();

    this.nodeTemplates.value.forEach(template => {
      const matchedFields: string[] = [];
      let relevanceScore = 0;

      // Search in name
      if (template.label.toLowerCase().includes(searchTerm)) {
        matchedFields.push('name');
        relevanceScore += 10;
      }

      // Search in description
      if (template.description.toLowerCase().includes(searchTerm)) {
        matchedFields.push('description');
        relevanceScore += 5;
      }

      // Search in tags
      template.tags?.forEach(tag => {
        if (tag.toLowerCase().includes(searchTerm)) {
          matchedFields.push('tag');
          relevanceScore += 3;
        }
      });

      // Search in category
      if (template.category.toLowerCase().includes(searchTerm)) {
        matchedFields.push('category');
        relevanceScore += 2;
      }

      // Search in type
      if (template.type.toLowerCase().includes(searchTerm)) {
        matchedFields.push('type');
        relevanceScore += 2;
      }

      if (relevanceScore > 0) {
        results.push({
          node: template,
          relevanceScore,
          matchedFields
        });
      }
    });

    // Sort by relevance score (highest first)
    return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  addToSearchHistory(query: string): void {
    if (!query.trim()) return;

    const currentHistory = this.searchHistory.value;
    const filteredHistory = currentHistory.filter(q => q !== query);
    const newHistory = [query, ...filteredHistory].slice(0, 20); // Keep only 20 recent searches
    this.searchHistory.next(newHistory);
    this.saveUserPreferences();
  }

  getSearchHistory(): string[] {
    return this.searchHistory.value;
  }

  clearSearchHistory(): void {
    this.searchHistory.next([]);
    this.saveUserPreferences();
  }

  // Categories
  getCategories(): NodeCategory[] {
    const templates = this.nodeTemplates.value;
    const categories = new Map<string, number>();

    templates.forEach(template => {
      const count = categories.get(template.category) || 0;
      categories.set(template.category, count + 1);
    });

    return Array.from(categories.entries()).map(([id, count]) => ({
      id,
      name: this.getCategoryDisplayName(id),
      description: this.getCategoryDescription(id),
      icon: this.getCategoryIcon(id),
      color: this.getCategoryColor(id),
      nodeCount: count,
      isExpanded: false
    }));
  }

  private getCategoryDisplayName(category: string): string {
    const names: { [key: string]: string } = {
      data: 'Data Sources',
      indicator: 'Technical Indicators',
      condition: 'Conditions & Logic',
      action: 'Trading Actions',
      utility: 'Utility Nodes'
    };
    return names[category] || category;
  }

  private getCategoryDescription(category: string): string {
    const descriptions: { [key: string]: string } = {
      data: 'Nodes that provide market data and price information',
      indicator: 'Technical analysis indicators and oscillators',
      condition: 'Logic and comparison operations',
      action: 'Order execution and trading actions',
      utility: 'Helper nodes for data processing and flow control'
    };
    return descriptions[category] || '';
  }

  private getCategoryIcon(category: string): string {
    const icons: { [key: string]: string } = {
      data: '📊',
      indicator: '📈',
      condition: '⚡',
      action: '🎯',
      utility: '🛠️'
    };
    return icons[category] || '🔧';
  }

  private getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      data: '#3b82f6',
      indicator: '#f59e0b',
      condition: '#ec4899',
      action: '#10b981',
      utility: '#8b5cf6'
    };
    return colors[category] || '#6b7280';
  }

  // Node Cloning and Duplication
  cloneNode(node: FlowNode): FlowNode {
    const clonedNode: FlowNode = {
      ...node,
      id: this.generateNodeId(),
      position: {
        x: node.position.x + 50,
        y: node.position.y + 50
      },
      connections: [] // Connections need to be handled separately
    };

    return clonedNode;
  }

  // Node Statistics
  getNodeTypeStatistics(): { [key: string]: number } {
    const stats: { [key: string]: number } = {};
    const templates = this.nodeTemplates.value;

    templates.forEach(template => {
      stats[template.type] = (stats[template.type] || 0) + 1;
    });

    return stats;
  }

  // Helper Methods
  private showSuccessNotification(message: string): void {
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'success',
        title: 'Success',
        message,
        autoClose: true,
        duration: 3000
      }
    }));
  }

  private showErrorNotification(message: string): void {
    this.store.dispatch(UiActions.showNotification({
      notification: {
        type: 'error',
        title: 'Error',
        message,
        autoClose: false
      }
    }));
  }

  // User Preferences
  private loadUserPreferences(): void {
    try {
      const preferences = localStorage.getItem('strategy-builder-node-preferences');
      if (preferences) {
        const data = JSON.parse(preferences);
        this.favoriteNodes.next(new Set(data.favorites || []));
        const storedIds = Array.isArray(data.recentNodeIds)
          ? data.recentNodeIds
          : Array.isArray(data.recent)
            ? (data.recent as Array<{ id: string }>).map(item => item.id)
            : [];
        this.recentNodeIds = storedIds;
        this.updateRecentNodesFromIds();
        this.searchHistory.next(data.searchHistory || []);
      }
    } catch (error) {
      console.error('Failed to load user preferences:', error);
    }
  }

  private updateRecentNodesFromIds(): void {
    if (!this.recentNodeIds || this.recentNodeIds.length === 0) {
      this.recentNodes.next([]);
      return;
    }

    const templates = this.recentNodeIds
      .map(id => this.nodeTemplates.value.find(template => template.id === id))
      .filter((template): template is NodeTemplate => !!template);

    this.recentNodes.next(templates);
  }

  private saveUserPreferences(): void {
    try {
      const preferences = {
        favorites: Array.from(this.favoriteNodes.value),
        recentNodeIds: [...this.recentNodeIds],
        recent: this.recentNodes.value.map(node => ({ ...node })), // Shallow copy for backward compatibility
        searchHistory: this.searchHistory.value,
        lastUpdated: Date.now()
      };
      localStorage.setItem('strategy-builder-node-preferences', JSON.stringify(preferences));
    } catch (error) {
      console.error('Failed to save user preferences:', error);
    }
  }

  // Utility Methods
  private generateNodeId(): string {
    return `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Template Registration (for plugins/extensions)
  registerNodeTemplate(template: NodeTemplate): void {
    const currentTemplates = this.nodeTemplates.value;
    const existingIndex = currentTemplates.findIndex(t => t.id === template.id);

    if (existingIndex !== -1) {
      // Update existing template
      const updatedTemplates = [...currentTemplates];
      updatedTemplates[existingIndex] = template;
      this.nodeTemplates.next(updatedTemplates);
      this.updateRecentNodesFromIds();
    } else {
      // Add new template
      this.nodeTemplates.next([...currentTemplates, template]);
      this.updateRecentNodesFromIds();
    }
  }

  unregisterNodeTemplate(templateId: string): void {
    const currentTemplates = this.nodeTemplates.value;
    const filteredTemplates = currentTemplates.filter(t => t.id !== templateId);
    this.nodeTemplates.next(filteredTemplates);
    this.recentNodeIds = this.recentNodeIds.filter(id => id !== templateId);
    this.updateRecentNodesFromIds();
  }

  // Getters
  getNodeTemplatesByDifficulty(difficulty: 'beginner' | 'intermediate' | 'advanced'): NodeTemplate[] {
    return this.nodeTemplates.value.filter(template => template.difficulty === difficulty);
  }

  getPopularNodeTemplates(limit: number = 10): NodeTemplate[] {
    return this.nodeTemplates.value
      .sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0))
      .slice(0, limit);
  }

  getRecentlyAddedTemplates(days: number = 30): NodeTemplate[] {
    const cutoffDate = Date.now() - (days * 24 * 60 * 60 * 1000);
    return this.nodeTemplates.value.filter(template =>
      template.createdAt && template.createdAt > cutoffDate
    );
  }
}
