//@ts-nocheck

import React from "react";
import ordersService from "../../services/orders.service";
import { useEffect, useState } from "react";
import { ahllServiceTypes } from "../../models/MedexOrder";
import skuservice from "../../services/sku.service";
// import { ChevronDownIcon, CheckIcon } from "@heroicons/react/outline";
// import { Combobox } from "@headlessui/react";
import Loader from "../Billing/Loader";
import MedexCombobox from "../../utilities/combobox";
import AlertMesseages from "../Billing/AlertMesseages";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export const MapTemplates = () => {
  const [departmentInfo, setdepartmentInfo] = useState({});
  const [skuList, setSkuList] = useState([]);
  const [filterTestData, setFilterTestData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [templateBydeptId, setTemplateByDeptId] = useState([]);
  const [filterTemplateList, setFilterTemplateList] = useState<any>();
  const [alertMessage, setAlertMessage] = useState("");
  const [open, setOpen] = useState(false)
  const [selectedTemplates, setSelectedTemplates] = useState({
    templateAssignId: "",
    testId: "",
    testName: "",
    departmentInfo: {},
    templateInfo: [],
    changeLog: [],
  });

  let deptInfo = {
    departmentId: "",
    departmentName: "",
  };

  const serviceTypeHandler = async (e: any) => {
    deptInfo.departmentName = e.target.value;

    if (e.target.value === "radiology") {
      deptInfo.departmentId = ahllServiceTypes.AHLL_RADIOLOGY_CONSULTATION;
    } else if (e.target.value === "cardiology") {
      deptInfo.departmentId = ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION;
    }

    setdepartmentInfo(deptInfo);
    setLoading(true);

    await skuservice
      .getSkuListByDepartmentId(deptInfo?.departmentId)
      .then((res: any) => {
        // console.log("sku list based on dept info", res);
        setSkuList(res?.data?.sku);
      });

    await ordersService
      .getTemplateByDeptId(deptInfo?.departmentId)
      .then((res: any) => {
        // console.log("template List By dept Id", res)
        setTemplateByDeptId(res?.data?.templates);
      });

    setLoading(false);
  };

  // const filterTestName = (event: any) => {
  //   if (event.target.value) {
  //     // setQuery(event.target.value)
  //     const res = skuList?.filter((sku: any) => {
  //       return sku?.skuName
  //         ?.toLowerCase()
  //         .includes(event.target.value.toLowerCase());
  //     });
  //     setFilterTestData(res);

  //     console.log(
  //       skuList,
  //       filterTestData,
  //       event.target.value,
  //       `filterTestName`
  //     );
  //   }
  // };

  // const filterTemplateHandler = (event: any) => {
  //   if (event.target.value) {
  //     const res = templateBydeptId?.filter((template: any) => {
  //       return template?.templateName
  //         ?.toLowerCase()
  //         .includes(event.target.value.toLowerCase());
  //     });
  //     setFilterTemplateList(res);
  //     console.log(
  //       templateBydeptId,
  //       filterTemplateList,
  //       event.target.value,
  //       "filterTemplateName"
  //     );
  //   }
  // };

  const selectedTestHandler = (item: any) => {
    console.log("selected test", item);
    selectedTemplates.testId = item?.skuId;
    selectedTemplates.testName = item?.skuName;
    setSelectedTemplates(selectedTemplates);
  };

  const selectedTemplateHandler = (item: any) => {
    // for checking duplicates 

    // console.log(item,selectedTemplates,template, "selected template1111");
    // const template = selectedTemplates?.templateInfo?.find((res: any) => {
    // res?.templateId === item?.templateId
    // })
    // if(template){
    // console.log(item,selectedTemplates,template, "selected template");
    // setAlertMessage("Template is already exists...!")
    // setOpen(true);
    // return;
    // }
    // else{
      
    console.log(item,selectedTemplates,template, "selected template222");
    setLoading(true)
    selectedTemplates.departmentInfo = item?.departmentInfo;
    let templateInfoSchema = {
      templateId: item?.templateId,
      templateName: item?.templateName,
      isActive: item?.isActive,
    };
    selectedTemplates.templateInfo.push(templateInfoSchema);
    selectedTemplates.changeLog = item?.changeLog;
    setSelectedTemplates(selectedTemplates);
    setLoading(false)
    // }
  };

  const deleteTemplateHandler = (template: any) => {
    setLoading(true)
    console.log("delete check", selectedTemplates,template)
    const deletedTemplates = selectedTemplates?.templateInfo?.filter((temp:any) => 
    temp.templateId !== template?.templateId)
    selectedTemplates.templateInfo = deletedTemplates
    setSelectedTemplates(selectedTemplates)
    setLoading(false)
  }

  console.log("deleted temps", selectedTemplates)

  const mapTemplateHandler = async () => {
    console.log("assigning templates",selectedTemplates )

    // await ordersService.assignTemplatesToTest(selectedTemplates).then((res) => 
    // console.log(res, "assigning templates"))
  };

  return (
    <div className="w-full h-screen">
      <div className="m-4 grid grid-cols-5 gap-4">
        {/* select department */}
        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
          {/* <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
            Select Department Name
          </label> */}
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

        {/* Select Test */}
        <div className="sm:mt-0 sm:col-span-2 sm:pr-5">
          {loading ? <Loader open={loading} setOpen={setLoading}/> :
          <MedexCombobox 
          array={skuList}
          idKey="skuId"
          nameKey="skuName"
          onSelect={selectedTestHandler}
          clearOnSelection={false}        
          />
           }
        
        </div>
       
        {/* <div className="sm:mt-0 sm:col-span-2 sm:pr-5">
          <Combobox as="div" value={skuList} onChange={setSkuList}>
            <Combobox.Label className="block text-sm font-medium leading-6 text-gray-900">
              Select Test
            </Combobox.Label>
            <div className="relative mt-2">
              <Combobox.Input
                className="w-full rounded-md border-0 bg-white py-1.5 pl-3 pr-10 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                onChange={(event: any) => filterTestName(event)}
                displayValue={(sku) => sku?.skuName}
              />
              <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
                <ChevronDownIcon
                  className="h-5 w-5 text-gray-400"
                  aria-hidden="true"
                />
              </Combobox.Button>

              {loading ? <Loader open={loading} setOpen={setLoading} /> : null}

              {filterTestData?.length > 0 && (
                <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                  {filterTestData.map((items: any) => (
                    <Combobox.Option
                      key={items.skuId}
                      value={items}
                      onClick={(event: any) => selectedTestHandler(items)}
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
        </div> */}

        {/* Select Template */}
        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
        <MedexCombobox 
        array={templateBydeptId}
        idKey="templateId"
        nameKey="templateName"
        onSelect={selectedTemplateHandler}
        clearOnSelection={true}  
        />
        </div>
        

        {/* <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
          <Combobox
            as="div"
            value={templateBydeptId}
            onChange={setTemplateByDeptId}
          >
            <Combobox.Label className="block text-sm font-medium leading-6 text-gray-900">
              Select Template/Templates
            </Combobox.Label>
            <div className="relative mt-2">
              <Combobox.Input
                className="w-full rounded-md border-0 bg-white py-1.5 pl-3 pr-10 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                onChange={
                  (event: any) => filterTemplateHandler(event)
                  // setQuery(event.target.value)
                }
                displayValue={(template) => template?.templateName}
              />
              <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
                <ChevronDownIcon
                  className="h-5 w-5 text-gray-400"
                  aria-hidden="true"
                />
              </Combobox.Button>

              {filterTemplateList?.length > 0 && (
                <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                  {filterTemplateList?.map((items: any) => (
                    <Combobox.Option
                      key={items.templateId}
                      value={items}
                      onClick={(event: any) => selectedTemplateHandler(items)}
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
                            {items?.templateName}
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
        </div> */}

        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
          <button
            onClick={mapTemplateHandler()}
            className="w-full inline-flex justify-center rounded-md border border-transparent 
            shadow-sm px-4 py-2 bg-primary-500 text-base font-medium text-white hover:bg-primary-600 
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-400 sm:ml-3 sm:w-auto 
            sm:text-sm"
          >
            Map Templates
          </button>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
        <table className="w-full p-2 m-1 divide-gray-200">
          <thead className="w-full bg-gray-100">
            <tr className="">
              <th
                scope="col"
                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
              >
                S.No
              </th>

              <th
                scope="col"
                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
              >
                Template Name
              </th>
              <th
                colSpan={3}
                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
              >
                Delete
              </th>
            </tr>
          </thead>
          <tbody className="bg-onPrimary divide-y divide-gray-200">
            {selectedTemplates?.templateInfo?.length > 0 ? (
              selectedTemplates?.templateInfo?.map((temp: any, idx: any) => (
                <tr key={idx}>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {idx + 1}
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {temp?.templateName}
                    {console.log("tempxxxx", temp)}
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
                    <div className="flex">
                      <div
                        className="space-x-3 space-y-3"
                        onClick={(temp: any) => deleteTemplateHandler(temp)}
                      >
                        <div
                          className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                          data-tip="Edit Template"
                        >
                          <a
                            href="#"
                            className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                            title="Delete"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke-width="1.5"
                              stroke="currentColor"
                              class="w-6 h-6"
                            >
                              <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                              />
                            </svg>
                          </a>
                        </div>
                      </div>
                      <div></div>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <div className="ml-5 pt-2">
                <p>No data</p>
              </div>
            )}
          </tbody>
        </table>
      </div>

      <div>
        <AlertMesseages 
        message={alertMessage} 
        open={open} 
        setOpen={setOpen}/>
      </div>
    </div>
  );
};
