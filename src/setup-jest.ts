import 'zone.js';
import 'zone.js/testing';
import { getTestBed } from '@angular/core/testing';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';

// Initialize Angular testing environment once
if (!(getTestBed() as any)['__angular_testing__initialized__']) {
  try {
    getTestBed().initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());
    (getTestBed() as any)['__angular_testing__initialized__'] = true;
  } catch {
    // already initialized
  }
}

// Type declarations for Jest
declare const jest: any;
declare const global: any;

// Jasmine compatibility shim for tests using jasmine API
// Minimal shim to support jasmine.createSpy used in some spec files
if (!(global as any).jasmine) {
  (global as any).jasmine = {};
}
(global as any).jasmine.createSpy = (name?: string) => {
  const fn: any = jest.fn();
  fn.and = {
    returnValue: (v: unknown) => fn.mockReturnValue(v),
    throwError: (e: unknown) => fn.mockImplementation(() => { throw e; }),
  };
  return fn;
};

// Jasmine spyOn shim for tests using spyOn
if (!(global as any).spyOn) {
  (global as any).spyOn = (obj: any, method: string) => {
    const original = obj[method];
    const spyFn: any = jest.fn();
    obj[method] = spyFn;
    spyFn.and = {
      returnValue: (v: unknown) => { spyFn.mockReturnValue(v as any); return spyFn; },
      callThrough: () => { spyFn.mockImplementation((...args: any[]) => original.apply(obj, args)); return spyFn; }
    };
    return spyFn;
  };
}

// Mock Chart.js for testing
Object.defineProperty(window, 'Chart', {
  writable: true,
  value: jest.fn().mockImplementation(() => ({
    destroy: jest.fn(),
    update: jest.fn(),
    reset: jest.fn(),
  })),
});

// Mock D3 for testing
Object.defineProperty(window, 'd3', {
  writable: true,
  value: {
    select: jest.fn(() => ({
      append: jest.fn(() => ({
        attr: jest.fn(() => ({
          style: jest.fn(() => ({
            on: jest.fn(() => ({
              remove: jest.fn(),
            })),
          })),
        })),
      })),
    })),
    scaleLinear: jest.fn(() => ({
      domain: jest.fn(() => ({
        range: jest.fn(),
      })),
    })),
    scaleBand: jest.fn(() => ({
      domain: jest.fn(() => ({
        range: jest.fn(() => ({
          padding: jest.fn(),
        })),
      })),
    })),
    axisBottom: jest.fn(() => ({
      scale: jest.fn(),
    })),
    axisLeft: jest.fn(() => ({
      scale: jest.fn(),
    })),
  },
});

// Mock WebSocket for testing
Object.defineProperty(window, 'WebSocket', {
  writable: true,
  value: jest.fn().mockImplementation(() => ({
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
    send: jest.fn(),
    close: jest.fn(),
    readyState: 1,
    CONNECTING: 0,
    OPEN: 1,
    CLOSING: 2,
    CLOSED: 3,
  })),
});

// Mock ResizeObserver
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});
