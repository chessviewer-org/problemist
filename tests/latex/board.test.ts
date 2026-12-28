import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { generateBoardLatex } from '../../src/latex/board.ts';
import {
  isLatexPackage,
  LATEX_PACKAGE_META,
  LATEX_PACKAGES
} from '../../src/latex/options.ts';
import { START_FEN } from './support.ts';

describe('package metadata', () => {
  test('exposes the three supported packages', () => {
    assert.deepEqual([...LATEX_PACKAGES], ['skak', 'chessboard', 'diagram']);
  });

  test('each package carries its own \\usepackage line', () => {
    assert.equal(LATEX_PACKAGE_META.skak.usePackage, '\\usepackage{skak}');
    assert.equal(
      LATEX_PACKAGE_META.chessboard.usePackage,
      '\\usepackage{chessboard}'
    );
  });

  test('isLatexPackage accepts supported ids', () => {
    assert.equal(isLatexPackage('skak'), true);
    assert.equal(isLatexPackage('chessboard'), true);
  });

  test('isLatexPackage rejects anything else', () => {
    assert.equal(isLatexPackage('xskak'), false);
    assert.equal(isLatexPackage(''), false);
    assert.equal(isLatexPackage(null), false);
    assert.equal(isLatexPackage(42), false);
  });
});

describe('output modes', () => {
  test('snippet mode is the default', () => {
    assert.equal(
      generateBoardLatex({ fen: START_FEN, mode: 'snippet' }),
      generateBoardLatex({ fen: START_FEN })
    );
  });

  test('document mode wraps the diagram in a compilable file', () => {
    const lines = generateBoardLatex({
      fen: START_FEN,
      latexPackage: 'chessboard',
      mode: 'document'
    }).split('\n');

    assert.deepEqual(lines, [
      '\\documentclass[11pt,a4paper]{article}',
      '\\usepackage[T1]{fontenc}',
      '\\usepackage[utf8]{inputenc}',
      '\\usepackage[margin=20mm]{geometry}',
      '\\usepackage{chessboard}',
      '\\setlength{\\parindent}{0pt}',
      '\\begin{document}',
      '\\begin{center}',
      `\\chessboard[setfen=${START_FEN}]`,
      '\\end{center}',
      '\\end{document}'
    ]);
  });

  test('document mode keeps skak options inside the body', () => {
    const lines = generateBoardLatex({
      fen: START_FEN,
      latexPackage: 'skak',
      flipped: true,
      mode: 'document'
    }).split('\n');

    assert.deepEqual(lines, [
      '\\documentclass[11pt,a4paper]{article}',
      '\\usepackage[T1]{fontenc}',
      '\\usepackage[utf8]{inputenc}',
      '\\usepackage[margin=20mm]{geometry}',
      '\\usepackage{skak}',
      '\\setlength{\\parindent}{0pt}',
      '\\begin{document}',
      '\\begin{center}',
      `\\fenboard{${START_FEN}}`,
      '\\showinverseboard',
      '\\end{center}',
      '\\end{document}'
    ]);
  });

  test('output never ends with a newline or trailing space', () => {
    for (const latexPackage of LATEX_PACKAGES) {
      for (const mode of ['snippet', 'document'] as const) {
        const latex = generateBoardLatex({
          fen: START_FEN,
          latexPackage,
          mode
        });
        assert.equal(latex, latex.trimEnd());
      }
    }
  });
});
