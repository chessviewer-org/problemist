export type PieceSymbol =
  | 'P' | 'N' | 'B' | 'R' | 'Q' | 'K'
  | 'p' | 'n' | 'b' | 'r' | 'q' | 'k'
  | '';

export type BoardCell = PieceSymbol | (string & {});

export type ChessBoard = BoardCell[][];

export function isChessBoard(value: unknown): value is ChessBoard {
  return (
    Array.isArray(value) &&
    value.length === 8 &&
    value.every((row) => Array.isArray(row) && row.length === 8)
  );
}
