import Highlight from "@tiptap/extension-highlight";

export const CustomHighlight = Highlight.extend({
  addAttributes() {
    return {
      color: {
        default: null,
        parseHTML: element => ({
          color: element.style.backgroundColor || null,
        }),
        renderHTML: attributes => {
          if (!attributes.color) return {};
          return { style: `background-color: ${attributes.color}` };
        },
      },
    };
  },
});
