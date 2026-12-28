import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  cloneBoard,
  countPieces,
  findKing,
  flipBoard,
  getPieceAt,
  hasBothKings,
  listPieces,
  materialBalance,
  movePiece,
  removePieceAt,
  setPieceAt
} from '../../src/board/operations.ts';
import { createEmptyBoard } from '../../src/fen/board.ts';
import { parseFEN } from '../../src/fen/parse.ts';

const START_POS = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

test('cloneBoard: independent copy', () => {
  const b = parseFEN(START_POS);
  const copy = cloneBoard(b);
  copy[0]![0] = '';
  assert.equal(b[0]?.[0], 'r');
});

test('getPieceAt: algebraic and indices', () => {
  const b = parseFEN(START_POS);
  assert.equal(getPieceAt(b, 'a8'), 'r');
  assert.equal(getPieceAt(b, [0, 0]), 'r');
  assert.equal(getPieceAt(b, 'e4'), '');
  assert.equal(getPieceAt(b, 'z9'), null);
});

test('setPieceAt: places piece without mutation', () => {
  const b = createEmptyBoard();
  const next = setPieceAt(b, 'e4', 'Q');
  assert.equal(getPieceAt(next, 'e4'), 'Q');
  assert.equal(getPieceAt(b, 'e4'), '');
});

test('removePieceAt: clears a square', () => {
  const b = parseFEN(START_POS);
  const next = removePieceAt(b, 'a8');
  assert.equal(getPieceAt(next, 'a8'), '');
});

test('movePiece: relocates a piece', () => {
  const b = parseFEN(START_POS);
  const next = movePiece(b, 'b1', 'c3');
  assert.equal(getPieceAt(next, 'b1'), '');
  assert.equal(getPieceAt(next, 'c3'), 'N');
});

test('movePiece: no-op from empty square', () => {
  const b = parseFEN(START_POS);
  const next = movePiece(b, 'e4', 'e5');
  assert.deepEqual(next, b);
});

test('flipBoard: rotates 180 degrees', () => {
  const b = parseFEN(START_POS);
  const f = flipBoard(b);
  assert.equal(getPieceAt(f, 'h1'), 'r');
  assert.equal(getPieceAt(f, 'a8'), 'R');
});

test('listPieces: counts and order', () => {
  const list = listPieces(parseFEN(START_POS));
  assert.equal(list.length, 32);
  assert.deepEqual(list[0], { square: 'a8', piece: 'r' });
});

test('countPieces: starting material', () => {
  const counts = countPieces(parseFEN(START_POS));
  assert.equal(counts['P'], 8);
  assert.equal(counts['k'], 1);
});

test('materialBalance: balanced start, then White up a queen', () => {
  assert.equal(materialBalance(parseFEN(START_POS)), 0);
  const noBlackQueen = removePieceAt(parseFEN(START_POS), 'd8');
  assert.equal(materialBalance(noBlackQueen), 9);
});

test('findKing: locates kings', () => {
  const b = parseFEN(START_POS);
  assert.equal(findKing(b, 'w'), 'e1');
  assert.equal(findKing(b, 'b'), 'e8');
  assert.equal(findKing(createEmptyBoard(), 'w'), null);
});

test('hasBothKings: start vs empty', () => {
  assert.equal(hasBothKings(parseFEN(START_POS)), true);
  assert.equal(hasBothKings(createEmptyBoard()), false);
});
