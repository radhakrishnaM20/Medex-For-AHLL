import { NextPage } from "next";
import OPOrdersInfo from "../../services/OPordersinfo.service";
import moment from "moment";
import React, { Fragment, useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import { dateNew } from "../../components/Billing/ReUsableFunctions";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import OrdersList from "../../components/Billing/OrdersList";
const Openorders: NextPage = () => {
  const [Orderslist, setOrderslist] = useState<any>([]);
  const router = useRouter();

  //code for getordersbypatient id
  const Ordersbyid = async () => {
    let data = {
      patientId: router.query.appuserid,
      facilityId: localStorage.getItem("facilityId"),
    };
    const ordersResult = await OPOrdersInfo.Getordersbyid(data);
    setOrderslist(
      ordersResult?.data?.ahllOrder.sort((a: any, b: any) =>
        b.status.localeCompare(a.status)
      )
    );

    console.log(ordersResult?.data?.ahllOrder,"result of api");
  };
  // console.log(OrdersList,"api data in open order")
  useEffect(() => {
    Ordersbyid();
  }, [router]);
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
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Sno
                      </th>
                      {/* <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Visit ID
                                            </th> */}
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Order ID
                      </th>
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                      >
                        Date / Time
                      </th>
                      {/* <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Service Group
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Service sub Group
                      </th> */}
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Amount (in Rs.)
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Order Type
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Status
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Orderslist.sort()?.map((OpenOrdersData: any, idx: any) => (
                      <tr key={idx}>
                        <>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            {idx + 1}
                          </td>
                          {/* <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                                {OpenOrdersData?.visitId}
                                                            </td> */}
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            {OpenOrdersData?.orderDisplayId}
                          </td>
                          <td className="px-2 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">
                            {dateNew(OpenOrdersData?.metaInfo?.createdAt)}
                            <br />
                            {moment(
                              new Date(
                                OpenOrdersData?.metaInfo?.createdAt * 1000
                              )
                            )
                              .utc(true)
                              .format("hh:mm:ss")}
                          </td>
                          {/* <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            {
                              OpenOrdersData?.lineItems?.[0]
                                ?.group?.groupName
                            }
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            {
                              OpenOrdersData?.lineItems?.[0]
                                ?.subGroup?.subGroupName
                            }
                          </td> */}
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            {OpenOrdersData?.totalAmount}
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900 text-center">
                            {
                              OpenOrdersData.orderType
                            }
                          </td>

                          
                          <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                            <p
                              className={
                                OpenOrdersData.status === MedexOrderStatus.OPEN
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

                          <td className="px-6 py-4 text-sm font-medium text-cyan-500">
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
                    ))}
                    {Orderslist.length === 0 ? (
                      <tr>
                        {" "}
                        <td
                          className="px-6 py-4 text-sm font-medium text-500 text-center"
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
    </>
  );
};
export default Openorders;
