//@ts-nocheck
import React from "react";
import { useState } from "react";
import { useEffect } from "react";
import { optionHandler } from "./ReUsableFunctions";
import { Combobox } from "@headlessui/react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import referralService from "../../services/referrals.service";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}
function Reffered({ ApiData, setApiSchemaData, disabled }: any) {
  const [filteredData, setFilteredData] = useState([]);
  const [searchedValue, setSearchedValue] = useState("");
  const [data, setData] = useState([]);
  const [referralBy, setReferralBy] = useState();


  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(async () => {
    if (userPreferences) {
      getAhllAppScopes();
    }
    if (ApiData?.referralInfo.referralTypeId) {
      const getRefferalsData: any = await referralService.listReferrals();
      setData(getRefferalsData?.data?.referrals.filter((types: any) => types?.referralType === ApiData?.referralInfo.referralTypeId));
    }
  }, [userPreferences, ApiData?.referralInfo?.referralTypeId]);
  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.REFERENCE_TYPES)
      setOneHubUserPreferences(preferneces?.preferenceInfo.referenceTypes)
    }
  };
  console.log(oneHubUserPreferences, `userPreferencesuserPreferences1`)


  const getRefferdBy = async (e: any) => {
    ApiData.referralInfo.referralName = ""

    console.log(e.target.value, 'getRefferalsData1111');
    setSearchedValue("");
    if(e.target.value === "Self"){
      ApiData.referralInfo.referralName = "Self"
    }
    const updatedReferralInfo = {
      ...ApiData.referralInfo,
      referralTypeId: e.target.value,
      referralType: "",
    };

    const updatedApiData = {
      ...ApiData,
      referralInfo: updatedReferralInfo
    };

    setApiSchemaData(updatedApiData);
    const getRefferalsData: any = await referralService.listReferrals();
    setData(getRefferalsData?.data?.referrals.filter((types: any) => types?.referralType === e.target.value));
    console.log(getRefferalsData?.data?.referrals, getRefferalsData?.data?.referrals.filter((types: any) => types?.referralType === e.target.value), 'getRefferalsDataApiData');
  };
  console.log(ApiData, `apidata1212`)
  
  const doctroSearchHandler = (e: any) => {
    setSearchedValue(e.target.value);
    if (e.target.value.length < 3) {
      setFilteredData([]);
      return;
    }
    const result: any = data?.filter((res: any) =>
      res?.referralName.toLowerCase().includes(searchedValue?.toLowerCase())
    );
    console.log(data, `result123123`)
    setFilteredData(result);
  };

  const doctorResulthandler = (context: any) => {
    console.log(context, `context`)
    setSearchedValue(context?.referralName);
    ApiData.referralInfo.referralId = context?.referralId;
    ApiData.referralInfo.referralName = context?.referralName;
    ApiData.referralInfo.clientId = context?.clientId;
    ApiData.referralInfo.contactInfo.email = context?.contactInfo?.email;
    ApiData.referralInfo.contactInfo.phoneNumber = Number(context?.contactInfo?.phoneNumber);
    ApiData.referralInfo.contactInfo.address = context?.contactInfo?.address;
    setFilteredData([]);
  };

  return (
    <div className="grid grid-cols-4 py-4 px-4 border-b">
      <p className="col-span-1 text-lg pt-3">
        Referral Details:
      </p>
      <div className="col-span-3 sm:grid sm:grid-cols-8 sm:gap-4 sm:items-start">
        <label
          htmlFor="country"
          className="block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2 sm:col-span-1"
        >
          Referred By
        </label>
        {console.log(" ApiData?.referralInfo?.", ApiData)}
        <div className="sm:col-span-2 items-center">
          <div className="sm:col-span-1 sm:pr-5">
            <select
              onChange={(e) => {
                getRefferdBy(e);
              }}
              value={ApiData?.referralInfo?.referralTypeId}
              disabled={
                (ApiData?.status === MedexOrderStatus.OPEN &&
                  ApiData?.orderType !== MedexOrderType.CUSTOM) ||
                  ApiData?.status === MedexOrderStatus.NEW || ApiData?.status === MedexOrderStatus.PENDING
                  ? false
                  : true || disabled
              }
              id="payment"
              name="payment"
              autoComplete="payment-status"
              className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
            >
              <option value="">Select Referral</option>
              <option value={"Self"}>Self</option>
              {oneHubUserPreferences?.map((types: any) => (
                <option value={types}>{types}</option>
              ))}
            </select>
          </div>
        </div>
        {console.log((ApiData?.referralInfo?.referralTypeId?.length>0 && ApiData?.referralInfo?.referralTypeId !== "Self"), 'referralBy referralBy')}
        {(ApiData?.referralInfo?.referralTypeId?.length>0 && ApiData?.referralInfo?.referralTypeId !== "Self") ? (
          <div className="sm:col-span-2">
            <Combobox
              disabled={
                (ApiData?.status === MedexOrderStatus.OPEN &&
                  ApiData?.orderType !== MedexOrderType.CUSTOM) ||
                  ApiData?.status === MedexOrderStatus.NEW || ApiData?.status === MedexOrderStatus.PENDING

                  ? false
                  : true || disabled
              }
              as="div"
              value={ApiData?.referralInfo?.referralName}
              onChange={(context: any) => doctorResulthandler(context)}
            >
              <div className="relative">
                <Combobox.Input
                  className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                  onChange={(e: any) => doctroSearchHandler(e)}
                  autoComplete="off"
                />
                <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none" onClick={(e: any) => { setFilteredData(data) }}>
                  <SelectorIcon
                    className="h-5 w-5 text-gray-400"
                    aria-hidden="true"
                  />
                </Combobox.Button>
                {filteredData && (
                  <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                    {filteredData.map((context: any, idx: any) => (
                      <Combobox.Option
                        key={idx}
                        value={context}
                        // onClick={(e: any) => doctorResulthandler(context)}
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
                            <li>
                              <span
                                className={classNames(
                                  "block truncate",
                                  selected && "font-semibold"
                                )}
                              // onClick={(e) => doctorResulthandler(context)}
                              //
                              >
                                {context?.referralName}
                              </span>
                            </li>
                            {selected && (
                              <span
                                className={classNames(
                                  "absolute inset-y-0 right-0 flex items-center pr-4",
                                  active ? "text-white" : "text-indigo-600"
                                )}
                              // onClick={(e) => doctorResulthandler(context)}
                              >
                                <CheckIcon className="h-5 w-5" aria-hidden="true" />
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


{/* 
  prevous code for referred fot deposit
   <div className="grid grid-cols-4 py-6 px-4 border-b">
      <p className="col-span-1 text-lg">
        Referral Details:
      </p>
      <div className="col-span-3 sm:grid sm:grid-cols-8 sm:gap-4 sm:items-start">
        <label
          htmlFor="country"
          className="block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2 sm:col-span-1"
        

*/}
