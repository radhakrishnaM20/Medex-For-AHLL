// @ts-nocheck
import React from "react";
import { useState } from "react";
import { useEffect } from "react";
import Router from "next/router";
import doctorTariffServices from "../../services/doctorTariff.service";
import { compose } from "@reduxjs/toolkit";
function GetAllDoctorTariffs() {
  const [doctorTariff, setDoctorTariff] = useState([]);
  const getDoctorTariffData = async () => {
    const tariffData = await doctorTariffServices.getAllDoctorTariff();
    console.log(tariffData?.data?.getAllDoctorTariff, "api dataa in list");
    setDoctorTariff(tariffData?.data?.getAllDoctorTariff);
  };
  useEffect(() => {
    getDoctorTariffData();
  }, []);

  const getDate = (unix: any) => {
    return (
      new Date(unix).getFullYear() +
      "-" +
      new Date(unix).getMonth() +
      "-" +
      new Date(unix).getDate()
    );
  };

  const exportToCsv = (e) => {
    e.preventDefault();

    // Headers for each column
    let headers = ["S.No,PlanCatagory,PlanName, FromDate, ToDate,"];
    let idx = 1;
    // Convert users data to a csv
    let discountPlan = doctorTariff?.reduce((acc, user) => {
      // const {  user.employerInfo.employerName , AgrementName, rateCardInfo.rateCardName, sponsorshipPercent, EffectiveFrom, EffectiveTo, isActive } = user
      acc.push(
        [
          idx,
          user.planCatagory,
          user.planName,
          user.startDate,
          user.endDate,
        ].join(",")
      );
      idx = idx + 1;
      return acc;
    }, []);

    downloadFile({
      data: [...headers, ...discountPlan].join("\n"),
      fileName: "DiscountPlans.csv",
      fileType: "text/csv",
    });
  };
  const downloadFile = ({ data, fileName, fileType }) => {
    const blob = new Blob([data], { type: fileType });
    const a = document.createElement("a");
    a.download = fileName;
    a.href = window.URL.createObjectURL(blob);
    const clickEvt = new MouseEvent("click", {
      view: window,
      bubbles: true,
      cancelable: true,
    });
    a.dispatchEvent(clickEvt);
    a.remove();
  };

  const deleteDoctorTariff = async (contest) => {
    console.log(contest, "delete func");
    await doctorTariffServices
      .deleteDoctorTariffByDoctorTariffId(contest, contest?.doctorTariffId)
      .then((res) => {
        if (res.data.status === "Success" && res.data.message === "OK") {
          getDoctorTariffData();
        }
      });
  };
  return (
    <div>
      <div className="sm:flex sm:items-center justify-between">
        <div className="sm:flex-auto ml-2 flex justify-between">
          <h1 className="text-xl font-semibold mt-2 text-gray-900">
            Doctor-Tariff
          </h1>
          <button
            onClick={() =>
              Router.push({
                pathname: "createDoctorTariff",
              })
            }
            className=" flex m-2  py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Create New
          </button>
        </div>
        {/* <div>
          <button
            onClick={exportToCsv}
            className="flex items-center mr-2  rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 my-5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
          >
            Add to CSV
          </button>
        </div> */}
      </div>

      <div className="grid sm:grid-cols-1 md:grid-cols-4 lg:grid-cols-4 gap-6 p-3">
        {doctorTariff
          ? doctorTariff.map((contest: any, idx: any) => (
              <div className="flex" key={idx}>
                <div className="block p-3 rounded-lg  hover:shadow-lg bg-white w-full">
                  <h5 className="text-gray-900 text-lg leading-tight font-medium mb-2 capitalize text-center">
                    {contest?.doctorInfo?.doctorName},{" "}
                    {contest?.specialityInfo?.specialityName}
                  </h5>
                  <div className="relative rounded-lg border border-gray-300 bg-white px-2 py-2 shadow-sm  hover:border-gray-400 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                    <div className="mb-2 font-bold text-center "></div>

                    <div className="flex justify-between items-center mb-2 hover:bg-indigo-50">
                      <p className="text-sm font-medium text-gray-900">
                        New Visit
                      </p>
                      <span className="px-2 py-1 text-indigo-800 text-xs bg-indigo-100  rounded-full font-bold">
                        {contest?.newVisitTariff} ₹
                      </span>
                    </div>

                    <div className="flex justify-between items-center  mb-2 hover:bg-indigo-50">
                      <p className="text-sm font-medium text-gray-900">
                        Review Visit
                      </p>
                      <span className="px-2 py-1 text-indigo-800 text-xs bg-indigo-100 font-bold rounded-full">
                        {contest?.reviewVisitTariff} ₹
                      </span>
                    </div>
                    <div className="flex justify-between items-center  mb-2 hover:bg-indigo-50">
                      <p className="text-sm font-medium text-gray-900">
                        Corporate New Visit
                      </p>
                      <span className="px-2 py-1 text-indigo-800 text-xs  bg-indigo-100  font-bold rounded-full">
                        {contest?.corporateNewVisitTariff} ₹
                      </span>
                    </div>
                    <div className="flex justify-between items-center  mb-2 hover:bg-indigo-50">
                      <p className="text-sm font-medium text-gray-900">
                        Corporate Review Visit
                      </p>
                      <span className="px-2 py-1 text-indigo-800 text-xs bg-indigo-100 font-bold rounded-full">
                        {contest?.corporateReviewVisitTariff} ₹
                      </span>
                    </div>
                    <div className="flex justify-between items-center  mb-2 hover:bg-indigo-50">
                      <p className="text-sm font-medium text-gray-900">
                        Review In Days
                      </p>
                      <span className="px-2 py-1 text-indigo-800 text-xs font-medium font-bold rounded-full">
                        {contest?.numberOfReviewDays}
                      </span>
                    </div>
                    <div className="flex justify-between items-center  mb-2 hover:bg-indigo-50">
                      <p className="text-sm font-medium text-gray-900">
                        Reviews Allowed
                      </p>
                      <span className="px-2 py-1 text-indigo-800 text-xs font-medium font-bold rounded-full">
                        {contest?.numberOfReviewsAllowed}
                      </span>
                    </div>

                    <div className="flex justify-start mt-3">
                      <button
                        type="button"
                        className="mr-3 bg-indigo-50 text-indigo-400 hover:bg-indigo-100 py-1 px-1 border border-transparent rounded-md text-center font-medium"
                        onClick={() => {
                          Router.push({
                            pathname: "createDoctorTariff",
                            query: {
                              doctorTariffId: contest?.doctorTariffId,
                              editStatus: true,
                            },
                          });
                        }}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="bg-indigo-50 text-indigo-400 hover:bg-indigo-100 py-1 px-1 border border-transparent rounded-md text-center font-medium"
                        onClick={() => {
                          Router.push({
                            pathname: "createDoctorTariff",
                            query: {
                              doctorTariffId: contest?.doctorTariffId,
                              view: true,
                            },
                          });
                        }}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      </button>

                      <button
                        type="button"
                        className="bg-indigo-50 ml-28 text-indigo-400 hover:bg-indigo-100 py-1 px-1 border border-transparent rounded-md text-center font-medium"
                        onClick={() => {
                          deleteDoctorTariff(contest);
                        }}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6"
                          viewBox="0 0 20 20"
                          fill="#E83A14"
                        >
                          <path
                            fillRule="evenodd"
                            d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          : null}
      </div>
    </div>
  );
}

export default GetAllDoctorTariffs;
