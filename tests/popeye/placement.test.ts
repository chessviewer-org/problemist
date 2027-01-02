import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { STARTING_FEN } from '../../src/core/constants.ts';
import { boardToFEN } from '../../src/fairy/board-cells.ts';
import { emptyBoard, parseForsyth, parsePieces, squareIndices } from '../../src/popeye/document/board.ts';
import { parsePopeye } from '../../src/popeye/document/parse.ts';
import { parseFEN } from '../../src/position/notation.ts';

const pieces = (value: string) => {
  const board = emptyBoard();
  parsePieces(value, board);
  return Object.fromEntries(
    board.flatMap((rank, row) => rank.flatMap((cell, col) => (cell ? [[`${'abcdefgh'[col]}${8 - row}`, cell]] : [])))
  );
};

const forsyth = (value: string) => {
  const board = emptyBoard();
  parseForsyth(value, board);
  return board;
};

describe('Popeye piece lists', () => {
  test('read joined squares, spaced squares, abbreviated colours and attributes', () => {
    assert.deepEqual(pieces('White Ka1b2 Gc3 Black royal G d4 e5 s f6 Neutral Ph7'), {
      a1: 'K', b2: 'K', c3: 'w@G', d4: 'b@G~Royal', e5: 'b@G~Royal', f6: 'b@S~Royal', h7: 'nP'
    });
    assert.deepEqual(pieces('wh Ka1 bl Kh8'), { a1: 'K', h8: 'k' });
  });

  test('forget the attributes of the previous colour', () => {
    assert.deepEqual(pieces('White Royal Ga1 White Gb1'), { a1: 'w@G~Royal', b1: 'w@G' });
  });

  for (const [value, message] of [
    ['Ka1', 'Popeye pieces need White, Black or Neutral before the piece list.'],
    ['White S', 'Missing squares for S.'],
    ['White S Q a1', 'Missing squares for S.'],
    ['White S Black Ka1', 'Missing squares for S.'],
    ['White Ka9', 'Invalid Popeye piece: Ka9.'],
    ['White ZZa1', 'Invalid Popeye piece: ZZa1.'],
    ['White a1', 'Invalid Popeye piece: a1.'],
    ['White Ka1 Qa1', 'More than one piece on a1. Underworld positions need separate diagrams.'],
    ['White Ka1 TotalInvisible 2', 'Total invisible pieces have no square, so they cannot be shown on a diagram.']
  ] as const)
    test(`refuse "${value}"`, () => {
      assert.throws(() => pieces(value), { message });
    });
});

describe('Popeye Forsyth', () => {
  test('reads letters, signs, two-letter codes and long runs', () => {
    assert.equal(boardToFEN(forsyth('rsbqkbsr/pppppppp/32/PPPPPPPP/RSBQKBSR')), STARTING_FEN.split(' ')[0]);
    const board = forsyth('=k +q -Q .ca .CA =.ca 2 / 56');
    assert.deepEqual(board[0], ['nK', 'Q', 'q', 'b@CA', 'w@CA', 'n@CA', '', '']);
    assert.deepEqual(board.slice(1).flat().filter(Boolean), []);
  });

  for (const [value, message] of [
    ['K?', 'Invalid Popeye Forsyth placement.'],
    ['65', 'This editor uses an 8 × 8 board.'],
    ['64K', 'This editor uses an 8 × 8 board.'],
    ['.zz', 'Unknown Popeye piece code: zz.']
  ] as const)
    test(`refuses "${value}"`, () => {
      assert.throws(() => forsyth(value), { message });
    });
});

test('the initial game array fills both sides and accepts no value', () => {
  assert.deepEqual(parsePopeye('BeginProblem\nInitialGameArray\nEndProblem').board, parseFEN(STARTING_FEN));
  assert.throws(() => parsePopeye('BeginProblem\nInitialGameArray x\nEndProblem'), {
    message: 'Invalid InitialGameArray command.'
  });
});

test('squareIndices accepts both cases and refuses anything else', () => {
  assert.deepEqual(squareIndices('a1'), [7, 0]);
  assert.deepEqual(squareIndices('H8'), [0, 7]);
  for (const square of ['', 'a', 'a9', 'i1', 'a0', 'a11'])
    assert.throws(() => squareIndices(square), { message: `Invalid square: ${square}.` });
});
