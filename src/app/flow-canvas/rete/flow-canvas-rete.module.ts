import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { ReteCanvasComponent } from '../components/rete-canvas.component';

@NgModule({
  imports: [CommonModule],
  declarations: [ReteCanvasComponent],
  exports: [ReteCanvasComponent]
})
export class FlowCanvasReteModule {}
