import React from "react";

function TestInfo() {
  const conductionStatus = [
    "Patient Arrived",
    "Conduction completed",
    "Scheduled for transcriptionist",
    "Report in Progress",
    "Report Completed",
    "Validated",
  ];
  return (
    <div>
      <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
        <div className="py-2  sm:px-6 lg:px-8">
          <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
            <table className="w-full p-2 m-1 divide-gray-200">
              <thead className="w-full  bg-blue-100 text-left ">
                <th className="pl-3">Test</th>
                <th>Conduction Status</th>
                <th>Result</th>
              </thead>
              <tbody className="bg-onPrimary divide-y divide-gray-200">
                <tr className="">
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    Sku Nmae
                    <div className="mt-1">
                      <a className="text-blue-500 cursor-pointer">
                        Add Document
                      </a>
                      |<a className="text-blue-500 cursor-pointer">Add Image</a>
                    </div>
                  </td>
                  <td>
                    <select
                      name=""
                      id=""
                      className="z-10 cursor-pointer  bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700"
                    >
                      <option value=""  hidden>
                        Select
                      </option>
                      {conductionStatus?.map((status:any)=>
                         <option >
                         {status}
                       </option>
                      )}
                    </select>
                  </td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td>
                    <select
                      name=""
                      id=""
                      className="z-10 cursor-pointer  bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700"
                    >
                      <option value="" hidden>
                        Select Template
                      </option>
                      <option value="">1</option>
                      <option value="">2</option>
                      <option value="">3</option>
                    </select>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TestInfo;
