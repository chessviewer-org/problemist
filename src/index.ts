export {
  applyDragMove,
  applyDragRemove,
  applyPaletteDrop,
  type BoardPoint,
  type ClickResolution,
  type DragMoveResult,
  type HitTestOptions,
  pointToSquare,
  resolveClick,
  squareToPoint
} from './board/interaction.ts';
export {
  cloneBoard,
  countPieces,
  findKing,
  flipBoard,
  getPieceAt,
  hasBothKings,
  listPieces,
  materialBalance,
  movePiece,
  type PiecePlacement,
  removePieceAt,
  setPieceAt,
  type SquareRef
} from './board/operations.ts';
export {
  BOARD_THEMES,
  type BoardTheme,
  DEFAULT_DARK_SQUARE,
  DEFAULT_LIGHT_SQUARE,
  EMPTY_FEN,
  STARTING_FEN
} from './core/constants.ts';
export {
  type CoordinateParams,
  getCoordinateParams,
  getDisplayCoordinates,
  getSquareBounds,
  indicesToSquare,
  isLightSquare,
  type SquareBounds,
  squareToIndices
} from './core/coordinates.ts';
export type { PieceSymbol } from './core/types.ts';
export { isValidHexColor, sanitizeHexColor } from './core/validation.ts';
export {
  type Arrow,
  type BoardAnnotations,
  type CheckIndicator,
  isValidArrow,
  isValidHighlight,
  renderArrowsSVG,
  renderCheckIndicatorSVG,
  renderHighlightsSVG,
  sanitizeAnnotations,
  type SquareHighlight
} from './diagram/annotations.ts';
export {
  bestTextColor,
  contrastRatio,
  hexToRgb,
  relativeLuminance,
  rgbToHex
} from './diagram/colors.ts';
export {
  BOARD_OUTLINE_RATIO,
  boardOutlineWidth,
  HATCH_DIVISIONS,
  HATCH_LINE_RATIO,
  hatchBoardPath,
  hatchLineWidth,
  hatchPatternSVG,
  type HatchSegment,
  hatchSegments,
  isSquarePattern,
  PIECE_HALO_RATIO,
  pieceHaloFilterSVG,
  pieceHaloRadius,
  pieceHaloStyleSVG,
  SQUARE_PATTERNS,
  type SquarePattern
} from './diagram/pattern.ts';
export { getPieceSVG, PIECES } from './diagram/pieces.ts';
export { type DiagramOptions, generateDiagram } from './diagram/svg.ts';
export {
  getBoardTheme,
  listThemeIds,
  themeContrast,
  themeCoordinateColor
} from './diagram/themes.ts';
export {
  boardToFEN,
  createEmptyBoard,
  describeBoardPosition,
  isBoardEmpty,
  pieceToName
} from './fen/board.ts';
export {
  type BoardMatrix,
  FENParseError,
  MAX_FEN_LENGTH,
  parseFEN
} from './fen/parse.ts';
export {
  type ActiveColor,
  buildFENRecord,
  fenPlacementField,
  type FENRecord,
  normalizeFEN,
  parseFENRecord,
  toggleActiveColor
} from './fen/record.ts';
export {
  getFENValidationError,
  validateFEN,
  validateFENDetailed,
  type ValidationResult
} from './fen/validate.ts';
export {
  type ImageDimensions,
  physicalSize,
  readImageDimensions
} from './image/dimensions.ts';
export { changeDPI } from './image/dpi.ts';
export {
  getQualityPreset,
  QUALITY_PRESETS,
  type QualityPreset
} from './image/presets.ts';
