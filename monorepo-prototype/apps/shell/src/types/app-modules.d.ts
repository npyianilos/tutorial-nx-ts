// Type declarations for app module aliases
// These are resolved by webpack at build time (not TypeScript)

declare module '@monorepo-prototype/onboard' {
  import { ComponentType } from 'react';
  export const App: ComponentType;
}

declare module '@monorepo-prototype/create' {
  import { ComponentType } from 'react';
  export const App: ComponentType;
}

declare module '@monorepo-prototype/delivery' {
  import { ComponentType } from 'react';
  export const App: ComponentType;
}

declare module '@monorepo-prototype/reporting' {
  import { ComponentType } from 'react';
  export const App: ComponentType;
}
