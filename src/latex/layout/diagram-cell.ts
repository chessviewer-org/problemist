import { type DiagramFields, diagramLines } from '../packages/diagram.ts';
import { joined } from './captions.ts';
import type { PreparedPosition } from './prepared.ts';

const NO_DIAGRAM_FIELDS: DiagramFields = {
  author: '',
  source: '',
  award: '',
  stipulation: '',
  remark: '',
  dedication: '',
  version: '',
  after: '',
  condition: '',
  twins: '',
};

function diagramFields(item: PreparedPosition): DiagramFields {
  switch (item.captionStyle) {
    case 'game':
      return {
        ...NO_DIAGRAM_FIELDS,
        source: joined(
          [joined([item.white, item.black], ' -- '), item.event, item.date],
          ', '
        ),
        remark: joined([item.caption, item.remark], ' --- '),
      };
    case 'plain':
      return {
        ...NO_DIAGRAM_FIELDS,
        stipulation: item.stipulation,
        condition: item.condition,
        twins: item.twins,
      };
    default:
      return {
        author: item.author,
        source: item.source,
        award: item.award,
        stipulation: item.stipulation,
        remark: joined([item.caption, item.remark], ' --- '),
        dedication: item.dedication,
        version: item.version,
        after: item.after,
        condition: item.condition,
        twins: item.twins,
      };
  }
}

export function diagramCellLines(item: PreparedPosition): string[] {
  const fields = diagramFields(item);
  let lines = diagramLines(item.fen, {
    ...fields,
    stipulation: item.captionLeft || fields.stipulation,
  });
  if (item.captionRight) {
    lines = [
      '\\begingroup',
      `\\expandafter\\def\\csname do@put@count\\endcsname{\\ \\ ${item.captionRight}}`,
      ...lines,
      '\\endgroup',
    ];
  }
  if (item.captionTop) {
    lines = [
      `\\vbox{{\\small ${item.captionTop}\\par}\\smallskip`,
      ...lines,
      '}',
    ];
  }
  if (item.captionCenter) lines.push(`\\par{\\small ${item.captionCenter}}`);
  return lines;
}
