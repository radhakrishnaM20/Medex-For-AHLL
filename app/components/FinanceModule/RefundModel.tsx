import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";

const RefundModel = ({
  apiSchemaData,
  setApiSchemaData,
  }: any) => {
  // const [employeeDocuments, setEmployeeDocuments] = useState({});
  // const [showDocuments, setShowDocuments] = useState(false);
  // const [refundTo, setRefundTo] = useState("");
  // const [loading, setLoading] = useState(false);

  // const loggedInUserPreferences: any = useAppSelector(
  //   (state: any) => state.preferences
  // );

  // let preference: any = "";
  // console.log("loggedInUserPreferences", loggedInUserPreferences);
  // if (
  //   loggedInUserPreferences === undefined ||
  //   loggedInUserPreferences === null ||
  //   JSON.stringify(loggedInUserPreferences) === "{}"
  // ) {
  // } else {
  //   preference = loggedInUserPreferences?.find(
  //     (pref: any) => pref.preferenceType === PREFERENCE_TYPES.BILLING
  //   );
  // }

  const reasonHandler = (e: any) => {
    // setReason(e.target.value);
    // setApiSchemaData(apiSchemaData);
  };

  if (
    apiSchemaData?.cancelInfo === undefined ||
    apiSchemaData?.cancelInfo === null
  ) {
  } else {
    // apiSchemaData.cancelInfo.cancelReason = reason;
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
      <form
    //   onSubmit={handleSubmit(reasonHandler)}
      >

      
        <div>
          <div className="font-semibold my-5 item-center">Please provide Refund Details</div>
          <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2 mb-7">
            <input
              type="text"
              name="refundAmount"
              id="refundAmount"
            //   value={refundDetailsBank?.accountName}
              maxLength={60}
            //   onChange={(e) => getBankDetails(e)}
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Refund Amount"
            />
            <input
              type="text"
              name="transactionID"
              maxLength={34}
            //   onChange={(e) => getBankDetails(e)}
            //   value={refundDetailsBank?.accountNo}
              // {creditAt?.accountNo}
              id="transactionID"
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Refund Transaction ID"
            />
          </div>
          <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2">
            <input
              type="text"
              name="remark"
              id="remark"
              maxLength={50}
            //   onChange={(e) => getUpiDetails(e)}
            //   value={refundDetailsUpi?.upiId}
              // {creditAt.details.upiId}
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Remark"
            />
          </div>
          
        </div>
    
        <div className="mt-5 bg-white px-4 py-5 sm:rounded-lg sm:p-2 justify-end flex ">
      <button
        type="button"
        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        Submit
      </button>
      </div> 
      </form>
    </div>
  );
};
export default RefundModel;
