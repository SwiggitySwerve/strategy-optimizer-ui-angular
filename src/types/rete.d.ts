import type { Injector } from '@angular/core';
import type { BaseSchemes } from 'rete';

declare module '@rete/angular-plugin' {
  export type AngularArea2D<Schemes extends BaseSchemes = any> = any;

  export class AngularPlugin<Schemes extends BaseSchemes = any, Extra = any> {
    constructor(options?: { injector?: Injector } & Record<string, unknown>);
    addPreset(preset: unknown): void;
    use?(plugin: unknown): void;
  }

  export const Presets: {
    classic: {
      setup(options?: unknown): unknown;
    };
  };
}

declare module 'rete-connection-plugin' {
  export class ConnectionPlugin<Schemes = any, Extra = any> {
    constructor(options?: Record<string, unknown>);
    addPreset(preset: unknown): void;
    use?(plugin: unknown): void;
  }

  export const Presets: {
    classic: {
      setup(options?: unknown): unknown;
    };
  };
}

declare module 'rete-history-plugin' {
  export class HistoryPlugin<Schemes = any> {
    constructor(options?: Record<string, unknown>);
    clear(): void;
    use?(plugin: unknown): void;
  }
}
