import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { generateBoardLatex } from '../../src/latex/board.ts';
import { generateLatexDocument } from '../../src/latex/document.ts';
import { ENDGAME_FEN, lines, START_FEN } from './support.ts';

describe('diagram package', () => {
  test('wraps a position in the diagram environment with metadata', () => {
    const latex = generateBoardLatex({
      fen: START_FEN,
      latexPackage: 'diagram',
      author: 'Loyd, Sam',
      source: 'Chess Monthly',
      award: '1st Prize',
      stipulation: '#2',
      remark: 'Dedicated'
    });
    assert.deepEqual(lines(latex), [
      '\\usepackage[11pt]{diagram}',
      '\\nocomputer',
      '\\nodiagnumbering',
      '\\begin{diagram}',
      '\\author{Loyd, Sam}',
      '\\source{Chess Monthly}',
      '\\award{1st Prize}',
      '\\remark{Dedicated}',
      '\\stipulation{\\#2}',
      '\\fen[16+16]{rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR}',
      '\\end{diagram}'
    ]);
  });

  test('passes only the placement field so castling letters are not read as pieces', () => {
    const latex = generateBoardLatex({ fen: START_FEN, latexPackage: 'diagram' });
    assert.doesNotMatch(latex, /KQkq/);
  });

  test('rewrites "First Last" authors into the "Surname, First" form', () => {
    const latex = generateBoardLatex({
      fen: ENDGAME_FEN,
      latexPackage: 'diagram',
      author: 'Leonid Kubbel; Anonymous'
    });
    assert.match(latex, /\\author\{Kubbel, Leonid; Anonymous, \}/);
  });

  test('maps board size to the diagram font options', () => {
    const sizes = { tiny: 10, small: 10, normal: 11, large: 12 } as const;
    for (const [boardSize, pt] of Object.entries(sizes)) {
      const latex = generateBoardLatex({
        fen: ENDGAME_FEN,
        latexPackage: 'diagram',
        boardSize: boardSize as keyof typeof sizes
      });
      assert.match(latex, new RegExp(`\\\\usepackage\\[${pt}pt\\]\\{diagram\\}`));
    }
  });

  test('hides the computer-tested marker the package prints by default', () => {
    const latex = generateLatexDocument({
      latexPackage: 'diagram',
      mode: 'document',
      positions: [{ fen: START_FEN }, { fen: ENDGAME_FEN }]
    });
    assert.match(latex, /\\nocomputer/);
    assert.ok(latex.indexOf('\\nocomputer') < latex.indexOf('\\begin{document}'));
  });

  test('keeps numbering when several diagrams are exported', () => {
    const latex = generateLatexDocument({
      latexPackage: 'diagram',
      positions: [{ fen: START_FEN }, { fen: ENDGAME_FEN }]
    });
    assert.doesNotMatch(latex, /nodiagnumbering/);
    assert.equal(latex.match(/\\begin\{diagram\}/g)?.length, 2);
  });
});
