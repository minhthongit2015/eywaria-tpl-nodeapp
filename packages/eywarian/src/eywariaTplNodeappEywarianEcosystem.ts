import type { EywarianEcosystem } from '@eywaria/eywaria-core';

let ecosystem: EywarianEcosystem | undefined;

/**
 * This app's handle on the Eywaria ecosystem, taken at its own activation.
 *
 * ## Why a module holder
 *
 * An Eywarian is handed the ecosystem when it activates, and the surfaces that use it run long after
 * that and nowhere near it. Threading the handle from the activation hook through every frame between
 * would put a parameter on each one, for a value that is one per process and never changes.
 *
 * ## Why it is not read from the client
 *
 * The ecosystem is something an Eywarian is *given*, not something it fetches. Every Eywarian
 * receives it at activation; reaching into a client for the same thing makes this one the exception,
 * and lets a surface use the ecosystem before the app was registered with it — the state
 * {@link requireEcosystem} refuses.
 */
export function setEcosystem(value: EywarianEcosystem): void {
  ecosystem = value;
}

/**
 * The handle, or a refusal naming what has not happened yet.
 *
 * Refuses rather than returning `undefined`, because every caller needs it and none has a meaningful
 * thing to do without it. "Not activated yet" is a startup-order bug, and a sentence saying so is
 * worth more than an optional chain that quietly does nothing.
 */
export function requireEcosystem(): EywarianEcosystem {
  if (!ecosystem) {
    throw new Error(
      'This Eywarian has not been activated yet — no Eywaria ecosystem is available. Reached only ' +
        'before the runtime called handleActivate, or before the client registered the app.',
    );
  }
  return ecosystem;
}

/** Whether the ecosystem is available — for a surface that can render without it. */
export function hasEcosystem(): boolean {
  return ecosystem !== undefined;
}
