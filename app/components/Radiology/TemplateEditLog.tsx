//@ts-nocheck

import React from "react";
import { Fragment, useEffect, useState } from "react";
import AlertMesseages from "../Billing/AlertMesseages";
import TemplatesModal from "./TemplatesModal";
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import Loader from "../Billing/Loader";
import { nanoid } from "nanoid";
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
  setLastObjAddendum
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

  console.log(lastObjAddendum,"lastObjAddendum in test info")

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);
  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };

  const notes = (e: any) => {
    apiBody.notes = rejectReason;
    console.log("notess", rejectReason);
    setOpenCommentBox(false);
  };

  const editPreview = () => {
    setTemplateModal(true);
    setLoading(true);
    setTemplateInfo(apiBody?.templateInfo?.templateContent);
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
          <div
            dangerouslySetInnerHTML={{ __html: text.slice(0, maxLength) }}
          />
        
        )}
      </div>
    );
  }
// Example usage
const htmlContent = '<p>This is your HTML content... This is your HTML content...This is your HTML content...This is your HTML content...This is your HTML content...This is your HTML content...This is your HTML content...This is your HTML content...This is your HTML content...This is your HTML content</p>'; // Replace with your HTML content
const maxLength = 30; // Set the maximum length of the text to display initially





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
            <div className=" border-b border-gray-200 sm:rounded-lg shadow-lg">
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
                      Template Name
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
                  </tr>
                </thead>
                <tbody className="bg-onPrimary divide-y divide-gray-200">
                  <tr>
                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      1
                    </td>

                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                     test template 1
                      
                    </td>
                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
Admin radiology
                    </td>
                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                   Shreya Jukareddy
                    </td>

                
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                   Dec 6th, 2022
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        <ShortenedText text={htmlContent} maxLength={maxLength} />
      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
          

                    

                        <div>
                          <button
                          className="px-2 bg-red"
                            onClick={() => setOpenCommentBox(true)}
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
                   
                     
                      </td>
              
                  </tr>
                </tbody>
              </table>
            </div>
            <div>
        
      
        </div>
        </div>

            
          </div>

        <TemplatesModal
        lastObjAddendum={lastObjAddendum}
        setLastObjAddendum={setLastObjAddendum}
          open={templateModal}
          setOpen={setTemplateModal}
          templateInfo={templateInfo}
          apiBody={apiBody}
          setApiBody={setApiBody}
          loading={loading}
        ></TemplatesModal>

        <Notes
          open={openCommentBox}
          setOpen={setOpenCommentBox}
          setRejectReason={setRejectReason}
          notes={notes}
          // rejectDiscount={rejectDiscount}
        />
      </div>
    </>
  );
}

export default TemplateEditLog;
