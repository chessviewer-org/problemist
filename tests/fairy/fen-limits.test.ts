import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { STARTING_FEN } from '../../src/core/constants.ts';
import { boardToFEN } from '../../src/fairy/board-cells.ts';
import { MAX_FEN_LENGTH } from '../../src/fen/parse.ts';
import {
  isFairyFEN,
  MAX_FFEN_LENGTH,
  MAX_POSITION_LENGTH,
  normalizePositionFEN,
  parseFEN,
  validateFEN,
  validateFENDetailed
} from '../../src/position/notation.ts';
import { FFEN } from './support.ts';

describe('Fairy FEN limits', () => {
  test('accepts a full FFEN board at the length limit and rejects an extra character', () => {
    const placement = Array(8).fill('-*3A'.repeat(8)).join('/');
    const fen = `${placement} w - - 1234567 1234567`;
    assert.equal(fen.length, MAX_FFEN_LENGTH);
    assert.equal(validateFEN(fen), true);
    const board = parseFEN(fen);
    assert.deepEqual(
      board,
      Array.from({ length: 8 }, () => Array(8).fill('nA270'))
    );
    assert.equal(boardToFEN(board), placement);
    assert.equal(validateFENDetailed(`${fen}0`).isValid, false);
    assert.throws(() => parseFEN(`${fen}0`), /too long/);
  });

  test('rejects truncated prefixes, invalid rotations, overflow and unsupported shapes', () => {
    for (const rank of [
      '-',
      '*',
      '*Q7',
      '*4Q7',
      '*90Q7',
      '--Q7',
      '*2-Q7',
      '-*2',
      '-Q8',
      '-Q6',
      '-Z7',
      'nQ7',
      '*4A7',
      '*90d7',
      '--D7',
      'A8',
      'D6'
    ]) {
      const fen = `${rank}/8/8/8/8/8/8/8 w - - 0 1`;
      assert.equal(validateFEN(fen), false, fen);
      assert.ok(validateFENDetailed(fen).errorMessage, fen);
    }
  });

  test('validates the metadata instead of accepting arbitrary trailing fields', () => {
    for (const metadata of [
      'x - - 0 1',
      'w KK - 0 1',
      'w - a4 0 1',
      'w - - -1 1',
      'w - - 0 0',
      'w -',
      'w - - 0 1 extra'
    ]) {
      assert.equal(
        validateFEN(`-Q7/8/8/8/8/8/8/8 ${metadata}`),
        false,
        metadata
      );
    }
    assert.equal(
      normalizePositionFEN(' -q7/8/8/8/8/8/8/8 '),
      '-Q7/8/8/8/8/8/8/8 w - - 0 1'
    );
  });

  test('accepts a full neutral rotated board while preserving the standard length limit', () => {
    const placement = Array(8).fill('-*3Q'.repeat(8)).join('/');
    const fen = `${placement} w - - 0 1`;
    assert.ok(
      fen.length > MAX_FEN_LENGTH && fen.length <= MAX_POSITION_LENGTH
    );
    assert.equal(validateFEN(fen), true);
    assert.equal(boardToFEN(parseFEN(fen)), placement);
    assert.equal(
      validateFEN(`${fen}${' '.repeat(MAX_POSITION_LENGTH)}`),
      false
    );
    assert.equal(
      validateFEN(`${STARTING_FEN}${' '.repeat(MAX_FEN_LENGTH)}`),
      false
    );
  });

  test('standard positions remain standard FEN, and metadata hyphens do not select fairy mode', () => {
    assert.equal(isFairyFEN(STARTING_FEN), false);
    assert.equal(validateFEN(STARTING_FEN), true);
    assert.equal(normalizePositionFEN(STARTING_FEN), STARTING_FEN);
    assert.equal(isFairyFEN(FFEN), true);
  });
});
