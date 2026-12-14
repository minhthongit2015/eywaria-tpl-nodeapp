import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EywariaTplNodeappCoreService } from '@eywaria-tpl-nodeapp/core';

const silentDeps = { log: () => {} };

describe('EywariaTplNodeappCoreService', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should answer ping so a connected server can prove the worker is alive', () => {
    expect(new EywariaTplNodeappCoreService(new Date(), silentDeps).ping()).toBe('pong');
  });

  it('should start idle and report the start time it was constructed with', () => {
    const core = new EywariaTplNodeappCoreService(new Date('2026-01-01T00:00:00.000Z'), silentDeps);

    expect(core.getStatus()).toMatchObject({
      status: 'idle',
      startedAt: '2026-01-01T00:00:00.000Z',
      iterations: 0,
      lastRanAt: null,
    });
  });

  it('should count a single run and remember when it happened', async () => {
    const ranAt = new Date('2026-01-02T00:00:00.000Z');
    const core = new EywariaTplNodeappCoreService(new Date(), { ...silentDeps, now: () => ranAt });

    await core.runOnce();

    expect(core.getStatus()).toMatchObject({
      status: 'idle',
      iterations: 1,
      lastRanAt: ranAt.toISOString(),
    });
  });

  it('should report looping while a loop is running, and idle once it is stopped', () => {
    const core = new EywariaTplNodeappCoreService(new Date(), silentDeps);

    core.startLoop({ intervalMs: 1000 });
    expect(core.getStatus().status).toBe('looping');

    core.stopLoop();
    expect(core.getStatus().status).toBe('idle');
  });

  it('should never leave two loops running when start is called twice', async () => {
    const core = new EywariaTplNodeappCoreService(new Date(), silentDeps);

    core.startLoop({ intervalMs: 1000 });
    core.startLoop({ intervalMs: 1000 });
    await vi.advanceTimersByTimeAsync(0);
    const afterFirstTick = core.getStatus().iterations;
    await vi.advanceTimersByTimeAsync(1000);

    // One loop means one iteration per interval. Two would double it.
    expect(core.getStatus().iterations).toBe(afterFirstTick + 1);

    core.stopLoop();
  });
});
