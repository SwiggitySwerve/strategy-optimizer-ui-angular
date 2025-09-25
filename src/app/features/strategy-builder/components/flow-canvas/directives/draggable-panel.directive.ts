import { AfterViewInit, Directive, ElementRef, HostListener, Input, OnDestroy, Renderer2, inject } from '@angular/core';

@Directive({
  selector: '[appDraggablePanel]',
  standalone: true
})
export class DraggablePanelDirective implements AfterViewInit, OnDestroy {
  @Input() dragRootSelector?: string;
  @Input() dragHandleSelector?: string;
  @Input() storageKey?: string;

  private isDragging = false;
  private startPointer = { x: 0, y: 0 };
  private startOffset = { left: 0, top: 0 };
  private moveUnlisten?: () => void;
  private upUnlisten?: () => void;
  private resizeUnlisten?: () => void;

  private host = inject(ElementRef<HTMLElement>);
  private renderer = inject(Renderer2);

  constructor() {}

  ngAfterViewInit(): void {
    const el = this.host.nativeElement;
    // Ensure absolute positioning for free dragging
    this.renderer.setStyle(el, 'position', 'absolute');

    // Restore persisted position
    if (this.storageKey) {
      try {
        const raw = localStorage.getItem(this.storageKey);
        if (raw) {
          const { left, top } = JSON.parse(raw) as { left: number; top: number };
          this.renderer.setStyle(el, 'left', `${left}px`);
          this.renderer.setStyle(el, 'top', `${top}px`);
        }
      } catch { /* ignore */ }
    }

    // Attach handle listener
    const handle = this.dragHandleSelector ? (el.querySelector(this.dragHandleSelector) as HTMLElement) : el;
    if (handle) {
      this.renderer.setStyle(handle, 'cursor', 'move');
      this.renderer.listen(handle, 'pointerdown', (e: PointerEvent) => this.onPointerDown(e));
    }

    // Listen for window resize to keep panels in bounds
    this.resizeUnlisten = this.renderer.listen('window', 'resize', () => this.onWindowResize());
  }

  ngOnDestroy(): void {
    this.detachMoveListeners();
    if (this.resizeUnlisten) {
      this.resizeUnlisten();
      this.resizeUnlisten = undefined;
    }
  }

  private onPointerDown(e: PointerEvent): void {
    // Only primary button
    if (e.button !== 0) return;
    this.isDragging = true;
    const el = this.host.nativeElement;
    this.startPointer = { x: e.clientX, y: e.clientY };
    this.startOffset = { left: el.offsetLeft, top: el.offsetTop };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);

    const move = (ev: PointerEvent) => this.onPointerMove(ev);
    const up = (ev: PointerEvent) => this.onPointerUp(ev);
    this.moveUnlisten = this.renderer.listen('window', 'pointermove', move);
    this.upUnlisten = this.renderer.listen('window', 'pointerup', up);
    e.preventDefault();
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.isDragging) return;
    const dx = e.clientX - this.startPointer.x;
    const dy = e.clientY - this.startPointer.y;

    const el = this.host.nativeElement;
    const root = this.getRootBounds();
    const width = el.offsetWidth;
    const height = el.offsetHeight;

    let left = this.startOffset.left + dx;
    let top = this.startOffset.top + dy;

    // Allow panels to move across full viewport when constrained to builder-canvas-area
    const allowFullViewport = this.dragRootSelector === '.builder-canvas-area';

    if (allowFullViewport) {
      // For builder canvas area, allow full viewport movement but keep at least 20px visible
      const minLeft = -width + 20; // Allow panel to go 20px off-screen left
      const minTop = -height + 20;  // Allow panel to go 20px off-screen top
      const maxLeft = root.width - 20;   // Keep at least 20px visible on right
      const maxTop = root.height - 20;   // Keep at least 20px visible on bottom

      left = Math.min(Math.max(left, minLeft), maxLeft);
      top = Math.min(Math.max(top, minTop), maxTop);
    } else {
      // Standard constraint to root bounds
      const minLeft = 0;
      const minTop = 0;
      const maxLeft = Math.max(0, root.width - width);
      const maxTop = Math.max(0, root.height - height);

      left = Math.min(Math.max(left, minLeft), maxLeft);
      top = Math.min(Math.max(top, minTop), maxTop);
    }

    this.renderer.setStyle(el, 'left', `${left}px`);
    this.renderer.setStyle(el, 'top', `${top}px`);
  }

  private onPointerUp(e: PointerEvent): void {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.detachMoveListeners();
    if (this.storageKey) {
      const el = this.host.nativeElement;
      try {
        localStorage.setItem(this.storageKey, JSON.stringify({ left: el.offsetLeft, top: el.offsetTop }));
      } catch { /* ignore */ }
    }
  }

  private detachMoveListeners(): void {
    if (this.moveUnlisten) { this.moveUnlisten(); this.moveUnlisten = undefined; }
    if (this.upUnlisten) { this.upUnlisten(); this.upUnlisten = undefined; }
  }

  private onWindowResize(): void {
    // Keep panel within viewport bounds when window is resized
    const el = this.host.nativeElement;
    const root = this.getRootBounds();
    const width = el.offsetWidth;
    const height = el.offsetHeight;

    let left = el.offsetLeft;
    let top = el.offsetTop;

    const allowFullViewport = this.dragRootSelector === '.builder-canvas-area';

    if (allowFullViewport) {
      // Ensure at least 20px remains visible
      const minLeft = -width + 20;
      const minTop = -height + 20;
      const maxLeft = root.width - 20;
      const maxTop = root.height - 20;

      left = Math.min(Math.max(left, minLeft), maxLeft);
      top = Math.min(Math.max(top, minTop), maxTop);
    } else {
      // Standard constraint
      const minLeft = 0;
      const minTop = 0;
      const maxLeft = Math.max(0, root.width - width);
      const maxTop = Math.max(0, root.height - height);

      left = Math.min(Math.max(left, minLeft), maxLeft);
      top = Math.min(Math.max(top, minTop), maxTop);
    }

    this.renderer.setStyle(el, 'left', `${left}px`);
    this.renderer.setStyle(el, 'top', `${top}px`);

    // Update stored position
    if (this.storageKey) {
      try {
        localStorage.setItem(this.storageKey, JSON.stringify({ left, top }));
      } catch { /* ignore */ }
    }
  }

  private getRootBounds(): { width: number; height: number } {
    if (this.dragRootSelector) {
      const root = document.querySelector(this.dragRootSelector) as HTMLElement | null;
      if (root) {
        // If root is builder-canvas-area, allow movement across full viewport
        if (this.dragRootSelector === '.builder-canvas-area') {
          return { width: window.innerWidth, height: window.innerHeight };
        }
        return { width: root.clientWidth, height: root.clientHeight };
      }
    }
    const parent = this.host.nativeElement.parentElement;
    if (parent) return { width: parent.clientWidth, height: parent.clientHeight };
    return { width: window.innerWidth, height: window.innerHeight };
  }
}


