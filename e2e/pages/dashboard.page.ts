import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

export class DashboardPage extends BasePage {
  private page: Page;

  // Dashboard sections
  private overviewSection: Locator;
  private strategiesSection: Locator;
  private campaignsSection: Locator;
  private resultsSection: Locator;
  private analyticsSection: Locator;

  // Quick actions
  private newStrategyBtn: Locator;
  private newCampaignBtn: Locator;
  private viewResultsBtn: Locator;
  private settingsBtn: Locator;

  // Statistics cards
  private totalStrategiesCard: Locator;
  private activeCampaignsCard: Locator;
  private totalResultsCard: Locator;
  private performanceCard: Locator;

  // Recent activity
  private recentActivityList: Locator;
  private activityItems: Locator;

  constructor(page: Page) {
    super(page);
    this.page = page;

    // Initialize dashboard sections
    this.overviewSection = page.locator('.dashboard-overview');
    this.strategiesSection = page.locator('.strategies-section');
    this.campaignsSection = page.locator('.campaigns-section');
    this.resultsSection = page.locator('.results-section');
    this.analyticsSection = page.locator('.analytics-section');

    // Initialize quick actions
    this.newStrategyBtn = page.locator('[data-testid="new-strategy-btn"]');
    this.newCampaignBtn = page.locator('[data-testid="new-campaign-btn"]');
    this.viewResultsBtn = page.locator('[data-testid="view-results-btn"]');
    this.settingsBtn = page.locator('[data-testid="dashboard-settings-btn"]');

    // Initialize statistics cards
    this.totalStrategiesCard = page.locator('[data-testid="total-strategies-card"]');
    this.activeCampaignsCard = page.locator('[data-testid="active-campaigns-card"]');
    this.totalResultsCard = page.locator('[data-testid="total-results-card"]');
    this.performanceCard = page.locator('[data-testid="performance-card"]');

    // Initialize recent activity
    this.recentActivityList = page.locator('.recent-activity-list');
    this.activityItems = page.locator('.activity-item');
  }

  /**
   * Wait for dashboard to load completely
   */
  async waitForDashboardLoad(): Promise<void> {
    await this.waitForPageLoad();
    await expect(this.overviewSection).toBeVisible();
  }

  /**
   * Get dashboard statistics
   */
  async getDashboardStats(): Promise<{
    totalStrategies: number;
    activeCampaigns: number;
    totalResults: number;
    performance: string;
  }> {
    const totalStrategies = parseInt(await this.getText(this.totalStrategiesCard.locator('.stat-value')) || '0');
    const activeCampaigns = parseInt(await this.getText(this.activeCampaignsCard.locator('.stat-value')) || '0');
    const totalResults = parseInt(await this.getText(this.totalResultsCard.locator('.stat-value')) || '0');
    const performance = await this.getText(this.performanceCard.locator('.stat-value')) || '';

    return {
      totalStrategies,
      activeCampaigns,
      totalResults,
      performance
    };
  }

  /**
   * Navigate to strategy builder
   */
  async navigateToStrategyBuilder(): Promise<void> {
    await this.newStrategyBtn.click();
    await expect(this.page).toHaveURL(/.*strategy-builder.*/);
  }

  /**
   * Navigate to campaigns
   */
  async navigateToCampaigns(): Promise<void> {
    await this.newCampaignBtn.click();
    await expect(this.page).toHaveURL(/.*campaigns.*/);
  }

  /**
   * Navigate to results
   */
  async navigateToResults(): Promise<void> {
    await this.viewResultsBtn.click();
    await expect(this.page).toHaveURL(/.*results.*/);
  }

  /**
   * Get recent activity items
   */
  async getRecentActivity(): Promise<Array<{
    type: string;
    description: string;
    timestamp: string;
  }>> {
    const activities = [];

    const items = await this.activityItems.all();
    for (const item of items) {
      const type = await this.getText(item.locator('.activity-type')) || '';
      const description = await this.getText(item.locator('.activity-description')) || '';
      const timestamp = await this.getText(item.locator('.activity-timestamp')) || '';

      activities.push({
        type,
        description,
        timestamp
      });
    }

    return activities;
  }

  /**
   * Check if a specific activity exists
   */
  async hasActivity(description: string): Promise<boolean> {
    const activities = await this.getRecentActivity();
    return activities.some(activity => activity.description.includes(description));
  }

  /**
   * Navigate to a specific strategy from dashboard
   */
  async navigateToStrategy(strategyName: string): Promise<void> {
    const strategyLink = this.strategiesSection.locator(`text=${strategyName}`);
    await expect(strategyLink).toBeVisible();
    await strategyLink.click();
  }

  /**
   * Navigate to a specific campaign from dashboard
   */
  async navigateToCampaign(campaignName: string): Promise<void> {
    const campaignLink = this.campaignsSection.locator(`text=${campaignName}`);
    await expect(campaignLink).toBeVisible();
    await campaignLink.click();
  }

  /**
   * Open dashboard settings
   */
  async openSettings(): Promise<void> {
    await this.settingsBtn.click();
    await expect(this.page.locator('.dashboard-settings-modal')).toBeVisible();
  }

  /**
   * Refresh dashboard data
   */
  async refreshDashboard(): Promise<void> {
    const refreshBtn = this.page.locator('[data-testid="refresh-dashboard-btn"]');
    await refreshBtn.click();
    await this.waitForLoadingToComplete();
  }

  /**
   * Check if dashboard is in loading state
   */
  async isDashboardLoading(): Promise<boolean> {
    return await this.isLoading();
  }

  /**
   * Get dashboard title
   */
  async getDashboardTitle(): Promise<string> {
    const title = this.page.locator('.dashboard-title, h1');
    return await this.getText(title);
  }

  /**
   * Check if user is logged in (dashboard should be visible)
   */
  async isLoggedIn(): Promise<boolean> {
    return await this.overviewSection.isVisible();
  }

  /**
   * Logout from dashboard
   */
  async logout(): Promise<void> {
    const logoutBtn = this.page.locator('[data-testid="logout-btn"]');
    await logoutBtn.click();
    await expect(this.page).toHaveURL(/.*login.*/);
  }
}
