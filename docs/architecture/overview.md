# Architecture overview

## Design principles

1. **Zero runtime dependencies.** Everything needed at runtime is implemented
   in-tree. This keeps the install footprint tiny and the supply chain minimal.
2. **Universal.** Code runs unchanged in Node.js and the browser. The core uses
   only standard primitives (`Uint8Array`, `ArrayBuffer`, `Blob`) — no `fs`,
   `Buffer`, `document`, or `window`.
3. **Pure and immutable.** Board operations return new values instead of
   mutating their inputs, making them safe to compose and easy to test.
4. **Typed public surface.** Every export carries explicit types; consumers get
   full IntelliSense with no `@types/*` package.

## Scope

`problemist` covers what a chess problem composer, editor or solver front end needs:
positions in orthodox and fairy notation, the rules that decide which moves exist,
Popeye problem documents and solver input and output, PGN, and publication as SVG,
images and LaTeX. Application concerns stay in the application: storage and history,
DOM widgets, asset catalogues such as piece image sets, and generic JSON or file-name
helpers.

## Module map

| Folder | Responsibility | Entry |
| ------ | -------------- | ----- |
| `core/` | FEN constants and board themes, square coordinates, the `BoardCell` model, hex colour validation and memoisation. | root |
| `fen/` | Orthodox FEN placement parsing and validation, and the six-field FEN record. | root |
| `board/` | Pure board operations and framework-free click, drag and palette-drop logic. | root |
| `diagram/` | Self-contained SVG diagrams, annotations, hatched squares and halos, inline pieces, themes and contrast. | root |
| `image/` | PNG and JPEG dimensions, physical print size, DPI metadata and export quality presets. | root |
| `fairy/` | Fairy walk catalogue, named cells, diagram symbols and glyphs, and board transforms. | `/fairy` |
| `position/` | Reads and writes a position in any supported notation: FEN, FFEN or Popeye. | `/fairy` |
| `rules/` | Legal moves for orthodox and fairy walks, SAN, UCI, legality and move animation. | `/rules` |
| `popeye/` | Popeye documents, vocabulary, grammar, translation, captions, problem fields and solver input and output. | `/popeye` |
| `pgn/` | PGN games replayed through the rules engine. | `/pgn` |
| `latex/` | LaTeX for `skak`, `chessboard` and `diagram`, documents, and fairy diagrams with stand-in glyphs. | `/latex` |

Each entry's `index.ts` is the only file that defines its public surface.

## Layers

A module imports only from its own folder or from a lower layer, and import cycles are
not allowed. From the bottom up:

1. `core/`
2. `fen/`
3. `board/`, `diagram/`, `image/`
4. `fairy/`
5. Popeye notation: `popeye/vocabulary/`, `popeye/translation/`, `popeye/document/`
6. `position/`
7. `rules/`
8. Popeye applications: `popeye/problem/`, `popeye/solver/`
9. `pgn/`, `latex/`

Entry files only re-export, so they may reach any layer; no module may import them.
Every other import points at the module that defines the symbol; there are no internal
barrel files.

## Build pipeline

- **Compiler:** `tsc` alone emits one ES module and one declaration file per source
  file. There is no bundler: with `sideEffects: false`, the application's own
  bundler drops every module it does not reach.
- **Entries:** `problemist` plus the subpaths `/rules`, `/fairy`, `/popeye`, `/pgn`
  and `/latex`, so applications load only the domains they use.
- **Package exports:** the `exports` map in `package.json` resolves the
  `types` and `default` conditions. Node.js 20.19 and later can `require` the ES modules.
- **Sources:** relative imports use `.ts` specifiers; `tsc` rewrites them to `.js`
  (`rewriteRelativeImportExtensions`), so Node.js runs the sources directly.
- **Tests:** `scripts/test.mjs` runs every `tests/**/*.test.ts` file with the Node.js
  test runner and its native TypeScript support, in UTC and en-US, and enforces
  line, branch and function coverage gates with `--coverage`. Move generation is
  verified against published perft counts.
- **Package checks:** `npm run smoke` loads every subpath of the `exports` map with
  `import` and `require` and exercises it; `npm run check:source` enforces the layers
  above, a 200-line limit per file and a ban on `any`; `npm run check:size` enforces
  the gzip budget of each entry; `npm run check:package` verifies that every export
  target is in the packed tarball. CI runs all of them, and runs the built package on Node 20.
- **Release:** `semantic-release` computes the version from Conventional
  Commits, updates the changelog, publishes to npm over OIDC, and cuts a GitHub
  Release.
