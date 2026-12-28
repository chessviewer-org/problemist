import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  applyDragMove,
  applyDragRemove,
  applyPaletteDrop,
  pointToSquare,
  resolveClick,
  squareToPoint
} from '../../src/board/interaction.ts';
import { setPieceAt } from '../../src/board/operations.ts';
import { createEmptyBoard } from '../../src/fen/board.ts';
import { parseFEN } from '../../src/fen/parse.ts';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

test('pointToSquare: maps pixel to algebraic square', () => {
  assert.equal(pointToSquare({ x: 10, y: 10 }, { size: 400 }), 'a8');
  assert.equal(pointToSquare({ x: 390, y: 390 }, { size: 400 }), 'h1');
  assert.equal(pointToSquare({ x: 210, y: 260 }, { size: 400 }), 'e3');
});

test('pointToSquare: respects flipped board', () => {
  assert.equal(pointToSquare({ x: 10, y: 10 }, { size: 400, flipped: true }), 'h1');
});

test('pointToSquare: respects offset and returns null outside bounds', () => {
  assert.equal(pointToSquare({ x: 110, y: 110 }, { size: 400, offsetX: 100, offsetY: 100 }), 'a8');
  assert.equal(pointToSquare({ x: -5, y: 10 }, { size: 400 }), null);
  assert.equal(pointToSquare({ x: 401, y: 10 }, { size: 400 }), null);
});

test('squareToPoint: inverse of pointToSquare', () => {
  const bounds = squareToPoint('d4', { size: 400 });
  assert.deepEqual(bounds, { x: 150, y: 200, size: 50 });
  assert.equal(squareToPoint('z9', { size: 400 }), null);
});

test('squareToPoint <-> pointToSquare round-trip for every square', () => {
  const files = 'abcdefgh';
  for (const file of files) {
    for (let rank = 1; rank <= 8; rank++) {
      const square = `${file}${rank}`;
      const bounds = squareToPoint(square, { size: 400 });
      assert.ok(bounds);
      const center = { x: bounds.x + bounds.size / 2, y: bounds.y + bounds.size / 2 };
      assert.equal(pointToSquare(center, { size: 400 }), square);
    }
  }
});

test('applyDragMove: moves a piece and reports capture', () => {
  const board = parseFEN(START_FEN);
  const result = applyDragMove(board, 'e2', 'e4');
  assert.equal(result.moved, true);
  assert.equal(result.captured, null);
  assert.equal(result.board[4]?.[4], 'P');
  assert.equal(result.board[6]?.[4], '');
});

test('applyDragMove: reports the captured piece', () => {
  let board = setPieceAt(parseFEN(START_FEN), 'e4', 'P');
  board = setPieceAt(board, 'd5', 'p');
  const result = applyDragMove(board, 'e4', 'd5');
  assert.equal(result.moved, true);
  assert.equal(result.captured, 'p');
});

test('applyDragMove: no-op when source is empty or from === to', () => {
  const board = parseFEN(START_FEN);
  const result1 = applyDragMove(board, 'e4', 'e5');
  assert.equal(result1.moved, false);
  assert.equal(result1.board, board);
  const result2 = applyDragMove(board, 'e2', 'e2');
  assert.equal(result2.moved, false);
});

test('applyDragRemove: clears the source square', () => {
  const board = parseFEN(START_FEN);
  const result = applyDragRemove(board, 'e2');
  assert.equal(result[6]?.[4], '');
});

test('applyPaletteDrop: places a piece from an external source', () => {
  const board = createEmptyBoard();
  const result = applyPaletteDrop(board, 'e4', 'Q');
  assert.equal(result[4]?.[4], 'Q');
});

test('resolveClick: selects an occupied square when nothing is selected', () => {
  const board = parseFEN(START_FEN);
  assert.deepEqual(resolveClick('e2', null, board), { kind: 'select', square: 'e2' });
});

test('resolveClick: clicking empty square with nothing selected deselects', () => {
  const board = parseFEN(START_FEN);
  assert.deepEqual(resolveClick('e4', null, board), { kind: 'deselect' });
});

test('resolveClick: clicking the selected square again deselects', () => {
  const board = parseFEN(START_FEN);
  assert.deepEqual(resolveClick('e2', 'e2', board), { kind: 'deselect' });
});

test('resolveClick: clicking another occupied square retargets selection', () => {
  const board = parseFEN(START_FEN);
  assert.deepEqual(resolveClick('d2', 'e2', board), { kind: 'select', square: 'd2' });
});

test('resolveClick: clicking an empty square completes a move', () => {
  const board = parseFEN(START_FEN);
  assert.deepEqual(resolveClick('e4', 'e2', board), { kind: 'move', from: 'e2', to: 'e4' });
});
