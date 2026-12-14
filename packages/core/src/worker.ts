/**
 * Worker module — the template's signature capability.
 *
 * This isolates the "unit of work" performed by the long-running service so it can be
 * deleted or replaced wholesale without touching the CLI/looping plumbing in `index.ts`.
 * Replace `runIteration` with real business logic — a scheduled job, a batch to process,
 * a report to emit.
 *
 * ## What this loop is, and what it must never become
 *
 * It is a **scheduler**: work that is due because the clock says so, and would run the
 * same way if nothing else in the system existed.
 *
 * It is NOT a way to find out whether something happened elsewhere. Polling a peer for
 * state is forbidden in Eywaria — every component talks over LiteRPC, and anything that
 * happens over time arrives as an event subscribed to on the instance that owns it. If
 * that instance has no listen interface, add one to its contract; do not put a timer here
 * and ask it again.
 */

export interface WorkerDependencies {
  /** Injectable clock, primarily for deterministic testing. */
  now?: () => Date;
  /** Injectable logger, primarily for deterministic testing. */
  log?: (message: string) => void;
  /**
   * Called after every successful iteration.
   *
   * The loop reports upward rather than counting for itself, so the tally lives
   * with whoever owns the lifecycle instead of being duplicated per caller.
   */
  onIteration?: (result: IterationResult) => void;
}

export interface IterationResult {
  ranAt: Date;
}

/**
 * Runs a single unit of work.
 *
 * In `--once` CLI mode this is invoked exactly once and the process exits. In loop mode
 * (the default), `startLoop` invokes this repeatedly on a fixed interval.
 */
export async function runIteration(deps: WorkerDependencies = {}): Promise<IterationResult> {
  const now = deps.now ?? (() => new Date());
  const log = deps.log ?? console.log;

  const ranAt = now();
  log(`[worker] iteration executed at ${ranAt.toISOString()}`);

  return { ranAt };
}

export interface WorkerOptions {
  /** Milliseconds to wait between iterations. Defaults to 5000. */
  intervalMs?: number;
}

export interface LoopHandle {
  /** Stops the loop. Any iteration already in flight is allowed to finish. */
  stop: () => void;
}

/**
 * Runs `runIteration` repeatedly on a fixed interval until `stop()` is called.
 *
 * Uses a self-rescheduling `setTimeout` (rather than `setInterval`) so a slow iteration
 * can never overlap with the next one.
 */
export function startLoop(options: WorkerOptions = {}, deps: WorkerDependencies = {}): LoopHandle {
  const intervalMs = options.intervalMs ?? 5000;
  const log = deps.log ?? console.error;

  let stopped = false;
  let timer: NodeJS.Timeout | undefined;

  const scheduleNext = (): void => {
    if (stopped) return;
    timer = setTimeout(tick, intervalMs);
  };

  const tick = (): void => {
    if (stopped) return;
    runIteration(deps)
      .then((result) => deps.onIteration?.(result))
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : String(error);
        log(`[worker] iteration failed: ${message}`);
      })
      .finally(scheduleNext);
  };

  timer = setTimeout(tick, 0);

  return {
    stop: () => {
      stopped = true;
      if (timer) clearTimeout(timer);
    },
  };
}
