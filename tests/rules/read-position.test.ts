import assert from 'node:assert/strict';
import { test } from 'node:test';

import { positionFen, readPosition } from '../../src/rules/board-moves.ts';
import { legalMoves } from '../../src/rules/legal-moves.ts';
import { START } from './support.ts';

test('readPosition accepts every supported notation', () => {
  assert.equal(positionFen(readPosition(START)), START);
  assert.equal(readPosition('-B6k/8/8/8/8/8/8/K7 b - - 3 9').board[0]![0], 'nB');
  const problem = readPosition('BeginProblem\nPieces White Kd8 Gc6 Black Ka8\nEndProblem');
  assert.equal(problem.board[2]![2], 'w@G');
  assert.equal(problem.turn, 'w');
});

test('readPosition drops rights the board does not support', () => {
  const position = readPosition('4k3/8/8/8/8/8/8/4K2R w KQkq e6 0 1');
  assert.equal(position.castling, 'K');
  assert.equal(position.enPassant, '-');
  assert.ok(legalMoves(position).some((move) => move.kind === 'castleShort'));
});

test('readPosition refuses unreadable text', () => {
  assert.throws(() => readPosition('nonsense'), { name: 'FENParseError' });
});
