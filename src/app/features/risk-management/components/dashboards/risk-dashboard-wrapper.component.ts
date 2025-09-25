import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RiskDashboardComponent } from './risk-dashboard.component';

@Component({
  selector: 'app-risk-dashboard',
  standalone: true,
  imports: [CommonModule, RiskDashboardComponent],
  template: `<app-risk-dashboard></app-risk-dashboard>`,
  styles: [`/* Risk dashboard wrapper component styles */`]
})
export class RiskDashboardWrapperComponent {}
