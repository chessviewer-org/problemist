import { indicesToSquare } from '../core/coordinates.ts';
import type { BoardMatrix } from './parse.ts';

export function createEmptyBoard(): BoardMatrix {
  return Array(8).fill(null).map(() => Array(8).fill(''));
}

export function boardToFEN(board: BoardMatrix): string {
  const rows = [];
  for (let r = 0; r < 8; r++) {
    const row = board[r];
    if (!row) continue;
    let fenRow = '';
    let emptyCount = 0;
    for (let c = 0; c < 8; c++) {
      const piece = row[c];
      if (piece === '') {
        emptyCount++;
      } else {
        if (emptyCount > 0) { fenRow += emptyCount.toString(); emptyCount = 0; }
        fenRow += piece;
      }
    }
    if (emptyCount > 0) fenRow += emptyCount.toString();
    rows.push(fenRow);
  }
  return rows.join('/');
}

export function isBoardEmpty(board: BoardMatrix): boolean {
  return board.every((row) => row.every((piece) => piece === ''));
}

// Piece names for the human-readable board description
const PIECE_NAMES: Record<string, string> = {
  K: 'white king', Q: 'white queen', R: 'white rook',
  B: 'white bishop', N: 'white knight', P: 'white pawn',
  k: 'black king', q: 'black queen', r: 'black rook',
  b: 'black bishop', n: 'black knight', p: 'black pawn',
};

export function pieceToName(piece: string): string {
  return PIECE_NAMES[piece] ?? piece;
}

export function describeBoardPosition(board: BoardMatrix, flipped = false): string {
  const white: string[] = [];
  const black: string[] = [];
  for (let displayRow = 0; displayRow < 8; displayRow++) {
    for (let displayCol = 0; displayCol < 8; displayCol++) {
      const row = flipped ? 7 - displayRow : displayRow;
      const col = flipped ? 7 - displayCol : displayCol;
      const piece = board[row]?.[col];
      if (!piece) continue;
      const side = piece === piece.toUpperCase() ? white : black;
      side.push(`${pieceToName(piece)} ${indicesToSquare(row, col)}`);
    }
  }
  if (white.length === 0 && black.length === 0) return 'Empty board';
  const parts: string[] = [];
  if (white.length > 0) parts.push(`White: ${white.join(', ')}`);
  if (black.length > 0) parts.push(`Black: ${black.join(', ')}`);
  return parts.join('. ');
}
