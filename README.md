# problemist

**A TypeScript toolkit for chess problems.** Read and write fairy positions and Popeye problems, generate legal moves, and publish diagrams as SVG or LaTeX.

[![npm version](https://img.shields.io/npm/v/problemist)](https://www.npmjs.com/package/problemist)
[![CI](https://github.com/chessviewer-org/problemist/actions/workflows/ci.yml/badge.svg)](https://github.com/chessviewer-org/problemist/actions/workflows/ci.yml)
[![types](https://img.shields.io/npm/types/problemist)](https://www.npmjs.com/package/problemist)
[![license](https://img.shields.io/npm/l/problemist)](LICENSE)

<p align="center">
  <img src="https://raw.githubusercontent.com/chessviewer-org/problemist/main/assets/fairy-problem.svg" width="320" alt="White king d8, grasshopper c6 and knight a6 against black king a8 and pawn a2">
  <br>
  <em>Helpmate in 2. The inverted queen on c6 is a grasshopper.</em>
</p>

- **Made for composers:** 162 fairy pieces, conditions, twins and captions, in Popeye's own notation.
- **Correct:** move generation matches published perft counts, and every example in the documentation is tested.
- **Light:** no dependencies. A bundler keeps only what you import; `legalMoves` is about 4 KB gzipped.
- **Runs anywhere:** Node.js and browsers, with TypeScript types included.

## Install

```bash
npm install problemist
```

## Quick start

Generate legal moves:

```ts
import { legalMoves, readPosition } from 'problemist/rules';

const position = readPosition('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
legalMoves(position).length; // → 20
```

Draw a diagram as an SVG string:

```ts
import { generateDiagram } from 'problemist';

const svg = generateDiagram({ fen: '8/2K5/8/8/8/8/2Q5/2N2k2', showCoords: true });
```

Caption and translate a fairy problem:

```ts
import { compositionCaption, translatePopeye } from 'problemist/popeye';

const problem = `BeginProblem
Pieces White Kd8 Gc6 Sa6 Black Ka8 Pa2
Stipulation h#2
EndProblem`;

compositionCaption(problem); // → ['h#2 (3+2)', 'Grasshopper (G): c6']
translatePopeye(problem, 'de');
// → AnfangProblem
//   Steine Weiss Kd8 Gc6 Sa6 Schwarz Ka8 Ba2
//   Forderung h#2
//   EndeProblem
```

## Documentation

**[Getting started](docs/getting-started.md)** covers installation and your first program. The [documentation index](docs/README.md) lists every page.

| Import | What it does | Guide | Reference |
| --- | --- | --- | --- |
| `problemist` | FEN, board editing, SVG diagrams, image DPI | [Diagrams](docs/guides/rendering-diagrams.md), [editing](docs/guides/editing-positions.md) | [FEN](docs/reference/fen.md), [boards](docs/reference/boards.md), [diagrams](docs/reference/diagrams.md), [images](docs/reference/images.md) |
| `problemist/rules` | Legal moves, SAN and UCI | [Playing moves](docs/guides/playing-moves.md) | [Rules](docs/reference/rules.md) |
| `problemist/fairy` | Fairy pieces, Fairy FEN, board transforms | [Fairy positions](docs/guides/fairy-positions.md) | [Fairy](docs/reference/fairy.md) |
| `problemist/popeye` | Popeye problems, translation, solver input and output | [Popeye problems](docs/guides/popeye-problems.md) | [Popeye](docs/reference/popeye.md) |
| `problemist/pgn` | PGN games with comments and variations | [Reading PGN](docs/guides/reading-pgn.md) | [PGN](docs/reference/pgn.md) |
| `problemist/latex` | Printed diagrams and collections | [LaTeX export](docs/guides/latex-export.md) | [LaTeX](docs/reference/latex.md) |

The Popeye solver is a separate program and is not included.

## Requirements

Node.js 20.19 or later, or a browser that supports ES2022. The package contains ES modules, and `require('problemist')` works too. Until 1.0 a minor version may contain breaking changes; see [Upgrading](docs/upgrading.md) and the [changelog](CHANGELOG.md).

## Help

Ask a question in [Discussions](https://github.com/chessviewer-org/problemist/discussions) or report a bug in [Issues](https://github.com/chessviewer-org/problemist/issues). To work on the package, read [Contributing](CONTRIBUTING.md).

## License

[AGPL-3.0-only](LICENSE). If you distribute a program that includes `problemist`, or let people use one over a network, the licence asks you to offer them the program's source code. The chess pieces are by Cburnett; see the [third-party notices](THIRD_PARTY_NOTICES.md).
