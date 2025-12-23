import { useRef, useState } from "react";
import ordersService from "../../services/orders.service";
import EditTemplate from "./EditTemplate";
import { Modal } from "antd";

export default function EditTemplateModal({
  open,
  setOpen,
  templateInfo,
  setTemplateInfo,
  getTemplate,
}: any) {
  const cancelButtonRef = useRef(null);
  const [data1, setData1] = useState<any>("");
  const [selectedFacilityList, setSelectedFacilityList] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [editedTemplateName, setEditedTemplateName] = useState("");

  const submitHandler = async () => {
    let facilities: any = selectedFacilityList.filter(
      (item: any) => item !== "1"
    );
    facilities = facilities.map((item: any) => {
      return { facilityId: item };
    });
    let tempInfo: any = {
      templateId: templateInfo?.templateId,
      departmentInfo: templateInfo?.departmentInfo,
      templateName: editedTemplateName
        ? editedTemplateName
        : templateInfo?.templateName,
      templateContent: data1,
      facilities: [...facilities],
      changeLog: [],
      isActive: true,
    };

    await ordersService.createTemplate(tempInfo).then((res: any) => {
      // console.log("creating template", res, tempInfo);
    });

    getTemplate();

    setOpen(false);
    setAlertMessage("Updated Template succefully...");
    setShowAlert(true);
    setIsChecked(false);
  };

  return (
    <Modal
      open={open}
      onOk={() => submitHandler()}
      okButtonProps={{ className: "rounded-md" }}
      okText="Update"
      destroyOnClose={true}
      cancelButtonProps={{ className: "rounded-md" }}
      title="Edit Template"
      onCancel={() => setOpen(false)}
      width="60%"
      bodyStyle={{
        overflow: "visible",
      }}
    >
      <div style={{ maxHeight: "450px", overflowY: "auto" }}>
        <EditTemplate
          templateInfo={templateInfo}
          setTemplateInfo={setTemplateInfo}
          data1={data1}
          setData1={setData1}
          selectedFacilityList={selectedFacilityList}
          setSelectedFacilityList={setSelectedFacilityList}
          setShowAlert={setShowAlert}
          setAlertMessage={setAlertMessage}
          isChecked={isChecked}
          setIsChecked={setIsChecked}
          editedTemplateName={editedTemplateName}
          setEditedTemplateName={setEditedTemplateName}
        />
      </div>
    </Modal>
  );
}
