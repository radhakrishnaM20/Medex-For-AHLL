//@ts-nocheck
import axios from "axios";
import Link from "next/link";
import {useEffect, useState} from "react";
import Router from "next/router";
import { MedexOrderType } from "../../models/MedexOrder";


const RecentOrders = () => {
    const [ordersData, setOrdersData] = useState([]);

    let currentTimeStamp = Math.floor(new Date().getTime() / 1000);
    let date = new Date()
    date.setHours(0, 0, 0, 0)
    let startTimeStamp = date / 1000;


    // console.log("start time stamp", startTimeStamp);


    const callAPI = async () => {
        let openOrder: any = []
        const res = await axios.get(`https://orders.play.medeintegra.dev/orders/list?facilityId=medex_facility|b1963db5-d48a-4206-9b0c-3b584198edc2&startEpoch=${startTimeStamp}&endEpoch=${currentTimeStamp}`);
        // console.log("API data",res?.data?.orders);
        const dt = res?.data?.orders;
        const filtered = dt.filter((order) => order?.openInfo?.openedAt <= currentTimeStamp && order?.openInfo?.openedAt >= startTimeStamp)
        const top = filtered.sort()
        // console.log('abc',top)
        let arr = []
        for (let i = 0; i < 6; i++) {
            if(top[i]) arr.push(top[i])
        }
        setOrdersData(arr)
        // console.log('xyz',arr)

    };
    // console.log("order data",ordersData )

    useEffect(() => {
        callAPI()
    }, [])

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
            <div className="rounded-lg bg-white overflow-hidden shadow">
                <div className="p-6">
                    <h2 className="text-base font-medium text-gray-900" id="recent-hires-title">
                        Recent Billing
                    </h2>

                    <div className="flow-root mt-6">

                        <ul role="list" className="-my-5 divide-y divide-gray-200">
                            {ordersData ? ordersData.map((res: any, idx: any) => (
                                    <li key={idx} className="py-4">
                                        <div className="flex items-center space-x-4">

                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">{res?.customerInfo?.fullName}</p>
                                                <p className="text-sm text-gray-500 capitalize truncate">{res?.orderType} | INR {res?.totalAmount}</p>
                                            </div>
                                            <a onClick={(e)=>routeHandler(res)}
                                                // onClick={() => {
                                                //     Router.push({
                                                //         pathname: "/billing/openBill",
                                                //         query: {orderId: res?.orderId},
                                                //     });
                                                // }}
                                                className=
                                                    {res?.status === "open" ? "cursor-pointer flex-shrink-0 px-4 py-2 text-green-800 text-sm font-medium bg-green-100 rounded-full"
                                                        : res?.status === "closed" ? "cursor-pointer flex-shrink-0 px-4 py-2 text-blue-800 text-sm font-medium bg-blue-100 rounded-full"
                                                            : "cursor-pointer inline-flex items-center shadow-sm px-2.5 py-0.5 border border-gray-300 text-sm leading-5 font-medium rounded-full text-gray-700 bg-white hover:bg-gray-50"
                                                    }
                                            >
                                                {res?.status}
                                            </a>
                                            {/*<div>*/}
                                            {/*    <a*/}
                                            {/*        onClick={() => {*/}
                                            {/*            Router.push({*/}
                                            {/*                pathname: "/billing/viewBills",*/}
                                            {/*                query: {orderId: res?.orderId},*/}
                                            {/*            });*/}
                                            {/*        }}*/}
                                            {/*        className="inline-flex items-center shadow-sm px-2.5 py-0.5 border border-gray-300 text-sm leading-5 font-medium rounded-full text-gray-700 bg-white hover:bg-gray-50"*/}
                                            {/*    >*/}
                                            {/*        View*/}
                                            {/*    </a>*/}
                                            {/*</div>*/}
                                        </div>
                                    </li>))
                                : null}
                        </ul>
                    </div>
                    <div className="mt-6">
                        <Link href={{pathname: '/billing/openBill',}}>
                            <a
                                className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                            >
                                View all
                            </a></Link>


                    </div>
                </div>
            </div>
        </section>)
}

export default RecentOrders
