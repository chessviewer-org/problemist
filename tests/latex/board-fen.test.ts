import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { generateBoardLatex } from '../../src/latex/board.ts';
import { START_FEN, TACTIC_FEN } from './support.ts';

describe('FEN handling', () => {
  test('a placement-only FEN is completed before it is written out', () => {
    const latex = generateBoardLatex({
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'
    });
    assert.ok(
      latex.includes(
        '\\fenboard{rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1}'
      )
    );
  });

  test('surrounding whitespace is trimmed', () => {
    assert.equal(
      generateBoardLatex({ fen: `  ${START_FEN}  ` }),
      generateBoardLatex({ fen: START_FEN })
    );
  });

  test('an empty FEN is rejected', () => {
    assert.throws(() => generateBoardLatex({ fen: '' }), /FEN is missing/);
    assert.throws(() => generateBoardLatex({ fen: '   ' }), /FEN is missing/);
  });

  test('a malformed FEN is rejected behind the export error prefix', () => {
    assert.throws(
      () => generateBoardLatex({ fen: 'not-a-position at all' }),
      /LaTeX export failed:/
    );
  });

  test('a FEN with too many ranks is rejected', () => {
    assert.throws(
      () => generateBoardLatex({ fen: '8/8/8/8/8/8/8/8/8 w - - 0 1' }),
      /LaTeX export failed:/
    );
  });

  test('a command injection attempt never reaches the output', () => {
    assert.throws(
      () =>
        generateBoardLatex({
          fen: '8/8/8/8/8/8/8/8 w - - 0 1} \\input{/etc/passwd'
        }),
      /LaTeX export failed:/
    );
  });

  test('braces, backslashes and comment markers are rejected', () => {
    for (const hostile of [
      '\\write18{rm -rf /}',
      '8/8/8/8/8/8/8/8 w - - 0 {1}',
      '8/8/8/8/8/8/8/8 w - - 0 1%comment'
    ]) {
      assert.throws(
        () => generateBoardLatex({ fen: hostile }),
        /LaTeX export failed:/
      );
    }
  });

  test('a non-string FEN is rejected', () => {
    assert.throws(
      () => generateBoardLatex({ fen: null as unknown as string }),
      /FEN is missing/
    );
  });

  test('an unsupported package is rejected', () => {
    assert.throws(
      () =>
        generateBoardLatex({
          fen: START_FEN,
          latexPackage: 'xskak' as unknown as 'skak'
        }),
      /unsupported package/
    );
  });

  test('a real game position survives both packages unchanged', () => {
    assert.ok(
      generateBoardLatex({ fen: TACTIC_FEN }).includes(
        `\\fenboard{${TACTIC_FEN}}`
      )
    );
    assert.ok(
      generateBoardLatex({
        fen: TACTIC_FEN,
        latexPackage: 'chessboard'
      }).includes(`setfen=${TACTIC_FEN}`)
    );
  });
});
