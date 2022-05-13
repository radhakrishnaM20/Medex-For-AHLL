import React, { useCallback } from "react";
import Router from "next/router";
import { useEffect, useState } from "react";
import Pagination from "./Pagination";
import { useAppSelector } from "../../redux/hooks";
import { getServiceStatus, paginateIndex } from './ReUsableFunctions';


function CancelledBill() {
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [postPerPage, setPostPerPage] = useState(10);
  const [gettingData, setGettingData] = useState<any>([]);
  const [facilityID, setFacilityID] = useState("");


  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  /*====================== Get Orders By Status  Starts ====================== */

  const getData =useCallback(async () => {
    setFacilityID(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    try {
      setLoading(true);

      //================= Created ServiceByStatus Re usable Component named as ServiceByStatus  start ==============//
      const orderStatus = await getServiceStatus("cancelled", loggedInUser?.decodedTokenInfo?.facility?.facilityId);
      setGettingData(orderStatus?.ahllOrder);
      //================= Created ServiceByStatus Re usable Component named as ServiceByStatus  Ends ==============//
      setLoading(false);
    } catch (error: any) {
      console.log(error.message);
    }
  },[loggedInUser?.decodedTokenInfo?.facility?.facilityId]);
  /*====================== Get Orders By Staus  Ends ====================== */


  /*====================== Get Pagination Vaule Starts ====================== */
  const paginationOrder = (e: any) => {
    let val = e.target.value;
    setPostPerPage(val);
  };
  /*====================== Get Pagination Vaule Ends ====================== */


  /*====================== Get Order Data method starts  ====================== */
  const mapOrderDate = (orderDate: any) => {
    let ts: any = orderDate;

    let ts_ms = ts * 1000;

    let date_ob = new Date(ts_ms);

    let year = date_ob.getFullYear();

    let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

    let date = ("0" + date_ob.getDate()).slice(-2);

    let dateg = year + "-" + month + "-" + date;
    return dateg;
  };
  /*====================== Get Order Data method Ends  ====================== */

  useEffect(() => {
    getData();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId , getData]);


  /*====================== Pagination Number Logic method Starts   ====================== */
  // Re usable Pagination code in ServiceByStatus Component this paginateIndex Function coming from ServieByStatus Component 

  const currentPost = paginateIndex(currentPage, postPerPage, gettingData);
  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);
  /*====================== Pagination Number Logic method Ends   ====================== */

  return (
    <>
      {loading && <p className="mt-4  bold h-8">Loading</p>}
      <div className="flex flex-col min-w-full mt-4">
        <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <h3 className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <b>Cancelled Bill List</b>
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
                      className="px-6 py-3  text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Patient Name
                    </th>

                    <th
                      scope="col"
                      className="px-6 py-3  text-xs text-center font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Mobile No
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      OrderPrice
                    </th>
                    <th
                      colSpan={2}
                      className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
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
                          {mapOrderDate(contest?.orderDate)}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {contest?.patientDetails[0]?.patientName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {contest?.patientDetails[0]?.mobileNo}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {contest?.TotalPrice}
                        </td>
                        <td
                          onClick={() => {
                            Router.push({
                              pathname: "/billing/AllComponentViewPage",
                              query: { orderId: contest?.orderId },
                            });
                          }}
                          className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                        >
                          <a
                            href="#"
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Edit
                          </a>
                        </td>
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
        {gettingData.length >= 10 ? (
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

export default CancelledBill;
