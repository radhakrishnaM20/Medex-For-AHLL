import { useEffect, useState } from "react";
import {
  ApprovalType,
  DepositStatus,
  medexOrderStatusDisplayName,
} from "../../models/MedexOrder";
import depositservice from "../../services/deposit.service";
import { useAppSelector } from "../../redux/hooks";
import { MedexOrderStatus } from "../../models/MedexOrder";
import Router from "next/router";
import Loader from "./Loader";
import PaginationAndFilter from "./PaginationAndFilter";
import ordersService from "../../services/orders.service";

export const CancellationDepositsDashboard = () => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  console.log("logged in user info", loggedInUser);
  const [getOrders, setGetOrders] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const postPerPage = 10;
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
  const [loading, setLoading] = useState(false);
  const searchKeys = [
    "customerInfo.fullName",
    "customerInfo.phone",
    "customerInfo.email",
    "depositDisplayId"
  ]

  const getDepositsData = async () => {
    setLoading(true);
    // const depositsToBeCancelled = await depositservice.getDepositsByStatus(
    //   DepositStatus.CANCELLATION_IN_PROGRESS,
    //   loggedInUser?.decodedTokenInfo?.facility?.facilityId
    // );
    await ordersService
      .pendingApprovalsList(loggedInUser.email, ApprovalType.DEPOSIT_APPROVAL)
      .then((list) => {
        console.log("depositApprovalList", list?.data?.approvalList);
        setGetOrders(list?.data?.approvalList);
        setOrderDataByFilter(list?.data?.approvalList);
      });
    // setGetOrders();
    // setGetOrders(depositsToBeCancelled?.data?.depositData);
    // setOrderDataByFilter(depositsToBeCancelled.data.depositData);
    setLoading(false);
  };

  console.log("get orders", getOrders);

  const routeHandler = (deposit: any) => {
    Router.push({
      pathname: "../Deposits/depositCancelProgress/",
      query: { depositId: deposit?.depositId },
    });
  };

  useEffect(() => {
    getDepositsData();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  const currentPostInPage = orderDataByFilter.slice(
    indexOfFirstPost,
    indexOfLastPost
  );

  console.log("hhhhhhhh", currentPostInPage);

  return (
    <div className="flex flex-col max-h-[41.5rem]  overflow-y-auto">
      <PaginationAndFilter
        getOrders={getOrders}
        orderDataByFilter={orderDataByFilter}
        setOrderDataByFilter={setOrderDataByFilter}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        postPerPage={postPerPage}
        searchKeys={searchKeys}
      />

      <div className="-my-2 overflow-x-scroll sm:-mx-6 lg:-mx-8">
        <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
          <div className=" overflow-hidden border-b border-gray-200 sm:rounded-lg shadow-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    S.No
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Deposit No
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Customer Name
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Mobile Number
                  </th>

                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Service Amount
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Balance Deposit Amount
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Deposit Status
                  </th>

                  <th
                    colSpan={3}
                    className="px-6 py-3 text-left text-xs font-large text-gray-500 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {loading && (
                  <tr>
                    <h1 className="m-4"> Loading...</h1>
                    <td>
                      <Loader />
                    </td>
                  </tr>
                )}
                {/* {depositsToBeCancelled?.data?.getOrders?.map((deposists : any, idx : any)) => ( */}
                {currentPostInPage.length ? (
                  currentPostInPage.map((deposit: any, idx: any) => (
                    <tr key={idx}>
                      {console.log("aaaa", currentPostInPage)}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {deposit?.depositDisplayId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {deposit?.customerInfo?.fullName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {deposit?.customerInfo?.phone}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {deposit?.convertToOrder?.[0]?.netValue ?
                          isFloat(deposit?.convertToOrder?.[0]?.netValue)
                            ? deposit?.convertToOrder?.[0]?.netValue
                            : deposit?.convertToOrder?.[0]?.netValue + '.00' : isFloat(deposit?.totalAmount)
                            ? deposit?.totalAmount
                            : deposit?.totalAmount + '.00'}

                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {isFloat(deposit?.availableAmount)
                          ? deposit?.availableAmount
                          : deposit?.availableAmount + '.00'}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <p
                          className={
                            deposit?.depositStatus ===
                              MedexOrderStatus.CANCELLATION_IN_PROGRESS
                              ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                              : "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
                          }
                        >
                          {medexOrderStatusDisplayName(deposit?.depositStatus)}
                        </p>{" "}
                      </td>
                      <td
                        className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                        onClick={() => {
                          routeHandler(deposit);
                        }}
                      >
                        <div
                          className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                          data-tip="Deposits"
                        >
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
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <div className="items-center justify-between">
                    <h2 className="px-6 py-4 text-sm font-medium text-500 text-center">
                      No Data Found
                    </h2>
                  </div>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}