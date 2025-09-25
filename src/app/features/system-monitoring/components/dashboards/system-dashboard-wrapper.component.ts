import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SystemDashboardComponent } from './system-dashboard.component';

@Component({
  selector: 'app-system-dashboard',
  standalone: true,
  imports: [CommonModule, SystemDashboardComponent],
  template: `<app-system-dashboard></app-system-dashboard>`,
  styles: [`/* System dashboard wrapper component styles */`]
})
export class SystemDashboardWrapperComponent {}
