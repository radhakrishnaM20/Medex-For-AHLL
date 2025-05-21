import React, { useEffect } from "react";
import Router from "next/router";
import { dateNew } from "../Billing/ReUsableFunctions";
import { useState } from "react";
import { PatientTypeTags } from "../../models/medexUser";
import {
  dobInEpochToAge,
  calculateAge,
  calculateAgeByDOB,
} from "../../utilities/commons";
import { Tooltip } from "antd";
import { HomeIcon, IdentificationIcon, MailIcon, PhoneIcon } from "@heroicons/react/outline";

const BillCustomerInfo = ({ customerDetails }: any) => {
  // identificationDetail
  let customerType:any = [];

  useEffect(() => {
    if (customerDetails?.customerInfo?.dobInEpoch) {
      getAgeFromEpoch(customerDetails?.customerInfo?.dobInEpoch);
      customerType = customerDetails?.customerInfo?.appUserInfo?.fdeFeedback;
    }
  }, [customerDetails?.customerInfo]);
  // console.log(customerType,customerDetails?.customerInfo?.appUserInfo,"customerTypecustomerTypecustomerType");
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
        monthAge === -1 ? 11 : monthAge
      }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
      return age;
    }
  };

  return (
    <div className="bg-slate-300 border-b">
      <div className="border-b border-gray-200 px-2 py-3">
        <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
          <div className="sm:col-span-1">
            <dt className="text-sm font-medium text-secondary-500">Customer</dt>
            <dd className=" text-sm text-secondary-900">
              {customerDetails?.customerInfo?.fullName} (
              {getAgeFromEpoch(
                dateNew(customerDetails?.customerInfo?.dobInEpoch)
              )}{" "}
              | {customerDetails?.customerInfo?.gender})
            </dd>
            <div className="">
              {customerType?.map((feedbackType: any, idx: any) =>
                customerType?.length ?
                  <>
                    <div key={idx}
                      className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                      data-tip={feedbackType?.id}
                    >
                      <img
                        className="h-8 w-auto mt-1"
                        src={feedbackType?.src}
                        alt="AHLL"
                      />
                    </div>
                  </>
                  : null
              )}
              <div>
                {customerDetails?.customerInfo?.appUserInfo
                  ?.identificationDetails?.isCustomerInternational ? (
                  <Tooltip placement="right" title={"International"}>
                    <img
                      className="h-auto w-auto px-1 mt-1"
                      src="/customerType/international.png"
                      alt="AHLL"
                    />
                  </Tooltip>
                ) : customerDetails?.customerInfo?.appUserInfo
                    ?.identificationDetails?.isCustomerDomestic ? (
                  <Tooltip placement="right" className="rounded-md" title={"Domestic"}>
                    <img
                      className="h-auto w-auto px-1"
                      src="/customerType/domestic.png"
                      alt="AHLL"
                    />
                  </Tooltip>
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
                      className="h-auto w-auto px-1"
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
                <dd className="mt-1 mr-4 text-sm inline-flex gap-1 underline font-semibold text-blue-900">
                  <IdentificationIcon width={20} height={20} />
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
              <span className="flex items-center gap-1">
              <PhoneIcon width={18} height={18} />
              {customerDetails?.customerInfo?.phone}
              </span>
              <span className="flex items-center gap-1 lg:break-all">
                <MailIcon width={18} height={18} />
                {customerDetails?.customerInfo?.email}
              </span>
            </dd>
          </div>

          <div className="sm:col-span-1">
            <dt className="text-sm font-medium text-secondary-500">Address</dt>
            <dd className="mt-1 text-sm text-secondary-900">
              <span className="flex items-start gap-1">
                <HomeIcon width={20} height={20} />
              {customerDetails?.customerInfo?.address}
              </span>
            </dd>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillCustomerInfo;
