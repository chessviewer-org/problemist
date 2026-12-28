import {
  parseFEN,
  positionContext,
  serializePosition,
  validateFEN
} from '../../position/notation.ts';
import {
  CONDITION_GRAMMAR,
  type KeywordGrammar,
  OPTION_GRAMMAR,
  unknownKeyword
} from '../vocabulary/keywords.ts';
import { POPEYE_TWINNINGS } from '../vocabulary/tables.ts';
import {
  METADATA_KEYS,
  problemCommands,
  type ProblemFields,
  splitLines,
  ZERO_LINE
} from './fields.ts';

const DECLARATIONS: ReadonlyArray<
  readonly ['conditions' | 'options', 'condition' | 'option', KeywordGrammar]
> = [
  ['conditions', 'condition', CONDITION_GRAMMAR],
  ['options', 'option', OPTION_GRAMMAR]
];

const PROBLEM_KEYWORDS = new Set<string>([
  'stipulation',
  'sstipulation',
  'condition',
  'option',
  'zeroposition',
  ...METADATA_KEYS
]);

export interface ProblemError {
  field: 'stipulation' | 'conditions' | 'options' | 'twin' | 'position';
  message: string;
}

export type ApplyResult =
  | { value: string; error?: undefined }
  | { error: ProblemError };

function unknownTwinning(text: string): string | null {
  for (const line of splitLines(text)) {
    const [token = ''] = line
      .replace(/^[a-z]{1,2}\)\s*/i, '')
      .replace(ZERO_LINE, '')
      .split(/\s+/);
    const known =
      /^zero(?:position)?$/i.test(token) ||
      POPEYE_TWINNINGS.some((keyword) =>
        keyword.toLowerCase().startsWith(token.toLowerCase())
      );
    if (!known) return token;
  }
  return null;
}

export function applyProblem(fen: string, draft: ProblemFields): ApplyResult {
  if (!validateFEN(fen))
    return {
      error: {
        field: 'position',
        message: 'Correct the position notation before applying this problem.'
      }
    };

  for (const [field, keyword, grammar] of DECLARATIONS) {
    const unknown = unknownKeyword(draft[field], grammar);
    if (unknown)
      return {
        error: {
          field,
          message: `Popeye does not recognise the ${keyword} “${unknown.token}”, or the abbreviation is ambiguous.`
        }
      };
  }

  const twinning = unknownTwinning(draft.metadata.twin);
  if (twinning)
    return {
      error: {
        field: 'twin',
        message: `Popeye does not recognise the twinning “${twinning}”. Start each line with a twinning such as Move or Remove.`
      }
    };

  const context = positionContext(fen);
  const value = serializePosition(parseFEN(fen), {
    ...context,
    commands: [
      ...(context.commands ?? []).filter(
        (command) => !PROBLEM_KEYWORDS.has(command.keyword)
      ),
      ...problemCommands(draft)
    ]
  });
  if (!validateFEN(value))
    return {
      error: {
        field: 'position',
        message:
          'The problem could not be applied. Check the stipulation and conditions.'
      }
    };
  return { value };
}

export function problemStatus(
  error: ProblemError | null,
  dirty: boolean,
  applied: boolean
): { state: 'error' | 'dirty' | 'saved'; status: string } {
  if (error)
    return {
      state: 'error',
      status:
        error.field === 'position'
          ? error.message
          : 'Review the highlighted section.'
    };
  if (dirty)
    return { state: 'dirty', status: 'Changes are not on the board yet.' };
  return {
    state: 'saved',
    status: applied ? 'Applied to the board.' : 'The board shows this problem.'
  };
}
