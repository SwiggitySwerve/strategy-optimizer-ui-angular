describe('Node Inspector Overlay', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/strategies/test-inspector', {
      statusCode: 200,
      body: {
        id: 'test-inspector',
        name: 'Inspector Strategy',
        description: 'Strategy used to verify node inspector overlay',
        status: 'draft',
        flow_data: {
          nodes: [
            {
              id: 'node-1',
              type: 'data',
              label: 'Price Feed',
              position: { x: 120, y: 180 },
              data: {
                inputs: [],
                outputs: [
                  { id: 'out-1', label: 'Series', direction: 'output' }
                ]
              }
            },
            {
              id: 'node-2',
              type: 'indicator',
              label: 'SMA',
              position: { x: 380, y: 180 },
              data: {
                inputs: [
                  { id: 'in-1', label: 'Source', direction: 'input' }
                ],
                outputs: []
              }
            }
          ],
          connections: [
            { id: 'conn-1', source: 'node-1', target: 'node-2', sourceHandle: 'out-1', targetHandle: 'in-1' }
          ],
          metadata: {}
        }
      }
    }).as('getInspectorStrategy');

    cy.intercept('GET', '**/strategies/templates/nodes', {
      statusCode: 200,
      body: []
    }).as('getNodeTemplates');

    cy.intercept('PUT', '**/strategies/*', {
      statusCode: 200,
      body: { success: true }
    }).as('saveStrategy');

    cy.visit('/strategies/test-inspector');
    cy.wait('@getInspectorStrategy');
    cy.wait('@getNodeTemplates');
  });

  it('aligns to the selected node and closes with Escape', () => {
    cy.get('[data-node-id="node-1"]', { timeout: 10000 })
      .should('be.visible')
      .click();

    cy.get('[data-cy="node-inspector"]', { timeout: 10000 }).should('be.visible');

    cy.get('[data-cy="node-inspector-anchor"]').then(($anchor) => {
      const anchorRect = $anchor[0].getBoundingClientRect();
      cy.get('[data-cy="node-inspector"]').then(($panel) => {
        const panelRect = $panel[0].getBoundingClientRect();
        expect(Math.abs(panelRect.top - anchorRect.top)).to.be.lessThan(80);
        expect(panelRect.left).to.be.greaterThan(anchorRect.right - 10);
      });
    });

    cy.get('body').type('{esc}');
    cy.get('[data-cy="node-inspector"]').should('not.exist');
    cy.get('[data-cy="node-inspector-anchor"]').should('not.exist');
  });
});
