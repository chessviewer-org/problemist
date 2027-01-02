import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { LatexDocumentConfig } from '../../src/latex/document-options.ts';
import { generatePositionLatex } from '../../src/latex/fairy.ts';
import { ENDGAME_FEN, lines } from './support.ts';

const problem = (...commands: string[]) =>
  ['BeginProblem', ...commands, 'Pieces White Ke1 Ge4', 'Pieces Black Ke8', 'EndProblem'].join('\n');

const NOTED = problem('Author A. Composer', 'Condition Circe', 'Remark Inner', 'Twin move e1 e2');

const remarks = (config: Omit<LatexDocumentConfig, 'latexPackage'>) =>
  lines(generatePositionLatex({ latexPackage: 'diagram', ...config })).filter((line) =>
    line.startsWith('\\remark')
  );

describe('remark of a fairy diagram', () => {
  test('is written once, after the pieces, with the legend', () => {
    const latex = generatePositionLatex({
      latexPackage: 'diagram',
      positions: [{ fen: problem(), remark: 'Note 50% {x}', stipulation: 'h#2' }]
    });
    assert.deepEqual(lines(latex).slice(-5), [
      '\\begin{diagram}',
      '\\stipulation{h\\#2}',
      '\\pieces[2+1+0]{sKe8, wDUe4, wKe1}',
      '\\remark{Note 50\\% \\{x\\}; Grasshopper (G): e4}',
      '\\end{diagram}'
    ]);
  });

  test('keeps the caption in the game style', () => {
    const position = { fen: problem(), caption: 'Title', remark: 'Note' };
    const expected = ['\\remark{Title --- Note; Grasshopper (G): e4}'];
    assert.deepEqual(remarks({ captionStyle: 'game', positions: [position] }), expected);
    assert.deepEqual(remarks({ positions: [{ ...position, captionStyle: 'game' }] }), expected);
  });

  test('hides the notes in the plain style and keeps the legend', () => {
    const position = { fen: NOTED, caption: 'Title', remark: 'Note' };
    const expected = ['\\remark{A. Composer; Circe; Twin: move e1 e2; Grasshopper (G): e4}'];
    assert.deepEqual(remarks({ captionStyle: 'plain', positions: [position] }), expected);
    assert.deepEqual(remarks({ positions: [{ ...position, captionStyle: 'plain' }] }), expected);
  });

  test('a position style wins over the document style', () => {
    const position = { fen: NOTED, remark: 'Note' };
    assert.deepEqual(
      remarks({ captionStyle: 'plain', positions: [{ ...position, captionStyle: 'classic' }] }),
      ['\\remark{Note; A. Composer; Circe; Twin: move e1 e2; Inner; Grasshopper (G): e4}']
    );
  });

  test('leaves out the condition and twins that have their own fields', () => {
    assert.deepEqual(
      remarks({ positions: [{ fen: NOTED, condition: 'Circe', twins: 'b) Ke2' }] }),
      ['\\remark{A. Composer; Inner; Grasshopper (G): e4}']
    );
  });

  test('is left out when there is nothing to print', () => {
    const fen = '*1q7/8/8/8/8/8/8/8 w - - 0 1';
    assert.deepEqual(remarks({ positions: [{ fen }] }), []);
    assert.deepEqual(remarks({ captionStyle: 'plain', positions: [{ fen, remark: 'Note' }] }), []);
    assert.deepEqual(remarks({ positions: [{ fen, remark: 'Note' }] }), ['\\remark{Note}']);
  });

  test('stays with its own diagram in a mixed document', () => {
    const latex = generatePositionLatex({
      latexPackage: 'diagram',
      positions: [
        { fen: ENDGAME_FEN, remark: 'First', stipulation: '#3' },
        { fen: problem(), remark: 'Second', stipulation: 'h#2' },
        { fen: ENDGAME_FEN, remark: 'Third' },
        { fen: problem() }
      ]
    });
    assert.deepEqual(
      lines(latex).filter((line) => /^\\(?:remark|stipulation|fen|pieces)/.test(line)),
      [
        '\\remark{First}',
        '\\stipulation{\\#3}',
        '\\fen[2+1]{8/8/8/3k4/8/4K3/3Q4/8}',
        '\\stipulation{h\\#2}',
        '\\pieces[2+1+0]{sKe8, wDUe4, wKe1}',
        '\\remark{Second; Grasshopper (G): e4}',
        '\\remark{Third}',
        '\\fen[2+1]{8/8/8/3k4/8/4K3/3Q4/8}',
        '\\pieces[2+1+0]{sKe8, wDUe4, wKe1}',
        '\\remark{Grasshopper (G): e4}'
      ]
    );
  });
});
