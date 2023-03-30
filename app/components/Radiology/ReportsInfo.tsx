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

function ReportsInfo({ radiologyData, templatesList, apiBody, setApiBody }: any) {
  const conductionStatus = [
    "Patient Arrived",
    "Conduction completed",
    "Scheduled for transcriptionist",
    "Report in Progress",
    "Report Completed",
    "Validated",
  ];
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [loading, setLoading] = useState(false);

  const [templateModal, setTemplateModal] = useState(false);
  const [templateInfo, setTemplateInfo] = useState("");

  const [showDocumentDiv, setShowDocumentDiv] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [uploadedImage, setUploadedImage] = useState([]);

  const [showImageUpload, setShowImageUpload] = useState(false);
  const [imgName, setImgName] = useState("");
  const [docName, setDocName] = useState("");

  const selectingTemplate = async (e: any) => {
    setTemplateModal(true);
    console.log(e.target.value, "template option");
    setLoading(true);
    setTemplateInfo("")
    let filter: any = {};
    filter["templateId"] = e.target.value;
    filter["facilityId"] = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    const template = await ordersService.getTemplatesByTemplateId(filter);
    console.log(template, "templateeee");
    setTemplateInfo(template?.data?.templates);

    setLoading(false);
  };
console.log(templateInfo,`templateInfo123`)
  const changeStatus = (e: any) => {
    console.log(e, `changeStatus`);
    apiBody.status = e;
    setApiBody(apiBody);
  };

  const uploadImg = async (event: any) => {
    setLoading(true);
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      //   setGenericDocs(imageData);
    };
    console.log(file[0], "fileee");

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
      documentName: result?.data?.data?.extraInfo?.fileOriginalName,
    });

    setUploadedImage(uploadedImage);
    console.log(uploadedImage, `Uploaded Img`);
    setLoading(false);
  };

  const uploadDoc = async (event: any) => {
    setLoading(true);
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      //   setGenericDocs(imageData);
    };
    console.log(file[0], "fileee");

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
      documentName: result?.data?.data?.extraInfo?.fileOriginalName,
    });

    setUploadedDocuments(uploadedDocuments);
    console.log(uploadedDocuments, `Uploaded Doc`);
    setLoading(false);
  };

  const imgNames = (e: any) => {
    setImgName(e.target.value);
  };

  const docNames = (e: any) => {
    setDocName(e.target.value);
  };

  const editPreview = () => {
    setTemplateModal(true);
    setLoading(true);
    setTemplateInfo(apiBody?.templateInfo?.templateContent);
    setLoading(false);

  }

  console.log(radiologyData,"radiology data")
  return (
    <div className="pt-4">
      <h1 className="font-bold px-6 py-3 text-left text-xs text-black uppercase tracking-wider">Reports Info:</h1>
      <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
        <div className="py-2 align-middle sm:px-6 lg:px-8">
          <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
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
                    Report Name
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Test Name-(Lab-No)-(Prescribed date)-[Order #]
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Status
                  </th>

                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Test Result
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Print
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Delete
                  </th>
                
                </tr>
              </thead>
              <tbody className="bg-onPrimary divide-y divide-gray-200">
                <tr>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    1
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    report name
                  </td>

                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {radiologyData?.testName}
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {radiologyData?.status}
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                    Edit
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                    Print
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                    Delete
                  </td>
                  
                  

                  
                </tr>
              </tbody>
            </table>
          </div>

    
        </div>
  
      </div>

      <TemplatesModal
        open={templateModal}
        setOpen={setTemplateModal}
        templateInfo={templateInfo}
        apiBody={apiBody}
        setApiBody={setApiBody}
        loading={loading}
      ></TemplatesModal>

    </div>
  );
}

export default ReportsInfo;
