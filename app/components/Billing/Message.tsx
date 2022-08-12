import { useState } from "react";
import { useForm } from "react-hook-form";
import handler from "../../pages/api/hello";


const Message = ({ apiSchemaData, setApiSchemaData, creditAt, setCreditAt }: any) => {
  
const[reason,setReason]=useState();
  const handler = (e: any) => {
      setReason(e.target.value);
  }
  console.log(apiSchemaData,"apiSchemaData");
  if(apiSchemaData?.cancelInfo===undefined||apiSchemaData?.cancelInfo===null){
    
  }
  else{
    apiSchemaData.cancelInfo.cancelReason = reason;
  }
  
  setApiSchemaData(apiSchemaData);

  
  // const clientTypeHandler = (e: any) => {
  //   setClientType(e.target.value)
  // }
  // const refundHandler = (e: any) => {
  //   setRefundMode(e.target.value)
  // }
  // const bankDetailsHandler = (e: any) => {
  //   setBankDetails('')
  // }
  const handleChange = async (e: any) => {
    const { name, value } = e.target;
    await setCreditAt({
      ...creditAt,
      [name]: value,
    });
    // console.log("set Credit details", creditAt)
  }
  return (
    <div className="w-full  px-5 py-3 border-t border-grey-200 space-y-3">
      {/* <form onSubmit={handleSubmit(reasonHandler)}> */}
      <div className="md:flex md:flex-row w-full flex-col md:space-x-10 md:space-y-0 space-x-0 space-y-2">
        <select
          id="clientType"
          name="clientType"
          autoComplete="clientType"
          value={creditAt.clientType}
          onChange={(e) => handleChange(e)}
          // disabled={apiData.status == MedexOrderStatus.CLOSED}

          className=" block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm  sm:text-sm border-gray-300 rounded-md">
          <option value='' disabled={true}>Select Client Type </option>
          <option value='customer'>Customer</option>
          <option value='employer'>Employer</option>
        </select>

        <select
          id="refundMode"
          name="refundMode"
          autoComplete="refundMode"
          value={creditAt.refundMode}
          onChange={(e) => handleChange(e)}
          // disabled={apiData.status == MedexOrderStatus.CLOSED}

          className="block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:text-sm border-gray-300 rounded-md">
          <option value="" disabled={true}>Select Refund Mode </option>
          {/* <option value='cash'>Cash</option> */}
          <option value='wallet'>Wallet</option>
          <option value='bank_transfer'>Bank Transfer</option>

        </select>
      </div>
      {creditAt?.refundMode == 'bank_transfer' ?
        <div>
          <div className="font-semibold">Add Your Account Details</div>
          <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2">
            <input
              type="text"
              name="accountName"
              id="accountName"
              onChange={(e) => handleChange(e)}
              value={creditAt.accountName}
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Account Name"
            />
            <input
              type="text"
              name="accountNo"
              onChange={(e) => handleChange(e)}
              value={creditAt?.accountNo}
              id="accountNo"
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Account No"
            />
            <input
              type="text"
              name="ifsc"
              onChange={(e) => handleChange(e)}
              value={creditAt?.ifsc}
              id="ifsc"
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="ifsc"
            />
          </div>
        </div> : null}
      {/* <h5 className="text-base font-semibold">Reason for cancel<sup><b className="text-red-400">*</b></sup></h5> */}
      <div className="w-full">
        <textarea
          cols={50}
          rows={2}
          value={reason}
          placeholder="Enter a Reasons for Cancelation"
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

