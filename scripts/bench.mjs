import { generateDiagram, parseFEN } from 'problemist';
import { parseFEN as parsePosition } from 'problemist/fairy';
import { parsePgnGames } from 'problemist/pgn';
import { parsePopeye, translatePopeye } from 'problemist/popeye';
import { legalMoves, play, positionFromFen } from 'problemist/rules';

const FEN = 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1';
const PROBLEM = 'BeginProblem\nPieces White Kd8 Gc6 Sa6 Black Ka8 Pa2\nStipulation h#2\nEndProblem';
const GAME = '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3 Nb8 10.d4 Nbd7 *';
const SAMPLES = 15;
const SAMPLE_MS = 40;

const start = positionFromFen(parsePosition(FEN), FEN);

function perft(position, depth) {
  const moves = legalMoves(position);
  if (depth === 1) return moves.length;
  return moves.reduce((nodes, move) => nodes + perft(play(position, move), depth - 1), 0);
}

const CASES = {
  'legalMoves, 48 moves': () => legalMoves(start),
  'perft 2, 2039 nodes': () => perft(start, 2),
  'parseFEN': () => parseFEN(FEN),
  'generateDiagram': () => generateDiagram({ fen: FEN }),
  'parsePgnGames, 20 plies': () => parsePgnGames(GAME),
  'parsePopeye': () => parsePopeye(PROBLEM),
  'translatePopeye': () => translatePopeye(PROBLEM, 'de'),
};

function sample(run) {
  const begin = performance.now();
  let count = 0;
  let elapsed = 0;
  do {
    run();
    count++;
    elapsed = performance.now() - begin;
  } while (elapsed < SAMPLE_MS);
  return (elapsed * 1000) / count;
}

console.log(`${'µs per call'.padEnd(26)}${'min'.padStart(10)}${'median'.padStart(10)}`);
for (const [name, run] of Object.entries(CASES)) {
  sample(run);
  const times = Array.from({ length: SAMPLES }, () => sample(run)).sort((a, b) => a - b);
  console.log(`${name.padEnd(26)}${times[0].toFixed(2).padStart(10)}${times[SAMPLES >> 1].toFixed(2).padStart(10)}`);
}
