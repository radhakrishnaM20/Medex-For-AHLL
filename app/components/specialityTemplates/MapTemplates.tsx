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
import { template } from "handlebars";
import { useAppSelector } from "../../redux/hooks";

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
  const [testId, setTestId] = useState({ testId: null, testName: null });
  const [selectedTemplates, setSelectedTemplates] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [open, setOpen] = useState(false);
  const [assignedTempsTotest, setAssignedTempsTotest] = useState([]);
  const [clearOnSelection, setClearOnSelection] = useState(false);

  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);

  // loggedInUser?.decodedTokenInfo?.facility?.facilityId
  const facilityInfo = {
    facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
  };

  console.log(loggedInUser, facilityInfo, "loggedInUserloggedInUser");

  let deptInfo = {
    departmentId: "",
    departmentName: "",
  };

  const serviceTypeHandler = async (e: any) => {
    setLoading(true);

    setSkuList((skuList) => []);
    setTemplateByDeptId((templateBydeptId) => []);
    deptInfo.departmentName = e.target.value;
    if (e.target.value === "radiology") {
      deptInfo.departmentId = ahllServiceTypes.AHLL_RADIOLOGY_CONSULTATION;
    } else if (e.target.value === "cardiology") {
      deptInfo.departmentId = ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION;
    }

    setdepartmentInfo(deptInfo);

    await skuservice
      .getSkuListByDepartmentId(deptInfo?.departmentId)
      .then((res: any) => {
        setSkuList((searches) => searches.concat(res?.data?.sku));
      });
    await ordersService
      .getTemplateByDeptId(
        deptInfo?.departmentId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      )
      .then((res: any) => {
        setTemplateByDeptId((templateBydeptId) =>
          templateBydeptId.concat(res?.data?.templates)
        );
      });
    setLoading(false);
  };
  console.log(skuList, templateBydeptId, "objSkuList");

  const selectedTestHandler = async (tests: any) => {
    setTestId({ ...testId, testId: tests?.skuId, testName: tests?.skuName });

    const assignedTemplates = await ordersService.getTemplatesByTest(
      tests?.skuId
    );

    console.log(
      assignedTemplates?.data?.templateAssign,
      "assignedTemplates?.data?.templateAssign"
    );

    if (assignedTemplates?.data?.templateAssign?.length > 0) {
      if (selectedTemplates.length > 0) {
        const objFilteredData = assignedTemplates?.data?.templateAssign?.filter(
          (existTemplates) =>
            !selectedTemplates?.some(
              (newTemplates) => newTemplates?.testId === existTemplates?.testId
            )
        );
        if (objFilteredData?.length > 0) {
          setSelectedTemplates((selectedTemplates) =>
            selectedTemplates.concat(objFilteredData)
          );
          console.log(
            selectedTemplates?.length,
            objFilteredData,
            "objFilteredData length"
          );
        }
        // selectedTemplates?.map((temp: any) => {
        //   assignedTemplates?.data?.templateAssign?.map((template: any) => {
        //     const itemExits = temp?.testId === template?.testId
        //     console.log("itemExitsitemExits", itemExits)
        //   })
        // })
      } else {
        assignedTemplates?.data?.templateAssign?.map(
          (template: any, idx: any) => {
            setSelectedTemplates((selectedTemplates) =>
              selectedTemplates.concat(template)
            );
            console.log(
              selectedTemplates?.length,
              template,
              "selectedTemplates length"
            );
          }
        );
        // setSelectedTemplates(selectedTemplates => selectedTemplates)
        // setSelectedTemplates([...selectedTemplates]);
      }
    }
  };
  console.log(selectedTemplates, "....selectedTemplates");

  const selectedTemplateHandler = async (item: any) => {
    setLoading(true);
    let AssignToTestschema = {
      testId: testId?.testId,
      testName: testId?.testName,
      departmentInfo: {},
      templateInfo: [],
      facilityInfo: facilityInfo,
    };

    let templateSchema = {
      templateId: item?.templateId,
      templateName: item?.templateName,
      isActive: true,
    };

    // const updatedFormData = [...selectedTemplates]; //{...selectedTemplates};

    if (selectedTemplates?.length === 0) {
      AssignToTestschema.departmentInfo = item?.departmentInfo;
      AssignToTestschema.templateInfo.push(templateSchema);
      // updatedFormData.push(AssignToTestschema);
      setSelectedTemplates((selectedTemplates) =>
        selectedTemplates.concat(AssignToTestschema)
      );
      console.log(AssignToTestschema, "selectedTemplates1");
    } else {
      let objexistData = selectedTemplates?.filter(
        (items: any) => items?.testId === testId?.testId
      );
      console.log(objexistData, "check obj data if exists");
      if (objexistData?.length > 0) {
        selectedTemplates?.map((existItem: any, idx: any) => {
          if (existItem?.testId === testId?.testId) {
            let itemExists = existItem?.templateInfo?.filter(
              (temp: any) => temp?.templateId === item?.templateId
            );
            console.log(itemExists, `itemExistsitemExists`);
            if (itemExists.length > 0) {
              setAlertMessage("Item already exists...");
              setShowAlert(true);
            } else {
              selectedTemplates?.[idx]?.templateInfo.push(templateSchema);
              // setSelectedTemplates((selectedTemplates) => selectedTemplates);
              setAlertMessage("Item added");
              setShowAlert(true);
            }
          }
        });
        setSelectedTemplates([...selectedTemplates]);
        console.log(selectedTemplates, "selectedTemplates2");
      } else {
        AssignToTestschema.departmentInfo = item?.departmentInfo;
        AssignToTestschema.templateInfo.push(templateSchema);
        setSelectedTemplates((selectedTemplates) =>
          selectedTemplates.concat(AssignToTestschema)
        );
        console.log(selectedTemplates, "selectedTemplates3");
      }
    }
    templateSchema = {
      templateId: null,
      templateName: null,
      isActive: null,
    };
    setLoading(false);
  };
  console.log("checkkk added templates", selectedTemplates);

  const deleteTemplateHandler = (
    template: any,
    removeIndex,
    testId,
    testIndex
  ) => {
    setLoading(true);

    selectedTemplates?.[testIndex]?.templateInfo?.splice(removeIndex, 1);
    // selectedTemplates?.map((temp: any,idx:any) => {
    //   updatedTempInfo = temp?.templateInfo?.filter(
    //     (temp: any) => temp.templateId !== template?.templateId
    //   );
    // });

    setSelectedTemplates([...selectedTemplates]);
    console.log("delete check", selectedTemplates, template);
    setLoading(false);
  };

  // const deleteTestHandler = (test: any) => {

  // }

  console.log("deleted temps", selectedTemplates, loading);

  const mapTemplateHandler = async () => {
    console.log("selectedTemplatesselectedTemplates", selectedTemplates)
    if (selectedTemplates?.length > 0) {
      setLoading(true);
      console.log("assigning templates", selectedTemplates);

      let showAlert = selectedTemplates?.filter(
        (template: any) => {template?.templateInfo.length === 0
        console.log("showAlertshowAlert", template?.templateInfo.length )
        return true;
      }
      );

      console.log("showAlertshowAlertshowAlertsh444",showAlert?.length )

      if (!showAlert?.length) {
        setAlertMessage("Add templates for all the tests");
              setShowAlert(true);
              } else {
        ordersService
          .assignTemplatesToTest({ templateToTest: selectedTemplates })
          .then((res) => {
            console.log("assigning templates111", res);
            return;
          });
        setClearOnSelection(true);
        setSelectedTemplates([]);
        setAlertMessage("Updated...");
        setShowAlert(true);
      }
    } else {
      setAlertMessage("Please Select Atleast One Test and Template");
      setShowAlert(true);
    }

    setLoading(false);
  };

  return (
    <div className="w-full h-screen">
      <h1 className="text-l font-bold pt-2 px-5">Map Templates to Tests</h1>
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
        <div className="sm:mt-0 sm:col-span-2 sm:pr-5">
          {loading ? (
            <Loader open={loading} setOpen={setLoading} />
          ) : (
            <MedexCombobox
              array={skuList}
              idKey="skuId"
              nameKey="skuName"
              onSelect={(items: any) => selectedTestHandler(items)}
              clearOnSelection={clearOnSelection}
            />
          )}
        </div>
        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
          <MedexCombobox
            array={templateBydeptId}
            idKey="templateId"
            nameKey="templateName"
            onSelect={(item: any) => selectedTemplateHandler(item)}
            clearOnSelection={true}
          />
        </div>
        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
          <button
            onClick={() => mapTemplateHandler()}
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
                className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
              >
                S.No
              </th>

              <th
                scope="col"
                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
              >
                Department Name(s)
              </th>
              <th
                scope="col"
                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
              >
                Test Name(s)
              </th>
              <th
                scope="col"
                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
              >
                Template Name(s)
              </th>
              {/* <th
                colSpan={3}
                className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
              >
                Action(s)
              </th> */}
            </tr>
          </thead>
          <tbody className="bg-onPrimary divide-y divide-gray-200">
            {selectedTemplates?.length > 0 ? (
              selectedTemplates?.map((items: any, idx: any) => (
                <tr key={idx}>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {idx + 1}
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {items?.departmentInfo?.departmentName}
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {items?.testName}
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
                    {items?.templateInfo?.map((temps: any, idx1) => (
                      <div className="flex grid grid-cols-2 gap-4">
                        {console.log(items, "binding mapped Data")}
                        <div className="px-1 py-1">{temps?.templateName}</div>
                        <div
                          className="space-x-3 space-y-3 px-1 py-1"
                          onClick={(template: any) =>
                            deleteTemplateHandler(
                              temps,
                              idx1,
                              items?.testId,
                              idx
                            )
                          }
                        >
                          <div
                            className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip="Delete Template"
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
                                class="w-5 h-5"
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
                      </div>
                    ))}
                  </td>
                  {/* <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
                    <div
                      className="space-x-3 space-y-3 flex justify-center"
                      onClick={(template: any) =>
                        deleteTestHandler(items)
                      }
                    >
                      <div
                        className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                        data-tip="Delete"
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
                  </td> */}
                </tr>
              ))
            ) : (
              <div className="ml-5 pt-2">
                <p>No data found</p>
              </div>
            )}
          </tbody>
        </table>
      </div>

      <div>
        <AlertMesseages
          message={alertMessage}
          open={showAlert}
          setOpen={setShowAlert}
        />
      </div>
    </div>
  );
};
