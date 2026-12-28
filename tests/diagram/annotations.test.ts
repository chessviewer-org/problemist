import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  isValidArrow,
  isValidHighlight,
  renderArrowsSVG,
  renderCheckIndicatorSVG,
  renderHighlightsSVG,
  sanitizeAnnotations
} from '../../src/diagram/annotations.ts';

test('isValidHighlight: accepts valid, rejects bad square/color/style', () => {
  assert.equal(isValidHighlight({ square: 'e4' }), true);
  assert.equal(isValidHighlight({ square: 'e4', color: '#ff0000', style: 'ring' }), true);
  assert.equal(isValidHighlight({ square: 'z9' }), false);
  assert.equal(isValidHighlight({ square: 'e4', color: 'red' }), false);
  assert.equal(isValidHighlight({ square: 'e4', style: 'glow' as never }), false);
});

test('isValidArrow: accepts valid, rejects bad squares/degenerate/color', () => {
  assert.equal(isValidArrow({ from: 'e2', to: 'e4' }), true);
  assert.equal(isValidArrow({ from: 'e2', to: 'e2' }), false);
  assert.equal(isValidArrow({ from: 'e2', to: 'z9' }), false);
  assert.equal(isValidArrow({ from: 'e2', to: 'e4', color: 'not-a-color' }), false);
});

test('sanitizeAnnotations: drops invalid entries, keeps valid ones', () => {
  const result = sanitizeAnnotations({
    highlights: [{ square: 'e4' }, { square: 'bad' }],
    arrows: [{ from: 'e2', to: 'e4' }, { from: 'a1', to: 'a1' }],
    check: { square: 'e1' },
  });
  assert.equal(result.highlights?.length, 1);
  assert.equal(result.arrows?.length, 1);
  assert.equal(result.check?.square, 'e1');
});

test('sanitizeAnnotations: omits empty keys entirely', () => {
  const result = sanitizeAnnotations({ highlights: [{ square: 'bad' }] });
  assert.equal(result.highlights, undefined);
  assert.deepEqual(result, {});
});

test('renderHighlightsSVG: fill and ring styles produce markup', () => {
  const toPixel = () => ({ x: 0, y: 0 });
  const fillSvg = renderHighlightsSVG([{ square: 'e4', style: 'fill' }], toPixel, 50);
  assert.match(fillSvg, /<rect/);
  assert.match(fillSvg, /fill-opacity="0.55"/);
  const ringSvg = renderHighlightsSVG([{ square: 'e4', style: 'ring' }], toPixel, 50);
  assert.match(ringSvg, /stroke=/);
  assert.equal(renderHighlightsSVG([{ square: 'bad' }], toPixel, 50), '');
});

test('renderArrowsSVG: produces a line and marker per valid arrow', () => {
  const toPixel = (sq: string) => (sq === 'e2' ? { x: 0, y: 50 } : { x: 0, y: 0 });
  const svg = renderArrowsSVG([{ from: 'e2', to: 'e4' }], toPixel, 50);
  assert.match(svg, /<line/);
  assert.match(svg, /<marker/);
  assert.equal(renderArrowsSVG([{ from: 'e2', to: 'e2' }], toPixel, 50), '');
});

test('renderCheckIndicatorSVG: produces a radial gradient and circle', () => {
  const toPixel = () => ({ x: 0, y: 0 });
  const svg = renderCheckIndicatorSVG({ square: 'e1', type: 'check' }, toPixel, 50);
  assert.match(svg, /radialGradient/);
  assert.match(svg, /<circle/);
  assert.equal(renderCheckIndicatorSVG({ square: 'bad' }, toPixel, 50), '');
});
