import { runIteration, startLoop } from './worker.js';
import type { IterationResult, LoopHandle, WorkerDependencies, WorkerOptions } from './worker.js';
import type {
  EywariaTplNodeappCoreAPI,
  EywariaTplNodeappStatusSnapshot,
} from './EywariaTplNodeappCoreAPI.js';

/**
 * The one owner of the worker's lifecycle and its running tally.
 *
 * The loop handle is held here rather than in the CLI entry: whoever asks the
 * worker to stop — a signal handler, or the Eywaria server — has to be able to
 * stop the loop that is actually running.
 */
export class EywariaTplNodeappCoreService implements EywariaTplNodeappCoreAPI {
  readonly #startedAt: Date;
  readonly #deps: WorkerDependencies;
  #handle: LoopHandle | undefined;
  #iterations = 0;
  #lastRanAt: Date | null = null;

  constructor(startedAt: Date = new Date(), deps: WorkerDependencies = {}) {
    this.#startedAt = startedAt;
    this.#deps = deps;
  }

  ping(): string {
    return 'pong';
  }

  async runOnce(): Promise<IterationResult> {
    const result = await runIteration(this.#deps);
    this.#iterations += 1;
    this.#lastRanAt = result.ranAt;
    return result;
  }

  startLoop(options: WorkerOptions = {}): LoopHandle {
    // Starting twice would leave the first loop running with nothing holding it.
    this.stopLoop();
    this.#handle = startLoop(options, {
      ...this.#deps,
      onIteration: (result) => {
        this.#iterations += 1;
        this.#lastRanAt = result.ranAt;
      },
    });
    return this.#handle;
  }

  stopLoop(): void {
    this.#handle?.stop();
    this.#handle = undefined;
  }

  getStatus(): EywariaTplNodeappStatusSnapshot {
    return {
      status: this.#handle ? 'looping' : 'idle',
      startedAt: this.#startedAt.toISOString(),
      uptimeSeconds: Math.max(0, (Date.now() - this.#startedAt.getTime()) / 1000),
      iterations: this.#iterations,
      lastRanAt: this.#lastRanAt?.toISOString() ?? null,
    };
  }
}

/** The one instance the CLI entry and the Eywaria definition both drive. */
export const eywariaTplNodeappCoreAPI: EywariaTplNodeappCoreAPI =
  new EywariaTplNodeappCoreService();
