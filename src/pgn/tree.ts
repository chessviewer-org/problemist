import { STARTING_FEN } from '../core/constants.ts';
import { parseFEN } from '../position/notation.ts';
import { type Position, squareName } from '../rules/chess-position.ts';
import { legalMovesWhere } from '../rules/legal-moves.ts';
import { checkedPosition, isOrthodoxBoard } from '../rules/legality.ts';
import { sanMove } from '../rules/move-notation.ts';
import { play } from '../rules/play.ts';

export interface PgnNode {
  position: Position;
  san: string;
  comments: string[];
  annotations: string[];
  children: PgnNode[];
  parent: PgnNode | null;
}

export interface PgnGame {
  headers: Map<string, string>;
  root: PgnNode;
  result: string;
}

export function initialNode(headers: Map<string, string>): PgnNode {
  const variant = headers.get('Variant');
  if (variant && !/^(standard|chess|normal)$/i.test(variant))
    throw new Error('Only standard chess PGN games are supported.');
  const declared = headers.get('Result');
  if (declared && !['1-0', '0-1', '1/2-1/2', '*'].includes(declared))
    throw new Error('Invalid PGN Result header.');
  const fen = headers.get('FEN') || STARTING_FEN;
  if (headers.get('SetUp') === '1' && !headers.has('FEN'))
    throw new Error('SetUp requires a FEN header.');
  const board = parseFEN(fen);
  if (!isOrthodoxBoard(board))
    throw new Error('PGN requires a standard chess position.');
  return {
    position: checkedPosition(board, fen),
    san: '',
    comments: [],
    annotations: [],
    children: [],
    parent: null
  };
}

export function advance(parent: PgnNode, token: string): PgnNode {
  const normalized = token
    .replaceAll('0', 'O')
    .replace(/[!?]+$/, '')
    .replace(/\+\+$/, '+');
  const target = /[a-h][1-8](?=(?:=[QRBN])?[+#]?$)/.exec(normalized)?.[0];
  const moves = legalMovesWhere(parent.position, (move) =>
    target
      ? squareName(...move.to) === target
      : move.kind === 'castleShort' || move.kind === 'castleLong'
  );
  const candidates = moves
    .map((move) => ({ move, san: sanMove(parent.position, move, moves) }))
    .filter(
      ({ san }) => san.replace(/[+#]$/, '') === normalized.replace(/[+#]$/, '')
    );
  if (candidates.length !== 1)
    throw new Error('Illegal or ambiguous PGN move: ' + token);
  const { move, san } = candidates[0]!;
  if (
    (normalized.endsWith('#') && !san.endsWith('#')) ||
    (normalized.endsWith('+') && !/[+#]$/.test(san))
  )
    throw new Error('Incorrect check indication: ' + token);
  const annotation = token.match(/[!?]+$/)?.[0];
  const node: PgnNode = {
    position: play(parent.position, move),
    san,
    comments: [],
    annotations: annotation ? [annotation] : [],
    children: [],
    parent
  };
  parent.children.push(node);
  return node;
}
