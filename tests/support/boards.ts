import type { BoardCell, ChessBoard } from '../../src/core/types.ts';
import { FAIRY_ATTRIBUTES } from '../../src/fairy/attributes.ts';
import { FAIRY_WALKS } from '../../src/fairy/catalogue.ts';
import { namedCell } from '../../src/fairy/cells.ts';
import {
  COMPOSITION_SYMBOL_TYPES,
  FAIRY_COLORS,
  FAIRY_PIECE_TYPES,
  FAIRY_ROTATIONS,
  fairyCode
} from '../../src/fairy/pieces.ts';
import { isTurnSymmetric } from '../../src/fairy/composition-symbols.ts';
import { random } from './random.ts';

type Random = ReturnType<typeof random>;

const orthodox = ({ pick }: Random): BoardCell => pick([...'KQRBNPkqrbnp']);

const turned = ({ pick }: Random): BoardCell => {
  const color = pick(FAIRY_COLORS);
  const type = pick(FAIRY_PIECE_TYPES);
  const rotation = isTurnSymmetric(type) ? 0 : pick(FAIRY_ROTATIONS);
  return fairyCode(rotation ? color : 'n', type, rotation);
};

const marker = ({ pick }: Random): BoardCell => fairyCode(pick(FAIRY_COLORS), pick(COMPOSITION_SYMBOL_TYPES), 0);

const named = ({ next, pick }: Random): BoardCell =>
  namedCell(pick(FAIRY_COLORS), pick(FAIRY_WALKS).code, next(4) === 0 ? [pick(FAIRY_ATTRIBUTES)] : []);

const KINDS = { orthodox: [orthodox], turned: [orthodox, turned, marker], named: [orthodox, turned, marker, named] };

export function randomBoard(seed: number, kind: keyof typeof KINDS): ChessBoard {
  const source = random(seed);
  const filled = 1 + source.next(6);
  return Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => (source.next(8) < filled ? source.pick(KINDS[kind])(source) : ''))
  );
}
