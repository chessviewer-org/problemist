import assert from 'node:assert/strict';
import { test } from 'node:test';

import { FAIRY_WALKS } from '../../src/fairy/catalogue.ts';
import {
  POPEYE_FOREIGN_TABLES
} from '../../src/popeye/translation/languages/foreign.ts';

test('every language names each walk exactly once', () => {
  const codes = FAIRY_WALKS.map(({ code }) => code).sort();
  assert.equal(codes.length, 162);
  for (const { walks } of Object.values(POPEYE_FOREIGN_TABLES))
    assert.deepEqual(Object.values(walks).sort(), codes);
});

test('walk codes keep their published translation', () => {
  const { de, fr } = POPEYE_FOREIGN_TABLES;
  assert.deepEqual([de.walks['D'], de.walks['T'], de.walks['L'], de.walks['B']], ['Q', 'R', 'B', 'P']);
  assert.deepEqual([fr.walks['D'], fr.walks['T'], fr.walks['F'], fr.walks['C']], ['Q', 'R', 'B', 'S']);
  assert.deepEqual([fr.walks['S'], fr.walks['TC'], fr.walks['SS']], ['G', 'RR', 'SC']);
});

test('walks keep their names and glyphs', () => {
  const walk = (code: string) => FAIRY_WALKS.find((entry) => entry.code === code);
  assert.deepEqual(walk('S1'), { code: 'S1', name: 'Diagonal Spiral Springer (1,1)', glyph: 'N90' });
  assert.deepEqual(walk('RP'), { code: 'RP', name: 'Rose-hopper' });
});
