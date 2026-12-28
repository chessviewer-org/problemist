import {
  type Grid,
  gridOf,
  isAttacked,
  kingAttacked,
  kingSquares,
  linesToward,
  squareIndex
} from './attacks.ts';
import { type Move, opponent, type Position } from './chess-position.ts';
import { pieceOf } from './pieces.ts';
import { landedCell, movedBoard } from './play.ts';
import { pseudoMoves } from './pseudo-moves.ts';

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

export function hasLegalMove(position: Position): boolean {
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
