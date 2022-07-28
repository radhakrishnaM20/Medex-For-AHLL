import React, { useEffect, useState } from "react";
import depositservice from "../../services/deposit.service";
import { useRouter } from "next/router";

function DepositDashboard() {
  const [depositDashboardData, setDepositDashboardData] = useState([]);
  const AllDeposits = async () => {
    const getAllDeposits: any = await depositservice.getAllDeposits();
    setDepositDashboardData(getAllDeposits?.data?.depositData);
    console.log(getAllDeposits?.data?.depositData, "getting deposit data");
  };
  const router = useRouter();
  //console.log(depositDashboardData, "Deposit data");
  useEffect(() => {
    AllDeposits();
  }, []);

  return (
    <>
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="sm:flex sm:items-center">
          <div className="sm:flex-auto">
            <h1 className="text-xl m-4 font-semibold text-gray-900">
              Deposits Dashboard
            </h1>
          </div>

          <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
            {/* <button
            type="button"
            className="inline-flex items-center m-4 justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
          >
            Add Deposit
          </button> */}
          </div>
        </div>
        <div className="mt-8 flex flex-col">
          <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        scope="col"
                        className="py-3 pl-4 pr-3  text-center  text-xs font-medium uppercase tracking-wide text-gray-500 sm:pl-6"
                      >
                        S.No
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3  text-center  text-xs font-medium uppercase tracking-wide text-gray-500"
                      >
                        Deposit ID
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3  text-center  text-xs font-medium uppercase tracking-wide text-gray-500"
                      >
                        Customer Name
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3  text-center text-xs font-medium uppercase tracking-wide text-gray-500"
                      >
                        Mobile No
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3  text-center  text-xs font-medium uppercase tracking-wide text-gray-500"
                      >
                        Amount
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3  text-center  text-xs font-medium uppercase tracking-wide text-gray-500"
                      >
                        Order Status
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3  text-center  text-xs font-medium uppercase tracking-wide text-gray-500"
                      >
                        Add Deposit
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3  text-center  text-xs font-medium uppercase tracking-wide text-gray-500"
                      >
                        Create Order
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {depositDashboardData
                      ? depositDashboardData.map((contest: any, idx: any) => (
                          <tr key={idx}>
                            <td className="px-6 py-4  text-center whitespace-nowrap text-sm text-gray-500">
                              {idx + 1}
                            </td>
                            <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500">
                              {contest?.depositId}
                            </td>
                            <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500">
                              {contest?.customerInfo?.fullName}
                            </td>
                            <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500">
                              {contest?.customerInfo?.phone}
                            </td>
                            <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                              {contest?.amount}
                            </td>
                            <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
                              {contest?.depositStatus}
                            </td>
                            <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
                              <button
                                className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-teal-400 hover:teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                type="button"
                                onClick={() =>
                                  router.push({
                                    pathname: "/Deposits/createDeposit",
                                    query: { depositId: contest?.depositId },
                                  })
                                }
                              >
                                Add Deposit
                              </button>
                            </td>

                            <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
                              <button
                                className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-violet-500 hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                type="button"
                                onClick={() =>
                                  router.push({
                                    pathname: "/Deposits/depositToOrder",
                                    query: { depositId: contest?.depositId },
                                  })
                                }
                              >
                                Create Order
                              </button>
                            </td>

                            {/* <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
                              <a href="#" className="text-indigo-600 hover:text-indigo-900">
                              Create Order<span className="sr-only">, </span>
                              </a>

                              <a
                                href="#"
                                className="text-indigo-600 hover:text-indigo-900"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-6 w-6"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Create Order
                              </a>
                            </td> */}
                          </tr>
                        ))
                      : ""}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
export default DepositDashboard;
