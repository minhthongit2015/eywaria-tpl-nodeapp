import { describe, expect, it } from 'vitest';
import { EywariaCallerAccountKind, eywariaCallerScopeHolder } from '@eywaria/eywaria-core';
import type { EywarianClientController } from '@eywaria/eywaria-client';
import { callerNotesOf } from '@eywaria-tpl-nodeapp/eywarian';

/**
 * What this suite proves: through the real caller lookup, the notes a person adds are stored under
 * their principal id and a second person reads nothing of them. The server's store is replaced at its
 * edge by an in-memory table with the two members the shelf uses; the caller is made current the way
 * a dispatched operation makes it, so nothing of this app's own code is mocked.
 */
interface Row {
  readonly key: string;
  readonly version: number;
  readonly value: { readonly ownerId: string; readonly createdAt: string; readonly text: string };
}

function fakeEywaria() {
  const rows: Row[] = [];
  const queries: unknown[] = [];
  const table = {
    async create(value: Row['value'], key: string) {
      rows.push({ key, version: 1, value });
    },
    async query(query: {
      where: { ownerId: string };
      orderBy: { path: 'createdAt'; direction: 'desc' };
      limit: number;
    }) {
      queries.push(query);
      const items = rows
        .filter((row) => row.value.ownerId === query.where.ownerId)
        .sort((a, b) => b.value.createdAt.localeCompare(a.value.createdAt))
        .slice(0, query.limit);
      return { items };
    },
  };
  const eywaria = {
    store: async () => ({ table: async () => table }),
  } as unknown as Pick<EywarianClientController, 'store'>;
  return { eywaria, rows, queries };
}

function asCaller<T>(principalId: string, operation: () => T): T {
  const caller = {
    principal: { id: principalId, kind: 'human', securityDomainId: 'default' },
    accountKind: EywariaCallerAccountKind.PERSON,
  };
  return eywariaCallerScopeHolder.scope.run({ caller }, operation);
}

describe('callerNotesOf keys the stored data by the caller principal id', () => {
  it('should store a note under the principal id of the caller, not under a name or an address', async () => {
    const { eywaria, rows } = fakeEywaria();
    const notes = callerNotesOf(eywaria);

    const note = await asCaller('principal-a', () => notes.add('call the bank'));

    expect(rows).toHaveLength(1);
    expect(rows[0]?.key).toBe(note.id);
    expect(rows[0]?.value.ownerId).toBe('principal-a');
    expect(JSON.stringify(rows)).not.toMatch(/@/);
  });

  it('should show B nothing of what A wrote', async () => {
    const { eywaria, queries } = fakeEywaria();
    const notes = callerNotesOf(eywaria);

    await asCaller('principal-a', () => notes.add('a: private'));

    expect(await asCaller('principal-b', () => notes.list())).toEqual([]);
    expect((await asCaller('principal-a', () => notes.list())).map((note) => note.text)).toEqual([
      'a: private',
    ]);
    expect(queries).toMatchObject([
      { where: { ownerId: 'principal-b' } },
      { where: { ownerId: 'principal-a' } },
    ]);
  });

  it('should refuse a call with no caller behind it, and keep nothing', async () => {
    const { eywaria, rows } = fakeEywaria();
    const notes = callerNotesOf(eywaria);

    await expect(notes.add('nobody asked')).rejects.toThrow('nobody to keep data for');
    expect(rows).toEqual([]);
  });
});
