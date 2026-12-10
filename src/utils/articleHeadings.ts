import type { Root, RootContent } from 'hast';

function hasText(node: RootContent): boolean {
  if (node.type === 'text') return Boolean(node.value.trim());
  if (node.type !== 'element') return false;
  return Boolean(node.tagName === 'img' && node.properties.alt) || node.children.some(hasText);
}

export function articleHeadings({ reservedId }: { reservedId?: string } = {}) {
  return (tree: Root) => {
    let previous = 1;
    const ids = new Set<string>();
    function collectIds(node: RootContent) {
      if (node.type !== 'element') return;
      if (typeof node.properties.id === 'string') ids.add(node.properties.id);
      node.children.forEach(collectIds);
    }
    if (reservedId) tree.children.forEach(collectIds);

    function normalize(node: RootContent) {
      if (node.type !== 'element') return;
      if (reservedId && node.properties.id === reservedId) {
        let suffix = 1;
        while (ids.has(`${reservedId}-${suffix}`)) suffix++;
        node.properties.id = `${reservedId}-${suffix}`;
        ids.add(node.properties.id);
      }
      if (/^h[1-6]$/.test(node.tagName)) {
        if (!node.children.some(hasText)) {
          node.tagName = 'span';
          return;
        }
        const level = Math.max(2, Math.min(Number(node.tagName[1]), previous + 1));
        node.tagName = `h${level}`;
        previous = level;
      }
      node.children.forEach(normalize);
    }

    tree.children.forEach(normalize);
  };
}
