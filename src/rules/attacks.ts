import type { ChessBoard } from '../core/types.ts';

import { opponent, type Position } from './chess-position.ts';
import { type Color, type Piece, pieceOf } from './pieces.ts';

export type Grid = Array<Piece | null>;

export const squareIndex = (row: number, col: number) => row * 8 + col;

export const pawnStep = (mover: Color) => (mover === 'w' ? -1 : 1);

export function gridOf(board: ChessBoard): Grid {
  const grid: Grid = [];
  for (let row = 0; row < 8; row++)
    for (let col = 0; col < 8; col++) grid.push(pieceOf(board[row]![col]!));
  return grid;
}

const approachTo = (piece: Piece, from: number, to: number) =>
  piece.approaches[
    ((to >> 3) - (from >> 3) + 7) * 15 + (to & 7) - (from & 7) + 7
  ];

function hits(
  grid: Grid,
  piece: Piece,
  from: number,
  to: number,
  by: Color
): boolean {
  if (piece.walk === 'P')
    return (
      (to >> 3) - (from >> 3) === pawnStep(by) &&
      Math.abs((to & 7) - (from & 7)) === 1
    );
  const approach = approachTo(piece, from, to);
  if (!approach) return false;
  let square = from;
  for (let left = approach.clear; left > 0; left--) {
    square += approach.step;
    if (grid[square]) return false;
  }
  return !approach.hurdle || !!grid[to - approach.step];
}

export function isAttacked(grid: Grid, square: number, by: Color): boolean {
  const own = opponent(by);
  for (let from = 0; from < 64; from++) {
    const piece = grid[from];
    if (piece && piece.color !== own && hits(grid, piece, from, square, by))
      return true;
  }
  return false;
}

export function linesToward(
  grid: Grid,
  squares: readonly number[],
  by: Color
): Uint8Array {
  const lines = new Uint8Array(64);
  const own = opponent(by);
  for (let from = 0; from < 64; from++) {
    const piece = grid[from];
    if (!piece || piece.color === own) continue;
    for (const target of squares) {
      const step = approachTo(piece, from, target)?.step;
      if (step === undefined) continue;
      for (let square = from + step; square !== target; square += step)
        lines[square] = 1;
    }
  }
  return lines;
}

export function kingSquares(grid: Grid, color: Color): number[] {
  const squares: number[] = [];
  for (let square = 0; square < 64; square++) {
    const piece = grid[square];
    if (piece?.walk === 'K' && piece.color === color) squares.push(square);
  }
  return squares;
}

export function kingAttacked(grid: Grid, color: Color): boolean {
  const enemy = opponent(color);
  return kingSquares(grid, color).some((king) => isAttacked(grid, king, enemy));
}

export function inCheck(position: Position, color: Color): boolean {
  return kingAttacked(gridOf(position.board), color);
}

export function kingSquare(
  board: ChessBoard,
  color: Color
): [number, number] | null {
  const king = color === 'w' ? 'K' : 'k';
  for (let row = 0; row < 8; row++) {
    const col = board[row]!.indexOf(king);
    if (col >= 0) return [row, col];
  }
  return null;
}
