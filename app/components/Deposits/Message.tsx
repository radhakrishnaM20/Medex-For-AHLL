import { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import {
  MedexOrderStatus,
} from "../../models/MedexOrder";
import { nanoid } from "nanoid";
import blobService from "../../services/blob.service";

const Message = ({
  apiSchemaData,
  setApiSchemaData,
  // creditAt,
  // setCreditAt,
  // reason,
  // setReason,
  blobUrl,
  setBlobUrl,
  refundDetailsBank,
  setRefundDetailsBank,
  // refundDetailsUpi,
  // setRefundDetailsUpi,
  // refundMode,
  // setRefundMode,
}: any) => {
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [showDocuments, setShowDocuments] = useState(false);
  const [refundTo, setRefundTo] = useState("");
  const [loading, setLoading] = useState(false);

  const loggedInUserPreferences: any = useAppSelector(
    (state) => state.preferences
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

  // const handler = (e: any) => {
  //   setReason(e.target.value);
  //   // setApiSchemaData(apiSchemaData);
  // };

  // if (
  //   apiSchemaData?.cancelInfo === undefined ||
  //   apiSchemaData?.cancelInfo === null
  // ) {
  // } else {
  //   apiSchemaData.cancelInfo.cancelReason = reason;
  // }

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

  // const handleRefundToChange = (e: any) => {
  //   setRefundTo("");
  // };

  // const getBankDetails = (e: any) => {
  //   const { name, value } = e.target;
  //   setRefundDetailsBank({
  //     ...refundDetailsBank,
  //     [name]: value,
  //   });
  // };

  const getBankDetails = (e: any) => {
    const { name, value } = e.target;

    // Adding validations for each field
    let newValue = value;
    if (name === "accountName") {
      // Allow only alphabets and spaces
      newValue = value.replace(/[^a-zA-Z\s]/g, "");
    } else if (name === "accountNo") {
      // Allow only numbers
      newValue = value.replace(/\D/g, "");
    } else if (name === "ifsc") {
      // Allow only alphanumeric characters
      newValue = value.replace(/[^a-zA-Z0-9]/g, "");
    } else if (name === "bankName") {
      // Allow only alphabets and spaces
      newValue = value.replace(/[^a-zA-Z\s]/g, "");
  }

    setRefundDetailsBank({
      ...refundDetailsBank,
      [name]: newValue,
    });
  }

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

  const fileHandler = async (event: any) => {
    setLoading(true);
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      setEmployeeDocuments(imageData);
    };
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
    // blobUrl.push({
    //   url: result?.data?.data?.blobUrl,
    //   documentName: result?.data?.data?.extraInfo?.fileOriginalName,
    // });
   // setBlobUrl(blobUrl);
    result.data.data.blobUrl = blobUrl;
    setLoading(false);
    console.log(result.data.data.blobUrl, "testetstest");
  };
  console.log("blobbb", blobUrl);



  return (
    <div className="w-full  px-5 py-3 space-y-3">
      {/* <form onSubmit={handleSubmit(reasonHandler)}> */}
    
        <div>
          <div className="font-semibold my-5">Add Your Account Details</div>
          <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2 mb-7">
            <input
              type="text"
              name="accountName"
              id="accountName"
              value={refundDetailsBank?.accountName}
              maxLength={40}
              onChange={(e) => getBankDetails(e)}
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Account Name"
            />
            <input
              type="text"
              name="accountNo"
              onChange={(e) => getBankDetails(e)}
              value={refundDetailsBank?.accountNo}
              maxLength={18}
              // {creditAt?.accountNo}
              id="accountNo"
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Account No"
            />
            <input
              type="text"
              name="ifsc"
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
            </div>
          </div>
        </div>
    </div>
  );
};
export default Message;
