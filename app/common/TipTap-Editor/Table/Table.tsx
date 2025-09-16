import React, { useState } from "react";
import {
  Button,
  Modal,
  Tooltip,
  InputNumber,
  Space,
  message,
} from "antd";
import {
  TableOutlined,
} from "@ant-design/icons";

const TableInsertPopup = ({ editor }: { editor: any }) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rowCount, setRowCount] = useState<number>(3);
  const [colCount, setColCount] = useState<number>(3);

  const showModal = () => setIsModalVisible(true);
  const closeModal = () => setIsModalVisible(false);

  const handleInsertTable = () => {
    editor.chain().focus().insertTable({ rows: rowCount, cols: colCount, withHeaderRow: true }).run();
    closeModal();
    message.success("Table inserted");
  };

  const can = (action: string) => editor.can().chain().focus()[action]().run();

  const run = (action: string) => {
    if (can(action)) {
      editor.chain().focus()[action]().run();
    } else {
      message.warning(`Cannot perform ${action} here.`);
    }
  };

  return (
    <>
      <Tooltip title="Insert Table">
        <Button icon={<TableOutlined />} onClick={showModal} />
      </Tooltip>

      <Modal
        title="Insert Table"
        open={isModalVisible}
        onOk={handleInsertTable}
        onCancel={closeModal}
        okText="Insert"
        cancelText="Cancel"
      >
        <Space direction="vertical" size="middle">
          <div>
            <span style={{ marginRight: 10 }}>Rows:</span>
            <InputNumber
              min={1}
              max={20}
              value={rowCount}
              onChange={(e: any) => setRowCount(e)}
            />
          </div>
          <div>
            <span style={{ marginRight: 10 }}>Columns:</span>
            <InputNumber
              min={1}
              max={20}
              value={colCount}
              onChange={(e: any) => setColCount(e)}
            />
          </div>
        </Space>
      </Modal>
    </>
  );
};

export default TableInsertPopup;
