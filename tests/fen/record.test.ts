import assert from 'node:assert/strict';
import { test } from 'node:test';

import { FENParseError, parseFEN } from '../../src/fen/parse.ts';
import {
  buildFENRecord,
  fenPlacementField,
  normalizeFEN,
  parseFENRecord,
  toggleActiveColor
} from '../../src/fen/record.ts';
import { START_FEN, START_POS } from './support.ts';

test('parseFENRecord: full starting record', () => {
  const r = parseFENRecord(START_FEN);
  assert.equal(r.activeColor, 'w');
  assert.equal(r.castling, 'KQkq');
  assert.equal(r.enPassant, '-');
  assert.equal(r.halfmove, 0);
  assert.equal(r.fullmove, 1);
  assert.equal(r.board[0]?.[0], 'r');
});

test('parseFENRecord: defaults for placement-only string', () => {
  const r = parseFENRecord(START_POS);
  assert.equal(r.activeColor, 'w');
  assert.equal(r.castling, '-');
  assert.equal(r.enPassant, '-');
  assert.equal(r.halfmove, 0);
  assert.equal(r.fullmove, 1);
});

test('parseFENRecord: parses en passant and clocks', () => {
  const r = parseFENRecord('rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 5 12');
  assert.equal(r.activeColor, 'b');
  assert.equal(r.enPassant, 'e3');
  assert.equal(r.halfmove, 5);
  assert.equal(r.fullmove, 12);
});

test('parseFENRecord: rejects bad active color', () => {
  assert.throws(() => parseFENRecord('8/8/8/8/8/8/8/8 x - - 0 1'), FENParseError);
});

test('parseFENRecord: rejects duplicate castling rights', () => {
  assert.throws(() => parseFENRecord('8/8/8/8/8/8/8/8 w KK - 0 1'), FENParseError);
});

test('parseFENRecord: rejects bad en passant square', () => {
  assert.throws(() => parseFENRecord('8/8/8/8/8/8/8/8 w - e4 0 1'), FENParseError);
});

test('parseFENRecord: rejects fullmove zero', () => {
  assert.throws(() => parseFENRecord('8/8/8/8/8/8/8/8 w - - 0 0'), FENParseError);
});

test('buildFENRecord: round-trips a parsed record', () => {
  const fen = 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 5 12';
  assert.equal(buildFENRecord(parseFENRecord(fen)), fen);
});

test('buildFENRecord: applies defaults for partial input', () => {
  const board = parseFEN(START_POS);
  assert.equal(buildFENRecord({ board }), `${START_POS} w - - 0 1`);
});

test('toggleActiveColor: flips side to move without mutation', () => {
  const r = parseFENRecord(START_FEN);
  const flipped = toggleActiveColor(r);
  assert.equal(flipped.activeColor, 'b');
  assert.equal(r.activeColor, 'w');
});

test('fenPlacementField: extracts board field', () => {
  assert.equal(fenPlacementField(START_FEN), START_POS);
  assert.equal(fenPlacementField(START_POS), START_POS);
});

test('normalizeFEN: completes a placement-only string', () => {
  assert.equal(normalizeFEN(START_POS), `${START_POS} w - - 0 1`);
  assert.equal(normalizeFEN(START_FEN), START_FEN);
});
