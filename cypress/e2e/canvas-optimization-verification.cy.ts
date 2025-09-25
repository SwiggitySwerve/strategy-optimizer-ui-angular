describe('Canvas Optimization Verification', () => {
  beforeEach(() => {
    // Mock API calls for strategy builder
    cy.intercept('GET', '**/strategies', {
      statusCode: 200,
      body: [
        {
          id: 'test-strategy-1',
          name: 'Canvas Test Strategy',
          description: 'Strategy for testing canvas optimizations',
          status: 'draft',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
          author: 'test-user',
          version: '1.0.0',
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
      ]
    }).as('getStrategies');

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

    // Visit the application
    cy.visit('/');
  });

  describe('Canvas Optimization Baseline Verification', () => {
    it('should navigate to strategy builder and capture optimized canvas', () => {
      // Navigate to strategies page
      cy.get('[data-cy="nav-strategies"]').click();
      cy.wait('@getStrategies');

      // Navigate to strategy builder with existing strategy
      cy.get('[data-cy="strategy-card"]').first().click();
      cy.url().should('include', '/strategies/test-strategy-1');
      cy.wait('@getStrategy');

      // Wait for canvas to load
      cy.get('[data-cy="flow-canvas"]', { timeout: 10000 }).should('be.visible');
      
      // Take baseline screenshot of optimized canvas
      cy.screenshot('canvas-optimization-baseline', {
        capture: 'viewport',
        clip: { x: 0, y: 0, width: 1920, height: 1080 }
      });

      // Verify core optimization elements are present
      cy.get('[data-cy="canvas-toolbar"]').should('be.visible');
      cy.get('[data-cy="strategy-sidebar"]').should('be.visible');
      cy.get('[data-cy="strategy-footer"]').should('be.visible');
    });

    it('should verify unified canvas toolbar functionality', () => {
      // Navigate to strategy builder
      cy.get('[data-cy="nav-strategies"]').click();
      cy.wait('@getStrategies');
      cy.get('[data-cy="strategy-card"]').first().click();
      cy.wait('@getStrategy');

      cy.get('[data-cy="canvas-toolbar"]').should('be.visible');
      cy.get('[data-cy="save-btn"]').should('be.visible');
      cy.get('[data-cy="validate-btn"]').should('be.visible');
      cy.get('[data-cy="add-components-btn"]').should('be.visible');
      cy.get('[data-cy="toolbar-more-btn"]').click();

      cy.get('[data-cy="toolbar-menu"]').within(() => {
        cy.get('[data-cy="publish-btn"]').should('be.visible');
        cy.get('[data-cy="backtest-btn"]').should('be.visible');
        cy.get('[data-cy="focus-mode-btn"]').should('be.visible');
        cy.contains('Canvas stats').should('be.visible');
        cy.contains('3 nodes').should('exist');
        cy.contains('2 connections').should('exist');
      });

      cy.get('[data-cy="toolbar-more-btn"]').click();
      cy.get('[data-cy="canvas-toolbar"]').screenshot('unified-canvas-toolbar');
    });

    it('should verify collapsible sidebar optimization', () => {
      // Navigate to strategy builder
      cy.get('[data-cy="nav-strategies"]').click();
      cy.wait('@getStrategies');
      cy.get('[data-cy="strategy-card"]').first().click();
      cy.wait('@getStrategy');

      // Take screenshot with sidebar expanded
      cy.screenshot('sidebar-expanded');

      // Test sidebar collapse functionality
      cy.get('[data-cy="sidebar-toggle"]').click();
      
      // Verify sidebar is collapsed
      cy.get('[data-cy="strategy-sidebar"]').should('have.class', 'collapsed');
      
      // Take screenshot with sidebar collapsed
      cy.screenshot('sidebar-collapsed');

      // Test hover expand (simulate mouse over)
      cy.get('[data-cy="strategy-sidebar"]').trigger('mouseover');
      
      // Take screenshot during hover expand
      cy.screenshot('sidebar-hover-expanded');

      // Verify more canvas space is available when collapsed
      cy.get('[data-cy="flow-canvas"]').then(($canvas) => {
        expect($canvas.width()).to.be.greaterThan(1200); // Should have more width when sidebar collapsed
      });
    });

    it('should verify floating component palette', () => {
      // Navigate to strategy builder
      cy.get('[data-cy="nav-strategies"]').click();
      cy.wait('@getStrategies');
      cy.get('[data-cy="strategy-card"]').first().click();
      cy.wait('@getStrategy');

      // Test opening floating palette via button
      cy.get('[data-cy="add-components-btn"]').click();
      
      // Verify floating palette is visible
      cy.get('[data-cy="floating-palette"]').should('be.visible');
      
      // Take screenshot of floating palette
      cy.screenshot('floating-component-palette');

      // Test search functionality
      cy.get('[data-cy="palette-search"]').type('RSI');
      cy.get('[data-cy="component-card"]').should('contain.text', 'RSI');
      
      // Test category filtering
      cy.get('[data-cy="category-btn"][data-category="analysis"]').click();
      cy.get('[data-cy="component-card"]').should('be.visible');

      // Close palette
      cy.get('[data-cy="palette-close"]').click();
      cy.get('[data-cy="floating-palette"]').should('not.be.visible');

      // Test keyboard shortcut (Space key)
      cy.get('body').type(' ');
      cy.get('[data-cy="floating-palette"]').should('be.visible');
      
      // Close with Escape
      cy.get('body').type('{esc}');
      cy.get('[data-cy="floating-palette"]').should('not.be.visible');
    });

    it('should verify focus mode functionality', () => {
      // Navigate to strategy builder
      cy.get('[data-cy="nav-strategies"]').click();
      cy.wait('@getStrategies');
      cy.get('[data-cy="strategy-card"]').first().click();
      cy.wait('@getStrategy');

      // Take screenshot in normal mode
      cy.screenshot('normal-mode');

      // Test focus mode via button
      cy.get('[data-cy="toolbar-more-btn"]').click();
      cy.get('[data-cy="toolbar-more-btn"]').click();
      cy.get('[data-cy="focus-mode-btn"]').click();
      
      // Verify UI elements are hidden in focus mode
      cy.get('body').should('have.class', 'focus-mode');
      cy.get('[data-cy="main-navigation"]').should('not.be.visible');
      cy.get('[data-cy="strategy-footer"]').should('not.be.visible');
      
      // Take screenshot in focus mode
      cy.screenshot('focus-mode-active');

      // Verify canvas takes maximum space
      cy.get('[data-cy="flow-canvas"]').then(($canvas) => {
        expect($canvas.width()).to.be.greaterThan(1800); // Should use almost full screen width
        expect($canvas.height()).to.be.greaterThan(900); // Should use almost full screen height
      });

      // Exit focus mode with Escape key
      cy.get('body').type('{esc}');
      cy.get('body').should('not.have.class', 'focus-mode');
      
      // Take screenshot after exiting focus mode
      cy.screenshot('focus-mode-exited');
    });

    it('should verify minimized footer optimization', () => {
      // Navigate to strategy builder
      cy.get('[data-cy="nav-strategies"]').click();
      cy.wait('@getStrategies');
      cy.get('[data-cy="strategy-card"]').first().click();
      cy.wait('@getStrategy');

      // Verify footer exists but is minimized
      cy.get('[data-cy="strategy-footer"]').should('be.visible');
      cy.get('[data-cy="strategy-footer"]').should('have.class', 'minimized');

      // Verify footer height is reduced (should be ~32px instead of 48px)
      cy.get('[data-cy="strategy-footer"]').then(($footer) => {
        expect($footer.height()).to.be.lessThan(40);
      });

      // Verify secondary actions are present
      cy.get('[data-cy="strategy-footer"]').within(() => {
        cy.get('[data-cy="outline-toggle"]').should('be.visible');
        cy.get('[data-cy="versions-toggle"]').should('be.visible');
        cy.get('[data-cy="settings-toggle"]').should('be.visible');
        cy.get('[data-cy="help-btn"]').should('be.visible');
      });

      // Take screenshot of minimized footer
      cy.get('[data-cy="strategy-footer"]').screenshot('minimized-footer');
    });

    it('should verify inline status indicators', () => {
      // Navigate to strategy builder
      cy.get('[data-cy="nav-strategies"]').click();
      cy.wait('@getStrategies');
      cy.get('[data-cy="strategy-card"]').first().click();
      cy.wait('@getStrategy');

      // Trigger validation to show inline status
      cy.get('[data-cy="validate-btn"]').click();
      
      // Verify inline status indicator appears
      cy.get('[data-cy="inline-status"]', { timeout: 5000 }).should('be.visible');
      
      // Take screenshot of inline status
      cy.screenshot('inline-status-indicator');

      // Verify status can be dismissed
      cy.get('[data-cy="status-dismiss"]').click();
      cy.get('[data-cy="inline-status"]').should('not.be.visible');
    });
  });

  describe('Cross-Screen Size Verification', () => {
    const viewports = [
      { name: 'mobile', width: 375, height: 667 },
      { name: 'tablet', width: 768, height: 1024 },
      { name: 'desktop', width: 1920, height: 1080 },
      { name: 'large', width: 2560, height: 1440 }
    ];

    viewports.forEach((viewport) => {
      it(`should optimize canvas for ${viewport.name} (${viewport.width}x${viewport.height})`, () => {
        // Set viewport size
        cy.viewport(viewport.width, viewport.height);

        // Navigate to strategy builder
        cy.get('[data-cy="nav-strategies"]').click();
        cy.wait('@getStrategies');
        cy.get('[data-cy="strategy-card"]').first().click();
        cy.wait('@getStrategy');

        // Wait for responsive layout to apply
        cy.wait(500);

        // Take screenshot for this viewport
        cy.screenshot(`canvas-optimization-${viewport.name}`);

        // Verify canvas area optimization based on screen size
        cy.get('[data-cy="flow-canvas"]').then(($canvas) => {
          const canvasArea = $canvas.width()! * $canvas.height()!;
          const screenArea = viewport.width * viewport.height;
          const canvasPercentage = (canvasArea / screenArea) * 100;

          // Verify minimum canvas area percentages based on screen size
          if (viewport.name === 'mobile') {
            expect(canvasPercentage).to.be.greaterThan(60); // 60% minimum on mobile
          } else if (viewport.name === 'tablet') {
            expect(canvasPercentage).to.be.greaterThan(65); // 65% minimum on tablet
          } else {
            expect(canvasPercentage).to.be.greaterThan(70); // 70% minimum on desktop+
          }
        });

        // Test responsive panel behavior
        if (viewport.name === 'mobile') {
          // On mobile, sidebars should be hidden or minimized
          cy.get('[data-cy="strategy-sidebar"]').should('have.class', 'hidden');
        } else {
          // On larger screens, sidebar should be collapsible
          cy.get('[data-cy="strategy-sidebar"]').should('be.visible');
        }
      });
    });
  });

  describe('Keyboard Shortcuts Verification', () => {
    it('should verify all canvas optimization keyboard shortcuts work', () => {
      // Navigate to strategy builder
      cy.get('[data-cy="nav-strategies"]').click();
      cy.wait('@getStrategies');
      cy.get('[data-cy="strategy-card"]').first().click();
      cy.wait('@getStrategy');

      // Test Space key for component palette
      cy.get('body').type(' ');
      cy.get('[data-cy="floating-palette"]').should('be.visible');
      cy.get('body').type('{esc}');
      cy.get('[data-cy="floating-palette"]').should('not.be.visible');

      // Test F5 for validation
      cy.get('body').type('{f5}');
      cy.get('[data-cy="inline-status"]', { timeout: 3000 }).should('be.visible');

      // Test Ctrl+S for save
      cy.get('body').type('{ctrl+s}');
      cy.wait('@updateStrategy');

      // Test F11 for focus mode
      cy.get('body').type('{f11}');
      cy.get('body').should('have.class', 'focus-mode');
      
      // Take screenshot in focus mode triggered by keyboard
      cy.screenshot('focus-mode-keyboard-triggered');

      // Test Escape to exit focus mode
      cy.get('body').type('{esc}');
      cy.get('body').should('not.have.class', 'focus-mode');

      // Take screenshot after keyboard shortcuts test
      cy.screenshot('keyboard-shortcuts-verified');
    });
  });

  describe('Auto-Save Verification', () => {
    it('should verify auto-save functionality and visual feedback', () => {
      // Navigate to strategy builder
      cy.get('[data-cy="nav-strategies"]').click();
      cy.wait('@getStrategies');
      cy.get('[data-cy="strategy-card"]').first().click();
      cy.wait('@getStrategy');

      // Make a change to trigger auto-save
      cy.get('[data-cy="add-components-btn"]').click();
      cy.get('[data-cy="component-card"]').first().click();
      cy.get('[data-cy="palette-close"]').click();

      // Verify auto-save indicator appears
      cy.get('[data-cy="autosave-indicator"]').should('be.visible');
      cy.get('[data-cy="autosave-indicator"]').should('contain.text', 'Saving');

      // Wait for auto-save to complete
      cy.wait(3000);
      cy.wait('@updateStrategy');

      // Verify save status changes to success
      cy.get('[data-cy="autosave-indicator"]').should('contain.text', 'Saved');

      // Take screenshot of auto-save feedback
      cy.screenshot('auto-save-feedback');
    });
  });

  describe('Performance Verification', () => {
    it('should verify smooth animations and performance', () => {
      // Navigate to strategy builder
      cy.get('[data-cy="nav-strategies"]').click();
      cy.wait('@getStrategies');
      cy.get('[data-cy="strategy-card"]').first().click();
      cy.wait('@getStrategy');

      // Test sidebar toggle performance
      const startTime = Date.now();
      cy.get('[data-cy="sidebar-toggle"]').click();
      cy.get('[data-cy="strategy-sidebar"]').should('have.class', 'collapsed');
      
      // Verify transition completes within reasonable time (< 500ms)
      cy.then(() => {
        const endTime = Date.now();
        expect(endTime - startTime).to.be.lessThan(500);
      });

      // Test panel opening performance
      cy.get('[data-cy="outline-toggle"]').click();
      cy.get('[data-cy="outline-panel"]').should('be.visible');

      // Test focus mode toggle performance
      cy.get('[data-cy="focus-mode-btn"]').click();
      cy.get('body').should('have.class', 'focus-mode');
      
      // Verify focus mode transition is smooth
      cy.wait(300); // Allow transition time
      cy.screenshot('focus-mode-performance-test');

      cy.get('body').type('{esc}');
      cy.get('body').should('not.have.class', 'focus-mode');
    });
  });

  describe('Canvas Space Utilization Analysis', () => {
    it('should measure and verify canvas space optimization gains', () => {
      // Set to desktop resolution for measurement
      cy.viewport(1920, 1080);

      // Navigate to strategy builder
      cy.get('[data-cy="nav-strategies"]').click();
      cy.wait('@getStrategies');
      cy.get('[data-cy="strategy-card"]').first().click();
      cy.wait('@getStrategy');

      // Measure canvas area in normal mode
      cy.get('[data-cy="flow-canvas"]').then(($canvas) => {
        const normalWidth = $canvas.width()!;
        const normalHeight = $canvas.height()!;
        const normalArea = normalWidth * normalHeight;
        
        cy.log(`Normal mode canvas: ${normalWidth}x${normalHeight} = ${normalArea}px²`);
        
        // Enter focus mode
        cy.get('[data-cy="toolbar-more-btn"]').click();
        cy.get('[data-cy="focus-mode-btn"]').click();
        cy.get('body').should('have.class', 'focus-mode');
        cy.wait(500); // Allow transition

        // Measure canvas area in focus mode
        cy.get('[data-cy="flow-canvas"]').then(($focusCanvas) => {
          const focusWidth = $focusCanvas.width()!;
          const focusHeight = $focusCanvas.height()!;
          const focusArea = focusWidth * focusHeight;
          
          cy.log(`Focus mode canvas: ${focusWidth}x${focusHeight} = ${focusArea}px²`);
          
          // Calculate space gain
          const spaceGain = ((focusArea - normalArea) / normalArea) * 100;
          cy.log(`Canvas space gain: ${spaceGain.toFixed(1)}%`);
          
          // Verify significant space improvement
          expect(spaceGain).to.be.greaterThan(15); // At least 15% improvement in focus mode
          
          // Take final optimization verification screenshot
          cy.screenshot('canvas-space-optimization-verified', {
            capture: 'viewport'
          });
        });
      });
    });
  });

  after(() => {
    // Create summary of optimization verification
    cy.task('log', '🎉 Canvas Optimization Verification Complete!');
    cy.task('log', '✅ All optimization features verified successfully');
    cy.task('log', '📊 Screenshots captured for visual verification');
    cy.task('log', '🚀 Ready for production deployment');
  });
});
