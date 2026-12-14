import type { PersonalNote } from './PersonalNote.js';
import type { PersonalNoteShelf } from './PersonalNoteShelf.js';

export interface PersonalNotesServiceOptions {
  readonly shelf: PersonalNoteShelf;
  /**
   * The principal id of the person being served, asked **at the entry of every call** - never kept
   * from an earlier one. The `eywarian` package passes the caller the server attached to the call
   * (`callerPrincipalId`); core cannot name a person any other way, so no call can be made on behalf
   * of someone the request merely names.
   */
  readonly ownerId: () => string;
  readonly newId?: () => string;
  readonly now?: () => Date;
}

/**
 * A worked example of per-person data: each person's notes, kept by the principal id of whoever is
 * calling. Delete it, or grow it into what this app actually keeps for people.
 *
 * It exists because the shape is easy to get wrong in ways nothing reports: a `users` table of the
 * app's own, a row keyed by email, an owner id taken from the request's arguments, a store handle or
 * an id captured once and reused for the next caller. Each of those works for one person and leaks
 * between two. Reading one correct example is faster than reading the standard.
 */
export class PersonalNotesService {
  constructor(private readonly options: PersonalNotesServiceOptions) {}

  /** Keeps a note for the person being served and returns it. */
  async add(text: string): Promise<PersonalNote> {
    // Asked first, before any `await`: a browser provider's caller is current only until then.
    const ownerId = this.options.ownerId();
    const trimmed = text.trim();
    if (trimmed === '') throw new Error('A note needs some text.');

    const note: PersonalNote = {
      id: (this.options.newId ?? (() => crypto.randomUUID()))(),
      ownerId,
      text: trimmed,
      createdAt: (this.options.now?.() ?? new Date()).toISOString(),
    };
    await this.options.shelf.put(note);
    return note;
  }

  /** The person's own notes, newest first - never anyone else's. */
  async list(limit = 50): Promise<readonly PersonalNote[]> {
    const ownerId = this.options.ownerId();
    return await this.options.shelf.listOf(ownerId, limit);
  }
}
