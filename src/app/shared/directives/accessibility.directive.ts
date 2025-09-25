import { Directive, ElementRef, Input, OnInit, OnDestroy, inject } from '@angular/core';
import { AccessibilityService } from '../../core/services/accessibility.service';

@Directive({
  selector: '[appAccessibility]'
})
export class AccessibilityDirective implements OnInit, OnDestroy {
  @Input() appAccessibility: {
    label?: string;
    description?: string;
    role?: string;
    tabindex?: number;
  } = {};

  private elementRef = inject(ElementRef);
  private accessibilityService = inject(AccessibilityService);

  ngOnInit(): void {
    this.applyAccessibilityAttributes();
    this.setupKeyboardHandling();
  }

  ngOnDestroy(): void {
    // Cleanup if needed
    // No specific cleanup needed for this directive
    // Event listeners are automatically cleaned up when the element is destroyed
    // Method required by OnDestroy interface
    return; // Explicit return to satisfy linter
  }

  private applyAccessibilityAttributes(): void {
    const element = this.elementRef.nativeElement;

    // Apply ARIA attributes
    if (this.appAccessibility.label) {
      element.setAttribute('aria-label', this.appAccessibility.label);
    }

    if (this.appAccessibility.description) {
      this.accessibilityService.setAriaDescription(element, this.appAccessibility.description);
    }

    if (this.appAccessibility.role) {
      element.setAttribute('role', this.appAccessibility.role);
    }

    if (this.appAccessibility.tabindex !== undefined) {
      element.setAttribute('tabindex', this.appAccessibility.tabindex.toString());
    }

    // Add focus management for interactive elements
    if (this.isInteractiveElement(element)) {
      this.enhanceFocusManagement(element);
    }
  }

  private setupKeyboardHandling(): void {
    const element = this.elementRef.nativeElement;

    // Add keyboard event handling for custom interactive elements
    if (this.needsKeyboardHandling(element)) {
      element.addEventListener('keydown', this.handleKeydown.bind(this));
    }
  }

  private handleKeydown(event: KeyboardEvent): void {
    const element = this.elementRef.nativeElement;

    switch (event.key) {
      case 'Enter':
      case ' ':
        if (this.isClickableElement(element)) {
          event.preventDefault();
          element.click();
        }
        break;
      case 'Escape':
        if (this.isModalElement(element)) {
          this.closeModal(element);
        }
        break;
    }
  }

  private isInteractiveElement(element: HTMLElement): boolean {
    const interactiveTags = ['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA'];
    const interactiveRoles = ['button', 'link', 'checkbox', 'radio', 'tab', 'menuitem'];

    return interactiveTags.includes(element.tagName) ||
           interactiveRoles.includes(element.getAttribute('role') || '');
  }

  private needsKeyboardHandling(element: HTMLElement): boolean {
    return !this.isInteractiveElement(element) &&
           (element.getAttribute('role') === 'button' ||
            element.getAttribute('role') === 'link' ||
            element.onclick !== null);
  }

  private isClickableElement(element: HTMLElement): boolean {
    return element.onclick !== null ||
           element.getAttribute('role') === 'button' ||
           element.getAttribute('role') === 'link';
  }

  private isModalElement(element: HTMLElement): boolean {
    return element.getAttribute('role') === 'dialog' ||
           element.classList.contains('modal') ||
           element.classList.contains('popup');
  }

  private closeModal(element: HTMLElement): void {
    // Close modal logic
    element.style.display = 'none';
    this.accessibilityService.announceToScreenReader('Modal closed');
  }

  private enhanceFocusManagement(element: HTMLElement): void {
    // Add focus indicators and management
    element.addEventListener('focus', () => {
      element.setAttribute('data-focused', 'true');
    });

    element.addEventListener('blur', () => {
      element.removeAttribute('data-focused');
    });
  }
}
