import { boardOutlineWidth } from './pattern.ts';

export interface DiagramLayout {
  size: number;
  squareSize: number;
  outline: number;
  frame: number;
  coordBorder: number;
  boardX: number;
  boardY: number;
  width: number;
  height: number;
  flipped: boolean;
}

const COORD_RATIO = 0.05;
const MIN_COORD_BORDER = 18;
const FRAME_RATIO = 0.003;

export function diagramLayout(
  size: number,
  options: { flipped: boolean; borderCoords: boolean; framed: boolean }
): DiagramLayout {
  const coordBorder = options.borderCoords
    ? Math.round(Math.max(MIN_COORD_BORDER, size * COORD_RATIO))
    : 0;
  const frame = options.framed ? Math.max(2, Math.round(size * FRAME_RATIO)) : 0;
  const outline = boardOutlineWidth(size);
  return {
    size,
    squareSize: size / 8,
    outline,
    frame,
    coordBorder,
    boardX: coordBorder + outline + frame,
    boardY: outline + frame,
    width: coordBorder + size + outline * 2 + frame * 2,
    height: size + coordBorder + outline * 2 + frame * 2,
    flipped: options.flipped
  };
}

export function squareOrigin(
  { boardX, boardY, squareSize, flipped }: DiagramLayout,
  row: number,
  col: number
): { x: number; y: number } {
  return {
    x: boardX + (flipped ? 7 - col : col) * squareSize,
    y: boardY + (flipped ? 7 - row : row) * squareSize
  };
}
