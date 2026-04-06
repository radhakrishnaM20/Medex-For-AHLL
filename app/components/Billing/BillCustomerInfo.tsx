import React, { useEffect } from "react";
import { Descriptions, Tooltip } from "antd";

import { dobInEpochToAge, calculateAgeByDOB, calculateAge } from "../../utilities/commons";

import "antd/dist/antd.css";

const BillCustomerInfo = ({ customerDetails }: any) => {
  useEffect(() => {
    if (customerDetails?.customerInfo?.dobInEpoch) {
      getAgeFromEpoch(customerDetails?.customerInfo?.dobInEpoch);
    }
  }, [customerDetails?.customerInfo]);

  console.log(customerDetails?.customerInfo,"customerDetails?.customerInfocustomerDetails?.customerInfo");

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
      <div className="flex items-start gap-1">
        {/* fdeFeedback icons */}
        {customerDetails?.customerInfo?.appUserInfo?.fdeFeedback?.map(
          (feedbackType: any, idx: number) => (
            <Tooltip
              key={`feedback-${idx}`}
              placement="right"
              title={feedbackType?.id}
            >
              <img
                className="h-6 w-max"
                src={feedbackType?.src}
                alt="Feedback"
              />
            </Tooltip>
          )
        )}

        {/* International or Domestic icon */}
        {customerDetails?.customerInfo?.appUserInfo?.identificationDetails
          ?.isCustomerInternational && (
          <Tooltip placement="right" title="International">
            <img
              className="h-6 w-max px-1"
              src="/customerType/international.png"
              alt="International"
            />
          </Tooltip>
        )}
        {customerDetails?.customerInfo?.appUserInfo?.identificationDetails
          ?.isCustomerDomestic && (
          <Tooltip placement="right" title="Domestic">
            <img
              className="h-6 w-max"
              src="/customerType/domestic.png"
              alt="Domestic"
            />
          </Tooltip>
        )}

        {/* MLC icon */}
        {customerDetails?.customerInfo?.appUserInfo?.identificationDetails
          ?.isCustomerMlc && (
          <Tooltip placement="right" title="MLC">
            <img className="h-6 w-max" src="/customerType/mlc.png" alt="MLC" />
          </Tooltip>
        )}

        {/* VIP icon */}
        {customerDetails?.customerInfo?.appUserInfo?.identificationDetails
          ?.isCustomerVip && (
          <Tooltip placement="right" title="VIP">
            <img className="h-6 w-max" src="/customerType/vip.png" alt="VIP" />
          </Tooltip>
        )}
      </div>
    );
  }

  console.log(customerDetails?.customerInfo?.appUserInfo?.dob);

  return (
    <>
      <Descriptions>
        <Descriptions.Item
          className="text-gray-700 font-semibold"
          label="Customer Name"
        >
          <div className="flex items-center justify-center gap-1">
            <span className="w-max">
              {customerDetails?.customerInfo?.fullName}
            </span>
            {renderCustomerStatus()}
          </div>
        </Descriptions.Item>
        <Descriptions.Item
          className="text-gray-700 font-semibold"
          label="Age/ Gender"
        >
          {/* {
            calculateAge(customerDetails?.customerInfo?.appUserInfo?.ageDay, customerDetails?.customerInfo?.appUserInfo?.ageMonth, customerDetails?.customerInfo?.appUserInfo?.ageYear)
          } */}
          {customerDetails?.customerInfo?.dobInEpoch
            ? calculateAgeByDOB(customerDetails?.customerInfo?.dobInEpoch)
            : dobInEpochToAge(customerDetails?.customerInfo?.dob)}
          {/* /&nbsp; */}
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
