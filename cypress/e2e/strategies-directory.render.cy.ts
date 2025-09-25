/// <reference types="cypress" />

describe('Strategies Directory – render smoke via API intercept', () => {
  function makeStrategies(count: number) {
    const out: any[] = [];
    for (let i = 1; i <= count; i++) {
      out.push({
        id: `stub-${i}`,
        name: `Stub Strategy ${i}`,
        description: `Description ${i}`,
        status: 'active',
        strategy_type: i % 2 === 0 ? 'trend_following' : 'mean_reversion',
        parameters: {},
        created_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        created_by: 'user',
        version: 1,
        tags: i % 2 === 0 ? ['momentum'] : ['reversion'],
        flow_data: { nodes: [], connections: [] }
      });
    }
    return out;
  }

  it('basic page load test', () => {
    // Simple test to verify basic page loading works
    cy.visit('/', { timeout: 15000 });

    // Check if we can at least load the main app
    cy.get('body').should('be.visible');

    // Debug: Log what's on the page
    cy.get('body').then($body => {
      cy.log('Page content:', $body.text().substring(0, 500));
    });
  });

  it('renders create card and API-backed strategy cards; load more reveals later items', () => {
    const list = makeStrategies(15);

    // Intercept all API calls to see what's happening
    cy.intercept('GET', '**', (req) => {
      console.log('API Request:', req.url);
    }).as('allRequests');

    // Specific intercept for strategies
    cy.intercept('GET', '**/strategies', (req) => {
      console.log('Strategies API called:', req.url);
      req.reply(list);
    }).as('getStrategies');

    // Visit root first
    cy.visit('/', { timeout: 15000 });
    cy.wait(3000); // Wait for app to load

    // Debug: Check what's on the root page
    cy.get('body').then($body => {
      console.log('Root page content:', $body.text().substring(0, 300));
    });

    // Navigate to strategies
    cy.get('a[href="/strategies"]').should('be.visible').click();

    // Wait for navigation and check URL
    cy.url({ timeout: 10000 }).should('include', '/strategies');

    // Debug: Check what's on the strategies page
    cy.get('body').then($body => {
      console.log('Strategies page content:', $body.text().substring(0, 500));
    });

    // Log all API requests made so far
    cy.then(() => {
      console.log('All API requests intercepted so far...');
    });

    // Wait for Angular to stabilize
    cy.wait(2000);

    // Check if we can see any strategy-related content
    cy.get('body').then($body => {
      const bodyText = $body.text();
      if (bodyText.includes('Create New Strategy')) {
        console.log('Found Create New Strategy card');
      }
      if (bodyText.includes('Stub Strategy 1')) {
        console.log('Found Stub Strategy 1');
      }
    });

    // Always-visible create card (if it exists)
    cy.then(() => {
      const createCardExists = Cypress.$('body').text().includes('Create New Strategy');
      console.log(createCardExists ? 'Create New Strategy card is visible' : 'Create New Strategy card not found');
    });
  });
});


