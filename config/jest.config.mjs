import { pathsToModuleNameMapper } from 'ts-jest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const tsconfigPath = join(__dirname, '..', 'tsconfig.spec.json');
const tsconfig = JSON.parse(readFileSync(tsconfigPath, 'utf8'));

export default {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/../src/setup-jest.ts'],
  roots: ['<rootDir>/../src'],

  collectCoverageFrom: [
    '../src/**/*.{ts,js}',
    '!../src/**/*.spec.ts',
    '!../src/**/*.d.ts',
    '!../src/main.ts',
    '!../src/polyfills.ts',
    '!../src/setup-jest.ts',
    '!../src/environments/**',
    '!../src/**/*.config.ts'
  ],

  coverageDirectory: '../coverage/jest',
  coverageReporters: ['html', 'text-summary', 'lcov'],

  testMatch: ['**/*.spec.ts'],
  moduleFileExtensions: ['ts', 'html', 'js', 'json'],

  moduleNameMapper: {
    '^@app/(.*)$': '<rootDir>/../src/app/$1',
    '^@env/(.*)$': '<rootDir>/../src/environments/$1',
    '^@shared/(.*)$': '<rootDir>/../src/app/shared/$1',
    '^@core/(.*)$': '<rootDir>/../src/app/core/$1',
    '^@features/(.*)$': '<rootDir>/../src/app/features/$1',
    '^@store/(.*)$': '<rootDir>/../src/app/store/$1',
    '^@swimlane/ngx-charts$': '<rootDir>/../src/test/jest-mocks/ngx-charts.ts',
    '^d3.*$': '<rootDir>/../src/test/jest-mocks/d3.ts'
  },

  transform: {
    '^.+\\.(ts|js|html)$': [
      'jest-preset-angular',
      {
        tsconfig: tsconfigPath,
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

