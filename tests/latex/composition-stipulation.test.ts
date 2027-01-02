import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { LatexCaptionStyle } from '../../src/latex/options.ts';
import { generatePositionLatex } from '../../src/latex/fairy.ts';
import { ENDGAME_FEN, lines } from './support.ts';

const problem = (stipulation: string, pieces = 'White Ke1 Ge4 Black Ke8') =>
  ['BeginProblem', stipulation, `Pieces ${pieces}`, 'EndProblem'].join('\n');

const stipulations = (positions: { fen: string }[], captionStyle: LatexCaptionStyle = 'classic') =>
  lines(generatePositionLatex({ latexPackage: 'diagram', captionStyle, positions })).filter((line) =>
    line.includes('#')
  );

describe('stipulation of a Popeye problem', () => {
  const fen = problem('Stipulation h#2');

  for (const style of ['classic', 'problem', 'study', 'plain'] as const)
    test(`is printed in the ${style} style when the field is empty`, () => {
      assert.deepEqual(stipulations([{ fen }], style), ['\\stipulation{h\\#2}']);
    });

  test('stays hidden in the game style', () => {
    assert.deepEqual(stipulations([{ fen }], 'game'), []);
  });

  test('gives way to a filled field', () => {
    const filled = (fields: object) => stipulations([{ fen, ...fields }]);
    assert.deepEqual(filled({ stipulation: 'hs#3' }), ['\\stipulation{hs\\#3}']);
    assert.deepEqual(filled({ stipulation: '  ' }), ['\\stipulation{h\\#2}']);
    assert.deepEqual(filled({ captionLeft: 'r#4' }), ['\\stipulation{r\\#4}']);
  });

  test('is read for a problem with orthodox pieces only', () => {
    assert.deepEqual(stipulations([{ fen: problem('Stipulation #3', 'White Ke1 Qd2 Black Ke8') }]), [
      '\\stipulation{\\#3}'
    ]);
  });

  test('is not invented and stays with its own diagram', () => {
    assert.deepEqual(
      stipulations([{ fen: ENDGAME_FEN }, { fen }, { fen: problem('Condition Circe') }, { fen: problem('Stipulation s#5') }]),
      ['\\stipulation{h\\#2}', '\\stipulation{s\\#5}']
    );
  });

  test('rejects a field that is not text', () => {
    assert.throws(
      () => stipulations([{ fen, ...{ stipulation: 5 } }]),
      { message: 'LaTeX export failed: stipulation must be text' }
    );
  });
});
