import { isFairyFEN } from '../position/notation.ts';
import type { LatexDocumentConfig } from './document-options.ts';
import { fairyRemark } from './fairy-remark.ts';

const REMARK_START = '\\remark{';

export function drawFairyBoards(
  template: string,
  config: LatexDocumentConfig,
  drawPieces: (fen: string) => string
): string {
  const output: string[] = [];
  let index = 0;
  let printed = '';
  for (const line of template.split('\n')) {
    const position = config.positions[index];
    const isBoard = line.startsWith('\\fen[');
    if (isBoard) index++;
    if (!position || !isFairyFEN(position.fen)) {
      output.push(line);
    } else if (line.startsWith(REMARK_START)) {
      printed = line.slice(REMARK_START.length, -1);
    } else if (isBoard) {
      const style = position.captionStyle ?? config.captionStyle;
      const remark = fairyRemark(position, printed, style);
      output.push(drawPieces(position.fen));
      if (remark) output.push(`${REMARK_START}${remark}}`);
      printed = '';
    } else {
      output.push(line);
    }
  }
  return output.join('\n');
}
