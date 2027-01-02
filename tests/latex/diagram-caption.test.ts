import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { generateLatexDocument } from '../../src/latex/document.ts';
import { ENDGAME_FEN, lines } from './support.ts';

const BOARD = '\\fen[2+1]{8/8/8/3k4/8/4K3/3Q4/8}';

describe('caption with the diagram package', () => {
  const body = (captionStyle: 'classic' | 'problem' | 'study' | 'game' | 'plain', fields: object) =>
    lines(
      generateLatexDocument({
        latexPackage: 'diagram',
        captionStyle,
        positions: [{ fen: ENDGAME_FEN, stipulation: '#2', ...fields }]
      })
    ).slice(4, -1);

  for (const style of ['classic', 'problem', 'study'] as const) {
    test(`is printed before the remark in the ${style} style`, () => {
      assert.deepEqual(body(style, { caption: 'Star 100%', remark: 'Correction' }), [
        '\\remark{Star 100\\% --- Correction}',
        '\\stipulation{\\#2}',
        BOARD
      ]);
      assert.deepEqual(body(style, { caption: 'Star' }), ['\\remark{Star}', '\\stipulation{\\#2}', BOARD]);
      assert.deepEqual(body(style, { remark: 'Correction' }), [
        '\\remark{Correction}',
        '\\stipulation{\\#2}',
        BOARD
      ]);
      assert.deepEqual(body(style, {}), ['\\stipulation{\\#2}', BOARD]);
    });
  }

  test('keeps its place in the game style and stays hidden in the plain style', () => {
    const fields = { caption: 'Star', remark: 'Correction' };
    assert.deepEqual(body('game', fields), ['\\remark{Star --- Correction}', BOARD]);
    assert.deepEqual(body('plain', fields), ['\\stipulation{\\#2}', BOARD]);
  });
});
