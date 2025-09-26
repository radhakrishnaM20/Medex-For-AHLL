import { useEffect, useRef, useState } from "react";
import { Button, message, Modal, Select } from "antd";
import moment from "moment";

import cardiologyService from "../../services/cardiology.service";
import TiptapEditor from "../../common/TipTap-Editor/Editor";
import { CardiologyStatus } from "../../models/MedexOrder";
import ordersService from "../../services/orders.service";

import "antd/dist/antd.css";

const ChooseTemplate = (props: any) => {
  const {
    openChooseTemplate,
    setOpenChooseTemplate,
    reportInfo,
    setReportInfo,
    setLoading,
    checkActionEnabled,
    loggedInUserInfo,
  } = props;
  const [templatesList, setTemplatesList] = useState<any[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const editorRef = useRef<any>(null);

  useEffect(() => {
    (async () => {
      const data = await ordersService.getTemplateByFacility(
        reportInfo?.testId,
        reportInfo?.departmentInfo?.departmentId,
        reportInfo?.facilityInfo?.facilityId
      );
      setTemplatesList(data?.data?.templates || []);
    })();
  }, [openChooseTemplate, reportInfo]);

  function handleTemplateSelection(val: any) {
    setSelectedTemplate(val);
    let findTemplate = templatesList.find((item) => item.templateId === val);
    editorRef.current?.setContent(
      findTemplate ? findTemplate.templateContent : ""
    );
  }

  async function handleSubmit() {
    if (editorRef.current?.getHTML() === "<p></p>") {
      message.error("Please enter template content", 2);
      return;
    }
    let check = checkActionEnabled("isCardiologySaveTemplateEnable");
    if (!check) {
      message.error("You don't have permission to perform this action.", 2);
      return;
    }
    setLoading(true);
    let notesItem: any = {
      noteId: selectedTemplate || "Not From Template",
      notes: editorRef.current?.getHTML() || "",
      createdBy: loggedInUserInfo?.user_metadata?.fullName,
      createdAt: moment(new Date()).add(5, "hours").add(30, "minutes").unix(),
      updatedBy: loggedInUserInfo?.user_metadata?.fullName,
      updatedAt: moment(new Date()).add(5, "hours").add(30, "minutes").unix(),
    };
    if (reportInfo?.status === CardiologyStatus.PATIENT_ARRIVED) {
      let payload: any = {
        ...reportInfo,
        reportNotes: [notesItem],
      };
      let result = await cardiologyService.addCardiologyReport({
        cardiologyData: payload,
      });
      if (result.data?.success) {
        message.success("Template selected successfully.", 2);
        setOpenChooseTemplate(false);
        setReportInfo(result?.data?.Report);
      } else {
        message.error("Failed to update Template.", 2);
      }
    } else if (
      reportInfo?.status === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM
    ) {
      let reversedNotes = reportInfo?.reportNotes.reverse();
      const addendumDoneAt = moment(new Date()).format(
        "DD MMMM YYYY, HH:mm:ss"
      );
      const addendumHTML = `
        <div style="border: 1px solid #000; padding: 10px; text-align: center; margin-top: 10px; margin-bottom: 10px;">
          <p style="color: #000; font-weight: bold;">Addendum Done by: ${loggedInUserInfo?.user_metadata?.fullName}</p>
          <p style="color: #000; font-weight: bold;">Addendum Done at: ${addendumDoneAt}</p>
        </div>
      `;
      notesItem.createdAt = reversedNotes?.[0]?.createdAt;
      notesItem.createdBy = reversedNotes?.[0]?.createdBy;
      notesItem.notes = ` ${reversedNotes?.[0]?.notes} ${addendumHTML} ${editorRef.current?.getHTML() || ""} `;
      let payload = {
        ...reportInfo,
        status: CardiologyStatus.REPORT_DRAFTED,
        reportNotes: [...reportInfo?.reportNotes, notesItem],
      };
      let result = await cardiologyService.addCardiologyReport({
        cardiologyData: payload,
      });
      if (result.data?.success) {
        message.success("Template selected successfully.", 2);
        setOpenChooseTemplate(false);
        setReportInfo(result?.data?.Report);
      } else {
        message.error("Failed to update Template.", 2);
      }
    }
    setLoading(false);
  }

  return (
    <Modal
      forceRender={true}
      bodyStyle={{
        height: "590px",
        padding: "8px 20px 4px 20px",
        overflow: "auto",
      }}
      footer={[
        <Button
          className="rounded-md"
          key="back"
          onClick={() => setOpenChooseTemplate(false)}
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
      ]}
      className="w-max overflow-auto"
      title={"Choose Cardiology Template"}
      open={openChooseTemplate}
      onCancel={() => setOpenChooseTemplate(false)}
    >
      <div className="flex flex-col gap-4">
        <Select
          value={selectedTemplate}
          onChange={(val: any) => handleTemplateSelection(val)}
          placeholder={"Select Template"}
          className="w-60"
        >
          {templatesList.map((template: any) => (
            <Select.Option
              key={template.templateId}
              value={template.templateId}
            >
              {template.templateName}
            </Select.Option>
          ))}
        </Select>
        <TiptapEditor
          key={reportInfo?.id || "new"}
          mode={"edit"}
          ref={editorRef}
        />
      </div>
    </Modal>
  );
};

export default ChooseTemplate;
