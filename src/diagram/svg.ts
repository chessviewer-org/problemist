import { squareToIndices } from '../core/coordinates.ts';
import { isValidHexColor } from '../core/validation.ts';
import { parseFEN } from '../fen/parse.ts';
import {
  type BoardAnnotations,
  escapeXml,
  renderArrowsSVG,
  renderCheckIndicatorSVG,
  renderHighlightsSVG,
  sanitizeAnnotations
} from './annotations.ts';
import { borderLabels, innerLabels } from './labels.ts';
import { diagramLayout, type DiagramLayout, squareOrigin } from './layout.ts';
import {
  hatchBoardPath,
  hatchLineWidth,
  pieceHaloRadius,
  pieceHaloStyleSVG,
  type SquarePattern
} from './pattern.ts';
import { getPieceSVG } from './pieces.ts';

export interface DiagramOptions {
  fen: string;
  lightSquare?: string;
  darkSquare?: string;
  size?: number;
  showCoords?: boolean;
  flipped?: boolean;
  showFrame?: boolean;
  coordColor?: string;
  label?: string;
  annotations?: BoardAnnotations;
  coordStyle?: 'border' | 'inner';
  squarePattern?: SquarePattern;
}

const PIECE_VIEWBOX = 45;
const PIECE_STROKE = 1.5;

const NAMED_COORD_COLORS = new Map([
  ['white', '#ffffff'],
  ['black', '#000000']
]);

const safeColor = (color: string | undefined, fallback: string) =>
  color && isValidHexColor(color) ? color : fallback;

function frameRects({ width, height, frame }: DiagramLayout): string[] {
  if (frame === 0) return [];
  const rect = (x: number, y: number, w: number, h: number) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#333333"/>`;
  return [
    rect(0, 0, width, frame),
    rect(0, height - frame, width, frame),
    rect(0, 0, frame, height),
    rect(width - frame, 0, frame, height)
  ];
}

function boardSquares(
  layout: DiagramLayout,
  light: string,
  dark: string,
  hatched: boolean
): string[] {
  const { boardX, boardY, size, squareSize, outline } = layout;
  const board = [
    `<rect x="${boardX - outline}" y="${boardY - outline}" width="${size + outline * 2}" height="${size + outline * 2}" fill="#000000"/>`,
    `<rect x="${boardX}" y="${boardY}" width="${size}" height="${size}" fill="${light}"/>`
  ];
  const darkSquares: string[] = [];
  for (let row = 0; row < 8; row++)
    for (let col = 1 - (row % 2); col < 8; col += 2) {
      const { x, y } = squareOrigin(layout, row, col);
      darkSquares.push(
        `<rect x="${x}" y="${y}" width="${squareSize}" height="${squareSize}"`
      );
    }
  if (!hatched)
    return [...board, ...darkSquares.map((rect) => `${rect} fill="${dark}"/>`)];
  return [
    ...board,
    `<clipPath id="cv-hatch">${darkSquares.map((rect) => `${rect}/>`).join('')}</clipPath>`,
    `<path clip-path="url(#cv-hatch)" d="${hatchBoardPath(boardX, boardY, squareSize)}" stroke="${dark}" stroke-width="${hatchLineWidth(squareSize)}" fill="none"/>`
  ];
}

function boardPieces(
  layout: DiagramLayout,
  fen: string,
  hatched: boolean
): string[] {
  const { squareSize } = layout;
  return parseFEN(fen).flatMap((rank, row) =>
    rank.flatMap((piece, col) => {
      const svg = piece && getPieceSVG(piece);
      if (!svg) return [];
      const { x, y } = squareOrigin(layout, row, col);
      const shape = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const halo =
        hatched && (row + col) % 2 === 1
          ? `<g class="cv-halo">${shape}</g>`
          : '';
      return `<svg x="${x}" y="${y}" width="${squareSize}" height="${squareSize}" viewBox="0 0 ${PIECE_VIEWBOX} ${PIECE_VIEWBOX}">${halo}${shape}</svg>`;
    })
  );
}

export function generateDiagram(options: DiagramOptions): string {
  const { fen, size = 400, showCoords = false, coordStyle = 'border' } = options;
  const hatched = options.squarePattern === 'hatched';
  const inner = coordStyle === 'inner';
  const light = safeColor(options.lightSquare, '#f0d9b5');
  const dark = safeColor(options.darkSquare, '#b58863');
  const label = escapeXml(options.label ?? 'Chess position');
  const layout = diagramLayout(size, {
    flipped: options.flipped ?? false,
    borderCoords: showCoords && !inner,
    framed: options.showFrame ?? false
  });
  const { width, height, squareSize } = layout;
  const marks = options.annotations && sanitizeAnnotations(options.annotations);
  const toPixel = (square: string) => {
    const indices = squareToIndices(square);
    return indices && squareOrigin(layout, ...indices);
  };

  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${label}">`,
    `<title>${label}</title>`
  ];
  if (hatched)
    parts.push(
      `<defs>${pieceHaloStyleSVG('cv-halo', pieceHaloRadius(PIECE_VIEWBOX), PIECE_STROKE, light)}</defs>`
    );
  parts.push(
    ...frameRects(layout),
    ...boardSquares(layout, light, dark, hatched)
  );
  if (marks?.highlights)
    parts.push(renderHighlightsSVG(marks.highlights, toPixel, squareSize));
  if (marks?.check)
    parts.push(renderCheckIndicatorSVG(marks.check, toPixel, squareSize));
  parts.push(...boardPieces(layout, fen, hatched));
  if (marks?.arrows)
    parts.push(renderArrowsSVG(marks.arrows, toPixel, squareSize));
  if (showCoords)
    parts.push(
      ...(inner
        ? innerLabels(layout, { light, dark, hatched })
        : borderLabels(
            layout,
            NAMED_COORD_COLORS.get(options.coordColor ?? '') ??
              safeColor(options.coordColor, '#000000')
          ))
    );
  parts.push('</svg>');
  return parts.join('\n');
}
