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
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="w-6 h-6 mt-2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
                    </svg>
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
