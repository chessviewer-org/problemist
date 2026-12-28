import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  getCoordinateParams,
  getSquareBounds,
  indicesToSquare,
  isLightSquare,
  squareToIndices
} from '../../src/core/coordinates.ts';

test('getCoordinateParams: minimum font size', () => {
  const p = getCoordinateParams(400);
  assert.ok(p.fontSize >= 10);
  assert.ok(p.borderSize >= 18);
});

test('getSquareBounds: correct position', () => {
  const b = getSquareBounds(0, 0, 50);
  assert.equal(b.x, 0);
  assert.equal(b.y, 0);
  assert.equal(b.width, 50);
  assert.equal(b.height, 50);
  assert.equal(b.centerX, 25);
  assert.equal(b.centerY, 25);
});

test('getSquareBounds: with offset', () => {
  const b = getSquareBounds(1, 2, 50, 10, 20);
  assert.equal(b.x, 10 + 2 * 50);
  assert.equal(b.y, 20 + 1 * 50);
});

test('isLightSquare: a1 is dark (row7,col0)', () => {
  assert.equal(isLightSquare(7, 0), false);
  assert.equal(isLightSquare(0, 0), true);
});

test('squareToIndices: e4', () => {
  const r = squareToIndices('e4');
  assert.deepEqual(r, [4, 4]);
});

test('squareToIndices: a8', () => {
  assert.deepEqual(squareToIndices('a8'), [0, 0]);
});

test('squareToIndices: h1', () => {
  assert.deepEqual(squareToIndices('h1'), [7, 7]);
});

test('squareToIndices: invalid returns null', () => {
  assert.equal(squareToIndices('z9'), null);
  assert.equal(squareToIndices(''), null);
});

test('indicesToSquare: round-trip', () => {
  assert.equal(indicesToSquare(4, 4), 'e4');
  assert.equal(indicesToSquare(0, 0), 'a8');
  assert.equal(indicesToSquare(7, 7), 'h1');
});
