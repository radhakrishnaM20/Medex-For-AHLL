import moment from "moment";
import { dateNew } from "./ReUsableFunctions";
import { PaperClipIcon } from "@heroicons/react/outline";
import Message from "../Billing/Message";
import Model from "./model";
import { useState } from "react";
import CancelRemarksDialogBox from "./CancelRemarks";
import { LineItemStatus } from "../../models/MedexOrder";

export const AdditionalCancellationInfo = ({ apiSchemaData }: any) => {
  const [enable, setEnable] = useState(false);
  const [refundDetailsBank, setRefundDetailsBank] = useState<any>({
    accountName: "",
    accountNo: "",
    ifsc: "",
    bankName: "",
    refundRemarks: "",
    accountType: "",
    refundMode: "",
    documents: [],
  });
  const [openCancelRemarks, setOpenCancelRemarks] = useState(false);
  const showTrackApprovalsSlider = async (e: any) => {
    setEnable(() => true);
    setOpenCancelRemarks(() => true);
  };
  return (
    <div>
      <div className="w-full bg-secondary-50">
        <div className="border-t border-gray-200 p-2">
          <p className="text-base font-semibold m-0 mb-2" style={{ fontWeight: "300" }}>
            Additional Info:
          </p>
          <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-6 m-0 ml-1">
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-gray-500">
                Reason for cancellation
              </dt>
              <dd className="mt-1 text-sm text-gray-900 inline-flex">
                <p className="m-0">{apiSchemaData?.cancelInfo?.cancelReason}</p>
              </dd>
            </div>

            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-gray-500">
                Cancel Request Raised At:
              </dt>
              <dd className="mt-1 text-sm text-gray-900 inline-flex">
                <p className="m-0">
                  {
                    apiSchemaData?.changelog[apiSchemaData?.changelog?.length - 1]?.updatedAt ? (
                      dateNew(apiSchemaData?.changelog[apiSchemaData?.changelog?.length - 1]?.updatedAt)
                    ) : "--"
                  }
                  <span className="pl-2">
                    {
                      apiSchemaData?.cancelInfo?.cancelledAt ? (
                        moment(new Date(apiSchemaData?.cancelInfo?.cancelledAt * 1000)).utc(true).format("hh:mm:ss A")
                      ) : ""
                    }
                  </span>
                </p>
              </dd>
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button
                onClick={(e) => showTrackApprovalsSlider(e)}
                className="underline text-blue-800 cursor-pointer font-semibold"
              >
                View Cancellation Details
              </button>
            </div>
            {
              enable ?
                <CancelRemarksDialogBox
                  openCancelRemarks={openCancelRemarks}
                  setOpenCancelRemarks={setOpenCancelRemarks}
                  ApiData={apiSchemaData}
                  reason={apiSchemaData?.cancelInfo?.cancelReason}
                  disabled={true}
                cancelRequestedCount={apiSchemaData?.lineItems?.filter((objItem:any)=>objItem?.status===LineItemStatus?.CANCEL_REQUESTED)?.length}
                />
                : null
            }
            {/* <div className="sm:col-span-1">
              {apiSchemaData?.refundInfo?.documents?.length > 0 ?
                <div className="sm:col-span-1 -ml-9 w-48">
                  <div className="sm:col-span-3">
                    <dt className="text-sm font-medium text-gray-500">
                      uploaded Documents
                    </dt>
                    <div className="p ">
                      <table className="">
                        <tbody className="divide-y divide-gray-200 bg-onPrimary">
                          {apiSchemaData?.refundInfo?.documents?.map((uploadedFile: any, idx: any) => (
                            <tr key={idx}>
                              <td className="w-8 px-3 py-4 text-sm text-gray-500">
                                <div className="flex">
                                  <PaperClipIcon
                                    className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                    aria-hidden="true"
                                  />
                                  <a href={uploadedFile?.url} target="_blank">
                                    {uploadedFile?.documentName}
                                  </a>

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
                : null}
            </div> */}
          </dl>
        </div>
      </div>
    </div>
  );
};
