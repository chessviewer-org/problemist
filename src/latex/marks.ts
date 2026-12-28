import { isValidArrow, isValidHighlight } from '../diagram/annotations.ts';
import type { LatexPosition } from './position.ts';
import { fail } from './text.ts';

const DEFAULT_HIGHLIGHT_COLOR = '#ffeb3b';
const DEFAULT_ARROW_COLOR = '#15781b';
const FILL_TINT_PERCENT = 55;

function hexDigits(color: string): string {
  return color.slice(1).toUpperCase();
}

export function colorName(color: string): string {
  return `cv${hexDigits(color)}`;
}

export function colorDefinition(color: string): string {
  return `\\definecolor{${colorName(color)}}{HTML}{${hexDigits(color)}}`;
}

interface MarkGroup {
  style: string;
  color: string;
  tint: boolean;
  key: 'backfields' | 'markfields' | 'markmoves';
  items: string[];
}

function collectMarkGroups(position: LatexPosition): MarkGroup[] {
  const groups = new Map<string, MarkGroup>();

  const add = (
    key: MarkGroup['key'],
    style: string,
    color: string,
    tint: boolean,
    item: string
  ) => {
    const id = `${key}|${style}|${color}`;
    const group = groups.get(id) ?? { style, color, tint, key, items: [] };
    group.items.push(item);
    groups.set(id, group);
  };

  for (const highlight of position.highlights ?? []) {
    if (!isValidHighlight(highlight)) {
      fail(`invalid highlight "${String(highlight.square)}"`);
    }
    const ring = highlight.style === 'ring';
    add(
      ring ? 'markfields' : 'backfields',
      ring ? 'circle' : 'color',
      highlight.color ?? DEFAULT_HIGHLIGHT_COLOR,
      !ring,
      highlight.square
    );
  }

  for (const arrow of position.arrows ?? []) {
    if (!isValidArrow(arrow)) {
      fail(`invalid arrow "${String(arrow.from)}-${String(arrow.to)}"`);
    }
    add(
      'markmoves',
      'straightmove',
      arrow.color ?? DEFAULT_ARROW_COLOR,
      false,
      `${arrow.from}-${arrow.to}`
    );
  }

  return [...groups.values()];
}

export function positionColors(position: LatexPosition): string[] {
  return collectMarkGroups(position).map((group) => group.color);
}

export function markKeys(position: LatexPosition): string[] {
  return collectMarkGroups(position).flatMap((group) => {
    const shade = group.tint
      ? `${colorName(group.color)}!${FILL_TINT_PERCENT}`
      : colorName(group.color);
    return [
      `pgfstyle=${group.style}`,
      `color=${shade}`,
      `${group.key}={${group.items.join(',')}}`,
    ];
  });
}
