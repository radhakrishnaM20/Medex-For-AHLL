//@ts-nocheck
import Link from "next/link";
import { useEffect, useState } from "react";
import Router from "next/router";
import { MedexOrderStatus, medexOrderStatusDisplayName, MedexOrderType } from "../../models/MedexOrder";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import leadsService from "../../services/lead.service";
//import {MedexOrderStatus} from "../../models/MedexOrder";

const RecentLeads = () => {
  const [leadsData, setLeadsData] = useState([]);

  let currentTimeStamp = Math.floor(new Date().getTime() / 1000);
  let date = new Date();
  date.setHours(0, 0, 0, 0);
  let startTimeStamp = date / 1000;

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const callAPI = async () => {
    let dt: any = [];
  
    if(loggedInUser?.decodedTokenInfo?.facility?.facilityId === undefined){
      return
    }else{
        const res = await leadsService.leadsList(`facilityId=${loggedInUser?.decodedTokenInfo?.facility?.facilityId}`)

       dt = res?.data?.leads;
       const filtered = dt.filter(
         (order) =>
           order?.metaInfo?.createdAt <= currentTimeStamp &&
           order?.metaInfo?.createdAt >= startTimeStamp
       );
       const top = filtered.sort();
      //  console.log(top,filtered,dt,`leadsrecent`)
    // console.log('abc',top)
    let arr = [];
    for (let i = 0; i < 6; i++) {
      if (top[i]) arr.push(top[i]);
    }
    setLeadsData(arr);
    }
   
    
    
    // console.log('xyz',arr)
    // console.log(arr, "order data in func");
  };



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
            Recent Leads
          </h2>

          <div className="flow-root mt-6">
            <ul role="list" className="-my-5 divide-y divide-gray-200">
              {leadsData
                ? leadsData.map((res: any, idx: any) => (
                  <li key={idx} className="py-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {res?.customerInfo?.fullName}
                        </p>
                        <p className="text-sm text-gray-500 capitalize truncate">
                          {/* {res?.orderType} | INR {res?.totalAmount} */}
                        </p>
                      </div>
                      <a
                        // onClick={(e) => routeHandler(res)}
                        // onClick={() => {
                        //     Router.push({
                        //         pathname: "/billing/openBill",
                        //         query: {orderId: res?.orderId},
                        //     });
                        // }}
                        className={" cursor-pointer bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"}
                      >
                        {/* {res?.status} */}
                        {res?.leadStatus}
                      </a>
                    </div>
                  </li>
                ))
                : null}
            </ul>
          </div>
          <div className="mt-6">
            <Link href={{ pathname: "/leads/dashboard" }}>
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

export default RecentLeads;
