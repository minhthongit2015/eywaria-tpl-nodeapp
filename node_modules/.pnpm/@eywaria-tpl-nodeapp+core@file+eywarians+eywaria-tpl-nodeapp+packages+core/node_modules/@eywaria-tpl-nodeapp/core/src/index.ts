/**
 * Public entry point for `@eywaria-tpl-nodeapp/core`.
 *
 * Re-exports the worker's unit-of-work function, its loop scheduler, and their supporting
 * types so runtime adapters (see `@eywaria-tpl-nodeapp/runtime`) never need to reach into
 * `worker.ts` directly.
 */

export { runIteration, startLoop } from './worker.js';
export type { WorkerDependencies, IterationResult, WorkerOptions, LoopHandle } from './worker.js';

export type {
  EywariaTplNodeappCoreAPI,
  EywariaTplNodeappStatusSnapshot,
} from './EywariaTplNodeappCoreAPI.js';
export {
  EywariaTplNodeappCoreService,
  eywariaTplNodeappCoreAPI,
} from './EywariaTplNodeappCoreService.js';
export * from './notes/index.js';
