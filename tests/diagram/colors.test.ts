import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  isValidHexColor,
  sanitizeHexColor
} from '../../src/core/validation.ts';
import {
  bestTextColor,
  contrastRatio,
  hexToRgb,
  relativeLuminance,
  rgbToHex
} from '../../src/diagram/colors.ts';
import {
  getBoardTheme,
  listThemeIds,
  themeContrast,
  themeCoordinateColor
} from '../../src/diagram/themes.ts';

test('hexToRgb: known values', () => {
  assert.deepEqual(hexToRgb('#ff0000'), { r: 255, g: 0, b: 0 });
  assert.deepEqual(hexToRgb('#000000'), { r: 0, g: 0, b: 0 });
  assert.deepEqual(hexToRgb('#ffffff'), { r: 255, g: 255, b: 255 });
});

test('hexToRgb: invalid returns zeros', () => {
  assert.deepEqual(hexToRgb('bad'), { r: 0, g: 0, b: 0 });
});

test('rgbToHex: round-trip', () => {
  assert.equal(rgbToHex(255, 0, 0), '#ff0000');
  assert.equal(rgbToHex(0, 0, 0), '#000000');
});

test('relativeLuminance: black=0, white=1', () => {
  assert.ok(Math.abs(relativeLuminance('#000000') - 0) < 0.001);
  assert.ok(Math.abs(relativeLuminance('#ffffff') - 1) < 0.001);
});

test('contrastRatio: black/white = 21', () => {
  assert.ok(Math.abs(contrastRatio('#000000', '#ffffff') - 21) < 0.1);
});

test('contrastRatio: same color = 1', () => {
  assert.ok(Math.abs(contrastRatio('#aabbcc', '#aabbcc') - 1) < 0.01);
});

test('bestTextColor: dark bg → white, light bg → black', () => {
  assert.equal(bestTextColor('#000000'), 'white');
  assert.equal(bestTextColor('#ffffff'), 'black');
});

test('isValidHexColor', () => {
  assert.equal(isValidHexColor('#f0d9b5'), true);
  assert.equal(isValidHexColor('#FFF'), false);
  assert.equal(isValidHexColor('red'), false);
  assert.equal(isValidHexColor(''), false);
});

test('sanitizeHexColor: fallback on invalid', () => {
  assert.equal(sanitizeHexColor('bad', '#aabbcc'), '#aabbcc');
  assert.equal(sanitizeHexColor('#123456'), '#123456');
});

test('getBoardTheme: known and unknown', () => {
  assert.equal(getBoardTheme('classic')?.name, 'Classic');
  assert.equal(getBoardTheme('nope'), null);
});

test('listThemeIds: includes classic', () => {
  assert.ok(listThemeIds().includes('classic'));
});

test('themeContrast: positive ratio', () => {
  const theme = getBoardTheme('classic')!;
  assert.ok(themeContrast(theme) > 1);
});

test('themeCoordinateColor: returns black or white', () => {
  const theme = getBoardTheme('classic')!;
  assert.ok(['black', 'white'].includes(themeCoordinateColor(theme)));
});
