//@ts-nocheck
import Link from "next/link";
import { useEffect, useState } from "react";
import Router from "next/router";
import { MedexOrderStatus, medexOrderStatusDisplayName, MedexOrderType } from "../../models/MedexOrder";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
//import {MedexOrderStatus} from "../../models/MedexOrder";

const RecentOrders = () => {
  const [ordersData, setOrdersData] = useState([]);

  let currentTimeStamp = Math.floor(new Date().getTime() / 1000);
  let date = new Date();
  date.setHours(0, 0, 0, 0);
  let startTimeStamp = date / 1000;

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  // console.log( loggedInUser?.facilites?.facilityId
  //   ? loggedInUser?.facilites?.facilityId
  //   : loggedInUser?.decodedTokenInfo?.facility?.facilityId, "loggedInUser");
  const callAPI = async () => {
    let dt: any = [];
    // const res = await axios.get(
    //   `https://orders.play.medeintegra.dev/orders/list?facilityId=medex_facility|b1963db5-d48a-4206-9b0c-3b584198edc2&startEpoch=${startTimeStamp}&endEpoch=${currentTimeStamp}`
    // );
    if(loggedInUser?.decodedTokenInfo?.facility?.facilityId === undefined){
      return
    }else{
      const res = await ordersService.getOrderList(
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
         startTimeStamp,
         currentTimeStamp
       );
      //  dt = res?.data?.orders;
      //  const filtered = dt?.filter(
      //    (order) =>
      //      order?.openInfo?.openedAt <= currentTimeStamp &&
      //      order?.openInfo?.openedAt >= startTimeStamp
      //  );
      // console.log(res?.data?.orders,"res?.data?.orders")
       const top =res?.data?.orders.sort((a, b) => b?.metaInfo?.updatedAt - a?.metaInfo?.updatedAt);// filtered.sort();
    // console.log('abc',top)
    let arr = [];
    for (let i = 0; i < 6; i++) {
      if (top[i]) arr.push(top[i]);
    }
    setOrdersData(arr);
    }
   
    
    
    // console.log('xyz',arr)
    // console.log(arr, "order data in func");
  };

  // console.log("order data", ordersData);

  useEffect(() => {
    callAPI();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId
  ]);

  const routeHandler = (contest) => {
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
    <section aria-labelledby="recent-hires-title">
      <div className="rounded-lg bg-white overflow-hidden border">
        <div className="p-6">
          <h2
            className="text-base font-medium text-gray-900"
            id="recent-hires-title"
          >
            Recent Billing
          </h2>

          <div className="flow-root mt-6">
            <ul role="list" className="-my-5 divide-y divide-gray-200">
              {ordersData
                ? ordersData?.map((res: any, idx: any) => (
                  <li key={idx} className="py-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {res?.customerInfo?.fullName}
                        </p>
                        <p className="text-sm text-gray-500 capitalize truncate">
                          {res?.orderType} | INR {res?.totalAmount}
                        </p>
                      </div>
                      <a
                        onClick={(e) => routeHandler(res)}
                        // onClick={() => {
                        //     Router.push({
                        //         pathname: "/billing/openBill",
                        //         query: {orderId: res?.orderId},
                        //     });
                        // }}
                        className={
                          res?.status === MedexOrderStatus.OPEN
                            ? " cursor-pointer bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                            : res?.status === MedexOrderStatus.PENDING
                              ? " cursor-pointer bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                              : res?.status === MedexOrderStatus.CLOSED
                                ? " cursor-pointer bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                : res?.status ===
                                  MedexOrderStatus.CANCELLED
                                  ? " cursor-pointer bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                  : res?.status ===
                                    MedexOrderStatus.CANCELLATION_IN_PROGRESS
                                    ? " cursor-pointer bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                    : " cursor-pointer bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                        }
                      >
                        {/* {res?.status} */}
                        {res?.status
                          ? res?.status === ""
                            ? MedexOrderStatus.OPEN
                            : medexOrderStatusDisplayName(res?.status)
                            // : res?.status
                          : MedexOrderStatus.NEW}
                      </a>
                    </div>
                  </li>
                ))
                : null}
            </ul>
          </div>
          <div className="mt-6">
            <Link href={{ pathname: "/billing/openBill" }}>
              <a className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                View all
              </a>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RecentOrders;
