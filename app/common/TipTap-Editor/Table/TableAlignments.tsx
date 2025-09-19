import { AlignCenterOutlined, AlignLeftOutlined, AlignRightOutlined } from "@ant-design/icons";
import { Button, Tooltip } from "antd";

const TableAlignmentToolbar = ({ editor }: { editor: any }) => {
  if (!editor) return null;

  const isTableSelected = editor.isActive("table");

  // Extract align attribute
  const currentAlign = editor.getAttributes("table")?.align || "left";

  const applyAlign = (align: "left" | "center" | "right") => {
    if (editor && editor.isActive("table")) {
      editor.chain().focus().updateAttributes("table", { align }).run();
    }
    console.log(editor?.getHTML());
  };

  return (
    <div className="flex gap-1">
      <Tooltip title="Table Align Left">
        <Button
          type="text"
          icon={<AlignLeftOutlined />}
          className={currentAlign === "left" ? "bg-blue-500 border-blue-500" : ""}
          disabled={!isTableSelected}
          onClick={() => applyAlign("left")}
        />
      </Tooltip>

      <Tooltip title="Table Align Center">
        <Button
          type="text"
          icon={<AlignCenterOutlined />}
          className={currentAlign === "center" ? "bg-blue-500 border-blue-500" : ""}
          disabled={!isTableSelected}
          onClick={() => applyAlign("center")}
        />
      </Tooltip>

      <Tooltip title="Table Align Right">
        <Button
          type="text"
          icon={<AlignRightOutlined />}
          className={currentAlign === "right" ? "bg-blue-500 border-blue-500" : ""}
          disabled={!isTableSelected}
          onClick={() => applyAlign("right")}
        />
      </Tooltip>
    </div>
  );
};

export default TableAlignmentToolbar;