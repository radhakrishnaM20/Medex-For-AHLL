// import { useRef, useState } from "react";
// import ordersService from "../../services/orders.service";
// import EditTemplate from "./EditTemplate";
// import { Modal } from "antd";

// export default function EditTemplateModal({
//   open,
//   setOpen,
//   templateInfo,
//   setTemplateInfo,
//   getTemplate,
// }: any) {
//   const cancelButtonRef = useRef(null);
//   const [data1, setData1] = useState<any>("");
//   const [selectedFacilityList, setSelectedFacilityList] = useState([]);
//   const [alertMessage, setAlertMessage] = useState("");
//   const [showAlert, setShowAlert] = useState(false);
//   const [isChecked, setIsChecked] = useState(false);
//   const [editedTemplateName, setEditedTemplateName] = useState("");

//   const submitHandler = async () => {
//     let facilities: any = selectedFacilityList.filter(
//       (item: any) => item !== "1"
//     );
//     facilities = facilities.map((item: any) => {
//       return { facilityId: item };
//     });
//     let tempInfo: any = {
//       templateId: templateInfo?.templateId,
//       departmentInfo: templateInfo?.departmentInfo,
//       templateName: editedTemplateName
//         ? editedTemplateName
//         : templateInfo?.templateName,
//       templateContent: data1,
//       facilities: [...facilities],
//       changeLog: [],
//       isActive: true,
//     };

//     await ordersService.createTemplate(tempInfo).then((res: any) => {
//       // console.log("creating template", res, tempInfo);
//     });

//     getTemplate();

//     setOpen(false);
//     setAlertMessage("Updated Template succefully...");
//     setShowAlert(true);
//     setIsChecked(false);
//   };

//   return (
//     <Modal
//       open={open}
//       onOk={() => submitHandler()}
//       okButtonProps={{ className: "rounded-md" }}
//       okText="Update"
//       destroyOnClose={true}
//       cancelButtonProps={{ className: "rounded-md" }}
//       title="Edit Template"
//       onCancel={() => setOpen(false)}
//       width="60%"
//       bodyStyle={{
//         overflow: "visible",
//       }}
//     >
//       <div style={{ maxHeight: "450px", overflowY: "auto" }}>
//         <EditTemplate
//           templateInfo={templateInfo}
//           setTemplateInfo={setTemplateInfo}
//           data1={data1}
//           setData1={setData1}
//           selectedFacilityList={selectedFacilityList}
//           setSelectedFacilityList={setSelectedFacilityList}
//           setShowAlert={setShowAlert}
//           setAlertMessage={setAlertMessage}
//           isChecked={isChecked}
//           setIsChecked={setIsChecked}
//           editedTemplateName={editedTemplateName}
//           setEditedTemplateName={setEditedTemplateName}
//         />
//       </div>
//     </Modal>
//   );
// }

import { useCallback, useState } from "react";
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
  const [data1, setData1] = useState<any>("");
  const [selectedFacilityList, setSelectedFacilityList] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [editedTemplateName, setEditedTemplateName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const closeModal = useCallback(() => setOpen(false), [setOpen]);

  const submitHandler = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const facilities: any = (selectedFacilityList ?? [])
        .filter((item: any) => item !== "1")
        .map((item: any) => ({ facilityId: item }));

      const tempInfo: any = {
        templateId: templateInfo?.templateId,
        departmentInfo: templateInfo?.departmentInfo,
        templateName: editedTemplateName || templateInfo?.templateName,
        templateContent: data1,
        facilities,
        changeLog: [],
        isActive: true,
      };

      await ordersService.createTemplate(tempInfo);
      await getTemplate?.();

      closeModal();
      setAlertMessage("Updated Template succefully...");
      setShowAlert(true);
      setIsChecked(false);
    } finally {
      setSubmitting(false);
    }
  }, [
    closeModal,
    data1,
    editedTemplateName,
    getTemplate,
    selectedFacilityList,
    submitting,
    templateInfo,
  ]);

  return (
    <Modal
      open={open}
      onOk={submitHandler}
      okButtonProps={{ className: "rounded-md", disabled: submitting }}
      okText="Update"
      destroyOnClose={true}
      cancelButtonProps={{ className: "rounded-md" }}
      title="Edit Template"
      onCancel={closeModal}
      width="60%"
      bodyStyle={{
        overflow: "visible",
      }}
    >
      <div style={{ maxHeight: "450px", overflowY: "auto" }}>
        {open ? (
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
        ) : null}
      </div>
    </Modal>
  );
}
