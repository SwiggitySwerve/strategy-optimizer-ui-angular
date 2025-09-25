import { Component, OnInit, OnDestroy, ElementRef, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ThemeService } from '../../../core/services/theme.service';
import { CssInJsService } from '../../../core/services/css-in-js.service';
import { AdvancedLayoutService, LayoutConfig, GridConfig, FlexboxConfig } from '../../../core/services/advanced-layout.service';
import { InteractiveStylingService, AnimationConfig, TransitionConfig } from '../../../core/services/interactive-styling.service';
import { ThemeToggleComponent } from './theme-toggle.component';
@Component({
  selector: 'app-theme-demo',
  standalone: true,
  imports: [CommonModule, FormsModule, ThemeToggleComponent],
  template: `
    <div class="theme-demo-container" #demoContainer>
      <div class="demo-header">
        <h2>🎨 Theme Enhancement Demo</h2>
        <p>Showcasing advanced theming, CSS-in-JS, and interactive styling capabilities</p>
      </div>

      <!-- Theme Toggle Section -->
      <section class="demo-section">
        <h3>🌓 Dark Theme Implementation</h3>
        <div class="theme-controls">
          <app-theme-toggle></app-theme-toggle>
          <div class="theme-info">
            <p>Current Theme: <strong>{{ currentTheme }}</strong></p>
            <p>System Preference: <strong>{{ systemPreference }}</strong></p>
          </div>
        </div>
      </section>

      <!-- Component Theme Overrides Section -->
      <section class="demo-section">
        <h3>🎭 Component-Specific Theme Overrides</h3>
        <div class="component-themes-grid">
          <div class="theme-card card-theme-trading">
            <h4>Trading Theme</h4>
            <p>Specialized styling for trading components</p>
          </div>
          <div class="theme-card card-theme-alert">
            <h4>Alert Theme</h4>
            <p>Warning and alert styling</p>
          </div>
          <div class="theme-card card-theme-success">
            <h4>Success Theme</h4>
            <p>Success and positive feedback</p>
          </div>
          <div class="theme-card card-theme-error">
            <h4>Error Theme</h4>
            <p>Error and negative feedback</p>
          </div>
        </div>
      </section>

      <!-- CSS-in-JS Section -->
      <section class="demo-section">
        <h3>⚡ CSS-in-JS Integration</h3>
        <div class="css-in-js-demo">
          <div class="dynamic-style-element" #dynamicElement>
            <h4>Dynamic Styling</h4>
            <p>This element's styles are generated and applied dynamically</p>
            <button (click)="toggleDynamicTheme()" class="btn btn-primary">
              Toggle Theme Variant
            </button>
          </div>
          <div class="theme-variants">
            <h5>Available Theme Variants:</h5>
            <ul>
              <li *ngFor="let variant of themeVariants">
                <button 
                  (click)="applyThemeVariant(variant.name)"
                  [class.active]="currentVariant === variant.name"
                  class="btn btn-secondary"
                >
                  {{ variant.name }}
                </button>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- Advanced Layout Section -->
      <section class="demo-section">
        <h3>🏗️ Advanced Component Patterns</h3>
        <div class="layout-controls">
          <button (click)="switchToGridLayout()" class="btn btn-primary">Grid Layout</button>
          <button (click)="switchToFlexboxLayout()" class="btn btn-primary">Flexbox Layout</button>
          <button (click)="switchToMasonryLayout()" class="btn btn-primary">Masonry Layout</button>
        </div>
        
        <div class="advanced-layout-container" #layoutContainer>
          <div class="layout-item" *ngFor="let item of layoutItems; let i = index">
            <h4>Item {{ i + 1 }}</h4>
            <p>This is a layout item that adapts to different layout systems</p>
            <div class="item-meta">
              <span class="badge">Layout: {{ currentLayout }}</span>
              <span class="badge">Index: {{ i }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Interactive Styling Section -->
      <section class="demo-section">
        <h3>🎯 Interactive State Management</h3>
        <div class="interactive-demo">
          <div class="interactive-element" #interactiveElement>
            <h4>Interactive Element</h4>
            <p>Click to cycle through different states</p>
            <div class="state-indicator">
              Current State: <strong>{{ currentInteractiveState }}</strong>
            </div>
          </div>
          
          <div class="interactive-controls">
            <button (click)="cycleInteractiveState()" class="btn btn-primary">
              Cycle State
            </button>
            <button (click)="toggleAnimation()" class="btn btn-secondary">
              {{ isAnimating ? 'Stop' : 'Start' }} Animation
            </button>
            <button (click)="toggleTransition()" class="btn btn-secondary">
              {{ hasTransition ? 'Disable' : 'Enable' }} Transitions
            </button>
          </div>
        </div>
      </section>

      <!-- Performance Monitoring Section -->
      <section class="demo-section">
        <h3>📊 Performance Monitoring</h3>
        <div class="performance-info">
          <div class="perf-card">
            <h5>CSS Bundle Size</h5>
            <p class="perf-value">{{ cssBundleSize }}</p>
          </div>
          <div class="perf-card">
            <h5>Dynamic Styles</h5>
            <p class="perf-value">{{ dynamicStylesCount }}</p>
          </div>
          <div class="perf-card">
            <h5>Theme Variants</h5>
            <p class="perf-value">{{ themeVariants.length }}</p>
          </div>
        </div>
        
        <div class="performance-actions">
          <button (click)="analyzeBundle()" class="btn btn-primary">
            Analyze Bundle
          </button>
          <button (click)="lintCSS()" class="btn btn-secondary">
            Lint CSS
          </button>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .theme-demo-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
      font-family: var(--font-family);
    }

    .demo-header {
      text-align: center;
      margin-bottom: 3rem;
      padding: 2rem;
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-lg);
      box-shadow: var(--card-shadow);
    }

    .demo-header h2 {
      color: var(--theme-text-primary);
      margin-bottom: 1rem;
    }

    .demo-header p {
      color: var(--theme-text-secondary);
      font-size: var(--font-size-lg);
    }

    .demo-section {
      margin-bottom: 3rem;
      padding: 2rem;
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-lg);
      box-shadow: var(--card-shadow);
    }

    .demo-section h3 {
      color: var(--theme-text-primary);
      margin-bottom: 1.5rem;
      padding-bottom: 0.5rem;
      border-bottom: 2px solid var(--theme-border-primary);
    }

    .theme-controls {
      display: flex;
      align-items: center;
      gap: 2rem;
      flex-wrap: wrap;
    }

    .theme-info p {
      margin: 0.5rem 0;
      color: var(--theme-text-secondary);
    }

    .component-themes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-top: 1.5rem;
    }

    .theme-card {
      padding: 1.5rem;
      border-radius: var(--radius-md);
      border: 1px solid var(--card-border);
      transition: all var(--transition-base);
    }

    .theme-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--card-hover-shadow);
    }

    .theme-card h4 {
      margin-bottom: 0.5rem;
      color: var(--theme-text-primary);
    }

    .theme-card p {
      color: var(--theme-text-secondary);
      margin: 0;
    }

    .css-in-js-demo {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
      margin-top: 1.5rem;
    }

    .dynamic-style-element {
      padding: 2rem;
      border: 2px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      text-align: center;
      transition: all var(--transition-base);
    }

    .dynamic-style-element h4 {
      color: var(--theme-text-primary);
      margin-bottom: 1rem;
    }

    .dynamic-style-element p {
      color: var(--theme-text-secondary);
      margin-bottom: 1.5rem;
    }

    .theme-variants h5 {
      color: var(--theme-text-primary);
      margin-bottom: 1rem;
    }

    .theme-variants ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .theme-variants li {
      margin-bottom: 0.5rem;
    }

    .layout-controls {
      display: flex;
      gap: 1rem;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }

    .advanced-layout-container {
      min-height: 300px;
      border: 2px dashed var(--theme-border-secondary);
      border-radius: var(--radius-md);
      padding: 1rem;
      transition: all var(--transition-base);
    }

    .layout-item {
      padding: 1rem;
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      margin-bottom: 1rem;
    }

    .layout-item h4 {
      color: var(--theme-text-primary);
      margin-bottom: 0.5rem;
    }

    .layout-item p {
      color: var(--theme-text-secondary);
      margin-bottom: 1rem;
    }

    .item-meta {
      display: flex;
      gap: 0.5rem;
    }

    .badge {
      background: var(--primary-100);
      color: var(--primary-800);
      padding: 0.25rem 0.5rem;
      border-radius: var(--radius-sm);
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-medium);
    }

    .interactive-demo {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
      margin-top: 1.5rem;
    }

    .interactive-element {
      padding: 2rem;
      border: 2px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      text-align: center;
      cursor: pointer;
      transition: all var(--transition-base);
    }

    .interactive-element:hover {
      transform: scale(1.02);
      box-shadow: var(--theme-shadow-elevated);
    }

    .interactive-element h4 {
      color: var(--theme-text-primary);
      margin-bottom: 1rem;
    }

    .interactive-element p {
      color: var(--theme-text-secondary);
      margin-bottom: 1rem;
    }

    .state-indicator {
      background: var(--theme-bg-tertiary);
      padding: 0.5rem;
      border-radius: var(--radius-sm);
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
    }

    .interactive-controls {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .performance-info {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
      margin: 1.5rem 0;
    }

    .perf-card {
      padding: 1.5rem;
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      text-align: center;
    }

    .perf-card h5 {
      color: var(--theme-text-primary);
      margin-bottom: 1rem;
    }

    .perf-value {
      font-size: var(--font-size-2xl);
      font-weight: var(--font-weight-bold);
      color: var(--primary-600);
      margin: 0;
    }

    .performance-actions {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .btn {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: var(--radius-md);
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-medium);
      cursor: pointer;
      transition: all var(--transition-base);
      text-decoration: none;
      display: inline-block;
      text-align: center;
    }

    .btn-primary {
      background: var(--button-primary-bg);
      color: var(--button-primary-text);
    }

    .btn-primary:hover {
      background: var(--button-primary-hover-bg);
      transform: translateY(-1px);
    }

    .btn-primary.active {
      background: var(--button-primary-active-bg);
    }

    .btn-secondary {
      background: var(--button-secondary-bg);
      color: var(--button-secondary-text);
      border: 1px solid var(--button-secondary-border);
    }

    .btn-secondary:hover {
      background: var(--button-secondary-hover-bg);
      transform: translateY(-1px);
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .theme-demo-container {
        padding: 1rem;
      }

      .demo-section {
        padding: 1.5rem;
      }

      .css-in-js-demo,
      .interactive-demo {
        grid-template-columns: 1fr;
        gap: 1.5rem;
      }

      .theme-controls {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
      }

      .layout-controls {
        flex-direction: column;
      }

      .performance-info {
        grid-template-columns: 1fr;
      }

      .performance-actions {
        flex-direction: column;
      }
    }

    /* Dark Theme Specific Styles */
    [data-theme="dark"] .theme-demo-container {
      background: var(--theme-bg-primary);
      color: var(--theme-text-primary);
    }

    [data-theme="dark"] .demo-section {
      background: var(--theme-bg-elevated);
      border-color: var(--theme-border-primary);
    }

    [data-theme="dark"] .theme-card {
      background: var(--theme-bg-secondary);
    }

    [data-theme="dark"] .layout-item {
      background: var(--theme-bg-tertiary);
    }

    [data-theme="dark"] .perf-card {
      background: var(--theme-bg-secondary);
    }
  `]
})
export class ThemeDemoComponent implements OnInit, OnDestroy {
  @ViewChild('demoContainer', { static: true }) demoContainer!: ElementRef<HTMLElement>;
  @ViewChild('dynamicElement', { static: true }) dynamicElement!: ElementRef<HTMLElement>;
  @ViewChild('layoutContainer', { static: true }) layoutContainer!: ElementRef<HTMLElement>;
  @ViewChild('interactiveElement', { static: true }) interactiveElement!: ElementRef<HTMLElement>;

  constructor(
    private themeService: ThemeService,
    private cssInJsService: CssInJsService,
    private advancedLayoutService: AdvancedLayoutService,
    private interactiveStylingService: InteractiveStylingService
  ) {}

  currentTheme = 'light';
  systemPreference = 'light';
  currentVariant = 'default';
  themeVariants: any[] = [];
  currentLayout = 'grid';
  currentInteractiveState = 'default';
  isAnimating = false;
  hasTransition = true;
  cssBundleSize = 'Calculating...';
  dynamicStylesCount = 0;
  layoutItems = Array.from({ length: 6 }, (_, i) => ({ id: i, content: `Item ${i + 1}` }));

  private layoutId = '';
  private interactiveElementId = '';
  private styleStateId = '';

  ngOnInit(): void {
    this.initializeThemeDemo();
    this.initializeLayoutDemo();
    this.initializeInteractiveDemo();
    this.initializePerformanceMonitoring();
  }

  ngOnDestroy(): void {
    this.cleanup();
  }

  private initializeThemeDemo(): void {
    // Subscribe to theme changes
    this.themeService.isDarkMode$.subscribe(isDark => {
      this.currentTheme = isDark ? 'dark' : 'light';
    });

    // Get system preference
    this.systemPreference = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

    // Get theme variants
    this.cssInJsService.getThemeVariants().subscribe(variants => {
      this.themeVariants = variants;
    });
  }

  private initializeLayoutDemo(): void {
    // Create grid layout
    const gridConfig: LayoutConfig = {
      id: 'demo-grid-layout',
      type: 'grid',
      config: {
        columns: 3,
        gap: '1rem',
        justifyItems: 'stretch',
        alignItems: 'stretch'
      } as GridConfig,
      breakpoints: [
        {
          name: 'mobile',
          minWidth: '0px',
          maxWidth: '767px',
          layout: { columns: 1, gap: '0.5rem' } as GridConfig
        },
        {
          name: 'tablet',
          minWidth: '768px',
          maxWidth: '1023px',
          layout: { columns: 2, gap: '0.75rem' } as GridConfig
        }
      ]
    };

    this.layoutId = this.advancedLayoutService.createLayout(gridConfig);
    this.advancedLayoutService.applyLayout(this.layoutContainer.nativeElement, this.layoutId);
  }

  private initializeInteractiveDemo(): void {
    // Create interactive element
    this.interactiveElementId = this.interactiveStylingService.createInteractiveElement(
      this.interactiveElement.nativeElement,
      ['default', 'hover', 'active', 'focus'],
      'default',
      true
    );

    // Create style state
    this.styleStateId = this.interactiveStylingService.createStyleState(
      this.interactiveElement.nativeElement,
      {
        'background-color': 'var(--theme-bg-secondary)',
        'border-color': 'var(--theme-border-primary)',
        'color': 'var(--theme-text-primary)'
      }
    );

    // Add state-specific styles
    this.interactiveStylingService.addStateStyles(this.styleStateId, 'hover', {
      'background-color': 'var(--primary-100)',
      'border-color': 'var(--primary-300)',
      'transform': 'scale(1.05)'
    });

    this.interactiveStylingService.addStateStyles(this.styleStateId, 'active', {
      'background-color': 'var(--primary-200)',
      'border-color': 'var(--primary-400)',
      'transform': 'scale(0.95)'
    });

    this.interactiveStylingService.addStateStyles(this.styleStateId, 'focus', {
      'background-color': 'var(--primary-50)',
      'border-color': 'var(--primary-500)',
      'box-shadow': '0 0 0 3px var(--primary-200)'
    });

    // Add animation
    const animation: AnimationConfig = {
      name: 'pulse',
      duration: '2s',
      timing: 'ease-in-out',
      iterationCount: 'infinite'
    };

    this.interactiveStylingService.addAnimation(this.styleStateId, animation);

    // Add transition
    const transition: TransitionConfig = {
      properties: ['all'],
      duration: '0.3s',
      timing: 'ease-in-out'
    };

    this.interactiveStylingService.addTransition(this.styleStateId, transition);

    // Subscribe to state changes
    this.interactiveStylingService.getElementState(this.interactiveElementId).subscribe(state => {
      this.currentInteractiveState = state || 'default';
    });
  }

  private initializePerformanceMonitoring(): void {
    // Simulate performance metrics
    this.cssBundleSize = '45.2 KB';
    this.dynamicStylesCount = 3;
  }

  toggleDynamicTheme(): void {
    const variants = ['default', 'trading', 'analytics'];
    const currentIndex = variants.indexOf(this.currentVariant);
    const nextIndex = (currentIndex + 1) % variants.length;
    this.applyThemeVariant(variants[nextIndex]);
  }

  applyThemeVariant(variantName: string): void {
    this.currentVariant = variantName;
    this.cssInJsService.applyThemeVariant(variantName);
  }

  switchToGridLayout(): void {
    this.currentLayout = 'grid';
    const gridConfig: GridConfig = {
      columns: 3,
      gap: '1rem',
      justifyItems: 'stretch',
      alignItems: 'stretch'
    };
    
    this.advancedLayoutService.applyLayout(this.layoutContainer.nativeElement, this.layoutId);
  }

  switchToFlexboxLayout(): void {
    this.currentLayout = 'flexbox';
    const flexboxConfig: FlexboxConfig = {
      direction: 'row',
      wrap: 'wrap',
      justify: 'space-between',
      align: 'stretch',
      alignContent: 'stretch',
      gap: '1rem'
    };
    
    this.advancedLayoutService.applyLayout(this.layoutContainer.nativeElement, this.layoutId);
  }

  switchToMasonryLayout(): void {
    this.currentLayout = 'masonry';
    // Masonry layout would be implemented here
    this.currentLayout = 'grid'; // Fallback for demo
  }

  cycleInteractiveState(): void {
    const states = ['default', 'hover', 'active', 'focus'];
    this.interactiveStylingService.toggleElementState(this.interactiveElementId, states);
  }

  toggleAnimation(): void {
    this.isAnimating = !this.isAnimating;
    if (this.isAnimating) {
      this.interactiveStylingService.addAnimation(this.styleStateId, {
        name: 'pulse',
        duration: '2s',
        timing: 'ease-in-out',
        iterationCount: 'infinite'
      });
    } else {
      // Stop animation by removing it
      this.interactiveStylingService.removeStyleState(this.styleStateId);
      this.styleStateId = this.interactiveStylingService.createStyleState(
        this.interactiveElement.nativeElement,
        {
          'background-color': 'var(--theme-bg-secondary)',
          'border-color': 'var(--theme-border-primary)',
          'color': 'var(--theme-text-primary)'
        }
      );
    }
  }

  toggleTransition(): void {
    this.hasTransition = !this.hasTransition;
    if (this.hasTransition) {
      this.interactiveStylingService.addTransition(this.styleStateId, {
        properties: ['all'],
        duration: '0.3s',
        timing: 'ease-in-out'
      });
    }
  }

  analyzeBundle(): void {
    // This would trigger the bundle analysis script
    console.log('Bundle analysis triggered');
    this.cssBundleSize = 'Analyzing...';
    setTimeout(() => {
      this.cssBundleSize = '45.2 KB';
    }, 2000);
  }

  lintCSS(): void {
    // This would trigger CSS linting
    console.log('CSS linting triggered');
    this.dynamicStylesCount = Math.floor(Math.random() * 10) + 1;
  }

  private cleanup(): void {
    if (this.layoutId) {
      this.advancedLayoutService.destroyLayout(this.layoutId);
    }
    if (this.interactiveElementId) {
      this.interactiveStylingService.removeInteractiveElement(this.interactiveElementId);
    }
    if (this.styleStateId) {
      this.interactiveStylingService.removeStyleState(this.styleStateId);
    }
  }
}
