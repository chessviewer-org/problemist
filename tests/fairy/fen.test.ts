import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  baseCells,
  boardToFEN,
  cellName,
  positionPieceCounts,
  symbolCell
} from '../../src/fairy/board-cells.ts';
import {
  FAIRY_COLORS,
  FAIRY_PIECE_TYPES,
  FAIRY_ROTATIONS
} from '../../src/fairy/pieces.ts';
import {
  isFairyFEN,
  normalizePositionFEN,
  parseFEN,
  validateFEN
} from '../../src/position/notation.ts';
import { FFEN } from './support.ts';

const emptyBoard = () =>
  Array.from({ length: 8 }, () => Array<string>(8).fill(''));

describe('Fairy FEN notation', () => {
  test('implements the published neutral and clockwise rotation examples', () => {
    const board = parseFEN(FFEN);
    assert.equal(board[0]?.[0], 'nB');
    assert.equal(board[1]?.[1], 'wB90');
    assert.equal(board[2]?.[2], 'nR180');
    assert.equal(board[3]?.[3], 'bQ270');
    assert.equal(
      `${boardToFEN(board)} b - - 12 34`,
      '-B7/1*1B6/2-*2R5/3*3q4/8/8/8/8 b - - 12 34'
    );
  });

  test('all 108 distinct palette glyphs round trip, including geometric markers', () => {
    const glyphs = new Set(
      FAIRY_COLORS.flatMap((color) =>
        FAIRY_PIECE_TYPES.flatMap((type) =>
          FAIRY_ROTATIONS.map((rotation) => symbolCell(color, type, rotation))
        )
      )
    );
    assert.equal(glyphs.size, 108);
    for (const variant of glyphs) {
      const board = emptyBoard();
      board[4]![3] = variant;
      const placement = boardToFEN(board);
      const decoded = parseFEN(placement);
      assert.equal(decoded[4]?.[3], variant, placement);
      assert.equal(boardToFEN(decoded), placement, variant);
      assert.equal(validateFEN(`${placement} w - - 0 1`), true, variant);
    }
  });

  test('turned circles, crosses and squares read as upright markers', () => {
    const board = parseFEN('*1C*2x-*3S*1T4/8/8/8/8/8/8/8 w - - 0 1');
    assert.deepEqual(board[0]!.slice(0, 4), ['wC', 'bX', 'nS', 'wT90']);
  });

  test('accepts published composition examples without inventing piece codes', () => {
    // G161, Petko Petkov, feenschach 1993; Janko's FFEN specification.
    const published =
      '4n3/1-*2q2b-qp-*2n/4p-*2qp1/2*2q1pkp-r/4pP*2q1/1p2P2p/1-*2q6/*2q2KB3';
    assert.equal(validateFEN(published), true);
    assert.deepEqual(
      parseFEN(boardToFEN(parseFEN(published))),
      parseFEN(published)
    );
  });

  test('neutral letter case is insignificant, and zero turns are canonicalised', () => {
    assert.deepEqual(
      parseFEN('-q7/8/8/8/8/8/8/8'),
      parseFEN('-Q7/8/8/8/8/8/8/8')
    );
    assert.equal(
      boardToFEN(parseFEN('*0Q7/8/8/8/8/8/8/8')),
      'Q7/8/8/8/8/8/8/8'
    );
  });

  test('uses published FFEN C/X/S/T marker codes, preserving colour and turns', () => {
    const fen = 'CxSt4/8/8/8/8/8/8/8 b - - 12 34';
    assert.equal(isFairyFEN(fen), true);
    assert.equal(validateFEN(fen), true);
    assert.deepEqual(parseFEN(fen)[0], [
      'wC',
      'bX',
      'wS',
      'bT',
      '',
      '',
      '',
      ''
    ]);
    assert.equal(normalizePositionFEN(fen), fen);
    assert.equal(
      normalizePositionFEN('-*0c7/8/8/8/8/8/8/8'),
      '-C7/8/8/8/8/8/8/8 w - - 0 1'
    );
  });

  test('recognises the FEN Tool asterisk and dame in each colour without counting them as chessmen', () => {
    const fen = 'Aa-aDd-dKk/8/8/8/8/8/8/8 b - - 12 34';
    const board = parseFEN(fen);
    assert.equal(isFairyFEN(fen), true);
    assert.equal(validateFEN(fen), true);
    assert.deepEqual(board[0], [
      'wA',
      'bA',
      'nA',
      'wD',
      'bD',
      'nD',
      'K',
      'k'
    ]);
    assert.deepEqual(positionPieceCounts(board), {
      white: 1,
      black: 1,
      neutral: 0
    });
    assert.equal(boardToFEN(baseCells(board)), '6Kk/8/8/8/8/8/8/8');
    assert.equal(
      normalizePositionFEN(fen),
      'Aa-ADd-DKk/8/8/8/8/8/8/8 b - - 12 34'
    );
    assert.equal(cellName(board[0][0]!), 'white asterisk');
    assert.equal(cellName(board[0][4]!), 'black dame');
    const turned = '*1A*2a-*3a*1D*2d-*3d2/8/8/8/8/8/8/8';
    assert.equal(
      normalizePositionFEN(turned),
      '*1A*2a-*3ADd-D2/8/8/8/8/8/8/8 w - - 0 1'
    );
  });
});
