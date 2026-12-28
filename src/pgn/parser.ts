import { advance, initialNode, type PgnGame, type PgnNode } from './tree.ts';

export function parsePgnGames(input: string): PgnGame[] {
  if (input.length > 2_000_000)
    throw new Error('PGN input exceeds 2 million characters.');
  const text = input.replace(/^\uFEFF/, '');
  const games: PgnGame[] = [];
  let headers = new Map<string, string>();
  let root: PgnNode | null = null;
  let current: PgnNode | null = null;
  const stack: PgnNode[] = [];
  let count = 0;
  let offset = 0;
  const finish = (result = '*') => {
    if (stack.length > 0) throw new Error('Unclosed PGN variation.');
    if (!root && headers.size > 0) root = initialNode(headers);
    if (root) {
      if (root.children.length === 0 && !headers.has('FEN'))
        throw new Error('No moves or starting FEN found in the PGN.');
      const declared = headers.get('Result');
      if (declared && declared !== result && result !== '*')
        throw new Error('PGN result disagrees with the Result header.');
      games.push({
        headers,
        root,
        result: result === '*' ? declared || '*' : result
      });
    }
    headers = new Map();
    root = null;
    current = null;
  };
  while (offset < text.length) {
    const rest = text.slice(offset);
    const whitespace = /^\s+/.exec(rest);
    if (whitespace) {
      offset += whitespace[0].length;
      continue;
    }
    const char = text[offset];
    if (
      char === ';' ||
      (char === '%' && (offset === 0 || text[offset - 1] === '\n'))
    ) {
      const end = text.indexOf('\n', offset);
      offset = end === -1 ? text.length : end + 1;
      continue;
    }
    if (char === '{') {
      const end = text.indexOf('}', offset + 1);
      if (end === -1 || text.slice(offset + 1, end).includes('{'))
        throw new Error('Malformed PGN comment.');
      root ??= initialNode(headers);
      current ??= root;
      current.comments.push(text.slice(offset + 1, end).trim());
      offset = end + 1;
      continue;
    }
    if (char === '[') {
      if (root?.children.length) finish();
      const header =
        /^\[([A-Za-z][A-Za-z0-9_]*)\s+"((?:[^"\\\r\n]|\\["\\])*)"\s*\]/.exec(
          rest
        );
      if (!header) throw new Error('Malformed PGN header.');
      if (headers.has(header[1]!))
        throw new Error('Duplicate PGN header: ' + header[1]);
      headers.set(header[1]!, header[2]!.replaceAll(/\\(["\\])/g, '$1'));
      root = null;
      current = null;
      offset += header[0].length;
      continue;
    }
    root ??= initialNode(headers);
    current ??= root;
    if (char === '(') {
      if (!current.parent || stack.length >= 32)
        throw new Error('Invalid or excessively nested PGN variation.');
      stack.push(current);
      current = current.parent;
      offset++;
      continue;
    }
    if (char === ')') {
      const resume = stack.pop();
      if (!resume) throw new Error('Unexpected PGN variation closing bracket.');
      if (current === resume.parent) throw new Error('Empty PGN variation.');
      current = resume;
      offset++;
      continue;
    }
    const result = /^(1-0|0-1|1\/2-1\/2|\*)(?=$|\s|[[{}();])/.exec(rest);
    if (result) {
      if (stack.length > 0)
        throw new Error('A game result cannot end inside a variation.');
      finish(result[0]);
      offset += result[0].length;
      continue;
    }
    const number = /^\d+\.(?:\.\.)?/.exec(rest);
    if (number) {
      offset += number[0].length;
      continue;
    }
    const nag = /^\$\d+/.exec(rest);
    if (nag) {
      if (!current.parent) throw new Error('An annotation requires a move.');
      if (Number(nag[0].slice(1)) > 255)
        throw new Error('PGN annotation numbers must be between 0 and 255.');
      current.annotations.push(nag[0]);
      offset += nag[0].length;
      continue;
    }
    const token = /^[^\s{}()[\];$]+/.exec(rest)?.[0];
    if (!token)
      throw new Error('Unexpected PGN character at ' + (offset + 1) + '.');
    if (/^[!?]+$/.test(token)) {
      if (!current.parent) throw new Error('An annotation requires a move.');
      current.annotations.push(token);
    } else {
      if (++count > 10_000) throw new Error('PGN input exceeds 10,000 moves.');
      current = advance(current, token);
    }
    offset += token.length;
  }
  finish();
  if (games.length === 0) throw new Error('No PGN games found.');
  return games;
}
