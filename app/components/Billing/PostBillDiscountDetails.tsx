import React, { useEffect } from "react";
import { InformationCircleIcon, PaperClipIcon } from "@heroicons/react/outline";
import { DiscountStatus, DiscountType } from "../../models/MedexOrder";
import { useState } from "react";
import AlertMesseages from "./AlertMesseages";

function PostBillDiscountDetails(apiSchemaData: any) {
  const [discountInfo, setDiscountInfo] = useState({ ...apiSchemaData });
  const [open,setOpen]=useState(false)
  const [alertMessage,setAlertMessage]=useState('')

  useEffect(() => {
    setDiscountInfo(apiSchemaData?.apiSchemaData?.postBillDiscount);
  }, [apiSchemaData]);
  console.log(discountInfo, "discount info in apost");

  const viewRejectReason = () => {
    setOpen(true);
    if(apiSchemaData?.apiSchemaData?.postBillDiscount?.discountRejectReason?.length){
      setAlertMessage(apiSchemaData?.apiSchemaData?.postBillDiscount?.discountRejectReason);
    }else{
      setAlertMessage('Discount rejected from email')
    }
  };
  return (
    <div className="border-t bg-white">
      <div className="pl-4 grid grid-cols-4">
        <div className="col-span-3 flex flex-col">
          <div className="py-4 col-start-2 col-span-3 mr-4">
            <div className="sm:flex space-between sm:items-start bg-background p-4 rounded-lg">
              <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 sm:mx-0 sm:h-10 sm:w-10">
                <InformationCircleIcon
                  className="h-6 w-6 text-primary-900"
                  aria-hidden="true"
                />
              </div>
              <div className="flex-1 mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                <div className="text-lg font-medium leading-6 text-gray-900">
                  Post Bill Discount
                </div>
                {console.log(
                  discountInfo?.planName,
                  "plan name for post bill disocunt"
                )}
                <div className="mt-2">
                  <p className="text-sm text-gray-500 capitalize">
                    {discountInfo?.planName}
                  </p>
                </div>
                {console.log(discountInfo, "discount info in applyu discount")}
                <div className="mt-2">
                  <p className="text-sm text-gray-500 capitalize">
                    Discount : {discountInfo?.discountInfo?.discountValue}
                    {discountInfo?.discountInfo?.discountType ===
                    DiscountType.RUPEE
                      ? "₹"
                      : "%"}
                  </p>
                </div>
                <div className="mt-2">
                  <p className="text-sm text-gray-500 capitalize">
                    {discountInfo?.discountStatus}
                  </p>
                </div>
                {console.log(apiSchemaData?.apiSchemaData?.postBillDiscount?.discountStatus,DiscountStatus?.rejected ,'DiscountStatus?.rejected ')}
                
                  <div className="flex mt-2">
                    {apiSchemaData?.apiSchemaData?.postBillDiscount?.discountStatus ===
                    DiscountStatus?.rejected ? (
                      <div
                        className="mr-24 flex cursor-pointer "
                        onClick={() => viewRejectReason()}
                      >
                        <button className="text-md">View Reason</button>

                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="w-6 h-6 mt-2 ml-1"
                        >
                          <path
                            fillRule="evenodd"
                            d="M4.848 2.771A49.144 49.144 0 0112 2.25c2.43 0 4.817.178 7.152.52 1.978.292 3.348 2.024 3.348 3.97v6.02c0 1.946-1.37 3.678-3.348 3.97a48.901 48.901 0 01-3.476.383.39.39 0 00-.297.17l-2.755 4.133a.75.75 0 01-1.248 0l-2.755-4.133a.39.39 0 00-.297-.17 48.9 48.9 0 01-3.476-.384c-1.978-.29-3.348-2.024-3.348-3.97V6.741c0-1.946 1.37-3.68 3.348-3.97zM6.75 8.25a.75.75 0 01.75-.75h9a.75.75 0 010 1.5h-9a.75.75 0 01-.75-.75zm.75 2.25a.75.75 0 000 1.5H12a.75.75 0 000-1.5H7.5z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    ) : null}
                  </div>
              </div>

              {/* {discountInfo?.isDocumentsRequired &&
                apiSchemaData?.discountInfo?.discountStatus !==
                  DiscountStatus.approved &&
                (apiSchemaData?.status === MedexOrderStatus.OPEN ||
                  apiSchemaData?.status === MedexOrderStatus.NEW) &&
                !disable ? (
                  <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                    <label className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:mt-0 sm:w-auto sm:text-sm">
                      <svg
                        className="w-6 h-6"
                        fill="currentColor"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                      >
                        <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                      </svg>
                      <span className="px-4 text-sm">
                        Add Supporting Documents
                      </span>
                      <input
                        disabled={
                          apiSchemaData?.status == MedexOrderStatus.OPEN ||
                          apiSchemaData?.status == MedexOrderStatus.NEW
                            ? false
                            : true
                        }
                        type="file"
                        className="hidden"
                        defaultFile={blobUrl}
                        onChange={(e) => uploadDocuments(e)}
                      />
                    </label>
                  </dd>
                ) : null} */}
            </div>
          </div>
        </div>
      </div>
      <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />

    </div>
  );
}

export default PostBillDiscountDetails;
