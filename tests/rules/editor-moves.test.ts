import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { parseFEN } from '../../src/position/notation.ts';
import { orthodoxMoveAnimation } from '../../src/rules/animation.ts';
import { boardMove, moveDestinations } from '../../src/rules/board-moves.ts';
import { directMoveAnimation } from '../../src/rules/motion.ts';
import { parseUciMove } from '../../src/rules/move-notation.ts';
import { at, START } from './support.ts';

describe('editor moves', () => {
  test('a legal drag returns notation, the next board and a castling animation', () => {
    const fen = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
    const result = boardMove(fen, parseFEN(fen), [7, 4], [7, 6]);
    assert.ok(result && result !== 'free');
    assert.equal(result.text, 'O-O');
    assert.equal(result.fenMetadata, 'b kq - 1 1');
    assert.deepEqual(
      result.animation.motions.map(({ piece, path }) => [piece, path]),
      [['K', [60, 62]], ['R', [63, 61]]],
    );
  });

  test('promotion defaults to a queen, illegal drags return null and conditions free the board', () => {
    const fen = '8/P6k/8/8/8/8/8/K7 w - - 0 1';
    const result = boardMove(fen, parseFEN(fen), [1, 0], [0, 0]);
    assert.ok(result && result !== 'free');
    assert.equal(result.text, 'a8=Q');
    assert.equal(boardMove(fen, parseFEN(fen), [7, 0], [5, 0]), null);
    assert.equal(boardMove(fen, parseFEN(fen), [3, 3], [4, 4]), 'free');
  });

  test('destinations list the legal targets of one piece', () => {
    assert.deepEqual(
      moveDestinations(parseFEN(START), START, 7, 6).map(({ to }) => to),
      [[5, 5], [5, 7]],
    );
  });

  test('animations remove captured pieces, including the en passant victim', () => {
    const position = at('4k3/8/8/2Pp4/8/8/8/4K3 w - d6 0 1');
    const move = parseUciMove(position, 'c5d6');
    assert.ok(move);
    assert.deepEqual(orthodoxMoveAnimation(position, move).motions, [
      { id: 1, piece: 'p', path: [27], removed: true },
      { id: 2, piece: 'P', path: [26, 19], removed: false },
    ]);
    const board = parseFEN(START);
    assert.equal(directMoveAnimation(board, [6, 4], [6, 4]), null);
    assert.equal(directMoveAnimation(board, [4, 4], [3, 4]), null);
    assert.deepEqual(directMoveAnimation(board, [7, 3], [1, 3])?.motions, [
      { id: 1, piece: 'p', path: [11], removed: true },
      { id: 2, piece: 'Q', path: [59, 11], removed: false },
    ]);
  });
});
