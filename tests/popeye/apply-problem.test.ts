import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { applyProblem } from '../../src/popeye/problem/apply.ts';
import {
  type ProblemFields,
  readProblem
} from '../../src/popeye/problem/fields.ts';
import {
  parseFEN,
  positionContext,
  validateFEN
} from '../../src/position/notation.ts';
import { emptyMetadata, problem } from './support.ts';

const FEN_A: string = '8/8/8/3k4/8/4K3/3Q4/8 w - - 0 1';

function applied(fen: string, fields: ProblemFields): string {
  const result = applyProblem(fen, fields);
  if (result.error) throw new Error(result.error.message);
  return result.value;
}

describe('applying a problem', () => {
  test('applying to an invalid position is refused', () => {
    assert.deepEqual(applyProblem('nonsense', problem()), {
      error: {
        field: 'position',
        message: 'Correct the position notation before applying this problem.'
      }
    });
  });

  test('unknown conditions and options name the offending token', () => {
    assert.deepEqual(
      applyProblem(FEN_A, problem({ conditions: 'Circe\nBogus' })),
      {
        error: {
          field: 'conditions',
          message:
            'Popeye does not recognise the condition “Bogus”, or the abbreviation is ambiguous.'
        }
      }
    );
    assert.deepEqual(applyProblem(FEN_A, problem({ options: 'Nonsense' })), {
      error: {
        field: 'options',
        message:
          'Popeye does not recognise the option “Nonsense”, or the abbreviation is ambiguous.'
      }
    });
  });

  test('a valid problem serialises and reads back unchanged', () => {
    const draft = problem({
      stipulation: ' h#2 ',
      conditions: 'Circe\r\n\r\n  Madrasi  ',
      options: 'Defence 2',
      metadata: {
        ...emptyMetadata,
        author: 'A. Composer',
        remark: 'line 1\nline 2'
      }
    });
    const value = applied(FEN_A, draft);
    assert.equal(validateFEN(value), true);
    assert.deepEqual(
      readProblem(JSON.stringify(positionContext(value).commands)),
      {
        ...draft,
        stipulation: 'h#2',
        conditions: 'Circe\nMadrasi',
        metadata: { ...draft.metadata }
      }
    );
  });

  test('a structured stipulation is written as sstipulation', () => {
    const value = applied(
      FEN_A,
      problem({ stipulation: 'h#2', structured: true })
    );
    assert.deepEqual(positionContext(value).commands, [
      { keyword: 'sstipulation', value: 'h#2' }
    ]);
  });

  test('applying again replaces every earlier problem command', () => {
    const first = applied(
      FEN_A,
      problem({
        stipulation: 'h#2',
        conditions: 'Circe',
        options: 'Defence 2',
        metadata: { ...emptyMetadata, author: 'Old', twin: 'Rotate 90' }
      })
    );
    const second = applied(first, problem({ stipulation: '#3' }));
    assert.deepEqual(positionContext(second).commands, [
      { keyword: 'stipulation', value: '#3' }
    ]);
    assert.equal(
      parseFEN(second).flat().join(''),
      parseFEN(FEN_A).flat().join('')
    );
  });

  test('an empty draft strips every problem command', () => {
    const first = applied(
      FEN_A,
      problem({ stipulation: 'h#2', conditions: 'Circe' })
    );
    const cleared = applied(first, problem());
    assert.deepEqual(positionContext(cleared).commands, []);
  });
});
