//@ts-nocheck

import React from "react";
// import ordersService from "../../services/orders.service";
import { useEffect, useState } from "react";
import { ahllServiceTypes } from "../../models/MedexOrder";
import skuservice from "../../services/sku.service";
// import moment from "moment";
// import EditTemplateModal from "./EditTemplateModal";
// import SelectTest
//  from "./selectTest";
import { ChevronDownIcon, CheckIcon } from "@heroicons/react/outline";
import { Combobox } from "@headlessui/react";
import { Console } from "console";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export const MapTemplates = () => {
  const [departmentInfo, setdepartmentInfo] = useState({});
  const [skuList, setSkuList] = useState<any>();
  const [query, setQuery] = useState("");
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [filterTestData, setFilterTestData] = useState<any>();
  // const [templateInfo, setTemplateInfo] = useState<any>()
  // const [showModal, setShowModal] = useState<any>(false)

  // let filterTestData: any;

  const serviceTypeHandler = async (e: any) => {
    // departmentName = e.target.value
    let deptInfo = {
      departmentId: "",
      departmentName: e.target.value,
    };
    if (e.target.value === "radiology") {
      deptInfo.departmentId = ahllServiceTypes.AHLL_RADIOLOGY_CONSULTATION;
    } else if (e.target.value === "cardiology") {
      deptInfo.departmentId = ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION;
    }

    setdepartmentInfo(deptInfo);

  

    await skuservice
      .getSkuListByDepartmentId(deptInfo?.departmentId)
      .then((res: any) => {
        console.log("sku list based on dept info", res);
        setSkuList(res?.data?.sku);
      });
      // filterTestName();
  };

  const filterTestName = (event: any) => {
    // setQuery(event.target.value)
    if(event.target.value){
      const res=  skuList?.filter((sku: any) => {
        return sku?.skuName.toLowerCase().includes(event.target.value.toLowerCase());
      });
      setFilterTestData(res)

      console.log(skuList, filterTestData, event.target.value,`filterTestName`)
    }
   
  }
  console.log("filtered tests", filterTestData)

  return (
    <div className="w-full h-screen">
      <div className="m-4 grid grid-cols-3 gap-4">
        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
          <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                Filter By Department Name
              </label>
          <select
            onChange={(e) => serviceTypeHandler(e)}
            className="max-w-lg h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
            // value={departmentName}
          >
            {" "}
            <option value="none">Select Department</option>
            <option value="radiology">Radiology</option>
            <option value="cardiology">Cardiology</option>
          </select>
        </div>
        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
          {/* <select
            // onChange={(e) => serviceTypeHandler(e)}
            className="max-w-lg h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
            // value={testName}
          >
            {" "}
            <option value="none">Select Test</option>
            
          </select> */}
          {/* <SelectTest
          skuList = {skuList}
          /> */}

          <Combobox
            as="div"
            value={skuList}
            onChange={setSkuList}
          >
            <Combobox.Label className="block text-sm font-medium leading-6 text-gray-900">
              Select Test
            </Combobox.Label>
            <div className="relative mt-2">
              <Combobox.Input
                className="w-full rounded-md border-0 bg-white py-1.5 pl-3 pr-10 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                onChange={(event: any) =>
                  filterTestName(event) 
                  // setQuery(event.target.value)
                }
                displayValue={(person) => person?.name}
              />
              <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
                <ChevronDownIcon
                  className="h-5 w-5 text-gray-400"
                  aria-hidden="true"
                />
              </Combobox.Button>

              {filterTestData?.length > 0 && (
                <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                  {filterTestData.map((items: any) => (
                    <Combobox.Option
                      key={items.skuId}
                      value={items}
                      className={({ active }) =>
                        classNames(
                          "relative cursor-default select-none py-2 pl-8 pr-4",
                          active ? "bg-indigo-600 text-white" : "text-gray-900"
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
                          >
                            {items?.skuName}
                          </span>

                          {selected && (
                            <span
                              className={classNames(
                                "absolute inset-y-0 left-0 flex items-center pl-1.5",
                                active ? "text-white" : "text-indigo-600"
                              )}
                            >
                              <CheckIcon
                                className="h-5 w-5"
                                aria-hidden="true"
                              />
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
        <div>
          <button
            // onClick={() => mapHandler()}
            className="w-full inline-flex justify-center rounded-md border border-transparent 
            shadow-sm px-4 py-2 bg-primary-500 text-base font-medium text-white hover:bg-primary-600 
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-400 sm:ml-3 sm:w-auto 
            sm:text-sm"
          >
            Map Templates
          </button>
        </div>
      </div>

      {/* <EditTemplateModal
      open = {showModal}
      setOpen = {setShowModal}
      templateInfo = {templateInfo}
      setTemplateInfo = {setTemplateInfo}
      /> */}
    </div>
  );
};
