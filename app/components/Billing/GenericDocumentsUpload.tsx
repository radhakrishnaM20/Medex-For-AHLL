// export default GenericDocumentsUpload

import { useState } from "react";

import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
import { nanoid } from "nanoid";
import { PaperClipIcon } from "@heroicons/react/outline";
import Loader from "./Loader";
import AlertMesseages from "./AlertMesseages";
import moment from "moment";

const GenericDocumentsUpload = ({
  ApiData,
  setApiSchemaData,
  genericDocs,
  setGenericDocs,
  updateOrderInfo,
}: any) => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const [showDocuments, setShowDocuments] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  //   const loggedInUserPreferences: any = useAppSelector(
  //     (state: any) => state.preferences
  //   );
  //   const preference = loggedInUserPreferences.find(
  //     (pref: any) => pref.preferenceType === PREFERENCE_TYPES.BILLING
  //   );

  const fileHandler = async (event: any) => {
    setLoading(true);
    const file = event.target.files;
    debugger;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      //   setGenericDocs(imageData);
    };
    // console.log(file[0]?.size, "file[0]?.size");
    if (file[0]?.size > 26214400) {
      setAlertMessageStatus(true);
      setAlertMessage("please select a file less than 25mb");
      setLoading(false);
      return;
    }

    if (
      file[0]?.type === "application/pdf" ||
      file[0]?.type === "image/jpeg" ||
      file[0]?.type === "image/jpg" ||
      file[0]?.type === "image/png" ||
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

      genericDocs.push({
        url: result?.data?.data?.blobUrl,
        documentName: result?.data?.data?.extraInfo?.fileOriginalName,
        createdAt: moment(new Date())?.unix(),
        createdBy: loggedInUser?.resourceId,
      });
      setGenericDocs(() => genericDocs);
      setLoading(false);
    } else {
      setAlertMessageStatus(true);
      setAlertMessage("please select a file format like jpg/jpeg/png/doc/docx");
      setLoading(false);
      return;
    }
  };

  const deleteDocs = async (uploadedFile: any) => {
    setLoading(true);
    let newBlobUrl = genericDocs?.filter(
      (value: any) => value?.url !== uploadedFile?.url
    );
    setGenericDocs(newBlobUrl);
    setLoading(false);
    ApiData.genericDocumentsUpload = newBlobUrl;
  };
  // XSLTProcessor

  return (
    <>
      {alertMessageStatus ? (
        <AlertMesseages
          open={alertMessageStatus}
          setOpen={setAlertMessageStatus}
          message={alertMessage}
        />
      ) : null}
      <div className="space-y-3 py-1">
        <div
          className="mt-2 p-2 w-full ml-2"
          onMouseEnter={() => setShowDocuments(true)}
          onMouseLeave={() => setShowDocuments(false)}
        >
          <p className="text-sm font-medium text-gray-500 -mt-3">
            Upload Documents
          </p>
          <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
            <label className="w-44 flex flex-col items-center bg-white text-blue rounded-lg shadow-sm tracking-wide uppercase border border-blue cursor-pointer ">
              <svg
                className="w-6 h-6"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
              >
                <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
              </svg>
              <span className="mt-2 text-sm">Select a file</span>
              <input
                type="file"
                className="hidden"
                //   defaultValue={genericDocs}
                onChange={(e) => fileHandler(e)}
              />
            </label>
          </dd>
          {loading ? (
            <div className="mb-8 ml-4">
              <Loader />
            </div>
          ) : null}
          {genericDocs?.length > 0 ? (
            <div className="sm:col-span-1 w-full pt-2">
              <div className="sm:col-span-3">
                <dt className="text-sm font-medium text-gray-500">
                  Uploaded Documents:
                </dt>
                <div className="py-2">
                  <table className="">
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {genericDocs?.map((uploadedFile: any) =>
                        uploadedFile?.documentName ? (
                          <tr key={uploadedFile?.documentName}>
                            {/* <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                          {uploadedFile?.documentFor}
                        </td> */}
                            <td className="px-3 py-4 text-sm text-gray-500">
                              <div className="flex">
                                <PaperClipIcon
                                  className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                  aria-hidden="true"
                                />
                                <a href={uploadedFile?.url} target="_blank">
                                  {uploadedFile?.documentName}
                                </a>
                                <button
                                  onClick={(e) => deleteDocs(uploadedFile)}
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
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500"></td>
                          </tr>
                        ) : null
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
};
export default GenericDocumentsUpload;
