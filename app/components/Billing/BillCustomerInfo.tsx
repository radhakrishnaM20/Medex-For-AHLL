import Router from "next/router";
import { dateNew } from "../Billing/ReUsableFunctions";
import { useState } from "react";
import { PatientTypeTags } from "../../models/medexUser";

const BillCustomerInfo = ({ customerDetails }: any) => {
  // identificationDetails
  let customerType = [];

  customerType = customerDetails?.customerInfo?.appUserInfo?.fdeFeedback;

  console.log(customerDetails, `customerDetails`);
  // const getAgeFromEpoch = (date: any) => {
  //   return new Date().getFullYear() - new Date(dateNew(date)).getFullYear();
  // };

  // const getAgeFromEpoch = (date: any) => {
  // return new Date().getFullYear() - new Date(dateNew(date)).getFullYear();
  // };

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
        monthAge == -1 ? 11 + "Mths" : monthAge + "Mths" || monthAge == 0 ? "": monthAge + "Mths"
      }  ${dateAge > 0 ? dateAge + "Days" : ""} `;
      return age;
    }
  };


  return (
    <div className="border-b border-gray-200 px-4 py-6">
      <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-secondary-500">Customer</dt>
          <dd className="mt-1 text-sm text-secondary-900">
            {customerDetails?.customerInfo?.fullName} (
            {getAgeFromEpoch(
              dateNew(customerDetails?.customerInfo?.dobInEpoch)
            )}{" "}
            | {customerDetails?.customerInfo?.gender})
          </dd>
          <div className="relative flex items-start grid grid-cols-9">
            {customerType?.map((feedbackType: any) =>
              feedbackType?.title === PatientTypeTags.GREEDY ? (
                <>
                  <div
                    className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                    data-tip="Greedy"
                  >
                    <img
                      className="h-6 w-auto mt-1"
                      src="/customerType/greedy.png"
                      alt="AHLL"
                    />
                  </div>
                </>
              ) : feedbackType?.title === PatientTypeTags.ARROGANT ? (
                <div className="flex-shrink-0 flex items-center">
                  <div
                    className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                    data-tip="&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Arrogant"
                  >
                    <img
                      className="h-6 w-auto mt-1"
                      src="/customerType/arrogant.png"
                      alt="AHLL"
                    />
                  </div>
                </div>
              ) : null
            )}
            <div>
              {customerDetails?.customerInfo?.appUserInfo?.identificationDetails
                ?.isCustomerInternational ? (
                <>
                  <div
                    className="relative before:z-10 before:absolute before:left-6 before:-top-3 before:w-max before:max-w-xs before:-translate-x-10 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-6 after:-top-3 after:h-0 after:w-0 after:-translate-x-4 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                    data-tip="International"
                  >
                    <img
                      className="h-6 w-auto px-1 mt-1"
                      src="/customerType/international.png"
                      alt="AHLL"
                    />
                  </div>
                </>
              ) : customerDetails?.customerInfo?.appUserInfo
                  ?.identificationDetails?.isCustomerDomestic ? (
                <>
                  <div
                    className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                    data-tip="domestic"
                  >
                    <img
                      className="h-8 w-auto px-1"
                      src="/customerType/domestic.png"
                      alt="AHLL"
                    />
                  </div>
                </>
              ) : null}
            </div>

            {customerDetails?.customerInfo?.appUserInfo?.identificationDetails
              ?.isCustomerMlc ? (
              <>
                <div
                  className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                  data-tip="MLC"
                >
                  <img
                    className="h-8 w-auto px-1"
                    src="/customerType/mlc.png"
                    alt="AHLL"
                  />
                </div>
              </>
            ) : (
              ""
            )}
            {customerDetails?.customerInfo?.appUserInfo?.identificationDetails
              ?.isCustomerVip ? (
              <div
                className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                data-tip="VIP"
              >
                <img
                  className="h-8 w-auto px-1"
                  src="/customerType/vip.png"
                  alt="AHLL"
                />
              </div>
            ) : null}
          </div>
        </div>

        <div className="sm:col-span-1">
          <div className="space-x-3 space-y-3">
            <div
              className="relative before:z-10 before:absolute before:left-4/5 before:-top-3 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
              data-tip="Customer Dashboard"
            >
              <dt className="text-sm font-medium text-secondary-500">
                Customer Identifier
              </dt>
              <dd className="mt-1 mr-4 text-sm inline-flex underline text-blue-800">
                <button
                  onClick={() =>
                    Router.push(
                      `/customer/${customerDetails?.customerInfo?.medexUID}`
                    )
                  }
                >
                  {customerDetails?.customerInfo?.appUserDisplayId
                    ? customerDetails?.customerInfo?.appUserDisplayId
                    : customerDetails?.customerInfo?.uhid}
                </button>
              </dd>
            </div>
          </div>
        </div>

        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-secondary-500">
            Contact Info
          </dt>
          <dd className="mt-1 text-sm text-secondary-900">
            +91 {customerDetails?.customerInfo?.phone} |{" "}
            <span className="lg:break-all">
              {customerDetails?.customerInfo?.email}
            </span>
          </dd>
        </div>

        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-secondary-500">Address</dt>
          <dd className="mt-1 text-sm text-secondary-900">
            {customerDetails?.customerInfo?.address}
          </dd>
        </div>
      </div>
    </div>
  );
};

export default BillCustomerInfo;
