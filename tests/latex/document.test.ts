import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { generateLatexDocument } from '../../src/latex/document.ts';
import { LATEX_PACKAGES } from '../../src/latex/options.ts';
import { ENDGAME_FEN, START_FEN } from './support.ts';

describe('multi-position documents', () => {
  const positions = [
    { fen: START_FEN, stipulation: '#2', author: 'Loyd, Sam' },
    { fen: ENDGAME_FEN, stipulation: 'h#3' }
  ];

  test('requires at least one position', () => {
    assert.throws(() => generateLatexDocument({ positions: [] }), /position/);
  });

  test('rejects an invalid FEN in any position', () => {
    assert.throws(
      () =>
        generateLatexDocument({
          positions: [{ fen: START_FEN }, { fen: 'not a fen' }]
        }),
      /LaTeX export failed/
    );
  });

  test('numbers boards and prints stipulation with the piece count', () => {
    const latex = generateLatexDocument({
      positions,
      latexPackage: 'skak',
      pieceCount: true
    });
    assert.match(latex, /\\textbf\{No\.~1\}/);
    assert.match(latex, /\\textbf\{No\.~2\}/);
    assert.match(latex, /\\textbf\{\\#2\}\\quad \(16\+16\)/);
    assert.match(latex, /\\textbf\{h\\#3\}\\quad \(2\+1\)/);
  });

  test('numbering can be switched off', () => {
    const latex = generateLatexDocument({ positions, numbering: false });
    assert.doesNotMatch(latex, /No\.~/);
  });

  test('lays boards out in the requested number of columns', () => {
    const latex = generateLatexDocument({ positions, columns: 2 });
    assert.equal(latex.match(/\\begin\{minipage\}/g)?.length, 2);
    assert.match(latex, /\\end\{minipage\}\\hfill/);
    assert.match(latex, /0\.490\\linewidth/);
  });

  test('rejects an out-of-range column count', () => {
    assert.throws(
      () => generateLatexDocument({ positions, columns: 9 }),
      /columns/
    );
    assert.throws(
      () => generateLatexDocument({ positions, columns: 1.5 }),
      /columns/
    );
  });

  test('prints a solutions section only when asked and available', () => {
    const solved = [{ fen: START_FEN, solution: '1.Qh5 & 2.Qxf7#' }, positions[1]!];
    const withSolutions = generateLatexDocument({
      positions: solved,
      solutions: true
    });
    assert.match(withSolutions, /\\section\*\{Solutions\}/);
    assert.match(withSolutions, /1\.Qh5 \\& 2\.Qxf7\\#/);
    assert.doesNotMatch(
      generateLatexDocument({ positions: solved }),
      /Solutions/
    );
    assert.doesNotMatch(
      generateLatexDocument({ positions, solutions: true }),
      /Solutions/
    );
  });

  test('escapes user text so it cannot inject markup', () => {
    const latex = generateLatexDocument({
      positions: [
        { fen: START_FEN, caption: '\\input{/etc/passwd} 100% {x}' }
      ]
    });
    assert.doesNotMatch(latex, /\\input\{/);
    assert.match(latex, /\\textbackslash\{\}input\\\{\/etc\/passwd\\\} 100\\% \\\{x\\\}/);
  });

  test('rejects text longer than the limit', () => {
    assert.throws(
      () =>
        generateLatexDocument({
          positions: [{ fen: START_FEN, caption: 'x'.repeat(2001) }]
        }),
      /caption/
    );
  });
});

describe('every package accepts the full option set', () => {
  test('generates without throwing', () => {
    for (const latexPackage of LATEX_PACKAGES) {
      for (const mode of ['snippet', 'document', 'standalone'] as const) {
        const latex = generateLatexDocument({
          latexPackage,
          mode,
          columns: 2,
          pieceCount: true,
          solutions: true,
          positions: [
            { fen: START_FEN, caption: 'One', solution: '1.e4' },
            { fen: ENDGAME_FEN, flipped: true }
          ]
        });
        assert.equal(latex, latex.trimEnd());
      }
    }
  });
});

describe('position limit', () => {
  test('accepts up to 100 positions and rejects more', () => {
    const fen = '8/8/8/3k4/8/4K3/3Q4/8 w - - 0 1';
    const many = (count: number) => Array.from({ length: count }, () => ({ fen }));
    assert.doesNotThrow(() => generateLatexDocument({ positions: many(100) }));
    assert.throws(
      () => generateLatexDocument({ positions: many(101) }),
      /too many positions \(maximum 100\)/
    );
  });
});
