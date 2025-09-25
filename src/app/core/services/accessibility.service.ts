import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface AccessibilitySettings {
  highContrast: boolean;
  largeText: boolean;
  reducedMotion: boolean;
  screenReader: boolean;
  focusIndicator: boolean;
  colorBlind: boolean;
}

export interface ColorBlindSettings {
  type: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';
  severity: number;
}

@Injectable({
  providedIn: 'root'
})
export class AccessibilityService {
  private readonly storageKey = 'accessibility_settings';

  private defaultSettings: AccessibilitySettings = {
    highContrast: false,
    largeText: false,
    reducedMotion: false,
    screenReader: false,
    focusIndicator: true,
    colorBlind: false
  };

  private settingsSubject = new BehaviorSubject<AccessibilitySettings>(this.loadSettings());
  private colorBlindSubject = new BehaviorSubject<ColorBlindSettings>({ type: 'none', severity: 0 });

  public settings$ = this.settingsSubject.asObservable();
  public colorBlind$ = this.colorBlindSubject.asObservable();

  constructor() {
    this.initializeAccessibility();
    this.setupKeyboardNavigation();
    this.setupScreenReaderSupport();
  }

  private initializeAccessibility(): void {
    // Detect system preferences
    this.detectSystemPreferences();

    // Apply current settings
    this.applySettings(this.getSettings());

    // Set up accessibility announcements
    this.setupLiveRegion();

    // Initialize focus management
    this.initializeFocusManagement();
  }

  private detectSystemPreferences(): void {
    const mediaQueries = {
      highContrast: '(prefers-contrast: high)',
      reducedMotion: '(prefers-reduced-motion: reduce)',
      largeText: '(prefers-reduced-motion: reduce)' // Use motion preference as proxy
    };

    Object.entries(mediaQueries).forEach(([setting, query]) => {
      if (window.matchMedia && window.matchMedia(query).matches) {
        this.updateSetting(setting as keyof AccessibilitySettings, true);
      }
    });
  }

  private loadSettings(): AccessibilitySettings {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        return { ...this.defaultSettings, ...JSON.parse(stored) };
      }
    } catch (error) {
      console.warn('Failed to load accessibility settings:', error);
    }
    return this.defaultSettings;
  }

  private saveSettings(settings: AccessibilitySettings): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(settings));
    } catch (error) {
      console.warn('Failed to save accessibility settings:', error);
    }
  }

  // Public API methods
  getSettings(): AccessibilitySettings {
    return this.settingsSubject.value;
  }

  updateSetting(setting: keyof AccessibilitySettings, value: boolean): void {
    const newSettings = { ...this.getSettings(), [setting]: value };
    this.settingsSubject.next(newSettings);
    this.saveSettings(newSettings);
    this.applySettings(newSettings);
  }

  setColorBlindSettings(settings: ColorBlindSettings): void {
    this.colorBlindSubject.next(settings);
    this.applyColorBlindSettings(settings);
  }

  getColorBlindSettings(): ColorBlindSettings {
    return this.colorBlindSubject.value;
  }

  // Apply settings to the document
  private applySettings(settings: AccessibilitySettings): void {
    const documentElement = document.documentElement;

    // High contrast mode
    documentElement.setAttribute('data-high-contrast', settings.highContrast.toString());

    // Large text mode
    documentElement.setAttribute('data-large-text', settings.largeText.toString());

    // Reduced motion
    documentElement.setAttribute('data-reduced-motion', settings.reducedMotion.toString());

    // Screen reader mode
    documentElement.setAttribute('data-screen-reader', settings.screenReader.toString());

    // Focus indicator
    documentElement.setAttribute('data-focus-indicator', settings.focusIndicator.toString());

    // Color blind mode
    documentElement.setAttribute('data-color-blind', settings.colorBlind.toString());

    // Update CSS custom properties for dynamic theming
    this.updateCSSCustomProperties(settings);
  }

  private updateCSSCustomProperties(settings: AccessibilitySettings): void {
    const root = document.documentElement;

    if (settings.highContrast) {
      root.style.setProperty('--primary-color', '#000000');
      root.style.setProperty('--secondary-color', '#ffffff');
      root.style.setProperty('--text-color', '#000000');
      root.style.setProperty('--background-color', '#ffffff');
      root.style.setProperty('--border-color', '#000000');
    } else {
      // Reset to default values
      root.style.removeProperty('--primary-color');
      root.style.removeProperty('--secondary-color');
      root.style.removeProperty('--text-color');
      root.style.removeProperty('--background-color');
      root.style.removeProperty('--border-color');
    }

    if (settings.largeText) {
      root.style.setProperty('--font-size-base', '18px');
      root.style.setProperty('--font-size-large', '24px');
      root.style.setProperty('--font-size-xl', '32px');
    } else {
      root.style.removeProperty('--font-size-base');
      root.style.removeProperty('--font-size-large');
      root.style.removeProperty('--font-size-xl');
    }
  }

  private applyColorBlindSettings(settings: ColorBlindSettings): void {
    const root = document.documentElement;

    // Remove existing color blind classes
    root.classList.remove('color-blind-protanopia', 'color-blind-deuteranopia', 'color-blind-tritanopia');

    if (settings.type !== 'none') {
      root.classList.add(`color-blind-${settings.type}`);
      root.style.setProperty('--color-blind-severity', settings.severity.toString());
    } else {
      root.style.removeProperty('--color-blind-severity');
    }
  }

  // Keyboard navigation setup
  private setupKeyboardNavigation(): void {
    document.addEventListener('keydown', (event) => {
      this.handleKeyboardNavigation(event);
    });
  }

  private handleKeyboardNavigation(event: KeyboardEvent): void {
    const settings = this.getSettings();

    // Enhanced tab navigation
    if (event.key === 'Tab') {
      if (!settings.focusIndicator) {
        this.showFocusIndicator();
      }
    }

    // Escape key handling
    if (event.key === 'Escape') {
      this.handleEscapeKey();
    }

    // Skip to main content (Ctrl/Cmd + Home)
    if ((event.ctrlKey || event.metaKey) && event.key === 'Home') {
      event.preventDefault();
      this.skipToMainContent();
    }
  }

  private showFocusIndicator(): void {
    const style = document.createElement('style');
    style.textContent = `
      *:focus {
        outline: 2px solid #007acc !important;
        outline-offset: 2px !important;
      }
    `;
    style.id = 'focus-indicator';
    document.head.appendChild(style);

    // Remove after 3 seconds
    setTimeout(() => {
      const existing = document.getElementById('focus-indicator');
      if (existing) {
        existing.remove();
      }
    }, 3000);
  }

  private handleEscapeKey(): void {
    // Close modals, dropdowns, etc.
    const activeModal = document.querySelector('.modal.show');
    if (activeModal) {
      (activeModal as HTMLElement).style.display = 'none';
      this.announceToScreenReader('Modal closed');
    }

    // Close dropdowns
    const activeDropdowns = document.querySelectorAll('.dropdown.show');
    activeDropdowns.forEach(dropdown => {
      dropdown.classList.remove('show');
    });
  }

  private skipToMainContent(): void {
    const mainContent = document.querySelector('main, [role="main"], #main-content');
    if (mainContent) {
      (mainContent as HTMLElement).focus();
      (mainContent as HTMLElement).scrollIntoView({ behavior: 'smooth' });
    }
  }

  // Screen reader support
  private setupScreenReaderSupport(): void {
    // Announce page navigation
    this.settings$.subscribe(settings => {
      if (settings.screenReader) {
        this.enableScreenReaderMode();
      } else {
        this.disableScreenReaderMode();
      }
    });
  }

  private enableScreenReaderMode(): void {
    // Add screen reader only content
    this.addScreenReaderOnlyStyles();

    // Enhance ARIA attributes
    this.enhanceAriaAttributes();

    // Add skip links
    this.addSkipLinks();
  }

  private disableScreenReaderMode(): void {
    // Remove screen reader enhancements
    const srOnly = document.querySelectorAll('.sr-only');
    srOnly.forEach(el => el.remove());
  }

  private addScreenReaderOnlyStyles(): void {
    const style = document.createElement('style');
    style.textContent = `
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
    `;
    document.head.appendChild(style);
  }

  private enhanceAriaAttributes(): void {
    // Add missing ARIA attributes
    const buttons = document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])');
    buttons.forEach(button => {
      if (!button.textContent?.trim()) {
        button.setAttribute('aria-label', 'Button');
      }
    });

    // Add descriptions to form fields
    const inputs = document.querySelectorAll('input:not([aria-describedby])');
    inputs.forEach(input => {
      const label = document.querySelector(`label[for="${input.id}"]`);
      if (label && label.textContent) {
        input.setAttribute('aria-describedby', `${input.id}-description`);
        const desc = document.createElement('div');
        desc.id = `${input.id}-description`;
        desc.className = 'sr-only';
        desc.textContent = `Field for ${label.textContent}`;
        input.parentNode?.insertBefore(desc, input.nextSibling);
      }
    });
  }

  private addSkipLinks(): void {
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.textContent = 'Skip to main content';
    skipLink.className = 'skip-link sr-only';
    skipLink.style.cssText = `
      position: absolute;
      top: -40px;
      left: 6px;
      background: #000;
      color: #fff;
      padding: 8px;
      text-decoration: none;
      z-index: 1000;
    `;

    skipLink.addEventListener('focus', () => {
      skipLink.style.top = '6px';
    });

    skipLink.addEventListener('blur', () => {
      skipLink.style.top = '-40px';
    });

    document.body.insertBefore(skipLink, document.body.firstChild);
  }

  // Live region for announcements
  private setupLiveRegion(): void {
    const liveRegion = document.createElement('div');
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    liveRegion.id = 'accessibility-live-region';
    document.body.appendChild(liveRegion);
  }

  // Announce to screen readers
  announceToScreenReader(message: string): void {
    const liveRegion = document.getElementById('accessibility-live-region');
    if (liveRegion) {
      liveRegion.textContent = message;
      // Clear after announcement
      setTimeout(() => {
        liveRegion.textContent = '';
      }, 1000);
    }
  }

  // Focus management
  private initializeFocusManagement(): void {
    // Trap focus in modals
    this.setupFocusTrap();

    // Manage focus on route changes
    this.setupRouteFocusManagement();
  }

  private setupFocusTrap(): void {
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Tab') {
        const modal = document.querySelector('.modal.show');
        if (modal) {
          this.handleModalFocusTrap(event, modal as HTMLElement);
        }
      }
    });
  }

  private handleModalFocusTrap(event: KeyboardEvent, modal: HTMLElement): void {
    const focusableElements = modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    if (event.shiftKey) {
      if (document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  }

  private setupRouteFocusManagement(): void {
    // Focus management on navigation
    let previousUrl = '';
    // This would typically be integrated with Angular Router
    // For now, we'll use a simple approach
    setInterval(() => {
      const currentUrl = window.location.href;
      if (currentUrl !== previousUrl) {
        previousUrl = currentUrl;
        this.handleRouteChange();
      }
    }, 100);
  }

  private handleRouteChange(): void {
    // Focus on main content after navigation
    setTimeout(() => {
      const mainContent = document.querySelector('main, [role="main"], #main-content');
      if (mainContent) {
        (mainContent as HTMLElement).focus();
      }
    }, 100);
  }

  // Color contrast utilities
  checkColorContrast(foreground: string, background: string): number {
    // Simple contrast ratio calculation
    const fg = this.hexToRgb(foreground);
    const bg = this.hexToRgb(background);

    if (!fg || !bg) return 1;

    const fgLuminance = this.getLuminance(fg.r, fg.g, fg.b);
    const bgLuminance = this.getLuminance(bg.r, bg.g, bg.b);

    const brightest = Math.max(fgLuminance, bgLuminance);
    const darkest = Math.min(fgLuminance, bgLuminance);

    return (brightest + 0.05) / (darkest + 0.05);
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }

  private getLuminance(r: number, g: number, b: number): number {
    const [rs, gs, bs] = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  }

  // Utility methods for components
  getAriaLabel(element: HTMLElement): string {
    return element.getAttribute('aria-label') ||
           element.getAttribute('aria-labelledby') ||
           element.textContent?.trim() ||
           element.getAttribute('title') ||
           '';
  }

  setAriaLabel(element: HTMLElement, label: string): void {
    element.setAttribute('aria-label', label);
  }

  setAriaDescription(element: HTMLElement, description: string): void {
    const id = `${element.id || 'element'}-description`;
    element.setAttribute('aria-describedby', id);

    let descElement = document.getElementById(id);
    if (!descElement) {
      descElement = document.createElement('div');
      descElement.id = id;
      descElement.className = 'sr-only';
      element.parentNode?.insertBefore(descElement, element.nextSibling);
    }
    descElement.textContent = description;
  }

  // Validation methods
  validateAccessibility(element: HTMLElement): { isValid: boolean; issues: string[] } {
    const issues: string[] = [];

    // Check for alt text on images
    if (element.tagName === 'IMG' && !element.getAttribute('alt')) {
      issues.push('Image missing alt text');
    }

    // Check for accessible form labels
    if (element.tagName === 'INPUT' && !element.getAttribute('aria-label') && !element.getAttribute('aria-labelledby')) {
      const label = document.querySelector(`label[for="${element.id}"]`);
      if (!label) {
        issues.push('Input missing accessible label');
      }
    }

    // Check color contrast (simplified)
    const computedStyle = window.getComputedStyle(element);
    const color = computedStyle.color;
    const backgroundColor = computedStyle.backgroundColor;
    const contrast = this.checkColorContrast(color, backgroundColor);
    if (contrast < 4.5) {
      issues.push(`Low color contrast: ${contrast.toFixed(2)} (should be at least 4.5)`);
    }

    return {
      isValid: issues.length === 0,
      issues
    };
  }
}
