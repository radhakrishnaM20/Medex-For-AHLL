import { NextPage } from "next";
import OPOrdersInfo from "../../services/OPordersinfo.service";
import moment from "moment";
import React, { Fragment, useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import { dateNew } from "../../components/Billing/ReUsableFunctions";
import { useAppSelector } from "../../redux/hooks";

import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import Loader from "../../components/Billing/Loader";
import OrdersList from "../../components/Billing/OrdersList";

const Openorders = ({ medexUserId }: any) => {
  const [Orderslist, setOrderslist] = useState<any>([]);
  const [loading, setLoading] = useState(false);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  //code for getordersbypatient id
  const Ordersbyid = async () => {
    setLoading(true);

    let data = {
      patientId: medexUserId,
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    };
    console.log(data, "data passing");
    const ordersResult = await OPOrdersInfo.Getordersbyid(data);
    setOrderslist(
      ordersResult?.data?.ahllOrder.sort((a: any, b: any) =>
        b.date - (a.date)
      )
    );
    setLoading(false);
    console.log(ordersResult?.data?.ahllOrder, "result of api");
  };
  // console.log(OrdersList,"api data in open order")
  useEffect(() => {
    Ordersbyid();
  }, [medexUserId, loggedInUser?.decodedTokenInfo?.facility?.facilityId]);
  const showVisitDetails = async (visitId: any) => {
    Router.push("../billing/AllComponentViewPage?orderId=" + visitId);
  };
  const routeHandler = (contest: any) => {
    //console.log(JSON.stringify(contest));
    if (MedexOrderType.CORPORATE_AGREEMENT === contest.orderType) {
      Router.push({
        pathname: "../billing/corporatebill",
        query: { orderId: contest?.orderId },
      });
    }

    if (MedexOrderType.RETAIL === contest.orderType) {
      Router.push({
        pathname: "/billing/retailBill",
        query: { orderId: contest?.orderId },
      });
    }
    if (MedexOrderType.CUSTOM === contest.orderType) {
      Router.push({
        pathname: "../billing/viewCustomPage",
        query: { orderId: contest?.orderId },
      });
    }
  };

  return (
    <>
      {loading ? (
        <Loader open={loading} setOpen={setLoading} />
      ) : (
        <div className="overflow-hidden">
          <div className="px-2 py-5 sm:px-3 h-screen">
            <div
              className="-my-2 overflow-x-auto"
              style={{ maxHeight: "500px" }}
            >
              <div className="inline-block min-w-full py-2 align-middle md:px-1">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg ">
                  <table className=" divide-y divide-gray-200 bg-white">
                    <thead className="bg-white">
                      <tr>
                        <th
                          scope="col"
                          className="px-5 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Sno
                        </th>
                        <th
                          scope="col"
                          className="px-5 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Date / Time
                        </th>
                        <th
                          scope="col"
                          className="px-5 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider "
                        >
                          Order ID 
                        </th>
                        <th
                          scope="col"
                          className="px-5 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Amount (in Rs.)
                        </th>
                        <th
                          scope="col"
                          className="px-5 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Order Type
                        </th>
                        <th
                          scope="col"
                          className="px-5 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Status
                        </th>
                        <th
                          scope="col"
                          className="px-5 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {Orderslist.sort()?.map(
                        (OpenOrdersData: any, idx: any) => (
                          <tr key={idx}>
                            <>
                              <td className="px-5 py-4 text-sm text-center font-medium text-gray-900">
                                {idx + 1}
                              </td>
                              
                              <td className="px-5 py-4 w-2 ml-2 text-center text-sm font-medium text-gray-900 whitespace-nowrap">
                              <div className="flex space-x-4">
                              <div>
                                     
                               {dateNew(OpenOrdersData?.metaInfo?.createdAt)} 
                              
                               </div> 
                                <div>
                                {moment(
                                  new Date(
                                    OpenOrdersData?.metaInfo?.createdAt * 1000
                                  )
                                )
                                  .utc(true)
                                  .format("hh:mm:ss A")}
                                  </div>
                                  </div> 
                              </td>
                              <td className="px-5 py-4 text-sm text-center font-medium text-gray-900">
                                {OpenOrdersData?.orderDisplayId}
                              </td>

                              <td className="px-5 py-4 text-sm text-center font-medium text-gray-900">
                                {OpenOrdersData?.totalAmount}
                              </td>
                              <td className="px-5 py-4 text-sm  font-medium text-gray-900 text-center">
                                {OpenOrdersData.orderType}
                              </td>

                              <td className="px-5 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                                <p
                                  className={
                                    OpenOrdersData.status ===
                                    MedexOrderStatus.OPEN
                                      ? "flex-shrink-0 px-2 py-0.5 text-green-800 text-lg font-medium bg-green-100 rounded-full"
                                      : OpenOrdersData.status ===
                                        MedexOrderStatus.CLOSED
                                      ? "flex-shrink-0 px-2 py-0.5 text-blue-800 text-lg font-medium bg-blue-100 rounded-full"
                                      : "flex-shrink-0 px-2 py-0.5 text-red-800 text-lg font-medium bg-red-200 rounded-full"
                                  }
                                >
                                  {OpenOrdersData?.status}
                                </p>
                              </td>

                              <td className="px-5 py-4 text-sm text-center font-medium text-cyan-500">
                                <button
                                  className="mr-2 text-indigo-600 "
                                  onClick={(e) => routeHandler(OpenOrdersData)}
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M17 14v6m-3-3h6M6 10h2a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2zm10 0h2a2 2 0 002-2V6a2 2 0 00-2-2h-2a2 2 0 00-2 2v2a2 2 0 002 2zM6 20h2a2 2 0 002-2v-2a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z"
                                    />
                                  </svg>
                                </button>
                              </td>
                            </>
                          </tr>
                        )
                      )}
                      {Orderslist.length === 0 ? (
                        <tr>
                          {" "}
                          <td
                            className="px-5 py-4 text-sm font-medium text-500 text-center"
                            colSpan={6}
                          >
                            No Orders Found
                          </td>{" "}
                        </tr>
                      ) : (
                        ""
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
export default Openorders;
