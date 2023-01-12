
import moment from "moment";
import React, { Fragment, useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import { dateNew } from "../../components/Billing/ReUsableFunctions";
import { useAppSelector } from "../../redux/hooks";

import {
  MedexOrderStatus,
  medexOrderStatusDisplayName,
  MedexOrderType,
  medexOrderTypeDisplayName
} from "../../models/MedexOrder";
import Loader from "../../components/Billing/Loader";
import ordersService from "../../services/orders.service";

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
    const ordersResult = await ordersService.Getordersbyid(data);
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
        <div className="h-screen overflow-y-scroll px-2 py-5 sm:px-3">
          <div className="h-screen overflow-y-scroll md:rounded-lg -mt-[17px]">
            <table className="w-full divide-y divide-gray-200 bg-white shadow ring-1 ring-black ring-opacity-5">
              <thead className="table-fixed bg-gray-100">
              <tr>
                <th
                    scope="col"
                    className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Sno
                </th>
                <th
                    scope="col"
                    className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Date / Time
                </th>
                <th
                    scope="col"
                    className="text-left px-2 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Order ID
                </th>
                <th
                    scope="col"
                    className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Amount (in Rs.)
                </th>
                <th
                    scope="col"
                    className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Order Type
                </th>
                <th
                    scope="col"
                    className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Status
                </th>
                <th
                    scope="col"
                    className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Actions
                </th>
              </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
              {Orderslist.sort()?.map(
                  (OpenOrdersData: any, idx: any) => (
                      <tr key={idx}>
                        <>
                          <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                            {idx + 1}
                          </td>
                          <td className="text-left px-6 py-4 w-20 text-sm font-medium text-gray-500 whitespace-nowrap">
                            <div className="flex space-x-2">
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
                          <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                            {OpenOrdersData?.orderDisplayId}
                          </td>
                          <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                            {OpenOrdersData?.totalAmount}
                          </td>
                          <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                            {medexOrderTypeDisplayName(OpenOrdersData.orderType)}
                          </td>
                          <td className="text-center w-20 px-14 py-4 whitespace-nowrap text-sm text-gray-500">
                            <p
                                className={
                                  OpenOrdersData.status ===
                                  MedexOrderStatus.OPEN
                                      ? "flex-shrink-0 px-2 py-0.5 text-green-800 text-md font-medium bg-green-100 rounded-full"
                                      : OpenOrdersData.status ===
                                      MedexOrderStatus.CLOSED
                                          ? "flex-shrink-0 px-2 py-0.5 text-blue-800 text-md  font-medium bg-blue-100 rounded-full"
                                          : "flex-shrink-0 px-2 py-0.5 text-red-800 text-md font-medium bg-red-200 rounded-full"
                                }
                            >
                              {medexOrderStatusDisplayName(OpenOrdersData?.status)}
                            </p>
                          </td>
                          <td className="text-left px-6 py-4 text-sm font-medium text-cyan-500">
                            <button
                                className="mr-2 text-indigo-600 "
                                onClick={(e) => routeHandler(OpenOrdersData)}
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
      )}
    </>
  );
};
export default Openorders;
