import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { generateBoardLatex } from '../../src/latex/board.ts';
import { START_FEN, TACTIC_FEN } from './support.ts';

describe('skak output', () => {
  test('matches the documented three-line snippet', () => {
    const latex = generateBoardLatex({ fen: START_FEN, latexPackage: 'skak' });
    assert.equal(
      latex,
      ['\\usepackage{skak}', `\\fenboard{${START_FEN}}`, '\\showboard'].join(
        '\n'
      )
    );
  });

  test('skak is the default package', () => {
    assert.equal(
      generateBoardLatex({ fen: START_FEN }),
      generateBoardLatex({ fen: START_FEN, latexPackage: 'skak' })
    );
  });

  test('flipped board uses \\showinverseboard', () => {
    const latex = generateBoardLatex({
      fen: TACTIC_FEN,
      latexPackage: 'skak',
      flipped: true
    });
    assert.match(latex, /\\showinverseboard$/);
    assert.ok(!latex.includes('\\showboard'));
  });

  test('unflipped board never emits the inverse command', () => {
    const latex = generateBoardLatex({
      fen: TACTIC_FEN,
      latexPackage: 'skak',
      flipped: false
    });
    assert.ok(latex.includes('\\showboard'));
    assert.ok(!latex.includes('\\showinverseboard'));
  });

  test('hidden coordinates wrap the diagram in \\notationoff/\\notationon', () => {
    const lines = generateBoardLatex({
      fen: START_FEN,
      latexPackage: 'skak',
      showCoords: false
    }).split('\n');
    assert.deepEqual(lines, [
      '\\usepackage{skak}',
      `\\fenboard{${START_FEN}}`,
      '\\notationoff',
      '\\showboard',
      '\\notationon'
    ]);
  });

  test('visible coordinates leave the notation switch untouched', () => {
    const latex = generateBoardLatex({
      fen: START_FEN,
      latexPackage: 'skak',
      showCoords: true
    });
    assert.ok(!latex.includes('\\notationoff'));
    assert.ok(!latex.includes('\\notationon'));
  });

  test('flip and hidden coordinates combine', () => {
    const lines = generateBoardLatex({
      fen: START_FEN,
      latexPackage: 'skak',
      flipped: true,
      showCoords: false
    }).split('\n');
    assert.deepEqual(lines.slice(2), [
      '\\notationoff',
      '\\showinverseboard',
      '\\notationon'
    ]);
  });

  test('chessboard keys never appear in skak output', () => {
    const latex = generateBoardLatex({
      fen: START_FEN,
      latexPackage: 'skak',
      flipped: true,
      showCoords: false
    });
    assert.ok(!latex.includes('setfen'));
    assert.ok(!latex.includes('inverse=true'));
    assert.ok(!latex.includes('label=false'));
  });
});
