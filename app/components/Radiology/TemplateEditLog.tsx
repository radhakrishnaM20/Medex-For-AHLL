//@ts-nocheck

import React from "react";
import { Fragment, useEffect, useState } from "react";
import AlertMesseages from "../Billing/AlertMesseages";
import TemplatesModal from "./TemplatesModal";
import ViewTemplatesModal from "./ViewTemplatesModal"
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import Loader from "../Billing/Loader";
import { nanoid } from "nanoid";
import { Printer } from "heroicons-react";
import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";

import blobService from "../../services/blob.service";
import { PaperClipIcon } from "@heroicons/react/outline";
import {
  MedexDiagnosisStatus,
  medexDiagnosisStatusDisplayName,
} from "../../models/MedexOrder";
import scmService from "../../services/scm.service";
import DailogBox from "../Billing/DailogBox";
import radiologyService from "../../services/radiology.service";
import { toast } from "react-toastify";
import { PREFERENCE_TYPES } from "../../constants";
import RemarksModel from "./RemarksModel";
import Notes from "./Notes";
import * as Handlebars from "handlebars";
import moment from "moment";

// import AddDocumentModal from "./addDocumentModal";

function TemplateEditLog({
  radiologyData,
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
  setRadiologyData,
  setReversedReportNotes
}: any) {
  const conductionStatus = [
    "Patient Arrived",
    "Conduction completed",
    "Scheduled for transcriptionist",
    "Report in Progress",
    "Report Completed",
    "Validated",
    "Complete",
  ];
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [loading, setLoading] = useState(false);
  const [logo, setLogo] = useState("");

  const [templateModal, setTemplateModal] = useState(false);
  const [templateInfo, setTemplateInfo] = useState("");

  const [showDocumentDiv, setShowDocumentDiv] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);

  const [imgName, setImgName] = useState("");
  const [docName, setDocName] = useState("");

  const [usedFilms, setUsedFilms] = useState("");
  const [usedFilmType, setUsedFilmType] = useState({
    id: 0,
    item_Name: "",
  });
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [buttonHide, setButtonHide] = useState(false);
  const [quantityButtonHide, setQuantityButtonHide] = useState(false);
  const [availableQuantity, setAvailableQuantity] = useState(0);

  const [openCommentBox, setOpenCommentBox] = useState(false);
  // const [open, setOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  console.log(lastObjAddendum, "lastObjAddendum in test info");
  console.log("radiologyData", radiologyData);
  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  // if(radiologyData){
  //   setReversedReportNotes(radiologyData?.reportNotes?.reverse())
  // }

  
  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
    if (userPreferences?.length > 0) {
      let Logo = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.PRINT_LOGOS
      );
      setLogo(Logo);
    }
  };

  const notes = (e: any) => {
    apiBody.notes = rejectReason;
    console.log("notess", rejectReason);
    setOpenCommentBox(false);
  };

  const editPreview = (notes) => {
    setTemplateModal(true);
    setLoading(true);
    setTemplateInfo(notes);
    setLoading(false);
  };

  const viewPreview = (notes) => {
    setTemplateModal(true);
    setLoading(true);
    setTemplateInfo(notes);
    setLoading(false);
  };

  function ShortenedText({ text, maxLength }) {
    const [showFullText, setShowFullText] = useState(false);

    const toggleText = () => {
      setShowFullText(!showFullText);
    };

    return (
      <div>
        {showFullText ? (
          <div dangerouslySetInnerHTML={{ __html: text }} />
        ) : (
          <div dangerouslySetInnerHTML={{ __html: text.slice(0, maxLength) }} />
        )}
      </div>
    );
  }

  console.log(radiologyData, "notes");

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
                      Note Id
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
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      View/Edit
                    </th>
                    {/* <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Action
                    </th> */}
                  </tr>
                </thead>
                <tbody className="bg-onPrimary divide-y divide-gray-200">
                  {reversedReportNotes?.map((notes: any, idx: any) => (
                    <tr key={idx}>
                      {console.log("notes", notes)}

                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {idx + 1}
                      </td>

                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {notes?.noteId}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {notes?.createdBy}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {notes?.updatedBy}
                      </td>

                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {notes?.updatedAt
                          ? new Date(notes?.updatedAt * 1000).toLocaleString()
                          : "Not Available"}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className=" p-2 w-72 h-28 border border-gray-200 overflow-y-scroll">
                          <ShortenedText text={notes?.notes} />
                        </div>
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {
                          idx === 0 ?
                          <div>
                          <button
                            className="px-2 bg-red"
                            onClick={() => editPreview(notes?.notes)}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth="1.5"
                              stroke="currentColor"
                              class="w-6 h-6"
                            >
                              <path
                                strokeLinecap="round"
                                stroke-linejoin="round"
                                d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                              />
                            </svg>
                          </button>
                        </div>:
                        <div>
                        <button
                          className="px-2 bg-red"
                          onClick={() => viewPreview(notes?.notes)}
                          // disabled={true}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="1.5"
                            stroke="currentColor"
                            class="w-6 h-6"
                          >
                            <path
                              strokeLinecap="round"
                              stroke-linejoin="round"
                              d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                            />
                          </svg>
                        </button>
                      </div>
                        }
                      </td>
                      {/* <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="space-x-3 space-y-3">
                          <div
                            className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip="Print Report"
                          >
                            <Printer
                              type="submit"
                              onClick={() => printForReports(notes)}
                            ></Printer>
                          </div>
                        </div>
                      </td> */}
                    </tr>
                  ))}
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
        setRadiologyData = {setRadiologyData}
        setReversedReportNotes = {setReversedReportNotes}
      ></TemplatesModal>

       <ViewTemplatesModal
        lastObjAddendum={lastObjAddendum}
        setLastObjAddendum={setLastObjAddendum}
        open={templateModal}
        setOpen={setTemplateModal}
        templateInfo={templateInfo}
        setTemplateInfo={setTemplateInfo}
        apiBody={apiBody}
        setApiBody={setApiBody}
        loading={loading}
        setRadiologyData = {setRadiologyData}
        setReversedReportNotes = {setReversedReportNotes}
      ></ViewTemplatesModal>
      <Notes
        open={openCommentBox}
        setOpen={setOpenCommentBox}
        setRejectReason={setRejectReason}
        notes={notes}
        // rejectDiscount={rejectDiscount}
      />
    </>
  );
}

export default TemplateEditLog;
