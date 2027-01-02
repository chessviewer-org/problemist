import assert from 'node:assert/strict';
import { test } from 'node:test';

import { positionPieceCounts } from '../../src/fairy/board-cells.ts';
import { generatePositionLatex } from '../../src/latex/fairy.ts';
import { serializePosition } from '../../src/position/notation.ts';
import { randomBoard } from '../support/boards.ts';

const COUNTERS = ['cpd@whitePieces', 'cpd@blackPieces', 'cpd@neutralPieces'];

test('the diagram package counts exactly the pieces of a fairy board', () => {
  for (let seed = 0; seed < 200; seed++) {
    const board = randomBoard(seed, 'named');
    const { white, black, neutral } = positionPieceCounts(board);
    const latex = generatePositionLatex({
      latexPackage: 'diagram',
      positions: [{ fen: serializePosition(board) }]
    });
    const [, declared = '', list = ''] = /\\pieces\[([\d+]+)\]\{([^}]*)\}/.exec(latex) ?? [];
    const drawn = list.split(', ').filter(Boolean);
    const counted = COUNTERS.map((counter, index) => {
      const added = latex.split(`\\addtocounter{${counter}}{`)[1];
      return drawn.filter((piece) => piece.startsWith('wsn'[index]!)).length + (added ? parseInt(added, 10) : 0);
    });
    assert.deepEqual(counted, [white, black, neutral], `seed ${seed}`);
    if (drawn.length > 0) assert.equal(declared, counted.join('+'), `seed ${seed}`);
    assert.equal(latex.match(/\\remark\{/g)?.length ?? 0, board.flat().some((cell) => cell[1] === '@') ? 1 : 0, `seed ${seed}`);
  }
});
