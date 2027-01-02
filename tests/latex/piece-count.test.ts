import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { FAIRY_WALKS } from '../../src/fairy/catalogue.ts';
import { fairyDiagramPieces } from '../../src/latex/fairy.ts';
import { lines } from './support.ts';

const problem = (...pieces: string[]) =>
  ['BeginProblem', ...pieces.map((line) => `Pieces ${line}`), 'EndProblem'].join('\n');

const withoutDrawings = (latex: string) =>
  lines(latex).filter((line) => !line.startsWith('\\fieldtext'));

const drawnSquares = (latex: string) =>
  [...latex.matchAll(/\}([a-h][1-8])(?=[,}])/g)].map(([, square]) => square);

describe('diagram piece count', () => {
  test('adds each colour drawn as field text to the package count', () => {
    const latex = fairyDiagramPieces(
      problem('White Ke1 Oa1', 'Black Ke8 Oe4 Ob4 Oh5', 'Neutral Oc3 Od3')
    );
    assert.deepEqual(withoutDrawings(latex), [
      '\\addtocounter{cpd@whitePieces}{1}%',
      '\\addtocounter{cpd@blackPieces}{3}%',
      '\\addtocounter{cpd@neutralPieces}{2}%',
      '\\pieces[2+4+2]{sKe8, wKe1}'
    ]);
    assert.deepEqual(drawnSquares(latex), ['h5', 'b4', 'e4', 'c3', 'd3', 'a1']);
  });

  test('names only the colours that have such pieces', () => {
    assert.deepEqual(
      withoutDrawings(fairyDiagramPieces(problem('White Ke1', 'Black Ke8 Oe4'))),
      ['\\addtocounter{cpd@blackPieces}{1}%', '\\pieces[1+2+0]{sKe8, wKe1}']
    );
  });

  test('counts a board that has no glyph piece at all', () => {
    assert.deepEqual(
      withoutDrawings(fairyDiagramPieces(problem('White Oa1', 'Black Oe4'))),
      ['\\addtocounter{cpd@whitePieces}{1}%', '\\addtocounter{cpd@blackPieces}{1}%']
    );
  });

  test('counts the walks left without a stand-in glyph', () => {
    const codes = FAIRY_WALKS.filter((walk) => !walk.glyph).slice(0, 20).map(({ code }) => code);
    const placed = codes.map((code, i) => `${code}${'abcdefgh'[i % 8]}${6 - Math.floor(i / 8)}`);
    const output = lines(fairyDiagramPieces(problem(`White Ke1 ${placed.join(' ')}`, 'Black Ke8')));
    assert.equal(output.length, 3);
    assert.equal(output[0], '\\addtocounter{cpd@whitePieces}{2}%');
    assert.match(output[1]!, /^\\pieces\[21\+1\+0\]\{/);
    assert.equal(output[1]!.split(', ').length, 20);
    assert.equal(output[2], '\\fieldtext{{wLB}b6, {wQE}e5}');
  });

  test('leaves composition markers and turned pieces out of the correction', () => {
    assert.deepEqual(withoutDrawings(fairyDiagramPieces('ADKk4/8/8/8/8/8/8/8')), [
      '\\pieces[1+1+0]{wKc8, sKd8}'
    ]);
    assert.equal(
      fairyDiagramPieces(problem('White Ke1 Ge4', 'Black Ke8')),
      '\\pieces[2+1+0]{sKe8, wDUe4, wKe1}'
    );
  });
});
