// @ts-nocheck

import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState } from "react";
import moment from "moment";
import { PaperClipIcon } from "@heroicons/react/solid";
import Loader from "../Billing/Loader";
import blobService from "../../services/blob.service";
import { nanoid } from "nanoid";

const AddDocumentModal = ({
  openDialog,
  setOpenDialog,
  apiBody,
  setApiBody,
}: any) => {
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [showDocuments, setShowDocuments] = useState(false);
  const [loading, setLoading] = useState(false);
  let date = moment(new Date()).unix();

  const uploadDoc = async (event: any) => {
    setLoading(true);
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.readAsDataURL(file[0])
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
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

    let docSchema = {
        url : result?.data?.data?.blobUrl,
        // documentName: result?.data?.data?.extraInfo?.fileOriginalName,
    }

    console.log(docSchema, "docSchemadocSchema")
    uploadedDocuments.push(docSchema);
    setUploadedDocuments(uploadedDocuments);

    setLoading(false);
  };


  const deleteDocs = async (uploadedFile: any) => {
    setLoading(true);
    console.log(uploadedFile, `uploadedFile123`);
    // let newBlobUrl = emiDocuments?.filter(
    //   (value: any) => value.url !== uploadedFile.url
    // );
    // console.log(newBlobUrl, `newBlobUrl`);
    // setEmiDocuments(newBlobUrl);
    setLoading(false);
    // apiData.supportedDocuments = newBlobUrl;
  };
  console.log(uploadedDocuments, `UploadedDoc`);


  return (
    <Transition.Root show={openDialog} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={setOpenDialog}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 max-w-full sm:p-6">
                <div>
                  <div className="mt-3 text-center sm:mt-5">
                    <Dialog.Title
                      as="h3"
                      className="text-lg leading-6 font-medium text-gray-900"
                    >
                      <div>
                        <div className="border-t border-gray-200 space-y-3 px-6 py-2">
                          <div
                            className=" mt-8 p-4  w-full"
                            onMouseEnter={() => setShowDocuments(true)}
                            onMouseLeave={() => setShowDocuments(false)}
                          >
                            <p className="text-sm font-medium text-gray-500 -mt-3">
                              Upload Documents.
                            </p>
                            <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                              <label className="w-44 flex flex-col items-center  bg-white text-blue rounded-lg shadow-sm tracking-wide uppercase border border-blue cursor-pointer ">
                                <svg
                                  className="w-6 h-6"
                                  fill="currentColor"
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                </svg>
                                <span className="mt-2 text-sm">
                                  Select a file
                                </span>
                                <input
                                  type="file"
                                  className="hidden"
                                  defaultValue={uploadedDocuments}
                                  onChange={(e: any) => uploadDoc(e)}
                                />
                              </label>
                            </dd>
                            {loading ? (
                              <div className="mb-8 ml-4">
                                <Loader />
                              </div>
                            ) : null}
                          
                          </div>
                        </div>
                      </div>
                    </Dialog.Title>

                   

                  </div>
                  {console.log("uploadedFileuploadedFileuploadedFile", uploadedDocuments)}
                  {uploadedDocuments?.length > 0 ? (
                            <div className="sm:col-span-1 -ml-9 w-48">
                              <div className="sm:col-span-3">
                                <dt className="text-sm font-medium text-gray-500">
                                    
                                  uploaded Documents
                                </dt>
                                <div className="py-4 ">
                                  <table className="">
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                      {uploadedDocuments?.map((uploadedFile: any) => (
                                        <tr key={uploadedFile?.documentName}>
                                          <td className="w-8 px-3 py-4 text-sm text-gray-500">
                                            <div className="flex">
                                              <PaperClipIcon
                                                className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                                aria-hidden="true"
                                              />
                                              <a
                                                href={uploadedFile?.url}
                                                target="_blank"
                                              >
                                                {uploadedFile?.documentName}
                                              </a>
                                              <button
                                                onClick={(e) =>
                                                  deleteDocs(uploadedFile)
                                                }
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
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </div>
                            ) : null} 

                </div>
                <div className="mt-5 ml-5 sm:mt-6">
                  <button
                    type="button"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500" // onClick={sponsorApprove}
                  >
                    Submit
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};
export default AddDocumentModal;

