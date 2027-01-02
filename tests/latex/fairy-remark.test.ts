import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { LatexDocumentConfig } from '../../src/latex/document-options.ts';
import { generatePositionLatex } from '../../src/latex/fairy.ts';
import { ENDGAME_FEN, lines } from './support.ts';

const problem = (...commands: string[]) =>
  ['BeginProblem', ...commands, 'Pieces White Ke1 Ge4', 'Pieces Black Ke8', 'EndProblem'].join('\n');

const NOTED = problem(
  'Author A. Composer',
  'Title Star',
  'Origin Magazine',
  'Award 1st Prize',
  'Condition Circe',
  'Remark Inner',
  'Twin move e1 e2'
);

const LEGEND = 'Grasshopper (G): e4';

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

  test('keeps only the condition, twins and legend in the plain style', () => {
    const position = { fen: NOTED, caption: 'Title', remark: 'Note' };
    const expected = [`\\remark{Circe; Twin: move e1 e2; ${LEGEND}}`];
    assert.deepEqual(remarks({ captionStyle: 'plain', positions: [position] }), expected);
    assert.deepEqual(remarks({ positions: [{ ...position, captionStyle: 'plain' }] }), expected);
  });

  test('a position style wins over the document style', () => {
    const position = { fen: NOTED, remark: 'Note' };
    assert.deepEqual(
      remarks({ captionStyle: 'plain', positions: [{ ...position, captionStyle: 'classic' }] }),
      [`\\remark{Note; A. Composer; Star; Magazine; 1st Prize; Circe; Twin: move e1 e2; ${LEGEND}}`]
    );
  });

  test('prints the title and notes of the source in the game style', () => {
    const game = (fields: object) =>
      remarks({ captionStyle: 'game', positions: [{ fen: NOTED, ...fields }] });
    assert.deepEqual(game({}), [`\\remark{Star; Inner; ${LEGEND}}`]);
    assert.deepEqual(game({ caption: 'Title' }), [`\\remark{Title; Inner; ${LEGEND}}`]);
    assert.deepEqual(game({ caption: 'Title', remark: 'Note' }), [
      `\\remark{Title --- Note; ${LEGEND}}`
    ]);
  });

  for (const captionStyle of ['classic', 'problem', 'study'] as const) {
    test(`a filled field replaces the text of the source in the ${captionStyle} style`, () => {
      const texts = {
        author: 'A. Composer',
        caption: 'Star',
        source: 'Magazine',
        award: '1st Prize',
        condition: 'Circe',
        twins: 'Twin: move e1 e2',
        remark: 'Inner'
      };
      const printed = (fields: object) =>
        remarks({ captionStyle, positions: [{ fen: NOTED, ...fields }] });
      const expected = (replaced = '', ...own: string[]) => {
        const kept = Object.entries(texts).flatMap(([field, text]) =>
          field === replaced ? [] : [text]
        );
        return [`\\remark{${[...own, ...kept, LEGEND].join('; ')}}`];
      };
      assert.deepEqual(printed({}), expected());
      assert.doesNotMatch(printed({ caption: 'Title' }).join('\n'), /Star/);
      for (const field of ['author', 'source', 'award', 'condition', 'twins'] as const) {
        assert.deepEqual(printed({ [field]: 'Own' }), expected(field));
        assert.deepEqual(printed({ [field]: '  ' }), expected());
      }
      assert.deepEqual(printed({ remark: 'Own' }), expected('remark', 'Own'));
    });
  }

  test('skips the empty lines of the source', () => {
    assert.deepEqual(remarks({ positions: [{ fen: problem('Author', 'Title Star', 'Remark') }] }), [
      `\\remark{Star; ${LEGEND}}`
    ]);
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
