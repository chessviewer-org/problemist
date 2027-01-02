import { compositionSummary } from '../popeye/problem/caption.ts';
import type { LatexPosition } from './position.ts';

export function withSourceStipulation(position: LatexPosition): LatexPosition {
  if (String(position.stipulation ?? '').trim()) return position;
  const stipulation = compositionSummary(position.fen)?.stipulation;
  return stipulation ? { ...position, stipulation } : position;
}
