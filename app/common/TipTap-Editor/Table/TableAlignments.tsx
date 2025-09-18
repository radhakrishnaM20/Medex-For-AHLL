import { Button, Tooltip } from "antd";
import {
  AlignLeftOutlined,
  AlignCenterOutlined,
  AlignRightOutlined,
} from "@ant-design/icons";

const TableAlignmentToolbar = ({ editor }: { editor: any }) => {
  if (!editor) return null;

  // Check if cursor is inside a table
  const isTableSelected = editor.isActive("table");

  // Get current table alignment
  const currentAlign = editor.getAttributes("table");

  const applyAlign = (align: "left" | "center" | "right") => {
    editor.chain().focus().updateAttributes("table", { align: align }).run()
    console.log(editor.getHTML())
    console.log(editor.getJSON())
  };

  return (
    <div className="flex gap-1">
      <Tooltip title="Align Left">
        <Button
          type={currentAlign === "left" ? "primary" : "text"}
          icon={<AlignLeftOutlined />}
          disabled={!isTableSelected}
          onClick={() => applyAlign("left")}
        />
      </Tooltip>

      <Tooltip title="Align Center">
        <Button
          type={currentAlign === "center" ? "primary" : "text"}
          icon={<AlignCenterOutlined />}
          disabled={!isTableSelected}
          onClick={() => applyAlign("center")}
        />
      </Tooltip>

      <Tooltip title="Align Right">
        <Button
          type={currentAlign === "right" ? "primary" : "text"}
          icon={<AlignRightOutlined />}
          disabled={!isTableSelected}
          onClick={() => applyAlign("right")}
        />
      </Tooltip>
    </div>
  );
};

export default TableAlignmentToolbar;
