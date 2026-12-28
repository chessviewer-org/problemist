import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { namedCell, parseNamedCell } from '../../src/fairy/cells.ts';
import { fairyDiscSVG, fairyLetterSVG } from '../../src/fairy/glyphs.ts';

describe('fairy cell codes', () => {
  test('orthodox walks without attributes use plain board letters', () => {
    assert.deepEqual(
      [
        namedCell('w', 's'),
        namedCell('b', 'S'),
        namedCell('n', 'Q'),
        namedCell('w', 'G')
      ],
      ['N', 'n', 'nQ', 'w@G']
    );
    assert.equal(namedCell('b', 'g', ['royal', 'Royal']), 'b@G~Royal');
    assert.throws(
      () => namedCell('w', 'ZZ'),
      /^Error: Unknown Popeye piece code: ZZ\.$/
    );
    assert.throws(
      () => namedCell('w', 'G', ['Shiny']),
      /^Error: Unknown piece attribute: Shiny\.$/
    );
  });

  test('only well-formed named cells are parsed', () => {
    for (const cell of ['K', 'w@ZZ', 'w@G~Shiny', 'w@g', 'x@G'])
      assert.equal(parseNamedCell(cell), null, cell);
    assert.equal(parseNamedCell('n@G')?.definition.name, 'Grasshopper');
  });

  test('letter and disc glyphs size one and two characters and refuse others', () => {
    const neutral = fairyLetterSVG('n', 'AB');
    assert.match(neutral, /<defs><linearGradient id="neutral-letter-fill"/);
    assert.match(neutral, /font-size="17"/);
    assert.doesNotMatch(fairyLetterSVG('w', 'A'), /<defs>/);
    assert.match(fairyLetterSVG('b', 'A'), /font-size="20"/);
    assert.match(fairyDiscSVG('b', 'X'), /fill="black"/);
    assert.match(fairyDiscSVG('w', 'X'), /fill="white"/);
    assert.match(fairyDiscSVG('n', 'X'), /url\(#neutral-disc\)/);
    assert.throws(
      () => fairyLetterSVG('w', 'abc'),
      /^Error: Invalid fairy symbol\.$/
    );
  });
});
