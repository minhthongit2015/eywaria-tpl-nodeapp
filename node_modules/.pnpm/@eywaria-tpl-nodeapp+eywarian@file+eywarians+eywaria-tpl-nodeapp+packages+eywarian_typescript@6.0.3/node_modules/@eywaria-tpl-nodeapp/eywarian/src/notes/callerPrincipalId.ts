import { currentCaller } from '@eywaria/eywaria-client-core';

/**
 * The Eywaria principal id of whoever called the operation running now - the caller the server
 * verified and attached when it forwarded the call (`currentCaller()`), never an id, an email or a
 * name the request carried.
 *
 * Refuses when nobody is behind the call: outside an operation `currentCaller()` is `undefined`, and
 * a public operation runs with an anonymous caller. Data kept "for" nobody would be kept for
 * everybody, so there is no fallback id.
 *
 * Read it at the operation's entry, before the first `await`: in Node the caller holds across
 * `await`, in a browser provider it does not.
 */
export function callerPrincipalId(): string {
  const caller = currentCaller();
  if (caller === undefined || caller.accountKind === 'anonymous') {
    throw new Error(
      'No signed-in caller is behind this call, so there is nobody to keep data for.',
    );
  }
  return caller.principal.id;
}
