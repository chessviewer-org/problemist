import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { namedCell } from '../../src/fairy/cells.ts';
import {
  mirrorBoard,
  otherSide,
  reverseColours,
  rotateBoardLeft,
  shiftBoard,
  swapColours,
  swappedCell,
  withoutRights
} from '../../src/fairy/transforms.ts';
import { sample } from './support.ts';

describe('colour swaps', () => {
  test('colour swap handles standard, fairy and named pieces', () => {
    assert.equal(swappedCell('K'), 'k');
    assert.equal(swappedCell('p'), 'P');
    assert.equal(swappedCell(''), '');
    assert.equal(swappedCell('wQ90'), 'bQ90');
    assert.equal(swappedCell('bR'), 'wR');
    assert.equal(swappedCell('nQ'), 'nQ');
    assert.equal(swappedCell('w@G'), 'b@G');
    assert.equal(swappedCell('n@G'), 'n@G');
    assert.equal(
      swappedCell(namedCell('w', 'G', ['Royal'])),
      namedCell('b', 'G', ['Royal'])
    );
  });

  test('swapping the whole board twice returns the original', () => {
    const board = sample();
    board[0]![0] = 'k';
    board[7]![4] = 'wQ90';
    board[3]![3] = 'n@G';
    assert.deepEqual(swapColours(swapColours(board)), board);
    assert.equal(swapColours(board)[0]![0], 'K');
  });

  test('reversing colours twice returns the original board', () => {
    const board = sample();
    board[7]![0] = 'R';
    board[1]![4] = 'n@G';
    const reversed = reverseColours(board);
    assert.equal(reversed[0]![0], 'r');
    assert.equal(reversed[6]![4], 'n@G');
    assert.equal(reversed[7]![0], '');
    assert.deepEqual(reverseColours(reversed), board);
  });

  test('the other side keeps every remaining metadata field', () => {
    assert.equal(otherSide('b - - 4 17'), 'w - - 4 17');
    assert.equal(otherSide('w - - 0 1'), 'b - - 0 1');
  });

  test('castling and en passant rights are dropped but the rest is kept', () => {
    assert.equal(withoutRights('b KQkq e3 4 17'), 'b - - 4 17');
    assert.equal(withoutRights('w - - 0 1'), 'w - - 0 1');
    assert.equal(withoutRights(''), 'w - - 0 1');
    assert.equal(withoutRights('b'), 'b - - 0 1');
  });

  test('fairy cells keep their colour and rotation through every transform', () => {
    const board = sample();
    board[0]![0] = 'wQ90';
    board[3]![5] = 'nB';
    board[5]![3] = 'bR180';

    const mirrored = mirrorBoard(board);
    assert.equal(mirrored[0]![7], 'wQ90');
    assert.equal(mirrored[3]![2], 'nB');
    assert.equal(mirrored[5]![4], 'bR180');

    const rotated = rotateBoardLeft(board);
    assert.equal(rotated[7]![0], 'wQ90');
    assert.equal(rotated[2]![3], 'nB');
    assert.equal(rotated[4]![5], 'bR180');

    const shifted = shiftBoard(board, 'right');
    assert.equal(shifted[0]![1], 'wQ90');
    assert.equal(shifted[3]![6], 'nB');
    assert.equal(shifted[5]![4], 'bR180');
  });

  test('named fairy pieces survive transforms and only coloured ones swap', () => {
    const royal = namedCell('w', 'G', ['Royal']);
    const neutral = namedCell('n', 'G', ['Royal']);
    const board = sample();
    board[0]![0] = royal;
    board[7]![7] = neutral;

    const mirrored = mirrorBoard(board);
    assert.equal(mirrored[0]![7], royal);
    assert.equal(mirrored[7]![0], neutral);
    assert.equal(swapColours(board)[0]![0], namedCell('b', 'G', ['Royal']));
    assert.equal(swapColours(board)[7]![7], neutral);
  });

  test('swapping keeps rotation and neutral marks unchanged', () => {
    assert.equal(swappedCell('bR180'), 'wR180');
    assert.equal(swappedCell('wC'), 'bC');
    assert.equal(swappedCell('bA90'), 'wA90');
    assert.equal(swappedCell('nT180'), 'nT180');
  });
});
