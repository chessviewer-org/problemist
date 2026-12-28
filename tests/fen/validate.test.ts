import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  getFENValidationError,
  validateFEN,
  validateFENDetailed
} from '../../src/fen/validate.ts';
import { START_FEN, START_POS } from './support.ts';

test('validateFEN: valid', () => {
  assert.equal(validateFEN(START_FEN), true);
  assert.equal(validateFEN(START_POS), true);
});

test('validateFEN: invalid', () => {
  assert.equal(validateFEN(''), false);
  assert.equal(validateFEN('bad-fen'), false);
});

test('getFENValidationError: empty on valid', () => {
  assert.equal(getFENValidationError(START_FEN), '');
});

test('getFENValidationError: returns message for invalid char', () => {
  const err = getFENValidationError('rnbXkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');
  assert.ok(err.length > 0);
});

test('validateFENDetailed: full FEN valid', () => {
  const r = validateFENDetailed(START_FEN);
  assert.equal(r.isValid, true);
  assert.equal(r.errorMessage, null);
});

test('validateFENDetailed: 6-part requirement', () => {
  const r = validateFENDetailed(START_POS);
  assert.equal(r.isValid, false);
  assert.ok(r.errorMessage?.includes('6 parts'));
});

test('validateFENDetailed: invalid active color', () => {
  assert.equal(validateFENDetailed('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR x KQkq - 0 1').isValid, false);
});

test('validateFENDetailed: invalid en passant', () => {
  assert.equal(validateFENDetailed('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq z5 0 1').isValid, false);
});
