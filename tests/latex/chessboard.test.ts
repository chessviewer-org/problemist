import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { generateBoardLatex } from '../../src/latex/board.ts';
import { START_FEN } from './support.ts';

describe('chessboard output', () => {
  test('matches the documented two-line snippet', () => {
    const latex = generateBoardLatex({
      fen: START_FEN,
      latexPackage: 'chessboard'
    });
    assert.equal(
      latex,
      ['\\usepackage{chessboard}', `\\chessboard[setfen=${START_FEN}]`].join(
        '\n'
      )
    );
  });

  test('flipped board adds inverse=true', () => {
    const latex = generateBoardLatex({
      fen: START_FEN,
      latexPackage: 'chessboard',
      flipped: true
    });
    assert.deepEqual(latex.split('\n'), [
      '\\usepackage{chessboard}',
      '\\chessboard[',
      `  setfen=${START_FEN},`,
      '  inverse=true',
      ']'
    ]);
  });

  test('hidden coordinates add label=false', () => {
    const latex = generateBoardLatex({
      fen: START_FEN,
      latexPackage: 'chessboard',
      showCoords: false
    });
    assert.ok(latex.includes('  label=false'));
  });

  test('every key but the last carries a trailing comma', () => {
    const lines = generateBoardLatex({
      fen: START_FEN,
      latexPackage: 'chessboard',
      flipped: true,
      showCoords: false
    }).split('\n');

    assert.equal(lines[1], '\\chessboard[');
    assert.equal(lines[lines.length - 1], ']');
    assert.deepEqual(lines.slice(2, -1), [
      `  setfen=${START_FEN},`,
      '  inverse=true,',
      '  label=false'
    ]);
  });

  test('default options emit no optional keys at all', () => {
    const latex = generateBoardLatex({
      fen: START_FEN,
      latexPackage: 'chessboard'
    });
    assert.ok(!latex.includes('inverse'));
    assert.ok(!latex.includes('label'));
  });

  test('the single-key form stays on one line', () => {
    const lines = generateBoardLatex({
      fen: START_FEN,
      latexPackage: 'chessboard'
    }).split('\n');
    assert.equal(lines.length, 2);
  });
});
