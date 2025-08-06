//@ts-nocheck
import Link from "next/link";
import { useEffect, useState } from "react";
import Router from "next/router";
import { MedexOrderStatus, medexOrderStatusDisplayName, MedexOrderType } from "../../models/MedexOrder";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import leadsService from "../../services/lead.service";
import moment from "moment";
import { formatUnixToDDMMYYYYWithTime } from "../../utilities/commons";
import { Badge } from "antd";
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

    if (loggedInUser?.decodedTokenInfo?.facility?.facilityId === undefined) {
      return
    } else {
      const res = await leadsService.leadsList({ from: moment(new Date()).startOf('day').unix(), to: moment(new Date()).endOf('day').unix(), limit: 5, facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId })

      dt = res?.data?.leads?.list;
      if (dt?.length) {
        const filtered = dt?.filter(
          (order) =>
            order?.metaInfo?.createdAt <= currentTimeStamp &&
            order?.metaInfo?.createdAt >= startTimeStamp
        );
        const top = filtered.sort();
        let arr = [];
        for (let i = 0; i < 6; i++) {
          if (top[i]) arr.push(top[i]);
        }
        setLeadsData(arr);
      }
     
    }
  };



  useEffect(() => {
    callAPI();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId
  ]);

  const routeHandler = (contest) => {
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
        <div className="p-4 flex flex-col gap-2">
          <h2
            className="text-base font-medium text-gray-900 m-0"
            id="recent-hires-title"
          >
            Recent Leads
          </h2>

          <div className="flow-root mt-3">
            <ul role="list" className="-my-5 divide-y divide-gray-200">
              {leadsData
                ? leadsData?.map((res: any, idx: any) => (
                  <li key={idx} className="py-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex-1 items-center min-w-0">
                        <p className="text-sm flex flex-col font-medium text-gray-900 truncate m-0">
                          {res?.customerInfo?.fullName}
                          <small className="font-normal">{formatUnixToDDMMYYYYWithTime(res?.preferedTime)}</small>
                        </p>
                      </div>
                      {
                        res?.leadStatus === 'CREATED' ? <Badge text={"Created"} color="green" className="bg-green-50 border-green-500 rounded-md px-2 border-2" />
                          : <Badge text={"Converted"} color="blue" className="bg-blue-50 border-blue-500 rounded-md px-2 border-2" />
                      }
                      {/* <a
                        // onClick={(e) => routeHandler(res)}
                        // onClick={() => {
                        //     Router.push({
                        //         pathname: "/billing/openBill",
                        //         query: {orderId: res?.orderId},
                        //     });
                        // }}
                        className={" cursor-pointer bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"}
                      > */}
                      {/* {res?.status} */}
                      {/* {res?.leadStatus} */}
                      {/* </a> */}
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
