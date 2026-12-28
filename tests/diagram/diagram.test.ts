import assert from 'node:assert/strict';
import { test } from 'node:test';

import { boardOutlineWidth } from '../../src/diagram/pattern.ts';
import { getPieceSVG } from '../../src/diagram/pieces.ts';
import { generateDiagram } from '../../src/diagram/svg.ts';
import { FENParseError } from '../../src/fen/parse.ts';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const START_POS = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

test('getPieceSVG: all 12 pieces return SVG', () => {
  for (const p of ['P','N','B','R','Q','K','p','n','b','r','q','k']) {
    const svg = getPieceSVG(p);
    assert.ok(svg?.includes('<svg'), `Missing SVG for '${p}'`);
  }
});

test('getPieceSVG: null for invalid', () => {
  assert.equal(getPieceSVG('X'), null);
  assert.equal(getPieceSVG(''), null);
});

test('generateDiagram: valid SVG', () => {
  const svg = generateDiagram({ fen: START_FEN });
  assert.ok(svg.startsWith('<svg'));
  assert.ok(svg.endsWith('</svg>'));
  assert.ok(svg.includes('viewBox'));
});

test('generateDiagram: piece-placement-only FEN', () => {
  const svg = generateDiagram({ fen: START_POS, size: 300 });
  assert.ok(svg.includes(`width="${300 + boardOutlineWidth(300) * 2}"`));
});

test('generateDiagram: with coordinates', () => {
  const svg = generateDiagram({ fen: START_FEN, showCoords: true });
  assert.ok(svg.includes('<text'));
  assert.ok(svg.includes('>a<'));
  assert.ok(svg.includes('>8<'));
});

test('generateDiagram: flipped changes layout', () => {
  assert.notEqual(generateDiagram({ fen: START_FEN }), generateDiagram({ fen: START_FEN, flipped: true }));
});

test('generateDiagram: custom colors', () => {
  const svg = generateDiagram({ fen: START_FEN, lightSquare: '#ffffff', darkSquare: '#000000' });
  assert.ok(svg.includes('#ffffff'));
  assert.ok(svg.includes('#000000'));
});

test('generateDiagram: with frame', () => {
  const svg = generateDiagram({ fen: START_FEN, showFrame: true });
  assert.ok(svg.includes('#333333'));
});

test('generateDiagram: throws on invalid FEN', () => {
  assert.throws(() => generateDiagram({ fen: 'invalid' }), FENParseError);
});

test('generateDiagram: XSS-safe label', () => {
  const svg = generateDiagram({ fen: START_FEN, label: '<script>alert(1)</script>' });
  assert.ok(!svg.includes('<script>'));
  assert.ok(svg.includes('&lt;script&gt;'));
});

test('generateDiagram: invalid color falls back to default', () => {
  const svg = generateDiagram({ fen: START_FEN, lightSquare: 'not-a-color' });
  assert.ok(svg.includes('#f0d9b5'));
});

test('generateDiagram: coordinate color is configurable', () => {
  const svg = generateDiagram({ fen: START_FEN, showCoords: true, coordColor: '#ffffff' });
  assert.ok(svg.includes('fill="#ffffff"'));
});

test('generateDiagram: coordinate color defaults to black', () => {
  const svg = generateDiagram({ fen: START_FEN, showCoords: true });
  assert.ok(svg.includes('fill="#000000"'));
});

test('generateDiagram: invalid coordinate color falls back to black', () => {
  const svg = generateDiagram({ fen: START_FEN, showCoords: true, coordColor: 'nope' });
  assert.ok(svg.includes('fill="#000000"'));
});

test('generateDiagram: inner coordinate style draws labels without a border', () => {
  const bordered = generateDiagram({ fen: START_FEN, showCoords: true, coordStyle: 'border' });
  const inner = generateDiagram({ fen: START_FEN, showCoords: true, coordStyle: 'inner' });
  assert.ok(inner.includes('>a<'));
  assert.ok(inner.includes('>8<'));
  assert.notEqual(bordered, inner);
  const innerWidthMatch = inner.match(/width="(\d+)"/);
  assert.equal(innerWidthMatch?.[1], String(400 + boardOutlineWidth(400) * 2));
});

test('generateDiagram: inner coordinates default to border style', () => {
  const withoutStyle = generateDiagram({ fen: START_FEN, showCoords: true });
  const withBorderStyle = generateDiagram({ fen: START_FEN, showCoords: true, coordStyle: 'border' });
  assert.equal(withoutStyle, withBorderStyle);
});

test('generateDiagram: coordColor accepts "white"/"black" names', () => {
  const white = generateDiagram({ fen: START_FEN, showCoords: true, coordColor: 'white' });
  assert.ok(white.includes('fill="#ffffff"'));
  const black = generateDiagram({ fen: START_FEN, showCoords: true, coordColor: 'black' });
  assert.ok(black.includes('fill="#000000"'));
});

test('generateDiagram: renders with annotations without throwing', () => {
  const svg = generateDiagram({
    fen: START_FEN,
    annotations: {
      highlights: [{ square: 'e2', style: 'fill' }, { square: 'e4', style: 'ring' }],
      arrows: [{ from: 'e2', to: 'e4' }],
      check: { square: 'e8', type: 'check' },
    },
  });
  assert.match(svg, /<svg/);
  assert.match(svg, /<marker/);
  assert.match(svg, /radialGradient/);
});
