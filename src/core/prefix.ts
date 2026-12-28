const lowered = new WeakMap<readonly string[], readonly string[]>();

function lowerCased(table: readonly string[]): readonly string[] {
  const known = lowered.get(table);
  if (known) return known;
  const entries = table.map((entry) => entry.toLowerCase());
  if (Object.isFrozen(table)) lowered.set(table, entries);
  return entries;
}

export function hasPrefix(table: readonly string[], token: string): boolean {
  const lower = token.toLowerCase();
  return lowerCased(table).some((entry) => entry.startsWith(lower));
}

export function wordIndex(table: readonly string[], word: string): number {
  return lowerCased(table).indexOf(word.toLowerCase());
}

export function uniquePrefixIndex(
  table: readonly string[],
  token: string
): number {
  if (!token) return -1;
  const entries = lowerCased(table);
  const lower = token.toLowerCase();
  const index = entries.findIndex((entry) => entry.startsWith(lower));
  if (index < 0 || entries[index]!.length === token.length) return index;
  return entries.some((entry, at) => at > index && entry.startsWith(lower))
    ? -1
    : index;
}

export function uniquePrefix(
  table: readonly string[],
  token: string
): string | null {
  return table[uniquePrefixIndex(table, token)] ?? null;
}
