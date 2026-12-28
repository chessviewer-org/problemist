import { FAIRY_ATTRIBUTES } from '../../fairy/attributes.ts';
import { FAIRY_WALKS } from '../../fairy/catalogue.ts';
import {
  POPEYE_BEGIN,
  POPEYE_COLOURS,
  POPEYE_COMMAND_WORDS,
  POPEYE_CONDITION_TABLE,
  POPEYE_EXTRA_CONDITIONS,
  POPEYE_OPTION_TABLE,
  POPEYE_PROBLEM_END,
  POPEYE_TWIN_END,
  POPEYE_TWINNINGS
} from '../vocabulary/tables.ts';
import { POPEYE_CONDITION_VARIANTS } from '../vocabulary/variants.ts';
import { POPEYE_FOREIGN_TABLES } from './languages/foreign.ts';
import type {
  PopeyeForeignLanguage,
  PopeyeLanguageTables
} from './languages/tables.ts';

export type PopeyeLanguage = 'en' | PopeyeForeignLanguage;
export type CommandGroup = 'commands' | 'problemEnd' | 'twinEnd';
export type VariantKind = keyof typeof POPEYE_CONDITION_VARIANTS;

export const ENGLISH: PopeyeLanguageTables = {
  begin: POPEYE_BEGIN[0],
  problemEnd: POPEYE_PROBLEM_END,
  twinEnd: POPEYE_TWIN_END,
  commands: POPEYE_COMMAND_WORDS,
  colours: POPEYE_COLOURS,
  attributes: FAIRY_ATTRIBUTES,
  conditions: POPEYE_CONDITION_TABLE,
  extraConditions: POPEYE_EXTRA_CONDITIONS,
  options: POPEYE_OPTION_TABLE,
  twinnings: POPEYE_TWINNINGS,
  variants: POPEYE_CONDITION_VARIANTS,
  walks: Object.fromEntries(FAIRY_WALKS.map(({ code }) => [code, code]))
};

export const TABLES: Record<PopeyeLanguage, PopeyeLanguageTables> = {
  en: ENGLISH,
  ...POPEYE_FOREIGN_TABLES
};

export const VARIANT_KINDS = Object.keys(
  POPEYE_CONDITION_VARIANTS
) as VariantKind[];

export const COMMAND_GROUPS: readonly CommandGroup[] = [
  'commands',
  'problemEnd',
  'twinEnd'
];

const isAbbreviation = (token: string, keyword: string) =>
  token.length >= 3 && keyword.toLowerCase().startsWith(token.toLowerCase());

export function popeyeLanguage(source: string): PopeyeLanguage | null {
  const token = /^\s*(\S+)/.exec(source)?.[1] ?? '';
  const languages = Object.keys(TABLES) as PopeyeLanguage[];
  return (
    languages.find((language) =>
      isAbbreviation(token, TABLES[language].begin)
    ) ?? null
  );
}
