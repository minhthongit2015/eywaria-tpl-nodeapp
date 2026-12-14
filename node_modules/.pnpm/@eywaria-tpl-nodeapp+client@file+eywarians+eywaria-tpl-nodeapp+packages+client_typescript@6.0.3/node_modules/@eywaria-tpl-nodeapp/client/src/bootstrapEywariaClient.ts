import {
  connectStandaloneEywarian,
  type ConnectStandaloneEywarianOptions,
  type StandaloneEywarianConnection,
} from '@eywaria/eywaria-client/node';
import type { AnyEywarianDefinition } from '@eywaria/eywarian-core';

export type { StandaloneEywarianConnection };

/**
 * Connects to the Eywaria server as this app and keeps its definition registered, so the server can
 * address and drive it.
 *
 * Over the connection every standalone eywarian makes (`connectStandaloneEywarian`,
 * `@eywaria/eywaria-client/node`): the server the environment names (`EYWARIA_SERVER_WEB_SOCKET_URL`,
 * else the development server on this machine), signed in as the registered standalone eywarian the
 * definition names (`eywarian:<id>` signs in as `<id>`, with the key of its own in
 * `~/.eywaria/<id>/keys/<server>.json`, one per server and main store, or `EYWARIA_API_KEY`) -
 * never as a person and never with the server's shared development key. A server not up yet is
 * waited out; a refused key rejects at once. Every new session - after a reconnect, or when the last
 * one expired - signs in and registers again.
 *
 * This is where the app adds what its sessions need before anyone can call it: pass
 * `beforeRegister` (a managed store, say). The definition arrives as a parameter: the client owns
 * connection lifecycle, and a client that reaches into the eywarian package owns two things instead
 * of one. See the README for how the app gets registered.
 */
export function bootstrapEywariaClient(
  definition: AnyEywarianDefinition,
  options: ConnectStandaloneEywarianOptions = {},
): Promise<StandaloneEywarianConnection> {
  return connectStandaloneEywarian(definition, options);
}
