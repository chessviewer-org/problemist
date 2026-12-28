import { FAIRY_WALKS } from '../../../fairy/catalogue.ts';

export type PopeyeForeignLanguage = 'fr' | 'de';

export interface PopeyeLanguageTables {
  begin: string;
  problemEnd: readonly string[];
  twinEnd: readonly string[];
  commands: readonly string[];
  colours: readonly string[];
  attributes: readonly string[];
  conditions: readonly string[];
  extraConditions: readonly string[];
  options: readonly string[];
  twinnings: readonly string[];
  variants: Readonly<Record<string, readonly string[]>>;
  walks: Readonly<Record<string, string>>;
}

export const words = (text: string): readonly string[] =>
  Object.freeze(text.trim().split(/\s+/));

export const walkCodes = (text: string): Readonly<Record<string, string>> =>
  Object.fromEntries(
    words(text).map((native, index) => [native, FAIRY_WALKS[index]!.code])
  );
