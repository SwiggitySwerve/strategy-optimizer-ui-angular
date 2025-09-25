/// <reference types="cypress" />

describe('Strategies Directory E2E', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/strategies', { fixture: 'strategies.json' }).as('getStrategies');
    cy.visit('/strategies');
    cy.wait('@getStrategies');
  });

  it('shows a grid of strategy cards and navigates to builder on click', () => {
    cy.get('.strategy-grid .strategy-card').should('have.length.at.least', 1);
    cy.get('.strategy-grid .strategy-card').first().click();
    cy.url().should('match', /\/strategies\/.+/);
    cy.get('.nav-breadcrumbs').contains('Strategies');
  });

  it('filters by search and by tag chips', () => {
    cy.get('input.search-input').type('Gamma');
    cy.get('.strategy-grid .strategy-card').should('have.length', 1);

    // Clear search, then filter by tags
    cy.get('input.search-input').clear();
    cy.get('.tags-filter .tag-chip').contains('momentum').click();
    cy.get('.strategy-grid .strategy-card').each(($card) => {
      cy.wrap($card).find('.strategy-tags .tag').contains(/momentum|alpha/);
    });
  });

  it('paginates results and adjusts page size', () => {
    cy.get('.pagination-bar .page-info').should('exist');
    cy.get('.pagination-bar .btn').contains(/chevron-right/i).click({ force: true });
    cy.get('.pagination-bar .page-info').should('contain.text', 'Page');

    cy.get('#pageSize').select('24');
    cy.get('.pagination-bar .page-info').should('contain.text', 'Page 1');
  });

  it('navigates to New Strategy and shows correct breadcrumbs', () => {
    cy.get('.create-strategy-btn').click();
    cy.url().should('match', /\/strategies\/new$/);
    cy.get('.nav-breadcrumbs').within(() => {
      cy.contains('Strategies');
      cy.contains('New Strategy');
    });
  });

  it('loads a strategy and breadcrumb shows its name', () => {
    // Click a specific strategy and mock its load
    cy.intercept('GET', '**/strategies/a', {
      id: 'a',
      name: 'Alpha Strategy',
      description: 'Momentum based',
      status: 'active',
      strategy_type: 'trend_following',
      parameters: {},
      flow_data: { nodes: [], connections: [] },
      created_at: '2024-01-01T00:00:00.000Z',
      updated_at: '2024-01-02T00:00:00.000Z',
      created_by: 'user',
      version: 1
    }).as('getStrategyA');

    cy.get('.strategy-card .strategy-name').contains('Alpha Strategy').click();
    cy.wait('@getStrategyA');
    cy.get('.nav-breadcrumbs').contains('Alpha Strategy');
  });

  it('duplicates a strategy (POST /strategies) and navigates to copy with breadcrumb', () => {
    // Duplicate Alpha -> returns id d
    cy.intercept('POST', '**/strategies', (req) => {
      expect(req.body.name).to.contain('(Copy)');
      req.reply({
        id: 'd',
        name: req.body.name,
        description: req.body.description,
        status: 'draft',
        strategy_type: req.body.strategy_type || 'trend_following',
        parameters: req.body.parameters || {},
        flow_data: { nodes: [], connections: [] },
        created_at: '2024-04-01T00:00:00.000Z',
        updated_at: '2024-04-01T00:00:00.000Z',
        created_by: 'user',
        version: 1
      });
    }).as('postStrategy');

    cy.intercept('GET', '**/strategies/d', {
      id: 'd',
      name: 'Alpha Strategy (Copy)',
      description: 'Momentum based copy',
      status: 'draft',
      strategy_type: 'trend_following',
      parameters: {},
      flow_data: { nodes: [], connections: [] },
      created_at: '2024-04-01T00:00:00.000Z',
      updated_at: '2024-04-01T00:00:00.000Z',
      created_by: 'user',
      version: 1
    }).as('getStrategyD');

    // Open menu and click Duplicate
    cy.contains('.strategy-card', 'Alpha Strategy').within(() => {
      cy.get('.more-btn').click();
      cy.get('.card-menu .menu-item').contains('Duplicate').click();
    });

    cy.wait('@postStrategy');
    cy.wait('@getStrategyD');
    cy.url().should('match', /\/strategies\/d$/);
    cy.get('.nav-breadcrumbs').contains('Alpha Strategy (Copy)');
  });

  it('deletes a strategy and removes it from the grid', () => {
    // Start with 3 cards from fixture
    cy.get('.strategy-grid .strategy-card').should('have.length', 3);

    cy.on('window:confirm', (text) => {
      expect(text).to.match(/delete "Alpha Strategy"/i);
      return true;
    });

    cy.intercept('DELETE', '**/strategies/a', { statusCode: 200, body: {} }).as('deleteA');

    cy.contains('.strategy-card', 'Alpha Strategy').within(() => {
      cy.get('.more-btn').click();
      cy.get('.card-menu .menu-item.danger').contains('Delete').click();
    });

    cy.wait('@deleteA');
    cy.get('.strategy-grid .strategy-card').should('have.length', 2);
  });
});


