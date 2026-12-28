import type { PgnNode } from './tree.ts';

export function pgnContinuation(node: PgnNode): string {
  const comments = (value: PgnNode) =>
    value.comments.map((text) => '{' + text + '}').join(' ');
  const line = (first: PgnNode): string => {
    const parts: string[] = [];
    let current: PgnNode | undefined = first;
    while (current) {
      const before = current.parent!.position;
      parts.push(
        before.fullmove + (before.turn === 'w' ? '.' : '...'),
        current.san,
        ...current.annotations,
        comments(current)
      );
      if (current === current.parent!.children[0])
        current
          .parent!.children.slice(1)
          .forEach((variation) => parts.push('(' + line(variation) + ')'));
      current = current.children[0];
    }
    return parts.filter(Boolean).join(' ');
  };
  if (!node.children[0]) return '';
  return line(node.children[0]);
}
