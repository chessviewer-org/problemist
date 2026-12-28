import {
  type BoardLineOptions,
  LATEX_DIAGRAM_SIZE_PT,
  LATEX_PACKAGE_META,
  type LatexBoardSize,
  type LatexCaptionStyle,
  type LatexOutputMode,
  type LatexPackage,
  type LatexPosition,
  chessboardLines,
  cleanText,
  colorDefinition,
  fail,
  positionColors,
  resolveBoardSize,
  resolveCaptionStyle,
  resolvePackage,
  skakLines,
} from './core.ts';
import {
  type CaptionOptions,
  captionLines,
  hasCustomCaption,
  numberLabel,
} from './captions.ts';
import { diagramCellLines } from './diagram-cell.ts';
import {
  BOARD_BOX,
  BOARD_WIDTH,
  framedCell,
  framedLayout,
  layoutCells,
} from './layout.ts';
import { type PreparedPosition, preparePosition } from './prepared.ts';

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

const PAPER_OPTION: Record<LatexPaperSize, string> = {
  a4: 'a4paper',
  a5: 'a5paper',
  letter: 'letterpaper',
};

const STANDALONE_BORDER_PT = 6;
const STANDALONE_WIDTH_MM = 170;
const SCHWA_LOWER = 'ə';
const SCHWA_UPPER = 'Ə';

function pick<T extends readonly unknown[]>(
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

function boundedInteger(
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

function cellLines(
  latexPackage: LatexPackage,
  item: PreparedPosition,
  index: number,
  options: BoardLineOptions & CaptionOptions
): string[] {
  const boardOptions: BoardLineOptions = { ...options, flipped: item.flipped };

  if (latexPackage === 'diagram') {
    return diagramCellLines(item);
  }

  const board =
    latexPackage === 'skak'
      ? skakLines(item.fen, boardOptions)
      : chessboardLines(item.fen, item.position, boardOptions);

  return [
    ...board,
    ...captionLines(item, index, options.numbering, options.pieceCount),
  ];
}

function solutionLines(items: PreparedPosition[], enabled: boolean): string[] {
  const solved = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.solution);
  if (!enabled || !solved.length) return [];
  return [
    '\\section*{Solutions}',
    ...solved.map(
      ({ item, index }) =>
        `\\noindent${numberLabel(index)}\\quad ${item.solution}\\par\\medskip`
    ),
  ];
}

function packageLine(latexPackage: LatexPackage, size: LatexBoardSize): string {
  if (latexPackage !== 'diagram') {
    return LATEX_PACKAGE_META[latexPackage].usePackage;
  }
  return `\\usepackage[${LATEX_DIAGRAM_SIZE_PT[size]}pt]{diagram}`;
}

function schwaLines(texts: string[]): string[] {
  if (!texts.some((text) => text.includes(SCHWA_LOWER) || text.includes(SCHWA_UPPER))) {
    return [];
  }
  return [
    '\\usepackage{graphicx}',
    '\\DeclareUnicodeCharacter{0259}{\\rotatebox[origin=c]{180}{e}}',
    '\\DeclareUnicodeCharacter{018F}{\\scalebox{1.5}[1.45]{\\rotatebox[origin=c]{180}{e}}}',
  ];
}

export function generateLatexDocument(config: LatexDocumentConfig): string {
  if (!config) fail('config is null or undefined');
  if (!Array.isArray(config.positions) || !config.positions.length) {
    fail('at least one position is required');
  }
  if (config.positions.length > LATEX_MAX_POSITIONS) {
    fail(`too many positions (maximum ${LATEX_MAX_POSITIONS})`);
  }

  const latexPackage = resolvePackage(config.latexPackage);
  const size = resolveBoardSize(config.boardSize);
  const mode = pick(
    ['snippet', 'document', 'standalone'] as const,
    config.mode,
    'snippet',
    'output mode'
  );
  const columns = boundedInteger(
    config.columns,
    LATEX_COLUMN_RANGE,
    1,
    'columns'
  );
  const defaultStyle = resolveCaptionStyle(config.captionStyle, 'classic');
  const items = config.positions.map((position) =>
    preparePosition(position, config.flipped ?? false, defaultStyle)
  );
  const numbering = config.numbering ?? items.length > 1;
  const pieceCount = config.pieceCount ?? false;

  const boardOptions = {
    showCoords: config.showCoords !== false,
    showMover: config.showMover !== false,
    size,
  };
  const framed =
    latexPackage !== 'diagram' &&
    items.some(
      (item) => item.captionStyle !== 'classic' || hasCustomCaption(item)
    );

  let body: string[];
  if (framed) {
    body = framedLayout(
      items.map((item, index) =>
        framedCell(
          item,
          index,
          latexPackage === 'skak'
            ? skakLines(item.fen, { ...boardOptions, flipped: item.flipped })
            : chessboardLines(item.fen, item.position, {
                ...boardOptions,
                flipped: item.flipped,
              }),
          { numbering, pieceCount }
        )
      ),
      columns
    );
  } else {
    const cells = items.map((item, index) =>
      cellLines(latexPackage, item, index, {
        ...boardOptions,
        flipped: item.flipped,
        numbering,
        pieceCount,
      })
    );
    const bare = items.length === 1 && columns === 1 && mode === 'snippet';
    body = bare ? cells[0]! : layoutCells(cells, columns);
  }

  const colors = LATEX_PACKAGE_META[latexPackage].supportsMarks
    ? [
        ...new Set(
          config.positions.flatMap((position) => positionColors(position))
        ),
      ].map(colorDefinition)
    : [];
  const diagramSetup =
    latexPackage === 'diagram'
      ? ['\\nocomputer', ...(numbering ? [] : ['\\nodiagnumbering'])]
      : [];
  const title = cleanText(config.title, 'title');
  const documentAuthor = cleanText(config.documentAuthor, 'author');
  const texts = [
    title,
    documentAuthor,
    ...items.flatMap((item) => [
      item.caption,
      item.author,
      item.source,
      item.award,
      item.stipulation,
      item.remark,
      item.dedication,
      item.version,
      item.after,
      item.condition,
      item.twins,
      item.captionTop,
      item.captionLeft,
      item.captionCenter,
      item.captionRight,
      item.solution,
      item.white,
      item.black,
      item.event,
      item.date,
    ]),
  ];
  const setup = [
    packageLine(latexPackage, size),
    ...colors,
    ...diagramSetup,
    ...(framed
      ? [
          '\\usepackage{array}',
          `\\newsavebox{${BOARD_BOX}}`,
          `\\newlength{${BOARD_WIDTH}}`,
        ]
      : []),
  ];

  if (mode === 'snippet') {
    setup.splice(1, 0, ...schwaLines(texts));
    return [...setup, ...body, ...solutionLines(items, config.solutions === true)].join('\n');
  }

  const fontSize = pick(LATEX_FONT_SIZES, config.fontSize, 11, 'font size');
  const paper = pick(LATEX_PAPER_SIZES, config.paper, 'a4', 'paper size');
  const documentClass = pick(
    LATEX_DOCUMENT_CLASSES,
    config.documentClass,
    'article',
    'document class'
  );
  const marginMm = boundedInteger(
    config.marginMm,
    LATEX_MARGIN_RANGE_MM,
    20,
    'margin'
  );
  const classLine =
    mode === 'standalone'
      ? `\\documentclass[border=${STANDALONE_BORDER_PT}pt,varwidth=${STANDALONE_WIDTH_MM}mm]{standalone}`
      : `\\documentclass[${fontSize}pt,${PAPER_OPTION[paper]}]{${documentClass}}`;

  const preamble = [
    classLine,
    '\\usepackage[T1]{fontenc}',
    '\\usepackage[utf8]{inputenc}',
    ...(mode === 'document' ? [`\\usepackage[margin=${marginMm}mm]{geometry}`] : []),
    ...schwaLines(texts),
    ...setup,
    '\\setlength{\\parindent}{0pt}',
  ];

  const titled = mode === 'document' && title !== '';
  if (titled) {
    preamble.push(
      `\\title{${title}}`,
      `\\author{${documentAuthor}}`,
      '\\date{}'
    );
  }

  return [
    ...preamble,
    '\\begin{document}',
    ...(titled ? ['\\maketitle'] : []),
    ...body,
    ...solutionLines(items, config.solutions === true),
    '\\end{document}',
  ].join('\n');
}
