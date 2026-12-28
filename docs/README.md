# Documentation

New to `problemist`? Read [Getting started](./getting-started.md), then [Core concepts](./concepts.md). After that, pick the guide for your task.

## Start here

| Page | What you learn |
| --- | --- |
| [Getting started](./getting-started.md) | Install the package and write a first program |
| [Core concepts](./concepts.md) | Notations, boards, positions and errors |
| [Troubleshooting](./troubleshooting.md) | Fix common problems |
| [Upgrading](./upgrading.md) | Move to a newer version |

## Guides

Each guide solves one task from start to finish.

| Guide | Task |
| --- | --- |
| [Rendering diagrams](./guides/rendering-diagrams.md) | Draw a position as SVG, with themes, coordinates and arrows |
| [Editing positions](./guides/editing-positions.md) | Read a position, change it and write it back |
| [Playing moves](./guides/playing-moves.md) | Play legal moves and build an interactive board |
| [Fairy positions](./guides/fairy-positions.md) | Place fairy pieces and make twins |
| [Popeye problems](./guides/popeye-problems.md) | Read, change, translate and solve problems |
| [Reading PGN](./guides/reading-pgn.md) | Walk through games and variations |
| [Print-ready images](./guides/export-pipeline.md) | Get PNG or JPEG files at the right print size |
| [LaTeX export](./guides/latex-export.md) | Typeset diagrams and whole collections |

## Reference

One page per topic. Together they describe every export of the package.

| Page | Import | Content |
| --- | --- | --- |
| [FEN](./reference/fen.md) | `problemist` | Reading, writing and validation |
| [Boards](./reference/boards.md) | `problemist` | Editing, drag and drop, coordinates |
| [Diagrams](./reference/diagrams.md) | `problemist` | SVG boards, annotations, themes |
| [Images and print sizes](./reference/images.md) | `problemist` | DPI and image dimensions |
| [Legal moves](./reference/rules.md) | `problemist/rules` | Moves, SAN, UCI, supported fairy pieces |
| [Fairy pieces and boards](./reference/fairy.md) | `problemist/fairy` | Fairy FEN, piece names, transforms |
| [Popeye problems](./reference/popeye.md) | `problemist/popeye` | Documents, captions, keywords, solving |
| [PGN games](./reference/pgn.md) | `problemist/pgn` | Games with variations |
| [LaTeX](./reference/latex.md) | `problemist/latex` | Diagrams and collections |

## For contributors

- [Contributing](../CONTRIBUTING.md): set up the project and open a pull request
- [Architecture](./architecture/overview.md): modules, layers and build
- [Publishing](../PUBLISHING.md): how a release is made
- [Roadmap](../ROADMAP.md): what is planned

The test suite runs every TypeScript example in the README, the guides and the reference, and checks the results they show.
