import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

export class StrategyBuilderPage extends BasePage {
  private page: Page;

  // Main page elements
  private strategyTitle: Locator;
  private canvasContainer: Locator;
  private canvasToolbar: Locator;
  private propertyPanel: Locator;
  private validationPanel: Locator;
  private outlinePanel: Locator;

  // Toolbar buttons
  private addNodeButton: Locator;
  private saveButton: Locator;
  private validateButton: Locator;
  private executeButton: Locator;
  private settingsButton: Locator;

  // Node palette
  private nodePalette: Locator;

  // Notification system
  private notificationContainer: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize main page elements
    this.strategyTitle = page.locator('.strategy-title');
    this.canvasContainer = page.locator('.canvas-container');
    this.canvasToolbar = page.locator('.canvas-toolbar');
    this.propertyPanel = page.locator('.property-panel');
    this.validationPanel = page.locator('.validation-panel');
    this.outlinePanel = page.locator('.outline-panel');

    // Initialize toolbar buttons
    this.addNodeButton = page.locator('[data-testid="add-node-btn"]');
    this.saveButton = page.locator('[data-testid="save-strategy-btn"]');
    this.validateButton = page.locator('[data-testid="validate-btn"]');
    this.executeButton = page.locator('[data-testid="execute-strategy-btn"]');
    this.settingsButton = page.locator('[data-testid="canvas-settings-btn"]');

    // Initialize node palette
    this.nodePalette = page.locator('.node-palette');

    // Initialize notification system
    this.notificationContainer = page.locator('.notification-container');
  }

  /**
   * Wait for the strategy builder page to fully load
   */
  async waitForPageLoad(): Promise<void> {
    await expect(this.canvasContainer).toBeVisible();
    await expect(this.canvasToolbar).toBeVisible();
  }

  /**
   * Create a new strategy
   */
  async createNewStrategy(name: string): Promise<void> {
    // Click on "New Strategy" button or navigate to new strategy page
    const newStrategyBtn = this.page.locator('[data-testid="new-strategy-btn"]');
    await expect(newStrategyBtn).toBeVisible();
    await newStrategyBtn.click();

    // Enter strategy name
    const nameInput = this.page.locator('[data-testid="strategy-name-input"]');
    await expect(nameInput).toBeVisible();
    await nameInput.fill(name);

    // Confirm creation
    const createBtn = this.page.locator('[data-testid="create-strategy-btn"]');
    await createBtn.click();

    // Wait for strategy to be created
    await expect(this.strategyTitle).toContainText(name);
  }

  /**
   * Add a node to the canvas
   */
  async addNodeToCanvas(nodeType: string): Promise<void> {
    // Open node palette if not visible
    if (!(await this.nodePalette.isVisible())) {
      await this.addNodeButton.click();
      await expect(this.nodePalette).toBeVisible();
    }

    // Select node type from palette
    const nodeOption = this.nodePalette.locator(`[data-node-type="${nodeType}"]`);
    await expect(nodeOption).toBeVisible();
    await nodeOption.click();

    // Click on canvas to place the node
    await this.canvasContainer.click({ position: { x: 200, y: 150 } });

    // Wait for node to appear
    await expect(this.page.locator('.node')).toHaveCountGreaterThan(0);
  }

  /**
   * Connect two nodes on the canvas
   */
  async connectNodes(sourceIndex: number, targetIndex: number): Promise<void> {
    const nodes = this.page.locator('.node');
    const sourceNode = nodes.nth(sourceIndex);
    const targetNode = nodes.nth(targetIndex);

    // Start connection from source node output handle
    const sourceHandle = sourceNode.locator('.output-handle').first();
    await sourceHandle.hover();
    await this.page.mouse.down();

    // Move to target node input handle
    const targetHandle = targetNode.locator('.input-handle').first();
    await targetHandle.hover();
    await this.page.mouse.up();

    // Verify connection was created
    await expect(this.page.locator('.connection')).toHaveCountGreaterThan(0);
  }

  /**
   * Select a node on the canvas
   */
  async selectNode(index: number): Promise<void> {
    const node = this.page.locator('.node').nth(index);
    await node.click();
    await expect(node).toHaveClass(/selected/);
  }

  /**
   * Configure a node property
   */
  async configureNodeProperty(propertyName: string, value: string): Promise<void> {
    // Ensure property panel is visible
    await expect(this.propertyPanel).toBeVisible();

    // Find the property input
    const propertyInput = this.propertyPanel.locator(`[data-property="${propertyName}"]`);
    await expect(propertyInput).toBeVisible();

    // Clear and set value
    await propertyInput.clear();
    await propertyInput.fill(value);

    // Wait for property to be applied
    await this.page.waitForTimeout(500);
  }

  /**
   * Run validation on the current strategy
   */
  async runValidation(): Promise<void> {
    await this.validateButton.click();
    await expect(this.validationPanel).toBeVisible();
  }

  /**
   * Save the current strategy
   */
  async saveStrategy(): Promise<void> {
    await this.saveButton.click();

    // Wait for save notification
    await expect(this.notificationContainer).toContainText('Strategy saved');
  }

  /**
   * Execute the current strategy
   */
  async executeStrategy(): Promise<void> {
    await this.executeButton.click();

    // Wait for execution to start
    await expect(this.page.locator('.execution-panel')).toBeVisible();
  }

  /**
   * Open canvas settings panel
   */
  async openCanvasSettings(): Promise<void> {
    await this.settingsButton.click();
    await expect(this.page.locator('.canvas-settings-panel')).toBeVisible();
  }

  /**
   * Configure a canvas setting
   */
  async configureCanvasSetting(settingName: string, value: string | boolean): Promise<void> {
    const settingsPanel = this.page.locator('.canvas-settings-panel');

    if (typeof value === 'boolean') {
      const checkbox = settingsPanel.locator(`[data-setting="${settingName}"]`);
      if (value) {
        await checkbox.check();
      } else {
        await checkbox.uncheck();
      }
    } else {
      const input = settingsPanel.locator(`[data-setting="${settingName}"]`);
      await input.clear();
      await input.fill(value);
    }
  }

  /**
   * Create strategy from a template
   */
  async createStrategyFromTemplate(templateName: string): Promise<void> {
    // Navigate to templates section
    const templatesBtn = this.page.locator('[data-testid="templates-btn"]');
    await templatesBtn.click();

    // Select template
    const templateOption = this.page.locator(`[data-template="${templateName}"]`);
    await templateOption.click();

    // Confirm template selection
    const useTemplateBtn = this.page.locator('[data-testid="use-template-btn"]');
    await useTemplateBtn.click();
  }

  /**
   * Get the current zoom level from the toolbar
   */
  async getZoomLevel(): Promise<string> {
    const zoomLevel = this.canvasToolbar.locator('.zoom-level');
    return await zoomLevel.textContent() || '';
  }

  /**
   * Zoom in on the canvas
   */
  async zoomIn(): Promise<void> {
    const zoomInBtn = this.canvasToolbar.locator('[data-testid="zoom-in-btn"]');
    await zoomInBtn.click();
  }

  /**
   * Zoom out on the canvas
   */
  async zoomOut(): Promise<void> {
    const zoomOutBtn = this.canvasToolbar.locator('[data-testid="zoom-out-btn"]');
    await zoomOutBtn.click();
  }

  /**
   * Fit canvas to screen
   */
  async fitToScreen(): Promise<void> {
    const fitBtn = this.canvasToolbar.locator('[data-testid="fit-screen-btn"]');
    await fitBtn.click();
  }

  /**
   * Clear the canvas
   */
  async clearCanvas(): Promise<void> {
    const clearBtn = this.canvasToolbar.locator('[data-testid="clear-canvas-btn"]');
    await clearBtn.click();

    // Confirm clearing
    const confirmBtn = this.page.locator('[data-testid="confirm-clear-btn"]');
    await confirmBtn.click();
  }

  /**
   * Get the count of nodes on the canvas
   */
  async getNodeCount(): Promise<number> {
    return await this.page.locator('.node').count();
  }

  /**
   * Get the count of connections on the canvas
   */
  async getConnectionCount(): Promise<number> {
    return await this.page.locator('.connection').count();
  }

  /**
   * Check if a notification with specific text is visible
   */
  async hasNotification(text: string): Promise<boolean> {
    return await this.notificationContainer.locator(`text=${text}`).isVisible();
  }

  /**
   * Wait for a specific notification to appear
   */
  async waitForNotification(text: string): Promise<void> {
    await expect(this.notificationContainer).toContainText(text);
  }
}
