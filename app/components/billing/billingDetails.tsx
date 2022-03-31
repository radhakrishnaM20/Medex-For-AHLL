import axios from "axios";
import React, { useState } from "react";
import autoComplete from "../../pages/"

import "react-datepicker/dist/react-datepicker.css";

interface Props {
  disablePost?: boolean;
}

const BillingDetails = ({
  disablePost,
  ApiData,
  setGetStatus,
  cancelReason,
  setPaymentMode,
  reOpenStatus,
  setPlanId,
  setPlanType,
  setRefferdId,
  setRefferdName,
  setRefferdDocorId,
  setRefferdDocor,
  refferdName,
  setPlanName,
  setPlanNameId,
}: any) => {
  const BillStatus = ApiData?.status;
  const [reOpenReason, setReOpenReason] = useState("");
  const [status, setStatus] = useState(BillStatus);
  // console.log(BillStatus, "bill status from api");
  // console.log(status, "bill status after change");
  // console.log(cancelReason, "reason for cancel");
  // console.log(reOpenReason, "reason for reOpen");
  // console.log(reOpenStatus, "reOpenStatus");
  let ts = ApiData?.orderDate;

  let ts_ms = ts * 1000;

  let date_ob = new Date(ts_ms);

  let year = date_ob.getFullYear();

  let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

  let date = ("0" + date_ob.getDate()).slice(-2);

  let dateg = year + "-" + month + "-" + date;

  const current = new Date();

  // console.log(ApiData.status, "status in all components");

  let currentDate1 = ("0" + current.getDate()).slice(-2);
  let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
  const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;

  // console.log(ApiData.status, "api status from cancelled ");
  const getPlanNameId = (e: any) => {
    let planName = e.target.options[e.target.options.selectedIndex].text;
    let planNameId = e.target.value;
    setPlanName(planName);
    setPlanNameId(planNameId);
  };
  const getPlanTypneId = (e: any) => {
    let planType = e.target.options[e.target.options.selectedIndex].text;
    let planId = e.target.value;
    setPlanType(planType);
    setPlanId(planId);
  };
  const getRefferdIdName = (e: any) => {
    let refferedName = e.target.options[e.target.options.selectedIndex].text;
    let refferedId = e.target.value;
    setRefferdName(refferedName);
    setRefferdId(refferedId);
  };
  const getDoctorIdName = (e: any) => {
    let Docotr = e.target.options[e.target.options.selectedIndex].text;
    let DoctorId = e.target.value;
    setRefferdDocor(Docotr);
    setRefferdDocorId(DoctorId);
  };
  return (
    <div>
      <div className="flex">
        <div className="relative top-5 border border-gray-300 px-3 py-2 shadow-sm focus-within:ring-1 focus-within:ring-indigo-600 focus-within:border-indigo-600">
          <label
            htmlFor="name"
            className="absolute -top-2 left-2 -mt-px inline-block px-1 bg-white text-xs font-medium text-gray-900"
          >
            bill detalis
          </label>
          <div className="flex ">
            <div className=" inline-block">
              <div className="sm:grid sm:grid-cols-1  sm:items-start  sm:pt-4">
                <p className="block text-sm font-small text-gray-700 sm:mt-px sm:pt-2">
                  Bill No: <b>CKON-OCR-93421(Bill Now)</b>
                </p>
              </div>
              <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="orderDate"
                  className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
                >
                  Order Date:
                </label>
                <div className=" sm:mt-0 sm:col-span-1 mr-2 sm:pr-2">
                  <input
                    disabled={disablePost}
                    type="date"
                    value={dateg}
                    className="max-w-sm focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
              </div>
              <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="payment status"
                  className="text-sm text-right font-small text-gray-700 sm:mt-px "
                >
                  payment status:
                </label>
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                  <select
                    onChange={(e) => {
                      setPaymentMode(e.target.value);
                    }}
                    disabled={disablePost}
                    id="payment"
                    name="payment"
                    autoComplete="payment-status"
                    className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  >
                    <option hidden>{ApiData?.paymentMode}</option>
                    <option>unpaid</option>
                    <option>paid</option>
                  </select>
                </div>
              </div>

              <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="Bill status"
                  className="text-sm text-right font-small text-gray-700 sm:mt-px "
                >
                  Bill status:
                </label>
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                  <select
                    onChange={(e) => {
                      setStatus(e.target.value);
                      setGetStatus(e.target.value);
                    }}
                    disabled={disablePost}
                    id="billStatus"
                    name="billStatus"
                    autoComplete="billStatus"
                    // value={ApiData.status}
                    // placeholder={ApiData.status}
                    className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  >
                    {/* <option>{ApiData.status}</option> */}
                    <option hidden>
                      {ApiData?.status}
                      {/* choose one */}
                    </option>
                    <option>open</option>
                    <option>closed</option>
                    <option>finalized</option>
                    <option>cancelled</option>
                  </select>
                </div>
              </div>

              <div className=" sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="payment status"
                  className="text-sm text-right font-small text-gray-700 sm:mt-px "
                >
                  Plan Name:
                </label>
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                  <select
                    onChange={(e) => {
                      getPlanNameId(e);
                    }}
                    disabled={disablePost}
                    id="payment"
                    name="payment"
                    autoComplete="payment-status"
                    className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  >
                    <option value={1}>Plan Name</option>
                    <option value={2}>Plan Name2</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="inline">
              <br></br>
              <br></br>
              <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="country"
                  className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
                >
                  Finalized Date:
                </label>
                <div className=" sm:mt-0 sm:col-span-1 mr-2 sm:pr-2">
                  <input
                    id="dateRequired"
                    defaultValue={currentDate}
                    disabled={disablePost}
                    type="date"
                    className="max-w-sm focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
              </div>
              <div className=" sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="payment status"
                  className="text-sm text-right font-small text-gray-700 sm:mt-px "
                >
                  Referred By:
                </label>
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                  <select
                    onChange={(e) => {
                      getRefferdIdName(e);
                    }}
                    disabled={disablePost}
                    id="payment"
                    name="payment"
                    autoComplete="payment-status"
                    className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  >
                    <option value={1}>Self</option>
                    <option value={2}>Doctor</option>
                  </select>
                </div>
              </div>
              <div className=" sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="payment status"
                  className="text-sm text-right font-small text-gray-700 sm:mt-px "
                >
                  Plan Type:
                </label>
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                  <select
                    onChange={(e) => {
                      getPlanTypneId(e);
                    }}
                    disabled={disablePost}
                    id="payment"
                    name="payment"
                    autoComplete="payment-status"
                    className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  >
                    <option>Cash</option>
                    <option>Credit</option>
                    <option>Partial</option>
                  </select>
                </div>
              </div>
              {refferdName === "Doctor" ? (
                <div className=" sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="payment status"
                    className="text-sm text-right font-small text-gray-700 sm:mt-px "
                  >
                    Doctor :
                  </label>
                  <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                    <select
                      onChange={(e) => {
                        getDoctorIdName(e);
                      }}
                      disabled={disablePost}
                      id="payment"
                      name="payment"
                      autoComplete="payment-status"
                      className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    >
                      <option value={1}>Doctor </option>
                      <option value={2}>Plan Name</option>
                      <option value={3}>Plan Name</option>
                    </select>
                  </div>
                </div>
              ) : (
                ""
              )}

              {status === "cancelled" ? (
                <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-sm text-right font-small text-gray-700 sm:mt-px sm:pt-2"
                  >
                    Cancel Reason :
                  </label>
                  <div className=" sm:mt-0 sm:col-span-1 sm:pr-5">
                    <input
                      onChange={(e) => cancelReason(e.target.value)}
                      disabled={disablePost}
                      type="text"
                      id="country"
                      name=""
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    ></input>
                  </div>
                </div>
              ) : (
                ""
              )}
              {reOpenStatus == true ? (
                ""
              ) : (
                <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-sm text-right font-small text-gray-700 sm:mt-px sm:pt-2"
                  >
                    Reopen Reason :
                  </label>
                  <div className=" sm:mt-0 sm:col-span-1 sm:pr-5">
                    <input
                      onChange={(e) => setReOpenReason(e.target.value)}
                      disabled={disablePost}
                      type="text"
                      id="country"
                      name=""
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    ></input>
                  </div>
                </div>
              )}
            </div>
          </div>
          {/* <button
            onClick={updateHandler}
            disabled={disablePost}
            style={{
              backgroundColor: disablePost ? "#6B7AA1" : "",
              pointerEvents: disablePost ? "none" : "initial",
              color: disablePost ? "lightgrey" : "",
            }}
            type="submit"
            className="inline-flex justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Update
          </button> */}
        </div>
      </div>
      {/* <div className="flex mt-5">
        <div className="sm:grid sm:grid-cols-3  sm:pt-5">
          <label
            htmlFor="country"
            className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
          >
            Filter service groups :
          </label>
          <div className="sm:mt-0 sm:col-span-2">
            <select
              disabled={disablePost}
              id="country"
              name="country"
              autoComplete="country-name"
              className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500  shadow-sm sm:max-w-sm sm:text-sm border-gray-300 rounded-md"
            >
              <option>(All)</option>
              <option>Closed</option>
            </select>
          </div>
        </div>
        <div className="sm:grid sm:grid-cols-3  sm:pt-5">
          <label
            htmlFor="country"
            className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
          >
            Filter Charge Heads :
          </label>
          <div className="sm:mt-0 sm:col-span-2">
            <select
              disabled={disablePost}
              id="country"
              name="country"
              autoComplete="country-name"
              className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500  shadow-sm sm:max-w-sm sm:text-sm border-gray-300 rounded-md"
            >
              <option>(All)</option>
              <option>Closed</option>
            </select>
          </div>
        </div>

        <div className="mt-5 form-check">
          <label className="form-check-label inline-block text-gray-800">
            Hide cancelled
          </label>
          <input
            disabled={disablePost}
            className="form-check-input appearance-none h-4 w-4 border border-gray-300 rounded-sm bg-white checked:bg-blue-600 checked:border-blue-600 focus:outline-none transition duration-200 mt-1 align-top bg-no-repeat bg-center bg-contain float-left mr-2 cursor-pointer"
            type="checkbox"
            
            id="flexCheckChecked"
            
          ></input>
        </div>
      </div> */}
    </div>
  );
};

export default BillingDetails;
