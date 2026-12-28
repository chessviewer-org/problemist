import type { DiagramLayout } from './layout.ts';

const FILES = 'abcdefgh';
const RANKS = '87654321';
const FONT = `font-family="'Inter', system-ui, sans-serif"`;
const reversed = (text: string) => [...text].reverse().join('');

const labelsOf = (flipped: boolean) => ({
  files: flipped ? reversed(FILES) : FILES,
  ranks: flipped ? reversed(RANKS) : RANKS
});

export function borderLabels(layout: DiagramLayout, color: string): string[] {
  const { boardX, boardY, size, squareSize, outline, frame, coordBorder } =
    layout;
  const { files, ranks } = labelsOf(layout.flipped);
  const fontSize = Math.round(Math.max(10, coordBorder * 0.72));
  const attributes = `${FONT} font-size="${fontSize}" font-weight="600" fill="${color}" text-anchor="middle"`;
  const label = (x: number, y: number, text: string) =>
    `<text x="${x}" y="${y}" ${attributes}>${text}</text>`;
  return [
    ...Array.from(files, (file, col) =>
      label(
        boardX + col * squareSize + squareSize / 2,
        boardY + size + outline + coordBorder * 0.7,
        file
      )
    ),
    ...Array.from(ranks, (rank, row) =>
      label(
        frame + coordBorder * 0.5,
        boardY + row * squareSize + squareSize / 2 + fontSize * 0.35,
        rank
      )
    )
  ];
}

export function innerLabels(
  layout: DiagramLayout,
  colors: { light: string; dark: string; hatched: boolean }
): string[] {
  const { boardX, boardY, size, squareSize } = layout;
  const { files, ranks } = labelsOf(layout.flipped);
  const fontSize = Math.round(Math.max(8, squareSize * 0.18));
  const pad = fontSize * 0.5;
  const label = (
    x: number,
    y: number,
    onLight: boolean,
    anchor: 'start' | 'end',
    text: string
  ) => {
    const color = colors.hatched || onLight ? colors.dark : colors.light;
    return `<text x="${x}" y="${y}" ${FONT} font-size="${fontSize}" font-weight="700" fill="${color}" text-anchor="${anchor}">${text}</text>`;
  };
  return [
    ...Array.from(files, (file, col) =>
      label(
        boardX + col * squareSize + pad,
        boardY + size - pad,
        (7 + col) % 2 !== 0,
        'start',
        file
      )
    ),
    ...Array.from(ranks, (rank, row) =>
      label(
        boardX + squareSize - pad,
        boardY + row * squareSize + pad + fontSize * 0.7,
        row % 2 !== 0,
        'end',
        rank
      )
    )
  ];
}
