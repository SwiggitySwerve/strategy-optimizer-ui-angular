import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CanvasStyles {
  // Common CSS variables for consistent theming
  static readonly CSS_VARIABLES = `
    :root {
      --neutral-50: #f9fafb;
      --neutral-100: #f3f4f6;
      --neutral-200: #e5e7eb;
      --neutral-300: #d1d5db;
      --neutral-400: #9ca3af;
      --neutral-500: #6b7280;
      --neutral-600: #4b5563;
      --neutral-700: #374151;
      --neutral-800: #1f2937;
      --neutral-900: #111827;
      
      --primary-50: #eff6ff;
      --primary-100: #dbeafe;
      --primary-200: #bfdbfe;
      --primary-300: #93c5fd;
      --primary-400: #60a5fa;
      --primary-500: #3b82f6;
      --primary-600: #2563eb;
      --primary-700: #1d4ed8;
      --primary-800: #1e40af;
      --primary-900: #1e3a8a;
      
      --success-50: #ecfdf5;
      --success-100: #d1fae5;
      --success-200: #a7f3d0;
      --success-300: #6ee7b7;
      --success-400: #34d399;
      --success-500: #10b981;
      --success-600: #059669;
      --success-700: #047857;
      --success-800: #065f46;
      --success-900: #064e3b;
      
      --warning-50: #fffbeb;
      --warning-100: #fef3c7;
      --warning-200: #fde68a;
      --warning-300: #fcd34d;
      --warning-400: #fbbf24;
      --warning-500: #f59e0b;
      --warning-600: #d97706;
      --warning-700: #b45309;
      --warning-800: #92400e;
      --warning-900: #78350f;
      
      --danger-50: #fef2f2;
      --danger-100: #fee2e2;
      --danger-200: #fecaca;
      --danger-300: #fca5a5;
      --danger-400: #f87171;
      --danger-500: #ef4444;
      --danger-600: #dc2626;
      --danger-700: #b91c1c;
      --danger-800: #991b1b;
      --danger-900: #7f1d1d;
    }
  `;

  // Common canvas styles
  static readonly CANVAS_CONTAINER = `
    .flow-canvas-container {
      position: relative;
      width: 100%;
      height: 600px;
      border: 2px solid var(--neutral-200);
      border-radius: 8px;
      background: var(--neutral-50);
      overflow: hidden;
    }
  `;

  // Node styles
  static readonly NODE_STYLES = `
    .node-group {
      cursor: move;
    }

    .node-shadow {
      filter: blur(2px);
    }

    .node-background {
      transition: stroke 0.2s, fill 0.2s;
    }

    .node-group:hover .node-background {
      stroke: var(--primary-500);
      stroke-width: 3;
    }

    .node-group.selected .node-background {
      stroke: var(--primary-500);
      stroke-width: 3;
      fill: var(--primary-100);
    }

    .node-label {
      pointer-events: none;
      user-select: none;
    }

    .node-description {
      pointer-events: none;
      user-select: none;
    }
  `;

  // Connection styles
  static readonly CONNECTION_STYLES = `
    .connection-path {
      fill: none;
      stroke: var(--success-500);
      stroke-width: 3;
      cursor: pointer;
      transition: stroke-width 0.2s, stroke 0.2s;
    }

    .connection-path:hover {
      stroke-width: 4;
    }

    .connection-path.selected {
      stroke: var(--primary-500);
      stroke-width: 4;
    }

    .connection-path.animated {
      stroke-dasharray: 5,5;
      animation: dash 1s linear infinite;
    }

    @keyframes dash {
      to {
        stroke-dashoffset: -10;
      }
    }
  `;

  // Connection handle styles
  static readonly CONNECTION_HANDLE_STYLES = `
    .connection-handle {
      cursor: crosshair;
      transition: r 0.2s, fill 0.2s;
    }

    .connection-handle:hover {
      r: 10;
      fill: var(--success-600);
    }

    .connection-handle-active {
      fill: var(--success-600) !important;
      r: 10 !important;
    }
  `;

  // Canvas wrapper styles
  static readonly CANVAS_WRAPPER = `
    .canvas-wrapper {
      width: 100%;
      height: 100%;
      overflow: auto;
      background: var(--neutral-50);
    }

    .flow-canvas-svg {
      min-width: 3000px;
      min-height: 3000px;
      cursor: grab;
    }

    .flow-canvas-svg.connecting {
      cursor: crosshair;
    }
  `;

  // Dark mode overrides
  static readonly DARK_MODE_OVERRIDES = `
    :host-context([data-theme="dark"]) .flow-canvas-container,
    :host-context([data-theme="dark"]) .canvas-wrapper {
      background: var(--neutral-900);
      border-color: var(--neutral-700);
    }

    :host-context([data-theme="dark"]) .flow-canvas-svg {
      background: var(--neutral-900);
    }
  `;

  // Responsive design
  static readonly RESPONSIVE_STYLES = `
    @media (max-width: 768px) {
      .flow-canvas-container {
        height: 400px;
      }
    }

    @media (max-width: 480px) {
      .flow-canvas-container {
        height: 300px;
      }
    }
  `;

  // Get all styles combined
  static getAllStyles(): string {
    return `
      ${this.CSS_VARIABLES}
      ${this.CANVAS_CONTAINER}
      ${this.NODE_STYLES}
      ${this.CONNECTION_STYLES}
      ${this.CONNECTION_HANDLE_STYLES}
      ${this.CANVAS_WRAPPER}
      ${this.DARK_MODE_OVERRIDES}
      ${this.RESPONSIVE_STYLES}
    `;
  }
}
