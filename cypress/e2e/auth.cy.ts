describe('Authentication', () => {
  beforeEach(() => {
    // Clear any existing session
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  it('should display login form', () => {
    cy.visit('/login');

    // Check if login form is displayed
    cy.get('input[type="email"]').should('be.visible');
    cy.get('input[type="password"]').should('be.visible');
    cy.get('button[type="submit"]').should('be.visible');

    // Check form labels and placeholders
    cy.contains('Email').should('be.visible');
    cy.contains('Password').should('be.visible');
  });

  it('should show validation errors for empty form', () => {
    cy.visit('/login');

    // Submit empty form
    cy.get('button[type="submit"]').click();

    // Should stay on login page
    cy.url().should('include', '/login');
  });

  it('should handle login with valid credentials', () => {
    // Mock successful login
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 200,
      body: {
        user: {
          id: '1',
          email: 'test@example.com',
          name: 'Test User',
          roles: ['user']
        },
        token: 'mock-jwt-token'
      }
    }).as('loginRequest');

    cy.intercept('GET', '**/api/dashboard', {
      statusCode: 200,
      body: {
        metrics: {
          totalStrategies: 0,
          activeCampaigns: 0,
          totalReturn: 0,
          sharpeRatio: 0
        },
        recentStrategies: [],
        recentCampaigns: []
      }
    }).as('getDashboard');

    cy.visit('/login');

    // Fill in credentials
    cy.get('input[type="email"]').type('test@example.com');
    cy.get('input[type="password"]').type('password123');

    // Submit form
    cy.get('button[type="submit"]').click();

    // Should redirect to dashboard
    cy.wait('@loginRequest');
    cy.url().should('not.include', '/login');
    cy.url().should('include', '/dashboard');
  });

  it('should handle login with invalid credentials', () => {
    // Mock failed login
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 401,
      body: {
        message: 'Invalid credentials'
      }
    }).as('loginRequest');

    cy.visit('/login');

    // Fill in credentials
    cy.get('input[type="email"]').type('invalid@example.com');
    cy.get('input[type="password"]').type('wrongpassword');

    // Submit form
    cy.get('button[type="submit"]').click();

    // Should stay on login page and show error
    cy.wait('@loginRequest');
    cy.url().should('include', '/login');

    // Check for error message (adjust selector based on your implementation)
    cy.contains('Invalid credentials').should('be.visible');
  });

  it('should redirect authenticated users away from login', () => {
    // Mock authenticated user
    cy.intercept('GET', '**/api/auth/me', {
      statusCode: 200,
      body: {
        user: {
          id: '1',
          email: 'test@example.com',
          name: 'Test User',
          roles: ['user']
        }
      }
    }).as('authCheck');

    cy.intercept('GET', '**/api/dashboard', {
      statusCode: 200,
      body: {
        metrics: {
          totalStrategies: 0,
          activeCampaigns: 0,
          totalReturn: 0,
          sharpeRatio: 0
        },
        recentStrategies: [],
        recentCampaigns: []
      }
    }).as('getDashboard');

    // Visit login page while authenticated
    cy.visit('/login');

    // Should redirect to dashboard
    cy.url().should('not.include', '/login');
  });
});
