import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

export class NavigationPage extends BasePage {
  private page: Page;

  // Main navigation elements
  private mainNav: Locator;
  private sidebar: Locator;
  private mobileMenu: Locator;
  private breadcrumbs: Locator;

  // Navigation items
  private dashboardLink: Locator;
  private strategiesLink: Locator;
  private campaignsLink: Locator;
  private resultsLink: Locator;
  private analyticsLink: Locator;
  private settingsLink: Locator;

  // User menu
  private userMenu: Locator;
  private profileLink: Locator;
  private logoutLink: Locator;

  // Search and breadcrumbs
  private searchInput: Locator;
  private breadcrumbItems: Locator;

  constructor(page: Page) {
    super(page);
    this.page = page;

    // Initialize main navigation
    this.mainNav = page.locator('.main-navigation, .navbar, header');
    this.sidebar = page.locator('.sidebar, .side-navigation');
    this.mobileMenu = page.locator('.mobile-menu, .hamburger-menu');
    this.breadcrumbs = page.locator('.breadcrumbs, .breadcrumb-nav');

    // Initialize navigation links
    this.dashboardLink = page.locator('[data-testid="nav-dashboard"], [href*="dashboard"]');
    this.strategiesLink = page.locator('[data-testid="nav-strategies"], [href*="strategies"]');
    this.campaignsLink = page.locator('[data-testid="nav-campaigns"], [href*="campaigns"]');
    this.resultsLink = page.locator('[data-testid="nav-results"], [href*="results"]');
    this.analyticsLink = page.locator('[data-testid="nav-analytics"], [href*="analytics"]');
    this.settingsLink = page.locator('[data-testid="nav-settings"], [href*="settings"]');

    // Initialize user menu
    this.userMenu = page.locator('.user-menu, .profile-menu');
    this.profileLink = page.locator('[data-testid="user-profile"]');
    this.logoutLink = page.locator('[data-testid="user-logout"]');

    // Initialize search and breadcrumbs
    this.searchInput = page.locator('.search-input, [data-testid="global-search"]');
    this.breadcrumbItems = page.locator('.breadcrumb-item, .breadcrumb-link');
  }

  /**
   * Wait for navigation to load
   */
  async waitForNavigationLoad(): Promise<void> {
    await expect(this.mainNav).toBeVisible();
  }

  /**
   * Navigate to dashboard
   */
  async goToDashboard(): Promise<void> {
    await this.dashboardLink.click();
    await expect(this.page).toHaveURL(/.*dashboard.*/);
  }

  /**
   * Navigate to strategies page
   */
  async goToStrategies(): Promise<void> {
    await this.strategiesLink.click();
    await expect(this.page).toHaveURL(/.*strategies.*/);
  }

  /**
   * Navigate to campaigns page
   */
  async goToCampaigns(): Promise<void> {
    await this.campaignsLink.click();
    await expect(this.page).toHaveURL(/.*campaigns.*/);
  }

  /**
   * Navigate to results page
   */
  async goToResults(): Promise<void> {
    await this.resultsLink.click();
    await expect(this.page).toHaveURL(/.*results.*/);
  }

  /**
   * Navigate to analytics page
   */
  async goToAnalytics(): Promise<void> {
    await this.analyticsLink.click();
    await expect(this.page).toHaveURL(/.*analytics.*/);
  }

  /**
   * Navigate to settings page
   */
  async goToSettings(): Promise<void> {
    await this.settingsLink.click();
    await expect(this.page).toHaveURL(/.*settings.*/);
  }

  /**
   * Open user menu
   */
  async openUserMenu(): Promise<void> {
    await this.userMenu.click();
    await expect(this.page.locator('.user-menu-dropdown')).toBeVisible();
  }

  /**
   * Go to user profile
   */
  async goToProfile(): Promise<void> {
    if (!(await this.page.locator('.user-menu-dropdown').isVisible())) {
      await this.openUserMenu();
    }
    await this.profileLink.click();
    await expect(this.page).toHaveURL(/.*profile.*/);
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    if (!(await this.page.locator('.user-menu-dropdown').isVisible())) {
      await this.openUserMenu();
    }
    await this.logoutLink.click();
    await expect(this.page).toHaveURL(/.*login.*/);
  }

  /**
   * Search for content
   */
  async search(query: string): Promise<void> {
    await this.searchInput.clear();
    await this.searchInput.fill(query);
    await this.searchInput.press('Enter');
    await this.waitForLoadingToComplete();
  }

  /**
   * Get current breadcrumbs
   */
  async getBreadcrumbs(): Promise<string[]> {
    const breadcrumbs = [];

    const items = await this.breadcrumbItems.all();
    for (const item of items) {
      const text = await this.getText(item);
      if (text.trim()) {
        breadcrumbs.push(text.trim());
      }
    }

    return breadcrumbs;
  }

  /**
   * Check if breadcrumb contains specific text
   */
  async hasBreadcrumb(text: string): Promise<boolean> {
    const breadcrumbs = await this.getBreadcrumbs();
    return breadcrumbs.some(breadcrumb => breadcrumb.includes(text));
  }

  /**
   * Click on breadcrumb item
   */
  async clickBreadcrumb(text: string): Promise<void> {
    const breadcrumb = this.breadcrumbItems.locator(`text=${text}`);
    await expect(breadcrumb).toBeVisible();
    await breadcrumb.click();
  }

  /**
   * Check if navigation item is active
   */
  async isNavItemActive(navItem: string): Promise<boolean> {
    const activeClass = '.active, [aria-current="page"]';
    let locator: Locator;

    switch (navItem.toLowerCase()) {
      case 'dashboard':
        locator = this.dashboardLink;
        break;
      case 'strategies':
        locator = this.strategiesLink;
        break;
      case 'campaigns':
        locator = this.campaignsLink;
        break;
      case 'results':
        locator = this.resultsLink;
        break;
      case 'analytics':
        locator = this.analyticsLink;
        break;
      case 'settings':
        locator = this.settingsLink;
        break;
      default:
        throw new Error(`Unknown navigation item: ${navItem}`);
    }

    return await locator.locator(activeClass).isVisible();
  }

  /**
   * Get current page from navigation
   */
  async getCurrentPage(): Promise<string> {
    const pages = ['dashboard', 'strategies', 'campaigns', 'results', 'analytics', 'settings'];

    for (const page of pages) {
      if (await this.isNavItemActive(page)) {
        return page;
      }
    }

    return 'unknown';
  }

  /**
   * Check if sidebar is visible
   */
  async isSidebarVisible(): Promise<boolean> {
    return await this.sidebar.isVisible();
  }

  /**
   * Toggle sidebar (for responsive design)
   */
  async toggleSidebar(): Promise<void> {
    const toggleBtn = this.page.locator('[data-testid="sidebar-toggle"]');
    await toggleBtn.click();
  }

  /**
   * Check if mobile menu is visible
   */
  async isMobileMenuVisible(): Promise<boolean> {
    return await this.mobileMenu.isVisible();
  }

  /**
   * Open mobile menu
   */
  async openMobileMenu(): Promise<void> {
    if (await this.isMobileMenuVisible()) {
      await this.mobileMenu.click();
      await expect(this.page.locator('.mobile-menu-dropdown')).toBeVisible();
    }
  }

  /**
   * Get navigation items count
   */
  async getNavigationItemsCount(): Promise<number> {
    return await this.page.locator('.nav-item, .navigation-link').count();
  }

  /**
   * Check if navigation is responsive
   */
  async isResponsive(): Promise<boolean> {
    const viewport = this.page.viewportSize();
    if (!viewport) return false;

    // If viewport is small and mobile menu is visible, it's responsive
    return viewport.width < 768 && await this.isMobileMenuVisible();
  }

  /**
   * Wait for navigation animation to complete
   */
  async waitForNavigationAnimation(): Promise<void> {
    await this.page.waitForTimeout(300); // Wait for CSS transitions
  }

  /**
   * Get current user name from navigation
   */
  async getCurrentUserName(): Promise<string> {
    const userName = this.userMenu.locator('.user-name, .username');
    return await this.getText(userName);
  }

  /**
   * Check if user is logged in (navigation should be visible)
   */
  async isLoggedIn(): Promise<boolean> {
    return await this.mainNav.isVisible() && await this.userMenu.isVisible();
  }
}
