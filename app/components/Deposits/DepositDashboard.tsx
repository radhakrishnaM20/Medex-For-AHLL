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
        <div className="overflow-hidden">
        <div className="px-2 py-5 sm:px-3">
          <div className="-my-2 overflow-x-auto" style={{ maxHeight: "400px" }}>
            <div className="inline-block min-w-full py-2 align-middle md:px-1">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-white">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Sno
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Deposit ID
                      </th>
                      <th
                        scope="col"
                        className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider "
                      >
                        Customer Name
                      </th>

                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Mobile Number
                      </th>

                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Amount
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Deposited Amount
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Quantity
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Services Used
                      </th>
                      {/* <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Add Deposit
                      </th> */}
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Create Deposit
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
                              {contest?.serviceAmount}
                            </td>
                            <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                              {contest?.amount}
                            </td>
                            <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
                              {contest?.skus?.[0]?.quantity}
                            </td>
                            <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
                              {contest?.convertedInfo?.length ? contest?.convertedInfo?.length : "0"}
                            </td>
                            {/* <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
                            <button
                                className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-teal-400 hover:teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                type="button"
                                disabled={contest?.skus?.[0]?.quantity === contest?.convertedInfo?.length}
                                onClick={() =>
                                  router.push({
                                    pathname: "/Deposits/createDeposit",
                                    query: { depositId: contest?.depositId },
                                  })
                                }
                              >
                                Add Deposit
                              </button>
                            </td> */}
                            <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
                            <button
                                className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-violet-500 hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                type="button"
                                disabled={contest?.skus?.[0]?.quantity <= contest?.convertedInfo?.length}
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
      </div>
    </>
  );
}
export default DepositDashboard;
