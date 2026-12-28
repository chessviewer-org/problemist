import { parseFEN } from '../../src/position/notation.ts';
import {
  type Position,
  positionFromFen
} from '../../src/rules/chess-position.ts';

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const at = (fen: string): Position => positionFromFen(parseFEN(fen), fen);
