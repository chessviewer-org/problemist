import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { ChessBoard } from '../../src/core/types.ts';
import {
  type Position,
  positionFromFen,
  squareName
} from '../../src/rules/chess-position.ts';
import { legalMoves } from '../../src/rules/legal-moves.ts';
import { pieceOf } from '../../src/rules/pieces.ts';

function position(cells: Record<string, string>, fields = 'w - - 0 1'): Position {
  const board: ChessBoard = Array.from({ length: 8 }, () => Array<string>(8).fill(''));
  for (const [square, cell] of Object.entries(cells))
    board[8 - Number(square[1])]![square.charCodeAt(0) - 97] = cell;
  return positionFromFen(board, `board ${fields}`);
}

function targets(from: string, cells: Record<string, string>, fields?: string): string[] {
  return legalMoves(position(cells, fields))
    .filter((move) => squareName(...move.from) === from)
    .map((move) => squareName(...move.to))
    .sort();
}

describe('moves that expose the king', () => {
  test('a pinned rook moves only along the pin and may capture the pinner', () => {
    assert.deepEqual(targets('e2', { e1: 'K', e2: 'R', e5: 'r', a8: 'k' }), ['e3', 'e4', 'e5']);
  });

  test('a piece pinned by a nightrider cannot leave the line', () => {
    assert.deepEqual(targets('d3', { e1: 'K', d3: 'B', c5: 'b@N', a8: 'k' }), []);
    assert.equal(targets('d3', { e1: 'K', d3: 'B', c5: 'b', a8: 'k' }).length, 11);
  });

  test('a piece may not become the hurdle of a grasshopper aimed at its king', () => {
    const cells = { a1: 'K', b3: 'R', a8: 'k', h1: 'b@G' };
    assert.deepEqual(targets('b3', cells), ['a3', 'b2', 'b4', 'b5', 'b6', 'b7', 'b8', 'c3', 'd3', 'e3', 'f3', 'g3', 'h3']);
  });

  test('the only hurdle may leave to end a grasshopper check', () => {
    assert.deepEqual(targets('b1', { a1: 'K', b1: 'N', h1: 'b@G', c8: 'k' }), ['a3', 'c3', 'd2']);
    assert.deepEqual(targets('g4', { a1: 'K', b1: 'N', g4: 'B', h1: 'b@G', c8: 'k' }), ['d1']);
  });

  test('en passant is illegal when it opens the rank to the king', () => {
    const open = { a5: 'K', d5: 'P', e5: 'p', h5: 'r', h8: 'k' };
    assert.deepEqual(targets('d5', open, 'w - e6 0 1'), ['d6']);
    assert.deepEqual(targets('d5', { ...open, a5: '', a4: 'K' }, 'w - e6 0 1'), ['d6', 'e6']);
  });

  test('en passant is illegal when only the captured pawn shielded the king', () => {
    const cells = { h2: 'K', d5: 'P', e5: 'p', b8: 'b', a8: 'k' };
    assert.deepEqual(targets('d5', cells, 'w - e6 0 1'), ['d6']);
    assert.deepEqual(targets('d5', { ...cells, b8: '' }, 'w - e6 0 1'), ['d6', 'e6']);
  });

  test('a neutral piece may not be moved to attack its mover', () => {
    assert.deepEqual(targets('d4', { a1: 'K', d4: 'nN', h8: 'k' }), ['b5', 'c6', 'e2', 'e6', 'f3', 'f5']);
  });

  test('castling is refused when the rook becomes a hurdle', () => {
    const cells = { e1: 'K', h1: 'R', a8: 'k' };
    assert.ok(targets('e1', cells, 'w K - 0 1').includes('g1'));
    assert.ok(!targets('e1', { ...cells, d1: 'b@G' }, 'w K - 0 1').includes('g1'));
  });

  test('a side without a king may play every move', () => {
    assert.equal(targets('a1', { a1: 'R', h1: 'r', a8: 'k' }).length, 14);
  });
});

test('piece descriptions stay correct after the cache is emptied', () => {
  const names = Array.from({ length: 1100 }, (_, index) => `x${index}`);
  for (const name of names) assert.equal(pieceOf(name), null);
  assert.equal(pieceOf('w@G')?.walk, 'G');
  assert.equal(pieceOf('nN')?.color, 'n');
});
