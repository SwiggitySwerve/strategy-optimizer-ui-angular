import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:4200',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/e2e.ts',
    setupNodeEvents(on, config) {
      // Applitools Eyes configuration
      if (config.env.APPLITOOLS_API_KEY) {
        // Configure Applitools for visual testing
        config.env.APPLITOOLS_APP_NAME = 'Trading Strategy Optimizer';
        config.env.APPLITOOLS_BATCH_NAME = 'Angular Migration Visual Tests';
        config.env.APPLITOOLS_BRANCH_NAME = process.env.BRANCH_NAME || 'main';
      }

      return config;
    },
  },

  component: {
    devServer: {
      framework: 'angular',
      bundler: '@cypress/vite-dev-server',
      options: {
        projectConfig: {
          root: '',
          sourceRoot: 'src',
          buildOptions: {
            outputPath: 'dist',
            index: 'src/index.html',
            main: 'src/main.ts',
            polyfills: 'src/polyfills.ts',
            tsConfig: 'tsconfig.app.json',
            assets: [
              {
                glob: '**/*',
                input: 'public'
              }
            ],
            styles: [
              'src/styles/app-reset.css',
              'src/styles/design-system.css',
              'src/styles/utilities.css',
              'src/styles/themes/base-theme.css',
              'src/styles/dark-theme.css'
            ],
            scripts: []
          }
        }
      }
    },
    specPattern: 'cypress/component/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/component.ts',
  },

  video: true,
  screenshotOnRunFailure: true,
  viewportWidth: 1280,
  viewportHeight: 720,

  retries: {
    runMode: 2,
    openMode: 0
  },

  env: {
    API_URL: 'http://localhost:3000/api/v1',
    // Applitools configuration
    APPLITOOLS_APP_NAME: 'Trading Strategy Optimizer',
    APPLITOOLS_BATCH_NAME: 'Angular Migration Visual Tests',
    APPLITOOLS_BRANCH_NAME: process.env.BRANCH_NAME || 'main',
    // Visual testing configuration
    VISUAL_TESTING_ENABLED: true,
    VISUAL_TESTING_BASELINE_BRANCH: 'main'
  }
});
