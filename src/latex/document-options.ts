import type {
  LatexBoardSize,
  LatexCaptionStyle,
  LatexOutputMode,
  LatexPackage
} from './options.ts';
import type { LatexPosition } from './position.ts';
import { fail } from './text.ts';

export const LATEX_DOCUMENT_CLASSES = ['article', 'report', 'book'] as const;
export const LATEX_PAPER_SIZES = ['a4', 'a5', 'letter'] as const;
export const LATEX_FONT_SIZES = [10, 11, 12] as const;
export const LATEX_COLUMN_RANGE = { min: 1, max: 4 } as const;
export const LATEX_MARGIN_RANGE_MM = { min: 5, max: 50 } as const;
export const LATEX_MAX_POSITIONS = 100;

export type LatexDocumentClass = (typeof LATEX_DOCUMENT_CLASSES)[number];
export type LatexPaperSize = (typeof LATEX_PAPER_SIZES)[number];
export type LatexFontSize = (typeof LATEX_FONT_SIZES)[number];

export interface LatexLayoutOptions {
  latexPackage?: LatexPackage;
  mode?: LatexOutputMode;
  boardSize?: LatexBoardSize;
  flipped?: boolean;
  showCoords?: boolean;
  showMover?: boolean;
  columns?: number;
  documentClass?: LatexDocumentClass;
  paper?: LatexPaperSize;
  fontSize?: LatexFontSize;
  marginMm?: number;
  title?: string;
  documentAuthor?: string;
  numbering?: boolean;
  pieceCount?: boolean;
  solutions?: boolean;
  captionStyle?: LatexCaptionStyle;
}

export interface LatexDocumentConfig extends LatexLayoutOptions {
  positions: readonly LatexPosition[];
}

export function pick<T extends readonly unknown[]>(
  list: T,
  value: unknown,
  fallback: T[number],
  name: string
): T[number] {
  if (value === undefined) return fallback;
  if (!(list as readonly unknown[]).includes(value)) {
    fail(`unsupported ${name} "${String(value)}"`);
  }
  return value as T[number];
}

export function boundedInteger(
  value: unknown,
  range: { min: number; max: number },
  fallback: number,
  name: string
): number {
  if (value === undefined) return fallback;
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < range.min ||
    value > range.max
  ) {
    fail(`${name} must be a whole number from ${range.min} to ${range.max}`);
  }
  return value;
}
