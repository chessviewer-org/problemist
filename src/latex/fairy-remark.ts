import {
  compositionPieces,
  compositionSummary
} from '../popeye/problem/caption.ts';
import type { LatexCaptionStyle } from './options.ts';
import type { LatexPosition } from './position.ts';
import { escapeLatex } from './text.ts';

export function fairyRemark(
  position: LatexPosition,
  printed: string,
  style?: LatexCaptionStyle
): string {
  const summary = compositionSummary(position.fen);
  const added = [
    ...(summary?.credits ?? []),
    ...(position.condition ? [] : (summary?.conditions ?? [])),
    ...(position.twins ? [] : (summary?.twins ?? [])),
    ...(style === 'plain' ? [] : (summary?.remarks ?? [])),
    ...compositionPieces(position.fen).map(
      ({ label, squares }) => `${label}: ${squares.join('; ')}`
    )
  ];
  return [printed, escapeLatex(added.join('; '))].filter(Boolean).join('; ');
}
