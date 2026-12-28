import type { LatexBoardSize } from '../options.ts';

export interface BoardLineOptions {
  flipped: boolean;
  showCoords: boolean;
  showMover: boolean;
  size: LatexBoardSize;
}

export function skakLines(fen: string, options: BoardLineOptions): string[] {
  const { flipped, showCoords, size } = options;
  const lines = [`\\fenboard{${fen}}`];
  const resize = size !== 'normal';
  if (!showCoords) lines.push('\\notationoff');
  if (resize) lines.push(`\\${size}board`);
  lines.push(flipped ? '\\showinverseboard' : '\\showboard');
  if (resize) lines.push('\\normalboard');
  if (!showCoords) lines.push('\\notationon');
  return lines;
}
