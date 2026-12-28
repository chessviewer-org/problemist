import { uniquePrefix } from '../core/prefix.ts';
import type { BoardCell } from '../core/types.ts';
import { FAIRY_ATTRIBUTES } from './attributes.ts';
import { FAIRY_WALKS, type FairyWalk } from './catalogue.ts';

const walks = new Map(FAIRY_WALKS.map((walk) => [walk.code, walk]));

const ORTHODOX: Record<string, string> = {
  K: 'K',
  Q: 'Q',
  R: 'R',
  B: 'B',
  S: 'N',
  P: 'P'
};

export interface NamedCell {
  color: 'w' | 'b' | 'n';
  walk: string;
  attributes: string[];
  definition: FairyWalk;
}

export function fairyWalk(code: string): FairyWalk | null {
  return walks.get(code.toUpperCase()) ?? null;
}

export function fairyAttribute(value: string): string | null {
  return uniquePrefix(FAIRY_ATTRIBUTES, value);
}

export function namedCell(
  color: NamedCell['color'],
  walk: string,
  attrs: readonly string[] = []
): BoardCell {
  const code = walk.toUpperCase();
  if (!fairyWalk(code)) throw new Error(`Unknown Popeye piece code: ${walk}.`);
  const normalized = [
    ...new Set(
      attrs.map((attribute) => {
        const value = fairyAttribute(attribute);
        if (!value) throw new Error(`Unknown piece attribute: ${attribute}.`);
        return value;
      })
    )
  ].sort();
  const orthodox = ORTHODOX[code];
  if (orthodox && normalized.length === 0)
    return color === 'n'
      ? `n${orthodox}`
      : color === 'w'
        ? orthodox
        : orthodox.toLowerCase();
  return `${color}@${code}${normalized.length > 0 ? `~${normalized.join(',')}` : ''}`;
}

export function parseNamedCell(cell: BoardCell): NamedCell | null {
  if (cell[1] !== '@') return null;
  const match = /^([wbn])@([A-Z0-9]{1,2})(?:~([A-Za-z,]+))?$/.exec(cell);
  if (!match) return null;
  const definition = fairyWalk(match[2]!);
  if (!definition) return null;
  const attrs = match[3]?.split(',') ?? [];
  if (attrs.some((value) => !fairyAttribute(value))) return null;
  return {
    color: match[1] as NamedCell['color'],
    walk: definition.code,
    attributes: attrs,
    definition
  };
}
