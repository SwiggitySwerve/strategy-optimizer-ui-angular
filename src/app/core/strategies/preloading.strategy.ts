import { Injectable } from '@angular/core';
import { PreloadingStrategy, Route } from '@angular/router';
import { Observable, of, timer } from 'rxjs';
import { mergeMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class CustomPreloadingStrategy implements PreloadingStrategy {
  private preloadedModules: string[] = [];

  preload(route: Route, load: () => Observable<any>): Observable<any> {
    // Check if route should be preloaded
    if (this.shouldPreload(route)) {
      const delay = this.getPreloadDelay(route);

      if (delay > 0) {
        // Delay preloading to avoid blocking initial navigation
        return timer(delay).pipe(
          mergeMap(() => {
            console.log(`Preloading module: ${route.path}`);
            this.preloadedModules.push(route.path || 'unknown');
            return load();
          })
        );
      } else {
        // Preload immediately for critical routes
        console.log(`Immediately preloading critical module: ${route.path}`);
        this.preloadedModules.push(route.path || 'unknown');
        return load();
      }
    }

    return of(null);
  }

  private shouldPreload(route: Route): boolean {
    // Preload critical routes immediately
    const criticalRoutes = ['dashboard'];
    if (criticalRoutes.includes(route.path || '')) {
      return true;
    }

    // Preload frequently accessed routes with delay
    const frequentRoutes = ['strategies', 'campaigns', 'results'];
    if (frequentRoutes.includes(route.path || '')) {
      return true;
    }

    // Don't preload auth routes (only loaded when needed)
    if (route.path === 'login') {
      return false;
    }

    // Check for explicit preload flag
    return route.data?.['preload'] === true;
  }

  private getPreloadDelay(route: Route): number {
    // Critical routes load immediately
    const criticalRoutes = ['dashboard'];
    if (criticalRoutes.includes(route.path || '')) {
      return 0;
    }

    // Other routes load after a delay to improve initial page load
    const defaultDelay = 3000; // 3 seconds
    return route.data?.['preloadDelay'] || defaultDelay;
  }

  // Method to check if a module has been preloaded
  isModulePreloaded(path: string): boolean {
    return this.preloadedModules.includes(path);
  }

  // Method to get list of preloaded modules
  getPreloadedModules(): string[] {
    return [...this.preloadedModules];
  }
}
