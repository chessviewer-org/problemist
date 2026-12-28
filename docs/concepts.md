# Core concepts

Four ideas are the same in the whole package. When you know them, the reference pages are quick to read.

## Three notations

A position is always a string that you can store, and it can have one of three forms:

| Notation | Example | Can hold |
| --- | --- | --- |
| FEN | `8/2K5/8/8/8/8/2Q5/2N2k2 w - - 0 1` | Orthodox pieces |
| Fairy FEN | `-B7/1*1B6/8/8/8/8/8/8 w - - 0 1` | Also neutral and turned pieces, and diagram marks |
| Popeye | `BeginProblem … EndProblem` | Also named fairy pieces, the stipulation, conditions, twins and credits |

The root entry reads only FEN. The other entries detect the notation, except where a page says otherwise:

```ts
import { isFairyFEN, parseFEN } from 'problemist/fairy';

isFairyFEN('8/2K5/8/8/8/8/2Q5/2N2k2 w - - 0 1'); // → false
isFairyFEN('-B7/8/8/8/8/8/8/8 w - - 0 1'); // → true
parseFEN('BeginProblem\nPieces White Kd8 Gc6 Black Ka8\nEndProblem')[2][2]; // → 'w@G'
```

`parseFEN`, `boardToFEN`, `validateFEN` and a few others exist in both `problemist` and `problemist/fairy`. The fairy versions accept all three notations. The root versions are smaller.

## Boards

A board is an 8 × 8 array of strings. Row 0 is rank 8 and column 0 is the a-file, so `board[0][0]` is a8 and `board[7][4]` is e1.

```ts
import { indicesToSquare, parseFEN, squareToIndices } from 'problemist';

const board = parseFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');
board[7][4]; // → 'K'
squareToIndices('e1'); // → [7, 4]
indicesToSquare(0, 0); // → 'a8'
```

An empty square is `''` and an orthodox piece is its FEN letter. [Board cells](./reference/fairy.md#board-cells) lists the codes of fairy pieces.

## Boards and positions

A board knows only where the pieces are. A `Position` from `problemist/rules` also has the side to move, castling rights, the en passant square and the move counters, so it can answer which moves are legal.

| You want to | Use |
| --- | --- |
| Place pieces freely, as in an editor | A board and the [board functions](./reference/boards.md) |
| Follow the rules of chess | A `Position` and [`problemist/rules`](./reference/rules.md) |

## Values do not change

Functions return new boards and positions and leave their input alone. You can keep every earlier position for undo, and compare by reference in a UI framework. The only exceptions are `parsePieces` and `parseForsyth`, which fill the board you pass.

## Errors

Functions that read text throw an `Error` whose message names the problem. The FEN readers throw `FENParseError`, so you can tell bad input from other failures:

```ts
import { FENParseError, parseFEN } from 'problemist';

function readBoard(text: string) {
  try {
    return parseFEN(text);
  } catch (error) {
    if (error instanceof FENParseError) return null;
    throw error;
  }
}

readBoard('8/8/8'); // → null
```

For a form, validate first and show the message:

```ts
import { validateFENDetailed } from 'problemist';

validateFENDetailed('8/8/8/8/8/8/8/8 x - - 0 1');
// → { isValid: false, errorMessage: "Error: Active color must be 'w' (white) or 'b' (black)." }
```

Lookups that can fail in normal use, such as `getBoardTheme`, `squareToIndices` or `parseUciMove`, return `null` or `undefined` instead.
