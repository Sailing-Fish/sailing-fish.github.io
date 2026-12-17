import { visit } from 'unist-util-visit';

const CALLOUT_REGEX = /^\[!(\w+)\]([+-])?(?:[ \t]+([^\n]*))?/;

const DEFAULT_TITLES = {
  note: 'Note',
  tip: 'Tip',
  info: 'Info',
  important: 'Important',
  warning: 'Warning',
  caution: 'Caution',
  quote: 'Quote',
};

/**
 * Supports Obsidian / GitHub-style callouts:
 * > [!note] Optional title
 * > Callout body
 */
export function remarkCallout() {
  return (tree) => {
    visit(tree, 'blockquote', (node) => {
      if (!node.children || node.children.length === 0) return;
      const firstChild = node.children[0];
      if (firstChild.type !== 'paragraph' || !firstChild.children || firstChild.children.length === 0) return;

      const firstInline = firstChild.children[0];
      if (firstInline.type !== 'text') return;

      const match = firstInline.value.match(CALLOUT_REGEX);
      if (!match) return;

      const rawType = match[1].toLowerCase();
      const type = rawType in DEFAULT_TITLES ? rawType : 'note';
      const customTitle = match[3]?.trim();
      const title = customTitle || DEFAULT_TITLES[type];

      // Remove the matched marker line from the first text node
      const remaining = firstInline.value.slice(match[0].length).replace(/^\r?\n/, '');
      if (remaining.length > 0) {
        firstInline.value = remaining;
      } else {
        firstChild.children.shift();
        if (firstChild.children[0]?.type === 'break') {
          firstChild.children.shift();
        }
      }

      if (firstChild.children.length === 0) {
        node.children.shift();
      }

      const titleNode = {
        type: 'paragraph',
        data: {
          hName: 'div',
          hProperties: { className: ['callout-title'] },
        },
        children: [{ type: 'text', value: title }],
      };

      const bodyNode = {
        type: 'blockquote',
        data: {
          hName: 'div',
          hProperties: { className: ['callout-body'] },
        },
        children: node.children,
      };

      node.data = {
        ...node.data,
        hName: 'aside',
        hProperties: {
          className: ['callout', `callout-${type}`],
          'data-callout': type,
        },
      };
      node.children = [titleNode, bodyNode];
    });
  };
}
