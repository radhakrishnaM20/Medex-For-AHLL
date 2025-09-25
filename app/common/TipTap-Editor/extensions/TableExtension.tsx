import Table from "@tiptap/extension-table";
import { columnResizing, tableEditing } from "@tiptap/pm/tables";
import "prosemirror-tables/style/tables.css";

const CustomTable = Table.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      align: {
        default: "left",
        parseHTML: el => el.getAttribute("data-align") || "left",
        renderHTML: attrs => ({ "data-align": attrs.align }),
      },
    };
  },

  addProseMirrorPlugins() {
    return [
      columnResizing({
        handleWidth: 5,
        cellMinWidth: 50,
        lastColumnResizable: true,
      }),
      tableEditing({
        allowTableNodeSelection: true
      }),
    ];
  },
}).configure({ resizable: true, });

export default CustomTable;
