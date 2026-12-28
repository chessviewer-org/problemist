import {
  boundedInteger,
  LATEX_DOCUMENT_CLASSES,
  LATEX_FONT_SIZES,
  LATEX_MARGIN_RANGE_MM,
  LATEX_PAPER_SIZES,
  type LatexLayoutOptions,
  type LatexPaperSize,
  pick
} from './document-options.ts';
import { BOARD_BOX, BOARD_WIDTH } from './layout/table.ts';
import {
  LATEX_DIAGRAM_SIZE_PT,
  LATEX_PACKAGE_META,
  type LatexBoardSize,
  type LatexPackage
} from './options.ts';

const PAPER_OPTION: Record<LatexPaperSize, string> = {
  a4: 'a4paper',
  a5: 'a5paper',
  letter: 'letterpaper'
};

const STANDALONE_BORDER_PT = 6;
const STANDALONE_WIDTH_MM = 170;

export const SCHWA_SETUP: readonly string[] = [
  '\\usepackage{graphicx}',
  '\\DeclareUnicodeCharacter{0259}{\\rotatebox[origin=c]{180}{e}}',
  '\\DeclareUnicodeCharacter{018F}{\\scalebox{1.5}[1.45]{\\rotatebox[origin=c]{180}{e}}}'
];

export const FRAME_SETUP: readonly string[] = [
  '\\usepackage{array}',
  `\\newsavebox{${BOARD_BOX}}`,
  `\\newlength{${BOARD_WIDTH}}`
];

export const packageLine = (latexPackage: LatexPackage, size: LatexBoardSize) =>
  latexPackage === 'diagram'
    ? `\\usepackage[${LATEX_DIAGRAM_SIZE_PT[size]}pt]{diagram}`
    : LATEX_PACKAGE_META[latexPackage].usePackage;

export function preambleLines(
  config: LatexLayoutOptions,
  standalone: boolean,
  setup: readonly string[]
): string[] {
  const fontSize = pick(LATEX_FONT_SIZES, config.fontSize, 11, 'font size');
  const paper = pick(LATEX_PAPER_SIZES, config.paper, 'a4', 'paper size');
  const documentClass = pick(
    LATEX_DOCUMENT_CLASSES,
    config.documentClass,
    'article',
    'document class'
  );
  const margin = boundedInteger(
    config.marginMm,
    LATEX_MARGIN_RANGE_MM,
    20,
    'margin'
  );
  return [
    standalone
      ? `\\documentclass[border=${STANDALONE_BORDER_PT}pt,varwidth=${STANDALONE_WIDTH_MM}mm]{standalone}`
      : `\\documentclass[${fontSize}pt,${PAPER_OPTION[paper]}]{${documentClass}}`,
    '\\usepackage[T1]{fontenc}',
    '\\usepackage[utf8]{inputenc}',
    ...(standalone ? [] : [`\\usepackage[margin=${margin}mm]{geometry}`]),
    ...setup,
    '\\setlength{\\parindent}{0pt}'
  ];
}
