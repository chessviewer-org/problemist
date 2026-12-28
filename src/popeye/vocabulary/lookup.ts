import { hasPrefix, uniquePrefix } from '../../core/prefix.ts';
import {
  POPEYE_CONDITION_TABLE,
  POPEYE_EXTRA_CONDITIONS,
  POPEYE_OPTION_TABLE
} from './tables.ts';

export function popeyeCondition(token: string): string | null {
  return uniquePrefix(
    hasPrefix(POPEYE_CONDITION_TABLE, token)
      ? POPEYE_CONDITION_TABLE
      : POPEYE_EXTRA_CONDITIONS,
    token
  );
}

export function popeyeOption(token: string): string | null {
  return uniquePrefix(POPEYE_OPTION_TABLE, token);
}
