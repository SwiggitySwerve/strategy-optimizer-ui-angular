import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FlowNode } from '../flow-canvas/canvas/flow-types';

@Component({
  selector: 'app-data-preview-node-info',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="selected-node-info">
      <div class="node-icon" [style.background]="getNodeTypeColor(selectedNode.type)">
        {{ getNodeTypeIcon(selectedNode.type) }}
      </div>
      <div class="node-details">
        <h4>{{ selectedNode.label || selectedNode.type }}</h4>
        <p>{{ selectedNode.description || 'No description available' }}</p>
        <span class="node-type">{{ selectedNode.type }}</span>
      </div>
    </div>

    <div class="data-loading">
      <div class="loading-spinner"></div>
      <p>Waiting for data...</p>
      <small>Connect inputs and run the strategy to see data flow</small>
    </div>
  `,
  styles: [`
    .selected-node-info {
      display: flex;
      gap: var(--space-4);
      align-items: flex-start;
      padding: var(--space-4);
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      margin-bottom: var(--space-4);
    }

    .node-icon {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--font-size-xl);
      color: white;
      flex-shrink: 0;
    }

    .node-details {
      flex: 1;
      min-width: 0;
    }

    .node-details h4 {
      margin: 0 0 var(--space-2) 0;
      color: var(--theme-text-primary);
      font-size: var(--font-size-lg);
      font-weight: 600;
      line-height: 1.3;
    }

    .node-details p {
      margin: 0 0 var(--space-2) 0;
      color: var(--theme-text-secondary);
      font-size: var(--font-size-sm);
      line-height: 1.4;
    }

    .node-type {
      display: inline-block;
      padding: var(--space-1) var(--space-2);
      background: var(--theme-bg-tertiary);
      color: var(--theme-text-secondary);
      font-size: var(--font-size-xs);
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-radius: var(--radius-sm);
    }

    .data-loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--space-8);
      text-align: center;
      color: var(--theme-text-secondary);
    }

    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 4px solid var(--theme-border-primary);
      border-top: 4px solid var(--theme-accent);
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: var(--space-4);
    }

    .data-loading p {
      margin: 0 0 var(--space-2) 0;
      font-size: var(--font-size-base);
      font-weight: 500;
      color: var(--theme-text-primary);
    }

    .data-loading small {
      margin: 0;
      font-size: var(--font-size-sm);
      opacity: 0.7;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .selected-node-info {
        flex-direction: column;
        text-align: center;
        gap: var(--space-3);
      }

      .node-details {
        width: 100%;
      }

      .data-loading {
        padding: var(--space-6);
      }
    }

    @media (max-width: 480px) {
      .selected-node-info {
        padding: var(--space-3);
      }

      .node-icon {
        width: 40px;
        height: 40px;
        font-size: var(--font-size-lg);
      }

      .node-details h4 {
        font-size: var(--font-size-base);
      }
    }
  `]
})
export class DataPreviewNodeInfoComponent {
  @Input() selectedNode!: FlowNode;
  @Input() isLoading = false;

  getNodeTypeColor(type: string): string {
    const colors: { [key: string]: string } = {
      'indicator': '#10b981',
      'strategy': '#3b82f6',
      'action': '#f59e0b',
      'filter': '#ef4444',
      'analysis': '#8b5cf6',
      'default': '#6b7280'
    };
    return colors[type] || colors['default'];
  }

  getNodeTypeIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'indicator': '📊',
      'strategy': '🎯',
      'action': '⚡',
      'filter': '🔍',
      'analysis': '📈',
      'default': '🔧'
    };
    return icons[type] || icons['default'];
  }
}
