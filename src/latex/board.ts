import type { LatexLayoutOptions } from './document-options.ts';
import { generateLatexDocument } from './document.ts';
import type { LatexPosition } from './position.ts';
import { fail } from './text.ts';

export interface LatexExportConfig extends LatexPosition, LatexLayoutOptions {}

export function generateBoardLatex(config: LatexExportConfig): string {
  if (!config) fail('config is null or undefined');
  return generateLatexDocument({ ...config, positions: [config] });
}
