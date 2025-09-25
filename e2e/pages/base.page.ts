import { Page, Locator, expect } from '@playwright/test';

/**
 * Base Page Object Model - Provides common functionality for all pages
 */
export class BasePage {
  protected page: Page;

  // Common UI elements
  protected loadingSpinner: Locator;
  protected errorMessage: Locator;
  protected successMessage: Locator;
  protected notificationContainer: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize common elements
    this.loadingSpinner = page.locator('.loading-spinner, .spinner, [data-loading="true"]');
    this.errorMessage = page.locator('.error-message, .alert-error');
    this.successMessage = page.locator('.success-message, .alert-success');
    this.notificationContainer = page.locator('.notification-container, .toast-container');
  }

  /**
   * Navigate to a specific URL
   */
  async navigateTo(url: string): Promise<void> {
    await this.page.goto(url);
  }

  /**
   * Wait for page to be fully loaded
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Wait for loading spinner to disappear
   */
  async waitForLoadingToComplete(): Promise<void> {
    await expect(this.loadingSpinner).toHaveCount(0);
  }

  /**
   * Check if loading spinner is visible
   */
  async isLoading(): Promise<boolean> {
    return await this.loadingSpinner.isVisible();
  }

  /**
   * Wait for an element to be visible with timeout
   */
  async waitForElement(locator: Locator, timeout: number = 5000): Promise<void> {
    await expect(locator).toBeVisible({ timeout });
  }

  /**
   * Wait for an element to be hidden
   */
  async waitForElementToHide(locator: Locator, timeout: number = 5000): Promise<void> {
    await expect(locator).toBeHidden({ timeout });
  }

  /**
   * Click an element and wait for navigation if it causes page change
   */
  async clickAndWaitForNavigation(locator: Locator): Promise<void> {
    const [response] = await Promise.all([
      this.page.waitForLoadState('networkidle'),
      locator.click()
    ]);
  }

  /**
   * Check if error message is displayed
   */
  async hasError(): Promise<boolean> {
    return await this.errorMessage.isVisible();
  }

  /**
   * Get error message text
   */
  async getErrorMessage(): Promise<string> {
    if (await this.hasError()) {
      return await this.errorMessage.textContent() || '';
    }
    return '';
  }

  /**
   * Check if success message is displayed
   */
  async hasSuccessMessage(): Promise<boolean> {
    return await this.successMessage.isVisible();
  }

  /**
   * Get success message text
   */
  async getSuccessMessage(): Promise<string> {
    if (await this.hasSuccessMessage()) {
      return await this.successMessage.textContent() || '';
    }
    return '';
  }

  /**
   * Check if notification is visible
   */
  async hasNotification(): Promise<boolean> {
    return await this.notificationContainer.isVisible();
  }

  /**
   * Get all notification texts
   */
  async getNotifications(): Promise<string[]> {
    const notifications = await this.notificationContainer.locator('.notification, .toast').all();
    const texts: string[] = [];

    for (const notification of notifications) {
      const text = await notification.textContent();
      if (text) {
        texts.push(text.trim());
      }
    }

    return texts;
  }

  /**
   * Wait for notification with specific text
   */
  async waitForNotification(text: string, timeout: number = 5000): Promise<void> {
    await expect(this.notificationContainer).toContainText(text, { timeout });
  }

  /**
   * Close notification if close button exists
   */
  async closeNotification(): Promise<void> {
    const closeBtn = this.notificationContainer.locator('.close-btn, .notification-close');
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
    }
  }

  /**
   * Take a screenshot for debugging
   */
  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({ path: `test-results/screenshots/${name}.png` });
  }

  /**
   * Wait for a specific amount of time
   */
  async waitForTimeout(ms: number): Promise<void> {
    await this.page.waitForTimeout(ms);
  }

  /**
   * Get current page URL
   */
  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  /**
   * Reload the current page
   */
  async reload(): Promise<void> {
    await this.page.reload();
  }

  /**
   * Get page title
   */
  async getPageTitle(): Promise<string> {
    return await this.page.title();
  }

  /**
   * Check if element is visible
   */
  async isVisible(locator: Locator): Promise<boolean> {
    return await locator.isVisible();
  }

  /**
   * Check if element is enabled
   */
  async isEnabled(locator: Locator): Promise<boolean> {
    return await locator.isEnabled();
  }

  /**
   * Scroll element into view
   */
  async scrollIntoView(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }

  /**
   * Get element text content
   */
  async getText(locator: Locator): Promise<string> {
    return await locator.textContent() || '';
  }

  /**
   * Get element attribute value
   */
  async getAttribute(locator: Locator, attribute: string): Promise<string | null> {
    return await locator.getAttribute(attribute);
  }

  /**
   * Type text into an input field
   */
  async typeText(locator: Locator, text: string): Promise<void> {
    await locator.clear();
    await locator.fill(text);
  }

  /**
   * Press a keyboard key
   */
  async pressKey(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }

  /**
   * Press multiple keys simultaneously
   */
  async pressKeys(keys: string[]): Promise<void> {
    const keyString = keys.join('+');
    await this.page.keyboard.press(keyString);
  }

  /**
   * Get the count of elements matching a locator
   */
  async getElementCount(locator: Locator): Promise<number> {
    return await locator.count();
  }
}
