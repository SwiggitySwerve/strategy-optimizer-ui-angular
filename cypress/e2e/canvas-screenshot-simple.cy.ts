describe('Canvas Optimization Screenshots', () => {
  it('should capture optimized UI screenshots', () => {
    // Visit the home page
    cy.visit('/');
    cy.wait(1000);

    // Take screenshot of optimized navigation
    cy.screenshot('optimized-navigation-home');

    // Try to visit dashboard
    cy.visit('/dashboard');
    cy.wait(1000);
    cy.screenshot('optimized-dashboard');

    // Try to visit strategies page
    cy.visit('/strategies');
    cy.wait(1000);
    cy.screenshot('optimized-strategies-page');

    // Try different screen sizes
    cy.viewport(375, 667); // Mobile
    cy.visit('/');
    cy.wait(1000);
    cy.screenshot('mobile-optimized-home');

    cy.viewport(768, 1024); // Tablet
    cy.visit('/');
    cy.wait(1000);
    cy.screenshot('tablet-optimized-home');

    cy.viewport(1920, 1080); // Desktop
    cy.visit('/');
    cy.wait(1000);
    cy.screenshot('desktop-optimized-home');

    // Try strategies page on desktop
    cy.visit('/strategies');
    cy.wait(1000);
    cy.screenshot('desktop-optimized-strategies');
  });
});
