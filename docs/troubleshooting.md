# Troubleshooting

## TypeScript cannot find `problemist/rules`

The older `node` module resolution does not read the entry points of a package. Set one of these in `tsconfig.json`:

```json
{ "compilerOptions": { "module": "preserve", "moduleResolution": "bundler" } }
```

Use `"module": "nodenext"` instead for a Node.js program without a bundler.

## `require` throws `ERR_REQUIRE_ESM`

Your Node.js version cannot load ES modules with `require`. Update to 20.19 or later, or use `import`.

## Jest cannot load the package

Jest loads packages as CommonJS by default and stops with `Cannot use import statement outside a module` or a similar message. Turn on [Jest's ES module support](https://jestjs.io/docs/ecmascript-modules), or let your Jest transform process `problemist`. Vitest and the Node.js test runner need no setting.

## A FEN is rejected

- `parseFEN` from `problemist` reads only orthodox pieces. For fairy pieces import it from `problemist/fairy`.
- `validateFENDetailed` needs all six fields. `normalizeFEN` adds the missing ones.

```ts
import { normalizeFEN, validateFENDetailed } from 'problemist';

const placement = '8/2K5/8/8/8/8/2Q5/2N2k2';
validateFENDetailed(placement).isValid; // → false
validateFENDetailed(normalizeFEN(placement)).isValid; // → true
```

## A fairy piece has no legal moves

The rules know the pieces in [this list](./reference/rules.md#supported-fairy-pieces). Other pieces, all conditions and piece attributes need the Popeye solver. A turned piece such as `wB90` is only a drawing.

`boardMove` returns `'free'` when it cannot judge a move, so that an editor can still allow it.

## `generateDiagram` rejects a fairy position

It draws orthodox pieces. See [Draw a fairy position](./guides/fairy-positions.md#draw-a-fairy-position) for the two alternatives.

## A printed image has the wrong size

The file has no resolution. Write one with `changeDPI`, as [Print-ready images](./guides/export-pipeline.md#3-write-the-resolution) shows.

## Something else

Ask in [Discussions](https://github.com/chessviewer-org/problemist/discussions), or open an [issue](https://github.com/chessviewer-org/problemist/issues) with the input, the result and the version. Report a security problem as [the security policy](../SECURITY.md) describes.
