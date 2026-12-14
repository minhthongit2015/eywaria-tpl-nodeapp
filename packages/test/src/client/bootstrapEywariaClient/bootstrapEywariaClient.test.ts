import { afterEach, describe, expect, it, vi } from 'vitest';

/**
 * What this package owns: that the app comes online through the connection every standalone
 * eywarian makes, as its own definition, with what the caller adds to a session passed through.
 *
 * The connection itself - waiting out a server not up yet, signing in as the definition's eywarian,
 * registering again on every new session, refusing a refused key at once - is
 * `@eywaria/eywaria-client/node`'s and tested once there, so asserting it again here would be
 * testing somebody else's code through ours.
 */
const mocks = vi.hoisted(() => ({ connectStandaloneEywarian: vi.fn() }));

vi.mock('@eywaria/eywaria-client/node', () => ({
  connectStandaloneEywarian: mocks.connectStandaloneEywarian,
}));

const { bootstrapEywariaClient } = await import('@eywaria-tpl-nodeapp/client');
const { eywariaTplNodeappEywarianDef } = await import('@eywaria-tpl-nodeapp/eywarian');

describe('bootstrapEywariaClient', () => {
  afterEach(() => {
    mocks.connectStandaloneEywarian.mockReset();
  });

  it('brings the app online as its own definition and returns the connection', async () => {
    const connection = { client: { id: 'client' }, dispose: vi.fn() };
    mocks.connectStandaloneEywarian.mockResolvedValue(connection);

    await expect(bootstrapEywariaClient(eywariaTplNodeappEywarianDef)).resolves.toBe(connection);
    expect(mocks.connectStandaloneEywarian).toHaveBeenCalledWith(eywariaTplNodeappEywarianDef, {});
  });

  it('forwards caller options', async () => {
    mocks.connectStandaloneEywarian.mockResolvedValue({ client: {}, dispose: vi.fn() });
    const options = { beforeRegister: vi.fn() };

    await bootstrapEywariaClient(eywariaTplNodeappEywarianDef, options);

    expect(mocks.connectStandaloneEywarian).toHaveBeenCalledWith(
      eywariaTplNodeappEywarianDef,
      options,
    );
  });

  it('propagates a failed connection instead of returning a half-built one', async () => {
    mocks.connectStandaloneEywarian.mockRejectedValue(new Error('offline'));

    await expect(bootstrapEywariaClient(eywariaTplNodeappEywarianDef)).rejects.toThrow('offline');
  });
});
