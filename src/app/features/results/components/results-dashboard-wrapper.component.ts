import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ResultsDashboardComponent } from './results-dashboard.component';

@Component({
  selector: 'app-results-dashboard-wrapper',
  standalone: true,
  imports: [CommonModule, ResultsDashboardComponent],
  template: `<app-results-dashboard></app-results-dashboard>`,
  styles: [`/* Results dashboard wrapper component styles */`]
})
export class ResultsDashboardWrapperComponent {}
