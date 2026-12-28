export { uniquePrefix as popeyeLookup } from '../core/prefix.ts';
export {
  compositionSymbolSVG,
  isCompositionSymbol,
  isTurnSymmetric
} from '../fairy/composition-symbols.ts';
export {
  emptyBoard,
  parseForsyth,
  parsePieces,
  squareIndices
} from './document/board.ts';
export {
  isPopeye,
  MAX_COMPOSITION_LENGTH,
  popeyeStipulation
} from './document/document.ts';
export { parsePopeye } from './document/parse.ts';
export { serializePopeye } from './document/serialize.ts';
export {
  applyProblem,
  type ApplyResult,
  type ProblemError,
  problemStatus
} from './problem/apply.ts';
export {
  type CaptionLayout,
  type CaptionPiece,
  compositionCaption,
  compositionCaptionLayout,
  compositionPieces,
  compositionSummary,
  type CompositionSummary,
  pieceCount
} from './problem/caption.ts';
export {
  isProblemDirty,
  METADATA_KEYS,
  type MetadataKey,
  type ProblemFields,
  readProblem
} from './problem/fields.ts';
export {
  assertNativePieces,
  buildAnalysisInput,
  compositionStipulation,
  popeyeFenOptions
} from './solver/input.ts';
export {
  analysisProblemError,
  decodePreviewMove,
  type PopeyeMove,
  solutionLines
} from './solver/output.ts';
export {
  type AnalysisSettings,
  DEFAULT_ANALYSIS_SETTINGS,
  POPEYE_VERSION
} from './solver/settings.ts';
export type {
  PreviewMove,
  SolutionLine,
  SolutionVariation
} from './solver/types.ts';
export { POPEYE_FOREIGN_TABLES } from './translation/languages/foreign.ts';
export { popeyeLanguage } from './translation/tables.ts';
export { popeyeProblems, translatePopeye } from './translation/translate.ts';
export {
  CONDITION_GRAMMAR,
  itemsText,
  type KeywordGrammar,
  keywordItems,
  keywordSegments,
  OPTION_GRAMMAR,
  selectedKeywords,
  unknownKeyword
} from './vocabulary/keywords.ts';
export { popeyeCondition, popeyeOption } from './vocabulary/lookup.ts';
export {
  POPEYE_CONDITIONS,
  POPEYE_GOALS,
  POPEYE_OPTIONS,
  POPEYE_TWIN_TEMPLATES,
  POPEYE_ZERO_TEMPLATE,
  type PopeyeKeyword
} from './vocabulary/syntax.ts';
export {
  POPEYE_COLOURS,
  POPEYE_COMMANDS,
  POPEYE_CONDITION_TABLE,
  POPEYE_EXTRA_CONDITIONS,
  POPEYE_OPTION_TABLE,
  POPEYE_PROBLEM_END,
  POPEYE_TWIN_END,
  POPEYE_TWINNINGS
} from './vocabulary/tables.ts';
export { POPEYE_CONDITION_VARIANTS } from './vocabulary/variants.ts';
