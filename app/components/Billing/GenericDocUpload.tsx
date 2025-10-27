import { useState } from "react";

import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
import { nanoid } from "nanoid";
import { PaperClipIcon, UploadIcon } from "@heroicons/react/outline";
import Loader from "./Loader";
import GenericDocUploadDialogbox from "./GenericDocUploadDialogbox";
import ordersService from "../../services/orders.service";
import DailogBox from "./DailogBox";
import { Button } from "antd";
import configService from "../../config";

const GenericDocUpload = ({
  ApiData,
  setApiSchemaData
}: any) => {
  const blobUrl: any = configService.blob().url;
  const [showDocuments, setShowDocuments] = useState(false);
  const [loading, setLoading] = useState(false);
  const [genericDocs, setGenericDocs] = useState([]);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [route, setRoute] = useState("");

  const deleteDocs = async (uploadedFile: any) => {
    setLoading(true);
    let newBlobUrl = ApiData?.genericDocumentsUpload?.filter(
      (value: any) => value?.url !== uploadedFile?.url
    );

    // setApiSchemaData((ApiData:any) => ({ ...ApiData, genericDocumentsUpload: newBlobUrl }));
    ApiData.genericDocumentsUpload = newBlobUrl;
    setLoading(false);

    updateOrderInfo();
    setTitleDatavalue('Deleted Successfully');
    setOpen(true);

  };
  const updateOrderInfo = async () => {
    // console.log('updateOrderInfo1111', ApiData)
    ordersService.uploadGenericDocument(ApiData?.genericDocumentsUpload,ApiData?.orderId)
    // ordersService.createOrdersData(ApiData)
    // console.log("DataDataDataDataData",ApiData?.genericDocumentsUpload)
  }

  const uploadHandler = () => {
    setShowUploadDialog(true)
  }

  async function downloadDoc(url: string) {
    try {
      const blobName = url.split(`${blobUrl}/blob/`);
      const result: any = await blobService.getShortLivedUrl(blobName[1]);
      window.open(result.url, '_blank');
    } catch (error: any) {
      console.error(error);
    }
  }

  return (

    <>
      <DailogBox
        open={open}
        setOpen={setOpen}
        titleDataValue={titleDataValue}
        routingPath={route}
      />
      <div className="border-gray-200 py-2 flex flex-col items-start justify-center">
        <div className="flex flex-col gap-1">
          <label htmlFor="uploadbtn">&nbsp;</label>
          <Button
            id="uploadbtn"
            icon={<UploadIcon className="h-5 w-5 text-blue-500" />}
            className="flex items-center gap-1 text-blue-500 border-blue-500 font-semibold rounded-md"
            onClick={() => uploadHandler()}
          >Upload Generic Docs</Button>
        </div>
        {ApiData?.genericDocumentsUpload?.length > 0 ? (
          <div
            className="mt-2 p-2 w-full ml-2"
            onMouseEnter={() => setShowDocuments(true)}
            onMouseLeave={() => setShowDocuments(false)}
          >
            <div className="sm:col-span-1 w-full pt-2">
              <div className="flex flex-col gap-1">
                <div className="text-sm font-medium text-gray-500">
                  {ApiData?.genericDocumentsUpload?.[0]?.documentName ? "Uploaded Documents :" : null}
                </div>
                <div className="w-max">
                  <table className="">
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {ApiData?.genericDocumentsUpload?.map((uploadedFile: any) => (
                        uploadedFile?.documentName ? (<tr key={uploadedFile?.documentName}>
                          {/* <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                        {uploadedFile?.documentFor}
                      </td> */}
                          <td className="px-3 py-1 text-sm text-gray-500">
                            <div className="flex items-center">
                              <Button type="text" className="p-0 text-blue-500 flex items-center justify-start" onClick={() => downloadDoc(uploadedFile?.url)} icon={<PaperClipIcon color="oklch(44.6% 0.03 256.802)" width={16} height={16} />}>
                                {uploadedFile?.documentName}
                              </Button>
                              <button
                                onClick={(e) => deleteDocs(uploadedFile)}
                                style={{
                                  pointerEvents: "initial",
                                }}
                              >
                                <a href="#">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6 fill-error ml-1"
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
                        </tr>) : null

                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        ) : null}
        <div>
          <GenericDocUploadDialogbox
            showUploadDialog={showUploadDialog}
            setShowUploadDialog={setShowUploadDialog}
            ApiData={ApiData}
            setApiSchemaData={setApiSchemaData}
            updateOrderInfo={updateOrderInfo}
          />
        </div>
      </div>
    </>
  );
};
export default GenericDocUpload;
