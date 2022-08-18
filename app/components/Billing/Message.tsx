import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";


const Message = ({
  apiSchemaData,
  setApiSchemaData,
  // creditAt,
  // setCreditAt,
  reason,
  setReason,
}: any) => {
  const [refundTo, setRefundTo] = useState("");
  const [refundMode, setRefundMode] = useState("");
  const [refundDetailsBank, setRefundDetailsBank] = useState(
    {
      accountName: "",
      accountNo: "",
      ifsc: "",
    },
  );
  const [upiId, setUpiId] = useState("");

  const loggedInUserPreferences: any = useAppSelector(
    (state) => state.preferences
  );
  console.log("loggedInUserPreferences", loggedInUserPreferences);
  const preference = loggedInUserPreferences.find(
    (pref: any) => pref.preferenceType === PREFERENCE_TYPES.BILLING
  );
  console.log("billing preference", preference);

  const handler = (e: any) => {
    setReason(e.target.value);
    // setApiSchemaData(apiSchemaData);
  };
  console.log(
    "refund modes",
    preference?.preferenceInfo?.refundConfig?.refundModes
  );
  console.log("dataaaaaa", apiSchemaData);

  if (
    apiSchemaData?.cancelInfo === undefined ||
    apiSchemaData?.cancelInfo === null
  ) {
  } else {
    apiSchemaData.cancelInfo.cancelReason = reason;
  }

  if (apiSchemaData?.status == "pending" || apiSchemaData?.status == "closed") {
    // apiSchemaData["refundInfo"] = refundInfo;
  }

    e.preventDefault();
    setRefundTo(e.target.value);
    setRefundMode(e.target.value);

    
    // let tempapiSchemaData = {...apiSchemaData};
    // tempapiSchemaData.refundInfo.refundTypes.refundDetails = refundDetailsBank;
    // setApiSchemaData(tempapiSchemaData);
    // setTimeout(()=>{console.log('apiSchemaData',apiSchemaData)},1000)
  };

  const getBankDetails = (e: any) => {
    const { name, value } = e.target;
    setRefundDetailsBank({
      ...refundDetailsBank,
      [name]: value,
    });
  }

  const getUpiDetails = (e: any) => {
    setUpiId(e.target.value);

  }
 

  // console.log("refund To", refundTo)
  console.log("upiid", refundDetailsBank);

  return (
    <div className="w-full  px-5 py-3 border-t border-grey-200 space-y-3">
      {/* <form onSubmit={handleSubmit(reasonHandler)}> */}
      <div className="md:flex md:flex-row w-full flex-col md:space-x-10 md:space-y-0 space-x-0 space-y-2">
        <select
          id="clientType"
          name="clientType"
          autoComplete="clientType"
          value={refundTo}
          onChange={(e) => handleChange(e)}
          // disabled={apiData.status == MedexOrderStatus.CLOSED}

          className=" block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm  sm:text-sm border-gray-300 rounded-md"
        >
          <option value="" disabled={true}>
            Select Client Type{" "}
          </option>

          <option value="customer">Customer</option>
          <option value="employer">Employer</option>
        </select>

        <select
          id="refundMode"
          name="refundMode"
          autoComplete="refundMode"
          value={refundMode}
          onChange={(e) => handleChange(e)}
          // disabled={apiData.status == MedexOrderStatus.CLOSED}
          className="block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
        >
          <option value="" disabled={true}>
            Select Refund Mode{" "}
          </option>

          {preference?.preferenceInfo?.refundConfig?.refundModes?.map(
            (refundType: any) => (
              <option value={refundType?.type}>{refundType?.type}</option>
            )
          )}
        </select>
      </div>

      {refundMode === "bank_transfer" ? (
        <div>
          <div className="font-semibold">Add Your Account Details</div>
          <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2">
            <input
              type="text"
              name="accountName"
              id="accountName"
              value={refundDetailsBank.accountName}
              onChange={(e) => getBankDetails(e)}
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Account Name"
            />
            <input
              type="text"
              name="accountNo"
              onChange={(e) => getBankDetails(e)}
              value= {refundDetailsBank?.accountNo}
              // {creditAt?.accountNo}
              id="accountNo"
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Account No"
            />
            <input
              type="text"
              name="ifsc"
              onChange={(e) => getBankDetails(e)}
              value={refundDetailsBank.ifsc}
              //{creditAt?.ifsc}
              id="ifsc"
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="ifsc"
            />
          </div>
        </div>
      ) : null}

      {refundMode === "upi" ? (
        <div>
          <div className="font-semibold">Add Your UPI Details</div>
          <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2">
            <input
              type="text"
              name="upiId"
              id="upiId"
              onChange={(e) => getUpiDetails(e)}
              value={upiId}
              // {creditAt.details.upiId}
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="UPI ID"
            />
          </div>
        </div>
      ) : null}

      {/* <h5 className="text-base font-semibold">Reason for cancel<sup><b className="text-red-400">*</b></sup></h5> */}
      <div className="w-full">
        <textarea
          cols={50}
          rows={2}
          value={reason}
          placeholder="Enter reason for cancellation"
          onChange={(e) => handler(e)}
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
