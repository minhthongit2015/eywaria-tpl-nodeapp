import type { EywarianClientController } from '@eywaria/eywaria-client-core';
import type { PersonalNote, PersonalNoteShelf } from '@eywaria-tpl-nodeapp/core';

/** The table's name in this app's own store. */
const NOTES_TABLE = 'notes';

/** A table page holds at most 1,000 rows (`LITE_TABLE_LIMITS`). */
const PAGE_ROWS = 1000;

/**
 * {@link PersonalNoteShelf} over this app's own Eywaria store (`eywaria.store()`): one `notes` table,
 * every row carrying its owner's principal id in the indexed path `ownerId`, and every read filtered
 * on it.
 *
 * Two ways to keep a person's data, and when each fits:
 * - **A row keyed by the principal id, in the app's own store** (this file) - the app holds the data
 *   and several people's rows share a table. The key is the filter, so every read names it.
 * - **The caller's own store, `eywaria.store({ for: currentCaller() })`** - the person owns the table,
 *   sees it on their own resources page and can end the app's custody. Choose it for data that is
 *   theirs (a portfolio, their results). The investment desk's `CallerOwnedRecordsImpl` is the worked
 *   example.
 *
 * The store is asked for on every call and never held: a handle is bound to the connection it came
 * through, and a reconnect or a new sign-in makes a new one.
 */
export class StoreNoteShelfImpl implements PersonalNoteShelf {
  constructor(private readonly eywaria: Pick<EywarianClientController, 'store'>) {}

  async put(note: PersonalNote): Promise<void> {
    await (await this.#table()).create(note as never, note.id);
  }

  async listOf(ownerId: string, limit: number): Promise<readonly PersonalNote[]> {
    const page = await (
      await this.#table()
    ).query({
      where: { ownerId } as never,
      orderBy: { path: 'createdAt', direction: 'desc' },
      limit: Math.min(limit, PAGE_ROWS),
    });
    return page.items.map((row) => row.value as unknown as PersonalNote);
  }

  async #table() {
    const store = await this.eywaria.store();
    return await store.table(NOTES_TABLE, {
      indexes: [{ path: 'ownerId' }, { path: 'createdAt' }],
    });
  }
}
