import { type LatexCaptionStyle, resolveCaptionStyle } from '../options.ts';
import { type LatexPosition, resolveFen } from '../position.ts';
import { cleanText, fail } from '../text.ts';

export interface PreparedPosition {
  position: LatexPosition;
  fen: string;
  flipped: boolean;
  caption: string;
  author: string;
  source: string;
  award: string;
  stipulation: string;
  remark: string;
  dedication: string;
  version: string;
  after: string;
  condition: string;
  twins: string;
  captionTop: string;
  captionLeft: string;
  captionCenter: string;
  captionRight: string;
  solution: string;
  white: string;
  black: string;
  event: string;
  date: string;
  captionStyle: LatexCaptionStyle;
}

export function preparePosition(
  position: LatexPosition,
  defaultFlipped: boolean,
  defaultStyle: LatexCaptionStyle
): PreparedPosition {
  if (!position || typeof position !== 'object') fail('position is missing');
  return {
    position,
    fen: resolveFen(position.fen),
    flipped: position.flipped ?? defaultFlipped,
    caption: cleanText(position.caption, 'caption'),
    author: cleanText(position.author, 'author'),
    source: cleanText(position.source, 'source'),
    award: cleanText(position.award, 'award'),
    stipulation: cleanText(position.stipulation, 'stipulation'),
    remark: cleanText(position.remark, 'remark'),
    dedication: cleanText(position.dedication, 'dedication'),
    version: cleanText(position.version, 'version'),
    after: cleanText(position.after, 'after'),
    condition: cleanText(position.condition, 'condition'),
    twins: cleanText(position.twins, 'twins'),
    captionTop: cleanText(position.captionTop, 'caption top'),
    captionLeft: cleanText(position.captionLeft, 'caption left'),
    captionCenter: cleanText(position.captionCenter, 'caption centre'),
    captionRight: cleanText(position.captionRight, 'caption right'),
    solution: cleanText(position.solution, 'solution'),
    white: cleanText(position.white, 'white player'),
    black: cleanText(position.black, 'black player'),
    event: cleanText(position.event, 'event'),
    date: cleanText(position.date, 'date'),
    captionStyle: resolveCaptionStyle(position.captionStyle, defaultStyle),
  };
}
