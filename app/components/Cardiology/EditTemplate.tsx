import { useEffect, useRef } from "react";
import { Button, Modal } from "antd";

import TiptapEditor from "../../common/TipTap-Editor/Editor";

import "antd/dist/antd.css";

const EditTemplateModal = (props: any) => {
  const { openModal, setOpenModal } = props;
  const editorRef = useRef<any>(null);

  useEffect(() => {
    if (openModal.open && openModal.record?.notes) {
      editorRef.current?.setContent(openModal.record.notes);
    }
  }, [openModal.open, openModal.record?.notes]);

  async function handleSubmit() {}

  return (
    <Modal
        forceRender={true}
      footer={
        openModal.mode === "edit"
          ? [
              <Button
                className="rounded-md"
                key="back"
                onClick={() =>
                  setOpenModal({ open: false, record: null, mode: "edit" })
                }
              >
                Cancel
              </Button>,
              <Button
                className="rounded-md"
                key="submit"
                type="primary"
                onClick={handleSubmit}
              >
                Submit
              </Button>,
            ]
          : []
      }
      className="w-max"
      title="Edit Template"
      open={openModal.open}
      onCancel={() => setOpenModal({ open: false, record: null, mode: "edit" })}
    >
      <TiptapEditor
        key={openModal.record?.id || "new"}
        mode={openModal.mode}
        ref={editorRef}
      />
    </Modal>
  );
};

export default EditTemplateModal;
