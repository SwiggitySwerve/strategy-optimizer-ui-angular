import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, OnDestroy, Output, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime, filter, takeUntil } from 'rxjs/operators';

import { FlowNode } from '../../../store/app.state';
import { CanvasNode, mapCanvasNodeToFlowNode } from '../../models/canvas.types';
import { FlowCanvasPropertyService } from '../../services/property.service';

interface ParameterField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'boolean' | 'select';
  description?: string;
  required?: boolean;
  options?: Array<{ label: string; value: any }>;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: any;
}

@Component({
  selector: 'app-flow-property-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="property-panel">
      <ng-container *ngIf="selectedNode$ | async as node; else noSelection">
        <header class="panel-header">
          <div class="node-summary">
            <span class="node-type">{{ node.type }}</span>
            <h3 class="node-title">{{ node.label }}</h3>
            <p class="node-description" *ngIf="node.data?.['description'] as desc">{{ desc }}</p>
          </div>
          <div class="node-meta">
            <span>ID: {{ node.id }}</span>
            <span *ngIf="(selectionCount$ | async) as count" class="selection-hint" [class.multiple]="count > 1">
              {{ count > 1 ? count + ' selected' : 'Active' }}
            </span>
          </div>
        </header>

        <form [formGroup]="form" class="panel-body">
          <section class="form-section">
            <label for="nodeLabel">Label</label>
            <input
              id="nodeLabel"
              type="text"
              formControlName="label"
              placeholder="Node label"
              autocomplete="off"
            />
          </section>

          <section class="form-section">
            <label for="nodeDescription">Description</label>
            <textarea
              id="nodeDescription"
              formControlName="description"
              rows="2"
              placeholder="Description"
            ></textarea>
          </section>

          <section class="form-section" *ngIf="parameterFields.length">
            <h4>Parameters</h4>
            <div class="parameters" [formGroup]="parametersGroup">
              <div class="parameter" *ngFor="let field of parameterFields">
                <label [for]="'param-' + field.key">{{ field.label }}</label>

                <ng-container [ngSwitch]="field.type">
                  <input
                    *ngSwitchCase="'number'"
                    type="number"
                    [id]="'param-' + field.key"
                    [formControlName]="field.key"
                    [attr.min]="field.min ?? null"
                    [attr.max]="field.max ?? null"
                    [attr.step]="field.step ?? 'any'"
                  />

                  <input
                    *ngSwitchCase="'text'"
                    type="text"
                    [id]="'param-' + field.key"
                    [formControlName]="field.key"
                    autocomplete="off"
                  />

                  <select *ngSwitchCase="'select'" [id]="'param-' + field.key" [formControlName]="field.key">
                    <option *ngFor="let option of field.options" [ngValue]="option.value">{{ option.label }}</option>
                  </select>

                  <label class="checkbox" *ngSwitchCase="'boolean'">
                    <input type="checkbox" [formControlName]="field.key" />
                    <span>Enabled</span>
                  </label>
                </ng-container>

                <small *ngIf="field.description">{{ field.description }}</small>
              </div>
            </div>
          </section>

          <section class="empty-parameters" *ngIf="!parameterFields.length">
            <p>No editable parameters available for this node.</p>
          </section>
        </form>
      </ng-container>

      <ng-template #noSelection>
        <div class="empty-state">
          <h3>Select a node to edit</h3>
          <p>Choose a node on the canvas to view and update its properties.</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [
    `
      .property-panel {
        display: flex;
        flex-direction: column;
        height: 100%;
        background: var(--theme-bg-elevated, #0b1221);
        border-left: 1px solid rgba(148, 163, 184, 0.2);
      }

      .panel-header {
        padding: 16px;
        border-bottom: 1px solid rgba(148, 163, 184, 0.2);
        display: flex;
        justify-content: space-between;
        gap: 16px;
      }

      .node-summary {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .node-type {
        font-size: 11px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: rgba(148, 163, 184, 0.8);
      }

      .node-title {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
        color: var(--theme-text-primary, #e2e8f0);
      }

      .node-description {
        margin: 0;
        color: rgba(148, 163, 184, 0.85);
        font-size: 13px;
      }

      .node-meta {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 4px;
        font-size: 12px;
        color: rgba(148, 163, 184, 0.75);
      }

      .selection-hint {
        padding: 4px 8px;
        border-radius: 8px;
        background: rgba(30, 64, 175, 0.25);
        color: rgba(191, 219, 254, 0.95);
      }

      .selection-hint.multiple {
        background: rgba(34, 197, 94, 0.2);
        color: rgba(220, 252, 231, 0.95);
      }

      .panel-body {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 20px;
        padding: 16px;
        overflow-y: auto;
      }

      .form-section {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .form-section h4 {
        margin: 0;
        font-size: 13px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: rgba(148, 163, 184, 0.8);
      }

      label {
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: rgba(148, 163, 184, 0.9);
      }

      input[type='text'],
      input[type='number'],
      select,
      textarea {
        background: rgba(15, 23, 42, 0.7);
        border: 1px solid rgba(148, 163, 184, 0.25);
        border-radius: 8px;
        padding: 8px 10px;
        color: var(--theme-text-primary, #f8fafc);
        font-size: 13px;
        outline: none;
        transition: border-color 120ms ease, box-shadow 120ms ease;
      }

      input:focus,
      select:focus,
      textarea:focus {
        border-color: rgba(59, 130, 246, 0.6);
        box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.15);
      }

      textarea {
        resize: vertical;
        min-height: 60px;
      }

      .parameters {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .parameter {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .parameter small {
        color: rgba(148, 163, 184, 0.7);
        font-size: 12px;
      }

      .checkbox {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .empty-parameters,
      .empty-state {
        text-align: center;
        padding: 32px 16px;
        color: rgba(148, 163, 184, 0.75);
      }

      .empty-state h3 {
        margin-bottom: 8px;
        color: var(--theme-text-primary, #f8fafc);
      }

      .empty-state p {
        margin: 0;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FlowCanvasPropertyPanelComponent implements OnDestroy {
  @Output() nodeUpdated = new EventEmitter<FlowNode>();
  @Output() closePanel = new EventEmitter<void>();

  private readonly propertyService = inject(FlowCanvasPropertyService);
  private readonly fb = inject(FormBuilder);

  readonly selectedNode$ = this.propertyService.activeNode$;
  readonly selectionCount$ = this.propertyService.selectionCount$;

  readonly parametersGroup = this.fb.group({});
  readonly form: FormGroup = this.fb.group({
    label: this.fb.control('', { validators: [Validators.required] }),
    description: this.fb.control(''),
    parameters: this.parametersGroup
  });

  parameterFields: ParameterField[] = [];
  private currentNode: CanvasNode | null = null;
  private readonly destroy$ = new Subject<void>();
  private patching = false;

  constructor() {
    this.propertyService.activeNode$
      .pipe(takeUntil(this.destroy$))
      .subscribe((node) => {
        this.currentNode = node;
        this.parameterFields = this.buildParameterFields(node);
        this.rebuildForm(node);
      });

    this.form.valueChanges
      .pipe(takeUntil(this.destroy$), debounceTime(180), filter(() => !this.patching))
      .subscribe(() => this.commitForm());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private rebuildForm(node: CanvasNode | null): void {
    this.patching = true;

    Object.keys(this.parametersGroup.controls).forEach((key) => {
      this.parametersGroup.removeControl(key);
    });

    if (!node) {
      this.form.reset({ label: '', description: '', parameters: {} });
      this.form.disable({ emitEvent: false });
      this.patching = false;
      return;
    }

    this.form.enable({ emitEvent: false });
    const description = (node.data as any)?.description ?? '';

    this.form.patchValue(
      {
        label: node.label ?? '',
        description
      },
      { emitEvent: false }
    );

    const parameters = ((node.data as any)?.parameters ?? {}) as Record<string, any>;

    for (const field of this.parameterFields) {
      const control = new FormControl(
        parameters[field.key] !== undefined ? parameters[field.key] : this.defaultValueForField(field)
      );
      if (field.required) {
        control.addValidators(Validators.required);
      }
      this.parametersGroup.addControl(field.key, control);
    }

    this.patching = false;
  }

  private commitForm(): void {
    const node = this.currentNode;
    if (!node || this.form.invalid) {
      return;
    }

    const rawLabel = this.form.get('label')?.value ?? node.label ?? '';
    const trimmedLabel = typeof rawLabel === 'string' ? rawLabel.trim() : rawLabel;
    const resolvedLabel = typeof trimmedLabel === 'string' && trimmedLabel.length ? trimmedLabel : node.label;
    const descriptionControl = this.form.get('description');
    const description = typeof descriptionControl?.value === 'string' ? descriptionControl.value : '';

    const parametersControl = this.parametersGroup.value as Record<string, any>;
    const existingParameters = ((node.data as any)?.parameters ?? {}) as Record<string, any>;

    let changed = false;
    const nextParameters: Record<string, any> = { ...existingParameters };

    for (const field of this.parameterFields) {
      const nextValue = parametersControl[field.key];
      if (nextValue !== existingParameters[field.key]) {
        nextParameters[field.key] = nextValue;
        changed = true;
      }
    }

    if ((node.data as any)?.parameters && Object.keys((node.data as any).parameters).length && !this.parameterFields.length) {
      // If original node had parameters but the panel cannot display them, avoid clobbering existing state.
      Object.assign(nextParameters, existingParameters);
    }

    if (resolvedLabel !== node.label) {
      changed = true;
    }

    const existingDescription = (node.data as any)?.description ?? '';
    if (description !== existingDescription) {
      changed = true;
    }

    if (!changed) {
      return;
    }

    const nextNode: CanvasNode = {
      ...node,
      label: resolvedLabel,
      data: {
        ...node.data,
        label: resolvedLabel,
        description,
        parameters: nextParameters
      }
    };

    this.propertyService.updateNode(
      node.id,
      () => nextNode,
      { label: 'Update node properties' }
    );

    this.nodeUpdated.emit(mapCanvasNodeToFlowNode(nextNode));
  }

  private buildParameterFields(node: CanvasNode | null): ParameterField[] {
    if (!node) {
      return [];
    }

    const data = node.data ?? {};
    const specs = Array.isArray((data as any).parameterSpecs)
      ? ((data as any).parameterSpecs as Array<Record<string, any>>)
      : null;

    if (specs && specs.length) {
      return specs.map((spec, index) => this.mapParameterSpec(spec, index));
    }

    const parameters = (data as any).parameters as Record<string, any> | undefined;
    if (!parameters) {
      return [];
    }

    return Object.keys(parameters).map((key) => this.mapImplicitParameter(key, parameters[key]));
  }

  private mapParameterSpec(spec: Record<string, any>, index: number): ParameterField {
    const type = (spec['type'] as string | undefined)?.toLowerCase();
    const options = spec['options'] || spec['values'] || spec['choices'] || [];

    const rawKey = spec['name'] ?? spec['key'] ?? spec['id'];
    const key = typeof rawKey === 'string' && rawKey.length ? rawKey : `parameter-${index}`;

    const base: ParameterField = {
      key,
      label: spec['label'] ?? toTitleCase(typeof rawKey === 'string' ? rawKey : `parameter ${index + 1}`),
      description: spec['description'],
      required: Boolean(spec['required']),
      type: 'text',
      defaultValue: spec['default']
    };

    switch (type) {
      case 'number':
      case 'float':
        return {
          ...base,
          type: 'number',
          min: typeof spec['min'] === 'number' ? spec['min'] : undefined,
          max: typeof spec['max'] === 'number' ? spec['max'] : undefined,
          step: typeof spec['step'] === 'number' ? spec['step'] : undefined
        };
      case 'integer':
        return {
          ...base,
          type: 'number',
          step: 1,
          min: typeof spec['min'] === 'number' ? spec['min'] : undefined,
          max: typeof spec['max'] === 'number' ? spec['max'] : undefined
        };
      case 'boolean':
        return { ...base, type: 'boolean', defaultValue: spec['default'] ?? false };
      case 'enum':
      case 'select':
        return {
          ...base,
          type: 'select',
          options: Array.isArray(options)
            ? options.map((option: any) => ({
                label: option?.label ?? option?.name ?? toTitleCase(String(option?.value ?? option)),
                value: option?.value ?? option
              }))
            : []
        };
      default:
        return { ...base, type: 'text' };
    }
  }

  private mapImplicitParameter(key: string, value: any): ParameterField {
    const typeofValue = typeof value;
    if (typeofValue === 'number') {
      return { key, label: toTitleCase(key), type: 'number' };
    }
    if (typeofValue === 'boolean') {
      return { key, label: toTitleCase(key), type: 'boolean' };
    }
    return { key, label: toTitleCase(key), type: 'text' };
  }

  private defaultValueForField(field: ParameterField): any {
    switch (field.type) {
      case 'boolean':
        return field.defaultValue ?? false;
      case 'number':
        if (field.defaultValue !== undefined) {
          return field.defaultValue;
        }
        return field.min ?? 0;
      case 'select':
        if (field.defaultValue !== undefined) {
          return field.defaultValue;
        }
        return field.options?.[0]?.value ?? null;
      default:
        return field.defaultValue ?? '';
    }
  }
}

function toTitleCase(value: string): string {
  return value
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1));
}
