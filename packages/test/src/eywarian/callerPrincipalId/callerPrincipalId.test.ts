import { describe, expect, it } from 'vitest';
import { EywariaCallerAccountKind, eywariaCallerScopeHolder } from '@eywaria/eywaria-core';
import { callerPrincipalId } from '@eywaria-tpl-nodeapp/eywarian';

/**
 * `callerPrincipalId` reads the caller the server attached to the call being served. The caller is
 * made current the way a dispatched operation makes it (`eywariaCallerScopeHolder.scope.run`) - no
 * module is mocked, so what is tested is the same lookup the running app does.
 */
describe('callerPrincipalId', () => {
  it('should answer the principal id of the caller the server attached', () => {
    const caller = {
      principal: { id: 'principal-a', kind: 'human', securityDomainId: 'default' },
      accountKind: EywariaCallerAccountKind.PERSON,
    };

    expect(eywariaCallerScopeHolder.scope.run({ caller }, callerPrincipalId)).toBe('principal-a');
  });

  it('should refuse outside an operation, where there is no caller', () => {
    expect(() => callerPrincipalId()).toThrow('nobody to keep data for');
  });

  it('should refuse an anonymous caller rather than keep data for everybody', () => {
    const caller = {
      principal: { id: 'anonymous', kind: 'anonymous', securityDomainId: 'default' },
      accountKind: EywariaCallerAccountKind.ANONYMOUS,
    };

    expect(() => eywariaCallerScopeHolder.scope.run({ caller }, callerPrincipalId)).toThrow(
      'nobody to keep data for',
    );
  });
});
