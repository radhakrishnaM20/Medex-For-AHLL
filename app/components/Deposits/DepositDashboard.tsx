import React, { useEffect, useState } from "react";
import depositservice from "../../services/deposit.service";
import { useRouter } from "next/router";
import { DepositStatus } from "../../models/MedexOrder";
import Loader from "../Billing/Loader";
import PaginationAndFilter from "../Billing/PaginationAndFilter";
import { useAppSelector } from "../../redux/hooks";
import { medexOrderStatusDisplayName } from "../../models/MedexOrder";
import SearchFilters from "./SearchFilters";
import SearchFilter from "./SearchFilters";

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
    const getAllDeposits: any = await depositservice.getAllDeposits(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setGetOrders(getAllDeposits?.data?.depositData);
    setOrderDataByFilter(getAllDeposits?.data?.depositData);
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
  const servicesUsed = () => {
    currentPostInPage.map((items: any) => {
      console.log(items, "helloo");
      // items?.convertedInfo?.ConvertedOrder.map((services:any)=>{
      //   console.log(services?.length, "used services");
      // })
    });
  };

  useEffect(() => {
    AllDeposits();
    servicesUsed();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  const searchKeyForDeposit = [
    "customerInfo.fullName",
    "customerInfo.phone",
    "customerInfo.email",
    "customerInfo.appUserDisplayId",
    "depositDisplayId",
  ];

  return (
    <>
      <div className="w-full">
        <div>
          <SearchFilter
            getOrders={getOrders}
            orderDataByFilter={orderDataByFilter}
            setOrderDataByFilter={setOrderDataByFilter}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            postPerPage={postPerPage}
            searchKeys={searchKeyForDeposit}
          />
        </div>

        {loading && (
                      <tr>
                        <td>
                          <Loader />
                        </td>
                      </tr>
                    )} 
       <div className="inline-block min-w-full py-2 align-middle md:px-1">
          <div className="lg:h-[42rem] overflow-y-scroll">
            <table className="w-full p-2 border-gray-200 divide-slate-200 overflow-y-scroll">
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
                    className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider "
                  >
                    Customer UHID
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
                  {/* <th
                            scope="col"
                            className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                          >
                            Create Order
                          </th> */}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {currentPostInPage?.length > 0 &&
                      currentPostInPage?.map((contest: any, idx: any) => (
                    <tr key={idx}>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                        {contest?.depositDisplayId}
                      </td>
                      <td className="text-left px-3 py-4 text-sm text-gray-500">
                        {contest?.skus?.[0]?.itemName}
                      </td>
                      <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                        {contest?.customerInfo?.fullName}
                      </td>
                      <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                        {contest?.customerInfo?.appUserDisplayId}
                      </td>
                      {/* <td className="whitespace-nowrap  text- px-3 py-4 text-sm text-gray-500">
                              {contest?.customerInfo?.phone}
                            </td> */}
                      <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                        {contest?.totalAmount}
                      </td>
                      <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                        {contest?.paidAmount}
                      </td>
                      <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                        {contest?.skus?.[0]?.quantity}
                      </td>
                      <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                        {contest?.convertedInfo?.length
                          ? contest?.convertedInfo?.[0]
                            ?.convertedOrder?.length
                          : "0"}
                      </td>
                      <td className="whitespace-nowrap  text-  px-3 py-4 text-sm text-gray-500">
                        <span
                          className={
                            contest?.depositStatus === DepositStatus.CONVERTED
                              ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                              : contest?.depositStatus ===
                                DepositStatus.DEPOSITED
                                ? "bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                : contest?.depositStatus ===
                                  DepositStatus.CLOSED
                                  ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                  : contest?.depositStatus ===
                                    DepositStatus.CANCELLED
                                    ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                    : contest?.depositStatus ===
                                      DepositStatus.CANCELLATION_IN_PROGRESS
                                      ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                      : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                          }
                        >
                          {medexOrderStatusDisplayName(
                            contest?.depositStatus
                          )}
                        </span>
                      </td>

                      <td className="whitespace-nowrap  text-  px-3 py-4 text-sm text-gray-500">
                        <div className="space-x-3 space-y-3">
                          <div
                            className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip="Deposits"
                          >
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
                          </div>
                        </div>
                      </td>

                      {/* <td className="whitespace-nowrap  text-  px-3 py-4 text-sm text-gray-500">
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
                                        query: {
                                          depositId: contest?.depositId,
                                        },
                                      })
                                    }
                                  >
                                    Create Order
                                  </button>
                                </td> */}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
export default DepositDashboard;
