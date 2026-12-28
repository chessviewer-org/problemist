import { globSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path/posix';

process.chdir(new URL('..', import.meta.url).pathname);

const MAX_LINES = 200;
const LAYERS = [
  ['core/'],
  ['fen/'],
  ['board/', 'diagram/', 'image/'],
  ['fairy/'],
  ['popeye/vocabulary/', 'popeye/translation/', 'popeye/document/'],
  ['position/'],
  ['rules/'],
  ['popeye/problem/', 'popeye/solver/'],
  ['pgn/', 'latex/'],
];
const FORBIDDEN = [
  [/(?:[:<|&,(]\s*|\bas\s+)any\b/, 'uses any'],
  [/@ts-(?:ignore|expect-error|nocheck)/, 'silences the compiler'],
  [/\bas unknown as\b/, 'forces a type'],
  [/^export \*/m, 'uses export *'],
  [/^export default/m, 'has a default export'],
];
const SPECIFIER = /\b(?:from|import)\s*\(?\s*'(\.[^']+)'/g;

const read = (file) => readFileSync(file, 'utf8');
const manifest = JSON.parse(read('package.json'));
const entries = new Set(
  Object.values(manifest.exports)
    .filter((target) => typeof target !== 'string')
    .map(({ default: file }) => file.replace(/^\.\/dist\//, '').replace(/\.js$/, '.ts')),
);
const sources = globSync('**/*.ts', { cwd: 'src' }).sort();
const graph = new Map(
  sources.map((file) => [
    file,
    [...read(join('src', file)).matchAll(SPECIFIER)].map(([, target]) => normalize(join(dirname(file), target))),
  ]),
);
const errors = [];

for (const file of globSync('{src,tests,scripts,examples}/**/*.{ts,mjs}')) {
  const lines = read(file).trimEnd().split('\n').length;
  if (lines > MAX_LINES) errors.push(`${file} has ${lines} lines; the limit is ${MAX_LINES}`);
}

for (const file of sources)
  for (const [pattern, problem] of FORBIDDEN)
    if (pattern.test(read(join('src', file)))) errors.push(`src/${file} ${problem}`);

const layerOf = (file) => LAYERS.findIndex((folders) => folders.some((folder) => file.startsWith(folder)));

for (const [file, targets] of graph) {
  if (!entries.has(file) && layerOf(file) < 0) errors.push(`src/${file} belongs to no layer`);
  for (const target of targets) {
    if (entries.has(target)) errors.push(`src/${file} imports the entry point ${target}`);
    if (entries.has(file)) continue;
    const step = layerOf(target) - layerOf(file);
    const sameFolder = file.split('/')[0] === target.split('/')[0];
    if (step > 0 || (step === 0 && !sameFolder)) errors.push(`src/${file} may not import ${target}`);
  }
}

const finished = new Set();
const visit = (file, path) => {
  if (path.includes(file)) return errors.push(`import cycle: ${[...path.slice(path.indexOf(file)), file].join(' → ')}`);
  if (finished.has(file)) return;
  for (const target of graph.get(file) ?? []) visit(target, [...path, file]);
  finished.add(file);
};
for (const file of sources) visit(file, []);

const reached = new Set(entries);
for (const file of reached) for (const target of graph.get(file) ?? []) reached.add(target);
for (const file of sources) if (!reached.has(file)) errors.push(`src/${file} is not used by any entry point`);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`${sources.length} modules: layers, cycles, file length and type safety are fine`);
