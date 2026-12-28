import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  canShift,
  mirrorBoard,
  mirrorBoardA1H8,
  mirrorBoardA8H1,
  mirrorBoardUpDown,
  rotateBoardHalf,
  rotateBoardLeft,
  rotateBoardRight,
  shiftBoard
} from '../../src/fairy/transforms.ts';
import { sample } from './support.ts';

describe('board transforms', () => {
  test('mirroring reverses every rank and twice returns the original', () => {
    const board = sample();
    board[7]![0] = 'R';
    board[0]![7] = 'k';
    const mirrored = mirrorBoard(board);
    assert.equal(mirrored[7]![7], 'R');
    assert.equal(mirrored[0]![0], 'k');
    assert.equal(mirrored[7]![0], '');
    assert.deepEqual(mirrorBoard(mirrored), board);
  });

  test('rotating left moves a1 to h1 and four turns restore the board', () => {
    const board = sample();
    board[7]![0] = 'R';
    board[0]![0] = 'k';
    const turned = rotateBoardLeft(board);
    assert.equal(turned[7]![7], 'R');
    assert.equal(turned[7]![0], 'k');
    assert.equal(turned[7]![0] === 'k' && turned[0]![0] === '', true);
    const back = rotateBoardLeft(
      rotateBoardLeft(rotateBoardLeft(rotateBoardLeft(board)))
    );
    assert.deepEqual(back, board);
  });

  test('mirroring ranks moves a1 to a8 and twice returns the original', () => {
    const board = sample();
    board[7]![0] = 'R';
    board[0]![7] = 'k';
    const mirrored = mirrorBoardUpDown(board);
    assert.equal(mirrored[0]![0], 'R');
    assert.equal(mirrored[7]![7], 'k');
    assert.equal(mirrored[7]![0], '');
    assert.deepEqual(mirrorBoardUpDown(mirrored), board);
  });

  test('rotating right moves a1 to a8 and reverses a left turn', () => {
    const board = sample();
    board[7]![0] = 'R';
    board[0]![0] = 'k';
    const turned = rotateBoardRight(board);
    assert.equal(turned[0]![0], 'R');
    assert.equal(turned[0]![7], 'k');
    assert.deepEqual(rotateBoardLeft(turned), board);
    assert.deepEqual(rotateBoardRight(rotateBoardLeft(board)), board);
  });

  test('a half turn is two left turns and four turns restore the board', () => {
    const board = sample();
    board[7]![0] = 'R';
    board[0]![0] = 'k';
    board[4]![4] = 'wQ90';
    assert.deepEqual(
      rotateBoardHalf(board),
      rotateBoardLeft(rotateBoardLeft(board))
    );
    assert.deepEqual(
      rotateBoardRight(
        rotateBoardRight(rotateBoardRight(rotateBoardRight(board)))
      ),
      board
    );
  });

  test('canShift rejects a direction that would push a piece off the board', () => {
    const bottomLeft = sample();
    bottomLeft[7]![0] = 'R';
    assert.equal(canShift(bottomLeft, 'left'), false);
    assert.equal(canShift(bottomLeft, 'down'), false);
    assert.equal(canShift(bottomLeft, 'right'), true);
    assert.equal(canShift(bottomLeft, 'up'), true);

    const topRight = sample();
    topRight[0]![7] = 'k';
    assert.equal(canShift(topRight, 'right'), false);
    assert.equal(canShift(topRight, 'up'), false);
    assert.equal(canShift(topRight, 'left'), true);
    assert.equal(canShift(topRight, 'down'), true);

    assert.equal(canShift(sample(), 'left'), true);
  });

  test('shiftBoard moves every piece and leaves a blocked board untouched', () => {
    const board = sample();
    board[4]![3] = 'Q';
    board[3]![4] = 'nB';
    const shifted = shiftBoard(board, 'left');
    assert.equal(shifted[4]![2], 'Q');
    assert.equal(shifted[3]![3], 'nB');
    assert.equal(shifted[4]![3], '');
    assert.equal(shifted[3]![4], '');

    const blocked = sample();
    blocked[0]![0] = 'K';
    assert.equal(shiftBoard(blocked, 'left'), blocked);
    assert.equal(shiftBoard(blocked, 'up'), blocked);
  });

  test('diagonal mirrors reflect across a8-h1 and a1-h8 and undo themselves', () => {
    const board = Array.from({ length: 8 }, () => Array<string>(8).fill(''));
    board[0]![7] = 'K';
    board[0]![0] = 'q';
    const a8h1 = mirrorBoardA8H1(board);
    assert.equal(a8h1[7]![0], 'K');
    assert.equal(a8h1[0]![0], 'q');
    assert.deepEqual(mirrorBoardA8H1(a8h1), board);
    const a1h8 = mirrorBoardA1H8(board);
    assert.equal(a1h8[7]![7], 'q');
    assert.equal(a1h8[0]![7], 'K');
    assert.deepEqual(mirrorBoardA1H8(a1h8), board);
  });
});
