/**
 * One note, kept for one person. Pure data: what happens to it lives in `PersonalNotesService`.
 *
 * The person is named by `ownerId` - the Eywaria **principal id** the server verified and attached
 * to the call - and by nothing else. There is no `email`, no `name` and no `users` table beside it:
 * an address can change (a verified change of address is a feature of the server), the principal id
 * does not, so a row keyed by it is never stranded.
 */
export interface PersonalNote {
  readonly id: string;
  /** The Eywaria principal id of the person the note belongs to. */
  readonly ownerId: string;
  readonly text: string;
  /** ISO 8601 instant. */
  readonly createdAt: string;
}
