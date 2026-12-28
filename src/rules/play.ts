import type { ChessBoard } from '../core/types.ts';
import { squareIndex } from './attacks.ts';
import {
  type Move,
  opponent,
  type Position,
  squareName
} from './chess-position.ts';
import { pieceOf } from './pieces.ts';

const CASTLE_RIGHTS: Partial<Record<number, string>> = {
  0: 'q',
  7: 'k',
  56: 'Q',
  63: 'K'
};

function promotionCell(cell: string, letter: string): string {
  const upper = letter.toUpperCase();
  if (cell.length === 2) return `n${upper}`;
  return cell === 'P' ? upper : letter;
}

export const landedCell = (move: Move) =>
  move.promotion ? promotionCell(move.piece, move.promotion) : move.piece;

export function movedBoard(board: ChessBoard, move: Move): ChessBoard {
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  const next = [...board];
  const origin = [...board[fr]!];
  const target = tr === fr ? origin : [...board[tr]!];
  next[fr] = origin;
  next[tr] = target;
  target[tc] = landedCell(move);
  origin[fc] = '';
  if (move.kind === 'enPassant') origin[tc] = '';
  if (move.kind === 'castleShort') {
    origin[5] = origin[7]!;
    origin[7] = '';
  }
  if (move.kind === 'castleLong') {
    origin[3] = origin[0]!;
    origin[0] = '';
  }
  return next;
}

function remainingRights(position: Position, move: Move): string {
  if (position.castling === '-') return '-';
  let lost =
    (CASTLE_RIGHTS[squareIndex(...move.from)] ?? '') +
    (CASTLE_RIGHTS[squareIndex(...move.to)] ?? '');
  if (move.piece === 'K' || move.piece === 'k')
    lost += position.turn === 'w' ? 'KQ' : 'kq';
  if (!lost) return position.castling || '-';
  let kept = '';
  for (const right of position.castling)
    if (!lost.includes(right)) kept += right;
  return kept || '-';
}

export function play(position: Position, move: Move): Position {
  const [fr, fc] = move.from;
  const [tr] = move.to;
  const double =
    (move.piece === 'P' || move.piece === 'p') && Math.abs(tr - fr) === 2;
  const resets = move.capture || pieceOf(move.piece)?.walk === 'P';
  return {
    board: movedBoard(position.board, move),
    turn: opponent(position.turn),
    castling: remainingRights(position, move),
    enPassant: double ? squareName((fr + tr) / 2, fc) : '-',
    halfmove: resets ? 0 : position.halfmove + 1,
    fullmove: position.fullmove + (position.turn === 'b' ? 1 : 0)
  };
}
