import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { emptyBoard } from '../../src/popeye/document/board.ts';
import { analysisProblemError, solutionLines } from '../../src/popeye/solver/output.ts';

const move = (text: string) => ({ text, board: emptyBoard() });
const texts = (moves: { text: string }[]) => moves.map(({ text }) => text);

const TWINS = [
  'Popeye Linux-6.1-x86_64-64Bit v4.103',
  '',
  'a) ',
  '',
  '  1.Ke8-d8 Ge4-e1   2.Kd8-c8 Qa1-a8 #',
  '',
  '+b) bKe8-->a8',
  '',
  '  1.Ka8-a7 Ge4-e1   2.Ka7-a8 Qa1-a8 #',
  'solution finished. Time = 0.018 s'
].join('\r\n');

describe('reading the solutions', () => {
  test('keeps the twin of every solution', () => {
    assert.deepEqual(
      solutionLines(TWINS).map(({ key, twin, variations }) => [key, twin, variations]),
      [
        ['1.Ke8-d8 Ge4-e1   2.Kd8-c8 Qa1-a8 #', 'a)', []],
        ['1.Ka8-a7 Ge4-e1   2.Ka7-a8 Qa1-a8 #', 'b) bKe8-->a8', []]
      ]
    );
  });

  test('gives each move of the engine to the line that prints it', () => {
    const played = ['Ke8-d8', 'Ge4-e1', 'Kd8-c8', 'Qa1-a8', 'Ka8-a7', 'Ge4-e1', 'Ka7-a8', 'Qa1-a8'].map(move);
    const [first, second] = solutionLines(TWINS, played);
    assert.deepEqual(first!.moves, played.slice(0, 4));
    assert.deepEqual(second!.moves, played.slice(4));
  });

  test('splits a tree into keys and variations', () => {
    const output = '   1.Qa1-a7 ! threat:\n         2.Qa7-b7 #\n      1...Kh8-g8\n         2.Qa7-g7 #\n\n   1.Qa1-a6 ?\n      but\n         1...Kh8-h7 !\n';
    const played = ['Qa1-a7', 'Qa7-b7', 'Kh8-g8', 'Qa7-g7', 'Qa1-a6', 'Kh8-h7'].map(move);
    const solutions = solutionLines(output, played);
    assert.deepEqual(
      solutions.map(({ id, key, moves, variations }) => [id, key, texts(moves), variations.map((row) => [row.id, row.text, texts(row.moves)])]),
      [
        [0, '1.Qa1-a7 ! threat:', ['Qa1-a7'], [
          [1, '      2.Qa7-b7 #', ['Qa7-b7']],
          [2, '   1...Kh8-g8', ['Kh8-g8']],
          [3, '      2.Qa7-g7 #', ['Qa7-g7']]
        ]],
        [5, '1.Qa1-a6 ?', ['Qa1-a6'], [[7, '      1...Kh8-h7 !', ['Kh8-h7']]]]
      ]
    );
    assert.equal('twin' in solutions[0]!, false);
  });

  test('stops giving moves at the first one that no line prints', () => {
    const [solution] = solutionLines('  1.Ke8-d8 Ge4-e1', [move('Ke8-d8'), move(''), move('Ge4-e1')]);
    assert.deepEqual(texts(solution!.moves), ['Ke8-d8']);
  });

  test('finds nothing in output without moves', () => {
    assert.deepEqual(solutionLines(''), []);
    assert.deepEqual(solutionLines('a)\n\nsolution finished. Time = 0.018 s'), []);
  });
});

test('every refusal of the engine is found and trimmed', () => {
  for (const line of [
    'input-error : offending word', 'Only one king allowed', 'the side to play can capture the king',
    'Could not recognize the walk', 'Circe and Anticirce incompatible', 'problem ignored',
    'wrong or missing stipulation', "couldn't allocate memory", 'FATAL ERROR', 'option not supported'
  ])
    assert.equal(analysisProblemError(`Popeye v4.103\n  ${line}  \nsolution finished.`), line);
});
