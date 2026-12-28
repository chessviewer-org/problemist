import type { LatexOutputMode, LatexPackage } from '../options.ts';
import { chessboardLines } from '../packages/chessboard.ts';
import { type BoardLineOptions, skakLines } from '../packages/skak.ts';
import {
  captionLines,
  type CaptionOptions,
  hasCustomCaption
} from './captions.ts';
import { diagramCellLines } from './diagram-cell.ts';
import type { PreparedPosition } from './prepared.ts';
import { framedCell, framedLayout, layoutCells } from './table.ts';

export interface BodyOptions extends CaptionOptions {
  latexPackage: LatexPackage;
  mode: LatexOutputMode;
  columns: number;
  board: Omit<BoardLineOptions, 'flipped'>;
}

export const needsFrame = (
  items: readonly PreparedPosition[],
  latexPackage: LatexPackage
) =>
  latexPackage !== 'diagram' &&
  items.some(
    (item) => item.captionStyle !== 'classic' || hasCustomCaption(item)
  );

function boardLines(item: PreparedPosition, options: BodyOptions): string[] {
  const board = { ...options.board, flipped: item.flipped };
  return options.latexPackage === 'skak'
    ? skakLines(item.fen, board)
    : chessboardLines(item.fen, item.position, board);
}

function cellLines(
  item: PreparedPosition,
  index: number,
  options: BodyOptions
): string[] {
  if (options.latexPackage === 'diagram') return diagramCellLines(item);
  return [
    ...boardLines(item, options),
    ...captionLines(item, index, options.numbering, options.pieceCount)
  ];
}

export function documentBody(
  items: readonly PreparedPosition[],
  options: BodyOptions
): string[] {
  const { columns, latexPackage, mode } = options;
  if (needsFrame(items, latexPackage))
    return framedLayout(
      items.map((item, index) =>
        framedCell(item, index, boardLines(item, options), options)
      ),
      columns
    );
  const cells = items.map((item, index) => cellLines(item, index, options));
  const bare = cells.length === 1 && columns === 1 && mode === 'snippet';
  return bare ? cells.flat() : layoutCells(cells, columns);
}
