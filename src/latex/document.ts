import {
  boundedInteger,
  LATEX_COLUMN_RANGE,
  LATEX_MAX_POSITIONS,
  type LatexDocumentConfig,
  pick
} from './document-options.ts';
import { documentBody, needsFrame } from './layout/body.ts';
import { numberLabel } from './layout/captions.ts';
import { type PreparedPosition, preparePosition } from './layout/prepared.ts';
import { colorDefinition, positionColors } from './marks.ts';
import {
  LATEX_OUTPUT_MODES,
  LATEX_PACKAGE_META,
  resolveBoardSize,
  resolveCaptionStyle,
  resolvePackage
} from './options.ts';
import {
  FRAME_SETUP,
  packageLine,
  preambleLines,
  SCHWA_SETUP
} from './preamble.ts';
import { cleanText, fail } from './text.ts';

const SCHWA = /[əƏ]/;

const usesSchwa = (values: readonly unknown[]) =>
  values.some((value) => typeof value === 'string' && SCHWA.test(value));

function solutionLines(items: readonly PreparedPosition[]): string[] {
  const solved = items.flatMap((item, index) =>
    item.solution
      ? `\\noindent${numberLabel(index)}\\quad ${item.solution}\\par\\medskip`
      : []
  );
  return solved.length > 0 ? ['\\section*{Solutions}', ...solved] : [];
}

function checkPositions(config: LatexDocumentConfig): void {
  if (!config) fail('config is null or undefined');
  if (!Array.isArray(config.positions) || !config.positions.length)
    fail('at least one position is required');
  if (config.positions.length > LATEX_MAX_POSITIONS)
    fail(`too many positions (maximum ${LATEX_MAX_POSITIONS})`);
}

export function generateLatexDocument(config: LatexDocumentConfig): string {
  checkPositions(config);
  const latexPackage = resolvePackage(config.latexPackage);
  const size = resolveBoardSize(config.boardSize);
  const mode = pick(LATEX_OUTPUT_MODES, config.mode, 'snippet', 'output mode');
  const columns = boundedInteger(
    config.columns,
    LATEX_COLUMN_RANGE,
    1,
    'columns'
  );
  const style = resolveCaptionStyle(config.captionStyle, 'classic');
  const items = config.positions.map((position) =>
    preparePosition(position, config.flipped ?? false, style)
  );
  const numbering = config.numbering ?? items.length > 1;
  const boards = documentBody(items, {
    latexPackage,
    mode,
    columns,
    numbering,
    pieceCount: config.pieceCount ?? false,
    board: {
      showCoords: config.showCoords !== false,
      showMover: config.showMover !== false,
      size
    }
  });
  const colors = LATEX_PACKAGE_META[latexPackage].supportsMarks
    ? [...new Set(config.positions.flatMap(positionColors))]
    : [];
  const title = cleanText(config.title, 'title');
  const author = cleanText(config.documentAuthor, 'author');

  const body =
    config.solutions === true ? [...boards, ...solutionLines(items)] : boards;
  const schwa = usesSchwa([title, author, ...items.flatMap(Object.values)])
    ? SCHWA_SETUP
    : [];
  const packages = packageLine(latexPackage, size);
  const setup = [
    ...colors.map(colorDefinition),
    ...(latexPackage === 'diagram' ? ['\\nocomputer'] : []),
    ...(latexPackage === 'diagram' && !numbering ? ['\\nodiagnumbering'] : []),
    ...(needsFrame(items, latexPackage) ? FRAME_SETUP : [])
  ];
  if (mode === 'snippet')
    return [packages, ...schwa, ...setup, ...body].join('\n');

  const titled = mode === 'document' && title !== '';
  return [
    ...preambleLines(config, mode === 'standalone', [
      ...schwa,
      packages,
      ...setup
    ]),
    ...(titled
      ? [`\\title{${title}}`, `\\author{${author}}`, '\\date{}']
      : []),
    '\\begin{document}',
    ...(titled ? ['\\maketitle'] : []),
    ...body,
    '\\end{document}'
  ].join('\n');
}
