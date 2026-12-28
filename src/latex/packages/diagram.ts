import { fenPlacementField } from '../../fen/record.ts';
import { pieceCounts } from '../position.ts';

function diagramAuthors(text: string): string {
  return text
    .split(';')
    .map((name) => name.trim())
    .filter(Boolean)
    .map((name) => {
      if (name.includes(',')) return name;
      const parts = name.split(/\s+/);
      const surname = parts.pop() ?? name;
      return parts.length ? `${surname}, ${parts.join(' ')}` : `${surname}, `;
    })
    .join('; ');
}

export interface DiagramFields {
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
}

export function diagramLines(fen: string, fields: DiagramFields): string[] {
  const { white, black } = pieceCounts(fen);
  const lines = ['\\begin{diagram}'];
  if (fields.author) lines.push(`\\author{${diagramAuthors(fields.author)}}`);
  if (fields.source) lines.push(`\\source{${fields.source}}`);
  if (fields.award) lines.push(`\\award{${fields.award}}`);
  if (fields.dedication) lines.push(`\\dedication{${fields.dedication}}`);
  if (fields.version) lines.push(`\\version{${fields.version}}`);
  if (fields.after) lines.push(`\\after{${fields.after}}`);
  if (fields.condition) lines.push(`\\condition{${fields.condition}}`);
  if (fields.twins) lines.push(`\\twins{${fields.twins}}`);
  if (fields.remark) lines.push(`\\remark{${fields.remark}}`);
  if (fields.stipulation) lines.push(`\\stipulation{${fields.stipulation}}`);
  lines.push(
    `\\fen[${white}+${black}]{${fenPlacementField(fen)}}`,
    '\\end{diagram}'
  );
  return lines;
}
