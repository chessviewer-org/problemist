import { fail } from './text.ts';

export const LATEX_PACKAGES = ['skak', 'chessboard', 'diagram'] as const;
export const LATEX_BOARD_SIZES = ['tiny', 'small', 'normal', 'large'] as const;

export const LATEX_BOARD_SIZE_PT: Record<LatexBoardSize, number> = {
  tiny: 10,
  small: 15,
  normal: 20,
  large: 30,
};

export const LATEX_DIAGRAM_SIZE_PT: Record<LatexBoardSize, 10 | 11 | 12> = {
  tiny: 10,
  small: 10,
  normal: 11,
  large: 12,
};

export type LatexPackage = (typeof LATEX_PACKAGES)[number];

export const LATEX_OUTPUT_MODES = ['snippet', 'document', 'standalone'] as const;

export type LatexOutputMode = (typeof LATEX_OUTPUT_MODES)[number];
export type LatexBoardSize = (typeof LATEX_BOARD_SIZES)[number];

export const LATEX_CAPTION_STYLES = [
  'classic',
  'problem',
  'study',
  'game',
  'plain',
] as const;

export type LatexCaptionStyle = (typeof LATEX_CAPTION_STYLES)[number];

export interface LatexPackageMeta {
  label: string;
  usePackage: string;
  description: string;
  supportsFlip: boolean;
  supportsMarks: boolean;
}

export const LATEX_PACKAGE_META: Record<LatexPackage, LatexPackageMeta> = {
  skak: {
    label: 'skak',
    usePackage: '\\usepackage{skak}',
    description: 'Diagrams from \\fenboard and \\showboard.',
    supportsFlip: true,
    supportsMarks: false,
  },
  chessboard: {
    label: 'chessboard',
    usePackage: '\\usepackage{chessboard}',
    description:
      'Key-value diagrams from \\chessboard[setfen=…] with highlighted squares and arrows.',
    supportsFlip: true,
    supportsMarks: true,
  },
  diagram: {
    label: 'diagram',
    usePackage: '\\usepackage{diagram}',
    description:
      'Problem-book layout from chess-problem-diagrams: author, source, award, stipulation and piece count under hatched boards.',
    supportsFlip: false,
    supportsMarks: false,
  },
};

export function isLatexPackage(value: unknown): value is LatexPackage {
  return (
    typeof value === 'string' &&
    (LATEX_PACKAGES as readonly string[]).includes(value)
  );
}

export function isLatexCaptionStyle(
  value: unknown
): value is LatexCaptionStyle {
  return (
    typeof value === 'string' &&
    (LATEX_CAPTION_STYLES as readonly string[]).includes(value)
  );
}

export function resolveCaptionStyle(
  value: unknown,
  fallback: LatexCaptionStyle
): LatexCaptionStyle {
  if (value === undefined) return fallback;
  if (!isLatexCaptionStyle(value)) {
    fail(`unsupported caption style "${String(value)}"`);
  }
  return value;
}

export function isLatexBoardSize(value: unknown): value is LatexBoardSize {
  return (
    typeof value === 'string' &&
    (LATEX_BOARD_SIZES as readonly string[]).includes(value)
  );
}

export function resolvePackage(value: unknown): LatexPackage {
  if (value === undefined) return 'skak';
  if (!isLatexPackage(value)) fail(`unsupported package "${String(value)}"`);
  return value;
}

export function resolveBoardSize(value: unknown): LatexBoardSize {
  if (value === undefined) return 'normal';
  if (!isLatexBoardSize(value)) fail(`unsupported board size "${String(value)}"`);
  return value;
}
