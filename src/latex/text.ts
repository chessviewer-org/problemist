const MAX_TEXT_LENGTH = 2000;
const CONTROL_CHARACTERS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;

const LATEX_ESCAPES: Record<string, string> = {
  '\\': '\\textbackslash{}',
  '&': '\\&',
  '%': '\\%',
  $: '\\$',
  '#': '\\#',
  _: '\\_',
  '{': '\\{',
  '}': '\\}',
  '~': '\\textasciitilde{}',
  '^': '\\textasciicircum{}',
};

export function fail(reason: string): never {
  throw new Error(`LaTeX export failed: ${reason}`);
}

export function escapeLatex(text: string): string {
  return text
    .replace(CONTROL_CHARACTERS, '')
    .replace(/[\\&%$#_{}~^]/g, (char) => LATEX_ESCAPES[char] ?? char)
    .replace(/\r?\n/g, '\\\\ ');
}

export function cleanText(value: unknown, field: string): string {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') fail(`${field} must be text`);
  const trimmed = value.trim();
  if (trimmed.length > MAX_TEXT_LENGTH) {
    fail(`${field} exceeds ${MAX_TEXT_LENGTH} characters`);
  }
  return escapeLatex(trimmed);
}
