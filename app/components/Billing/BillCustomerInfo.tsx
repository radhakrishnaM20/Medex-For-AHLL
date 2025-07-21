import React, { useEffect } from "react";
import { Descriptions, Tooltip } from "antd";

import { dobInEpochToAge, calculateAgeByDOB } from "../../utilities/commons";

import "antd/dist/antd.css";

const BillCustomerInfo = ({ customerDetails }: any) => {
  useEffect(() => {
    if (customerDetails?.customerInfo?.dobInEpoch) {
      getAgeFromEpoch(customerDetails?.customerInfo?.dobInEpoch);
    }
  }, [customerDetails?.customerInfo]);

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
  function renderCustomerStatus() {
    return (
      <div className="bg-surface border-b">
        <div className="border-b border-gray-200 px-2 py-4">
          <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Customer
              </dt>
              <dd className="text-base text-secondary-900 flex flex-col">
                {customerDetails?.customerInfo?.fullName}
                <span className="text-xs">
                  (
                  {customerDetails?.customerInfo?.appUserInfo?.dob
                    ? calculateAgeByDOB(
                        customerDetails?.customerInfo?.appUserInfo?.dobInEpoch
                      )
                    : calculateAgeByDOB(
                        customerDetails?.customerInfo?.dobInEpoch
                      )}{" "}
                  | {customerDetails?.customerInfo?.gender})
                </span>
              </dd>
              <div className="relative flex items-start grid grid-cols-9">
                {customerDetails?.customerInfo?.appUserInfo?.fdeFeedback?.map(
                  (feedbackType: any, idx: any) =>
                    customerDetails?.customerInfo?.appUserInfo?.fdeFeedback
                      ?.length ? (
                      <Tooltip
                        placement="right"
                        title={feedbackType?.id}
                        className="capitalise"
                      >
                        <img
                          className="h-6 w-6 mt-1"
                          src={feedbackType?.src}
                          alt="AHLL"
                        />
                      </Tooltip>
                    ) : null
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
                    <Tooltip
                      placement="right"
                      className="rounded-md"
                      title={"Domestic"}
                    >
                      <img
                        className="h-auto w-auto px-1"
                        src="/customerType/domestic.png"
                        alt="AHLL"
                      />
                    </Tooltip>
                  ) : null}
                </div>

                {/* International or Domestic icon */}
                {customerDetails?.customerInfo?.appUserInfo
                  ?.identificationDetails?.isCustomerInternational && (
                  <Tooltip placement="right" title="International">
                    <img
                      className="h-auto w-auto px-1"
                      src="/customerType/international.png"
                      alt="International"
                    />
                  </Tooltip>
                )}
                {customerDetails?.customerInfo?.appUserInfo
                  ?.identificationDetails?.isCustomerDomestic && (
                  <Tooltip placement="right" title="Domestic">
                    <img
                      className="h-auto w-auto px-1"
                      src="/customerType/domestic.png"
                      alt="Domestic"
                    />
                  </Tooltip>
                )}

                {/* MLC icon */}
                {customerDetails?.customerInfo?.appUserInfo
                  ?.identificationDetails?.isCustomerMlc && (
                  <Tooltip placement="right" title="MLC">
                    <img
                      className="h-auto w-auto px-1"
                      src="/customerType/mlc.png"
                      alt="MLC"
                    />
                  </Tooltip>
                )}

                {/* VIP icon */}
                {customerDetails?.customerInfo?.appUserInfo
                  ?.identificationDetails?.isCustomerVip && (
                  <Tooltip placement="right" title="VIP">
                    <img
                      className="h-8 w-auto px-1"
                      src="/customerType/vip.png"
                      alt="VIP"
                    />
                  </Tooltip>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Descriptions>
        <Descriptions.Item
          className="text-gray-700 font-semibold"
          label="Customer Name"
        >
          <div className="flex items-center justify-center gap-1">
            <span className="w-full">
              {customerDetails?.customerInfo?.fullName}
            </span>
            {renderCustomerStatus()}
          </div>
        </Descriptions.Item>
        <Descriptions.Item
          className="text-gray-700 font-semibold"
          label="Age/ Gender"
        >
          {customerDetails?.customerInfo?.appUserInfo?.dob
            ? calculateAgeByDOB(customerDetails?.customerInfo?.appUserInfo?.dob)
            : dobInEpochToAge(customerDetails?.customerInfo?.dobInEpoch)}
          /&nbsp;
          {customerDetails?.customerInfo?.gender}
        </Descriptions.Item>
        <Descriptions.Item
          className="text-gray-700 font-semibold"
          label="Mobile Number"
        >
          {customerDetails?.customerInfo?.phone}
        </Descriptions.Item>
        <Descriptions.Item
          className="text-gray-700 font-semibold"
          label="Email ID"
        >
          {customerDetails?.customerInfo?.email}
        </Descriptions.Item>
        <Descriptions.Item
          className="text-gray-700 font-semibold"
          label="Address"
        >
          {customerDetails?.customerInfo?.address}
        </Descriptions.Item>
      </Descriptions>
    </>
  );
};

export default BillCustomerInfo;
