import { readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path/posix';
import { gzipSync } from 'node:zlib';

process.chdir(new URL('../dist', import.meta.url).pathname);

const GZIP_BUDGETS = {
  'fen/parse.js': 1_000,
  'diagram/svg.js': 7_800,
  'rules/legal-moves.js': 7_500,
  'fairy/index.js': 25_800,
  'pgn/index.js': 32_500,
  'popeye/index.js': 34_600,
  'latex/index.js': 37_600,
};
const SPECIFIER = /\bfrom '(\.[^']+)'/g;

function reachedFrom(entry) {
  const sources = new Map([[entry, '']]);
  for (const file of sources.keys()) {
    const source = readFileSync(file, 'utf8');
    sources.set(file, source);
    for (const [, target] of source.matchAll(SPECIFIER)) {
      const path = normalize(join(dirname(file), target));
      if (!sources.has(path)) sources.set(path, '');
    }
  }
  return [...sources.values()].join('');
}

let failed = false;
for (const [entry, budget] of Object.entries(GZIP_BUDGETS)) {
  const size = gzipSync(reachedFrom(entry)).length;
  console.log(`${entry.padEnd(22)}${String(size).padStart(6)} / ${budget} B gzip`);
  if (size <= budget) continue;
  failed = true;
  console.error(`${entry} is ${size - budget} B over its gzip budget`);
}
process.exit(failed ? 1 : 0);
