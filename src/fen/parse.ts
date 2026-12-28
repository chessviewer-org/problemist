import type { PieceSymbol } from '../core/types.ts';

export type BoardMatrix = PieceSymbol[][];

// Constants
export const MAX_FEN_LENGTH = 93;

export const VALID_PIECES = new Set(['p','n','b','r','q','k','P','N','B','R','Q','K']);
export const VALID_DIGITS = new Set(['1','2','3','4','5','6','7','8']);

function isPieceSymbol(char: string): char is PieceSymbol {
  return VALID_PIECES.has(char);
}

export class FENParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FENParseError';
  }
}

export function parseFEN(fenString: string): BoardMatrix {
  if (!fenString || typeof fenString !== 'string')
    throw new FENParseError('Invalid FEN string');
  if (fenString.length > MAX_FEN_LENGTH)
    throw new FENParseError('FEN string exceeds maximum length');

  const trimmed = fenString.trim();
  if (trimmed.length === 0) throw new FENParseError('FEN string is empty');

  const position = trimmed.split(/\s+/)[0] ?? '';
  const rows = position.split('/');
  if (rows.length !== 8)
    throw new FENParseError(`Invalid FEN: expected 8 ranks, got ${rows.length}`);

  const board: BoardMatrix = [];
  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    const row = rows[rowIndex];
    if (row === undefined) continue;
    const boardRow: PieceSymbol[] = [];
    let squareCount = 0;
    for (const char of row) {
      if (VALID_DIGITS.has(char)) {
        const count = parseInt(char, 10);
        squareCount += count;
        for (let i = 0; i < count; i++) boardRow.push('');
      } else {
        if (!isPieceSymbol(char))
          throw new FENParseError(`Invalid piece character '${char}' in rank ${rowIndex + 1}`);
        squareCount++;
        boardRow.push(char);
      }
    }
    if (squareCount !== 8)
      throw new FENParseError(`Rank ${rowIndex + 1} has ${squareCount} squares instead of 8`);
    board.push(boardRow);
  }

  if (board.length !== 8)
    throw new FENParseError(`Invalid board structure: ${board.length} ranks`);
  return board;
}
