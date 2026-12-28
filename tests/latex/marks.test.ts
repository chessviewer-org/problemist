import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { generateBoardLatex } from '../../src/latex/board.ts';
import { START_FEN } from './support.ts';

describe('chessboard marks', () => {
  const marked = {
    fen: START_FEN,
    highlights: [
      { square: 'e4' },
      { square: 'd5', style: 'ring' as const, color: '#e8412c' }
    ],
    arrows: [{ from: 'e2', to: 'e4' }]
  };

  test('emits mark keys and colour definitions for chessboard', () => {
    const latex = generateBoardLatex({ ...marked, latexPackage: 'chessboard' });
    assert.match(latex, /\\definecolor\{cvFFEB3B\}\{HTML\}\{FFEB3B\}/);
    assert.match(latex, /\\definecolor\{cvE8412C\}\{HTML\}\{E8412C\}/);
    assert.match(latex, /pgfstyle=color,\n {2}color=cvFFEB3B!55,\n {2}backfields=\{e4\}/);
    assert.match(latex, /pgfstyle=circle,\n {2}color=cvE8412C,\n {2}markfields=\{d5\}/);
    assert.match(latex, /pgfstyle=straightmove,\n {2}color=cv15781B,\n {2}markmoves=\{e2-e4\}/);
  });

  test('groups squares that share a style and colour', () => {
    const latex = generateBoardLatex({
      fen: START_FEN,
      latexPackage: 'chessboard',
      highlights: [{ square: 'a1' }, { square: 'b2' }]
    });
    assert.match(latex, /backfields=\{a1,b2\}/);
    assert.equal(latex.match(/backfields/g)?.length, 1);
  });

  test('draws filled squares behind the pieces and rings above them', () => {
    const latex = generateBoardLatex({ ...marked, latexPackage: 'chessboard' });
    assert.doesNotMatch(latex, /markfields=\{e4\}/);
    assert.match(latex, /backfields=\{e4\}/);
    assert.match(latex, /markfields=\{d5\}/);
  });

  test('rejects colours that are not six-digit hex', () => {
    assert.throws(
      () =>
        generateBoardLatex({
          fen: START_FEN,
          latexPackage: 'chessboard',
          arrows: [{ from: 'a1', to: 'a2', color: '#f00' }]
        }),
      /invalid arrow/
    );
  });

  test('marks are ignored by packages that cannot draw them', () => {
    for (const latexPackage of ['skak', 'diagram'] as const) {
      const latex = generateBoardLatex({ ...marked, latexPackage });
      assert.doesNotMatch(latex, /definecolor|markfields|markmoves/);
    }
  });

  test('rejects invalid squares and arrows', () => {
    assert.throws(
      () =>
        generateBoardLatex({
          fen: START_FEN,
          latexPackage: 'chessboard',
          highlights: [{ square: 'z9' }]
        }),
      /invalid highlight/
    );
    assert.throws(
      () =>
        generateBoardLatex({
          fen: START_FEN,
          latexPackage: 'chessboard',
          arrows: [{ from: 'e2', to: 'e2' }]
        }),
      /invalid arrow/
    );
  });
});
