import type { ChessBoard } from '../core/types.ts';

import {
  type Grid,
  gridOf,
  inCheck,
  isAttacked,
  kingAttacked,
  kingSquares,
  linesToward,
  squareIndex
} from './attacks.ts';
import {
  type Move,
  opponent,
  type Position,
  squareCoords,
  squareName
} from './chess-position.ts';
import { type Color, pieceOf } from './pieces.ts';
import { pseudoMoves } from './pseudo-moves.ts';

export type { Color };
export { inCheck, kingSquare } from './attacks.ts';
export {
  type Move,
  type Position,
  positionFenFields,
  positionFromFen,
  squareName
} from './chess-position.ts';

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

const landedCell = (move: Move) =>
  move.promotion ? promotionCell(move.piece, move.promotion) : move.piece;

function movedBoard(board: ChessBoard, move: Move): ChessBoard {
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

function legalityTest(position: Position, grid: Grid): (move: Move) => boolean {
  const { board, turn } = position;
  const kings = kingSquares(grid, turn);
  if (kings.length === 0) return () => true;
  const enemy = opponent(turn);
  const checked = kings.some((king) => isAttacked(grid, king, enemy));
  const lines = linesToward(grid, kings, enemy);
  return (move) => {
    const from = squareIndex(...move.from);
    const to = squareIndex(...move.to);
    const mover = grid[from]!;
    if (
      !checked &&
      mover.walk !== 'K' &&
      mover.color === turn &&
      move.kind === undefined &&
      !lines[from] &&
      !lines[to]
    )
      return true;
    if (move.kind !== undefined)
      return !kingAttacked(gridOf(movedBoard(board, move)), turn);
    const next = grid.slice();
    next[to] = pieceOf(landedCell(move));
    next[from] = null;
    return !kings.some((king) =>
      isAttacked(next, king === from ? to : king, enemy)
    );
  };
}

export function legalMovesWhere(
  position: Position,
  wanted: (move: Move) => boolean
): Move[] {
  const grid = gridOf(position.board);
  const moves = pseudoMoves(position, grid).filter(wanted);
  return moves.length > 0 ? moves.filter(legalityTest(position, grid)) : moves;
}

export function legalMoves(position: Position): Move[] {
  const grid = gridOf(position.board);
  return pseudoMoves(position, grid).filter(legalityTest(position, grid));
}

function hasLegalMove(position: Position): boolean {
  const grid = gridOf(position.board);
  return pseudoMoves(position, grid).some(legalityTest(position, grid));
}

export function destinations(
  position: Position,
  row: number,
  col: number
): Array<{ to: [number, number]; capture: boolean }> {
  const seen = new Set<string>();
  return legalMovesWhere(
    position,
    (move) => move.from[0] === row && move.from[1] === col
  )
    .filter((move) => !seen.has(`${move.to}`) && !!seen.add(`${move.to}`))
    .map(({ to, capture }) => ({ to, capture }));
}

export function parseUciMove(
  position: Position,
  uci: string,
  moves?: Move[]
): Move | undefined {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) return undefined;
  const from = squareCoords(uci.slice(0, 2));
  const to = squareCoords(uci.slice(2, 4));
  const named = (move: Move) =>
    move.from[0] === from[0] &&
    move.from[1] === from[1] &&
    move.to[0] === to[0] &&
    move.to[1] === to[1] &&
    move.promotion === (uci[4] || undefined);
  return moves ? moves.find(named) : legalMovesWhere(position, named)[0];
}

export function sanMove(
  position: Position,
  move: Move,
  moves?: Move[]
): string {
  const walk = pieceOf(move.piece)?.walk ?? '';
  const type = walk === 'S' ? 'N' : walk;
  const target = squareName(...move.to);
  const origin = squareName(...move.from);
  let text: string;
  if (move.kind === 'castleShort') text = 'O-O';
  else if (move.kind === 'castleLong') text = 'O-O-O';
  else if (type === 'P') {
    text = `${move.capture ? `${origin[0]}x` : ''}${target}${move.promotion ? `=${move.promotion.toUpperCase()}` : ''}`;
  } else {
    const competes = (other: Move) =>
      (other.from[0] !== move.from[0] || other.from[1] !== move.from[1]) &&
      other.piece === move.piece &&
      other.to[0] === move.to[0] &&
      other.to[1] === move.to[1];
    const rivals = moves
      ? moves.filter(competes)
      : legalMovesWhere(position, competes);
    const sameFile = rivals.some((other) => other.from[1] === move.from[1]);
    const sameRank = rivals.some((other) => other.from[0] === move.from[0]);
    const hint =
      rivals.length === 0
        ? ''
        : !sameFile
          ? origin[0]!
          : !sameRank
            ? origin[1]!
            : origin;
    text = `${type}${hint}${move.capture ? 'x' : ''}${target}`;
  }
  const next = play(position, move);
  if (!inCheck(next, next.turn)) return text;
  return `${text}${hasLegalMove(next) ? '+' : '#'}`;
}
