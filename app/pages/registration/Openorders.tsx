import React, { useEffect, useState, useRef } from "react";
import moment from "moment";
import { useRouter } from "next/router";
import { dateNew } from "../../components/Billing/ReUsableFunctions";
import { useAppSelector } from "../../redux/hooks";
import {
  MedexOrderStatus,
  medexOrderStatusDisplayName,
  MedexOrderType,
  medexOrderTypeDisplayName,
} from "../../models/MedexOrder";
import Loader from "../../components/Billing/Loader";
import ordersService from "../../services/orders.service";

const Openorders = ({ medexUserId }: any) => {
  const router = useRouter();
  const pageSize = 10;
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentMedexUserId, setCurrentMedexUserId] = useState(medexUserId);
  const [Orderslist, setOrderslist] = useState<any>([]);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const observerOptions = {
    root: null,
    rootMargin: "0px",
    threshold: 1.0,
  };

  const handleObserver = (entries:any) => {
    const target = entries[0];
    if (target.isIntersecting) {
      fetchMoreOrders();
    }
  };

  const containerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, observerOptions);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      if (containerRef.current) {
        observer.unobserve(containerRef.current);
      }
    };
  }, [Orderslist,medexUserId,loggedInUser?.decodedTokenInfo?.facility?.facilityId]);


  useEffect(() => {
    setCurrentMedexUserId(medexUserId);
  }, [medexUserId]);
  
  const fetchMoreOrders = async () => {
    if (loading || !hasMore) {
      return;
    }

    setLoading(true);
    const nextPage = page + 1;

    try {
      const newOrdersResult = await ordersService.Getordersbyid({
        patientId: medexUserId,
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        page: nextPage,
      });

      const newOrders = newOrdersResult?.data?.ahllOrder;

      if (newOrders.length > 0) {
        setOrderslist((prevOrders:any) => [...prevOrders, ...newOrders]);
        setPage(nextPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      // Handle error...
    } finally {
      setLoading(false);
    }
  };

  const routeHandler = (contest: any) => {

    //console.log(JSON.stringify(contest));
    if (MedexOrderType.CORPORATE_AGREEMENT === contest.orderType) {
      router.push({
        pathname: "../billing/corporatebill",
        query: { orderId: contest?.orderId },
      });
    }

    if (MedexOrderType.RETAIL === contest.orderType) {

      router.push({
        pathname: "/billing/retailBill",
        query: { orderId: contest?.orderId },
      });

      // Router.push({
      //   pathname: "/billing/retailBill",
      //   query: { orderId: contest?.orderId },
      // },
      // );
    }
    if (MedexOrderType.CUSTOM === contest.orderType) {
      router.push({
        pathname: "../billing/viewCustomPage",
        query: { orderId: contest?.orderId },
      });
    }
  };

  const isFloat = (num: number) => {
    return typeof num === "number" && !Number.isInteger(num);
  };

  return (
    <>
      {loading ? (
        <Loader open={loading} setOpen={setLoading} />
      ) : (
        <div className="pt-6 py-5">
          <div className="md:rounded-lg -mt-[17px] max-h-[25rem] overflow-y-scroll" ref={containerRef}>
            <table className="w-full divide-y divide-gray-200 bg-white shadow ring-1 ring-black ring-opacity-5 mb-6">
              <thead className="bg-gray-100">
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
                    className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Order ID
                  </th>
                  <th
                    scope="col"
                    className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Bill No
                  </th>
                  <th
                    scope="col"
                    className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Total Amount (in Rs.)
                  </th>
                  <th
                    scope="col"
                    className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Net Amount (in Rs.)
                  </th>
                  <th
                    scope="col"
                    className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Order Type
                  </th>
                  <th
                    scope="col"
                    className="text-left px-14 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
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
                {Orderslist.sort()?.map((OpenOrdersData: any, idx: any) => (
                  <tr key={idx}>
                    <>
                      <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                        {idx + 1}
                      </td>
                      <td className="text-left px-6 py-4 text-sm font-medium text-gray-500 whitespace-nowrap">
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
                        {OpenOrdersData?.orderBillId}
                      </td>
                      <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                        {isFloat(OpenOrdersData?.totalAmount)
                          ? Number(OpenOrdersData?.totalAmount).toFixed(2)
                          : OpenOrdersData?.totalAmount + '.00'}
                      </td>
                      <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                        {OpenOrdersData?.totalAfterDiscount ?
                          isFloat(OpenOrdersData?.totalAfterDiscount)
                            ? Number(OpenOrdersData?.totalAfterDiscount).toFixed(2)
                            : OpenOrdersData?.totalAfterDiscount + '.00'
                          : isFloat(OpenOrdersData?.totalAmount)
                            ? Number(OpenOrdersData?.totalAmount).toFixed(2)
                            : OpenOrdersData?.totalAmount + '.00'}
                      </td>
                      <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                        {medexOrderTypeDisplayName(OpenOrdersData.orderType)}
                      </td>
                      <td className="text-center w-20 px-14 py-4 whitespace-nowrap text-sm text-gray-500">
                        <p
                          className={
                            OpenOrdersData?.status === MedexOrderStatus?.OPEN
                              ? "bg-openStatus text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                              : OpenOrdersData?.status === MedexOrderStatus?.PENDING
                                ? "bg-pendingStatus text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                : OpenOrdersData?.status === MedexOrderStatus?.CLOSED
                                  ? "bg-closedStatus text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                  : OpenOrdersData?.status === MedexOrderStatus?.CANCELLED
                                    ? "bg-cancelledStatus text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                    : OpenOrdersData?.status ===
                                      MedexOrderStatus?.CANCELLATION_IN_PROGRESS
                                      ? "bg-cancelledStatus text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                      : OpenOrdersData?.status ===
                                        MedexOrderStatus?.VALUE_TRANSFER_APPROVAL_PENDING
                                        ? "bg-valueTransferStatus text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                        : OpenOrdersData?.status === MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER
                                          ? "bg-cancelledStatus text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                          : "bg-valueTransferStatus text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                          }
                        >
                          {medexOrderStatusDisplayName(OpenOrdersData?.status)}
                        </p>
                      </td>
                      <td className="text-left px-6 py-4 text-sm font-medium text-cyan-500">
                        <div className="space-x-3 space-y-3">
                          <div
                            className="relative before:z-10 before:absolute before:-left-[1rem] before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/4 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:-left-[1px] after:-top-3 after:h-0 after:w-0 after:-translate-x-1/4 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip="Open order"
                          >
                            <button
                              className="text-indigo-600 "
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
                          </div>
                        </div>
                      </td>
                    </>
                  </tr>
                ))}
                {Orderslist.length === 0 ? (
                  <tr>
                    {" "}
                    <td
                      className="px-6 py-4 text-sm font-medium text-500 text-start"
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
