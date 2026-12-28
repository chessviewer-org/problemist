import type { Arrow, SquareHighlight } from '../diagram/annotations.ts';
import { MAX_FEN_LENGTH } from '../fen/parse.ts';
import { fenPlacementField, normalizeFEN } from '../fen/record.ts';
import { validateFENDetailed } from '../fen/validate.ts';
import type { LatexCaptionStyle } from './options.ts';
import { fail } from './text.ts';

export interface LatexPosition {
  fen: string;
  flipped?: boolean;
  highlights?: readonly SquareHighlight[];
  arrows?: readonly Arrow[];
  caption?: string;
  author?: string;
  source?: string;
  award?: string;
  stipulation?: string;
  remark?: string;
  dedication?: string;
  version?: string;
  after?: string;
  condition?: string;
  twins?: string;
  captionTop?: string;
  captionLeft?: string;
  captionCenter?: string;
  captionRight?: string;
  solution?: string;
  white?: string;
  black?: string;
  event?: string;
  date?: string;
  captionStyle?: LatexCaptionStyle;
}

const SAFE_FEN_PATTERN = /^[A-Za-z0-9/ -]+$/;

export function resolveFen(fen: unknown): string {
  if (typeof fen !== 'string' || !fen.trim()) fail('FEN is missing');

  let normalized: string;
  try {
    normalized = normalizeFEN(fen.trim());
  } catch (err: unknown) {
    fail(err instanceof Error ? err.message : 'invalid FEN');
  }

  if (normalized.length > MAX_FEN_LENGTH) {
    fail(`FEN exceeds maximum length of ${MAX_FEN_LENGTH} characters`);
  }

  const { isValid, errorMessage } = validateFENDetailed(normalized);
  if (!isValid) fail(errorMessage ?? 'invalid FEN');

  if (!SAFE_FEN_PATTERN.test(normalized)) {
    fail('FEN contains characters that are unsafe in LaTeX markup');
  }
  return normalized;
}

export function pieceCounts(fen: string): { white: number; black: number } {
  let white = 0;
  let black = 0;
  for (const char of fenPlacementField(fen)) {
    if (/[KQRBNP]/.test(char)) white++;
    else if (/[kqrbnp]/.test(char)) black++;
  }
  return { white, black };
}
