import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { mustAnswerCheck, positionFen } from '../../src/rules/board-moves.ts';
import type { Position } from '../../src/rules/chess-position.ts';
import { legalMoves } from '../../src/rules/legal-moves.ts';
import { parseUciMove, sanMove } from '../../src/rules/move-notation.ts';
import { play } from '../../src/rules/play.ts';
import { at, START } from './support.ts';

function san(fen: string, uci: string): string {
  const position = at(fen);
  const move = parseUciMove(position, uci);
  assert.ok(move, `${uci} is legal in ${fen}`);
  return sanMove(position, move);
}

function line(fen: string, ucis: string[]): Position {
  return ucis.reduce((position, uci) => {
    const move = parseUciMove(position, uci);
    assert.ok(move, uci);
    return play(position, move);
  }, at(fen));
}

describe('standard algebraic notation', () => {
  test('pawn pushes, captures and promotions', () => {
    assert.equal(san(START, 'e2e4'), 'e4');
    assert.equal(san('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1', 'e4d5'), 'exd5');
    assert.equal(san('8/P6k/8/8/8/8/8/K7 w - - 0 1', 'a7a8q'), 'a8=Q');
    assert.equal(san('8/P6k/8/8/8/8/8/K7 w - - 0 1', 'a7a8n'), 'a8=N');
    assert.equal(san('4k3/8/8/2Pp4/8/8/8/4K3 w - d6 0 1', 'c5d6'), 'cxd6');
  });

  test('pieces disambiguate by file, then rank, then both', () => {
    assert.equal(san('4k3/8/8/8/8/8/8/R4RK1 w - - 0 1', 'a1d1'), 'Rad1');
    assert.equal(san('4k3/8/8/8/8/8/8/R3K2R w - - 0 1', 'a1d1'), 'Rd1');
    assert.equal(san('4k3/R7/8/8/8/8/8/R3K3 w - - 0 1', 'a1a4'), 'R1a4');
    assert.equal(san('4k3/8/8/8/8/2N1N3/8/2N1K3 w - - 0 1', 'e3d1'), 'Ned1');
    assert.equal(san('7k/8/8/1Q1Q4/8/1Q6/8/4K3 w - - 0 1', 'b5c4'), 'Qb5c4');
    assert.equal(san(START, 'g1f3'), 'Nf3');
  });

  test('castling, check and mate suffixes', () => {
    assert.equal(san('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'e1g1'), 'O-O');
    assert.equal(san('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'e1c1'), 'O-O-O');
    assert.equal(san('4k3/8/8/8/8/8/8/R3K3 w - - 0 1', 'a1a8'), 'Ra8+');
    const fools = line(START, ['f2f3', 'e7e5', 'g2g4']);
    const mate = parseUciMove(fools, 'd8h4');
    assert.ok(mate);
    assert.equal(sanMove(fools, mate), 'Qh4#');
  });
});

describe('making moves', () => {
  test('a double pawn push sets the en passant square and resets the halfmove clock', () => {
    assert.equal(positionFen(line(START, ['e2e4'])), 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1');
    assert.equal(
      positionFen(line(START, ['g1f3', 'g8f6'])),
      'rnbqkb1r/pppppppp/5n2/8/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 2 2',
    );
  });

  test('king and rook moves and rook captures remove exactly the affected castling rights', () => {
    const fen = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
    assert.equal(line(fen, ['e1g1']).castling, 'kq');
    assert.equal(positionFen(line(fen, ['e1g1'])), 'r3k2r/8/8/8/8/8/8/R4RK1 b kq - 1 1');
    assert.equal(positionFen(line(fen, ['e1c1'])), 'r3k2r/8/8/8/8/8/8/2KR3R b kq - 1 1');
    assert.equal(line(fen, ['h1h2']).castling, 'Qkq');
    assert.equal(line(fen, ['a1a8']).castling, 'Kk');
    assert.equal(line(fen, ['a1a8']).halfmove, 0);
  });

  test('en passant removes the passed pawn', () => {
    assert.equal(
      positionFen(line('4k3/8/8/2Pp4/8/8/8/4K3 w - d6 0 1', ['c5d6'])),
      '4k3/8/3P4/8/8/8/8/4K3 b - - 0 1',
    );
  });

  test('UCI parsing accepts only legal moves with the exact promotion piece', () => {
    const position = at('8/P6k/8/8/8/8/8/K7 w - - 0 1');
    assert.equal(parseUciMove(position, 'a7a8'), undefined);
    assert.equal(parseUciMove(position, 'a7a8k'), undefined);
    assert.equal(parseUciMove(position, 'a1a3'), undefined);
    assert.equal(parseUciMove(position, 'A7A8Q'), undefined);
    assert.equal(parseUciMove(position, 'a7a8r')?.promotion, 'r');
  });

  test('pinned pieces and checks restrict the legal moves', () => {
    assert.deepEqual(
      legalMoves(at('4r1k1/8/8/8/8/8/4N3/4K3 w - - 0 1'))
        .filter((move) => move.piece === 'N'),
      [],
    );
    assert.equal(legalMoves(at('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')).length, 0);
    assert.equal(mustAnswerCheck('4k3/8/8/8/8/8/8/R3K2R b - - 0 1'), false);
    assert.equal(mustAnswerCheck('R3k3/8/8/8/8/8/8/4K3 b - - 0 1'), true);
  });
});
