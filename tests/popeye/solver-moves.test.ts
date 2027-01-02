import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { decodePreviewMove } from '../../src/popeye/solver/output.ts';

const packed = (cells: Record<number, string>) =>
  Array.from({ length: 64 }, (_, index) => `${cells[index] ?? ''};`).join('');

const effect = (kind: string, from: number, to: number, extra: object = {}) => ({
  id: 1, kind, from, to, via: -1, piece: 'wQ', ...extra
});

const move = (extra: object = {}) => ({
  text: ' Qa8-h8 ',
  before: packed({ 0: 'wQ', 7: 'bG~Royal', 63: 'nK' }),
  board: packed({ 7: 'wQ', 63: 'nK' }),
  from: 0,
  to: 7,
  capture: 7,
  exact: true,
  effects: [effect('remove', 7, -1, { id: 2, piece: 'bG~Royal' }), effect('move', 0, 7)],
  ...extra
});

const paths = (extra: object) =>
  decodePreviewMove(move(extra))?.animation?.motions.map(({ id, piece, path, removed }) => [id, piece, path, removed]);

describe('decoding a move of the engine', () => {
  test('reads both boards, the intent and every motion', () => {
    const decoded = decodePreviewMove(move())!;
    assert.equal(decoded.text, 'Qa8-h8');
    assert.equal(decoded.board.length, 8);
    assert.deepEqual(decoded.board[0], ['', '', '', '', '', '', '', 'Q']);
    assert.deepEqual(decoded.board[7], ['', '', '', '', '', '', '', 'nK']);
    assert.deepEqual(decoded.animation!.before[0], ['Q', '', '', '', '', '', '', 'b@G~Royal']);
    assert.deepEqual(decoded.intent, { from: 0, to: 7, capture: 7, via: -1, exchange: false });
    assert.deepEqual(decoded.animation!.motions, [
      { id: 2, piece: 'b@G~Royal', path: [7], removed: true },
      { id: 1, piece: 'Q', path: [0, 7], removed: false }
    ]);
  });

  test('joins the effects of one piece into a path without repeated squares', () => {
    assert.deepEqual(paths({ effects: [effect('move', 0, 7, { via: 3 }), effect('move', 7, 15)] }), [
      [1, 'Q', [0, 3, 7, 15], false]
    ]);
    assert.deepEqual(paths({ effects: [effect('remove', 0, -1), effect('add', -1, 9)] }), [[1, 'Q', [0, 9], false]]);
    assert.deepEqual(paths({ effects: [effect('move', 0, 7), effect('remove', 7, -1)] }), [[1, 'Q', [0, 7], true]]);
    assert.deepEqual(paths({ effects: [effect('remove', 0, -1), effect('move', 0, 7)] }), [[1, 'Q', [0, 7], false]]);
  });

  test('takes the intermediate square from the moving piece only', () => {
    const via = (effects: object[]) => decodePreviewMove(move({ effects }))!.intent.via;
    assert.equal(via([effect('move', 0, 7, { via: 3 }), effect('move', 20, 21, { id: 2, via: 30 })]), 3);
    assert.equal(via([effect('move', 20, 21, { id: 2, via: 30 })]), -1);
  });

  test('animates only an exact move that has effects', () => {
    assert.equal(decodePreviewMove(move({ exact: false }))!.animation, undefined);
    assert.equal(decodePreviewMove(move({ exact: 'yes' }))!.animation, undefined);
    assert.equal(decodePreviewMove(move({ effects: [] }))!.animation, undefined);
    assert.equal(decodePreviewMove(move({ exchange: true }))!.intent.exchange, true);
    assert.equal(decodePreviewMove(move({ exchange: 1 }))!.intent.exchange, false);
  });

  test('accepts the limits of squares and piece numbers', () => {
    assert.notEqual(decodePreviewMove(move({ from: -1, to: 63, capture: -1 })), null);
    assert.notEqual(decodePreviewMove(move({ effects: [effect('add', -1, 63, { id: 64 })] })), null);
  });

  for (const [name, extra] of Object.entries({
    'text that is not a string': { text: 5 },
    'a square past the board': { from: 64 },
    'a square below the board': { to: -2 },
    'a fractional capture': { capture: 1.5 },
    'effects that are not a list': { effects: {} },
    'a missing previous board': { before: undefined },
    'a board without 64 cells': { board: ';'.repeat(63) },
    'a board without its last separator': { board: `${packed({})}wK` },
    'an unknown piece': { board: packed({ 0: 'wZZ' }) },
    'an unknown colour': { before: packed({ 0: 'rK' }) },
    'an empty effect': { effects: [null] },
    'an effect that is not an object': { effects: ['move'] },
    'an effect of an unknown kind': { effects: [effect('jump', 0, 7)] },
    'a piece number below one': { effects: [effect('move', 0, 7, { id: 0 })] },
    'a piece number above 64': { effects: [effect('move', 0, 7, { id: 65 })] },
    'a fractional piece number': { effects: [effect('move', 0, 7, { id: 1.5 })] },
    'an effect from outside the board': { effects: [effect('move', 64, 7)] },
    'an effect to outside the board': { effects: [effect('move', 0, 64)] },
    'an effect through outside the board': { effects: [effect('move', 0, 7, { via: 64 })] },
    'an effect without a piece': { effects: [effect('move', 0, 7, { piece: 1 })] }
  }))
    test(`refuses ${name}`, () => {
      assert.equal(decodePreviewMove(move(extra)), null);
    });
});
