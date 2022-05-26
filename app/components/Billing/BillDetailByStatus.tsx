import React from "react";
import Link from "next/link";
import Router from "next/router";
import { useEffect, useState } from "react";
import Pagination from "./Pagination";
import { useAppSelector } from "../../redux/hooks";
import { getServiceStatus, paginateIndex } from "./ReUsableFunctions";
import { useRouter } from "next/router";

function OpenBill() {
  const router = useRouter();
  let billStatus: any;
  if (router?.route == "/billing/cancelledBill") {
    billStatus = "cancelled";
  } else if (router?.route == "/billing/openBill") {
    billStatus = "open";
  } else if (router?.route == "/billing/closeBill") {
    billStatus = "closed";
  } else if (router?.route == "/billing/finalisedBill") {
    billStatus = "finalized";
  }

  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [postPerPage, setPostPerPage] = useState(10);
  const [gettingData, setGettingData] = useState<any>([]);
  const [facilityID, setFacilityID] = useState("");

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const getData = async () => {
    const orderStatus = await getServiceStatus(
      billStatus,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setFacilityID(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    try {
      setLoading(true);

      //================= Created ServiceByStatus Re usable Component named as ServiceByStatus  start ==============//

      console.log(orderStatus?.ahllOrder, "orderStatus");
      if (orderStatus?.ahllOrder?.length) {
        setGettingData(orderStatus.ahllOrder);
      }
      //================= Created ServiceByStatus Re usable Component named as ServiceByStatus  Ends ==============//
      // alert(JSON.stringify(gettingData));
      setLoading(false);
    } catch (error: any) {
      console.log(error.message);
    }
  };
  console.log(gettingData, "getting data");
  const paginationOrder = (e: any) => {
    let val = e.target.value;
    setPostPerPage(val);
  };

  const mapOrderDate = (orderDate: any) => {
    let ts: any = 1653554149;

    let ts_ms = ts * 1000;

    let date_ob = new Date(ts_ms);

    let year = date_ob.getFullYear();

    let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

    let date = ("0" + date_ob.getDate()).slice(-2);

    let dateg = year + "-" + month + "-" + date;
    return dateg;
  };

  useEffect(() => {
    if (loggedInUser?.decodedTokenInfo?.facility?.facilityId) getData();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  /*====================== Pagination Number Logic method Starts   ====================== */
  // Re usable Pagination code in ServiceByStatus Component this paginateIndex Function coming from ServieByStatus Component

  const currentPost = paginateIndex(currentPage, postPerPage, gettingData);
  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  //The Orginal Code ==>

  // let indexOfLastPost = currentPage * postPerPage;
  // let indexOfFirstPost = indexOfLastPost - postPerPage;
  // let currentPost = gettingData.slice(indexOfFirstPost, indexOfLastPost);

  /*====================== Pagination Number Logic method Ends   ====================== */
  console.log(gettingData, "current post");

  return (
    <>
      {loading && <p className="mt-4  bold h-8">Loading...</p>}

      <div className="flex flex-col min-w-full mt-4">
        <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <h3 className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              {billStatus == "open" ? <b>OPEN BILL LIST</b> : null}
              {billStatus == "cancelled" ? <b>Cancelled BILL LIST</b> : null}
              {billStatus == "closed" ? <b>Closed BILL LIST</b> : null}
              {billStatus == "finalized" ? <b>Finalized BILL LIST</b> : null}
            </h3>

            <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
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
                      OrderId
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      OrderDate
                    </th>

                    <th
                      scope="col"
                      className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Patient Name
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Mobile NO
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      OrderPrice
                    </th>
                    {/* <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Discount Amount
                    </th> */}

                    <th
                      colSpan={3}
                      className="px-6 py-3 text-center text-xs font-large text-gray-500 uppercase tracking-wider"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-200">
                  {currentPost
                    ? currentPost.map((contest: any, idx: any) => (
                        <tr key={idx}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {(currentPage - 1) * postPerPage + (idx + 1)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.orderId}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.openInfo?.openedAt
                              ? mapOrderDate(contest?.openInfo?.openedAt)
                              : ""}
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                            {contest?.customerInfo?.fullName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                            {contest?.customerInfo?.phone}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                            {contest?.totalAmount}
                          </td>
                          {/* <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-gray-900">
                            {contest?.discountAmount}
                          </td> */}

                          {billStatus == "closed" ? (
                            <td
                              onClick={() => {
                                Router.push({
                                  pathname: "/billing/reOpen",
                                  query: { orderId: contest?.orderId },
                                });
                              }}
                              className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                            >
                              <a
                                href="#"
                                className="text-indigo-600 hover:text-indigo-900"
                              >
                                ReOpen
                              </a>
                            </td>
                          ) : (
                            <td
                              className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                              onClick={() => {
                                Router.push({
                                  pathname: "/billing/AllComponentViewPage",
                                  query: { orderId: contest?.orderId },
                                });
                              }}
                            >
                              <a
                                href="#"
                                className="text-indigo-600 hover:text-indigo-900"
                              >
                                Edit
                              </a>
                            </td>
                          )}

                          <td
                            className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                            onClick={() => {
                              Router.push({
                                pathname: "/billing/viewBills",
                                query: { orderId: contest?.orderId },
                              });
                            }}
                          >
                            <a
                              href="#"
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              View
                            </a>
                          </td>
                          {billStatus == "closed" ? (
                            <td
                              className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                              onClick={() => {
                                Router.push({
                                  pathname: "/billing/billReciept",
                                  query: { orderId: contest?.orderId },
                                });
                              }}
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
                                  strokeWidth="2"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                  />
                                </svg>
                              </a>
                            </td>
                          ) : null}
                          <td></td>
                        </tr>
                      ))
                    : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-center ">
        {gettingData?.length >= 10 ? (
          <div className="flex">
            <Pagination
              postPerPage={postPerPage}
              totalPosts={gettingData.length}
              paginate={paginate}
            />
            {gettingData.length >= 15 ? (
              <select
                onChange={(e) => {
                  paginationOrder(e);
                }}
                className="mt-2 block z-10 dropdown-toggle  cursor-pointer bg-indigo-50 ml-8 justify-end  m-2  relative  items-center px-4  border text-sm font-medium pl-3 pr-10 py-2  bor  der-gray-300 focus:outline-none  sm:text-sm rounded-md"
              >
                <option value="10">10</option>
                <option value="15">15</option>
                <option value="20">20</option>
              </select>
            ) : null}
          </div>
        ) : (
          ""
        )}
      </div>
    </>
  );
}

export default OpenBill;
