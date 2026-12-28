# Popeye problems

[Popeye](https://github.com/thomas-maeder/popeye) is the standard solver for chess problems, and its input language is the most complete notation for them. This guide reads a problem, changes it, translates it and sends it to the solver. The [reference](../reference/popeye.md) lists every function.

## Read a problem

```ts
import { compositionSummary, parsePopeye, popeyeStipulation } from 'problemist/popeye';

const problem = `BeginProblem
Author Ann Composer
Pieces White Kd8 Gc6 Sa6 Black Ka8 Pa2
Stipulation h#2
EndProblem`;

const { board, commands } = parsePopeye(problem);
board[2][2]; // → 'w@G'
popeyeStipulation(commands)?.value; // → 'h#2'
```

`parsePopeye` accepts English, French and German input with abbreviated keywords, and always returns English keywords. It reads one problem. Split a file first:

```ts
import { popeyeProblems } from 'problemist/popeye';

const file = `BeginProblem
Pieces White Kd8 Gc6 Sa6 Black Ka8 Pa2
Stipulation h#2
NextProblem
Pieces White Kc7 Qc2 Sc1 Black Kf1
Stipulation #2
EndProblem`;

popeyeProblems(file).length; // → 2
```

## Write a problem from a FEN

```ts
import { parseFEN } from 'problemist/fairy';
import { serializePopeye } from 'problemist/popeye';

serializePopeye(parseFEN('8/2K5/8/8/8/8/2Q5/2N2k2'), {
  fenMetadata: 'w - - 0 1',
  commands: [{ keyword: 'stipulation', value: '#2' }],
});
// → BeginProblem
//   stipulation #2
//   Pieces White Kc7 Qc2 Sc1
//   Pieces Black Kf1
//   EndProblem
```

## Edit a problem in a form

`readProblem` turns the commands into form fields, and `applyProblem` checks the fields and writes them back. An error names the field, so you can show the message beside it:

```ts
import { applyProblem, parsePopeye, readProblem } from 'problemist/popeye';

const problem = `BeginProblem
Pieces White Kd8 Gc6 Sa6 Black Ka8 Pa2
Stipulation h#2
EndProblem`;

const fields = readProblem(JSON.stringify(parsePopeye(problem).commands));
fields.stipulation; // → 'h#2'

applyProblem(problem, { ...fields, conditions: 'Circe' }).value;
// → BeginProblem…condition Circe…EndProblem

applyProblem(problem, { ...fields, conditions: 'Nonsense' }).error.field; // → 'conditions'
```

`POPEYE_CONDITIONS` and `POPEYE_OPTIONS` list every condition and option with its syntax, for menus and completion.

## Print a caption

```ts
import { compositionCaption } from 'problemist/popeye';

compositionCaption(`BeginProblem
Author Ann Composer
Pieces White Kd8 Gc6 Sa6 Black Ka8 Pa2
Stipulation h#2
Condition Circe
EndProblem`);
// → ['Ann Composer', 'h#2 (3+2)', 'Circe', 'Grasshopper (G): c6']
```

## Translate

`translatePopeye` changes keywords and piece letters and keeps your layout:

```ts
import { translatePopeye } from 'problemist/popeye';

translatePopeye(`BeginProblem
Pieces White Kd8 Gc6 Sa6 Black Ka8 Pa2
Stipulation h#2
EndProblem`, 'fr');
// → DebutProbleme
//   pieces Blanc Rd8 Sc6 Ca6 Noir Ra8 Pa2
//   enonce h#2
//   FinProbleme
```

## Solve with Popeye

The solver is not part of the package. You run it, as a program or as WebAssembly, and `problemist` prepares the input and reads the output. Here `runPopeye` is your own function:

```ts
import { analysisProblemError, buildAnalysisInput, compositionStipulation, DEFAULT_ANALYSIS_SETTINGS, solutionLines } from 'problemist/popeye';

async function solve(problem: string, runPopeye: (input: string) => Promise<string>) {
  const input = buildAnalysisInput(problem, compositionStipulation(problem), DEFAULT_ANALYSIS_SETTINGS);
  const output = await runPopeye(input);
  const error = analysisProblemError(output);
  if (error) throw new Error(error);
  return solutionLines(output).map((line) => line.key);
}

const problem = `BeginProblem
Pieces White Kd8 Gc6 Sa6 Black Ka8 Pa2
Stipulation h#2
EndProblem`;

await solve(problem, async () => '\n  1.a2-a1=G Kd8-c8   2.Ga1-a7 Sa6-c7 #\n\nsolution finished.');
// → ['1.a2-a1=G Kd8-c8   2.Ga1-a7 Sa6-c7 #']
```

- Popeye reads its input from a file. Write `input` to a temporary file and pass the path to the program.
- The settings also have `seconds` and `memoryMb`. They are not part of the input; apply them when you start Popeye.
- A long search can run for hours, so give your user a way to stop it.
