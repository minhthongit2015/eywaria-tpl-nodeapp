import { defineEywarian } from '@eywaria/eywarian-core';
import {
  eywariaTplNodeappEywarianAPI,
  type EywariaTplNodeappEywarianAPI,
} from './EywariaTplNodeappEywarianAPI.js';
import { describeEcosystem } from './ecosystemDemo.js';
import { setEcosystem } from './eywariaTplNodeappEywarianEcosystem.js';

export interface EywariaTplNodeappEywarianPrivateFields {
  templateId: string;
}

export const eywariaTplNodeappEywarianRuntimeSummary = {
  id: 'eywaria-tpl-nodeapp',
  name: 'Node Worker',
  description: 'Long-running Node worker exposed to the Eywaria ecosystem through its core API.',
} as const;

export const eywariaTplNodeappEywarianDef = defineEywarian<
  EywariaTplNodeappEywarianPrivateFields,
  EywariaTplNodeappEywarianAPI
>({
  id: eywariaTplNodeappEywarianRuntimeSummary.id,
  info: {
    name: eywariaTplNodeappEywarianRuntimeSummary.name,
    description: eywariaTplNodeappEywarianRuntimeSummary.description,
  },
  privateFields: {
    templateId: eywariaTplNodeappEywarianRuntimeSummary.id,
  },
  api: eywariaTplNodeappEywarianAPI,
  /*
    Which hook an Eywarian implements is decided by **who registers it**, not by whether it runs in a
    browser. This app registers itself through its client, so the runtime that resolves the entity is
    the server, across LiteRPC — and a context cannot make that trip: `entityMap` is a `Map`,
    which LiteRPC refuses with its path (`LITE_RPC_UNSUPPORTED_VALUE`), so the activation fails
    rather than handing over a context that only looks right.

    `handleActivate(context)` is for a definition the server's own assembly imports and resolves
    in-process. Then, and only then, wrap the context: `new EywarianContextController(context)`.
  */
  async handleClientActivate(eywaria) {
    setEcosystem(eywaria);
    // Delete this line; it is here so the first run prints proof the ecosystem is reachable.
    console.log('eywariaTplNodeappEywarian activated —', await describeEcosystem(eywaria));
  },
  taskHandler: {
    async handle(task) {
      return {
        type: 'text',
        data: `${eywariaTplNodeappEywarianRuntimeSummary.id} received task: ${task.id}`,
      };
    },
  },
});
