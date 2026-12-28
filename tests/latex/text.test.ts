import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { pieceCounts } from '../../src/latex/position.ts';
import { escapeLatex } from '../../src/latex/text.ts';
import { ENDGAME_FEN, START_FEN } from './support.ts';

describe('escapeLatex', () => {
  test('escapes every LaTeX special character', () => {
    assert.equal(
      escapeLatex('a & b % c $ d # e _ f { g } h ~ i ^ j \\ k'),
      'a \\& b \\% c \\$ d \\# e \\_ f \\{ g \\} h \\textasciitilde{} i \\textasciicircum{} j \\textbackslash{} k'
    );
  });

  test('turns line breaks into LaTeX line breaks', () => {
    assert.equal(escapeLatex('a\nb'), 'a\\\\ b');
  });

  test('drops control characters', () => {
    assert.equal(escapeLatex('a\u0000b\u0007c'), 'abc');
  });

  test('leaves ordinary and unicode text untouched', () => {
    assert.equal(escapeLatex('Şahmat 1.e4!'), 'Şahmat 1.e4!');
  });
});

describe('pieceCounts', () => {
  test('counts white and black pieces from the placement field', () => {
    assert.deepEqual(pieceCounts(START_FEN), { white: 16, black: 16 });
    assert.deepEqual(pieceCounts(ENDGAME_FEN), { white: 2, black: 1 });
  });
});
