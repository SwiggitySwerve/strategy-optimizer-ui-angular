import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

// Angular CDK
import { DragDropModule } from '@angular/cdk/drag-drop';

// Angular Animations - imported in app module only

// ngx-charts
// import { NgxChartsModule } from '@swimlane/ngx-charts';

// PrimeNG Components - Core modules only
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ProgressBarModule } from 'primeng/progressbar';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
// import { SelectModule } from 'primeng/select';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';

// Shared directives
import { ClickOutsideDirective } from './directives/click-outside.directive';
import { AccessibilityDirective } from './directives/accessibility.directive';

// Shared pipes
import { FormatCurrencyPipe } from './pipes/format-currency.pipe';
import { FormatDatePipe } from './pipes/format-date.pipe';
import { TruncatePipe } from './pipes/truncate.pipe';
import {
  AriaLabelPipe,
  ScreenReaderOnlyPipe,
  FocusablePipe,
  ColorContrastPipe,
  KeyboardShortcutPipe,
  TimeAgoPipe,
  PercentagePipe
} from './pipes/accessibility.pipe';

// Shared components
import { DataTableComponent } from './components/data-display/data-table.component';
import { TradingChartComponent } from './components/data-display/trading-chart.component';
import { LoadingSpinnerComponent } from './components/feedback/loading-spinner.component';
import { NotificationComponent } from './components/feedback/notification.component';
import { NotificationContainerComponent } from './components/feedback/notification/notification-container.component';
import { BreadcrumbComponent } from './components/ui/breadcrumb.component';
import { ThemeToggleComponent } from './components/ui/theme-toggle.component';

@NgModule({
  declarations: [
    // Pipes
    FormatCurrencyPipe,
    FormatDatePipe,
    TruncatePipe,
    AriaLabelPipe,
    ScreenReaderOnlyPipe,
    FocusablePipe,
    ColorContrastPipe,
    KeyboardShortcutPipe,
    TimeAgoPipe,
    PercentagePipe,
    // Directives
    AccessibilityDirective,
    // Components
    LoadingSpinnerComponent,
    NotificationComponent,
    NotificationContainerComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    DragDropModule,
    // NgxChartsModule,
    ButtonModule,
    // Standalone components
    DataTableComponent,
    TradingChartComponent,
    InputTextModule,
    CardModule,
    TableModule,
    ToastModule,
    ProgressBarModule,
    ProgressSpinnerModule,
    // SelectModule,
    TooltipModule,
    TagModule,
    // Standalone components
    ThemeToggleComponent,
    BreadcrumbComponent,
    // Standalone directives
    ClickOutsideDirective
  ],
  exports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    DragDropModule,
    // NgxChartsModule,
    ButtonModule,
    InputTextModule,
    CardModule,
    TableModule,
    ToastModule,
    ProgressBarModule,
    ProgressSpinnerModule,
    // SelectModule,
    TooltipModule,
    TagModule,
    FormatCurrencyPipe,
    FormatDatePipe,
    TruncatePipe,
    // Shared components
    LoadingSpinnerComponent,
    NotificationComponent,
    NotificationContainerComponent
  ],
  providers: []
})
export class SharedModule { }
