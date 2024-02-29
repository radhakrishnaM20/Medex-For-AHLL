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
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(async () => {
    if (userPreferences) {
      getAhllAppScopes();
    }
    if (ApiData?.referralInfo?.referralTypeId) {
      const getRefferalsData: any = await referralService.listReferrals();
      setData(getRefferalsData?.data?.referrals.filter((types: any) => types?.referralType === ApiData?.referralInfo?.referralTypeId));
    }
  }, [userPreferences, ApiData?.referralInfo?.referralTypeId]);
  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.REFERENCE_TYPES)
      setOneHubUserPreferences(preferneces?.preferenceInfo.referenceTypes)
    }
  };


  const getRefferdBy = async (e: any) => {
    ApiData.referralInfo.referralName = ""

    setSearchedValue("");
    if (e.target.value === "Self") {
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
  };

  const doctroSearchHandler = (e: any) => {
    setSearchedValue(e.target.value);
    if (e.target.value.length < 3) {
      setFilteredData([]);
      return;
    }
    const result: any = data?.filter((res: any) =>
      res?.referralName.toLowerCase().includes(searchedValue?.toLowerCase())
    );
    setFilteredData(result);
  };

  const doctorResulthandler = (context: any) => {
    setSearchedValue(context?.referralName);
    ApiData.referralInfo.referralId = context?.referralId;
    ApiData.referralInfo.referralName = context?.referralName;
    ApiData.referralInfo.clientId = context?.clientId;
    ApiData.referralInfo.contactInfo.email = context?.contactInfo?.email;
    ApiData.referralInfo.contactInfo.phoneNumber = Number(context?.contactInfo?.phoneNumber);
    ApiData.referralInfo.contactInfo.address = context?.contactInfo?.address;
    setFilteredData([]);
  };

  const othersResulthandler = (context: any) => {
    setSearchedValue(context?.referralName);
    ApiData.referralInfo.referralId = context?.referralId;
    ApiData.referralInfo.referralName = context?.referralName;
    // ApiData.referralInfo.clientId = context?.clientId;
    // ApiData.referralInfo.contactInfo.email = context?.contactInfo?.email;
    // ApiData.referralInfo.contactInfo.phoneNumber = Number(context?.contactInfo?.phoneNumber);
    // ApiData.referralInfo.contactInfo.address = context?.contactInfo?.address;
    setFilteredData([]);
  };


  const handleInputChange = (e) => {
    setOtherReferral(e.target.value);
    ApiData.referralInfo.referralName = e.target.value;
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
              <option value={"Others"}>Others</option>
              {oneHubUserPreferences?.map((types: any, idx: any) => (
                <option value={types} key={idx}>{types}</option>
              ))}
            </select>
          </div>
        </div>
        {(ApiData?.referralInfo?.referralTypeId?.length > 0 && ApiData?.referralInfo?.referralTypeId !== "Self" && ApiData?.referralInfo?.referralTypeId !== "Others") ? (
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
          </div>
        ) : null}
        { ApiData?.referralInfo?.referralTypeId === "Others" ?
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
            onChange={(context: any) => othersResulthandler(context)}
          >
            <div className="relative">
              <Combobox.Input
                className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                onChange={(e: any) => handleInputChange(e)}
                autoComplete="off"
              />
              <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none" onClick={(e: any) => { setFilteredData(data) }}>
              </Combobox.Button>
              {filteredData && (
                <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                  {filteredData.map((context: any, idx: any) => (
                    <Combobox.Option
                      key={idx}
                      value={context}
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

        </div> : null}
        
      </div>
    </div>
  );
}

export default Reffered;

