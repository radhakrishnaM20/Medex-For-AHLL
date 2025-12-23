import { forwardRef, Fragment, useEffect, useRef, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import TemplateEdit from "./TemplateEdit";
import moment from "moment";
import Loader from "../Billing/Loader";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import ordersService from "../../services/orders.service";
import cardiologyService from "../../services/cardiology.service";
import { toast } from "react-toastify";
import { CardiologyStatus } from "../../schemaFiles/cardiologySchema";
import { Modal, Select } from "antd";

const TemplatesPreviewModal = ({
  open,
  setOpen,
  templateInfo,
  setApiBody,
  apiBody,
  loading,
  cardiologyData,
  lastObjAddendum,
  setLastObjAddendum,
  setCardiologyData,
  reversedReportNotes,
  setReversedReportNotes,
  disableSaveButton,
  setDisableSaveButton
}: any) => {
  const cancelButtonRef = useRef(null);
  const [dataTemplate, setDataTemplate] = useState(
    templateInfo?.templateContent
      ? templateInfo?.templateContent
      : apiBody?.templateInfo?.templateContent
  );
  const [newDataTemplate, setNewDataTemplate] = useState();
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const [templateContent, setTemplateContent] = useState();
  const [templatesListbyDep, setTemplatesListbyDep] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState<any>({});
  // const [disableSaveButton, setDisableSaveButton] = useState(false);

  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  useEffect(() => {
    templatesList();
  }, []);

  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };

  // console.log(oneHubUserPreferences, `123456321234`);
  const AddTemplateInfo = () => {
    const templateContent = dataTemplate
      ? typeof dataTemplate === "string"
        ? dataTemplate
        : JSON.stringify(dataTemplate)
      : templateInfo?.templateContent
        ? templateInfo?.templateContent
        : apiBody?.templateInfo?.templateContent;

    const combinedContent = `
    <br>
      ${templateContent} 
      <br>
    `;
    apiBody.templateInfo.templateId = templateInfo?.templateId
      ? templateInfo?.templateId
      : apiBody?.templateInfo?.templateId;
    // lastObjAddendum.revertType==="Addendum" ?  apiBody.templateInfo.templateContent = combinedContent : apiBody.templateInfo.templateContent = templateContent;
    apiBody.templateInfo.templateContent = combinedContent;
    apiBody.templateInfo.templateName = templateInfo?.templateName
      ? templateInfo?.templateName
      : apiBody?.templateInfo?.templateName;

    setApiBody(apiBody);
    setOpen(false);
  };
  function ShortenedText({ text, maxLength }: any) {
    const [showFullText, setShowFullText] = useState(false);

    const toggleText = () => {
      setShowFullText(!showFullText);
    };

    return (
      <div>
        {showFullText ? (
          <div dangerouslySetInnerHTML={{ __html: text }} />
        ) : (
          <div
            dangerouslySetInnerHTML={{ __html: text?.slice(0, maxLength) }}
          />
        )}
      </div>
    );
  }

  const saveTemplateHandler = async () => {
    setOpen(false);
    setDisableSaveButton(() => true);
    // if (Object.keys(selectedTemplate).length === 0 ) {
    //   toast.error("Select Template");
    //   // setOpen(true)
    // } else {
    let tempReportNotes = [];

    if (apiBody?.reportNotes?.length > 0) {
      apiBody?.reportNotes?.forEach((notes: any) => {
        tempReportNotes.push(notes);
      });
    }
    let reportNotesSchema: any = {
      noteId: selectedTemplate?.templateId ? selectedTemplate?.templateId : "",
      notes: templateContent,
      createdBy: loggedInUser?.user_metadata?.fullName,
      createdAt: moment().tz('Asia/Kolkata').unix(),
      updatedBy: loggedInUser?.user_metadata?.fullName,
      updatedAt: moment().tz('Asia/Kolkata').unix(),
    };
    if (cardiologyData?.status === CardiologyStatus.PATIENT_ARRIVED) {
      tempReportNotes.push(reportNotesSchema);
      apiBody.reportNotes = tempReportNotes;
      let cardiologyData = apiBody;
      await cardiologyService
        .addCardiologyReport({ cardiologyData })
        .then((response: any) => {
          const message = "Saved Successfully";
          toast.success(message);
        })
        .catch((err) => {
          const message = `Error Updating report status`;
          toast.error(message);
        });
    } else if (
      cardiologyData?.status === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM
    ) {
      // console.log("addendum", reversedReportNotes?.[0], reportNotesSchema);
      const addendumDoneAt = moment(new Date()).format(
        "DD MMMM YYYY, HH:mm:ss"
      );
      const addendumHTML = `
        <div style="border: 1px solid #000; padding: 10px; text-align: center; margin-top: 10px; margin-bottom: 10px;">
          <p style="color: #000; font-weight: bold;">Addendum Done by: ${loggedInUser?.user_metadata?.fullName}</p>
          <p style="color: #000; font-weight: bold;">Addendum Done at: ${addendumDoneAt}</p>
        </div>
      `;

      reportNotesSchema.createdAt = reversedReportNotes?.[0]?.createdAt;
      reportNotesSchema.createdBy = reversedReportNotes?.[0]?.createdBy;
      reportNotesSchema.notes = ` ${reversedReportNotes?.[0]?.notes} ${addendumHTML} ${templateContent} `;

      // console.log("reportNotesSchema addendum", reportNotesSchema);

      tempReportNotes.push(reportNotesSchema);
      apiBody.status = CardiologyStatus.REPORT_DRAFTED;
      apiBody.reportNotes = tempReportNotes;
      let cardiologyData = apiBody;
      await cardiologyService
        .addCardiologyReport({ cardiologyData })
        .then((response: any) => {
          const message = "Saved Successfully";
          toast.success(message);
        })
        .catch((err) => {
          const message = `Error Updating report status`;
          toast.error(message);
        });
    }

    // }
    const getData = await cardiologyService.cardiologyTestByReportId(
      apiBody?.reportId
    );
    let reportNotes: any = getData?.reportNotes;
    setReversedReportNotes([...reportNotes]?.reverse());
    setCardiologyData({ ...getData });

  };

  const templatesList = async () => {
    let filters: any = {};
    filters["testId"] = apiBody?.testId;
    let templateIds: any[] = [];
    // const getTemplatesList = await ordersService.getTemplateForTestMap(
    //   "sku|060fd9c2-6f5a-43fb-945b-1daa885e054d",
    //   cardiologyData?.departmentInfo?.departmentId
    // );
    // const templatedata = await ordersService.getTemplateFromTemplateId(
    //   getTemplatesList?.data?.temlateForTest?.templateIds
    // );
    // console.log(getTemplatesList, "radtemplate");
    // console.log(templatedata, `radtemplatedata1234`);
    // setTemplatesListbyDep(templatedata?.data?.templates);

    if (cardiologyData) {
      await ordersService
        .getTemplateByFacility(
          cardiologyData?.testId,
          cardiologyData?.departmentInfo?.departmentId, cardiologyData?.facilityInfo?.facilityId
        )
        .then((res: any) => {
          setTemplatesListbyDep(res?.data?.templates);
          // for (let i = 0; i < res?.data?.templates?.length; i++) {
          //   templateIds.push(res?.data?.templates[i]?.templateId);
          // }
        });
      // console.log("templateIds", templateIds);
      // if (templateIds != undefined) {
      //   await ordersService
      //     .getTemplateFromTemplateId(templateIds)
      //     .then((res: any) => {
      //       setTemplatesListbyDep(res?.data?.templates);
      //     });
      // }
    }
  };

  const selectTemplatedHandler = async (e: any) => {
    let selectedTemplate: any[] = [];
    selectedTemplate = templatesListbyDep.filter(
      (template: any) => template?.templateId === e
    );
    setTemplateContent(selectedTemplate?.[0]?.templateContent);
    setSelectedTemplate(selectedTemplate?.[0]);
  };

  return (
    <Modal
      open={open}
      onCancel={() => setOpen(false)}
      okText="Save"
      onOk={() => saveTemplateHandler()}
      okButtonProps={{ className: "rounded-md", disabled: disableSaveButton }}
      cancelButtonProps={{ className: "rounded-md" }}
      title="Cardiology Notes"
      width="60%"
      bodyStyle={{
        overflow: "visible",
      }}
    >
      <div style={{ maxHeight: "450px", overflowY: "auto" }}>
        <Select
          placeholder="Select Template for Test"
          className="w-60 mb-2"
          onChange={(e) => selectTemplatedHandler(e)}
          options={templatesListbyDep.map((item: any) => ({
            label: item.templateName,
            value: item.templateId,
          }))}
        />
        <TemplateEdit
          templateContent={templateContent}
          setTemplateContent={setTemplateContent}
        />
        {cardiologyData?.status ===
        CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ? (
          <div className="p-2 w-full h-full border border-gray-200 overflow-y-scroll ml-2 text-left">
            <p className="text-center font-extrabold text-decoration-line: underline mb-2">
              Old Report
            </p>
            <ShortenedText
              className="text-left"
              text={
                cardiologyData?.reportNotes?.[
                  cardiologyData?.reportNotes?.length - 1
                ]?.notes
              }
            />
            {/* <p>{radiologyData?.reportNotes?.[radiologyData?.reportNotes?.length - 1]?.notes}</p> */}
            {/* {console.log("radiology hey", radiologyData)} */}
          </div>
        ) : null}
      </div>
    </Modal>
    // <Transition.Root show={open} as={Fragment}>
    //   <Dialog
    //     as="div"
    //     className="relative z-10"
    //     initialFocus={cancelButtonRef}
    //     onClose={setOpen}
    //   >
    //     <Transition.Child
    //       as={Fragment}
    //       enter="ease-out duration-300"
    //       enterFrom="opacity-0"
    //       enterTo="opacity-100"
    //       leave="ease-in duration-200"
    //       leaveFrom="opacity-100"
    //       leaveTo="opacity-0"
    //     >
    //       <div className="fixed inset-0 bg-secondary-500 bg-opacity-75 transition-opacity" />
    //     </Transition.Child>

    //     <div className="fixed inset-0 overflow-y-auto">
    //       <div className="flex items-end sm:items-center justify-center max-w-full text-center sm:p-0">
    //         <Transition.Child
    //           as={Fragment}
    //           enter="ease-out duration-300"
    //           enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
    //           enterTo="opacity-100 translate-y-0 sm:scale-100"
    //           leave="ease-in duration-200"
    //           leaveFrom="opacity-100 translate-y-0 sm:scale-100"
    //           leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
    //         >
    //           <Dialog.Panel className="relative bg-onPrimary rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-5xl lg:w-full">
    //             <div className="bg-secondary-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
    //               <button
    //                 type="button"
    //                 className="rounded text-lg text-bold"
    //                 onClick={() => setOpen(false)}
    //               >
    //                 X
    //               </button>
    //             </div>

    //             <div className="bg-onPrimary px-4 pb-4 sm:p-6 sm:pb-4">
    //               <div className="">
    //                 <div className=" p-4 text-center ">
    //                   <h4>Cardiology Notes</h4>
    //                   <div className="mb-8 flex justify-between">
    //                     <div className="pl-2">
    //                       <select
    //                         name=""
    //                         id=""
    //                         className="z-10 cursor-pointer text-sm bg-white divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700"
    //                         onChange={(e) => selectTemplatedHandler(e)}
    //                       >
    //                         <option value="Select Template" hidden>
    //                           Select Template
    //                         </option>
    //                         {templatesListbyDep?.map((list: any) => (
    //                           <option
    //                             key={list?.templateId}
    //                             value={list?.templateId}
    //                           >
    //                             {list?.templateName}
    //                           </option>
    //                         ))}
    //                       </select>
    //                     </div>

    //                     <div>
    //                       {
    //                         disableSaveButton === false ? (
    //                           <button
    //                             onClick={saveTemplateHandler}
    //                             className="float inline-flex items-center mx-4 px-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
    //                           >
    //                             SAVE
    //                           </button>
    //                         ) : null
    //                       }

    //                     </div>
    //                   </div>

    //                   {loading ? (
    //                     <div className="mb-8 ml-4">
    //                       <Loader />
    //                     </div>
    //                   ) : null}

    //                   {/* CK Edit Component */}

    //                   <TemplateEdit
    //                     templateContent={templateContent}
    //                     setTemplateContent={setTemplateContent}
    //                   />
    //                   {cardiologyData?.status ===
    //                     CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ? (
    //                     <div className="p-2 w-full h-full border border-gray-200 overflow-y-scroll ml-2 text-left">
    //                       <p className="text-center font-extrabold text-decoration-line: underline mb-2">
    //                         Old Report
    //                       </p>
    //                       <ShortenedText
    //                         className="text-left"
    //                         text={
    //                           cardiologyData?.reportNotes?.[
    //                             cardiologyData?.reportNotes?.length - 1
    //                           ]?.notes
    //                         }
    //                       />
    //                       {/* <p>{cardiologyData?.reportNotes?.[cardiologyData?.reportNotes?.length - 1]?.notes}</p> */}
    //                       {/* {console.log("cardiology hey", cardiologyData)} */}
    //                     </div>
    //                   ) : null}
    //                 </div>
    //               </div>
    //             </div>
    //           </Dialog.Panel>
    //         </Transition.Child>
    //       </div>
    //     </div>
    //   </Dialog>
    // </Transition.Root>
  );
};

export default TemplatesPreviewModal;
