import TableCell from "@tiptap/extension-table-cell";

const CustomTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      colwidth: {
        default: null,
        parseHTML: (element) => {
          const raw = element.getAttribute("colwidth");
          return raw ? raw.split(",").map((n) => parseInt(n, 10)) : null;
        },
        renderHTML: (attrs) => {
          if (!attrs.colwidth) return {};
          return { colwidth: attrs.colwidth.join(",") };
        },
      },
    };
  },
});

export default CustomTableCell;
