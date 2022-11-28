import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
import { nanoid } from "nanoid";
import {
  MedexOrderStatus,
  MedexOrderType,
  RefundMode,
} from "../../models/MedexOrder";
import MedexDocuments from "../../utilities/documents";

const Message = ({
  apiSchemaData,
  setApiSchemaData,
  // creditAt,
  // setCreditAt,
  reason,
  setReason,
  // blobUrl,
  // setBlobUrl,
  // refundDetailsBank,
  // setRefundDetailsBank,
  // refundDetailsUpi,
  // setRefundDetailsUpi,
  // refundMode,
  // setRefundMode,
}: any) => {
  // const [employeeDocuments, setEmployeeDocuments] = useState({});
  // const [showDocuments, setShowDocuments] = useState(false);
  // const [refundTo, setRefundTo] = useState("");
  // const [loading, setLoading] = useState(false);

  const loggedInUserPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  let preference: any = "";
  console.log("loggedInUserPreferences", loggedInUserPreferences);
  if (
    loggedInUserPreferences === undefined ||
    loggedInUserPreferences === null ||
    JSON.stringify(loggedInUserPreferences) === "{}"
  ) {
  } else {
    preference = loggedInUserPreferences?.find(
      (pref: any) => pref.preferenceType === PREFERENCE_TYPES.BILLING
    );
  }

  const reasonHandler = (e: any) => {
    setReason(e.target.value);
    // setApiSchemaData(apiSchemaData);
  };

  if (
    apiSchemaData?.cancelInfo === undefined ||
    apiSchemaData?.cancelInfo === null
  ) {
  } else {
    apiSchemaData.cancelInfo.cancelReason = reason;
    // apiSchemaData.closedInfo.cancelReason = reason;
  }

  // if (
  //   apiSchemaData?.status == MedexOrderStatus.PENDING ||
  //   apiSchemaData?.status == MedexOrderStatus.CLOSED
  // ) {
  //   // apiSchemaData["refundInfo"] = refundInfo;
  // }

  // const handleRefundModeChange = (e: any) => {
  //   e.preventDefault();
  //   setRefundMode(e.target.value);
  // };

  // const getBankDetails = (e: any) => {
  //   const { name, value } = e.target;
  //   setRefundDetailsBank({
  //     ...refundDetailsBank,
  //     [name]: value,
  //   });
  // };

  // const getUpiDetails = (e: any) => {
  //   const { name, value } = e.target;
  //   setRefundDetailsUpi({
  //     ...refundDetailsUpi,
  //     [name]: value,
  //   });
  // };

  // const fileHandler = async (event: any) => {
  //   const file = event.target.files;
  //   let reader = new FileReader();
  //   reader.readAsDataURL(file[0]);
  //   reader.onload = (e) => {
  //     const imageData = { file: e.target?.result };
  //     setEmployeeDocuments(imageData);
  //   };
  //   const formData = new FormData();
  //   formData.append("file", file[0]);
  //   const photoid = nanoid();
  //   const data = {
  //     photoid: photoid,
  //     thumbnailWidth: 65,
  //     thumbnailHeight: 65,
  //     file: formData,
  //   };
  //   const uploadResult = await blobService.uploadBlob(data);
  //   const result = JSON.parse(JSON.stringify(uploadResult));
  //   // console.log(result.data.data.blobUrl, `blobyrll`);
  //   setBlobUrl(result.data.data.blobUrl);
  // };

  // const fileHandler = async (event: any) => {
  //   setLoading(true);
  //   const file = event.target.files;
  //   let reader = new FileReader();
  //   reader.readAsDataURL(file[0]);
  //   reader.onload = (e) => {
  //     const imageData = { file: e.target?.result };
  //     setEmployeeDocuments(imageData);
  //   };
  //   const formData = new FormData();
  //   formData.append("file", file[0]);
  //   const photoid = nanoid();
  //   const data = {
  //     photoid: photoid,
  //     thumbnailWidth: 65,
  //     thumbnailHeight: 65,
  //     file: formData,
  //   };
  //   const uploadResult = await blobService.uploadBlob(data);
  //   const result = JSON.parse(JSON.stringify(uploadResult));
  //   console.log(result.data.data, `blob url`);
  //   blobUrl.push({
  //     url: result?.data?.data?.blobUrl,
  //     documentName: result?.data?.data?.extraInfo?.fileOriginalName,
  //   });
  //   setBlobUrl(blobUrl);
  //   result.data.data.blobUrl = blobUrl;
  //   setLoading(false);
  //   console.log(result.data.data.blobUrl, "bloburl bank details");
  // };
  // console.log("blobbb", blobUrl);

  // apiSchemaData.refundInfo.refundTo = "";
  // apiSchemaData.refundInfo.refundMode = refundMode === null ? "" : refundMode;
  // if (refundMode === RefundMode.BANK_TRANSFER) {
  //   console.log(
  //     apiSchemaData.refundInfo,
  //     refundDetailsBank,
  //     "refundDetailsBank"
  //   );
  //   apiSchemaData.refundInfo.bankDetails = refundDetailsBank;
  //   apiSchemaData.refundInfo.bankDetails.supportingDocuments = blobUrl;
  //   // console.log(refundDetailsBank, blobUrl )
  // }

  // if (refundMode === RefundMode.BANK_TRANSFER) {
  //   apiSchemaData.refundInfo.upiDetails = refundDetailsUpi;
  // }
  // console.log(apiSchemaData, "apischemadatadatadata");
  // console.log(refundDetailsBank, "bank details for state");
  // console.log(apiSchemaData.refundInfo, "refund updated check");

  return (
    <div className="w-full  px-5 py-3 space-y-3">
      {/* <form onSubmit={handleSubmit(reasonHandler)}> */}
      {/* <div className="md:flex md:flex-row w-full flex-col md:space-x-10 md:space-y-0 space-x-0 space-y-2"> */}
        {/* <select
          id="clientType"
          name="clientType"
          autoComplete="clientType"
          value={refundTo}
          onChange={(e) => handleRefundToChange(e)}
          // disabled={apiData.status == MedexOrderStatus.CLOSED}

          className=" block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm  sm:text-sm border-gray-300 rounded-md"
        >
          <option value="" disabled={true}>
            Select Client Type{" "}
          </option>
          {/* {apiSchemaData.orderType === MedexOrderType.CORPORATE_AGREEMENT ? (
            <option value="employer">Employer</option>
          ) : null} */}
        {/* <option value="customer">Customer</option>
        </select> */}

        {/* <select
          id="refundMode"
          name="refundMode"
          autoComplete="refundMode"
          value={refundMode}
          onChange={(e) => handleRefundModeChange(e)}
          // disabled={apiData.status == MedexOrderStatus.CLOSED}
          className="block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
        >
          <option value="" disabled={true}>
            Select Refund Mode{" "}
          </option>

          {preference === undefined || preference === null || preference === ""
            ? null
            : preference?.preferenceInfo?.refundConfig?.refundModes?.map(
                (refundType: any) => (
                  refundType?.isEnabled ?
                  <option value={refundType?.type}>{refundType?.type}
                  </option>
                  : null
                )
              )}
        </select> */}
      {/* </div> */}

      {/* {refundMode === RefundMode.BANK_TRANSFER ? (
        <div>
          <div className="font-semibold my-5">Add Your Account Details</div>
          <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2 mb-7">
            <input
              type="text"
              name="accountName"
              id="accountName"
              value={refundDetailsBank?.accountName}
              maxLength={60}
              onChange={(e) => getBankDetails(e)}
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Account Name"
            />
            <input
              type="text"
              name="accountNo"
              maxLength={34}
              onChange={(e) => getBankDetails(e)}
              value={refundDetailsBank?.accountNo}
              // {creditAt?.accountNo}
              id="accountNo"
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Account No"
            />
            <input
              type="text"
              name="ifsc"
              maxLength={11}
              onChange={(e) => getBankDetails(e)}
              value={refundDetailsBank?.ifsc}
              //{creditAt?.ifsc}
              id="ifsc"
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="ifsc"
            />

            <div
              className="sm:col-span-1 mt-3  w-44"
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
                  <span className="mt-2 text-sm">Select a file</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => fileHandler(e)}
                  />
                </label>
              </dd>
              {apiSchemaData.refundInfo.bankDetails.supportingDocuments.length>0 ? (
                <div className="py-4 col-start-2 col-span-3">
                  <dt className="text-sm font-medium text-gray-500">
                    Selected Documents
                  </dt>
                  <dd > <MedexDocuments
                    array={
                      apiSchemaData.refundInfo.bankDetails.supportingDocuments
                    }
                    nameKey={"documentName"}
                    urlKey={"url"}
                  /></dd>
                 
                  
                </div>
              ) : (
                ""
              )}
            </div>
          </div>
        </div>
      ) : null}

      {refundMode === RefundMode.UPI ? (
        <div>
          <div className="font-semibold">Add Your UPI Details</div>
          <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2">
            <input
              type="text"
              name="upiId"
              id="upiId"
              maxLength={50}
              onChange={(e) => getUpiDetails(e)}
              value={refundDetailsUpi?.upiId}
              // {creditAt.details.upiId}
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="UPI ID"
            />
          </div>
        </div>
      ) : null} */}

      {/* <h5 className="text-base font-semibold">Reason for cancel<sup><b className="text-red-400">*</b></sup></h5> */}
      <div className="w-full">
        <textarea
          maxLength={200}
          cols={50}
          rows={2}
          value={reason}
          placeholder="Enter reason for cancellation..."
          onChange={(e) => reasonHandler(e)}
          className="rounded-md w-full"
        />
      </div>
      {/* <div>
      <button
        type="button"
        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        Add
      </button>
      </div> */}
    </div>
  );
};
export default Message;
