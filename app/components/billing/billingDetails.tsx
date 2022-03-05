import type { NextPage } from "next";
import React, { useState } from "react";
// import styles from "../../styles/Home.module.css";
// import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
interface Props {
  disablePost?: boolean;
}
const BillingDetails = ({ disablePost, billingData }: any) => {
  const openDate = new Date();
  const finaliseDate = new Date();

  const [startDate, setStartDate] = useState(openDate);
  const [finalDate, setFinalDate] = useState(finaliseDate);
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
          <form>
            <div className="flex inline">
              <div className=" inline-block">
                <div className="sm:grid sm:grid-cols-1  sm:items-start  sm:pt-4">
                  <p className="block text-sm font-small text-gray-700 sm:mt-px sm:pt-2">
                    Bill No(Type): <b>CKON-OCR-93421(Bill Now)</b>
                  </p>
                </div>
                <div className="sm:grid sm:grid-cols-3  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
                  >
                    Bill Status
                  </label>
                  <div className="sm:mt-0 sm:col-span-2">
                    <select
                      disabled={disablePost}
                      id="country"
                      name="country"
                      autoComplete="country-name"
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500  shadow-sm sm:max-w-sm sm:text-sm border-gray-300 rounded-md"
                    >
                      <option>open</option>
                      <option>Closed</option>
                    </select>
                  </div>
                </div>
                <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-right text-sm font-small text-gray-700 sm:mt-px "
                  >
                    pri. claim status:
                  </label>
                  <div className="sm:mt-0 sm:col-span-2 sm:pr-5">
                    <select
                      disabled={disablePost}
                      id="country"
                      name="country"
                      autoComplete="country-name"
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    >
                      <option>open</option>
                      <option>Closed</option>
                    </select>
                  </div>
                </div>
                <div className="sm:grid sm:grid-cols-3 sm:gap-4 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
                  >
                    Label
                  </label>
                  <div className=" sm:mt-0 sm:col-span-2 sm:pr-5">
                    <select
                      disabled={disablePost}
                      id="country"
                      name="country"
                      autoComplete="country-name"
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    >
                      <option>open</option>
                      <option>Closed</option>
                    </select>
                  </div>
                </div>
                <div className="sm:grid sm:grid-cols-3 sm:gap-4 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-right text-sm font-small text-gray-700 sm:pt-2"
                  >
                    Cancel Reason
                  </label>
                  <div className="sm:mt-1 sm:col-span-2 sm:pr-5">
                    <input
                      disabled={disablePost}
                      type="text"
                      id="country"
                      name=""
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    ></input>
                  </div>
                </div>
                <div className="sm:grid sm:grid-cols-3 sm:gap-4 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
                  >
                    Patient writeoff Remarks
                  </label>
                  <div className=" sm:mt-0 sm:col-span-2 sm:pr-5">
                    <input
                      disabled={disablePost}
                      type="text"
                      id="country"
                      name=""
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    ></input>
                  </div>
                </div>
              </div>

              <div className="inline">
                <br></br>
                <div>
                  <div className="flex -space-x-px items-center">
                    <label
                      htmlFor="country"
                      className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
                    >
                      open Date(by):
                    </label>
                    <div className=" sm:mt-0 sm:col-span-1 mr-2 sm:pr-2">
                      <input
                        disabled={disablePost}
                        type="date"
                        className=" block p-1 m-1 focus:ring-indigo-500 w-30 focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                      />
                    </div>

                    <div className=" sm:mt-0 sm:col-span-1 sm:pr-2">
                      <input
                        disabled={disablePost}
                        type="text"
                        name="card-cvc"
                        id="card-cvc"
                        className="max-w-sm p-1 block focus:ring-indigo-500 focus:border-indigo-500 w-10 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                      ></input>
                    </div>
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
                      disabled={disablePost}
                      id="payment"
                      name="payment"
                      autoComplete="payment-status"
                      className="max-w-sm focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    >
                      <option>unpaid</option>
                      <option>paid</option>
                    </select>
                  </div>
                </div>
                <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
                  >
                    pre. approval amount :
                  </label>
                  <div className=" sm:mt-0 sm:col-span-1 sm:pr-5">
                    <input
                      disabled={disablePost}
                      type="text"
                      id="country"
                      name=""
                      className="max-w-lg block bg-stone-200 focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    ></input>
                  </div>
                </div>
                <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
                  >
                    Remarks :
                  </label>
                  <div className=" sm:mt-0 sm:col-span-1 sm:pr-5">
                    <input
                      disabled={disablePost}
                      type="text"
                      id="country"
                      name=""
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    ></input>
                  </div>
                </div>
                <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-sm text-right font-small text-gray-700 sm:mt-px sm:pt-2"
                  >
                    Reopen Reason :
                  </label>
                  <div className=" sm:mt-0 sm:col-span-1 sm:pr-5">
                    <input
                      disabled={disablePost}
                      type="text"
                      id="country"
                      name=""
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    ></input>
                  </div>
                </div>
                <div className="sm:grid sm:grid-cols-3 sm:gap-0 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-sm text-right font-small text-gray-700 sm:mt-px sm:pt-2"
                  >
                    sponsor writeoff Remarks :
                  </label>
                  <div className=" sm:mt-0 sm:col-span-1 sm:pr-5">
                    <input
                      disabled={disablePost}
                      type="text"
                      id="country"
                      name=""
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    ></input>
                  </div>
                </div>
              </div>
              <div className=" inline">
                <div className="sm:grid sm:grid-cols-1 sm:gap-3 sm:items-start  sm:pt-5">
                  <label className="block text-sm font-small text-gray-700 sm:mt-px sm:pt-2">
                    Billing bed type:<b>General</b>
                  </label>
                </div>
                <br></br>
                <br></br>
                <br></br>

                <div>
                  <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start mb-5 sm:pt-5">
                    <label
                      htmlFor="country"
                      className="block text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
                    >
                      pri. sponsor amount(without tax):
                    </label>
                    <div className=" sm:mt-0 sm:col-span-1 sm:pr-5">
                      <input
                        // readOnly
                        disabled={disablePost}
                        type="text"
                        id="country"
                        // value={"0.00"}
                        placeholder="0.00"
                        className="max-w-lg block bg-stone-200 focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                      ></input>
                    </div>
                  </div>
                  <div className="flex -space-x-px items-center">
                    <label
                      htmlFor="country"
                      className="block text-sm font-small text-right text-gray-700 mr-2 sm:mt-px sm:pt-2"
                    >
                      Finalized Dates:
                    </label>
                    <div className=" sm:mt-0 sm:col-span-1  sm:pr-5">
                      {/* <DatePicker
                    className="focus:ring-indigo-500 bg-stone-200 p-1 m-1 w-20 focus:border-indigo-500 shadow-sm border-gray-300 rounded-md"
                   
                    /> */}
                      <input
                        disabled={disablePost}
                        type="date"
                        className=" block p-1 m-1 focus:ring-indigo-500 w-40 focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                      />
                    </div>
                    <div className=" sm:mt-0 sm:col-span-1 sm:pr-5">
                      <input
                        disabled={disablePost}
                        type="text"
                        name="card-cvc"
                        id="card-cvc"
                        className="max-w-lg block bg-stone-200 p-1 m-1 focus:ring-indigo-500 w-10 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                      />
                    </div>
                  </div>
                </div>

                <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
                  >
                    Discounts Auth
                  </label>
                </div>
                <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-sm font-small text-gray-700 sm:mt-px sm:pt-1"
                  >
                    Discount plan
                  </label>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
      <div className="flex mt-5">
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
      </div>
    </div>
  );
};

export default BillingDetails;
