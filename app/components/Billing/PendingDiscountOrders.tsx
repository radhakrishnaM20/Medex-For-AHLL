import React, { useEffect, useState } from "react";
import ordersService from "../../services/orders.service";
import { dateNew } from "./ReUsableFunctions";
import {
  ApprovalType,
  DepositStatus,
  DiscountStatus,
  MedexOrderStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import Router from "next/router";
import Loader from "./Loader";
import PaginationAndFilter from "./PaginationAndFilter";
import { useAppSelector } from "../../redux/hooks";

function PendingDiscountOrders() {
  const [getOrders, setGetOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
  const postPerPage = 10;

  const searchKeys = [
    "customerInfo.fullName",
    "customerInfo.phone",
    "customerInfo.email",
    "orderBillId",
    "orderDisplayId"
  ];

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const getOrdersData = async () => {
    setLoading(true);
    // const getPendingDiscountOrders =
    //   await ordersService.getOrderByDiscountStatus();
    // setGetOrders(getPendingDiscountOrders?.data?.order);
    // setOrderDataByFilter(getPendingDiscountOrders?.data?.order);

    let tempDiscountOrders: any = [];
    let tempDiscretionaryOrders: any = [];

    // await ordersService
    //   .pendingApprovalsList(
    //     loggedInUser.email,
    //     ApprovalType.DISCRETIONARY_DISCOUNT
    //   )
    //   .then((list) => {
    //     // setGetOrders(list?.data?.approvalList);
    //     // setOrderDataByFilter(list?.data?.approvalList);
    //     if (list?.data?.approvalList?.length) {
    //       tempDiscretionaryOrders = list?.data?.approvalList;
    //     }
    //   });

    await ordersService
      .pendingApprovalsList(loggedInUser.email, ApprovalType.DISCOUNT_APPROVAL)
      .then((list) => {
        // setGetOrders(list?.data?.approvalList);
        // setOrderDataByFilter(list?.data?.approvalList);
        if (list?.data?.approvalList?.length) {
          tempDiscountOrders = list?.data?.approvalList?.filter((objOrder:any) => objOrder?.status === MedexOrderStatus.DISCOUNT_PENDING);
        }
      });

    const allOrders = tempDiscretionaryOrders.concat(tempDiscountOrders);
    const sorted:any = allOrders.sort((a:any, b:any) => b?.openInfo?.openedAt - a.openInfo?.openedAt);
    setGetOrders(()=>sorted);
    setOrderDataByFilter(()=>sorted);
    // setGetOrders(allOrders?.sort(function(a:any,b:any) {return a?.openInfo?.openedAt - b?.openInfo?.openedAt}));
    // setOrderDataByFilter(allOrders?.sort(function(a:any,b:any) {return a?.openInfo?.openedAt - b?.openInfo?.openedAt}));
    setLoading(false);
  };

  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  const currentPostInPage = orderDataByFilter?.slice(
    indexOfFirstPost,
    indexOfLastPost
  );

  const routeHandler = (contest: any) => {
    // if (MedexOrderType.RETAIL === contest.orderType) {
      Router.push({
        pathname: "/billing/discountApprovalPage",
        query: { orderId: contest?.orderId, resetButtonDisable: true  },
      });
    // }
  };

  useEffect(() => {
    getOrdersData();
  }, []);
  return (
    <div className="flex flex-col max-h-[41.5rem] "> 
    {/* overflow-y-auto */}
      <PaginationAndFilter
        getOrders={getOrders}
        orderDataByFilter={orderDataByFilter}
        setOrderDataByFilter={setOrderDataByFilter}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        postPerPage={postPerPage}
        searchKeys={searchKeys}
      />

      <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
        <div className="py-2 align-middle sm:px-6 lg:px-8">
          <div className="overflow-x-scroll h[38rem] mb-10 border-b border-gray-200 sm:rounded-lg shadow-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50 p-2">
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
                    OrderId
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Bill No
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    OPEN DATE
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
                    Mobile NO
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    OrderPrice
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Type
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-center  text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Order Status
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-center  text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Discount Status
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
                {currentPostInPage.length
                  ? currentPostInPage?.map((contest: any, idx: any) => (
                    <tr key={idx}>
                      <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-500">
                        {contest?.orderDisplayId}
                      </td>
                      <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-500">
                        {contest?.orderBillId}
                      </td>
                      <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-500">
                        {contest?.openInfo?.openedAt
                          ? // mapOrderDate(contest?.openInfo?.openedAt)
                          dateNew(contest?.openInfo?.openedAt)
                          : ""}
                      </td>

                      <td className="px-6 py-2 whitespace-nowrap text-left text-sm text-gray-500">
                        {contest?.customerInfo?.fullName}
                      </td>
                      <td className="px-6 py-3 whitespace-nowrap text-left text-sm text-gray-500">
                        {contest?.customerInfo?.phone}
                      </td>
                      <td className="px-6 py-3 whitespace-nowrap text-left text-sm text-gray-500">
                        {/* {contest?.totalAfterDiscount
                            ? contest?.totalAfterDiscount
                            : contest?.totalAmount} */}
                        {isFloat(contest?.totalAfterDiscount)
                          ? contest?.totalAfterDiscount
                          : contest?.totalAfterDiscount + '.00'}
                      </td>
                      <td className="px-6 py-3 whitespace-nowrap text-left text-sm text-gray-500">
                        {contest?.orderType}
                      </td>
                      <td className="px-6 py-3 whitespace-nowrap text-center text-sm text-gray-500">
                        <p
                          className={
                            contest?.status === MedexOrderStatus.OPEN
                              ? "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
                              : contest?.status === MedexOrderStatus.PENDING
                                ? "flex-shrink-0 px-3 py-1 text-red-800 text-md text-base bg-red-200 rounded-full"
                                : contest?.status === MedexOrderStatus.CLOSED
                                  ? "flex-shrink-0 px-3 py-1 text-blue-800 text-md text-base bg-blue-100 rounded-full"
                                  : contest?.status === MedexOrderStatus.CANCELLED
                                    ? "flex-shrink-0 px-3 py-1 text-red-800 text-small text-base bg-red-200 rounded-full"
                                    : contest?.status ===
                                      MedexOrderStatus.CANCELLATION_IN_PROGRESS
                                      ? "flex-shrink-0 px-3 py-1 text-red-800 text-small text-base bg-red-200 rounded-full"
                                      : "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
                          }
                        >
                          {contest?.status ? contest?.status : `New Visit`}
                        </p>
                      </td>
                      <td className="px-6 py-3 whitespace-nowrap text-center text-sm text-gray-500">
                        <p className="bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize">
                          {contest?.discountInfo?.discountStatus}
                        </p>
                      </td>
                      <td
                        className="px-6 py-3 whitespace-nowrap text-left text-sm font-medium"
                        onClick={() => {
                          routeHandler(contest);
                        }}
                      >
                        <div
                          className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                          data-tip="Discount Approval"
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
                  : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PendingDiscountOrders;
function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}
