import { useEffect, useRef } from "react";
import { Button, message, Modal } from "antd";
import { nanoid } from "nanoid";
import moment from "moment";

import procedureService from "../../../services/procedures.service";
import TiptapEditor from "../../../common/TipTap-Editor/Editor";

import "antd/dist/antd.css";

const EditTemplateModal = (props: any) => {
  const { openModal, setOpenModal, loggedInUserInfo, reportInfo, setReportInfo, setLoading, checkActionEnabled } = props;
  const editorRef = useRef<any>(null);

  useEffect(() => {
    if (openModal.open && openModal.record?.notes) {
      editorRef.current?.setContent(openModal.record.notes);
    }
  }, [openModal.open, openModal.record?.notes]);

  async function handleSubmit() {
    let check = checkActionEnabled("isProcedureSaveTemplateEnable");
    if (!check) {
      message.error("You don't have permission to perform this action.",2);
      return;
    } else {
      setLoading(true);
      let notesItem = {
        noteId: reportInfo.reportNotes[0]?.noteId || nanoid(),
        notes: editorRef.current?.getHTML(),
        createdBy: openModal?.record?.createdBy,
        createdAt: openModal?.record?.createdAt,
        updatedBy: loggedInUserInfo?.user_metadata?.fullName,
        updatedAt: moment(new Date()).add(5, "hours").add(30, "minutes").unix(),
      };
      let payload: any = {
        ...reportInfo,
        reportNotes: [
          ...reportInfo?.reportNotes,
          notesItem
        ]
      };
      let result = await procedureService.addProcedureReport({ProcedureData: payload});
      if (result.data?.success) {
        message.success('Template updated successfully.',2);
        setOpenModal({ open: false, record: null, mode: "edit" });
        setReportInfo(result?.data?.Report);
      } else {
        message.error('Failed to update Template.',2);
      }
      setLoading(false);
    }
  }

  return (
    <Modal
      forceRender={true}
      bodyStyle={{ height: "590px", padding: "6px 20px 4px 20px" }}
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
      className="w-max overflow-auto"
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
