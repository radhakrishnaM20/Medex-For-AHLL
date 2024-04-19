import Router from "next/router";
import { useEffect } from "react";

import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";
import moment from "moment";

const patientInfo = ({ patientDetails }: any) => {


  return (
    <div className="py-6">
      <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4">
        <div className="text-start text-sm font-medium text-gray-500">Customer:</div>
        <div className="text-start text-sm text-gray-900">
          {patientDetails?.customerInfo?.title + " "+ patientDetails?.customerInfo?.firstName + " " + patientDetails?.customerInfo?.lastName + " " + patientDetails?.customerInfo?.lastName}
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
        <div className="text-start text-sm text-gray-900">{moment(patientDetails?.appointmentDate * 1000).format('DD-MM-YYYY')}</div>
        <div className="text-start text-sm font-medium text-gray-500">Age:</div>
        <div className="text-start text-sm text-gray-900">{patientDetails.customerInfo.age}{" Yrs"}</div>
      </div>
    </div>
  );
};

export default patientInfo;
