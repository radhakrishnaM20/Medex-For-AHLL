import Router from "next/router";
import { dateNew } from "../Billing/ReUsableFunctions";
import { useState } from "react";
import { PatientTypeTags } from "../../models/medexUser";


const BillCustomerInfo = ({ customerDetails }: any) => {
// const [customerType, setCustomerType] = useState("")

let customerType = [];
customerType = customerDetails?.customerInfo?.fdeFeedback
  
console.log(customerDetails?.customerInfo,`customerDetails`)
  const getAgeFromEpoch = (date:any) => {
    // setCustomerType(customerDetails?.customerInfo?.customerType)
    // setCustomerType(PatientTypeTags.INTERNATIONAL)
    return new Date().getFullYear() - new Date(dateNew(date)).getFullYear();
  };
  return (
    <div className="border-b border-gray-200 px-4 py-6">
      <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-secondary-500">Customer</dt>
          <dd className="mt-1 text-sm text-secondary-900"> 
            {customerDetails?.customerInfo?.fullName} (
            {getAgeFromEpoch(customerDetails?.customerInfo?.dobInEpoch)} |{" "}
            {customerDetails?.customerInfo?.gender})
          </dd>
          <div className="relative flex items-start grid grid-cols-9">
                {
                customerType?.map((feedbackType: any) => (
                  feedbackType?.title === PatientTypeTags.GREEDY ? 
                  <img
                  className="h-6 w-auto mt-1"
                  src="/customerType/greedy.png"
                  alt="AHLL"
                />
                    :
                  feedbackType?.title === PatientTypeTags.ARROGANT ?
                  <div className="flex-shrink-0 flex items-center">
                  <img
                    className="h-6 w-auto mt-1"
                    src="/customerType/arrogant.png"
                    alt="AHLL"
                  />
                </div>
                :null
                ))
                } 
              </div>
        </div>

        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-secondary-500">Customer Identifier</dt>
          <dd className="mt-1 mr-4 text-sm text-secondary-900 inline-flex underline">
            <button onClick={() => Router.push(`/customer/${customerDetails?.customerInfo?.medexUID}`)}>
              {customerDetails?.customerInfo?.appUserDisplayId
                ? customerDetails?.customerInfo?.appUserDisplayId
                : customerDetails?.customerInfo?.uhid}
            </button>
          </dd>
        </div>

        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-secondary-500">Contact Info</dt>
          <dd className="mt-1 text-sm text-secondary-900">
            +91 {customerDetails?.customerInfo?.phone} | {customerDetails?.customerInfo?.email}
          </dd>
        </div>

        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-secondary-500">Address</dt>
          <dd className="mt-1 text-sm text-secondary-900">{customerDetails?.customerInfo?.address}</dd>
        </div>
      </div>
    </div>
  );
};

export default BillCustomerInfo;
