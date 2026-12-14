import { describe, expect, it } from 'vitest';
import {
  PersonalNotesService,
  type PersonalNote,
  type PersonalNoteShelf,
} from '@eywaria-tpl-nodeapp/core';

/**
 * What this suite proves: personal data is kept under the principal id of whoever is calling, and
 * one person never reads another's. The owner is the one thing core takes from outside, so the suite
 * drives it the way the `eywarian` package does - a function asked on every call.
 */
function memoryShelf(): PersonalNoteShelf & { readonly rows: PersonalNote[] } {
  const rows: PersonalNote[] = [];
  return {
    rows,
    async put(note) {
      rows.push(note);
    },
    async listOf(ownerId, limit) {
      return rows
        .filter((row) => row.ownerId === ownerId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, limit);
    },
  };
}

function notesAs(shelf: PersonalNoteShelf, current: { principalId: string }) {
  let tick = 0;
  return new PersonalNotesService({
    shelf,
    ownerId: () => current.principalId,
    newId: () => `note-${(tick += 1)}`,
    now: () => new Date(Date.UTC(2026, 0, 1, 0, 0, tick)),
  });
}

describe('PersonalNotesService keys data by the principal id', () => {
  it('should keep a note under the principal id of whoever added it, and under nothing else', async () => {
    const shelf = memoryShelf();
    const notes = notesAs(shelf, { principalId: 'principal-a' });

    const note = await notes.add('  call the bank  ');

    expect(note).toMatchObject({ ownerId: 'principal-a', text: 'call the bank' });
    expect(Object.keys(note).sort()).toEqual(['createdAt', 'id', 'ownerId', 'text']);
    expect(shelf.rows).toEqual([note]);
  });

  it('should show B nothing of what A wrote, and A only their own', async () => {
    const shelf = memoryShelf();
    const caller = { principalId: 'principal-a' };
    const notes = notesAs(shelf, caller);

    await notes.add('a: first');
    await notes.add('a: second');

    caller.principalId = 'principal-b';
    expect(await notes.list()).toEqual([]);

    await notes.add('b: only');
    expect((await notes.list()).map((note) => note.text)).toEqual(['b: only']);

    caller.principalId = 'principal-a';
    expect((await notes.list()).map((note) => note.text)).toEqual(['a: second', 'a: first']);
  });

  it('should ask who is calling on every call, never keep the first answer', async () => {
    const asked: string[] = [];
    const notes = new PersonalNotesService({
      shelf: memoryShelf(),
      ownerId: () => {
        asked.push('asked');
        return 'principal-a';
      },
    });

    await notes.add('one');
    await notes.list();

    expect(asked).toHaveLength(2);
  });

  it('should refuse a note with no text, and keep nothing', async () => {
    const shelf = memoryShelf();
    const notes = notesAs(shelf, { principalId: 'principal-a' });

    await expect(notes.add('   ')).rejects.toThrow('A note needs some text.');
    expect(shelf.rows).toEqual([]);
  });
});
