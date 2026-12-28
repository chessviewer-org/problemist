import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { problemStatus } from '../../src/popeye/problem/apply.ts';
import {
  isProblemDirty,
  type ProblemFields,
  readProblem
} from '../../src/popeye/problem/fields.ts';
import { emptyMetadata, problem } from './support.ts';

describe('problem fields', () => {
  test('a missing command list reads as an empty problem', () => {
    assert.deepEqual(readProblem(null), problem());
    assert.deepEqual(readProblem('[]'), problem());
  });

  test('commands are grouped by keyword and joined by newlines', () => {
    const commands = [
      { keyword: 'stipulation', value: 'h#2' },
      { keyword: 'condition', value: 'Circe' },
      { keyword: 'condition', value: 'Madrasi' },
      { keyword: 'option', value: 'Defence 2' },
      { keyword: 'author', value: 'A. Composer' },
      { keyword: 'twin', value: 'a) Diagram' },
      { keyword: 'twin', value: 'b) Move' },
      { keyword: 'unrelated', value: 'ignored' }
    ];
    assert.deepEqual(readProblem(JSON.stringify(commands)), {
      stipulation: 'h#2',
      structured: false,
      conditions: 'Circe\nMadrasi',
      options: 'Defence 2',
      metadata: {
        ...emptyMetadata,
        author: 'A. Composer',
        twin: 'a) Diagram\nb) Move'
      }
    });
  });

  test('a structured stipulation is flagged as such', () => {
    const read = readProblem(
      JSON.stringify([{ keyword: 'sstipulation', value: 'h#2' }])
    );
    assert.equal(read.stipulation, 'h#2');
    assert.equal(read.structured, true);
  });

  test('dirtiness is detected for every field', () => {
    const base = problem();
    assert.equal(isProblemDirty(base, problem()), false);
    const changes: Partial<ProblemFields>[] = [
      { stipulation: 'h#2' },
      { structured: true },
      { conditions: 'Circe' },
      { options: 'Defence' },
      ...(['author', 'title', 'origin', 'remark', 'twin'] as const).map(
        (key) => ({ metadata: { ...emptyMetadata, [key]: 'x' } })
      )
    ];
    for (const change of changes)
      assert.equal(
        isProblemDirty(base, problem(change)),
        true,
        JSON.stringify(change)
      );
  });

  test('the status line reflects error, dirty and saved states', () => {
    assert.deepEqual(
      problemStatus({ field: 'position', message: 'Bad position' }, true, true),
      { state: 'error', status: 'Bad position' }
    );
    assert.deepEqual(
      problemStatus({ field: 'conditions', message: 'x' }, false, false),
      { state: 'error', status: 'Review the highlighted section.' }
    );
    assert.deepEqual(problemStatus(null, true, true), {
      state: 'dirty',
      status: 'Changes are not on the board yet.'
    });
    assert.deepEqual(problemStatus(null, false, true), {
      state: 'saved',
      status: 'Applied to the board.'
    });
    assert.deepEqual(problemStatus(null, false, false), {
      state: 'saved',
      status: 'The board shows this problem.'
    });
  });
});

test('a command list of the wrong shape is refused', () => {
  for (const text of ['{}', '[null]', '[{"keyword":"author"}]', '[{"keyword":1,"value":"x"}]'])
    assert.throws(() => readProblem(text), { message: 'A problem needs a list of Popeye commands.' }, text);
});
