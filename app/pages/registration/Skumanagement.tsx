//@ts-nocheck
import type { NextPage } from "next";
import router, { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { array } from "yup";
import skuservice from "../../services/sku.service";
import * as XLSX from "xlsx";
import ReactHTMLTableToExcel from "react-html-table-to-excel";
const Skumanagement: NextPage = () => {
  let router = useRouter();
  const [Skulist, SetSkulist] = useState([]);
  const displaySkulist = async () => {
    const Result = await skuservice.getSkudata();
    const result = JSON.parse(JSON.stringify(Result));
    //  console.log(result?.data?.sku)
    SetSkulist(result?.data?.sku);
  };

  useEffect(() => {
    displaySkulist();
  }, []);

  const ExportRecords = async () => {
    const data = await skuservice.getSkudata();
    const skuinfo = JSON.parse(JSON.stringify(data));

    const worksheet = XLSX.utils.json_to_sheet(data?.data?.sku);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Skulist Data");
    XLSX.writeFile(workbook, "Skulist.xlsx");
  };

  const addAddSKUInfo = async () => {
    router.push("/registration/Skuadd");
  };

  const editAddSKUInfo = async () => {
    router.push("/registration/Skuedit");
  };

  const viewAddSKUInfo = async (skuId: any) => {
    router.push(`/registration/Skuview?skuId=${skuId}`);
  };

  return (
    <>
      <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
        <div className="mx-auto h-full">
          <div className="bg-white px-4 py-4 shadow rounded-lg mb-2">
            <div className="mx-auto">
              <div className="max-full mx-auto">
                <div className="bg-white  overflow-hidden sm:rounded-lg">
                  <div className="px-2 py-5 sm:px-2">
                    <h2 className="text-lg leading-6 font-medium text-gray-900 mb-3">
                      Sku List
                    </h2>

                    <div className="flex justify-end mb-3">
                      <ReactHTMLTableToExcel
                        buttonText="EXPORT TO EXCEL"
                        className="rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                        table="table-to-xls"
                        filename="Skudata"
                        sheet="Skudata"
                      />

                      {/* <button type="button" className="bg-indigo-500 hover:bg-gray-700 text-white font-normal py-2 px-2 ml-6 rounded focus:outline-none focus:shadow-outline" onClick={ExportRecords}>Export</button> */}
                      <div>
                        <button
                          type="button"
                          className="ml-3 rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                          onClick={addAddSKUInfo}
                        >
                          Add Sku
                        </button>
                      </div>
                    </div>

                    <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-2 lg:-mx-2">
                      <div className="inline-block min-w-full py-2 align-middle md:px-2 lg:px-2">
                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                              <th scope="col" className="px-6 py-3">
                                S No
                              </th>
                              <th scope="col" className="px-6 py-3">
                                SKU Code
                              </th>
                              <th scope="col" className="px-6 py-3">
                                SKU Type
                              </th>
                              <th scope="col" className="px-6 py-3">
                                SKU Name
                              </th>
                              <th scope="col" className="px-6 py-3">
                                Description
                              </th>
                              <th scope="col" className="px-6 py-3">
                                Service Group Name
                              </th>
                              <th scope="col" className="px-6 py-3">
                                Service Sub Group Name
                              </th>
                              <th scope="col" className="px-6 py-3">
                                Price
                              </th>

                              <th scope="col" className="px-6 py-3">
                                Actions
                              </th>
                            </thead>
                            <tbody>
                              {Skulist?.map((skudata: any, idx) => (
                                <tr
                                  key={idx}
                                  className={
                                    idx % 2 === 0 ? undefined : "bg-gray-50"
                                  }
                                >
                                  <td className="px-6 py-3 text-sm font-medium text-gray-900">
                                    {idx + 1}
                                  </td>
                                  <td className="px-6 py-4">
                                    {skudata.skuCode}
                                  </td>
                                  <td className="px-6 py-4">
                                    {skudata.skuType}
                                  </td>
                                  <td className="px-6 py-4">
                                    {skudata.skuName}
                                  </td>
                                  <td className="px-6 py-4">
                                    {skudata.skuDescription}
                                  </td>
                                  <td className="px-6 py-4">
                                    {skudata.skuGroup.skuGroupName}
                                  </td>
                                  <td className="px-6 py-4">
                                    {skudata.skuSubGroup.skuSubGroupName}
                                  </td>
                                  <td className="px-6 py-4">
                                    {skudata.skuPrice}
                                  </td>

                                  <td className="px-6 py-4">
                                    <div className="flex">
                                      {/* <a href="#" onClick={editAddSKUInfo}><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                                            </svg></a> */}
                                      <a
                                        href="#"
                                        onClick={(e: any) =>
                                          viewAddSKUInfo(skudata?.skuId)
                                        }
                                      >
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          className="h-6 w-6"
                                          fill="none"
                                          viewBox="0 0 24 24"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                          />
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                          />
                                        </svg>
                                      </a>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>

                    <table
                      className="w-full text-sm text-left text-gray-500 dark:text-gray-400 hidden"
                      id="table-to-xls"
                    >
                      <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <th scope="col" className="px-6 py-3">
                          S No
                        </th>
                        <th scope="col" className="px-6 py-3">
                          SKU Code
                        </th>
                        <th scope="col" className="px-6 py-3">
                          SKU Type
                        </th>
                        <th scope="col" className="px-6 py-3">
                          SKU Name
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Description
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Service Group Name
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Service Sub Group Name
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Price
                        </th>
                      </thead>
                      <tbody>
                        {Skulist?.map((skudata: any, idx) => (
                          <tr
                            key={idx}
                            className={idx % 2 === 0 ? undefined : "bg-gray-50"}
                          >
                            <td className="px-6 py-3 text-sm font-medium text-gray-900">
                              {idx + 1}
                            </td>
                            <td className="px-6 py-4">{skudata.skuCode}</td>
                            <td className="px-6 py-4">{skudata.skuType}</td>
                            <td className="px-6 py-4">{skudata.skuName}</td>
                            <td className="px-6 py-4">
                              {skudata.skuDescription}
                            </td>
                            <td className="px-6 py-4">
                              {skudata.skuGroup.skuGroupName}
                            </td>
                            <td className="px-6 py-4">
                              {skudata.skuSubGroup.skuSubGroupName}
                            </td>
                            <td className="px-6 py-4">{skudata.skuPrice}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default Skumanagement;
