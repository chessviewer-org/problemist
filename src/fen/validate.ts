import { MAX_FEN_LENGTH, VALID_DIGITS, VALID_PIECES } from './parse.ts';

export interface ValidationResult {
  isValid: boolean;
  errorMessage: string | null;
}

function countRankSquares(rank: string): number | { badChar: string } {
  let count = 0;
  for (const char of rank) {
    if (VALID_DIGITS.has(char)) count += parseInt(char, 10);
    else if (VALID_PIECES.has(char)) count++;
    else return { badChar: char };
  }
  return count;
}

export function validateFEN(fen: string): boolean {
  return getFENValidationError(fen) === '';
}

export function getFENValidationError(fen: string): string {
  try {
    if (!fen || typeof fen !== 'string') return 'FEN is empty';
    if (fen.length > MAX_FEN_LENGTH) return 'FEN string is too long';
    const position = fen.trim().split(/\s+/)[0] ?? '';
    const rows = position.split('/');
    if (rows.length !== 8) return 'Board must have 8 ranks';

    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      const row = rows[rowIndex];
      if (row === undefined) continue;
      const count = countRankSquares(row);
      if (typeof count !== 'number') return `Invalid piece character: ${count.badChar}`;
      if (count !== 8) return `Rank ${rowIndex + 1} has ${count} squares`;
    }
    return '';
  } catch {
    return 'Invalid FEN';
  }
}

export function validateFENDetailed(fen: string): ValidationResult {
  if (!fen || typeof fen !== 'string') {
    return { isValid: false, errorMessage: 'Error: FEN string is empty or has an invalid format.' };
  }
  if (fen.length > MAX_FEN_LENGTH) {
    return { isValid: false, errorMessage: 'Error: FEN string is too long.' };
  }

  const trimmed = fen.trim();
  const parts = trimmed.split(/\s+/);

  if (parts.length !== 6) {
    return {
      isValid: false,
      errorMessage: `Error: A valid FEN must have exactly 6 parts. You provided ${parts.length}.`
    };
  }

  const [position, activeColor, castling, enPassant, halfmove, fullmove] = parts;

  if (!position || !activeColor || !castling || !enPassant || !halfmove || !fullmove) {
    return { isValid: false, errorMessage: 'Error: Missing FEN parts.' };
  }

  const rows = position.split('/');
  if (rows.length !== 8) {
    return {
      isValid: false,
      errorMessage: `Error: The board must have 8 ranks, but yours has ${rows.length}.`
    };
  }

  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    const row = rows[rowIndex];
    if (row === undefined) continue;
    const count = countRankSquares(row);
    if (typeof count !== 'number') {
      return {
        isValid: false,
        errorMessage: `Error: Invalid character '${count.badChar}' in the piece placement field.`
      };
    }
    if (count !== 8) {
      return {
        isValid: false,
        errorMessage: `Error: Rank ${rowIndex + 1} has ${count} squares instead of 8.`
      };
    }
  }

  if (activeColor !== 'w' && activeColor !== 'b') {
    return { isValid: false, errorMessage: "Error: Active color must be 'w' (white) or 'b' (black)." };
  }

  if (castling !== '-') {
    if (!/^[KQkq]{1,4}$/.test(castling)) {
      return { isValid: false, errorMessage: 'Error: Castling field is invalid.' };
    }
    const unique = new Set(castling);
    if (unique.size !== castling.length) {
      return { isValid: false, errorMessage: 'Error: Castling field contains duplicate characters.' };
    }
  }

  if (enPassant !== '-' && !/^[a-h][36]$/.test(enPassant)) {
    return {
      isValid: false,
      errorMessage: 'Error: En passant square is invalid (must be a file a-h on rank 3 or 6).'
    };
  }

  if (!/^\d+$/.test(halfmove) || !/^\d+$/.test(fullmove)) {
    return {
      isValid: false,
      errorMessage: 'Error: Halfmove clock and fullmove number must be non-negative integers.'
    };
  }

  if (parseInt(fullmove, 10) < 1) {
    return { isValid: false, errorMessage: 'Error: Fullmove number must be at least 1.' };
  }

  return { isValid: true, errorMessage: null };
}
