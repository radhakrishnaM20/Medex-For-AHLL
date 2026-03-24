// //@ts-nocheck

// import React from "react";
// import { Fragment, useEffect, useState } from "react";
// import AlertMesseages from "../Billing/AlertMesseages";
// import TemplatesModal from "./TemplatesModal";
// import ordersService from "../../services/orders.service";
// import { useAppSelector } from "../../redux/hooks";
// import scmService from "../../services/scm.service";
// import DailogBox from "../Billing/DailogBox";
// import cardiologyService from "../../services/cardiology.service";
// import { toast } from "react-toastify";
// import { PREFERENCE_TYPES } from "../../constants";
// import ViewTemplateNotes from "./ViewTemplateNotes";
// import { CardiologyStatus } from "../../schemaFiles/cardiologySchema";
// import { dateNew } from "../../components/Billing/ReUsableFunctions";
// import moment from "moment";

// function TemplateEditLog({
//   cardiologyData,
//   templatesList,
//   apiBody,
//   setApiBody,
//   changeStatus,
//   uploadedDocuments,
//   setUploadedDocuments,
//   setUploadedImage,
//   uploadedImage,
//   lastObjAddendum,
//   setLastObjAddendum,
//   reversedReportNotes,
//   setCardiologyData,
//   setReversedReportNotes,
//   disableSaveButton,
//   setDisableSaveButton
// }: any) {
//   const conductionStatus = [
//     "Patient Arrived",
//     "Conduction completed",
//     "Scheduled for transcriptionist",
//     "Report in Progress",
//     "Report Completed",
//     "Validated",
//     "Complete",
//   ];
//   const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
//   const [loading, setLoading] = useState(false);
//   const [logo, setLogo] = useState("");

//   const [templateModal, setTemplateModal] = useState(false);
//   const [viewTemplateModal, setViewTemplateModal] = useState(false);
//   const [templateInfo, setTemplateInfo] = useState("");

//   const [showDocumentDiv, setShowDocumentDiv] = useState(false);
//   const [showImageUpload, setShowImageUpload] = useState(false);

//   const [imgName, setImgName] = useState("");
//   const [docName, setDocName] = useState("");

//   const [usedFilms, setUsedFilms] = useState("");
//   const [usedFilmType, setUsedFilmType] = useState({
//     id: 0,
//     item_Name: "",
//   });
//   const [titleDataValue, setTitleDatavalue] = useState("");
//   const [open, setOpen] = useState(false);
//   const [buttonHide, setButtonHide] = useState(false);
//   const [quantityButtonHide, setQuantityButtonHide] = useState(false);
//   const [availableQuantity, setAvailableQuantity] = useState(0);

//   const [openCommentBox, setOpenCommentBox] = useState(false);
//   // const [open, setOpen] = useState(false);
//   const [rejectReason, setRejectReason] = useState("");

//   const [alertMessageStatus, setAlertMessageStatus] = useState(false);
//   const [alertMessage, setAlertMessage] = useState("");
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
//   const userPreferences: any = useAppSelector(
//     (state: any) => state.preferences
//   );

//   useEffect(() => {
//     if (userPreferences) {
//       getAhllAppScopes();
//     }
//   }, [userPreferences]);


//   const getAhllAppScopes = async () => {
//     if (userPreferences?.length > 0) {
//       let preferneces = userPreferences?.find(
//         (AllScopes: any) =>
//           AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
//       );
//       setOneHubUserPreferences(preferneces);
//     }
//     if (userPreferences?.length > 0) {
//       let Logo = userPreferences?.find(
//         (AllScopes: any) =>
//           AllScopes?.preferenceType === PREFERENCE_TYPES?.PRINT_LOGOS
//       );
//       setLogo(Logo);
//     }
//   };
  
//   const notes = (e: any) => {
//     apiBody.notes = rejectReason;
    
//     setOpenCommentBox(false);
//   };

//   const editPreview = (notes) => {
//     setTemplateModal(true);
//     setLoading(true);
//     setTemplateInfo(notes);
//     setDisableSaveButton(()=>false);
//     setLoading(false);
//   };

//   const viewNotes = (notes) => {
//     setTemplateInfo(notes);
//     setViewTemplateModal(true);
//   };

//   function ShortenedText({ text, maxLength }) {
//     const [showFullText, setShowFullText] = useState(false);

//     const toggleText = () => {
//       setShowFullText(!showFullText);
//     };

//     return (
//       <div>
//         {showFullText ? (
//           <div dangerouslySetInnerHTML={{ __html: text }} />
//         ) : (
//           <div
//             dangerouslySetInnerHTML={{ __html: text?.slice(0, maxLength) }}
//           />
//         )}
//       </div>
//     );
//   }

//   return (
//     <>
//       <div>
//         <DailogBox
//           open={open}
//           setOpen={setOpen}
//           titleDataValue={titleDataValue}
//         />
//         <div>
//           <AlertMesseages
//             open={alertMessageStatus}
//             setOpen={setAlertMessageStatus}
//             message={alertMessage}
//           />
//         </div>
//       </div>
//       <div className="pt-4">
//         <h1 className="font-bold px-6 py-3 text-left text-xs text-black uppercase tracking-wider">
//           Templates Log
//         </h1>
//         <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12 ">
//           <div className="py-2 align-middle sm:px-6 lg:px-8">
//             <div className="">
//               <table className="w-full p-2 m-1 divide-gray-200">
//                 <thead className="w-full bg-gray-100">
//                   <tr className="">
//                     <th
//                       scope="col"
//                       className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                     >
//                       S.No
//                     </th>
//                     <th
//                       scope="col"
//                       className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                     >
//                       Created By
//                     </th>
//                     <th
//                       scope="col"
//                       className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                     >
//                       Updated By
//                     </th>
//                     <th
//                       scope="col"
//                       className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                     >
//                       Updated At
//                     </th>
//                     <th
//                       scope="col"
//                       className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                     >
//                       Updated Notes
//                     </th>
//                     {oneHubUserPreferences?.preferenceInfo?.cardiologyActions
//                       ?.config?.isCardiologyEdittemplateEnable ? (
//                       <th
//                         scope="col"
//                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                       >
//                         View/Edit
//                       </th>
//                     ) : null}
//                     {/* <th
//                       scope="col"
//                       className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                     >
//                       Action
//                     </th> */}
//                   </tr>
//                 </thead>
//                 <tbody className="bg-onPrimary divide-y divide-gray-200">
//                   {reversedReportNotes?.map((notes: any, idx: any) => (
//                     <tr key={idx}>
                     
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         {idx + 1}
//                       </td>
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         {notes?.createdBy}
//                       </td>
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         {notes?.updatedBy}
//                       </td>

//                       <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         {/* {notes?.updatedAt
//                           ? new Date(notes?.updatedAt * 1000).toLocaleString()
//                           : "Not Available"} */}
                    

//                         {notes?.updatedAt ?
//                           <div className="flex space-x-2">
                       
//                           <div>
//                           {dateNew(notes?.updatedAt)}
//                           </div>
//                           <div>
//                             {moment(
//                               new Date(
//                                 notes?.updatedAt * 1000
//                               )
//                             )
//                               .utc(true)
//                               .format("hh:mm:ss A")}
//                           </div>
//                         </div>
                      
//                         : "Not Available"}
//                       </td>
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         <div className=" p-2 w-72 h-28 border border-gray-200 overflow-y-scroll">
//                           <ShortenedText text={notes?.notes} />
//                         </div>
//                       </td>
//                       {oneHubUserPreferences?.preferenceInfo?.cardiologyActions
//                         ?.config?.isCardiologyEdittemplateEnable ? (
//                         <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                           <div>
//                             {idx === 0 &&
//                             cardiologyData?.status !==
//                               CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM &&
//                             idx === 0 &&
//                             cardiologyData?.status !==
//                               CardiologyStatus.REPORT_SIGNED_OFF ? (
//                               <button
//                                 className="px-2 bg-red"
//                                 onClick={() => editPreview(notes?.notes)}
//                               >
//                                 <svg
//                                   xmlns="http://www.w3.org/2000/svg"
//                                   fill="none"
//                                   viewBox="0 0 24 24"
//                                   strokeWidth="1.5"
//                                   stroke="currentColor"
//                                   class="w-6 h-6"
//                                 >
//                                   <path
//                                     strokeLinecap="round"
//                                     stroke-linejoin="round"
//                                     d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
//                                   />
//                                 </svg>
//                               </button>
//                             ) : (
//                               <button
//                                 className="px-2 bg-red"
//                                 onClick={() => {
//                                   viewNotes(notes?.notes);
//                                 }}
//                               >
//                                 <svg
//                                   xmlns="http://www.w3.org/2000/svg"
//                                   fill="none"
//                                   viewBox="0 0 24 24"
//                                   strokeWidth={1.5}
//                                   stroke="currentColor"
//                                   className="w-6 h-6"
//                                 >
//                                   <path
//                                     strokeLinecap="round"
//                                     strokeLinejoin="round"
//                                     d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
//                                   />
//                                 </svg>
//                               </button>
//                             )}
//                           </div>
//                         </td>
//                       ) : null}
//                       {/* <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         <div className="space-x-3 space-y-3">
//                           <div
//                             className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                             data-tip="Print Report"
//                           >
//                             <Printer
//                               type="submit"
//                               onClick={() => printForReports(notes)}
//                             ></Printer>
//                           </div>
//                         </div>
//                       </td> */}
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//             <div></div>
//           </div>
//         </div>
//       </div>

//       <TemplatesModal
//         lastObjAddendum={lastObjAddendum}
//         setLastObjAddendum={setLastObjAddendum}
//         open={templateModal}
//         setOpen={setTemplateModal}
//         templateInfo={templateInfo}
//         setTemplateInfo={setTemplateInfo}
//         apiBody={apiBody}
//         setApiBody={setApiBody}
//         loading={loading}
//         cardiologyUpdateData={cardiologyData}
//         setCardiologyData={setCardiologyData}
//         setReversedReportNotes={setReversedReportNotes}
//         disableSaveButton={disableSaveButton}
//         setDisableSaveButton={setDisableSaveButton}
//       ></TemplatesModal>

//       <ViewTemplateNotes
//         open={viewTemplateModal}
//         setOpen={setViewTemplateModal}
//         templateInfo={templateInfo}
//       ></ViewTemplateNotes>
//     </>
//   );
// }

// export default TemplateEditLog;

//@ts-nocheck

import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import AlertMesseages from "../Billing/AlertMesseages";
import TemplatesModal from "./TemplatesModal";
import { useAppSelector } from "../../redux/hooks";
import DailogBox from "../Billing/DailogBox";
import { PREFERENCE_TYPES } from "../../constants";
import ViewTemplateNotes from "./ViewTemplateNotes";
import { CardiologyStatus } from "../../schemaFiles/cardiologySchema";
import { dateNew } from "../../components/Billing/ReUsableFunctions";
import moment from "moment";

/** Defined outside parent so identity is stable — avoids remounting row state each render. */
const ShortenedText = memo(function ShortenedText({ text, maxLength }) {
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
});

function TemplateEditLog({
  cardiologyData,
  templatesList,
  apiBody,
  setApiBody,
  changeStatus,
  uploadedDocuments,
  setUploadedDocuments,
  setUploadedImage,
  uploadedImage,
  lastObjAddendum,
  setLastObjAddendum,
  reversedReportNotes,
  setCardiologyData,
  setReversedReportNotes,
  disableSaveButton,
  setDisableSaveButton,
}: any) {
  const [loading, setLoading] = useState(false);

  const [templateModal, setTemplateModal] = useState(false);
  const [viewTemplateModal, setViewTemplateModal] = useState(false);
  const [templateInfo, setTemplateInfo] = useState("");

  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);

  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(() => {
    if (!userPreferences?.length) {
      return;
    }
    const preferences = userPreferences.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
    );
    setOneHubUserPreferences(preferences);
  }, [userPreferences]);

  const isCardiologyEditTemplateEnabled = useMemo(
    () =>
      !!oneHubUserPreferences?.preferenceInfo?.cardiologyActions?.config
        ?.isCardiologyEdittemplateEnable,
    [oneHubUserPreferences]
  );

  const reportStatus = cardiologyData?.status;
  const canShowEditForFirstRow = useMemo(
    () =>
      reportStatus !== CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM &&
      reportStatus !== CardiologyStatus.REPORT_SIGNED_OFF,
    [reportStatus]
  );

  const preparedRows = useMemo(() => {
    const list = reversedReportNotes ?? [];
    return list.map((notes: any, idx: number) => {
      const updatedAt = notes?.updatedAt;
      return {
        notes,
        idx,
        rowKey: notes?.noteId ?? `${updatedAt ?? "n"}-${idx}`,
        formattedDate:
          updatedAt != null ? dateNew(updatedAt) : null,
        formattedTime:
          updatedAt != null
            ? moment(new Date(updatedAt * 1000))
                .utc(true)
                .format("hh:mm:ss A")
            : null,
      };
    });
  }, [reversedReportNotes]);

  const editPreview = useCallback(
    (noteContent: any) => {
      setTemplateModal(true);
      setLoading(true);
      setTemplateInfo(noteContent);
      setDisableSaveButton(false);
      setLoading(false);
    },
    [setDisableSaveButton]
  );

  const viewNotes = useCallback((noteContent: any) => {
    setTemplateInfo(noteContent);
    setViewTemplateModal(true);
  }, []);

  return (
    <>
      <div>
        <DailogBox
          open={open}
          setOpen={setOpen}
          titleDataValue={titleDataValue}
        />
        <div>
          <AlertMesseages
            open={alertMessageStatus}
            setOpen={setAlertMessageStatus}
            message={alertMessage}
          />
        </div>
      </div>
      <div className="pt-4">
        <h1 className="font-bold px-6 py-3 text-left text-xs text-black uppercase tracking-wider">
          Templates Log
        </h1>
        <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12 ">
          <div className="py-2 align-middle sm:px-6 lg:px-8">
            <div className="">
              <table className="w-full p-2 m-1 divide-gray-200">
                <thead className="w-full bg-gray-100">
                  <tr className="">
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      S.No
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Created By
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Updated By
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Updated At
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Updated Notes
                    </th>
                    {isCardiologyEditTemplateEnabled ? (
                      <th
                        scope="col"
                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                      >
                        View/Edit
                      </th>
                    ) : null}
                  </tr>
                </thead>
                <tbody className="bg-onPrimary divide-y divide-gray-200">
                  {preparedRows.map(
                    ({
                      notes,
                      idx,
                      rowKey,
                      formattedDate,
                      formattedTime,
                    }) => (
                      <tr key={rowKey}>
                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {idx + 1}
                        </td>
                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {notes?.createdBy}
                        </td>
                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {notes?.updatedBy}
                        </td>

                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {notes?.updatedAt ? (
                            <div className="flex space-x-2">
                              <div>{formattedDate}</div>
                              <div>{formattedTime}</div>
                            </div>
                          ) : (
                            "Not Available"
                          )}
                        </td>
                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className=" p-2 w-72 h-28 border border-gray-200 overflow-y-scroll">
                            <ShortenedText text={notes?.notes} />
                          </div>
                        </td>
                        {isCardiologyEditTemplateEnabled ? (
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <div>
                              {idx === 0 && canShowEditForFirstRow ? (
                                <button
                                  type="button"
                                  className="px-2 bg-red"
                                  onClick={() => editPreview(notes?.notes)}
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth="1.5"
                                    stroke="currentColor"
                                    className="w-6 h-6"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                                    />
                                  </svg>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="px-2 bg-red"
                                  onClick={() => {
                                    viewNotes(notes?.notes);
                                  }}
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={1.5}
                                    stroke="currentColor"
                                    className="w-6 h-6"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                                    />
                                  </svg>
                                </button>
                              )}
                            </div>
                          </td>
                        ) : null}
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
            <div></div>
          </div>
        </div>
      </div>

      <TemplatesModal
        lastObjAddendum={lastObjAddendum}
        setLastObjAddendum={setLastObjAddendum}
        open={templateModal}
        setOpen={setTemplateModal}
        templateInfo={templateInfo}
        setTemplateInfo={setTemplateInfo}
        apiBody={apiBody}
        setApiBody={setApiBody}
        loading={loading}
        cardiologyUpdateData={cardiologyData}
        setCardiologyData={setCardiologyData}
        setReversedReportNotes={setReversedReportNotes}
        disableSaveButton={disableSaveButton}
        setDisableSaveButton={setDisableSaveButton}
      ></TemplatesModal>

      <ViewTemplateNotes
        open={viewTemplateModal}
        setOpen={setViewTemplateModal}
        templateInfo={templateInfo}
      ></ViewTemplateNotes>
    </>
  );
}

export default TemplateEditLog;
