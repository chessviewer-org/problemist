# Reading PGN

`problemist/pgn` turns PGN text into a tree of moves. Every move is replayed by the rules, so each node has the full position. The [reference](../reference/pgn.md) lists the types and limits.

## List the games

```ts
import { parsePgnGames } from 'problemist/pgn';

const games = parsePgnGames(`[White "Morphy"]
[Black "Allies"]
[Result "1-0"]

1.e4 e5 2.Nf3 d6 3.d4 Bg4 1-0`);

games.map((game) => `${game.headers.get('White')} – ${game.headers.get('Black')}: ${game.result}`);
// → ['Morphy – Allies: 1-0']
```

## Follow the main line

The first child of a node is the main line:

```ts
import { parsePgnGames } from 'problemist/pgn';
import { positionFen } from 'problemist/rules';

const [game] = parsePgnGames('1.e4 e5 2.Nf3 d6 3.d4 *');
const moves = [];
let node = game.root;

while (node.children[0]) {
  node = node.children[0];
  moves.push(node.san);
}

moves; // → ['e4', 'e5', 'Nf3', 'd6', 'd4']
positionFen(node.position);
// → 'rnbqkbnr/ppp2ppp/3p4/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq d3 0 3'
```

## Show variations and comments

The other children are variations. `parent` leads back, which is what a "previous move" button needs:

```ts
import { parsePgnGames, pgnContinuation } from 'problemist/pgn';

const [game] = parsePgnGames('1.e4 e5 {solid} (1...c5 2.Nf3) 2.Nf3 *');
const first = game.root.children[0];

first.children.map((node) => node.san); // → ['e5', 'c5']
first.children[0].comments; // → ['solid']
first.children[0].parent === first; // → true
pgnContinuation(first.children[1]); // → '2. Nf3'
```

## Handle a bad file

`parsePgnGames` checks the whole text and throws at the first mistake:

```ts
import { parsePgnGames } from 'problemist/pgn';

function pgnError(text: string) {
  try {
    parsePgnGames(text);
    return '';
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

pgnError('1.e4 e5 2.Ke3 *'); // → 'Illegal or ambiguous PGN move: Ke3'
```

One bad game rejects the whole input. To import a large collection and skip bad games, split the file yourself and parse each game on its own.
