# Fairy positions

This guide places fairy pieces, saves the position, makes twins and draws the result. The [reference](../reference/fairy.md) lists every function and cell code.

## Place a fairy piece

`namedCell` makes the board cell for a Popeye piece code. Put it on a board like any other piece:

```ts
import { cellName, namedCell, parseFEN, serializePosition } from 'problemist/fairy';

const board = parseFEN('k2K4/8/N7/8/8/8/p7/8');
board[2][2] = namedCell('w', 'G');

cellName(board[2][2]); // → 'white Grasshopper'
serializePosition(board);
// → BeginProblem…Gc6…EndProblem
```

`serializePosition` writes FEN when it can and Popeye text when the board has named pieces, so you can store any board with one function.

## Find a piece

`FAIRY_WALKS` has all 162 Popeye pieces with their code and English name:

```ts
import { FAIRY_WALKS } from 'problemist/fairy';

FAIRY_WALKS.find(({ name }) => name === 'Nightrider')?.code; // → 'N'
```

`FAIRY_FAMILIES` groups the same codes as leapers, riders, hoppers and so on, which suits a menu.

## Neutral and turned pieces

A neutral piece belongs to both sides. A turned piece is a drawing, often used to stand for a fairy piece in print. Fairy FEN writes them as `-` and `*1` to `*3`:

```ts
import { boardToFEN, cellName, parseFEN } from 'problemist/fairy';

const board = parseFEN('-Q7/1*2q6/8/8/8/8/8/8');
board[0][0]; // → 'nQ'
board[1][1]; // → 'bQ180'
boardToFEN(board); // → '-Q7/1*2q6/8/8/8/8/8/8'
```

## Make a twin

The transforms cover Popeye's mirror, rotate, shift and colour twins, and keep fairy pieces intact:

```ts
import { boardToFEN, canShift, mirrorBoard, parseFEN, shiftBoard } from 'problemist/fairy';

const board = parseFEN('8/2K5/8/8/8/8/2Q5/2N2k2');
boardToFEN(mirrorBoard(board)); // → '8/5K2/8/8/8/8/5Q2/2k2N2'
canShift(board, 'down'); // → false
boardToFEN(shiftBoard(board, 'right')); // → '8/3K4/8/8/8/8/3Q4/3N2k1'
```

## Draw a fairy position

`generateDiagram` draws orthodox pieces only. There are two ways to publish a fairy position:

- **LaTeX:** `generatePositionLatex` with the `diagram` package prints fairy pieces as turned pieces and names them under the board. See [LaTeX export](./latex-export.md).
- **SVG:** draw the board first and add the fairy pieces on top. [`examples/fairy-diagram.ts`](../../examples/fairy-diagram.ts) is a complete program.

For a piece without a glyph, `fairyLetterSVG` and `fairyDiscSVG` draw its code as letters.
