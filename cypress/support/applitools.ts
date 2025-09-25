// Applitools Eyes configuration for visual regression testing
import '@applitools/eyes-cypress';

// Global configuration for Applitools Eyes
Cypress.on('before:browser:launch', (browser = Cypress.browser, launchOptions) => {
  // Configure browser for visual testing
  if (browser.name === 'chrome') {
    launchOptions.args.push('--disable-web-security');
    launchOptions.args.push('--disable-features=VizDisplayCompositor');
  }
  return launchOptions;
});

// Custom command for visual regression testing
Cypress.Commands.add('takeVisualSnapshot', (name: string, options = {}) => {
  const defaultOptions = {
    tag: name,
    target: 'window',
    fully: true,
    ...options
  };

  cy.eyesCheckWindow(defaultOptions);
});

// Global beforeEach for visual tests
beforeEach(() => {
  // Set consistent viewport for visual tests
  cy.viewport(1200, 800);

  // Ensure consistent font loading
  cy.document().then((doc) => {
    const style = doc.createElement('style');
    style.innerHTML = `
      * {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
      }
    `;
    doc.head.appendChild(style);
  });
});

// Configuration for different visual test scenarios
export const visualTestConfig = {
  dashboard: {
    appName: 'Trading Strategy Optimizer',
    testName: 'Dashboard Visual Tests',
    browser: { width: 1200, height: 800 }
  },

  forms: {
    appName: 'Trading Strategy Optimizer',
    testName: 'Form Components Visual Tests',
    browser: { width: 800, height: 600 }
  },

  charts: {
    appName: 'Trading Strategy Optimizer',
    testName: 'Chart Components Visual Tests',
    browser: { width: 1000, height: 700 }
  },

  mobile: {
    appName: 'Trading Strategy Optimizer',
    testName: 'Mobile Layout Visual Tests',
    browser: { width: 375, height: 667 }
  }
};

// Helper function to configure Eyes for different test types
export function configureEyesForTest(testType: keyof typeof visualTestConfig) {
  const config = visualTestConfig[testType];

  cy.eyesOpen({
    appName: config.appName,
    testName: config.testName,
    browser: config.browser
  });
}

// Helper function for responsive visual testing
export function testResponsiveDesign(url: string, breakpoints: { width: number; height: number; name: string }[]) {
  breakpoints.forEach(breakpoint => {
    cy.viewport(breakpoint.width, breakpoint.height);
    cy.visit(url);

    cy.eyesOpen({
      appName: 'Trading Strategy Optimizer',
      testName: `Responsive Design - ${breakpoint.name}`,
      browser: { width: breakpoint.width, height: breakpoint.height }
    });

    cy.eyesCheckWindow({
      tag: `${breakpoint.name} Layout`,
      target: 'window',
      fully: true
    });

    cy.eyesClose();
  });
}

// Helper function for theme testing
export function testThemes(url: string, themes: string[]) {
  themes.forEach(theme => {
    cy.visit(url);

    cy.window().then((win) => {
      win.document.documentElement.setAttribute('data-theme', theme);
    });

    cy.eyesOpen({
      appName: 'Trading Strategy Optimizer',
      testName: `Theme Test - ${theme}`,
      browser: { width: 1200, height: 800 }
    });

    cy.eyesCheckWindow({
      tag: `${theme} Theme`,
      target: 'window',
      fully: true
    });

    cy.eyesClose();
  });
}

// Helper function for component interaction testing
export function testComponentInteractions(
  componentSelector: string,
  interactions: { action: () => void; description: string }[]
) {
  cy.eyesOpen({
    appName: 'Trading Strategy Optimizer',
    testName: 'Component Interaction Visual Tests',
    browser: { width: 1200, height: 800 }
  });

  interactions.forEach(({ action, description }) => {
    action();

    cy.eyesCheckWindow({
      tag: description,
      target: 'region',
      selector: componentSelector
    });
  });

  cy.eyesClose();
}
