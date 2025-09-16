import Router from "next/router";
import { useEffect } from "react";

// import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";
import moment from "moment";
import { dobInEpochToAge ,calculateAge} from "../../utilities/commons";

const patientInfo = ({ patientDetails }: any) => {

  const getAgeFromEpoch = (dob: any) => {
    var currentDate = new Date(dob);
    if (dob == null || dob == "") {
      return false;
    } else {
      var diffYears = currentDate.getFullYear();
      var diffMonths = currentDate.getMonth();
      var diffDays = currentDate.getDate();

      var now = new Date();
      var currentYear = now.getFullYear();
      var currentMonth = now.getMonth();
      var currentDay = now.getDate();

      let yearAge = currentYear - diffYears;

      if (currentMonth >= diffMonths) var monthAge = currentMonth - diffMonths;
      else {
        yearAge--;
        var monthAge = 12 + currentMonth - diffMonths;
      }

      if (currentDay >= diffDays) var dateAge = currentDay - diffDays;
      else {
        monthAge--;
        var dateAge = 31 + currentDay - diffDays;

        if (monthAge < 0) {
          yearAge--;
        }
      }
      let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${
        monthAge == -1 ? 11 : monthAge 
      }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
      return age;
    }
  };

// console.log("patientDetails",patientDetails)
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
            (patientDetails?.customerInfo?.lastName !== undefined ? patientDetails.customerInfo.lastName :patientDetails?.customerInfo?.fullName !== undefined ? patientDetails.customerInfo.fullName : "")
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
        <div className="text-start text-sm text-gray-900">{patientDetails?.customerInfo?.phone} </div>
        <div className="text-start text-sm font-medium text-gray-500">Email:</div>
        <div className="text-start text-sm text-gray-900">{patientDetails?.customerInfo?.email}</div>
        <div className="text-start text-sm font-medium text-gray-500">Date Of Birth:</div>
        <div className="text-start text-sm text-gray-900">{(patientDetails?.customerInfo?.dobInEpoch) ? new Date(patientDetails.customerInfo.dobInEpoch * 1000).toLocaleDateString()  :'--'}</div>
        <div className="text-start text-sm font-medium text-gray-500">Age:</div>
        <div className="text-start text-sm text-gray-900">{calculateAge(patientDetails.customerInfo?.appUserInfo?.ageDay,patientDetails.customerInfo?.appUserInfo?.ageMonth,patientDetails.customerInfo?.appUserInfo?.ageYear)}</div>
      </div>
    </div>
  );
};

export default patientInfo;
