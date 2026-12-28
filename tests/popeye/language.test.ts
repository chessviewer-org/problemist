import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { uniquePrefix } from '../../src/core/prefix.ts';
import {
  CONDITION_GRAMMAR,
  itemsText,
  keywordItems,
  OPTION_GRAMMAR,
  selectedKeywords,
  unknownKeyword
} from '../../src/popeye/vocabulary/keywords.ts';
import {
  popeyeCondition,
  popeyeOption
} from '../../src/popeye/vocabulary/lookup.ts';
import { POPEYE_CONDITION_TABLE } from '../../src/popeye/vocabulary/tables.ts';

describe('Popeye input language tables', () => {

  test('abbreviations resolve exactly like GetUniqIndex', () => {
    assert.equal(uniquePrefix(POPEYE_CONDITION_TABLE, 'madr'), 'Madrasi');
    assert.equal(uniquePrefix(POPEYE_CONDITION_TABLE, 'CIRCE'), 'Circe');
    assert.equal(uniquePrefix(POPEYE_CONDITION_TABLE, 'Circ'), null);
    assert.equal(popeyeCondition('Maxi'), 'Maximummer');
    assert.equal(popeyeCondition('Ultra'), null);
    assert.equal(popeyeOption('Var'), 'Variations');
    assert.equal(popeyeOption('S'), null);
    assert.equal(popeyeOption('Nonexistent'), null);
  });
});

describe('Popeye condition and option lines', () => {
  test('parameters stay with the condition that consumes them', () => {
    assert.deepEqual(
      [
        ...selectedKeywords(
          'Madrasi RexInclusive Circe Rank',
          CONDITION_GRAMMAR
        )
      ],
      ['Madrasi', 'Circe']
    );
    assert.deepEqual(
      [
        ...selectedKeywords('PromOnly AM Q\nImitator d4e5', CONDITION_GRAMMAR)
      ],
      ['PromOnly', 'Imitator']
    );
    const items = keywordItems(
      'Madrasi RexInclusive Circe Mirror\nHole e4',
      CONDITION_GRAMMAR
    );
    assert.deepEqual(items, [
      { keyword: 'Madrasi', text: 'Madrasi RexInclusive' },
      { keyword: 'Circe', text: 'Circe Mirror' },
      { keyword: 'Hole', text: 'Hole e4' }
    ]);
    assert.equal(
      itemsText(items.filter(({ keyword }) => keyword !== 'Circe')),
      'Madrasi RexInclusive\nHole e4'
    );
    assert.deepEqual(keywordItems('Circ d4', CONDITION_GRAMMAR), [
      { keyword: null, text: 'Circ d4' }
    ]);
  });

  test('unknown or ambiguous leading keywords are reported by line', () => {
    assert.deepEqual(unknownKeyword('Circe\nCirc', CONDITION_GRAMMAR), {
      line: 2,
      token: 'Circ'
    });
    assert.equal(unknownKeyword('madr\nMaxi exact', CONDITION_GRAMMAR), null);
    assert.equal(
      unknownKeyword('Defence 1\nKeepMatingPiece Q', OPTION_GRAMMAR),
      null
    );
  });
});
