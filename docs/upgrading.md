# Upgrading

Until 1.0 a minor version, such as 0.2.0, may contain breaking changes. A caret range such as `^0.1.1` does not install it, so you choose when to upgrade. The [changelog](../CHANGELOG.md) lists every change.

## From 0.1 to 0.2

```bash
npm install problemist@^0.2.0
```

No import path and no existing export changes. Check two things:

**Node.js version.** You need 20.19 or later; 0.1 accepted 20.0.

**CommonJS files.** The package now contains only ES modules, and the `dist/**/*.cjs` files are gone.

- `import … from 'problemist'` works as before.
- `require('problemist')` works as before.
- A path that names a file, such as `problemist/dist/index.cjs`, never was public and no longer exists. Use an entry point.
- Tools that replace Node.js's `require`, such as Jest, may need a setting. See [Troubleshooting](./troubleshooting.md#jest-cannot-load-the-package).

**Shorter code.** `readPosition` replaces two calls:

```ts
import { parseFEN } from 'problemist/fairy';
import { positionFromFen, readPosition } from 'problemist/rules';

const fen = '8/2K5/8/8/8/8/2Q5/2N2k2 w - - 0 1';

const before = positionFromFen(parseFEN(fen), fen);
const after = readPosition(fen);
after.board[1][2]; // → 'K'
```

**Two fixes can change results.** `describeBoardPosition(board, true)` now names the correct squares, and `readProblem` throws when its JSON is not a list of commands.

## From `@chessviewer-org/chess-viewer`

`problemist` continues that package.

1. Install `problemist` and change the import name.
2. Import the LaTeX functions from `problemist/latex`.
3. Keep your own copy of the helpers that were removed because they belong in an application: history entries, `createBoard`, the piece image set catalogues, HSV conversion, `safeJSONParse`, `sanitizeFileName`, `sanitizeInput` and `isRecord`.
