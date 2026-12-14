import { describe, expect, it } from 'vitest';
import { eywarianId } from '@eywaria/eywarian-core';
import { eywariaTplNodeappCoreAPI } from '@eywaria-tpl-nodeapp/core';
import {
  eywariaTplNodeappEywarianAPI,
  eywariaTplNodeappEywarianDef,
  eywariaTplNodeappEywarianRuntimeSummary,
} from '@eywaria-tpl-nodeapp/eywarian';

describe('eywariaTplNodeappEywarian definition', () => {
  it('should declare a stable id and a described identity', () => {
    expect(eywariaTplNodeappEywarianDef.id).toBe(
      eywarianId(eywariaTplNodeappEywarianRuntimeSummary.id),
    );
    expect(eywariaTplNodeappEywarianDef.info.name).toBeTruthy();
    expect(eywariaTplNodeappEywarianDef.info.description).toBeTruthy();
  });

  it('should hand the server the same API object the definition carries', () => {
    expect(eywariaTplNodeappEywarianDef.api).toBe(eywariaTplNodeappEywarianAPI);
    expect(eywariaTplNodeappEywarianAPI.core.ping()).toBe('pong');
  });

  it('should count a remotely triggered iteration on the same worker the CLI drives', async () => {
    const before = eywariaTplNodeappCoreAPI.getStatus().iterations;

    await eywariaTplNodeappEywarianAPI.core.runOnce();

    expect(eywariaTplNodeappCoreAPI.getStatus().iterations).toBe(before + 1);
  });
});
