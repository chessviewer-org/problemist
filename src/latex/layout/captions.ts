import { pieceCounts } from '../position.ts';
import type { PreparedPosition } from './prepared.ts';

export interface CaptionOptions {
  numbering: boolean;
  pieceCount: boolean;
}

export function numberLabel(index: number): string {
  return `\\textbf{No.~${index + 1}}`;
}

export function classicLines(
  item: PreparedPosition,
  index: number,
  numbering: boolean,
  pieceCount: boolean
): string[] {
  const credits = joined([item.author, item.source, item.award], ' --- ');
  const footer = hasCustomFooter(item)
    ? ''
    : joined(
        [
          item.stipulation ? `\\textbf{${item.stipulation}}` : '',
          pieceCount ? countLabel(item.fen) : '',
        ],
        '\\quad '
      );

  return [
    headline(item, index, numbering),
    credits ? `{\\small ${credits}}` : '',
    ...lineage(item),
    item.dedication ? `{\\small\\itshape ${item.dedication}}` : '',
    item.remark ? `{\\small\\itshape ${item.remark}}` : '',
    footer,
    ...problemTerms(item),
  ].filter(Boolean);
}

function hasCustomFooter(item: PreparedPosition): boolean {
  return Boolean(item.captionLeft || item.captionCenter || item.captionRight);
}

export function hasCustomCaption(item: PreparedPosition): boolean {
  return Boolean(item.captionTop) || hasCustomFooter(item);
}

function lineage(item: PreparedPosition): string[] {
  return [item.after, item.version].map((text) =>
    text ? `{\\small\\itshape ${text}}` : ''
  );
}

function problemTerms(item: PreparedPosition): string[] {
  return [item.condition, item.twins].map((text) =>
    text ? `{\\small ${text}}` : ''
  );
}

export function joined(parts: string[], separator: string): string {
  return parts.filter(Boolean).join(separator);
}

function countLabel(fen: string): string {
  const { white, black } = pieceCounts(fen);
  return `(${white}+${black})`;
}

function sideToMove(fen: string): string {
  return fen.split(' ')[1] === 'b' ? 'Black to move' : 'White to move';
}

function headline(item: PreparedPosition, index: number, numbering: boolean) {
  return joined(
    [numbering ? numberLabel(index) : '', item.caption],
    '\\quad '
  );
}

interface CaptionParts {
  above: string[];
  left: string;
  right: string;
  center: string;
  terms: string[];
}

export function captionParts(
  item: PreparedPosition,
  index: number,
  options: CaptionOptions
): CaptionParts {
  const number = options.numbering ? numberLabel(index) : '';
  const count = options.pieceCount ? countLabel(item.fen) : '';
  const stipulation = item.stipulation ? `\\textbf{${item.stipulation}}` : '';
  const credits = [
    item.author ? `\\textbf{${item.author}}` : '',
    ...lineage(item),
    item.source ? `{\\small\\itshape ${item.source}}` : '',
    item.award ? `{\\small ${item.award}}` : '',
    item.dedication ? `{\\small\\itshape ${item.dedication}}` : '',
    item.remark ? `{\\small\\itshape ${item.remark}}` : '',
  ];
  const terms = problemTerms(item);
  const blank = { above: [], left: '', right: '', center: '', terms: [] };

  switch (item.captionStyle) {
    case 'problem':
      return {
        ...blank,
        above: [headline(item, index, options.numbering), ...credits],
        left: stipulation,
        right: count,
        terms,
      };
    case 'study':
      return {
        ...blank,
        above: [headline(item, index, options.numbering), ...credits],
        center: joined([stipulation, count], '\\quad '),
        terms,
      };
    case 'game':
      return {
        ...blank,
        above: [
          number,
          item.white || item.black
            ? `\\textbf{${joined([item.white, item.black], ' -- ')}}`
            : '',
          joined([item.event, item.date], ', ')
            ? `{\\small\\itshape ${joined([item.event, item.date], ', ')}}`
            : '',
          item.remark ? `{\\small\\itshape ${item.remark}}` : '',
        ],
        left: item.caption ? `{\\small ${item.caption}}` : '',
        right: `{\\small ${sideToMove(item.fen)}}`,
      };
    default:
      return {
        ...blank,
        above: [number],
        center: joined([stipulation, count], '\\quad '),
        terms,
      };
  }
}

export function captionLines(
  item: PreparedPosition,
  index: number,
  numbering: boolean,
  pieceCount: boolean
): string[] {
  const lines = classicLines(item, index, numbering, pieceCount);
  if (!lines.length) return lines;
  return [
    '\\par\\smallskip',
    ...lines.map((line, i) => (i < lines.length - 1 ? `${line}\\\\` : line)),
  ];
}
