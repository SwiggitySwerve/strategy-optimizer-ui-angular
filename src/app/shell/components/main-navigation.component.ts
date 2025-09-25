import { Component, inject } from '@angular/core';
import { CommonModule, AsyncPipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

import * as AuthActions from '../../store/actions/auth.actions';
import * as AuthSelectors from '../../store/selectors/auth.selectors';
import { AppState } from '../../store/app.state';
import { SharedModule } from '../../shared/shared.module';
import { ThemeToggleComponent } from '../../shared/components/ui/theme-toggle.component';
import { LayoutBreadcrumbsComponent } from '../../layout/breadcrumbs/layout-breadcrumbs.component';
import * as UiSelectors from '../../store/selectors/ui.selectors';
import * as StrategiesSelectors from '../../store/selectors/strategies.selectors';
import * as CampaignsSelectors from '../../store/selectors/campaigns.selectors';
import * as ResultsSelectors from '../../store/selectors/results.selectors';

interface NavigationItem {
  label: string;
  route: string;
  icon: string;
  badge?: Observable<string | number | null>;
}

@Component({
  selector: 'app-main-navigation',
  standalone: true,
  imports: [
    CommonModule,
    AsyncPipe,
    RouterModule,
    SharedModule,
    ThemeToggleComponent,
    LayoutBreadcrumbsComponent
  ],
  template: `
    <nav class="main-navigation" data-cy="main-navigation">
      <div class="nav-container">
        <!-- Main Navigation Bar -->
        <div class="nav-content">
          <!-- Left: Brand -->
          <div class="nav-brand">
            <div class="brand-logo">
              <i class="pi pi-chart-line"></i>
            </div>
            <div class="brand-text">
              <span class="brand-title">Axiom</span>
              <span class="brand-subtitle">Strategy Optimizer</span>
            </div>
          </div>

          <!-- Center: Main Navigation -->
          <div class="nav-menu">
            <a
              *ngFor="let item of navigationItems"
              [routerLink]="item.route"
              routerLinkActive="nav-item-active"
              class="nav-item"
              [attr.data-cy]="'nav-' + item.label.toLowerCase().replace(' ', '-')"
            >
              <i [class]="item.icon"></i>
              <span class="nav-label">{{ item.label }}</span>
              <span
                *ngIf="item.badge | async"
                class="nav-badge"
              >
                {{ item.badge | async }}
              </span>
            </a>
          </div>

          <!-- Right: User Actions -->
          <div class="nav-actions">
            <!-- Theme Toggle -->
            <div class="action-item">
              <app-theme-toggle></app-theme-toggle>
            </div>

            <!-- Notifications -->
            <div class="action-item">
              <button class="action-button notification-btn" title="Notifications">
                <i class="pi pi-bell"></i>
                <span class="notification-dot" *ngIf="hasNotifications"></span>
              </button>
            </div>

            <!-- User Profile -->
            <div class="action-item user-profile" appClickOutside (appClickOutside)="closeUserMenu()" *ngIf="user$ | async as user">
              <button
                (click)="toggleUserMenu()"
                class="action-button user-button"
                title="User Menu"
              >
                <div class="user-avatar">
                  <span class="user-initials">{{ getInitials(user?.name || '') }}</span>
                </div>
                <span class="user-name">{{ user?.name || 'User' }}</span>
                <i class="pi pi-chevron-down"></i>
              </button>

              <!-- User Menu Dropdown -->
              <div
                *ngIf="showUserMenu"
                class="user-dropdown"
              >
                <div class="user-info">
                  <p class="user-full-name">{{ user.name }}</p>
                  <p class="user-email">{{ user.email }}</p>
                </div>
                <a
                  [routerLink]="['/settings']"
                  class="dropdown-item"
                >
                  <i class="pi pi-cog"></i>
                  Settings
                </a>
                <button
                  (click)="logout()"
                  class="dropdown-item"
                >
                  <i class="pi pi-sign-out"></i>
                  Sign out
                </button>
              </div>
            </div>

            <!-- Mobile menu button -->
            <div class="action-item mobile-only">
              <button
                (click)="toggleMobileMenu()"
                class="action-button mobile-menu-btn"
                title="Menu"
              >
                <i class="pi pi-bars"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Breadcrumbs Row -->
        <div class="nav-breadcrumbs">
          <app-layout-breadcrumbs></app-layout-breadcrumbs>
        </div>

        <!-- Mobile Navigation Menu -->
        <div *ngIf="showMobileMenu" class="mobile-menu">
          <div class="mobile-menu-content">
            <a
              *ngFor="let item of navigationItems"
              [routerLink]="item.route"
              routerLinkActive="mobile-item-active"
              class="mobile-item"
              (click)="closeMobileMenu()"
            >
              <i [class]="item.icon"></i>
              <span class="mobile-label">{{ item.label }}</span>
            </a>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .main-navigation {
      background: white;
      border-bottom: 1px solid #e2e8f0;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      position: sticky;
      top: 0;
      z-index: 1000;
    }

    /* Dark mode styles */
    :host-context([data-theme="dark"]) .main-navigation {
      background: #1f2937;
      border-bottom-color: #374151;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    }

    .nav-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 24px;
    }

    .nav-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 64px;
      gap: 24px;
    }

    /* Brand Section */
    .nav-brand {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-shrink: 0;
    }

    .brand-logo {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #3b82f6 0%, #10b981 100%);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 20px rgba(59, 130, 246, 0.3);
    }

    .brand-logo i {
      font-size: 20px;
      color: white;
    }

    .brand-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .brand-title {
      font-size: 20px;
      font-weight: 700;
      color: #1e293b;
      line-height: 1;
    }

    .brand-subtitle {
      font-size: 12px;
      color: #64748b;
      font-weight: 500;
      line-height: 1;
    }

    /* Dark mode brand colors */
    :host-context([data-theme="dark"]) .brand-title {
      color: #f9fafb;
    }

    :host-context([data-theme="dark"]) .brand-subtitle {
      color: #9ca3af;
    }

    /* Main Navigation Menu */
    .nav-menu {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1 1 auto;
      justify-content: center;
      min-width: 0;
      white-space: nowrap;
      overflow-x: auto;
      scrollbar-width: none;
      padding: 0 16px;
    }
    .nav-menu::-webkit-scrollbar { display: none; }

    .nav-item {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 16px;
      color: #64748b;
      text-decoration: none;
      border-radius: 12px;
      font-weight: 500;
      font-size: 14px;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      border: 2px solid transparent;
      white-space: nowrap;
      min-height: 44px;
    }

    .nav-item:hover {
      color: #3b82f6;
      background: #f0f9ff;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
    }

    .nav-item-active {
      color: #3b82f6;
      background: #eff6ff;
      border-color: #3b82f6;
      box-shadow: 0 2px 8px rgba(59, 130, 246, 0.2);
    }

    /* Dark mode navigation items */
    :host-context([data-theme="dark"]) .nav-item {
      color: #9ca3af;
    }

    :host-context([data-theme="dark"]) .nav-item:hover {
      color: #60a5fa;
      background: #1e3a8a;
      box-shadow: 0 4px 12px rgba(96, 165, 250, 0.2);
    }

    :host-context([data-theme="dark"]) .nav-item-active {
      color: #60a5fa;
      background: #1e3a8a;
      border-color: #60a5fa;
      box-shadow: 0 2px 8px rgba(96, 165, 250, 0.3);
    }

    .nav-item i {
      font-size: 16px;
    }

    .nav-label {
      font-weight: 500;
      white-space: nowrap;
    }

    .nav-badge {
      background: #ef4444;
      color: white;
      font-size: 10px;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 10px;
      min-width: 18px;
      text-align: center;
    }

    /* User Actions Section */
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }

    .action-item {
      display: flex;
      align-items: center;
    }

    .action-button {
      background: none;
      border: none;
      padding: 12px;
      border-radius: 12px;
      color: #64748b;
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;
      min-height: 44px;
      min-width: 44px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .action-button:hover {
      background: #f1f5f9;
      color: #3b82f6;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
    }

    /* Dark mode buttons */
    :host-context([data-theme="dark"]) .action-button {
      color: #9ca3af;
    }

    :host-context([data-theme="dark"]) .action-button:hover {
      background: #374151;
      color: #60a5fa;
      box-shadow: 0 4px 12px rgba(96, 165, 250, 0.2);
    }

    .notification-btn {
      position: relative;
    }

    .notification-dot {
      position: absolute;
      top: 8px;
      right: 8px;
      width: 8px;
      height: 8px;
      background: #ef4444;
      border-radius: 50%;
      border: 2px solid white;
    }

    /* User Profile */
    .user-profile {
      position: relative;
    }

    .user-button {
      display: flex;
      align-items: center;
      gap: 12px;
      background: none;
      border: none;
      padding: 8px 16px;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.2s ease;
      color: #374151;
      min-height: 44px;
    }

    .user-button:hover {
      background: #f1f5f9;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
    }

    /* Dark mode user button */
    :host-context([data-theme="dark"]) .user-button {
      color: #e5e7eb;
    }

    :host-context([data-theme="dark"]) .user-button:hover {
      background: #374151;
      box-shadow: 0 4px 12px rgba(96, 165, 250, 0.2);
    }

    .user-avatar {
      width: 32px;
      height: 32px;
      background: linear-gradient(135deg, #3b82f6 0%, #10b981 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 700;
      font-size: 14px;
    }

    .user-name {
      font-weight: 500;
      font-size: 14px;
    }

    /* Breadcrumbs */
    .nav-breadcrumbs {
      border-top: 1px solid #e2e8f0;
      padding: 4px 0;
      overflow-x: auto;
      white-space: nowrap;
      scrollbar-width: none;
      min-height: 24px;
    }
    .nav-breadcrumbs::-webkit-scrollbar { display: none; }
    .nav-breadcrumbs .breadcrumb-list { gap: 4px; }
    .nav-breadcrumbs .breadcrumb-link,
    .nav-breadcrumbs .breadcrumb-current {
      padding: 2px 6px;
      font-size: 12px;
      line-height: 1.2;
    }
    .nav-breadcrumbs .breadcrumb-separator { font-size: 10px; }
    .nav-breadcrumbs .breadcrumb-label { 
      white-space: nowrap; 
      max-width: 120px;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Dark mode breadcrumb row */
    :host-context([data-theme="dark"]) .nav-breadcrumbs {
      border-top-color: #374151;
    }

    /* User Dropdown */
    .user-dropdown {
      position: absolute;
      top: 100%;
      right: 0;
      margin-top: 8px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.15);
      border: 1px solid #e2e8f0;
      min-width: 240px;
      overflow: hidden;
      z-index: 1000;
    }

    .user-info {
      padding: 20px;
      border-bottom: 1px solid #f1f5f9;
      background: #fafbfc;
    }

    .user-full-name {
      margin: 0 0 4px 0;
      font-weight: 700;
      color: #1e293b;
      font-size: 14px;
    }

    .user-email {
      margin: 0;
      color: #64748b;
      font-size: 12px;
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      color: #374151;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s ease;
      border: none;
      background: none;
      width: 100%;
      text-align: left;
      cursor: pointer;
    }

    .dropdown-item:hover {
      background: #f8fafc;
      color: #3b82f6;
    }

    /* Dark mode dropdown */
    :host-context([data-theme="dark"]) .user-dropdown {
      background: #1f2937;
      border-color: #374151;
      box-shadow: 0 20px 40px rgba(0,0,0,0.4);
    }

    :host-context([data-theme="dark"]) .user-info {
      background: #111827;
      border-bottom-color: #374151;
    }

    :host-context([data-theme="dark"]) .user-full-name {
      color: #f9fafb;
    }

    :host-context([data-theme="dark"]) .user-email {
      color: #9ca3af;
    }

    :host-context([data-theme="dark"]) .dropdown-item {
      color: #e5e7eb;
    }

    :host-context([data-theme="dark"]) .dropdown-item:hover {
      background: #374151;
      color: #60a5fa;
    }

    .dropdown-item i {
      font-size: 16px;
      color: #64748b;
    }

    .dropdown-item:hover i {
      color: #3b82f6;
    }

    :host-context([data-theme="dark"]) .dropdown-item i {
      color: #9ca3af;
    }

    :host-context([data-theme="dark"]) .dropdown-item:hover i {
      color: #60a5fa;
    }

    /* Mobile Menu */
    .mobile-menu-btn {
      display: none;
    }

    .mobile-menu {
      display: none;
      border-top: 1px solid #e2e8f0;
      background: #fafbfc;
    }

    .mobile-menu-content {
      padding: 16px 0;
    }

    .mobile-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 24px;
      color: #374151;
      text-decoration: none;
      font-weight: 500;
      font-size: 16px;
      transition: all 0.2s ease;
    }

    .mobile-item:hover {
      background: #f1f5f9;
      color: #3b82f6;
    }

    .mobile-item-active {
      background: #eff6ff;
      color: #3b82f6;
      border-right: 3px solid #3b82f6;
    }

    /* Dark mode mobile menu */
    :host-context([data-theme="dark"]) .mobile-menu {
      border-top-color: #374151;
      background: #111827;
    }

    :host-context([data-theme="dark"]) .mobile-item {
      color: #e5e7eb;
    }

    :host-context([data-theme="dark"]) .mobile-item:hover {
      background: #374151;
      color: #60a5fa;
    }

    :host-context([data-theme="dark"]) .mobile-item-active {
      background: #1e3a8a;
      color: #60a5fa;
      border-right-color: #60a5fa;
    }

    .mobile-item i {
      font-size: 18px;
    }

    /* Responsive design */
    @media (max-width: 1024px) {
      .nav-menu {
        display: none;
      }
      
      .mobile-menu-btn {
        display: block;
      }
      
      .mobile-menu {
        display: block;
      }
    }

    @media (max-width: 768px) {
      .nav-container {
        padding: 0 16px;
      }
      
      .nav-content {
        height: 56px;
        gap: 16px;
      }
      
      .brand-title { font-size: 18px; }
      .brand-subtitle { display: none; }
      
      .user-name {
        display: none;
      }
      
      .nav-actions {
        gap: 8px;
      }
      
      .nav-breadcrumbs { 
        padding: 2px 0; 
        min-height: 20px;
      }
    }

    @media (max-width: 480px) {
      .nav-content {
        height: 52px;
        gap: 12px;
      }
      
      .brand-logo {
        width: 36px;
        height: 36px;
      }
      
      .brand-title { font-size: 16px; }
      
      .action-button {
        padding: 10px;
        min-height: 40px;
        min-width: 40px;
      }
    }

    /* Utility classes */
    .mobile-only {
      display: none;
    }

    @media (max-width: 1024px) {
      .mobile-only {
        display: block;
      }
    }
  `]
})
export class MainNavigationComponent {
  showUserMenu = false;
  showMobileMenu = false;

  private store = inject(Store<AppState>);
  private router = inject(Router);

  user$ = this.store.select(AuthSelectors.selectUser);

  // Computed property for notifications
  get hasNotifications(): boolean {
    // This would need to be implemented based on your notification logic
    return false;
  }

  navigationItems = [
    {
      route: '/dashboard',
      label: 'Dashboard',
      icon: 'pi pi-home',
      badge: this.store.select(UiSelectors.selectDashboardNotifications)
    },
    {
      route: '/strategies',
      label: 'Strategies',
      icon: 'pi pi-sitemap',
      badge: this.store.select(StrategiesSelectors.selectStrategyNotifications)
    },
    {
      route: '/campaigns',
      label: 'Campaigns',
      icon: 'pi pi-rocket',
      badge: this.store.select(CampaignsSelectors.selectCampaignNotifications)
    },
    {
      route: '/results',
      label: 'Results',
      icon: 'pi pi-chart-bar',
      badge: this.store.select(ResultsSelectors.selectResultNotifications)
    },
    {
      route: '/risk',
      label: 'Risk Management',
      icon: 'pi pi-shield',
      badge: this.store.select(UiSelectors.selectRiskNotifications)
    },
    {
      route: '/monitoring',
      label: 'System Monitoring',
      icon: 'pi pi-desktop',
      badge: this.store.select(UiSelectors.selectSystemNotifications)
    }
  ];

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  closeUserMenu(): void {
    this.showUserMenu = false;
  }

  toggleMobileMenu(): void {
    this.showMobileMenu = !this.showMobileMenu;
  }

  closeMobileMenu(): void {
    this.showMobileMenu = false;
  }

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
}
