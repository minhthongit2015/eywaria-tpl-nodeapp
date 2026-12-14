import { materializeAPI } from '@eywaria/eywaria-core/communication/api';
import { eywariaTplNodeappCoreAPI, type EywariaTplNodeappCoreAPI } from '@eywaria-tpl-nodeapp/core';

/**
 * The contract this worker exposes to the Eywaria ecosystem through `eywarian.api`.
 *
 * Core-owned capabilities live on the short `core` branch and are the *same*
 * instance the CLI entry drives — the proxy wraps it rather than reimplementing
 * it, so a remotely triggered iteration and a scheduled one are the same run.
 */
export interface EywariaTplNodeappEywarianAPI {
  core: EywariaTplNodeappCoreAPI;
}

/*
  materializeAPI, not APIProxy.wrap: this definition is registered across LiteRPC, whose walk reads
  a value's own enumerable properties only. A class instance keeps
  its methods on a prototype, so `APIProxy.wrap` publishes an api that arrives empty — it registers,
  resolves, and offers nothing, with nothing reporting it. See `eywaria/technical-docs/architecture/
  live-objects-over-literpc.md`.
*/
export const eywariaTplNodeappEywarianAPI = materializeAPI<EywariaTplNodeappEywarianAPI>({
  core: eywariaTplNodeappCoreAPI,
});
