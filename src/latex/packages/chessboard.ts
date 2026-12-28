import { markKeys } from '../marks.ts';
import { LATEX_BOARD_SIZE_PT } from '../options.ts';
import type { LatexPosition } from '../position.ts';
import type { BoardLineOptions } from './skak.ts';

export function chessboardLines(
  fen: string,
  position: LatexPosition,
  options: BoardLineOptions
): string[] {
  const keys = [`setfen=${fen}`];
  if (options.flipped) keys.push('inverse=true');
  if (!options.showCoords) keys.push('label=false');
  if (!options.showMover) keys.push('showmover=false');
  if (options.size !== 'normal') {
    keys.push(`boardfontsize=${LATEX_BOARD_SIZE_PT[options.size]}pt`);
  }
  keys.push(...markKeys(position));

  if (keys.length === 1) return [`\\chessboard[${keys[0]}]`];

  const last = keys.length - 1;
  return [
    '\\chessboard[',
    ...keys.map((key, index) => `  ${key}${index === last ? '' : ','}`),
    ']',
  ];
}
