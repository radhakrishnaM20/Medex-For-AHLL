//@ts-nocheck
import React from "react";
import { useState } from "react";
import { useEffect } from "react";
import { optionHandler } from "./ReUsableFunctions";
import { Combobox } from "@headlessui/react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import referralService from "../../services/referrals.service";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}
function PrescribedDoctor({ ApiData, setApiSchemaData, disabled }: any) {
  const [filteredData, setFilteredData] = useState([]);
  const [searchedValue, setSearchedValue] = useState("");
  const [data, setData] = useState([]);
  const [awarenessOptionsData, setAwarenessOptionsData] = useState([]);
  const [awarenessDataValue, setAwarenessDataValue] = useState({
    awarenessSourceId:"",
    awarenessSourceName:""
  });
  const [sourceOfAwarenessList, setSourceOfAwarenessList] = useState();

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo)

  async function getDoctors() {
    const getDoctorlist: any = await iamService.getDoctorsList(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    console.log(getDoctorlist?.data?.resources,`getDoctorlist`)
     setData(getDoctorlist?.data?.resources);
     setFilteredData(getDoctorlist?.data?.resources)
  }

  const sourceOfAwarenessFun = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.SOURCE_OF_AWARENESS
    );
    setSourceOfAwarenessList(getScopes?.preferenceInfo?.awarenessList);
  };

  useEffect(() => {
    getDoctors();
    sourceOfAwarenessFun()

  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

 

  const doctroSearchHandler = (e: any) => {
    setSearchedValue(e.target.value);
    if (e.target.value.length == 0) {
      setFilteredData([]);
      return;
    }
    const result: any = data?.filter((res: any) =>
      res?.firstName.toLowerCase().includes(e.target.value?.toLowerCase())
    );
    console.log(result, `result123123`)
    setFilteredData(result);
  };

  const doctorResulthandler = (context: any) => {
    let prescribedInfo ={
        doctorId: context?.resourceId ?context?.resourceId : "",
        doctorName : context?.firstName ? context?.firstName + " " +context?.lastName : ""
    }
    console.log(context,`context232`)
    setSearchedValue(context?.firstName);
    ApiData.prescribedInfo= prescribedInfo ;
   
    setFilteredData([]);
  };

  const sourceOfAwareness = (e: any) => {
    const optionsData = optionHandler(e);
    console.log(optionsData, "source of awareness");

    let tempAwarenessDetails={
      awarenessSourceId:optionsData[1],
      awarenessSourceName:optionsData[0]
    }
    console.log(optionsData[1], "optionsData")
    awarenessDataValue.awarenessSourceId = optionsData[1];
    awarenessDataValue.awarenessSourceName = optionsData[0];

    let tempApiData = {...ApiData};
    console.log(awarenessDataValue, "awarenessDataValue")

    tempApiData.sourceOfAwareness=tempAwarenessDetails;
    setApiSchemaData(tempApiData);
    console.log(tempApiData, "sourceofThisAwareness")

    setAwarenessDataValue(awarenessDataValue);
  };  
        console.log(ApiData, "thisdata")
  console.log(awarenessDataValue, "awarenessSource")
  console.log(awarenessOptionsData, "awarenessOptionsData")
  console.log(ApiData,`context232`)
  return (
    <>
    <div className="grid grid-cols-4 py-4 px-4 border-b text-center w-3/6">
      <p className="col-span-1 text-md pt-1">
        Prescribed / Advised Doctor:
      </p>
      <div className="col-span-3 sm:grid sm:grid-cols-4 sm:gap-4 sm:items-start font-bold">
          <div className="sm:col-span-2">
            <Combobox
               disabled={
                ApiData?.status === MedexOrderStatus.PENDING ||
                ApiData?.status === MedexOrderStatus.CUSTOM_APPROVAL_IN_PROGRESS ||
                (ApiData?.orderType === MedexOrderType.CUSTOM && ApiData?.status === MedexOrderStatus.OPEN) ||
                ApiData?.status === MedexOrderStatus.CLOSED ||
                ApiData?.status === MedexOrderStatus.CANCELLED ||ApiData?.status === MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER ||
                disabled
              }
              as="div"
              value={ApiData?.prescribedInfo?.doctorName}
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
                    {filteredData?.map((context: any, idx: any) => (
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
                            <li  key={idx}>
                              <span
                                className={classNames(
                                  "block truncate",
                                  selected && "font-semibold"
                                )}
                              // onClick={(e) => doctorResulthandler(context)}
                              //
                              >
                                {context?.firstName}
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
       
      </div>
    </div>
    <div className="grid grid-cols-4 py-4 px-4 border-b text-center w-3/6">
      <p className="col-span-1 text-md pt-1">
      Sources of Awareness :
      </p>
      <div className="col-span-3 sm:grid sm:grid-cols-4 sm:gap-4 sm:items-start">
        {console.log(awarenessOptionsData,'awarenessOptionsData')}
          <div className="sm:col-span-2">
            <select
            onChange={(e) => sourceOfAwareness(e)}
            disabled={
              ApiData?.status === MedexOrderStatus.PENDING ||
              ApiData?.status === MedexOrderStatus.CUSTOM_APPROVAL_IN_PROGRESS ||
              (ApiData?.orderType === MedexOrderType.CUSTOM && ApiData?.status === MedexOrderStatus.OPEN) ||
              ApiData?.status === MedexOrderStatus.CLOSED ||
              ApiData?.status === MedexOrderStatus.CANCELLED ||ApiData?.status === MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER ||
              disabled
            }
            className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
            >
              <option hidden>{( awarenessDataValue?.awarenessSourceName || ApiData?.sourceOfAwareness?.awarenessSourceName)||'Select'}</option>
              {sourceOfAwarenessList?.map(awarenessOptionsData => (
                <option className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">{awarenessOptionsData}</option>
              ))}
            </select>
          </div>
      </div>
    </div>
    </>
  );
}

export default PrescribedDoctor;



