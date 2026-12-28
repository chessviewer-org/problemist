import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const result = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json'], { encoding: 'utf8' }));
const pack = Array.isArray(result) ? result[0] : Object.values(result)[0];
const packed = new Set(pack.files.map((file) => file.path));

const required = new Set(['README.md', 'LICENSE', 'THIRD_PARTY_NOTICES.md', 'package.json']);
for (const target of Object.values(manifest.exports))
  for (const file of typeof target === 'string' ? [target] : Object.values(target)) required.add(file.replace(/^\.\//, ''));

const MAX_PACKED_BYTES = 110_000;
const ALLOWED = /^(?:package\.json|README\.md|CHANGELOG\.md|LICENSE|THIRD_PARTY_NOTICES\.md|dist\/.+\.(?:js|d\.ts))$/;

const errors = [
  ...[...required].filter((file) => !packed.has(file)).map((file) => `missing: ${file}`),
  ...[...packed].filter((file) => !ALLOWED.test(file)).map((file) => `unexpected: ${file}`),
  ...[...packed]
    .filter((file) => file.endsWith('.js') && !packed.has(file.replace(/\.js$/, '.d.ts')))
    .map((file) => `no declarations: ${file}`),
];
if (pack.size > MAX_PACKED_BYTES) errors.push(`tarball is ${pack.size} B, over the ${MAX_PACKED_BYTES} B budget`);
if (Object.keys(manifest.dependencies ?? {}).length) errors.push('runtime dependencies are not allowed');

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`${pack.name}@${pack.version}: ${packed.size} files, ${pack.size} B packed, contents as expected`);
