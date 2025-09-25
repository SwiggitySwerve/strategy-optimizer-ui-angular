import { test, expect } from '@playwright/test';
import { StrategyBuilderPage } from './pages/strategy-builder.page';
import { TestDataHelper } from './utils/test-data-helper';

test.describe('Strategy Builder - Complete Workflow', () => {
  let strategyBuilder: StrategyBuilderPage;
  let testData: TestDataHelper;

  test.beforeEach(async ({ page }) => {
    strategyBuilder = new StrategyBuilderPage(page);
    testData = new TestDataHelper();

    // Navigate to the strategy builder
    await page.goto('/');
    await strategyBuilder.waitForPageLoad();
  });

  test('should create a new strategy from scratch', async ({ page }) => {
    const strategyName = `Test Strategy ${Date.now()}`;

    // Step 1: Create new strategy
    await strategyBuilder.createNewStrategy(strategyName);

    // Verify strategy is created
    await expect(page.locator('.strategy-title')).toContainText(strategyName);
    await expect(page.locator('.canvas-container')).toBeVisible();
  });

  test('should add nodes to the canvas', async ({ page }) => {
    const strategyName = `Node Test Strategy ${Date.now()}`;

    // Create strategy
    await strategyBuilder.createNewStrategy(strategyName);

    // Step 2: Add data node
    await strategyBuilder.addNodeToCanvas('price-data');
    await expect(page.locator('.node')).toHaveCount(1);

    // Step 3: Add indicator node
    await strategyBuilder.addNodeToCanvas('sma-indicator');
    await expect(page.locator('.node')).toHaveCount(2);

    // Step 4: Add condition node
    await strategyBuilder.addNodeToCanvas('threshold-condition');
    await expect(page.locator('.node')).toHaveCount(3);

    // Step 5: Add action node
    await strategyBuilder.addNodeToCanvas('buy-signal');
    await expect(page.locator('.node')).toHaveCount(4);
  });

  test('should connect nodes and create data flow', async ({ page }) => {
    const strategyName = `Connected Strategy ${Date.now()}`;

    // Create strategy and add nodes
    await strategyBuilder.createNewStrategy(strategyName);
    await strategyBuilder.addNodeToCanvas('price-data');
    await strategyBuilder.addNodeToCanvas('sma-indicator');
    await strategyBuilder.addNodeToCanvas('threshold-condition');
    await strategyBuilder.addNodeToCanvas('buy-signal');

    // Step 6: Connect nodes
    await strategyBuilder.connectNodes(0, 1); // Price Data -> SMA
    await strategyBuilder.connectNodes(1, 2); // SMA -> Condition
    await strategyBuilder.connectNodes(2, 3); // Condition -> Buy Signal

    // Verify connections exist
    await expect(page.locator('.connection')).toHaveCount(3);
  });

  test('should configure node properties', async ({ page }) => {
    const strategyName = `Configuration Test ${Date.now()}`;

    // Create strategy and add SMA indicator
    await strategyBuilder.createNewStrategy(strategyName);
    await strategyBuilder.addNodeToCanvas('sma-indicator');

    // Step 7: Configure node properties
    await strategyBuilder.selectNode(0);
    await strategyBuilder.configureNodeProperty('period', '20');
    await strategyBuilder.configureNodeProperty('label', 'Fast SMA');

    // Verify configuration is applied
    await expect(page.locator('.node-label')).toContainText('Fast SMA');
  });

  test('should validate strategy and show issues', async ({ page }) => {
    const strategyName = `Validation Test ${Date.now()}`;

    // Create strategy with unconnected nodes
    await strategyBuilder.createNewStrategy(strategyName);
    await strategyBuilder.addNodeToCanvas('sma-indicator');
    await strategyBuilder.addNodeToCanvas('buy-signal');

    // Step 8: Run validation
    await strategyBuilder.runValidation();

    // Verify validation panel shows issues
    await expect(page.locator('.validation-panel')).toBeVisible();
    await expect(page.locator('.validation-issue')).toHaveCountGreaterThan(0);
  });

  test('should save and reload strategy', async ({ page }) => {
    const strategyName = `Save Test Strategy ${Date.now()}`;

    // Create and configure strategy
    await strategyBuilder.createNewStrategy(strategyName);
    await strategyBuilder.addNodeToCanvas('price-data');
    await strategyBuilder.addNodeToCanvas('sma-indicator');
    await strategyBuilder.connectNodes(0, 1);

    // Step 9: Save strategy
    await strategyBuilder.saveStrategy();

    // Verify save notification
    await expect(page.locator('.notification')).toContainText('Strategy saved');

    // Step 10: Reload and verify
    await page.reload();
    await expect(page.locator('.strategy-title')).toContainText(strategyName);
    await expect(page.locator('.node')).toHaveCount(2);
    await expect(page.locator('.connection')).toHaveCount(1);
  });

  test('should execute strategy and show results', async ({ page }) => {
    const strategyName = `Execution Test ${Date.now()}`;

    // Create complete strategy
    await strategyBuilder.createNewStrategy(strategyName);
    await strategyBuilder.addNodeToCanvas('price-data');
    await strategyBuilder.addNodeToCanvas('sma-indicator');
    await strategyBuilder.addNodeToCanvas('threshold-condition');
    await strategyBuilder.addNodeToCanvas('buy-signal');

    // Connect nodes
    await strategyBuilder.connectNodes(0, 1);
    await strategyBuilder.connectNodes(1, 2);
    await strategyBuilder.connectNodes(2, 3);

    // Step 11: Execute strategy
    await strategyBuilder.executeStrategy();

    // Verify execution results
    await expect(page.locator('.execution-results')).toBeVisible();
    await expect(page.locator('.execution-status')).toContainText('completed');
  });

  test('should use different canvas settings', async ({ page }) => {
    const strategyName = `Settings Test ${Date.now()}`;

    // Create strategy
    await strategyBuilder.createNewStrategy(strategyName);

    // Step 12: Open canvas settings
    await strategyBuilder.openCanvasSettings();

    // Configure grid settings
    await strategyBuilder.configureCanvasSetting('gridEnabled', true);
    await strategyBuilder.configureCanvasSetting('snapToGrid', true);
    await strategyBuilder.configureCanvasSetting('gridSize', '25');

    // Verify settings are applied
    await expect(page.locator('.grid-lines')).toBeVisible();
  });

  test('should create strategy from template', async ({ page }) => {
    // Step 13: Use strategy template
    await strategyBuilder.createStrategyFromTemplate('trend-following');

    // Verify template is loaded
    await expect(page.locator('.node')).toHaveCountGreaterThan(3);
    await expect(page.locator('.connection')).toHaveCountGreaterThan(2);
  });

  test('should handle keyboard shortcuts', async ({ page }) => {
    const strategyName = `Keyboard Test ${Date.now()}`;

    // Create strategy
    await strategyBuilder.createNewStrategy(strategyName);

    // Step 14: Test keyboard shortcuts
    await page.keyboard.press('Control+s'); // Save
    await expect(page.locator('.notification')).toContainText('Strategy saved');

    await page.keyboard.press('Control+z'); // Undo
    await page.keyboard.press('Control+y'); // Redo

    await page.keyboard.press('Delete'); // Delete selected
    await page.keyboard.press('Control+a'); // Select all
  });

  test('should work on mobile devices', async ({ page, browserName }) => {
    test.skip(browserName !== 'webkit', 'Mobile tests only run on WebKit');

    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    const strategyName = `Mobile Test ${Date.now()}`;

    // Test mobile workflow
    await strategyBuilder.createNewStrategy(strategyName);
    await strategyBuilder.addNodeToCanvas('price-data');

    // Verify mobile layout
    await expect(page.locator('.mobile-toolbar')).toBeVisible();
    await expect(page.locator('.touch-friendly-nodes')).toBeVisible();
  });
});
