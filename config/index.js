// Configuration Index - Trading Strategy Optimization Platform
// This file provides centralized access to all configuration objects

const path = require('path');

// Base paths
const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'src');
const distDir = path.join(rootDir, 'dist');
const coverageDir = path.join(rootDir, 'coverage');

// Jest Configuration
const jestConfig = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: [path.join(srcDir, 'setup-jest.ts')],
  
  collectCoverageFrom: [
    'src/**/*.{ts,js}',
    '!src/**/*.spec.ts',
    '!src/**/*.d.ts',
    '!src/main.ts',
    '!src/polyfills.ts',
    '!src/setup-jest.ts',
    '!src/environments/**',
    '!src/**/*.config.ts'
  ],
  
  coverageDirectory: path.join(coverageDir, 'jest'),
  coverageReporters: ['html', 'text-summary', 'lcov'],
  
  testMatch: ['src/**/*.spec.ts'],
  moduleFileExtensions: ['ts', 'html', 'js', 'json'],
  
  moduleNameMapper: {
    '^@app/(.*)$': path.join(srcDir, 'app/$1'),
    '^@env/(.*)$': path.join(srcDir, 'environments/$1'),
    '^@shared/(.*)$': path.join(srcDir, 'app/shared/$1'),
    '^@core/(.*)$': path.join(srcDir, 'app/core/$1'),
    '^@features/(.*)$': path.join(srcDir, 'app/features/$1'),
    '^@store/(.*)$': path.join(srcDir, 'app/store/$1')
  },
  
  transform: {
    '^.+\\.(ts|js|html)$': [
      'jest-preset-angular',
      {
        tsconfig: path.join(rootDir, 'tsconfig.spec.json'),
        stringifyContentPathRegex: '\\.(html|svg)$'
      }
    ]
  },
  
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$)'],
  snapshotSerializers: [
    'jest-preset-angular/build/serializers/no-ng-attributes',
    'jest-preset-angular/build/serializers/ng-snapshot',
    'jest-preset-angular/build/serializers/html-comment'
  ],
  
  testEnvironment: 'jsdom',
  testEnvironmentOptions: {
    url: 'http://localhost:4200'
  }
};

// Stylelint Configuration
const stylelintConfig = {
  extends: [
    'stylelint-config-standard',
    'stylelint-config-recommended-vue'
  ],
  plugins: [
    'stylelint-order',
    'stylelint-scss'
  ],
  rules: {
    'at-rule-no-unknown': [
      true,
      {
        ignoreAtRules: [
          'tailwind',
          'apply',
          'variants',
          'responsive',
          'screen',
          'layer'
        ]
      }
    ],
    'declaration-block-trailing-semicolon': 'always',
    'declaration-block-no-duplicate-properties': true,
    'declaration-no-important': 'warn',
    'max-nesting-depth': 3,
    'no-duplicate-selectors': true,
    'order/order': ['custom-properties', 'dollar-variables', 'declarations', 'rules', 'at-rules'],
    'selector-class-pattern': [
      '^[a-z]([a-z0-9-]+)?(__([a-z0-9]+-?)+)?(--([a-z0-9]+-?)+){0,2}$',
      {
        message: 'Expected class selector to be kebab-case and optionally follow BEM methodology'
      }
    ],
    'selector-id-pattern': [
      '^[a-z]([a-z0-9-]+)?$',
      {
        message: 'Expected id selector to be kebab-case'
      }
    ],
    'selector-max-id': 1,
    'selector-no-qualifying-type': true,
    'scss/at-rule-no-unknown': true,
    'scss/dollar-variable-pattern': [
      '^[a-z]([a-z0-9-]+)?$',
      {
        message: 'Expected variable name to be kebab-case'
      }
    ],
    'scss/selector-no-redundant-nesting-selector': true
  },
  ignoreFiles: [
    'node_modules/**/*',
    'dist/**/*',
    'coverage/**/*',
    '**/*.min.css',
    '**/*.bundle.css'
  ]
};

// Jest JUnit Configuration
const jestJunitConfig = {
  outputDirectory: path.join(coverageDir, 'junit'),
  outputName: 'junit.xml'
};

// Karma Configuration (Legacy - consider removing)
const karmaConfig = {
  basePath: '',
  frameworks: ['jasmine', '@angular-devkit/build-angular'],
  plugins: [
    require('karma-jasmine'),
    require('karma-chrome-launcher'),
    require('karma-jasmine-html-reporter'),
    require('karma-coverage'),
    require('@angular-devkit/build-angular/plugins/karma')
  ],
  client: {
    jasmine: {},
    clearContext: false
  },
  jasmineHtmlReporter: {
    suppressAll: true
  },
  coverageReporter: {
    dir: path.join(coverageDir, 'trading-optimizer'),
    subdir: '.',
    reporters: [
      { type: 'html' },
      { type: 'text-summary' }
    ]
  },
  reporters: ['progress', 'kjhtml'],
  browsers: ['Chrome'],
  restartOnFileChange: true
};

// Export configurations
module.exports = {
  jest: jestConfig,
  stylelint: stylelintConfig,
  jestJunit: jestJunitConfig,
  karma: karmaConfig,
  paths: {
    root: rootDir,
    src: srcDir,
    dist: distDir,
    coverage: coverageDir
  }
};
