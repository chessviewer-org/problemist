import { isPopeye } from '../popeye/document/document.ts';
import { parsePopeye } from '../popeye/document/parse.ts';
import {
  compositionPieces,
  compositionSummary
} from '../popeye/problem/caption.ts';
import type { LatexCaptionStyle } from './options.ts';
import type { LatexPosition } from './position.ts';
import { escapeLatex } from './text.ts';

type TextField =
  | 'author'
  | 'caption'
  | 'source'
  | 'award'
  | 'condition'
  | 'twins'
  | 'remark';

const PLAIN_FIELDS: readonly TextField[] = ['condition', 'twins'];
const GAME_FIELDS: readonly TextField[] = ['caption', 'remark'];

function sourceTexts(source: string): [TextField, string[]][] {
  if (!isPopeye(source)) return [];
  const { commands } = parsePopeye(source);
  const summary = compositionSummary(source);
  const values = (name: string) =>
    commands.flatMap(({ keyword, value }) =>
      keyword === name && value ? [value] : []
    );
  return [
    ['author', values('author')],
    ['caption', values('title')],
    ['source', values('origin')],
    ['award', values('award')],
    ['condition', summary?.conditions ?? []],
    ['twins', summary?.twins ?? []],
    ['remark', values('remark')]
  ];
}

function prints(
  position: LatexPosition,
  field: TextField,
  style?: LatexCaptionStyle
): boolean {
  if (style === 'plain' && !PLAIN_FIELDS.includes(field)) return false;
  if (style === 'game' && !GAME_FIELDS.includes(field)) return false;
  return !position[field]?.trim();
}

export function fairyRemark(
  position: LatexPosition,
  printed: string,
  style?: LatexCaptionStyle
): string {
  const added = [
    ...sourceTexts(position.fen).flatMap(([field, texts]) =>
      prints(position, field, style) ? texts : []
    ),
    ...compositionPieces(position.fen).map(
      ({ label, squares }) => `${label}: ${squares.join('; ')}`
    )
  ];
  return [printed, escapeLatex(added.join('; '))].filter(Boolean).join('; ');
}
