import React from "react";
import { Fragment, useEffect, useState } from "react";
import AlertMesseages from "../Billing/AlertMesseages";
import TemplatesModal from "./TemplatesModal";
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import Loader from "../Billing/Loader";

function TestInfo({ radiologyData, templatesList, apiBody, setApiBody }: any) {
  const conductionStatus = [
    "Patient Arrived",
    "Conduction completed",
    "Scheduled for transcriptionist",
    "Report in Progress",
    "Report Completed",
    "Validated",
  ];
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [loading, setLoading] = useState(false);

  const [templateModal, setTemplateModal] = useState(false);
  const [templateInfo, setTemplateInfo] = useState("")
  const selectingTemplate = async (e: any) => {
    setLoading(true)
    console.log(e.target.value, "template option");
    let filter: any = {}
    filter["templateId"] = e.target.value
    filter["facilityId"] = loggedInUser?.decodedTokenInfo?.facility?.facilityId
    const template = await ordersService.getTemplatesByTemplateId(filter)
    console.log(template, "templateeee");
    setTemplateInfo(template?.data?.templates)
    setTemplateModal(true);
    setLoading(false)
  };

  
  const changeStatus = (e: any) => {
    console.log(e, `changeStatus`)
    apiBody.status = e
    setApiBody(apiBody)
  }

  return (

    <div>

      <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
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
                    Test
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Conduction Status
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Result
                  </th>
                </tr>
              </thead>
              <tbody className="bg-onPrimary divide-y divide-gray-200">
                <tr>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    1
                  </td>

                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {radiologyData?.testName}
                    <div className="mt-1">
                      <a className="text-blue-500 cursor-pointer">
                        Add Document
                      </a>
                      |<a className="text-blue-500 cursor-pointer">Add Image</a>
                    </div>
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <select
                      name=""
                      id=""
                      className="z-10 cursor-pointer  bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700"
                      onChange={(e) => changeStatus(e.target.value)}
                    >
                      <option value="" hidden>
                        Select
                      </option>
                      {conductionStatus?.map((status: any) => (
                        <option>{status}</option>
                      ))}
                    </select>
                  </td>

                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500"></td>
                </tr>
              </tbody>
            </table>
          </div>
          {/* <div className="relative p-4 right-0 border-b border-gray-200"> */}
          <div className="flex justify-end relative p-4 border-b border-gray-200">
            <select
              name=""
              id=""
              className="z-10 cursor-pointer bg-white divide-y divide-gray-100 rounded-lg shadow w-48 dark:bg-gray-700"
              onChange={(e) => selectingTemplate(e)}
            >
              <option value="Select Template" hidden>
                Select Template
              </option>
              {/* <option>Select Template </option> */}

              {templatesList?.templateInfo?.map((list: any) => (
                <option value={list?.templateId}>{list?.templateName}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      {templateModal ? (
        <TemplatesModal
          open={templateModal}
          setOpen={setTemplateModal}
          templateInfo={templateInfo}
          apiBody={apiBody}
          setApiBody={setApiBody}
          loading={loading}
        ></TemplatesModal>
      ) : null}
    </div>
  );
}

export default TestInfo;
