export {
  type BoardCell,
  type ChessBoard,
  isChessBoard
} from '../core/types.ts';
export {
  getFENValidationError,
  isFairyFEN,
  MAX_FFEN_LENGTH,
  MAX_POSITION_LENGTH,
  normalizePositionFEN,
  parseFEN,
  positionContext,
  type PositionContext,
  serializePosition,
  validateFEN,
  validateFENDetailed
} from '../position/notation.ts';
export { FAIRY_ATTRIBUTES } from './attributes.ts';
export {
  baseCells,
  boardToFEN,
  type CellCode,
  cellName,
  cellToFenPiece,
  describeBoardPosition,
  isFairyCell,
  parseCellCode,
  positionPieceCounts,
  symbolCell
} from './board-cells.ts';
export { FAIRY_WALKS } from './catalogue.ts';
export { namedCell, type NamedCell, parseNamedCell } from './cells.ts';
export { FAIRY_FAMILIES } from './families.ts';
export { fairyDiscSVG, fairyLetterSVG } from './glyphs.ts';
export {
  COMPOSITION_SYMBOL_TYPES,
  type CompositionSymbolType,
  FAIRY_COLORS,
  FAIRY_DIR,
  FAIRY_PIECE_TYPES,
  FAIRY_ROTATIONS,
  fairyCode,
  type FairyColor,
  type FairyPieceType,
  type FairyRotation
} from './pieces.ts';
export {
  canShift,
  type MirrorAxis,
  mirrorBoard,
  mirrorBoardA1H8,
  mirrorBoardA8H1,
  mirrorBoardUpDown,
  otherSide,
  reverseColours,
  rotateBoardHalf,
  rotateBoardLeft,
  rotateBoardRight,
  shiftBoard,
  type ShiftDirection,
  swapColours,
  swappedCell,
  type Turn,
  withoutRights
} from './transforms.ts';
