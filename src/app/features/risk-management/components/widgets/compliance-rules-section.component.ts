import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ToggleButtonModule } from 'primeng/togglebutton';

export interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  condition: any;
  action: any;
}

@Component({
  selector: 'app-compliance-rules-section',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, CardModule, ToggleButtonModule],
  template: `
    <p-card class="compliance-card">
      <ng-template pTemplate="header">
        <div class="card-header">
          <h3>Compliance Rules</h3>
          <p-button
            label="Add Rule"
            icon="pi pi-plus"
            size="small"
            (onClick)="addRule.emit()"
          ></p-button>
        </div>
      </ng-template>

      <div class="rules-list" *ngIf="rules && rules.length > 0; else noRules">
        <div class="rule-item" *ngFor="let rule of rules">
          <div class="rule-content">
            <div class="rule-header">
              <h4>{{ rule.name }}</h4>
              <p-toggleswitch
                [(ngModel)]="rule.enabled"
                (onChange)="toggleRule.emit(rule.id)"
              ></p-toggleswitch>
            </div>
            <p>{{ rule.description }}</p>
          </div>
        </div>
      </div>

      <ng-template #noRules>
        <div class="no-rules">
          <i class="pi pi-shield no-rules-icon"></i>
          <h4>No Compliance Rules</h4>
          <p>Add rules to monitor portfolio compliance</p>
        </div>
      </ng-template>
    </p-card>
  `,
  styles: [`
    .compliance-card {
      height: 100%;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .rules-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .rule-item {
      padding: 16px;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      background: #f8fafc;
    }

    .rule-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .rule-header h4 {
      margin: 0;
      color: #374151;
    }

    .rule-content p {
      margin: 0;
      color: #6b7280;
      font-size: 14px;
    }

    .no-rules {
      text-align: center;
      padding: 48px 24px;
    }

    .no-rules-icon {
      font-size: 48px;
      color: #9ca3af;
      margin-bottom: 16px;
    }

    .no-rules h4 {
      margin: 0 0 8px 0;
      color: #374151;
    }

    .no-rules p {
      margin: 0;
      color: #6b7280;
    }
  `]
})
export class ComplianceRulesSectionComponent {
  @Input() rules: ComplianceRule[] = [];
  @Output() addRule = new EventEmitter<void>();
  @Output() toggleRule = new EventEmitter<string>();
}