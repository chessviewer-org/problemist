import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { generateLatexDocument } from '../../src/latex/document.ts';
import { lines, START_FEN } from './support.ts';

describe('document and standalone modes', () => {
  test('document mode honours class, paper, font size and margin', () => {
    const latex = generateLatexDocument({
      positions: [{ fen: START_FEN }],
      mode: 'document',
      documentClass: 'book',
      paper: 'a5',
      fontSize: 12,
      marginMm: 15
    });
    const first = lines(latex);
    assert.equal(first[0], '\\documentclass[12pt,a5paper]{book}');
    assert.ok(first.includes('\\usepackage[margin=15mm]{geometry}'));
    assert.ok(first.includes('\\begin{document}'));
    assert.equal(first.at(-1), '\\end{document}');
  });

  test('document mode adds a title page when a title is given', () => {
    const latex = generateLatexDocument({
      positions: [{ fen: START_FEN }],
      mode: 'document',
      title: 'Endgames & Studies',
      documentAuthor: 'A. Composer'
    });
    assert.match(latex, /\\title\{Endgames \\& Studies\}/);
    assert.match(latex, /\\author\{A\. Composer\}/);
    assert.match(latex, /\\maketitle/);
  });

  test('standalone mode produces a cropped class without geometry', () => {
    const latex = generateLatexDocument({
      positions: [{ fen: START_FEN }],
      mode: 'standalone'
    });
    assert.match(
      latex,
      /^\\documentclass\[border=6pt,varwidth=170mm\]\{standalone\}/
    );
    assert.doesNotMatch(latex, /geometry/);
  });

  test('rejects unknown classes, papers and font sizes', () => {
    const base = { positions: [{ fen: START_FEN }], mode: 'document' as const };
    assert.throws(
      () => generateLatexDocument({ ...base, documentClass: 'memoir' as never }),
      /document class/
    );
    assert.throws(
      () => generateLatexDocument({ ...base, paper: 'a0' as never }),
      /paper size/
    );
    assert.throws(
      () => generateLatexDocument({ ...base, fontSize: 14 as never }),
      /font size/
    );
    assert.throws(
      () => generateLatexDocument({ ...base, marginMm: 500 }),
      /margin/
    );
  });

  test('declares the schwa only when the text uses it', () => {
    const plain = generateLatexDocument({
      positions: [{ fen: START_FEN, author: 'Smith' }],
      mode: 'document'
    });
    const azeri = generateLatexDocument({
      positions: [{ fen: START_FEN, author: 'Əliyev' }],
      mode: 'document'
    });
    assert.doesNotMatch(plain, /DeclareUnicodeCharacter/);
    assert.match(azeri, /DeclareUnicodeCharacter\{0259\}/);
    assert.match(azeri, /DeclareUnicodeCharacter\{018F\}/);
    assert.match(azeri, /\\usepackage\{graphicx\}/);
  });

  test('declares the schwa in snippets, before the package setup ends', () => {
    const snippet = lines(
      generateLatexDocument({
        positions: [{ fen: START_FEN, author: 'Rəşad Əliyev' }],
        mode: 'snippet'
      })
    );
    const declared = snippet.findIndex((line) =>
      line.startsWith('\\DeclareUnicodeCharacter{0259}')
    );
    assert.ok(declared > 0);
    assert.ok(declared < snippet.indexOf('\\fenboard{' + START_FEN + '}'));
  });
});
