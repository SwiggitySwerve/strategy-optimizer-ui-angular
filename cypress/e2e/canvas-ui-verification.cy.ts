describe('Canvas UI Optimization Verification', () => {
  beforeEach(() => {
    // Mock strategy data
    cy.intercept('GET', '**/strategies/test-strategy-1', {
      statusCode: 200,
      body: {
        id: 'test-strategy-1',
        name: 'Canvas Test Strategy',
        description: 'Strategy for testing canvas optimizations',
        status: 'draft',
        flow_data: {
          nodes: [
            { id: 'node-1', type: 'price-data', position: { x: 100, y: 100 } },
            { id: 'node-2', type: 'sma-indicator', position: { x: 300, y: 100 } },
            { id: 'node-3', type: 'rsi-indicator', position: { x: 500, y: 100 } }
          ],
          connections: [
            { from: 'node-1', to: 'node-2' },
            { from: 'node-2', to: 'node-3' }
          ]
        }
      }
    }).as('getStrategy');

    cy.intercept('PUT', '**/strategies/*', {
      statusCode: 200,
      body: { success: true }
    }).as('updateStrategy');
  });

  it('should capture and verify canvas optimization UI', () => {
    // Go directly to strategy builder
    cy.visit('/strategies/test-strategy-1');
    cy.wait('@getStrategy');

    // Wait for canvas to fully load
    cy.wait(2000);

    // Take comprehensive screenshot of optimized canvas
    cy.screenshot('canvas-optimized-ui-full-view', {
      capture: 'viewport',
      clip: { x: 0, y: 0, width: 1920, height: 1080 }
    });

    // Verify main optimization elements are present
    cy.get('app-canvas-command-dock', { timeout: 10000 }).should('exist');
    cy.get('app-strategy-sidebar', { timeout: 10000 }).should('exist');
    cy.get('app-strategy-footer', { timeout: 10000 }).should('exist');

    // Test sidebar collapse/expand
    cy.get('app-strategy-sidebar').should('be.visible');
    cy.screenshot('sidebar-expanded-optimized');

    // Try to find and click sidebar toggle
    cy.get('p-button[icon="pi pi-chevron-left"]').click({ force: true });
    cy.wait(500);
    cy.screenshot('sidebar-collapsed-optimized');

    // Test focus mode if button exists
    cy.get('[data-cy="toolbar-more-btn"]').click();
    cy.get('body').then(($body) => {
      const focusBtn = $body.find('[data-cy="focus-mode-btn"]');
      if (focusBtn.length > 0) {
        cy.get('[data-cy="focus-mode-btn"]').click({ force: true });
        cy.wait(500);
        cy.screenshot('focus-mode-activated');

        // Exit focus mode
        cy.get('body').type('{esc}');
        cy.wait(500);
        cy.screenshot('focus-mode-exited');
      } else {
        cy.get('[data-cy="toolbar-more-btn"]').click({ force: true });
      }
    });

    // Test floating palette if add button exists
    cy.get('body').then(($body) => {
      const addBtn = $body.find('[data-cy="add-components-btn"]');
      if (addBtn.length > 0) {
        cy.get('[data-cy="add-components-btn"]').click({ force: true });
        cy.wait(500);
        cy.screenshot('floating-palette-opened');
        
        // Close palette
        cy.get('body').type('{esc}');
        cy.wait(500);
      }
    });

    // Take final comprehensive screenshot
    cy.screenshot('canvas-optimization-final-verification');
  });

  it('should test responsive behavior across screen sizes', () => {
    const viewports = [
      { name: 'mobile', width: 375, height: 667 },
      { name: 'tablet', width: 768, height: 1024 },
      { name: 'desktop', width: 1920, height: 1080 }
    ];

    viewports.forEach((viewport) => {
      cy.viewport(viewport.width, viewport.height);
      cy.visit('/strategies/test-strategy-1');
      cy.wait('@getStrategy');
      cy.wait(1000);

      // Take screenshot for each viewport
      cy.screenshot(`canvas-responsive-${viewport.name}`);

      // Verify canvas exists and is visible
      cy.get('app-flow-canvas-wrapper').should('be.visible');
    });
  });

  it('should verify navigation optimization', () => {
    cy.visit('/');
    
    // Take screenshot of optimized navigation
    cy.screenshot('navigation-optimized');

    // Navigate to strategies
    cy.visit('/strategies');
    cy.screenshot('strategies-page-optimized');

    // Navigate to strategy builder
    cy.visit('/strategies/test-strategy-1');
    cy.wait('@getStrategy');
    cy.wait(2000);

    // Take final navigation verification screenshot
    cy.screenshot('strategy-builder-navigation-complete');
  });
});
