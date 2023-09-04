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

function TestInfo({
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
  console.log(oneHubUserPreferences, `oneHubUserPreferences111111`);
  console.log(radiologyData, "radiologyy dataaaaaa");
  console.log(
    "showDocumentDivshowDocument",
    showDocumentDiv || apiBody?.reportDocuments?.length > 0
  );

  console.log(apiBody, "apiiiibodyy");

  const selectingTemplate = async (e: any) => {
    setTemplateModal(true);
    console.log(e.target.value, "template option");
    setLoading(true);
    setTemplateInfo("");
    let filter: any = {};
    filter["templateId"] = e.target.value;
    filter["facilityId"] = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    const template = await ordersService.getTemplatesByTemplateId(filter);
    console.log(template, "templateeee");
    setTemplateInfo(template?.data?.templates);

    setLoading(false);
  };
  console.log(templateInfo, `templateInfo123`);

  const selectingFilmType = async (e: any) => {
    console.log(e.target.selectedOptions?.[0]?.innerText, `e.target.value`);
    let filters = {};
    filters["location_id"] =
      loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    let scm_item_ids: any = [];
    scm_item_ids.push(e.target.value);
    if (scm_item_ids.length > 0)
      filters["item_variant_id"] = scm_item_ids.toString();
    filters["department_id"] = radiologyData?.departmentInfo?.departmentId;
    const getScmData = await scmService.availableQuantity(filters);

    getScmData?.data?.available?.map((quantity: any) => {
      if (
        quantity?.item_variant_id === Number(e.target.value) &&
        quantity?.available_quantity >= radiologyData?.requiredFilms
      ) {
        console.log(quantity?.available_quantity, "available quantity");
        setAvailableQuantity(quantity?.available_quantity);
        usedFilmType.id = e.target.value;
        usedFilmType.item_Name = e.target.selectedOptions?.[0]?.innerText;
        setUsedFilmType(usedFilmType);

        setButtonHide(true);
        setQuantityButtonHide(true);
      } else {
        setOpen(true);
        setTitleDatavalue("Quantity not available");
        setButtonHide(false);
      }
    });
  };

  console.log(usedFilmType, "usedFilmtypeee");

  const uploadImg = async (event: any) => {
    if (apiBody?.reportImages?.length > 0) {
      uploadedImage = apiBody?.reportImages;
    }
    setLoading(true);
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      //   setGenericDocs(imageData);
    };
    console.log(file[0], "fileee");

    if (file[0]?.size > 2560000) {
      setAlertMessageStatus(true);
      setAlertMessage("please select a file less than 25mb");
      setLoading(false);
      return;
    }

    if (
      file[0]?.type === "image/jpeg" ||
      file[0]?.type === "image/jpg" ||
      file[0]?.type === "image/png"
    ) {
      const formData = new FormData();
      formData.append("file", file[0]);
      const photoid = nanoid();
      const data = {
        photoid: photoid,
        thumbnailWidth: 65,
        thumbnailHeight: 65,
        file: formData,
      };
      const uploadResult = await blobService.uploadBlob(data);
      const result = JSON.parse(JSON.stringify(uploadResult));
      console.log(result.data.data, `blobyrll`);

      uploadedImage.push({
        url: result?.data?.data?.blobUrl,
        documentName: imgName
          ? imgName
          : result?.data?.data?.extraInfo?.fileOriginalName,
      });

      setImgName("");
      setUploadedImage(uploadedImage);
      console.log(uploadedImage, `Uploaded Img`);
      setLoading(false);
    } else {
      setAlertMessageStatus(true);
      setAlertMessage("please select a file format like jpg/jpeg/png");
      setLoading(false);
      return;
    }
  };

  const uploadDoc = async (event: any) => {
    if (apiBody?.reportDocuments?.length > 0) {
      uploadedDocuments = apiBody?.reportDocuments;
    }

    setLoading(true);
    const file = event.target.files;
    let reader = new FileReader();
    reader?.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      //   setGenericDocs(imageData);
    };
    console.log(file[0], "fileee");

    if (file[0]?.size > 2560000) {
      setAlertMessageStatus(true);
      setAlertMessage("please select a file less than 25mb");
      setLoading(false);
      return;
    }
    if (
      file[0]?.type === "application/pdf" ||
      file[0]?.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      const formData = new FormData();
      formData.append("file", file[0]);
      const photoid = nanoid();
      const data = {
        photoid: photoid,
        thumbnailWidth: 65,
        thumbnailHeight: 65,
        file: formData,
      };
      const uploadResult = await blobService.uploadBlob(data);
      const result = JSON.parse(JSON.stringify(uploadResult));
      console.log(result.data.data, `blobyrll`);

      uploadedDocuments.push({
        url: result?.data?.data?.blobUrl,
        documentName: docName
          ? docName
          : result?.data?.data?.extraInfo?.fileOriginalName,
      });

      setDocName("");
      setUploadedDocuments(uploadedDocuments);
      // apiBody.uploadedDocuments.push(uploadedDocuments)
      console.log(uploadedDocuments, `Uploaded Doc`);
      setLoading(false);
    } else {
      setAlertMessageStatus(true);
      setAlertMessage("please select a file format like pdf/doc/docx");
      setLoading(false);
      return;
    }
  };

  const deleteDocs = async (uploadedFile: any) => {
    setLoading(true);
    console.log(uploadedFile, `uploadedFile123`);
    let newBlobUrl = uploadedDocuments?.filter(
      (value: any) => value.url !== uploadedFile.url
    );
    console.log(newBlobUrl, `newBlobUrl`);
    setUploadedDocuments(newBlobUrl);
    setLoading(false);
    // apiData.supportedDocuments = newBlobUrl;
  };

  const deleteImgs = async (uploadedFile: any) => {
    setLoading(true);
    console.log(uploadedFile, `uploadedFile123`);
    let newBlobUrl = uploadedImage?.filter(
      (value: any) => value.url !== uploadedFile.url
    );
    console.log(newBlobUrl, `newBlobUrl`);
    setUploadedImage(newBlobUrl);
    setLoading(false);
    // apiData.supportedDocuments = newBlobUrl;
  };

  const imgNames = (e: any) => {
    setImgName(e.target.value);
  };

  const docNames = (e: any) => {
    setDocName(e.target.value);
  };

  const notes = (e: any) => {
    apiBody.notes = rejectReason;
    console.log("notess", rejectReason);
    setOpenCommentBox(false);
  };

  const filmsUsed = (e: any) => {
    setUsedFilms(e.target.value);
    setQuantityButtonHide(true);
  };

  console.log(usedFilms, "usedFilms");

  const editPreview = () => {
    setTemplateModal(true);
    setLoading(true);
    setTemplateInfo(apiBody?.templateInfo?.templateContent);
    setLoading(false);
  };

  const showDocHandler = () => {
    setShowDocumentDiv(true);
  };

  const updateFilmsUsed = async () => {
    if (usedFilms > availableQuantity) {
      setOpen(true);
      setTitleDatavalue("Quantity not available");
    } else {
      let body: any = {};
      body = {
        noOfFilmsUsed: usedFilms,
        filmsType: usedFilmType,
      };
      let scmBody: any = {
        order_id: radiologyData?.orderInfo?.orderId,
        patient_id: radiologyData?.customerInfo?.appUserDisplayId,
        location_id: radiologyData?.facilityInfo?.facilityId,
        fulfillment_id: radiologyData?.fulfillmentId,
        consumptions: [
          {
            item_variant_id: Number(usedFilmType?.id),
            consumed_quantity: Number(usedFilms),
          },
        ],
      };

      console.log(radiologyData, "bodyyy11");
      await scmService.consumeInventory(scmBody);
      const updateStatus = await radiologyService
        .updateFilmsByDiagnosisId(
          radiologyData?.diagnosisId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          body
        )
        .then((response: any) => {
          console.log("next response", response);
          toast.success(response?.data?.message);
          // getDiagnosisItems();
        })
        .catch((err) => {
          const message = `Error Updating films used`;
          console.log(message, err);
          toast.error(message);
        });
      location.reload();
    }

    // console.log(updateStatus, `postDatapostData`);

    // console.log(body, "body of api");
  };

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
          Test Info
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
                      Test
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                      >
                        Template
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Conduction Status
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Notes
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-onPrimary divide-y divide-gray-200">
                  <tr>
                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      1
                    </td>

                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {radiologyData?.testName}
                      <div className="mt-1">
                        {oneHubUserPreferences?.preferenceInfo.radiologyActions
                          .config.isRadiologyAddDocumentEnable ||
                        oneHubUserPreferences?.preferenceInfo.cardiologyActions
                          .config.isCardiologyAddDocumentEnable ? (
                          <a
                            className="text-blue-500 underline cursor-pointer"
                            onClick={() => showDocHandler()}
                          >
                            Add Document
                          </a>
                        ) : null}{" "}
                        |{" "}
                        {oneHubUserPreferences?.preferenceInfo.radiologyActions
                          .config.isRadiologyAddImageEnable ||
                        oneHubUserPreferences?.preferenceInfo.cardiologyActions
                          .config.isCardiologyAddImageEnable ? (
                          <a
                            className="text-blue-500 underline cursor-pointer"
                            onClick={() => setShowImageUpload(true)}
                          >
                            Add Image
                          </a>
                        ) : null}
                      </div>
                    </td>
                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">

            <div>
                {oneHubUserPreferences?.preferenceInfo.radiologyActions.config
                  .isRadiologySelectTemplatesEnable ||
                oneHubUserPreferences?.preferenceInfo.cardiologyActions.config
                  .isCardiologySelectTemplatesEnable ? (
                  <select
                    disabled={radiologyData?.status === "cancelled"}
                    name=""
                    id=""
                    className="z-10 cursor-pointer text-sm bg-white divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700"
                    onChange={(e) => selectingTemplate(e)}
                  >
                    <option value="Select Template" hidden>
                      Select Template
                    </option>
                    {/* <option>Select Template </option> */}

                    {templatesList?.templateInfo?.map((list: any) => (
                      <option value={list?.templateId}>
                        {list?.templateName}
                      </option>
                      
                    ))}
                  </select>
                ) : null}
                 <div className="flex justify-center  ">
                {console.log(
                  apiBody?.templateInfo?.templateContent,
                  `apiBody?.templateInfo?.templateContent`
                )}
           
              </div>
              <div>
              {apiBody?.templateInfo?.templateContent ? (
                  <div className=" mt-2 ">
                    <button
                      onClick={editPreview}
                      disabled={radiologyData?.status === "cancelled"}
                    >
                      {lastObjAddendum?.revertType === "Addendum" ? <span>Addendum Template -</span> : <span>Template -</span>}
                      <a className="text-blue-500 underline cursor-pointer">
                        {apiBody?.templateInfo?.templateName}
                      </a>
                    </button>
                  </div>
                ) : null} 
              </div>
              </div>
                    </td>
                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <select
                        name=""
                        id=""
                        disabled={
                          radiologyData?.status === "Completed" ||
                          radiologyData?.status === "cancelled"
                        }
                        className="z-10 cursor-pointer text-sm bg-white divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700"
                        // defaultValue={apiBody?.status}
                        value={apiBody?.status}
                        onChange={(e) => changeStatus(e.target.value)}
                      >
                        <option value={apiBody?.status} hidden>
                          {apiBody?.status
                            ? apiBody?.status
                            : radiologyData?.status}
                        </option>
                        {conductionStatus?.map((status: any) => (
                          <option value={status}>
                            {medexDiagnosisStatusDisplayName(status)}
                          </option>
                        ))}
                      </select>
                    </td>

                    {!radiologyData?.notes ? (
                      <td className="text-left py-4 whitespace-nowrap text-sm text-gray-500">
                        <button
                          // disabled={
                          //   radiologyData?.status === "cancelled"
                          // }
                          type="button"
                          onClick={() => setOpenCommentBox(true)}
                          className="float inline-flex m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Add Notes
                        </button>
                      </td>
                    ) : (
                      <td className="break-all w-52 text-left px-6 py-4 text-sm text-gray-500">
                        <div className="flex justify-between">
                        <div >
                        <p className="">{rejectReason? rejectReason : radiologyData?.notes}</p>
                        </div>
                    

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
                        </div>
                     
                      </td>
                    )}
                  </tr>
                </tbody>
              </table>
            </div>
            <div>
          {showDocumentDiv ? (
            <div className="flex  col-span-4 relative p-4 border-b border-gray-200">
              <div className="px-2">
                <input
                  onChange={(e) => docNames(e)}
                  value={docName}
                  type="text"
                  name="File Name"
                  placeholder="Enter File Name"
                  className="max-w-lg ml-4 pl-2 block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-secondary-300 rounded-md"
                />
              </div>

              <div className="col-span-6 sm:col-span-3 lg:ml-[5rem]">
                {
                  <label className=" pl-1 block flex border h-9 justify-center pt-1 cursor-pointer hover:bg-slate-200 w-80 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                    <svg
                      className=" h-6"
                      fill="currentColor"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                    >
                      <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                    </svg>
                    <span className="pl-2 pt-1 text-xs">Upload Documents</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => uploadDoc(e)}
                    />
                  </label>
                }

                <div className="sm:col-span-2 py-4">
                  {uploadedDocuments?.length > 0 ||
                  apiBody?.reportDocuments?.length > 0
                    ? uploadedDocuments?.map((docs: any) => (
                        <div>
                          <div className="flex">
                            <div className="flex py-2">
                              <PaperClipIcon
                                className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                aria-hidden="true"
                              />
                              <a
                                href={docs?.urselectl}
                                className="underline text-blue-800"
                                target="_blank"
                              >
                                {docs?.documentName}
                              </a>
                            </div>
                            <button
                              disabled={radiologyData?.status === "cancelled"}
                              onClick={(e) => deleteDocs(docs)}
                              style={{
                                pointerEvents: "initial",
                              }}
                            >
                              <a href="#">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-6 w-6 fill-error"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </a>
                            </button>
                          </div>
                        </div>
                      ))
                    : null}
                </div>
              </div>

              <div>
                <button
                  type="button"
                  className="bg-white rounded-md p-2 inline-flex items-center justify-center text-gray-400 hover:text-gray-500"
                  onClick={() => setShowDocumentDiv(false)}
                >
                  <span className="sr-only">Close menu</span>
                  <svg
                    className="h-6 w-6"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>{" "}
              </div>
            </div>
          ) : null}
          {showImageUpload ? (
            <div className="flex col-span-4 relative p-4 border-b border-gray-200">
              <div className="px-2">
                <input
                  onChange={(e) => imgNames(e)}
                  type="text"
                  name="File Name"
                  value={imgName}
                  placeholder="Enter File Name"
                  className="max-w-lg ml-4 pl-2 block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-secondary-300 rounded-md"
                />
              </div>
              <div className="px-2 col-span-6 sm:col-span-3 lg:ml-[5rem]">
                {
                  <label className="pl-2 block flex border h-9 justify-center pt-1 cursor-pointer hover:bg-slate-200 w-80 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                    <svg
                      className=" h-6"
                      fill="currentColor"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                    >
                      <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                    </svg>
                    <span className="pl-2 pt-1 text-xs">Upload Images</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => uploadImg(e)}
                    />
                  </label>
                }

                <div className="sm:col-span-2 py-4">
                  {uploadedImage?.length > 0 ||
                  apiBody?.reportImages?.length > 0
                    ? uploadedImage?.map((docs: any, index: number) => (
                        <div key={index} className="flex py-2">
                          <PaperClipIcon
                            className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                            aria-hidden="true"
                          />
                          <a
                            href={docs?.url}
                            className="underline text-blue-800"
                            target="_blank"
                          >
                            {docs?.documentName}
                          </a>
                          <button
                            onClick={(e) => deleteImgs(docs)}
                            style={{
                              pointerEvents: "initial",
                            }}
                          >
                            <a href="#">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6 fill-error"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </a>
                          </button>
                        </div>
                      ))
                    : null}
                </div>
              </div>

              <div>
                <button
                  type="button"
                  className="bg-white rounded-md p-2 inline-flex items-center justify-center text-gray-400 hover:text-gray-500"
                  onClick={() => setShowImageUpload(false)}
                >
                  <span className="sr-only">Close menu</span>
                  <svg
                    className="h-6 w-6"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>{" "}
              </div>
            </div>
          ) : null}
        </div>
        </div>

            {/* <div className="relative p-4 right-0 border-b border-gray-200"> */}
            <div className="flex justify-between px-10 border-b border-gray-200">



             


              {console.log(radiologyData, "radddddd")}
              {radiologyData?.serviceType ==
              "AHLL_CARDIOLOGY_CONSULTATION" ? null : (
                <div className="bg-white m-2">




                  <div className="flex justify-between mx-auto items-center gap-x-8 gap-y-10 sm:max-w-xl sm:grid-cols-6 sm:gap-x-10 lg:mx-0 lg:max-w-none lg:grid-cols-5">
                    <div className="relative">
                      <h5>
                        Films Required :{" "}
                        {radiologyData?.requiredFilms
                          ? radiologyData?.requiredFilms
                          : "NA"}
                      </h5>
                    </div>
                    <div className="flex relative pr-4">
                      {oneHubUserPreferences?.preferenceInfo.radiologyActions
                        .config.isRadiologySelectTemplatesEnable ? (
                        <select
                          disabled={radiologyData?.status === "cancelled"}
                          name=""
                          id=""
                          className=" cursor-pointer bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700"
                          onChange={(e) => selectingFilmType(e)}
                        >
                          {radiologyData?.consumableFilms ? (
                            <option
                              disabled={
                                radiologyData?.consumableFilms?.filmsType
                                  ?.item_Name
                              }
                              hidden
                            >
                              {
                                radiologyData?.consumableFilms?.filmsType
                                  ?.item_Name
                              }
                            </option>
                          ) : (
                            <option value="Select Template" hidden>
                              Select Film Type
                            </option>
                          )}

                          {/* <option>Select Template </option> */}

                          {radiologyData?.suggestedScmItems?.map(
                            (list: any) => (
                              <option
                                disabled={
                                  radiologyData?.status === "cancelled" ||
                                  radiologyData?.consumableFilms
                                }
                                value={list?.id}
                              >
                                {list?.item_name}
                              </option>
                            )
                          )}
                        </select>
                      ) : null}
                    </div>
                    {availableQuantity || radiologyData?.consumableFilms ? (
                      <div className="relative">
                        <label
                          htmlFor="filmsUsed"
                          className="absolute -top-2 left-2 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        ></label>
                        {radiologyData?.consumableFilms ? (
                          <input
                            disabled={
                              radiologyData?.status === "cancelled" ||
                              radiologyData?.consumableFilms
                            }
                            type="number"
                            name="filmsUsed"
                            id="filmsUsed"
                            className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                            placeholder={
                              radiologyData?.consumableFilms?.noOfFilmsUsed
                            }
                            // onChange={(e) => filmsUsed(e)}
                          />
                        ) : (
                          <input
                            disabled={radiologyData?.status === "cancelled"}
                            type="number"
                            name="filmsUsed"
                            id="filmsUsed"
                            className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                            placeholder="Films Used"
                            onChange={(e) => filmsUsed(e)}
                          />
                        )}
                      </div>
                    ) : null}

                    {buttonHide && quantityButtonHide ? (
                      oneHubUserPreferences?.preferenceInfo.radiologyActions
                        .config.isRadiologySaveFilmsDataEnable ? (
                        <div className="relative">
                          <button
                            disabled={
                              radiologyData?.status === "cancelled" ||
                              radiologyData?.consumableFilms
                            }
                            type="button"
                            onClick={updateFilmsUsed}
                            className="float inline-flex m-4  p-4 items-center  py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                          >
                            Save Data
                          </button>
                        </div>
                      ) : null
                    ) : null}
                  </div>
                </div>
              )}

          




              {/* <div className="flex justify-end  ">
                {console.log(
                  apiBody?.templateInfo?.templateContent,
                  `apiBody?.templateInfo?.templateContent`
                )}
                {lastObjAddendum?.templateInfo?.templateContent ? (
                  <div className="px-16 mt-2 ">
                    <button
                      onClick={editPreview}
                      disabled={radiologyData?.status === "cancelled"}
                    >
                     Previous Template -
                      <a className="text-blue-500 underline cursor-pointer">
                        {lastObjAddendum?.templateInfo?.templateName}
                      </a>
                    </button>
                  </div>
                ) : null}
              </div> */}

            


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

export default TestInfo;
