import { describe, expect, it } from 'vitest';
import {
  eywariaTplNodeappEywarianDef,
  eywariaTplNodeappEywarianRuntimeSummary,
} from '@eywaria-tpl-nodeapp/eywarian';
import { createFakeTaskContext, createTestTask } from '@eywaria/eywarian-core/testing';

/** A task id is server-supplied, so the handler is exercised with hostile input too. */
const taskIds = ['task-42', '<script>alert(1)</script>', '../../etc/passwd'];

describe('eywariaTplNodeappEywarianDef.taskHandler.handle', () => {
  it.each(taskIds)('should acknowledge task %j by echoing its id back as text', async (id) => {
    const result = await eywariaTplNodeappEywarianDef.taskHandler?.handle(
      createTestTask({ id }),
      createFakeTaskContext(),
    );

    expect(result).toEqual({
      type: 'text',
      data: `${eywariaTplNodeappEywarianRuntimeSummary.id} received task: ${id}`,
    });
  });
});
