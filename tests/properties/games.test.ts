import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { STARTING_FEN } from '../../src/core/constants.ts';
import { mirrorBoardUpDown, swapColours } from '../../src/fairy/transforms.ts';
import { pgnContinuation } from '../../src/pgn/continuation.ts';
import { parsePgnGames } from '../../src/pgn/parser.ts';
import type { PgnNode } from '../../src/pgn/tree.ts';
import { positionFen, readPosition } from '../../src/rules/board-moves.ts';
import { type Position, squareName } from '../../src/rules/chess-position.ts';
import { legalMoves } from '../../src/rules/legal-moves.ts';
import { parseUciMove, sanMove } from '../../src/rules/move-notation.ts';
import { play } from '../../src/rules/play.ts';
import { random } from '../support/random.ts';

const STARTS = [
  STARTING_FEN,
  'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',
  '4k3/PPP4P/8/2pP4/8/8/ppp4p/4K3 w - c6 0 30',
  '3qk3/8/Q6Q/8/8/Q6Q/8/4K3 w - - 0 1'
];

function playout(start: string, seed: number, plies: number) {
  const { pick } = random(seed);
  const positions = [readPosition(start)];
  const sans: string[] = [];
  while (sans.length < plies) {
    const position = positions.at(-1)!;
    const moves = legalMoves(position);
    if (moves.length === 0) break;
    const move = pick(moves);
    sans.push(sanMove(position, move, moves));
    positions.push(play(position, move));
  }
  return { positions, sans };
}

const mirrored = ({ board, turn, castling, enPassant, halfmove, fullmove }: Position): Position => ({
  board: mirrorBoardUpDown(swapColours(board)),
  turn: turn === 'w' ? 'b' : 'w',
  castling: [...castling].map((right) => (right === right.toUpperCase() ? right.toLowerCase() : right.toUpperCase())).join(''),
  enPassant: enPassant.replace(/[36]/, (rank) => (rank === '3' ? '6' : '3')),
  halfmove,
  fullmove
});

describe('random games', () => {
  for (const [index, start] of STARTS.entries()) {
    test(`moves, notation and positions agree from start ${index + 1}`, () => {
      for (let seed = 0; seed < 4; seed++)
        for (const position of playout(start, seed, 30).positions) {
          const fen = positionFen(position);
          assert.deepEqual(readPosition(fen), position, fen);
          const moves = legalMoves(position);
          const sans = moves.map((move) => sanMove(position, move, moves));
          assert.equal(new Set(sans).size, moves.length, `${fen} ${sans.join(' ')}`);
          for (const [at, move] of moves.entries()) {
            const uci = `${squareName(...move.from)}${squareName(...move.to)}${move.promotion ?? ''}`;
            assert.deepEqual(parseUciMove(position, uci), move, `${fen} ${uci}`);
            assert.equal(sanMove(position, move), sans[at], `${fen} ${uci}`);
          }
          assert.equal(legalMoves(mirrored(position)).length, moves.length, fen);
        }
    });

    test(`a PGN game replays every position from start ${index + 1}`, () => {
      for (let seed = 10; seed < 16; seed++) {
        const { positions, sans } = playout(start, seed, 60);
        const movetext = sans.map((san, ply) => (ply % 2 ? san : `${ply / 2 + positions[0]!.fullmove}. ${san}`)).join(' ');
        const [game] = parsePgnGames(`[SetUp "1"]\n[FEN "${start}"]\n\n${movetext} *`);
        const replayed = [];
        for (let node: PgnNode | undefined = game!.root; node; node = node.children[0]) replayed.push(positionFen(node.position));
        assert.deepEqual(replayed, positions.map(positionFen), movetext);
        assert.deepEqual(pgnContinuation(game!.root).split(' ').filter((_, at) => at % 2), sans);
      }
    });
  }
});
