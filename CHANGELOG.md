# Changelog

All notable changes to `problemist` are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning follows [Semantic Versioning](https://semver.org/).

## [0.2.1](https://github.com/chessviewer-org/problemist/compare/v0.2.0...v0.2.1) (2027-01-02)

### Bug Fixes

* **image:** read the size of a JPEG with fill bytes ([#70](https://github.com/chessviewer-org/problemist/issues/70)) ([b2f3187](https://github.com/chessviewer-org/problemist/commit/b2f318732e0db755404a2b1c0453a15b434e7554))
* **latex:** count fairy pieces drawn as field text ([#66](https://github.com/chessviewer-org/problemist/issues/66)) ([6cc0c10](https://github.com/chessviewer-org/problemist/commit/6cc0c1011675d7ea4928af9a159d572b15938e89))
* **latex:** print the caption with the diagram package ([#68](https://github.com/chessviewer-org/problemist/issues/68)) ([1e27d43](https://github.com/chessviewer-org/problemist/commit/1e27d430685547dd335bb144f30c2f286037b7bc))
* **latex:** take an empty stipulation from the Popeye problem ([#69](https://github.com/chessviewer-org/problemist/issues/69)) ([ae176da](https://github.com/chessviewer-org/problemist/commit/ae176da78df0ad1d2c607e7a15e48e129e8ebeb3))
* **latex:** write one remark for a fairy diagram ([#67](https://github.com/chessviewer-org/problemist/issues/67)) ([028d727](https://github.com/chessviewer-org/problemist/commit/028d72712a21d2d17772fa98e79789b5f52d52fd))

### Documentation

* rewrite the README and add task guides for package users ([#65](https://github.com/chessviewer-org/problemist/issues/65)) ([5f2f9d5](https://github.com/chessviewer-org/problemist/commit/5f2f9d581c21b644aed9eb8a95361d31d573de31))

### Tests

* check every LaTeX field, random positions and the solver output ([#71](https://github.com/chessviewer-org/problemist/issues/71)) ([c173ab5](https://github.com/chessviewer-org/problemist/commit/c173ab58e8a170ae5159e5e02ba7b1bcdb405e14))

## [0.2.0](https://github.com/chessviewer-org/problemist/compare/v0.1.1...v0.2.0) (2026-12-28)

`problemist` now ships as plain ES modules. Move generation and PGN replay are about nine times faster, and a bundler keeps only what you import. All changes are in [#63](https://github.com/chessviewer-org/problemist/pull/63).

### ⚠ BREAKING CHANGES

* **build:** the CommonJS files (`dist/**/*.cjs`) are no longer published. `import` is unchanged, and `require('problemist')` still works because the supported Node.js versions can load ES modules.
* **build:** the minimum Node.js version is 20.19 instead of 20.0.

To upgrade, use Node.js 20.19 or later. No import path or existing export changes.

### Features

* **rules:** add `readPosition` to open a FEN, a Fairy FEN or a Popeye problem in one call ([27df816](https://github.com/chessviewer-org/problemist/commit/27df8160ac93bd5320bbfb7068e4d291484e3307))

### Bug Fixes

* **popeye:** `readProblem` refuses command lists of the wrong shape ([633cf09](https://github.com/chessviewer-org/problemist/commit/633cf09d32f72b3d72e29bd5cbaefe7a316662a1))
* **fen:** `describeBoardPosition` names the correct squares for a flipped board ([769dde5](https://github.com/chessviewer-org/problemist/commit/769dde5f77c1cca79c13d9ab4788b514e314835a))

### Performance

* speed up move generation, PGN replay and Popeye lookups ([769dde5](https://github.com/chessviewer-org/problemist/commit/769dde5f77c1cca79c13d9ab4788b514e314835a))

| Measured locally | 0.1.1 | 0.2.0 |
| --- | --- | --- |
| `legalMoves`, one middlegame position | 118 µs | 12 µs |
| `boardMove` | 282 µs | 10 µs |
| PGN game, 20 plies | 1768 µs | 180 µs |
| `legalMoves` import, minified and gzipped | 18.3 KB | 4.3 KB |
| `parsePopeye` import, minified and gzipped | 16.6 KB | 12.3 KB |
| npm tarball | 377 KB | 102 KB |

### Refactoring

* give every concern its own module and drop internal barrels ([2cbfd62](https://github.com/chessviewer-org/problemist/commit/2cbfd629e2a8543277f62c639fa8d443201c8978))

### Build, tests and CI

* ship ES modules only and build with `tsc` alone, without `tsup` ([57db03a](https://github.com/chessviewer-org/problemist/commit/57db03a80608e25f237c8b9ea8b963fa74cd083d))
* split the long test files by topic ([25dbc97](https://github.com/chessviewer-org/problemist/commit/25dbc97daf43edc29d850b94c33df1f65565db57))
* enforce module layers, file length, type safety and gzip budgets ([11b3376](https://github.com/chessviewer-org/problemist/commit/11b3376049c6acf3f55c9b40947e0dc4646abb16))
* bump `actions/labeler` from 6.2.0 to 7.0.0 ([#62](https://github.com/chessviewer-org/problemist/pull/62))

## [0.1.1](https://github.com/chessviewer-org/problemist/compare/v0.1.0...v0.1.1) (2026-12-25)

### Bug Fixes

* **rules:** make moves in browsers without array with ([#57](https://github.com/chessviewer-org/problemist/issues/57)) ([8993b2c](https://github.com/chessviewer-org/problemist/commit/8993b2c3dbfc398c49f1036025099d21ba6bf9e1))

### Documentation

* rewrite the package documentation and clarify licensing ([#59](https://github.com/chessviewer-org/problemist/issues/59)) ([494d1ea](https://github.com/chessviewer-org/problemist/commit/494d1ea122f49925382b840e106a7abdf416da75))

### Maintenance

* remove copilot instructions ([#58](https://github.com/chessviewer-org/problemist/issues/58)) ([14c5242](https://github.com/chessviewer-org/problemist/commit/14c52422d23b27bac24c9cc9e588b31c9ba2add1))
* update release tooling, labeler trigger and docs ([#56](https://github.com/chessviewer-org/problemist/issues/56)) ([d7b1bdd](https://github.com/chessviewer-org/problemist/commit/d7b1bdddb1e4778222e42b01fe93747a387dec5f))

## 0.1.0

First release under the name `problemist`, a toolkit for chess problem composers. The
library was previously published as `@chessviewer-org/chess-viewer` (1.0.0 to 1.7.0).

### Features

- `problemist/rules`: perft-verified legal move generation for orthodox and fairy pieces, SAN and UCI, making moves, position legality and move animation.
- `problemist/fairy`: the fairy walk catalogue, named cells, Joost de Heer FFEN, fairy-aware FEN and position parsing, and board transforms (mirrors, turns, shifts and colour swaps).
- `problemist/popeye`: Popeye documents, conditions, options and twins, the keyword grammar, French and German translation, composition captions, problem fields, and solver input and output.
- `problemist/pgn`: PGN games with headers, comments, annotations and variations, replayed through the rules engine.
- `problemist/latex`: LaTeX for `skak`, `chessboard` and `diagram`, including fairy diagrams with stable stand-in glyphs.

### Breaking changes

- LaTeX functions moved from the root to `problemist/latex`.
- Removed application helpers that do not belong to a composer toolkit: history entries, the DOM board (`createBoard`), piece image set catalogues (`PIECE_SETS`, `PIECE_SET_POPULARITY`, `PIECE_MAP`, `getPieceSet`, `pieceSetsByPopularity`), HSV colour conversion, and `safeJSONParse`, `sanitizeFileName`, `sanitizeInput` and `isRecord`.
- `engines.node` is now `>=20`.
