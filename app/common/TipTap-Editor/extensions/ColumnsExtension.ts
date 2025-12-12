import { Node } from '@tiptap/core';

export const Columns = Node.create({
  name: 'columns',
  group: 'block',
  content: 'column+',
  defining: true,

  addAttributes() {
    return {
      count: {
        default: 2,
      },
      class: {
        default: null,
        renderHTML: () => ({}), // don't override our custom class
      },
    };
  },

  parseHTML() {
    return [
      { tag: 'div.tiptap-columns' },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const count = HTMLAttributes.count || 2;

    const classList = [
      'tiptap-columns',
      `tiptap-columns-${count}`,
      HTMLAttributes.class || '',
    ].join(' ').trim();

    return [
      'div',
      { ...HTMLAttributes, class: classList },
      0,
    ];
  },
});


export const Column = Node.create({
  name: 'column',
  group: 'block',
  content: 'block+',
  defining: true,

  addAttributes() {
    return {
      class: {
        default: null,
        renderHTML: () => ({}),
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div.tiptap-column',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const cls = ['tiptap-column', HTMLAttributes.class || ''].join(' ').trim();

    return [
      'div',
      { ...HTMLAttributes, class: cls },
      0,
    ];
  },
});

export default { Columns, Column };
