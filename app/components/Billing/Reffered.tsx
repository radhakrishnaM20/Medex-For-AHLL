import React from "react";
import { useState } from "react";
import { useEffect } from "react";
import { optionHandler } from "./ReUsableFunctions";
import itemMaster from "../../services/content.service";
import { Combobox } from "@headlessui/react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";

import refferalsservice from "../../services/referrals.service";
import { stringify } from "querystring";

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}
function Reffered({ ApiData, setApiSchemaData, disabled }: any) {
  const [filteredData, setFilteredData] = useState([]);
  const [searchedValue, setSearchedValue] = useState("");
  const [data, setData] = useState([]);
  const [referralBy, setReferralBy] = useState({
    referralId: ApiData?.referralInfo?.referrerId
      ? ApiData?.referralInfo?.referrerId
      : 101,
    // ? ApiData?.referralInfo?.referrerId
    // : 101,
    referralBy: ApiData?.referralInfo?.referrerType
      ? ApiData?.referralInfo?.referrerType
      : "Self",
    // ? ApiData?.referralInfo?.referrerType
    // : "Self",
  });

  // let referralSchema = {
  //   referrerId:referralBy?
  //   referralBy.referralId
  //     :
  //     ApiData?.referralInfo?.referrerId
  //     ,
  //   referrerType: referralBy?
  //   referralBy?.referralBy
  //     :
  //     ApiData?.referralInfo?.referrerType
  //     ,
  //   referrerName: ApiData?.referralInfo?.referrerName,
  //   referrerNameId: ApiData?.referralInfo?.referrerNameId,
  // };
  async function callItemMasterAPI() {
    const getRefferalsData: any = await refferalsservice.listReferrals();
    setData(getRefferalsData?.data?.referral);
  }

  useEffect(() => {
    callItemMasterAPI();
  }, [ApiData?.referralInfo?.referrerId]);

  const getRefferdBy = (e: any) => {
    const optionsData = optionHandler(e);
    // referralSchema.referrerId = optionsData[1];
    // referralSchema.referrerType = optionsData[0];
    setReferralBy({ referralId: optionsData[1], referralBy: optionsData[0] });
    setSearchedValue("");
    if (ApiData?.referralInfo === undefined || ApiData?.referralInfo === null) {
    } else {
      ApiData.referralInfo.referrerId = optionsData[1];
      ApiData.referralInfo.referrerType = optionsData[0];
      setApiSchemaData(ApiData);
    }
  };

  const doctroSearchHandler = (e: any) => {
    setSearchedValue(e.target.value);
    if (e.target.value.length == 0) {
      setFilteredData([]);
      return;
    }
    const result: any = data.filter((res: any) =>
      res?.referralName.toLowerCase().includes(searchedValue?.toLowerCase())
    );
    setFilteredData(result);
  };

  const onEnterKey = (e:any) => {
    if(e.key === "Enter"){
    ApiData.referralInfo.referrerNameId = filteredData[0]?.referralId;
    ApiData.referralInfo.referrerName = filteredData[0]?.referralName;
    setSearchedValue(filteredData[0]?.referralName);
    }
  }

  const doctorResulthandler = (context: any) => {
    setSearchedValue(context?.referralName);
    ApiData.referralInfo.referrerNameId = context?.referralId;
    ApiData.referralInfo.referrerName = context?.referralName;
    setFilteredData([]);
  };

  return (
      <div className="grid grid-cols-4 py-6 px-4 border-b">
        <p className="col-span-1 text-lg">
          Referral Details:
        </p>
        <div className="col-span-3 sm:grid sm:grid-cols-8 sm:gap-4 sm:items-start">
          <label
              htmlFor="country"
              className="block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2 sm:col-span-1"
          >
            Referred By
          </label>
          <div className="sm:col-span-2 items-center">
            <div className="sm:col-span-1 sm:pr-5">
              <select
                  onChange={(e) => {
                    getRefferdBy(e);
                  }}
                  disabled={
                      ApiData?.status === MedexOrderStatus.PENDING ||
                      ApiData?.status === MedexOrderStatus.CLOSED ||
                      ApiData?.status === MedexOrderStatus.CANCELLED ||
                      disabled
                  }
                  id="payment"
                  name="payment"
                  defaultValue={
                    referralBy?.referralId
                        ? referralBy?.referralId
                        : ApiData?.referralInfo?.referrerId
                  }
                  value={
                    ApiData?.referralInfo?.referrerId
                        ? ApiData?.referralInfo?.referrerId
                        : referralBy?.referralId
                  }
                  autoComplete="payment-status"
                  className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              >
                <option value="">Select Referral</option>
                <option value={101}>Self</option>
                <option value={102}>Doctor</option>
              </select>
            </div>
          </div>
          {(ApiData?.referralInfo?.referrerType
              ? ApiData?.referralInfo?.referrerType
              : referralBy?.referralBy) === "Doctor" ? (
              <div className="sm:col-span-2">
                <Combobox
                    disabled={
                      ApiData?.status == MedexOrderStatus.OPEN ||
                      ApiData?.status == MedexOrderStatus.NEW
                          ? false
                          : true || disabled
                    }
                    as="div"
                    value={ApiData?.referralInfo?.referrerName}
                    onChange={() => setReferralBy}
                >
                  <div className="relative">
                    <Combobox.Input
                        className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                        onChange={(e: any) => doctroSearchHandler(e)}
                        onKeyDown={(e: any) => onEnterKey(e)}
                    />
                    <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
                      <SelectorIcon
                          className="h-5 w-5 text-gray-400"
                          aria-hidden="true"
                      />
                    </Combobox.Button>
                    {filteredData.length > 0 && (
                        <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                          {filteredData.map((context: any, idx: any) => (
                              <Combobox.Option
                                  key={idx}
                                  value={context?.itemDetails?.itemDetailsId}
                                  onClick={(e: any) => doctorResulthandler(context)}
                                  className={({ active }) =>
                                      classNames(
                                          "relative cursor-default select-none py-2 pl-3 pr-9",
                                          active
                                              ? "bg-indigo-600 text-white"
                                              : "text-gray-900"
                                      )
                                  }
                              >
                                {({ active, selected }) => (
                                    <>
                              <span
                                  className={classNames(
                                      "block truncate",
                                      selected && "font-semibold"
                                  )}
                                  onClick={(e) => doctorResulthandler(context)}
                              >
                                {context?.referralName}
                              </span>
                                      {selected && (
                                          <span
                                              className={classNames(
                                                  "absolute inset-y-0 right-0 flex items-center pr-4",
                                                  active ? "text-white" : "text-indigo-600"
                                              )}
                                          >
                                  {/* <CheckIcon className="h-5 w-5" aria-hidden="true" /> */}
                                </span>
                                      )}
                                    </>
                                )}
                              </Combobox.Option>
                          ))}
                        </Combobox.Options>
                    )}
                  </div>
                </Combobox>

                {/* <div className="relative">
              <input
                type="text"
                value={searchedValue}
                onChange={(e: any) => doctroSearchHandler(e)}
                className="bg-white relative w-full border border-gray-300 rounded-md shadow-sm pl-3 pr-10 py-2 text-left  focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                aria-haspopup="listbox"
                aria-expanded="true"
                aria-labelledby="listbox-label"
                placeholder="Name of the Doctor"
              />
              {filteredData.length > 0 && (
                <ul className="divide-y divide-gray-200 absolute bg-slate-50 z-0 px-4 py-4 w-52 overflow-y-scroll  h-40 ">
                  {filteredData.map((context: any, idx: any) => {
                    return (
                      <li
                        key={idx}
                        className="cursor-pointer px-4 py-4 sm:px-0"
                        value={context?.itemDetails?.itemDetailsId}
                        onClick={(e) => doctorResulthandler(context)}
                      >
                        {context?.itemDetails?.itemDetailsName}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div> */}
              </div>
          ) : null}
        </div>
      </div>
  );
}

export default Reffered;
