import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { generatePositionLatex } from '../../src/latex/fairy.ts';
import { LATEX_CAPTION_STYLES, LATEX_PACKAGES, type LatexCaptionStyle } from '../../src/latex/options.ts';
import { ENDGAME_FEN } from './support.ts';

const COMPOSER = ['author', 'source', 'award', 'dedication', 'version', 'after'];
const PROBLEM = ['caption', ...COMPOSER, 'remark', 'stipulation', 'condition', 'twins'];
const GAME = ['white', 'black', 'event', 'date'];
const FREE = ['captionTop', 'captionLeft', 'captionCenter', 'captionRight'];
const FAIRY_FEN = 'BeginProblem\nPieces White Ke3 Gd2\nPieces Black Kd5\nEndProblem';

const PRINTED: Record<LatexCaptionStyle, string[]> = {
  classic: PROBLEM,
  problem: PROBLEM,
  study: PROBLEM,
  game: [...GAME, 'caption', 'remark'],
  plain: ['stipulation', 'condition', 'twins']
};

const marker = (field: string) => `Text${field}End`;

function printedFields(fields: string[], config: object, fen: string): string[] {
  const texts = Object.fromEntries(fields.map((field) => [field, marker(field)]));
  const latex = generatePositionLatex({ ...config, positions: [{ fen, ...texts }] });
  return fields.flatMap((field) => Array<string>(latex.split(marker(field)).length - 1).fill(field));
}

describe('every position field is printed once or hidden by its style', () => {
  for (const latexPackage of LATEX_PACKAGES)
    for (const captionStyle of LATEX_CAPTION_STYLES)
      for (const [kind, fen] of [['orthodox', ENDGAME_FEN], ['fairy', FAIRY_FEN]] as const) {
        if (kind === 'fairy' && latexPackage !== 'diagram') continue;
        test(`${latexPackage}, ${captionStyle}, ${kind}`, () => {
          const fields = [...PROBLEM, ...GAME];
          const expected = fields.filter((field) => PRINTED[captionStyle].includes(field));
          for (const columns of [1, 2])
            assert.deepEqual(printedFields(fields, { latexPackage, captionStyle, columns }, fen), expected);
          assert.deepEqual(printedFields(FREE, { latexPackage, captionStyle }, fen), FREE);
          assert.deepEqual(
            printedFields(['solution'], { latexPackage, captionStyle, solutions: true }, fen),
            ['solution']
          );
          assert.deepEqual(printedFields(['solution'], { latexPackage, captionStyle }, fen), []);
        });
      }
});
