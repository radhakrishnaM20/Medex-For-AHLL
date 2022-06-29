import { NextPage } from "next";
import Router, { useRouter } from "next/router";
import { useEffect, useState } from "react";
import iamService from "../../services/iam.service";
//import ReactHTMLTableToExcel from "react-html-table-to-excel";
//import * as XLSX from "xlsx";

const Corporatemanagement: NextPage = () => {
  let router = useRouter();
  const [corporateInfo, SetCorporateInfo] = useState([]);
  useEffect(() => {
    getCorporateInfo();
  }, []);

  //******Get Corporate Data API**********//
  const getCorporateInfo = async () => {
    const corpInfo = await iamService.getCorporates();
    const result = JSON.parse(JSON.stringify(corpInfo));
    SetCorporateInfo(result.data.employers);
    console.log("result :: ", result);
  };
  //***********END**************//

  const addCorporate = async (e: any) => {
    router.push("/registration/Corporateadd");
  };

  const editCorporateInfo = async (corpid: any) => {
    router.push(`/registration/Corporateedit?corpid=${corpid}`);
  };

  const viewCorporateInfo = async (corpid: any) => {
    router.push(`/registration/Corporateview?corpid=${corpid}`);
  };
  const deleteCorporateInfo = async (corpid: any) => {
    //const result = await ReferralService.deleteReferral(corpid);
    // if (result.data.message == "ok") {
    //   alert("Referral Details Deleted Succesfully");
  };

  //******Import Csv Function********//
  const importcsv = async () => {
    router.push("/registration/Importcorporatecsv");
  };
  //**************END*******************//

  //********Export Excel******************//

  const exportExcel = () => {
    let headers = [
      "Id,Employer Name,SPOC,Phone Number,Email Id,Address,Status",
    ];
    let idx = 1;
    // Convert users data to a csv
    let usersCsv = corporateInfo.reduce((acc: any, user: any) => {
      acc.push(
        [
          idx,
          user.employerName,
          user.spoc,
          user.contactInfo?.phoneNumber,
          user.contactInfo?.email,
          user.contactInfo?.address,
          user.isActive,
        ].join(",")
      );
      idx = idx + 1;
      return acc;
    }, []);

    downloadFile({
      data: [...headers, ...usersCsv].join("\n"),
      fileName: "employerList.csv",
      fileType: "text/csv",
    });
  };
  const downloadFile = ({ data, fileName, fileType }: any) => {
    const blob = new Blob([data], { type: fileType });

    const a = document.createElement("a");
    a.download = fileName;
    a.href = window.URL.createObjectURL(blob);
    const clickEvt = new MouseEvent("click", {
      view: window,
      bubbles: true,
      cancelable: true,
    });
    a.dispatchEvent(clickEvt);
    a.remove();
  };

  //********************END***********************************//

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
                      Corporates List
                    </h2>
                    <div className="text-right mb-3 ">
                      <button
                        type="button"
                        className="rounded-md mr-3 border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                        onClick={addCorporate}
                      >
                        Add Corporate
                      </button>
                      <button
                        type="button"
                        className="rounded-md mr-3 border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                        onClick={importcsv}
                      >
                        Import CSV
                      </button>
                      <button
                        type="button"
                        className="rounded-md mr-3 border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                        onClick={exportExcel}
                      >
                        Export To Excel
                      </button>
                    </div>

                    <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-2 lg:-mx-2">
                      <div className="inline-block min-w-full py-2 align-middle md:px-2 lg:px-2">
                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                              <th scope="col" className="px-6 py-3">
                                Id
                              </th>
                              <th scope="col" className="px-6 py-3">
                                Employeer Name
                              </th>
                              <th scope="col" className="px-6 py-3">
                                Spoc
                              </th>
                              <th scope="col" className="px-6 py-3">
                                Phone Number
                              </th>
                              <th scope="col" className="px-6 py-3">
                                Email Id
                              </th>
                              <th scope="col" className="px-6 py-3">
                                Address
                              </th>

                              <th scope="col" className="px-6 py-3">
                                Status
                              </th>
                              <th scope="col" className="px-6 py-3">
                                Actions
                              </th>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                              {corporateInfo?.map((corpdata: any, idx: any) => (
                                <tr
                                  key={idx}
                                  className={
                                    idx % 2 === 0 ? undefined : "bg-gray-50"
                                  }
                                >
                                  <td className="px-6 py-3 text-sm font-medium text-gray-900">
                                    {idx + 1}
                                  </td>
                                  <td className="px-6 py-3 text-sm font-medium text-gray-900">
                                    {corpdata?.employerName}
                                  </td>

                                  <td className="px-6 py-3 text-sm font-medium text-gray-900">
                                    {corpdata?.contactInfo?.spoc}
                                  </td>
                                  <td className="px-6 py-3 text-sm font-medium text-gray-900">
                                    {corpdata?.contactInfo?.phoneNumber}
                                  </td>
                                  <td className="px-6 py-3 text-sm font-medium text-gray-900">
                                    {corpdata?.contactInfo?.email}
                                  </td>
                                  <td className="px-6 py-3 text-sm font-medium text-gray-900">
                                    {corpdata?.contactInfo?.address}
                                  </td>
                                  <td className="px-6 py-3 text-sm font-medium">
                                    {corpdata?.isActive}
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex">
                                      <a
                                        href="#"
                                        onClick={(e) =>
                                          editCorporateInfo(
                                            corpdata?.employerId
                                          )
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
                                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                          />
                                        </svg>
                                      </a>
                                      <a
                                        href="#"
                                        onClick={(e) =>
                                          viewCorporateInfo(
                                            corpdata?.employerId
                                          )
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
                                      <a
                                        href="#"
                                        onClick={(e) =>
                                          deleteCorporateInfo(
                                            corpdata?.employerId
                                          )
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
                                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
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
                      className="w-full text-sm text-left text-gray-500 hidden dark:text-gray-400"
                      id="table-to-xls"
                    >
                      <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <th scope="col" className="px-6 py-3">
                          Id
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Employeer Name
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Spoc
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Phone Number
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Email Id
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Address
                        </th>

                        <th scope="col" className="px-6 py-3">
                          Status
                        </th>
                      </thead>
                      <tbody className="divide-y divide-gray-200 bg-white">
                        {corporateInfo?.map((corpdata: any, idx: any) => (
                          <tr
                            key={idx}
                            className={idx % 2 === 0 ? undefined : "bg-gray-50"}
                          >
                            <td className="px-6 py-3 text-sm font-medium text-gray-900">
                              {idx + 1}
                            </td>
                            <td className="px-6 py-3 text-sm font-medium text-gray-900">
                              {corpdata?.employerName}
                            </td>

                            <td className="px-6 py-3 text-sm font-medium text-gray-900">
                              {corpdata?.contactInfo?.spoc}
                            </td>
                            <td className="px-6 py-3 text-sm font-medium text-gray-900">
                              {corpdata?.contactInfo?.phoneNumber}
                            </td>
                            <td className="px-6 py-3 text-sm font-medium text-gray-900">
                              {corpdata?.contactInfo?.email}
                            </td>
                            <td className="px-6 py-3 text-sm font-medium text-gray-900">
                              {corpdata?.contactInfo?.address}
                            </td>
                            <td className="px-6 py-3 text-sm font-medium">
                              {corpdata?.isActive}
                            </td>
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

export default Corporatemanagement;
