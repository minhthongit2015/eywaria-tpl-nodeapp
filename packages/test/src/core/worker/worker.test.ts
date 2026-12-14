import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { runIteration, startLoop } from '@eywaria-tpl-nodeapp/core';

describe('runIteration', () => {
  it('logs and returns the timestamp produced by the injected clock', async () => {
    const fixedDate = new Date('2026-01-01T00:00:00.000Z');
    const log = vi.fn();

    const result = await runIteration({ now: () => fixedDate, log });

    expect(result.ranAt).toBe(fixedDate);
    expect(log).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith(expect.stringContaining(fixedDate.toISOString()));
  });
});

describe('startLoop', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('runs an iteration immediately, then again every intervalMs', async () => {
    const log = vi.fn();

    const handle = startLoop({ intervalMs: 1000 }, { log });

    await vi.advanceTimersByTimeAsync(0);
    expect(log).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1000);
    expect(log).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(1000);
    expect(log).toHaveBeenCalledTimes(3);

    handle.stop();
  });

  it('stops scheduling further iterations once stop() is called', async () => {
    const log = vi.fn();

    const handle = startLoop({ intervalMs: 1000 }, { log });
    await vi.advanceTimersByTimeAsync(0);
    expect(log).toHaveBeenCalledTimes(1);

    handle.stop();
    await vi.advanceTimersByTimeAsync(5000);

    expect(log).toHaveBeenCalledTimes(1);
  });

  it('keeps looping even when an iteration rejects', async () => {
    const log = vi.fn();
    let calls = 0;
    const now = () => {
      calls += 1;
      if (calls === 1) throw new Error('boom');
      return new Date('2026-01-01T00:00:00.000Z');
    };

    const handle = startLoop({ intervalMs: 1000 }, { now, log });

    await vi.advanceTimersByTimeAsync(0);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('iteration failed: boom'));

    await vi.advanceTimersByTimeAsync(1000);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('iteration executed at'));

    handle.stop();
  });
});
