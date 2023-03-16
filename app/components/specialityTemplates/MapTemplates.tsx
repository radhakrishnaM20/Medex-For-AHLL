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
            shadow-sm px-4 py-2 bg-primary-500 text-base font-medium text-white hover:bg-primary-600 
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto 
            sm:text-sm"
          >
            Map Templates
          </button>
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
