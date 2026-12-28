import { type PopeyeCommand, popeyeStipulation } from '../document/document.ts';

export const METADATA_KEYS = [
  'author',
  'title',
  'origin',
  'remark',
  'twin'
] as const;

export type MetadataKey = (typeof METADATA_KEYS)[number];

export interface ProblemFields {
  stipulation: string;
  structured: boolean;
  conditions: string;
  options: string;
  metadata: Record<MetadataKey, string>;
}

const commandLines = (commands: PopeyeCommand[], keyword: string) =>
  commands
    .filter((command) => command.keyword === keyword)
    .map((command) => command.value)
    .join('\n');

export const ZERO_LINE = /^zero(?:position)?\s+/i;

const twinLines = (commands: PopeyeCommand[]) =>
  commands
    .filter(({ keyword }) => keyword === 'zeroposition' || keyword === 'twin')
    .map(({ keyword, value }) =>
      keyword === 'zeroposition' ? `Zero ${value}` : value
    )
    .join('\n');

export const splitLines = (text: string) =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const isCommand = (value: unknown): value is PopeyeCommand =>
  typeof value === 'object' &&
  value !== null &&
  'keyword' in value &&
  typeof value.keyword === 'string' &&
  'value' in value &&
  typeof value.value === 'string';

function parseCommands(json: string): PopeyeCommand[] {
  const commands: unknown = JSON.parse(json);
  if (!Array.isArray(commands) || !commands.every(isCommand))
    throw new Error('A problem needs a list of Popeye commands.');
  return commands;
}

export function readProblem(commandsKey: string | null): ProblemFields {
  const commands = parseCommands(commandsKey ?? '[]');
  const stipulation = popeyeStipulation(commands);
  const text = (keyword: MetadataKey) => commandLines(commands, keyword);
  return {
    stipulation: stipulation?.value ?? '',
    structured: stipulation?.keyword === 'sstipulation',
    conditions: commandLines(commands, 'condition'),
    options: commandLines(commands, 'option'),
    metadata: {
      author: text('author'),
      title: text('title'),
      origin: text('origin'),
      remark: text('remark'),
      twin: twinLines(commands)
    }
  };
}

export function problemCommands(draft: ProblemFields): PopeyeCommand[] {
  const stipulation = draft.stipulation.trim();
  return [
    ...(stipulation
      ? [
          {
            keyword: draft.structured ? 'sstipulation' : 'stipulation',
            value: stipulation
          }
        ]
      : []),
    ...splitLines(draft.conditions).map((value) => ({
      keyword: 'condition',
      value
    })),
    ...splitLines(draft.options).map((value) => ({
      keyword: 'option',
      value
    })),
    ...METADATA_KEYS.flatMap((keyword) =>
      splitLines(draft.metadata[keyword]).map((value) => {
        const zero = keyword === 'twin' && ZERO_LINE.exec(value);
        return zero
          ? { keyword: 'zeroposition', value: value.slice(zero[0].length) }
          : { keyword, value };
      })
    )
  ];
}

export const isProblemDirty = (a: ProblemFields, b: ProblemFields) =>
  a.stipulation !== b.stipulation ||
  a.structured !== b.structured ||
  a.conditions !== b.conditions ||
  a.options !== b.options ||
  METADATA_KEYS.some((key) => a.metadata[key] !== b.metadata[key]);
