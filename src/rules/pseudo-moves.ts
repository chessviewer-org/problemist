import { type Grid, isAttacked, pawnStep, squareIndex } from './attacks.ts';
import {
  inside,
  type Move,
  opponent,
  type Position,
  squareCoords
} from './chess-position.ts';
import type { Spec } from './pieces.ts';

const PROMOTIONS = ['q', 'r', 'b', 'n'] as const;

function pawnMoves(
  position: Position,
  grid: Grid,
  from: [number, number],
  moves: Move[]
): void {
  const { board, turn } = position;
  const [row, col] = from;
  const piece = board[row]![col]!;
  const ahead = row + pawnStep(turn);
  if (ahead < 0 || ahead > 7) return;
  const promotes = ahead === (turn === 'w' ? 0 : 7) && piece[1] !== '@';
  const advance = (to: [number, number], capture: boolean) => {
    if (!promotes) moves.push({ from, to, piece, capture });
    else
      for (const promotion of PROMOTIONS)
        moves.push({ from, to, piece, capture, promotion });
  };

  if (!grid[squareIndex(ahead, col)]) {
    advance([ahead, col], false);
    const double = ahead + pawnStep(turn);
    if (
      row === (turn === 'w' ? 6 : 1) &&
      !grid[squareIndex(double, col)]
    )
      moves.push({ from, to: [double, col], piece, capture: false });
  }
  for (const side of [col - 1, col + 1]) {
    if (side < 0 || side > 7) continue;
    const target = grid[squareIndex(ahead, side)];
    if (target) {
      if (target.color !== turn) advance([ahead, side], true);
    } else if (position.enPassant !== '-') {
      const [epRow, epCol] = squareCoords(position.enPassant);
      if (epRow === ahead && epCol === side)
        moves.push({
          from,
          to: [ahead, side],
          piece,
          capture: true,
          kind: 'enPassant'
        });
    }
  }
}

function walkMoves(
  position: Position,
  grid: Grid,
  from: [number, number],
  spec: Spec,
  moves: Move[]
): void {
  const [row, col] = from;
  const piece = position.board[row]![col]!;
  const land = (r: number, c: number) => {
    const target = grid[squareIndex(r, c)];
    if (target?.color !== position.turn)
      moves.push({ from, to: [r, c], piece, capture: !!target });
  };
  for (const [dr, dc] of spec.leap)
    if (inside(row + dr, col + dc)) land(row + dr, col + dc);
  for (const [dr, dc] of spec.ride)
    for (let r = row + dr, c = col + dc; inside(r, c); r += dr, c += dc) {
      land(r, c);
      if (grid[squareIndex(r, c)]) break;
    }
  for (const [dr, dc] of spec.hop) {
    let r = row + dr;
    let c = col + dc;
    while (inside(r, c) && !grid[squareIndex(r, c)]) {
      r += dr;
      c += dc;
    }
    if (inside(r + dr, c + dc)) land(r + dr, c + dc);
  }
}

function castlingMoves(position: Position, grid: Grid, moves: Move[]): void {
  const { board, turn, castling } = position;
  const white = turn === 'w';
  const short = castling.includes(white ? 'K' : 'k');
  const long = castling.includes(white ? 'Q' : 'q');
  if (!short && !long) return;
  const row = white ? 7 : 0;
  const home = board[row]!;
  const king = white ? 'K' : 'k';
  const rook = white ? 'R' : 'r';
  const enemy = opponent(turn);
  const safe = (col: number) => !isAttacked(grid, squareIndex(row, col), enemy);
  if (home[4] !== king || !safe(4)) return;
  const castle = (col: number, kind: 'castleShort' | 'castleLong') =>
    moves.push({
      from: [row, 4],
      to: [row, col],
      piece: king,
      capture: false,
      kind
    });
  if (short && home[7] === rook && !home[5] && !home[6] && safe(5) && safe(6))
    castle(6, 'castleShort');
  if (
    long &&
    home[0] === rook &&
    !home[1] &&
    !home[2] &&
    !home[3] &&
    safe(2) &&
    safe(3)
  )
    castle(2, 'castleLong');
}

export function pseudoMoves(position: Position, grid: Grid): Move[] {
  const moves: Move[] = [];
  for (let row = 0; row < 8; row++)
    for (let col = 0; col < 8; col++) {
      const piece = grid[squareIndex(row, col)];
      if (!piece || piece.color === opponent(position.turn)) continue;
      if (piece.walk === 'P') pawnMoves(position, grid, [row, col], moves);
      else if (piece.spec)
        walkMoves(position, grid, [row, col], piece.spec, moves);
    }
  castlingMoves(position, grid, moves);
  return moves;
}
