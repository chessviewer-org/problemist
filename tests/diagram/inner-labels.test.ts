import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { generateDiagram } from '../../src/diagram/svg.ts';

const LIGHT = '#eeeeee';
const DARK = '#111111';

function innerLabels(options: object) {
  const svg = generateDiagram({
    fen: '8/8/8/8/8/8/8/8',
    size: 400,
    showCoords: true,
    coordStyle: 'inner',
    lightSquare: LIGHT,
    darkSquare: DARK,
    ...options
  });
  const dark = [...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="50" height="50"/g)].map(([, x, y]) => [Number(x), Number(y)]);
  const labels = [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]* fill="([^"]+)" text-anchor="(\w+)">(.)</g)];
  return labels.map(([, x, y, fill, anchor, text]) => ({
    text,
    at: [Number(x), Number(y), anchor],
    fill,
    onDark: dark.some(([left, top]) => Number(x) > left! && Number(x) < left! + 50 && Number(y) > top! && Number(y) < top! + 50)
  }));
}

describe('inner coordinates', () => {
  for (const [flipped, text] of [[false, 'abcdefgh87654321'], [true, 'hgfedcba12345678']] as const)
    test(`contrast with their own square, ${flipped ? 'black' : 'white'} at the bottom`, () => {
      const labels = innerLabels({ flipped });
      assert.equal(labels.map((label) => label.text).join(''), text);
      assert.deepEqual(labels.map(({ onDark }) => onDark), Array.from({ length: 16 }, (_, index) => index % 2 === (index < 8 ? 0 : 1)));
      for (const { text: name, fill, onDark } of labels) assert.equal(fill, onDark ? LIGHT : DARK, name);
    });

  test('sit in the corners of the bottom row and the left column', () => {
    assert.deepEqual(
      innerLabels({}).map(({ at }) => at),
      [
        ...Array.from({ length: 8 }, (_, col) => [6.5 + col * 50, 397.5, 'start']),
        ...Array.from({ length: 8 }, (_, row) => [47.5, 12.8 + row * 50, 'end'])
      ]
    );
  });

  test('always use the line colour on a hatched board', () => {
    assert.deepEqual([...new Set(innerLabels({ squarePattern: 'hatched' }).map(({ fill }) => fill))], [DARK]);
  });
});
