import Table from "@tiptap/extension-table";
import { columnResizing } from "@tiptap/pm/tables";

const CustomTable = Table.extend({
  addAttributes() {
    return {
      align: {
        default: "left",
        renderHTML: (attributes) => {
            debugger
          if (attributes.align === "center") {
            return {
              style: "margin-left: auto; margin-right: auto;",
              "data-align": "center",
            };
          }
          if (attributes.align === "right") {
            return {
              style: "margin-left: auto; margin-right: 0;",
              "data-align": "right",
            };
          }
          return {
            style: "margin-left: 0; margin-right: auto;",
            "data-align": "left",
          };
        },
        parseHTML: (element) => ({
          align: element.getAttribute("data-align") || "left",
        }),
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
    ];
  },
});

export default CustomTable;
