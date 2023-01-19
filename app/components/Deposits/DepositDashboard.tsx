import React, { useEffect, useState } from "react";
import depositservice from "../../services/deposit.service";
import { useRouter } from "next/router";
import { DepositStatus } from "../../models/MedexOrder";
import Loader from "../Billing/Loader";
import PaginationAndFilter from "../Billing/PaginationAndFilter";
import { useAppSelector } from "../../redux/hooks";
import {medexOrderStatusDisplayName} from "../../models/MedexOrder";

function DepositDashboard() {
  const [getOrders, setGetOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const postPerPage = 10;
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const AllDeposits = async () => {
    setLoading(true);
    const getAllDeposits: any = await depositservice.getAllDeposits(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    setGetOrders(getAllDeposits?.data?.depositData);
    setOrderDataByFilter(getAllDeposits?.data?.depositData)
    console.log(getAllDeposits?.data?.depositData, "getting deposit data");
    setLoading(false);
  };
  const router = useRouter();



  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  const currentPostInPage = orderDataByFilter.slice(
    indexOfFirstPost,
    indexOfLastPost
  );


  useEffect(() => {
    AllDeposits();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  return (
    <>
      <div className="w-full px-4 sm:px-8 lg:px-8">
        <div className="bg-surface">
          <div className="sm:flex sm:items-center">
            <div className="sm:flex-auto ml-4 pt-1">
              <h1 className="text-xl font-semibold text-gray-900">
                Deposits Dashboard
              </h1>
            </div>
          </div>
          <PaginationAndFilter
            getOrders={getOrders}
            orderDataByFilter={orderDataByFilter}
            setOrderDataByFilter={setOrderDataByFilter}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            postPerPage={postPerPage} />
        </div>
        {loading && <Loader />}
        <div className="flex flex-col max-h-[48.5rem] overflow-y-auto">
          <div>
            <div
              className="-my-2 overflow-x-auto"
              style={{ maxHeight: "76vh" }}
            >
              <div className="inline-block min-w-full py-2 align-middle md:px-1">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        <th
                          scope="col"
                          className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Sno
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Deposit Id
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Service Item
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider "
                        >
                          Customer Name
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Amount
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Deposited Amount
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Quantity
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Services Used
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Deposit Status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Deposit
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Create Order
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {currentPostInPage?.length
                        ? currentPostInPage.map((contest: any, idx: any) => (
                          <tr key={idx}>
                            <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                              {(currentPage - 1) * postPerPage + (idx + 1)}
                            </td>
                            <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.depositDisplayId}
                            </td>
                            <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.skus?.[0]?.itemName}
                            </td>
                            <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.customerInfo?.fullName}
                            </td>
                            {/* <td className="whitespace-nowrap  text- px-3 py-4 text-sm text-gray-500">
                              {contest?.customerInfo?.phone}
                            </td> */}
                            <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.serviceAmount}
                            </td>
                            <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.amount}
                            </td>
                            <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                              {contest?.skus?.[0]?.quantity}
                            </td>
                            <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                              {contest?.convertedInfo?.length
                                ? contest?.convertedInfo?.length
                                : "0"}
                            </td>
                            <td className="whitespace-nowrap  text-  px-3 py-4 text-sm text-gray-500">
                              {/* className={
                            (contest?.depositStatus === DepositStatus.DEPOSITED )
                            ? "inline-flex items-center px-3 py-1.5 border border-transparent text-xs  shadow-sm text-black "
                            : ( contest?.depositStatus === DepositStatus.CONVERTED) 
                            ?  "inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-black bg-green-200 hover:bg-green-300  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500" 
                            : (contest?.depositStatus === DepositStatus.CANCELLATION_IN_PROGRESS || contest?.depositStatus === DepositStatus.CANCELLED) 
                            ?  "inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-black bg-red-200 hover:bg-red-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500" 
                            : "inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-black bg-blue-200 hover:bg-blue-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500" 
                            } */}

                              {medexOrderStatusDisplayName(contest?.depositStatus)}
                              {/* {contest?.depositStatus} */}
                            </td>

                            <td className="whitespace-nowrap  text-  px-3 py-4 text-sm text-gray-500">
                              <a
                                href="#"
                                className="inline-flex items-center text-indigo-600 hover:text-indigo-900"
                                onClick={() =>
                                  router.push({
                                    pathname: "/Deposits/createDeposit",
                                    query: {
                                      depositId: contest?.depositId,
                                    },
                                  })
                                }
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
                            </td>

                            <td className="whitespace-nowrap  text-  px-3 py-4 text-sm text-gray-500">
                              <button
                                className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-violet-500 hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                type="button"
                                // disabled={contest?.skus?.[0]?.quantity <= contest?.convertedInfo?.length ||

                                //   (contest?.depositStatus === DepositStatus.CANCELLATION_IN_PROGRESS ||
                                //   contest?.depositStatus === DepositStatus.CANCELLED
                                // //   ||
                                // // contest?.skus?.itemType!=="package" && contest?.depositStatus === DepositStatus.CLOSED)
                                //   )
                                // }
                                disabled={
                                  //   contest?.skus?.[0]?.quantity <=
                                  //     contest?.convertedInfo?.length ||
                                  contest?.depositStatus ===
                                  DepositStatus.CANCELLATION_IN_PROGRESS ||
                                  contest?.depositStatus ===
                                  DepositStatus.CANCELLED
                                  //     //||
                                  //   // contest?.depositStatus ===
                                  //   //   DepositStatus.CLOSED
                                }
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
