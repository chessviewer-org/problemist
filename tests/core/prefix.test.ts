import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  hasPrefix,
  uniquePrefix,
  uniquePrefixIndex,
  wordIndex
} from '../../src/core/prefix.ts';

const TABLE = Object.freeze(['LaTeXPieces', 'LaTeX', 'Twin', 'Title', 'Move']);

test('a prefix resolves only when it is unambiguous', () => {
  assert.equal(uniquePrefix(TABLE, 'mo'), 'Move');
  assert.equal(uniquePrefix(TABLE, 'T'), null);
  assert.equal(uniquePrefix(TABLE, ''), null);
  assert.equal(uniquePrefix(TABLE, 'x'), null);
  assert.equal(uniquePrefixIndex(TABLE, 'TWIN'), 2);
});

test('a whole word is found even when a longer entry comes first', () => {
  assert.equal(uniquePrefixIndex(TABLE, 'latex'), -1);
  assert.equal(wordIndex(TABLE, 'latex'), 1);
  assert.equal(wordIndex(TABLE, 'late'), -1);
});

test('hasPrefix ignores case and accepts ambiguity', () => {
  assert.equal(hasPrefix(TABLE, 't'), true);
  assert.equal(hasPrefix(TABLE, 'tz'), false);
});

test('changes to a table the caller still owns are seen', () => {
  const table = ['Circe'];
  assert.equal(uniquePrefix(table, 'ci'), 'Circe');
  table[0] = 'Madrasi';
  assert.equal(uniquePrefix(table, 'ci'), null);
  assert.equal(uniquePrefix(table, 'ma'), 'Madrasi');
});
