import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { MAX_FEN_LENGTH } from '../../src/fen/parse.ts';
import { getFENValidationError, validateFENDetailed } from '../../src/fen/validate.ts';
import { START_POS } from './support.ts';

const LONG = `${START_POS} w KQkq - 0 1`.padEnd(MAX_FEN_LENGTH + 1);

describe('detailed FEN validation names the exact problem', () => {
  for (const [fen, message] of [
    ['', 'FEN string is empty or has an invalid format.'],
    [LONG, 'FEN string is too long.'],
    [START_POS, 'A valid FEN must have exactly 6 parts. You provided 1.'],
    ['8/8/8/8/8/8/8 w - - 0 1', 'The board must have 8 ranks, but yours has 7.'],
    ['8/8/8/8/8/8/8/7x w - - 0 1', "Invalid character 'x' in the piece placement field."],
    ['8/8/7/8/8/8/8/8 w - - 0 1', 'Rank 3 has 7 squares instead of 8.'],
    ['8/8/8/8/8/8/8/8K w - - 0 1', 'Rank 8 has 9 squares instead of 8.'],
    ['8/8/8/8/8/8/8/8 x - - 0 1', "Active color must be 'w' (white) or 'b' (black)."],
    ['8/8/8/8/8/8/8/8 w KX - 0 1', 'Castling field is invalid.'],
    ['8/8/8/8/8/8/8/8 w KQkqK - 0 1', 'Castling field is invalid.'],
    ['8/8/8/8/8/8/8/8 w KK - 0 1', 'Castling field contains duplicate characters.'],
    ['8/8/8/8/8/8/8/8 w - e4 0 1', 'En passant square is invalid (must be a file a-h on rank 3 or 6).'],
    ['8/8/8/8/8/8/8/8 w - i3 0 1', 'En passant square is invalid (must be a file a-h on rank 3 or 6).'],
    ['8/8/8/8/8/8/8/8 w - - -1 1', 'Halfmove clock and fullmove number must be non-negative integers.'],
    ['8/8/8/8/8/8/8/8 w - - 0 1.5', 'Halfmove clock and fullmove number must be non-negative integers.'],
    ['8/8/8/8/8/8/8/8 w - - 0 0', 'Fullmove number must be at least 1.']
  ] as const)
    test(`${fen.slice(0, 40)}: ${message}`, () => {
      assert.deepEqual(validateFENDetailed(fen), { isValid: false, errorMessage: `Error: ${message}` });
    });

  test('accepts every legal value of each field', () => {
    for (const fields of ['w KQkq a3 0 1', 'b kq h6 99 250', 'w K - 0 1', 'b - - 0 1'])
      assert.deepEqual(validateFENDetailed(`8/8/8/8/8/8/8/8 ${fields}`), { isValid: true, errorMessage: null });
    assert.equal(validateFENDetailed(LONG.slice(0, MAX_FEN_LENGTH)).isValid, true);
  });
});

test('the short error names the exact problem', () => {
  for (const [fen, message] of [
    ['', 'FEN is empty'],
    [LONG, 'FEN string is too long'],
    ['8/8', 'Board must have 8 ranks'],
    ['8/8/8/8/8/8/8/7x', 'Invalid piece character: x'],
    ['8/7/8/8/8/8/8/8', 'Rank 2 has 7 squares'],
    [START_POS, '']
  ] as const)
    assert.equal(getFENValidationError(fen), message);
});
