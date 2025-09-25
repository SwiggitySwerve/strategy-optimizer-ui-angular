import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { filter, map, startWith } from 'rxjs/operators';
import { Observable, combineLatest } from 'rxjs';
import { Store } from '@ngrx/store';

import { AppState } from '../../../store/app.state';

interface BreadcrumbItem {
  label: string;
  url: string;
  icon?: string;
  isActive?: boolean;
}

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="breadcrumb-nav" *ngIf="breadcrumbs$ | async as breadcrumbs">
      <ol class="breadcrumb-list">
        <li class="breadcrumb-item">
          <a routerLink="/dashboard" class="breadcrumb-link">
            <i class="pi pi-home"></i>
            <span class="breadcrumb-label">Dashboard</span>
          </a>
        </li>

        <ng-container *ngFor="let breadcrumb of breadcrumbs; let isLast = last">
          <li class="breadcrumb-separator">
            <i class="pi pi-chevron-right"></i>
          </li>
          <li class="breadcrumb-item">
            <ng-container *ngIf="!isLast">
              <a [routerLink]="breadcrumb.url" class="breadcrumb-link">
                <i [class]="breadcrumb.icon" *ngIf="breadcrumb.icon"></i>
                <span class="breadcrumb-label">{{ breadcrumb.label }}</span>
              </a>
            </ng-container>

            <ng-container *ngIf="isLast">
              <span class="breadcrumb-current">
                <i [class]="breadcrumb.icon" *ngIf="breadcrumb.icon"></i>
                <span class="breadcrumb-label">{{ breadcrumb.label }}</span>
              </span>
            </ng-container>
          </li>
        </ng-container>
      </ol>
    </nav>
  `,
  styles: [`
    .breadcrumb-nav {
      background: transparent;
      border-bottom: none;
      padding: 0;
      position: static;
      top: auto;
      z-index: auto;
    }

    .breadcrumb-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 8px 24px 0 24px;
    }

    .breadcrumb-list {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .breadcrumb-item {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .breadcrumb-link {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 8px;
      color: #64748b;
      text-decoration: none;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .breadcrumb-link:hover {
      background: #f1f5f9;
      color: #3b82f6;
    }

    .breadcrumb-link i {
      font-size: 12px;
    }

    .breadcrumb-current {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 8px;
      color: #1e293b;
      font-size: 14px;
      font-weight: 600;
    }

    .breadcrumb-current i {
      font-size: 12px;
      color: #64748b;
    }

    .breadcrumb-separator {
      display: flex;
      align-items: center;
      color: #cbd5e1;
      font-size: 10px;
    }

    .breadcrumb-label {
      white-space: nowrap;
    }

    /* Dark mode styles */
    .dark .breadcrumb-nav {
      background: transparent;
      border-bottom-color: transparent;
    }

    .dark .breadcrumb-link {
      color: #9ca3af;
    }

    .dark .breadcrumb-link:hover {
      background: #374151;
      color: #60a5fa;
    }

    .dark .breadcrumb-current {
      color: #f9fafb;
    }

    .dark .breadcrumb-current i {
      color: #9ca3af;
    }

    .dark .breadcrumb-separator {
      color: #6b7280;
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .breadcrumb-container {
        padding: 8px 16px;
      }

      .breadcrumb-list {
        flex-wrap: wrap;
        gap: 4px;
      }

      .breadcrumb-label {
        max-width: 120px;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .breadcrumb-link,
      .breadcrumb-current {
        padding: 4px 6px;
        font-size: 13px;
      }
    }

    @media (max-width: 480px) {
      .breadcrumb-nav { top: auto; }

      .breadcrumb-label {
        max-width: 80px;
      }

      .breadcrumb-link i,
      .breadcrumb-current i {
        display: none;
      }
    }
  `]
})
export class BreadcrumbComponent {
  @Input() showHome: boolean = true;
  @Input() customLabels: { [key: string]: string } = {};

  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  private store = inject(Store<AppState>);

  breadcrumbs$: Observable<BreadcrumbItem[]> = this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
    startWith(null),
    map(() => this.buildBreadcrumbs(this.activatedRoute.root))
  );

  private buildBreadcrumbs(route: ActivatedRoute, url: string = '', breadcrumbs: BreadcrumbItem[] = []): BreadcrumbItem[] {
    const children: ActivatedRoute[] = route.children;

    if (children.length === 0) {
      return breadcrumbs;
    }

    for (const child of children) {
      const routeConfigPath: string = child.snapshot.routeConfig?.path || '';
      let nextUrl = url;
      if (routeConfigPath && routeConfigPath !== '**') {
        let pathToAppend = routeConfigPath;
        const params = child.snapshot.params || {};
        Object.keys(params).forEach(key => {
          pathToAppend = pathToAppend.replace(`:${key}`, params[key]);
        });
        nextUrl += `/${pathToAppend}`;
      }

      const label = this.getRouteLabel(child.snapshot);
      if (label) {
        breadcrumbs.push({
          label: label,
          url: nextUrl,
          icon: this.getRouteIcon(child.snapshot),
          isActive: false
        });
      }

      return this.buildBreadcrumbs(child, nextUrl, breadcrumbs);
    }

    return breadcrumbs;
  }

  private getRouteLabel(snapshot: any): string {
    // Check for custom label first
    const routePath = snapshot.routeConfig?.path;
    if (routePath && this.customLabels[routePath]) {
      return this.customLabels[routePath];
    }

    // Check for data in route config
    if (snapshot.routeConfig?.data?.['breadcrumb']) {
      return snapshot.routeConfig.data['breadcrumb'];
    }

    // Special handling for strategy IDs - prefer selected strategy name from store
    if (routePath === ':id' && snapshot.params?.['id']) {
      // Will be replaced reactively in breadcrumbs$ when store has the strategy
      return 'Strategy';
    }

    // Generate label from path
    if (routePath) {
      // Prefer display names for known segments
      const map: { [key: string]: string } = {
        'strategies': 'Strategies',
        'builder': 'Strategy Builder',
        'dashboard': 'Dashboard',
        'campaigns': 'Campaigns',
        'results': 'Results',
        'risk': 'Risk Management',
        'monitoring': 'System Monitoring'
      };
      if (map[routePath]) return map[routePath];
      return this.formatRoutePath(routePath, snapshot.params);
    }

    return '';
  }

  private getRouteIcon(snapshot: any): string {
    const routePath = snapshot.routeConfig?.path;

    const iconMap: { [key: string]: string } = {
      'strategies': 'pi pi-sitemap',
      'campaigns': 'pi pi-rocket',
      'results': 'pi pi-chart-bar',
      'dashboard': 'pi pi-home',
      'new': 'pi pi-plus',
      'builder': 'pi pi-cog'
    };

    return iconMap[routePath] || '';
  }

  private formatRoutePath(path: string, params: any): string {
    // Replace parameter placeholders with actual values
    let formattedPath = path;

    // Handle dynamic routes
    if (path.includes(':')) {
      Object.keys(params).forEach(key => {
        formattedPath = formattedPath.replace(`:${key}`, params[key]);
      });
    }

    // Convert to title case and clean up
    return formattedPath
      .split(/[-_\s]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
}
