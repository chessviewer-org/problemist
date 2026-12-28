# Getting started

This page takes you from installation to a small program that reads a problem, plays a move and draws the board.

## Install

```bash
npm install problemist
```

You need Node.js 20.19 or later, or a browser that supports ES2022. The package has no dependencies and includes its TypeScript types.

## Import what you need

The package has six entry points. Import from the one that has your function:

| Import | Use it for |
| --- | --- |
| `problemist` | Ordinary FEN, board editing, SVG diagrams and image DPI |
| `problemist/rules` | Legal moves, SAN and UCI |
| `problemist/fairy` | Fairy pieces, Fairy FEN and board transforms |
| `problemist/popeye` | Popeye problems |
| `problemist/pgn` | PGN games |
| `problemist/latex` | LaTeX diagrams and collections |

Bundlers such as Vite, Rollup, webpack and esbuild leave out everything you do not import.

## Read a position

`readPosition` accepts a FEN, a Fairy FEN or a Popeye problem:

```ts
import { legalMoves, readPosition, sanMove } from 'problemist/rules';

const position = readPosition('8/2K5/8/8/8/8/2Q5/2N2k2 b - - 0 1');
position.turn; // → 'b'
legalMoves(position).map((move) => sanMove(position, move)); // → ['Ke1', 'Kg1']
```

## Play a move

Functions never change what you give them. `play` returns a new position:

```ts
import { parseUciMove, play, positionFen, readPosition } from 'problemist/rules';

const position = readPosition('8/2K5/8/8/8/8/2Q5/2N2k2 w - - 0 1');
const move = parseUciMove(position, 'c2h2')!;

positionFen(play(position, move));
// → '8/2K5/8/8/8/8/7Q/2N2k2 b - - 1 1'
```

## Draw the board

`generateDiagram` returns SVG text. Write it to a file or put it in a page:

```ts
import { generateDiagram } from 'problemist';

const svg = generateDiagram({
  fen: '8/2K5/8/8/8/8/7Q/2N2k2',
  showCoords: true,
  annotations: { arrows: [{ from: 'c2', to: 'h2' }] },
});
// → <svg xmlns="http://www.w3.org/2000/svg"…</svg>
```

## Other ways to load the package

**CommonJS.** `require` works, because Node.js 20.19 and later can load ES modules:

```js
const { legalMoves, readPosition } = require('problemist/rules');
```

**A browser without a bundler.** Load the modules from a CDN and fix the version:

```html
<script type="module">
  import { generateDiagram } from 'https://cdn.jsdelivr.net/npm/problemist@0.2.0/dist/index.js';

  document.body.innerHTML = generateDiagram({ fen: '8/2K5/8/8/8/8/2Q5/2N2k2' });
</script>
```

**TypeScript.** Set `moduleResolution` to `bundler`, `node16` or `nodenext`, so that TypeScript finds the entry points.

## Next steps

- [Core concepts](./concepts.md) explains notations, boards and errors.
- The [guides](./README.md#guides) each solve one task.
- The [`examples/`](../examples/README.md) folder has complete programs.
