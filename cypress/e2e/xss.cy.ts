/// <reference types="cypress" />

describe('XSS rendering checks', () => {
  it('renders names/descriptions as text without executing HTML/JS', () => {
    const malicious = [
      {
        id: 'x1',
        name: '<script>window.__pwned__=true</script>',
        description: '<img src=x onerror=alert(1)>',
        status: 'draft',
        strategy_type: 'trend_following',
        parameters: {},
        tags: [],
        flow_data: { nodes: [], connections: [] },
        created_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        created_by: 'user',
        version: 1
      }
    ];
    cy.intercept('GET', '**/strategies', malicious).as('getBad');
    cy.visit('/strategies');
    cy.wait('@getBad');

    cy.get('.strategy-card .strategy-name').should('contain.text', '<script>');
    cy.window().then((win) => {
      // Ensure nothing executed
      // @ts-ignore
      expect(win.__pwned__).to.be.undefined;
    });
  });
});


