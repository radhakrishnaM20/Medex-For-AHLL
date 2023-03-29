import React from "react";
import style from "../Billing/Billing.module.css";
import { dateNew } from "../Billing/ReUsableFunctions";

function CustomerInfo({radiologyData}: any) {
  console.log(
    radiologyData,
    radiologyData?.radiologyData?.mrNumber,
    "radiologyData in customer info"
  );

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

  return (
    <div>
      <div>
        <div className=" border-b border-gray-200 px-4 py-6">
          
          <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Visit No
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.radiologyData?.visitId
                  ? radiologyData?.radiologyData?.visitId
                  : "--"}
              </dd>
            </div>

            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">Mr No</dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.radiologyData?.mrNumber
                  ? radiologyData?.radiologyData?.mrNumber
                  : "--"}
              </dd>
            </div>

            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Department
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.departmentInfo
                  ?.departmentName
                  ? radiologyData?.departmentInfo
                      ?.departmentName
                  : "--"}
              </dd>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="border-b border-gray-200 px-4 py-6">
          <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Customer
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.customerInfo?.fullName
                  ? radiologyData?.customerInfo?.fullName
                  : "--"}{" "}
                (
                {getAgeFromEpoch(
                  dateNew(
                    radiologyData?.customerInfo?.dobInEpoch
                  )
                )}{" "}
                |{" "}
                {radiologyData?.customerInfo?.gender
                  ? radiologyData?.customerInfo?.gender
                  : "--"}
                )
              </dd>
            </div>

            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Customer Identifier
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.customerInfo?.appUserDisplayId
                  ? radiologyData?.customerInfo?.appUserDisplayId
                  : "--"}
              </dd>
            </div>

            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Contact Info
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                +91{" "}
                {radiologyData?.customerInfo?.phone
                  ? radiologyData?.customerInfo?.phone
                  : "--"}{" "}
                |{" "}
                <span className="lg:break-all">
                  {radiologyData?.customerInfo?.email
                    ? radiologyData?.customerInfo?.customerInfo
                        ?.email
                    : "--"}
                </span>
              </dd>
            </div>

            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Address
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.customerInfo?.address
                  ? radiologyData?.customerInfo?.address
                  : "--"}
              </dd>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="border-b border-gray-200 px-4 py-6">
          <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Referred By
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.referredBy
                  ? radiologyData?.referredBy
                  : "--"}
              </dd>
            </div>
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">Doctor</dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.doctor
                  ? radiologyData?.doctor
                  : "--"}
              </dd>
            </div>
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Home Collection
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.sku?.isHomeCollection
                  ? "Yes"
                  : "No"}
              </dd>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CustomerInfo;
