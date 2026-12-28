import { type CaptionOptions, captionParts, classicLines } from './captions.ts';
import type { PreparedPosition } from './prepared.ts';

export const BOARD_BOX = '\\cvboard';
export const BOARD_WIDTH = '\\cvboardwidth';
const COLUMN_GAP_RATIO = 0.02;

interface FramedCell {
  above: string;
  board: string[];
  below: string;
}

function captionRow(left: string, center: string, right: string): string {
  if (!left && !right) return center;
  if (!center) return `\\makebox[${BOARD_WIDTH}]{${left}\\hfill ${right}}`;
  return `\\makebox[${BOARD_WIDTH}]{\\rlap{${left}}\\hfill ${center}\\hfill\\llap{${right}}}`;
}

function customTop(item: PreparedPosition): string {
  return item.captionTop ? `{\\small ${item.captionTop}}` : '';
}

export function framedCell(
  item: PreparedPosition,
  index: number,
  board: string[],
  options: CaptionOptions
): FramedCell {
  if (item.captionStyle === 'classic') {
    return {
      above: customTop(item),
      board,
      below: [
        captionRow(item.captionLeft, item.captionCenter, item.captionRight),
        ...classicLines(item, index, options.numbering, options.pieceCount),
      ]
        .filter(Boolean)
        .join('\\par '),
    };
  }
  const parts = captionParts(item, index, options);
  return {
    above: [...parts.above, customTop(item)].filter(Boolean).join('\\par '),
    board,
    below: [
      captionRow(
        item.captionLeft || parts.left,
        item.captionCenter || parts.center,
        item.captionRight || parts.right
      ),
      ...parts.terms,
    ]
      .filter(Boolean)
      .join('\\par '),
  };
}

export function framedLayout(cells: FramedCell[], columns: number): string[] {
  const [first] = cells;
  if (!first) return [];
  const width = columns === 1 ? '\\linewidth' : columnWidth(columns);
  const spec = `@{\\extracolsep{\\fill}}*{${columns}}{>{\\centering\\arraybackslash}b{${width}}@{}}`;
  const lines = [
    `\\begin{lrbox}{${BOARD_BOX}}`,
    ...first.board,
    '\\end{lrbox}',
    `\\setlength{${BOARD_WIDTH}}{\\wd${BOARD_BOX}}`,
  ];

  for (let start = 0; start < cells.length; start += columns) {
    const row = cells.slice(start, start + columns);
    const padding = Array<string>(columns - row.length).fill('');
    const above = [...row.map((cell) => cell.above), ...padding];
    const below = [...row.map((cell) => cell.below), ...padding];

    lines.push('\\noindent', `\\begin{tabular*}{\\linewidth}{${spec}}`);
    if (above.some(Boolean)) lines.push(`${above.join(' & ')} \\\\[2pt]`);
    for (let column = 0; column < columns; column++) {
      lines.push(...(row[column]?.board ?? []));
      lines.push(column < columns - 1 ? '&' : '\\\\[2pt]');
    }
    if (below.some(Boolean)) lines.push(`${below.join(' & ')} \\\\`);
    lines.push('\\end{tabular*}', '\\par\\bigskip');
  }
  return lines;
}

function columnWidth(columns: number): string {
  const width = (1 - COLUMN_GAP_RATIO * (columns - 1)) / columns;
  return `${width.toFixed(3)}\\linewidth`;
}

export function layoutCells(cells: string[][], columns: number): string[] {
  if (columns === 1) {
    return cells.flatMap((cell) => [
      '\\begin{center}',
      ...cell,
      '\\end{center}',
    ]);
  }

  const width = columnWidth(columns);
  const lines: string[] = [];
  cells.forEach((cell, index) => {
    const column = index % columns;
    const last = column === columns - 1 || index === cells.length - 1;
    if (column === 0) lines.push('\\noindent');
    lines.push(`\\begin{minipage}[t]{${width}}\\centering`, ...cell);
    lines.push(last ? '\\end{minipage}' : '\\end{minipage}\\hfill');
    if (last) lines.push('\\par\\bigskip');
  });
  return lines;
}
