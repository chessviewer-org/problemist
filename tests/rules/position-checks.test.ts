import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { parseFEN } from '../../src/position/notation.ts';
import { flipTurn } from '../../src/rules/board-moves.ts';
import {
  checkedPosition,
  isOrthodoxBoard,
  positionProblem
} from '../../src/rules/legality.ts';
import { at, START } from './support.ts';

describe('position checks', () => {
  test('each kind of illegal position is named', () => {
    const problem = (fen: string, hypothetical = false) =>
      positionProblem(at(fen), hypothetical);
    assert.equal(problem(START), null);
    assert.equal(problem('8/8/8/8/8/8/8/4K3 w - - 0 1'), 'Each side needs exactly one king.');
    assert.equal(problem('4k3/pppppppp/p7/8/8/8/8/4K3 w - - 0 1'), 'A side cannot have more than eight pawns.');
    assert.equal(problem('4k3/8/8/8/8/8/QQQQQQQQ/QQQQK3 w - - 0 1'), 'There are more pieces than the pawns could have promoted into.');
    assert.equal(problem('P3k3/8/8/8/8/8/8/4K3 w - - 0 1'), 'Pawns cannot stand on the first or last rank.');
    assert.equal(problem('8/8/8/3kK3/8/8/8/8 w - - 0 1'), 'The kings cannot stand next to each other.');
    assert.equal(problem('4k3/8/8/8/8/8/8/4R1K1 w - - 0 1'), 'Black is in check but it is not their move.');
    assert.equal(problem(START.replace(' w ', ' b ')), 'This is the starting position, so White must be to move.');
    assert.equal(problem(START.replace(' w ', ' b '), true), null);
  });

  test('checkedPosition throws with the named problem', () => {
    assert.throws(
      () => checkedPosition(parseFEN('8/8/8/8/8/8/8/8'), '8/8/8/8/8/8/8/8 w - - 0 1'),
      { message: 'Not a legal position. Each side needs exactly one king.' },
    );
    assert.equal(checkedPosition(parseFEN(START), START).turn, 'w');
  });

  test('flipTurn swaps the side to move and clears en passant', () => {
    assert.equal(flipTurn('4k3/8/8/8/4P3/8/8/4K3 b - e3 0 1'), '4k3/8/8/8/4P3/8/8/4K3 w - - 0 1');
    assert.equal(flipTurn('8/8/8/8/8/8/8/8'), '8/8/8/8/8/8/8/8 b - - 0 1');
  });

  test('orthodox boards contain only standard pieces', () => {
    assert.equal(isOrthodoxBoard(parseFEN(START)), true);
    const board = parseFEN(START);
    board[4]![4] = 'w@G';
    assert.equal(isOrthodoxBoard(board), false);
  });
});
