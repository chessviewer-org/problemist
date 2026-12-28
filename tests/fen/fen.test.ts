import assert from 'node:assert/strict';
import { test } from 'node:test';

import { BOARD_THEMES } from '../../src/core/constants.ts';
import { isValidHexColor } from '../../src/core/validation.ts';
import {
  boardToFEN,
  createEmptyBoard,
  describeBoardPosition,
  isBoardEmpty,
  pieceToName
} from '../../src/fen/board.ts';
import { FENParseError, parseFEN } from '../../src/fen/parse.ts';
import { START_FEN, START_POS } from './support.ts';

test('parseFEN: starting position', () => {
  const b = parseFEN(START_FEN);
  assert.equal(b.length, 8);
  assert.equal(b[0]?.length, 8);
  assert.equal(b[0]?.[0], 'r');
  assert.equal(b[0]?.[4], 'k');
  assert.equal(b[7]?.[4], 'K');
});

test('parseFEN: piece-placement-only FEN', () => {
  const b = parseFEN(START_POS);
  assert.equal(b[1]?.[0], 'p');
  assert.equal(b[6]?.[0], 'P');
});

test('parseFEN: empty squares filled with empty string', () => {
  const b = parseFEN(START_FEN);
  assert.equal(b[2]?.[0], '');
  assert.equal(b[3]?.[3], '');
});

test('parseFEN: throws FENParseError on bad input', () => {
  assert.throws(() => parseFEN('bad'), FENParseError);
  assert.throws(() => parseFEN(''), FENParseError);
  assert.throws(() => parseFEN('8/8/8/8/8/8/8/9'), FENParseError);
  assert.throws(() => parseFEN('8/8/8/8/8/8/8'), FENParseError);
});

test('boardToFEN: round-trip', () => {
  assert.equal(boardToFEN(parseFEN(START_FEN)), START_POS);
});

test('createEmptyBoard', () => {
  const b = createEmptyBoard();
  assert.equal(b.length, 8);
  assert.ok(b.every(r => r.every(c => c === '')));
});

test('isBoardEmpty', () => {
  assert.equal(isBoardEmpty(createEmptyBoard()), true);
  assert.equal(isBoardEmpty(parseFEN(START_FEN)), false);
});

test('describeBoardPosition: has white/black sections', () => {
  const desc = describeBoardPosition(parseFEN(START_FEN));
  assert.ok(desc.includes('White:'));
  assert.ok(desc.includes('Black:'));
});

test('describeBoardPosition: empty board', () => {
  assert.equal(describeBoardPosition(createEmptyBoard()), 'Empty board');
});

test('pieceToName', () => {
  assert.equal(pieceToName('K'), 'white king');
  assert.equal(pieceToName('k'), 'black king');
  assert.equal(pieceToName('P'), 'white pawn');
  assert.equal(pieceToName('?'), '?');
});

test('BOARD_THEMES: each has name/light/dark', () => {
  for (const [id, theme] of Object.entries(BOARD_THEMES)) {
    assert.ok(theme.name.length > 0, `${id} missing name`);
    assert.ok(isValidHexColor(theme.light), `${id} light not hex`);
    assert.ok(isValidHexColor(theme.dark), `${id} dark not hex`);
  }
});

test('describeBoardPosition names the same squares from either side', () => {
  const board = parseFEN('4k3/8/8/8/8/8/P7/4K3 w - - 0 1');
  assert.equal(describeBoardPosition(board), 'White: white pawn a2, white king e1. Black: black king e8');
  assert.equal(describeBoardPosition(board, true), 'White: white king e1, white pawn a2. Black: black king e8');
});
