import React from "react";
import ordersService from "../../services/orders.service";
import { useEffect, useState } from "react";
import { ahllServiceTypes } from "../../models/MedexOrder";
import skuservice from "../../services/sku.service";
import moment from "moment";
import EditTemplateModal from "./EditTemplateModal";

export const MapTemplates = () => {
  const [departmentInfo, setdepartmentInfo] = useState({});
  const [skuList, setSkuList] = useState<any>();
  const [templateList, setTemplateList] = useState<any>();
  const [templateInfo, setTemplateInfo] = useState<any>()
  const [showModal, setShowModal] = useState<any>(false)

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

    await ordersService
      .getTemplatesList(1678440328, moment().unix())
      .then((res) => {
        console.log("templates list", res);
        // res?.data?.templates.map((template: any) => {
        //   if (
        //     template?.departmentInfo?.departmentId === deptInfo?.departmentId
        //   ) {
        //     console.log("check",  template?.departmentInfo?.departmentId === deptInfo?.departmentId)
        //     templateList?.push(template);
        //   }
        // });
        setTemplateList(res?.data?.templates)
      });

    await skuservice
      .getSkuListByDepartmentId(deptInfo?.departmentId)
      .then((res: any) => {
        console.log("sku list based on dept info", res);
        setSkuList(res?.data?.sku);
      });
  };
  console.log("temp list by department", templateList)

  const editTemplateHandler = (template: any) => {
    console.log("check temp info55", template)
    setShowModal(true)
    setTemplateInfo(template)

  }



  // useEffect(() => {}, []);

  return (
    <div className="w-full h-screen">
      <div className="m-4 grid grid-cols-3 gap-4">
        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
          {/* <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                Filter By Department Name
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
        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
          <select
            // onChange={(e) => serviceTypeHandler(e)}
            className="max-w-lg h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
            // value={testName}
          >
            {" "}
            <option value="none">Select Test</option>
            {/* <option value="radiology">Radiology</option>
                <option value="cardiology">Cardiology</option> */}
          </select>
        </div>
        <div>
          <button
            // onClick={() => mapHandler()}
            className="w-full inline-flex justify-center rounded-md border border-transparent 
            shadow-sm px-4 py-2 bg-blue-500 text-base font-medium text-white hover:bg-blue-600 
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto 
            sm:text-sm"
          >
            Map Templates
          </button>
        </div>
      </div>
      <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12 ">
        <div className="py-2 align-middle sm:px-6 lg:px-8">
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
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Department Name
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Created At
                  </th>

                  <th
                    colSpan={3}
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-onPrimary divide-y divide-gray-200">
                {templateList?.length > 0 ?
                (templateList?.map((temp: any, idx: any) => (
                  <tr
                  key={idx}
                  >
                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {idx + 1}
                    </td>
                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {temp?.templateName}
                    </td>
                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {temp?.departmentInfo?.departmentName}
                    </td>
                    <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                     {temp?.metaInfo?.createdAt}
                    </td>
                    <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
                      <div className="flex">
                        <div
                          className="space-x-3 space-y-3"
                          onClick={(template: any) => editTemplateHandler(temp)}
                        >
                          <div
                            className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip="Edit Template"
                          >
                            <a
                              href="#"
                              className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                              title="Edit"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6 hover:fill-slate-300 "
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </a>
                          </div>
                        </div>
                        <div></div>
                      </div>
                    </td>
                  </tr>
                ))) : 
                <div className = "ml-5 pt-2">
                 <p>No data</p> 
                </div>
                 }
                
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <EditTemplateModal
      open = {showModal}
      setOpen = {setShowModal}
      templateInfo = {templateInfo}
      setTemplateInfo = {setTemplateInfo}
      />

    </div>
  );
};
