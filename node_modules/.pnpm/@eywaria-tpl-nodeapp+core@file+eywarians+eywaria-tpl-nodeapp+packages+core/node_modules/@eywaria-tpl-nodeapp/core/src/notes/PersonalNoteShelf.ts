import type { PersonalNote } from './PersonalNote.js';

/**
 * Where notes are kept - the one thing `PersonalNotesService` needs from storage.
 *
 * Core names no store and imports nothing from Eywaria: the `eywarian` package supplies the shelf
 * over the app's own Eywaria store, and a test supplies one in memory. Every read is **by owner**, so
 * there is no way to ask a shelf for "all notes".
 */
export interface PersonalNoteShelf {
  /** Keeps `note`, under its `ownerId`. */
  put(note: PersonalNote): Promise<void>;
  /** Up to `limit` notes of `ownerId`, newest first. Never another owner's. */
  listOf(ownerId: string, limit: number): Promise<readonly PersonalNote[]>;
}
