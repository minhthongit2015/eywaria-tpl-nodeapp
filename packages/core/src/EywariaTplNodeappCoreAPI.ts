import type { IterationResult, LoopHandle, WorkerOptions } from './worker.js';

/** What the worker reports about itself when the Eywaria server asks. */
export interface EywariaTplNodeappStatusSnapshot {
  status: 'idle' | 'looping';
  startedAt: string;
  uptimeSeconds: number;
  iterations: number;
  lastRanAt: string | null;
}

/**
 * Every capability this worker owns, as one contract.
 *
 * The CLI entry reaches product behaviour only through the exported instance of
 * this interface, and the Eywarian API exposes that same instance under its
 * `core` branch — so a remotely triggered iteration and a scheduled one are
 * counted by the same object.
 */
export interface EywariaTplNodeappCoreAPI {
  /** @eywariaEffect read */
  ping(): string;
  runOnce(): Promise<IterationResult>;
  startLoop(options?: WorkerOptions): LoopHandle;
  stopLoop(): void;
  /** @eywariaEffect read */
  getStatus(): EywariaTplNodeappStatusSnapshot;
}
