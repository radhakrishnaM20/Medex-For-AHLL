//@ts-nocheck

import React from "react";
import { Fragment, useEffect, useState } from "react";
import AlertMesseages from "../Billing/AlertMesseages";
import TemplatesModal from "./TemplatesModal";
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import Loader from "../Billing/Loader";
import { nanoid } from "nanoid";
import blobService from "../../services/blob.service";
import { PaperClipIcon } from "@heroicons/react/outline";
import ReactToPrint from "react-to-print";

function ReportsInfo({ radiologyData, templatesList, apiBody, setApiBody }: any) {


  const [loading, setLoading] = useState(false);
  const [templateModal, setTemplateModal] = useState(false);
  const [templateInfo, setTemplateInfo] = useState("");
  const printAll = () => {
    // printArray();

    const printContents = document.getElementById("printAllBarcodes").innerHTML;
    // alert(JSON.stringify(printContents));
    console.log(printContents, "printContents");
    // const originalContents = document.body.innerHTML;
    document.body.innerHTML = printContents;
    window.print();
    // document.body.innerHTML = originalContents;

  };

  let template =  "<!DOCTYPE html>" +`${apiBody?.templateInfo?.templateContent}`+ "</html"

  console.log(template,`apiBody?.templateInfo?.templateContent`)

  const editPreview = () => {
    console.log(apiBody, `EditEditEdit`)
    setTemplateModal(true);
    setLoading(true);
    setTemplateInfo(apiBody?.templateInfo?.templateContent);
    setLoading(false);

  }
  return (


    <div >
      <div>
        <button
          type="button"
          // onClick={createOrder}
          onClick={printAll}
          className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          Print Barcodes
        </button>
        <div id="printAllBarcodes" className="hidden">
          <iframe
            id="report"
            frameBorder="0"
            className="h-screen w-full"
            allowFullScreen
            srcDoc={template}
            src=""
          ></iframe>
        </div>
      </div>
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
                    Report Name
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Test Name-(Lab-No)-(Prescribed date)-[Order #]
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Test Result
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Print
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Delete
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Add
                  </th>
                </tr>
              </thead>
              <tbody className="bg-onPrimary divide-y divide-gray-200">
                <tr>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    1
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    report name
                  </td>

                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {radiologyData?.testName}
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                    <button onClick={editPreview}>Edit</button>
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                    Print
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                    Delete
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                    Add
                  </td>



                </tr>
              </tbody>
            </table>
          </div>


        </div>

      </div>

      <TemplatesModal
        open={templateModal}
        setOpen={setTemplateModal}
        templateInfo={templateInfo}
        apiBody={apiBody}
        setApiBody={setApiBody}
        loading={loading}
      ></TemplatesModal>

    </div>
  );
}

export default ReportsInfo;
