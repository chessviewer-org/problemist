import { hasPrefix, uniquePrefix } from '../../core/prefix.ts';
import type { ChessBoard } from '../../core/types.ts';
import { popeyeLanguage, type PopeyeLanguage } from '../translation/tables.ts';
import {
  POPEYE_COMMAND_WORDS,
  POPEYE_PROBLEM_END,
  POPEYE_TWIN_END
} from '../vocabulary/tables.ts';

export interface PopeyeCommand {
  keyword: string;
  value: string;
}

export interface PopeyeDocument {
  board: ChessBoard;
  commands: PopeyeCommand[];
  fenMetadata: string;
  symbols: Map<string, string>;
  language: PopeyeLanguage;
}

export const MAX_COMPOSITION_LENGTH = 32768;
export const DEFAULT_FEN_METADATA = 'w - - 0 1';

export function popeyeCommand(token: string): string | null {
  const resolved = hasPrefix(POPEYE_COMMAND_WORDS, token)
    ? uniquePrefix(POPEYE_COMMAND_WORDS, token)
    : (uniquePrefix(POPEYE_PROBLEM_END, token) ??
      uniquePrefix(POPEYE_TWIN_END, token));
  return resolved?.toLowerCase() ?? null;
}

export function popeyeStipulation(commands: readonly PopeyeCommand[]) {
  for (let index = commands.length - 1; index >= 0; index--) {
    const command = commands[index]!;
    if (command.keyword === 'stipulation' || command.keyword === 'sstipulation')
      return command;
  }
  return undefined;
}

export function isPopeye(source: string): boolean {
  return popeyeLanguage(source) !== null;
}
