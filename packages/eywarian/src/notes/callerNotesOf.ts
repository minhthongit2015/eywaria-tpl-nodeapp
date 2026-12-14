import type { EywarianClientController } from '@eywaria/eywaria-client-core';
import { PersonalNotesService } from '@eywaria-tpl-nodeapp/core';
import { callerPrincipalId } from './callerPrincipalId.js';
import { StoreNoteShelfImpl } from './StoreNoteShelfImpl.js';

/**
 * The notes of whoever is calling, kept in this app's own store - a worked example of per-person
 * data keyed by the Eywaria principal id. Delete it, or grow it into what this app keeps for people.
 *
 * Core owns the behaviour (`PersonalNotesService`); this is the system-facing half that supplies the
 * two things core cannot know: where the data lives (`StoreNoteShelfImpl`, over `eywaria.store()`)
 * and who is asking (`callerPrincipalId`, the caller the server attached to the call).
 *
 * It takes the store's owner as an argument rather than reading a holder, so it is also the shape a
 * test can drive. Wire it where the app is connected, with the controller the client package's
 * connection reaches:
 *
 * ```ts
 * const eywaria = new EywarianClientController(() => connection.client.getAuthenticatedServices());
 * const notes = callerNotesOf(eywaria);
 * // inside an operation the server forwarded: await notes.add('call the bank'); await notes.list();
 * ```
 */
export function callerNotesOf(
  eywaria: Pick<EywarianClientController, 'store'>,
): PersonalNotesService {
  return new PersonalNotesService({
    shelf: new StoreNoteShelfImpl(eywaria),
    ownerId: callerPrincipalId,
  });
}
