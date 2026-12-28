import type { ChessBoard } from '../core/types.ts';
import { boardToFEN } from '../fairy/board-cells.ts';
import { parseFEN, positionContext } from '../position/notation.ts';
import { orthodoxMoveAnimation } from './animation.ts';
import { inCheck } from './attacks.ts';
import {
  type Position,
  positionFenFields,
  positionFromFen
} from './chess-position.ts';
import { destinations, legalMovesWhere } from './legal-moves.ts';
import type { BoardAnimation } from './motion.ts';
import { sanMove } from './move-notation.ts';
import { hasMoveRules } from './pieces.ts';
import { play } from './play.ts';

export function positionFen(position: Position): string {
  return `${boardToFEN(position.board)} ${positionFenFields(position)}`;
}

export function livePosition(board: ChessBoard, fen: string): Position {
  return positionFromFen(board, `board ${positionContext(fen).fenMetadata}`);
}

export function readPosition(fen: string): Position {
  return livePosition(parseFEN(fen), fen);
}

export const rulesApply = (fen: string) =>
  !positionContext(fen).commands?.some(
    ({ keyword }) => keyword === 'condition'
  );

export function moveDestinations(
  board: ChessBoard,
  fen: string,
  row: number,
  col: number
) {
  return rulesApply(fen) && hasMoveRules(board[row]![col]!)
    ? destinations(livePosition(board, fen), row, col)
    : [];
}

export type BoardMove = {
  text: string;
  board: ChessBoard;
  fenMetadata: string;
  animation: BoardAnimation;
};

export function boardMove(
  fen: string,
  board: ChessBoard,
  from: [number, number],
  to: [number, number]
): BoardMove | 'free' | null {
  if (!rulesApply(fen) || !hasMoveRules(board[from[0]]![from[1]]!))
    return 'free';
  const position = livePosition(board, fen);
  const options = legalMovesWhere(
    position,
    (move) =>
      move.from[0] === from[0] &&
      move.from[1] === from[1] &&
      move.to[0] === to[0] &&
      move.to[1] === to[1]
  );
  const move = options.find((option) => option.promotion === 'q') ?? options[0];
  if (!move) return null;
  const next = play(position, move);
  return {
    text: sanMove(position, move),
    board: next.board,
    fenMetadata: positionFenFields(next),
    animation: orthodoxMoveAnimation(position, move)
  };
}

export function flipTurn(fen: string): string {
  const [placement = '', turn = 'w', castling = '-', , half = '0', full = '1'] =
    fen.trim().split(/\s+/);
  return `${placement} ${turn === 'w' ? 'b' : 'w'} ${castling} - ${half} ${full}`;
}

export function mustAnswerCheck(fen: string): boolean {
  const position = readPosition(fen);
  return inCheck(position, position.turn);
}
