import { Component, Input, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-canvas-grid',
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
  template: `
    <defs *ngIf="showGrid">
      <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255, 255, 255, 0.2)" stroke-width="1" opacity="0.35"/>
      </pattern>
    </defs>
    <rect width="100%" height="100%" [attr.fill]="showGrid ? 'url(#grid)' : 'var(--canvas-bg)'" />
  `,
  styles: [`/* Canvas grid component styles */`]
})
export class CanvasGridComponent {
  @Input() showGrid = true;
  @Input() width = 3000;
  @Input() height = 3000;
}
