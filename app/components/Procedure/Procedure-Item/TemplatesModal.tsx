// import { forwardRef, Fragment, useEffect, useRef, useState } from "react";
// import { Dialog, Transition } from "@headlessui/react";
// import moment from "moment";
// import { toast } from "react-toastify";
// import { useAppSelector } from "../../../redux/hooks";
// import { PREFERENCE_TYPES } from "../../../constants";
// import procedureService from "../../../services/procedures.service";
// import Loader from "./Loader";
// import TemplateEdit from "./TemplateEdit";

// const TemplatesModal = ({
//   open,
//   setOpen,
//   templateInfo,
//   setTemplateInfo,
//   setApiBody,
//   apiBody,
//   loading,
//   cardiologyUpdateData,
//   lastObjAddendum,
//   setLastObjAddendum,
//   setCardiologyData,
//   setReversedReportNotes,
//   disableSaveButton,
//   setDisableSaveButton
// }: any) => {
//   const cancelButtonRef = useRef(null);
//   const [dataTemplate, setDataTemplate] = useState(
//     templateInfo?.templateContent
//       ? templateInfo?.templateContent
//       : apiBody?.templateInfo?.templateContent
//   );
//   const [newDataTemplate, setNewDataTemplate] =
//     useState();
//   // templateInfo?.templateContent
//   //   ? templateInfo?.templateContent
//   //   : apiBody?.templateInfo?.templateContent
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
//   // const [disableSaveButton, setDisableSaveButton] = useState(false);
//   const userPreferences: any = useAppSelector(
//     (state: any) => state.preferences
//   );

//   const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);

//   useEffect(() => {
//     if (userPreferences) {
//       getAhllAppScopes();
//     }
//   }, [userPreferences]);
//   const getAhllAppScopes = async () => {
//     if (userPreferences?.length > 0) {
//       let preferneces: any = userPreferences?.find(
//         (AllScopes: any) =>
//           AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
//       );
//       setOneHubUserPreferences(preferneces);
//       // console.log("preferneces", preferneces);
//     }
//   };

//   const AddTemplateInfo = () => {
//     const templateContent = dataTemplate
//       ? typeof dataTemplate === "string"
//         ? dataTemplate
//         : JSON.stringify(dataTemplate)
//       : templateInfo?.templateContent
//         ? templateInfo?.templateContent
//         : apiBody?.templateInfo?.templateContent;

//     const combinedContent = `
//     <br>
//       ${templateContent}

//       <br>
//     `;

//     apiBody.templateInfo.templateId = templateInfo?.templateId
//       ? templateInfo?.templateId
//       : apiBody?.templateInfo?.templateId;
//     // lastObjAddendum.revertType==="Addendum" ?  apiBody.templateInfo.templateContent = combinedContent : apiBody.templateInfo.templateContent = templateContent;
//     apiBody.templateInfo.templateContent = combinedContent;
//     apiBody.templateInfo.templateName = templateInfo?.templateName
//       ? templateInfo?.templateName
//       : apiBody?.templateInfo?.templateName;

//     setApiBody(apiBody);
//     setOpen(false);
//   };
//   // console.log("apiBody?.reportNotes66777", apiBody?.reportNotes);

//   const updateNotesHandler = async () => {
//     if(apiBody?.conductingDoctorInfo?.conductedById==="" ||apiBody?.conductingDoctorInfo?.conductedById===null ||apiBody?.conductingDoctorInfo?.conductedById===undefined){
//       apiBody.status= cardiologyUpdateData?.status;
//     }
//     // console.log("apiBody?.reportNotes", apiBody?.reportNotes);

//     const selectedTemplate = apiBody?.reportNotes
//       ? apiBody?.reportNotes?.[0]
//       : {};
//     // console.log(
//     //   "selectedTemplate",
//     //   selectedTemplate,
//     //   Object.keys(selectedTemplate).length
//     // );
//     if (Object.keys(selectedTemplate).length > 0) {
//     }
//     // console.log("templateInfo", templateInfo);
//     const reportNotesSchema: any = {
//       noteId: selectedTemplate?.noteId,
//       notes: templateInfo,
//       createdBy: selectedTemplate?.createdBy,
//       createdAt: selectedTemplate?.createdAt,
//       updatedBy: loggedInUser?.user_metadata?.fullName,
//       updatedAt: moment(new Date()).add(5, 'hours').add(30, 'minutes').unix(),
//     };

//     // console.log("reportNotesSchema", reportNotesSchema, selectedTemplate);

//     apiBody?.reportNotes?.push(reportNotesSchema);
//     // console.log("apiBody before update", apiBody?.reportNotes);
//     let cardiologyData = apiBody;
//     // console.log(cardiologyData?.reportNotes, "updated template info");
//     await procedureService
//       .addProcedureReport({ ProcedureData: cardiologyData })
//       .then((response: any) => {
//         // console.log("next response", response);
//         const message = "Updated Successfully";
//         toast.success(message);
//       })
//       .catch((err) => {
//         const message = `Error Updating report status`;
//         // console.log(message, err);
//         toast.error(message);
//       });
//     await procedureService
//       .procedureTestByReportId(cardiologyData?.reportId)
//       .then((res: any) => {
//         setCardiologyData({ ...res });
//         let reportNotes = res?.reportNotes;
//         setReversedReportNotes([...reportNotes]?.reverse());
//         setOpen(false);
//       });
//   };

//   return (
//     <Transition.Root show={open} as={Fragment}>
//       <Dialog
//         as="div"
//         className="relative z-10"
//         initialFocus={cancelButtonRef}
//         onClose={setOpen}
//       >
//         <Transition.Child
//           as={Fragment}
//           enter="ease-out duration-300"
//           enterFrom="opacity-0"
//           enterTo="opacity-100"
//           leave="ease-in duration-200"
//           leaveFrom="opacity-100"
//           leaveTo="opacity-0"
//         >
//           <div className="fixed inset-0 bg-secondary-500 bg-opacity-75 transition-opacity" />
//         </Transition.Child>

//         <div className="fixed inset-0 overflow-y-auto">
//           <div className="flex items-end sm:items-center justify-center max-w-full text-center sm:p-0">
//             <Transition.Child
//               as={Fragment}
//               enter="ease-out duration-300"
//               enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//               enterTo="opacity-100 translate-y-0 sm:scale-100"
//               leave="ease-in duration-200"
//               leaveFrom="opacity-100 translate-y-0 sm:scale-100"
//               leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//             >
//               <Dialog.Panel className="relative bg-onPrimary rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-5xl lg:w-full">
//                 <div className="bg-secondary-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
//                   <button
//                     type="button"
//                     className="rounded text-lg text-bold"
//                     onClick={() => setOpen(false)}
//                   >
//                     X
//                   </button>
//                 </div>

//                 <div className="bg-onPrimary px-4 pb-4 sm:p-6 sm:pb-4">
//                   <div className="">
//                     <div className=" p-4 text-center ">
//                       {cardiologyUpdateData?.status == "Completed" ? (
//                         <div className="flex justify-between">
//                           <div>
//                             <Dialog.Title
//                               as="h3"
//                               className="p-4 text-lg leading-6 font-medium text-gray-900"
//                             >
//                               View Template
//                             </Dialog.Title>
//                           </div>
//                         </div>
//                       ) : (
//                         <>
//                           {oneHubUserPreferences?.preferenceInfo
//                             ?.procedureActions.config
//                             .isProcedureEdittemplateEnable ? (
//                             <>
//                               <div className="flex justify-between">
//                                 <div>
//                                   <Dialog.Title
//                                     as="h3"
//                                     className="p-4 text-lg leading-6 font-medium text-gray-900"
//                                   >
//                                     Edit Template
//                                   </Dialog.Title>
//                                 </div>
//                                 <div>
//                                   {oneHubUserPreferences?.preferenceInfo
//                                     .procedureActions.config
//                                     .isProcedureSaveTemplateEnable ||
//                                     oneHubUserPreferences?.preferenceInfo
//                                       .procedureActions.config
//                                       .isProcedureSaveTemplateEnable ? (
//                                     <button
//                                       onClick={(event) => {
//                                         if (!disableSaveButton) {
//                                           setDisableSaveButton(true);
//                                           updateNotesHandler()
//                                         }
//                                       }
//                                       }
//                                       className="float inline-flex items-center mx-4 px-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                                     >
//                                       SAVE
//                                     </button>
//                                   ) : null}
//                                 </div>
//                               </div>
//                             </>
//                           ) : null}
//                         </>
//                       )}

//                       {loading ? (
//                         <div className="mb-8 ml-4">
//                           <Loader />
//                         </div>
//                       ) : null}

//                       {/* CK Edit Component */}

//                       <TemplateEdit
//                         templateContent={templateInfo}
//                         setTemplateContent={setTemplateInfo}
//                         lastObjAddendum={lastObjAddendum}
//                         // templateInfo={templateInfo}
//                         setDataTemplate={setDataTemplate}
//                         setNewDataTemplate={setNewDataTemplate}
//                         newDataTemplate={newDataTemplate}
//                         dataTemplate={
//                           templateInfo?.templateContent
//                             ? templateInfo?.templateContent
//                             : templateInfo
//                         }
//                       />
//                     </div>
//                   </div>
//                 </div>
//               </Dialog.Panel>
//             </Transition.Child>
//           </div>
//         </div>
//       </Dialog>
//     </Transition.Root>
//   );
// };

// export default TemplatesModal;

import { useEffect, useState } from "react";
import { Modal } from "antd";
import moment from "moment";
import { toast } from "react-toastify";

import procedureService from "../../../services/procedures.service";
import { PREFERENCE_TYPES } from "../../../constants";
import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";
import TemplateEdit from "./TemplateEdit";

import "antd/dist/antd.css";

const TemplatesModal = ({
  open,
  setOpen,
  templateInfo,
  setTemplateInfo,
  setApiBody,
  apiBody,
  cardiologyUpdateData,
  lastObjAddendum,
  setLastObjAddendum,
  setCardiologyData,
  setReversedReportNotes,
  setDisableSaveButton,
  disableSaveButton,
}: any) => {
  const userPreferences = useAppSelector(
    (state: RootState) => state.preferences
  );
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const [dataTemplate, setDataTemplate] = useState<any>(
    templateInfo?.templateContent
      ? templateInfo?.templateContent
      : apiBody?.templateInfo?.templateContent
  );
  const [newDataTemplate, setNewDataTemplate] = useState<any>(null);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  const getAhllAppScopes = () => {
    if (userPreferences?.length > 0) {
      let preferneces: any = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };

  const updateNotesHandler = async () => {
    if (
      apiBody?.conductingDoctorInfo?.conductedById === "" ||
      apiBody?.conductingDoctorInfo?.conductedById === null ||
      apiBody?.conductingDoctorInfo?.conductedById === undefined
    ) {
      apiBody.status = cardiologyUpdateData?.status;
    }
    setOpen(false);
    const selectedTemplate = apiBody?.reportNotes
      ? apiBody?.reportNotes?.[0]
      : {};
    if (Object.keys(selectedTemplate).length > 0) {
    }
    const reportNotesSchema: any = {
      noteId: selectedTemplate?.noteId,
      notes: templateInfo,
      createdBy: selectedTemplate?.createdBy,
      createdAt: selectedTemplate?.createdAt,
      updatedBy: loggedInUser?.user_metadata?.fullName,
      updatedAt: moment(new Date()).add(5, "hours").add(30, "minutes").unix(),
    };

    apiBody?.reportNotes?.push(reportNotesSchema);
    let cardiologyData = apiBody;
    await procedureService
      .addProcedureReport({ ProcedureData: cardiologyData })
      .then((response: any) => {
        const message = "Updated Successfully";
        toast.success(message);
      })
      .catch((err) => {
        const message = `Error Updating report status`;
        toast.error(message);
      });
    await procedureService
      .procedureTestByReportId(cardiologyData?.reportId)
      .then((res: any) => {
        setCardiologyData({ ...res });
        let reportNotes = res?.reportNotes;
        setReversedReportNotes([...reportNotes]?.reverse());
      });
  };

  function renderTitle() {
    if (cardiologyUpdateData?.status === "Completed") {
      return "View Template";
    }
    if (
      oneHubUserPreferences?.preferenceInfo?.procedureActions?.config
        ?.isProcedureEdittemplateEnable
    ) {
      return "Edit Template";
    }
    return null;
  }

  return (
    <Modal
      destroyOnClose={false}
      open={open}
      onOk={() => updateNotesHandler()}
      okText="Save"
      okButtonProps={{
        className: "rounded-md",
        disabled:
          disableSaveButton ||
          !oneHubUserPreferences?.preferenceInfo.procedureActions.config
            .isProcedureSaveTemplateEnable,
      }}
      cancelButtonProps={{ className: "rounded-md" }}
      width="60%"
      bodyStyle={{
        overflow: "visible",
      }}
      onCancel={() => setOpen(false)}
      title={renderTitle()}
    >
      <div style={{ maxHeight: "450px", overflowY: "auto" }}>
        <TemplateEdit
          templateContent={templateInfo}
          setTemplateContent={setTemplateInfo}
          lastObjAddendum={lastObjAddendum}
          setDataTemplate={setDataTemplate}
          setNewDataTemplate={setNewDataTemplate}
          newDataTemplate={newDataTemplate}
          dataTemplate={
            templateInfo?.templateContent
              ? templateInfo?.templateContent
              : templateInfo
          }
        />
      </div>
    </Modal>
  );
};

export default TemplatesModal;
