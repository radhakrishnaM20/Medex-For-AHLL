import Router from "next/router";
import { useEffect } from "react";

import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";
import moment from "moment";

const patientInfo = ({ patientDetails }: any) => {

console.log("patientDetails",patientDetails)
  return (
    <div className="py-6">
      <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4">
        <div className="text-start text-sm font-medium text-gray-500">Customer:</div>
        <div className="text-start text-sm text-gray-900">
          {
            (patientDetails?.customerInfo?.title !== undefined ? patientDetails.customerInfo.title + " " : "") +
            (patientDetails?.customerInfo?.babyOf !== undefined ? patientDetails.customerInfo.babyOf + " " : "") +
            (patientDetails?.customerInfo?.firstName !== undefined ? patientDetails.customerInfo.firstName + " " : "") +
            (patientDetails?.customerInfo?.middleName !== undefined ? patientDetails.customerInfo.middleName + " " : "") +
            (patientDetails?.customerInfo?.lastName !== undefined ? patientDetails.customerInfo.lastName : "")
          }        
          </div>
        <div className="text-start text-sm font-medium text-gray-500">UHID:</div>
        <div className="text-start text-sm text-gray-900  inline-flex">
          {patientDetails?.customerInfo?.appUserDisplayId ?
            patientDetails?.customerInfo?.appUserDisplayId :
            ""
          }
        </div>
        <div className="text-start text-sm font-medium text-gray-500">Mobile No:</div>
        <div className="text-start text-sm text-gray-900">+91 {patientDetails?.customerInfo?.phone} </div>
        <div className="text-start text-sm font-medium text-gray-500">Email:</div>
        <div className="text-start text-sm text-gray-900">{patientDetails?.customerInfo?.email}</div>
        <div className="text-start text-sm font-medium text-gray-500">Date Of Birth:</div>
        <div className="text-start text-sm text-gray-900">{(patientDetails?.customerInfo?.dobInEpoch) ? new Date(patientDetails.customerInfo.dobInEpoch * 1000).toLocaleDateString()  :'--'}</div>
        <div className="text-start text-sm font-medium text-gray-500">Age:</div>
        <div className="text-start text-sm text-gray-900">{patientDetails.customerInfo.age}{" Yrs"}</div>
      </div>
    </div>
  );
};

export default patientInfo;
