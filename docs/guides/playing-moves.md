# Playing moves

`problemist/rules` knows which moves are legal. This guide plays moves, detects the end of a game and connects the rules to an interactive board. The [reference](../reference/rules.md) lists every function.

## List and play moves

```ts
import { legalMoves, parseUciMove, play, positionFen, readPosition, sanMove } from 'problemist/rules';

let position = readPosition('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
const played = [];

for (const uci of ['e2e4', 'e7e5', 'g1f3']) {
  const move = parseUciMove(position, uci)!;
  played.push(sanMove(position, move));
  position = play(position, move);
}

played; // → ['e4', 'e5', 'Nf3']
positionFen(position);
// → 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2'
legalMoves(position).length; // → 29
```

`parseUciMove` returns `undefined` for an illegal move, so check its result when the input comes from a user. `play` does not check the move again.

## Detect checkmate and stalemate

A side without a legal move is in checkmate when its king is attacked, and in stalemate otherwise:

```ts
import { inCheck, legalMoves, readPosition } from 'problemist/rules';

function outcome(fen: string) {
  const position = readPosition(fen);
  if (legalMoves(position).length > 0) return 'open';
  return inCheck(position, position.turn) ? 'checkmate' : 'stalemate';
}

outcome('r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4'); // → 'checkmate'
outcome('k7/2Q5/1K6/8/8/8/8/8 b - - 0 1'); // → 'stalemate'
```

The package does not track repetition. The fifty-move rule follows from `position.halfmove`.

## Build an interactive board

A board needs two answers: where can this piece go, and what happens when it goes there. Keep the position as a string, and use rows and columns for squares.

```ts
import { parseFEN, serializePosition } from 'problemist/fairy';
import { boardMove, moveDestinations } from 'problemist/rules';

const fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const board = parseFEN(fen);

moveDestinations(board, fen, 6, 4);
// → [{ to: [5, 4], capture: false }, { to: [4, 4], capture: false }]

const result = boardMove(fen, board, [6, 4], [4, 4]);
result.text; // → 'e4'
serializePosition(result.board, result);
// → 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1'
```

`boardMove` has three kinds of result:

| Result | Meaning | What to do |
| --- | --- | --- |
| An object | The move is legal | Show `board`, store the new position and play `animation` |
| `null` | The move is illegal | Put the piece back |
| `'free'` | The rules cannot judge the piece or the problem's conditions | Decide yourself; an editor usually allows the move |

To find the square under the pointer, use `pointToSquare` and `squareToIndices` from the [board functions](../reference/boards.md#drag-drop-and-click).

## Let the user choose a promotion

`boardMove` promotes to a queen. To offer a choice, look for the promotions among the legal moves:

```ts
import { legalMoves, play, positionFen, readPosition } from 'problemist/rules';

const position = readPosition('8/P6k/8/8/8/8/8/K7 w - - 0 1');
const promotions = legalMoves(position).filter((move) => move.promotion);
promotions.map((move) => move.promotion).sort(); // → ['b', 'n', 'q', 'r']

const knight = promotions.find((move) => move.promotion === 'n')!;
positionFen(play(position, knight)); // → 'N7/7k/8/8/8/8/8/K7 b - - 0 1'
```

## Move fairy pieces

Common fairy pieces work without extra code. Here a grasshopper is one of the movers:

```ts
import { legalMoves, readPosition, sanMove } from 'problemist/rules';

const position = readPosition(`BeginProblem
Pieces White Kd8 Gc6 Sa6 Black Ka8 Pa2
EndProblem`);

legalMoves(position).map((move) => sanMove(position, move));
// → ['Kd7', 'Kc8', 'Ke8', 'Kc7', 'Ke7', 'Nc7+', 'Nc5', 'Nb8', 'Nb4']
```

The grasshopper has no move here, because no line from c6 has a piece to jump over with a free square behind it. The reference lists the [supported pieces](../reference/rules.md#supported-fairy-pieces).
