import { inCheck } from './attacks.ts';
import {
  type Move,
  type Position,
  squareCoords,
  squareName
} from './chess-position.ts';
import { hasLegalMove, legalMovesWhere } from './legal-moves.ts';
import { pieceOf } from './pieces.ts';
import { play } from './play.ts';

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
