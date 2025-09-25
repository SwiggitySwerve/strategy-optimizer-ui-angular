import { Injectable } from '@angular/core';
import { BehaviorSubject, fromEvent } from 'rxjs';
import { debounceTime, startWith, map } from 'rxjs';

export interface ScreenSize {
  width: number;
  height: number;
  category: 'mobile' | 'tablet' | 'desktop' | 'large';
}

export interface LayoutConfiguration {
  sidebarWidth: number;
  collapsedSidebarWidth: number;
  rightPanelWidth: number;
  showFooter: boolean;
  enableHoverExpand: boolean;
  useCompactMode: boolean;
  maxPanels: number;
  autoCollapse: boolean;
}

export interface ChromeOverlayState {
  catalogOpen: boolean;
  outlineOpen: boolean;
  versionsOpen: boolean;
  footerOpen: boolean;
}

export function enforceChromeOverlayPolicy(screen: ScreenSize, state: ChromeOverlayState): ChromeOverlayState {
  const normalized: ChromeOverlayState = {
    catalogOpen: !!state.catalogOpen,
    outlineOpen: !!state.outlineOpen,
    versionsOpen: !!state.versionsOpen,
    footerOpen: !!state.footerOpen
  };

  if (screen.category === 'large') {
    return { ...normalized };
  }

  return {
    catalogOpen: false,
    outlineOpen: false,
    versionsOpen: false,
    footerOpen: false
  };
}

@Injectable({
  providedIn: 'root'
})
export class ResponsiveLayoutService {
  private _currentScreen$ = new BehaviorSubject<ScreenSize>(this.getCurrentScreenSize());
  private _layoutConfig$ = new BehaviorSubject<LayoutConfiguration>(this.getDefaultConfig());
  
  public readonly currentScreen$ = this._currentScreen$.asObservable();
  public readonly layoutConfig$ = this._layoutConfig$.asObservable();

  private static readonly BREAKPOINTS = {
    mobile: 768,
    tablet: 1024,
    desktop: 1440,
    large: 1920
  };

  constructor() {
    // Delay setup to ensure window is available
    if (typeof window !== 'undefined') {
      this.setupResizeListener();
    } else {
      // Fallback for SSR or when window is not available
      console.warn('Window not available, using default screen size');
    }
  }

  private setupResizeListener(): void {
    if (typeof window === 'undefined') {
      return; // Skip if window is not available
    }

    fromEvent(window, 'resize')
      .pipe(
        debounceTime(150),
        startWith(null),
        map(() => this.getCurrentScreenSize())
      )
      .subscribe(screenSize => {
        this._currentScreen$.next(screenSize);
        this.updateLayoutConfiguration(screenSize);
      });
  }

  private getCurrentScreenSize(): ScreenSize {
    // Default values for when window is not available
    const width = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const height = typeof window !== 'undefined' ? window.innerHeight : 768;

    let category: ScreenSize['category'];
    if (width <= ResponsiveLayoutService.BREAKPOINTS.mobile) {
      category = 'mobile';
    } else if (width <= ResponsiveLayoutService.BREAKPOINTS.tablet) {
      category = 'tablet';
    } else if (width <= ResponsiveLayoutService.BREAKPOINTS.desktop) {
      category = 'desktop';
    } else {
      category = 'large';
    }

    return { width, height, category };
  }

  private updateLayoutConfiguration(screenSize: ScreenSize): void {
    const config = this.getConfigForScreenSize(screenSize);
    this._layoutConfig$.next(config);
  }

  private getConfigForScreenSize(screenSize: ScreenSize): LayoutConfiguration {
    switch (screenSize.category) {
      case 'mobile':
        return {
          sidebarWidth: 0, // Hidden by default on mobile
          collapsedSidebarWidth: 0,
          rightPanelWidth: Math.min(screenSize.width - 40, 320),
          showFooter: false, // Hide footer on mobile
          enableHoverExpand: false,
          useCompactMode: true,
          maxPanels: 1, // Only one panel at a time
          autoCollapse: true
        };

      case 'tablet':
        return {
          sidebarWidth: 280,
          collapsedSidebarWidth: 48,
          rightPanelWidth: 300,
          showFooter: true,
          enableHoverExpand: true,
          useCompactMode: true,
          maxPanels: 2,
          autoCollapse: true
        };

      case 'desktop':
        return {
          sidebarWidth: 320,
          collapsedSidebarWidth: 48,
          rightPanelWidth: 320,
          showFooter: true,
          enableHoverExpand: true,
          useCompactMode: false,
          maxPanels: 3,
          autoCollapse: false
        };

      case 'large':
        return {
          sidebarWidth: 360,
          collapsedSidebarWidth: 60,
          rightPanelWidth: 360,
          showFooter: true,
          enableHoverExpand: true,
          useCompactMode: false,
          maxPanels: 4,
          autoCollapse: false
        };

      default:
        return this.getDefaultConfig();
    }
  }

  private getDefaultConfig(): LayoutConfiguration {
    return {
      sidebarWidth: 320,
      collapsedSidebarWidth: 48,
      rightPanelWidth: 320,
      showFooter: true,
      enableHoverExpand: true,
      useCompactMode: false,
      maxPanels: 3,
      autoCollapse: false
    };
  }

  // Helper methods
  get currentScreen(): ScreenSize {
    return this._currentScreen$.value;
  }

  get layoutConfig(): LayoutConfiguration {
    return this._layoutConfig$.value;
  }

  get isMobile(): boolean {
    return this.currentScreen.category === 'mobile';
  }

  get isTablet(): boolean {
    return this.currentScreen.category === 'tablet';
  }

  get isDesktop(): boolean {
    return this.currentScreen.category === 'desktop' || this.currentScreen.category === 'large';
  }

  get canShowMultiplePanels(): boolean {
    return this.layoutConfig.maxPanels > 1;
  }

  get shouldAutoCollapse(): boolean {
    return this.layoutConfig.autoCollapse;
  }

  // Panel priority management
  getPanelPriority(panelType: string): number {
    const priorities = {
      'property': 1, // Highest priority - always shown when node selected
      'validation': 2,
      'data-preview': 3,
      'outline': 4,
      'versions': 5,
      'settings': 6  // Lowest priority
    };
    return priorities[panelType as keyof typeof priorities] || 10;
  }

  // Determine which panels should be visible based on current configuration
  getVisiblePanels(requestedPanels: string[]): string[] {
    const maxPanels = this.layoutConfig.maxPanels;
    
    // Sort panels by priority
    const sortedPanels = requestedPanels.sort((a, b) => 
      this.getPanelPriority(a) - this.getPanelPriority(b)
    );

    // Return only the highest priority panels that fit
    return sortedPanels.slice(0, maxPanels);
  }

  // CSS custom properties for dynamic styling
  getCSSCustomProperties(): { [key: string]: string } {
    const config = this.layoutConfig;
    
    return {
      '--sidebar-width': `${config.sidebarWidth}px`,
      '--sidebar-collapsed-width': `${config.collapsedSidebarWidth}px`,
      '--right-panel-width': `${config.rightPanelWidth}px`,
      '--footer-display': config.showFooter ? 'flex' : 'none',
      '--max-panels': config.maxPanels.toString(),
      '--compact-mode': config.useCompactMode ? '1' : '0'
    };
  }

  // Optimal canvas dimensions
  getOptimalCanvasDimensions(): { width: number; height: number } {
    const screen = this.currentScreen;
    const config = this.layoutConfig;

    // Calculate available space
    const sidebarSpace = config.sidebarWidth;
    const rightPanelSpace = config.rightPanelWidth;
    const footerSpace = config.showFooter ? 48 : 0; // Footer height
    const headerSpace = 120; // Navigation + toolbar space

    const availableWidth = screen.width - sidebarSpace - rightPanelSpace - 40; // 40px for margins
    const availableHeight = screen.height - headerSpace - footerSpace;

    return {
      width: Math.max(400, availableWidth), // Minimum 400px width
      height: Math.max(300, availableHeight) // Minimum 300px height
    };
  }

  applyChromeOverlayPolicy(state: ChromeOverlayState): ChromeOverlayState {
    return enforceChromeOverlayPolicy(this.currentScreen, state);
  }
}
