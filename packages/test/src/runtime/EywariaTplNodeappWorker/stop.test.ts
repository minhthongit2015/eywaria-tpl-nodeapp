import { createServer } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EywariaTplNodeappWorker } from '@eywaria-tpl-nodeapp/runtime/EywariaTplNodeappWorker';

/**
 * A stopped worker must not be kept alive by a connection still waiting for an Eywaria server that
 * is not up: before `stop` aborted it, the process outlived its stop by the connection's whole retry
 * budget (about 105 s).
 *
 * Against the real client dialling a real closed loopback port, so the connection is really in a
 * retry wait when the worker stops. The bound is 2 s against the policy's 105.
 */
const BOUND_MS = 2_000;

/** A loopback port nothing listens on: bound once to learn a free number, then released. */
async function closedPort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (address === null || typeof address === 'string') throw new Error('no port');
  await new Promise<void>((resolve) => server.close(() => resolve()));
  return address.port;
}

describe('EywariaTplNodeappWorker.stop', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('returns at once while its first connection is still waiting for the server', async () => {
    vi.stubEnv('EYWARIA_SERVER_WEB_SOCKET_URL', `ws://127.0.0.1:${await closedPort()}/ws`);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const worker = new EywariaTplNodeappWorker(60_000);

    await worker.start();
    // A refused dial: the connection is now waiting to try again.
    await vi.waitFor(() => expect(warn).toHaveBeenCalled(), { timeout: 5_000 });
    const stopping = Date.now();
    await worker.stop();

    expect(Date.now() - stopping).toBeLessThan(BOUND_MS);
    // Ended by the stop, not given up on: nothing reports a missing connection.
    expect(warn).not.toHaveBeenCalledWith(
      '[node-app] running without an Eywaria connection',
      expect.anything(),
    );
  });
});
