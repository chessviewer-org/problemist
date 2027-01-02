import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { boardToFEN } from '../../src/fairy/board-cells.ts';
import { normalizePositionFEN, parseFEN, positionContext, serializePosition } from '../../src/position/notation.ts';
import { randomBoard } from '../support/boards.ts';

const SEEDS = Array.from({ length: 200 }, (_, seed) => seed);
const METADATA = 'b - - 7 31';

describe('every board survives writing and reading', () => {
  for (const kind of ['orthodox', 'turned'] as const)
    test(`${kind} pieces in FEN`, () => {
      for (const seed of SEEDS) {
        const board = randomBoard(seed, kind);
        assert.deepEqual(parseFEN(boardToFEN(board)), board, `seed ${seed}`);
      }
    });

  for (const language of ['en', 'fr', 'de'] as const)
    test(`named pieces in a Popeye document, ${language}`, () => {
      for (const seed of SEEDS) {
        const board = randomBoard(seed, 'named');
        const commands = [
          { keyword: 'author', value: 'Title Option, White' },
          { keyword: 'stipulation', value: 'h#2' },
          { keyword: 'condition', value: 'Circe' },
          { keyword: 'twin', value: 'Move a1 b2' }
        ];
        const written = serializePosition(board, { commands, fenMetadata: METADATA, language });
        assert.deepEqual(parseFEN(written), board, `seed ${seed}\n${written}`);
        const context = positionContext(written);
        assert.equal(context.language, language);
        assert.equal(context.fenMetadata, METADATA);
        assert.equal(serializePosition(parseFEN(written), context), written, `seed ${seed}`);
        assert.equal(normalizePositionFEN(written), written, `seed ${seed}`);
      }
    });
});
