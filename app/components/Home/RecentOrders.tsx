//@ts-nocheck
import Link from "next/link";
import { useEffect, useState } from "react";
import Router from "next/router";
import { Bar } from 'react-chartjs-2';
import { dateNew } from "../Billing/ReUsableFunctions";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { MedexOrderStatus, medexOrderStatusDisplayName, MedexOrderType } from "../../models/MedexOrder";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import StatusBadge from "../../common/Status/StatusBadge";
//import {MedexOrderStatus} from "../../models/MedexOrder";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const RecentOrders = () => {
  const [ordersData, setOrdersData] = useState([]);

  const data = {
    labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    datasets: [
      {
        label: 'My First dataset',
        backgroundColor: 'rgba(75,192,192,0.4)',
        borderColor: 'rgba(75,192,192,1)',
        borderWidth: 1,
        barThickness: 5, // Slim bar thickness
        data: [10, 59, 80, 81, 56, 55, 40],
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
      },
    },
    scales: {
      x: {
        grid: {
          display: true,
        },
      },
      y: {
        grid: {
          display: true,
        },
        beginAtZero: true,
      },
    },
  };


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
    if (loggedInUser?.decodedTokenInfo?.facility?.facilityId === undefined) {
      return
    } else {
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
      console.log(res?.data?.orders, "res?.data?.orders")
      const top = res?.data?.orders.sort((a, b) => b?.metaInfo?.updatedAt - a?.metaInfo?.updatedAt);// filtered.sort();
      // console.log('abc',top)
      let arr = [];
      for (let i = 0; i < 6; i++) {
        if (top[i]) arr.push(top[i]);
      }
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
    <>
      <div className="flex shadow-lg">
        <div className="flex w-[80%] bg-white overflow-hidden">
          <div className="p-4 w-96 h-96"> {/* Adjust height here */}
            <Bar data={data} options={options} height={350} /> {/* Adjust height here */}
          </div>
          <div className="p-6 w-full">
            <h2
              className="text-base font-medium text-gray-900"
              id="recent-hires-title"
            >
              Billing Information
            </h2>

            <div className="flow-root mt-6">
              <ul role="list" className="-my-5 divide-y divide-gray-200">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="font-bold text-sm text-secondary-500">Customer Name</th>
                      <th className="font-bold text-sm text-secondary-500">Bill Date</th>
                      <th className="font-bold text-sm text-secondary-500">Amount</th>
                      <th className="font-bold text-sm text-secondary-500">Status</th>
                    </tr>
                  </thead>
                  <tr>
                    <td colSpan="4">
                      <hr />
                    </td>
                  </tr>
                  <tbody>
                    {ordersData && ordersData.map((res, idx) => (
                      <tr key={idx}>
                        <td className="text-sm text-center pt-4 text-gray-500 capitalize">
                          {res?.customerInfo?.fullName}
                        </td>
                        <td className="text-sm text-center pt-4 text-gray-500">
                          {dateNew(res?.openInfo?.openedAt)}
                        </td>
                        <td className="text-sm text-center pt-4 text-gray-500">
                          INR {res?.totalAmount}
                        </td>
                        <td className="text-center pt-4">
                          <a
                            onClick={(e) => routeHandler(res)}
                            className={
                              res?.status === MedexOrderStatus.OPEN
                                ? "cursor-pointer bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                : res?.status === MedexOrderStatus.PENDING
                                  ? "cursor-pointer bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                  : res?.status === MedexOrderStatus.CLOSED
                                    ? "cursor-pointer bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                    : res?.status === MedexOrderStatus.CANCELLED
                                      ? "cursor-pointer bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                      : res?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS
                                        ? "cursor-pointer bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                        : "cursor-pointer bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                            }
                          >
                            {res?.status
                              ? res?.status === ""
                                ? MedexOrderStatus.OPEN
                                : medexOrderStatusDisplayName(res?.status)
                              : MedexOrderStatus.NEW}
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
        <div className="justify-start w-80">
          <div className="block relative p-4 h-44 rounded shadow-md ml-4" style={{backgroundColor: "#42a5f5"}}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-14">
              <rect x="0" y="0" width="24" height="24" fill="#42a5f5" />
              <rect x="0.5" y="0.5" width="23" height="23" stroke="#42a5f5" strokeWidth="1.5" fill="none" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" stroke="white" />
            </svg>
            <div className="mt-4">
              <span className="text-white text-base text-lg leading-tight font-medium mb-2">
                EMR Studio
              </span>
            </div>
          </div>
          <br />
          <div className="block relative p-4 h-44 rounded shadow-md ml-4" style={{backgroundColor:"#66bb6a"}}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-14">
              <rect x="0" y="0" width="24" height="24" fill="#66bb6a" />
              <rect x="0.5" y="0.5" width="23" height="23" stroke="#66bb6a" strokeWidth="1.5" fill="none" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" stroke="white" />
            </svg>
            <div className="mt-4">
              <span className="text-white text-base text-lg leading-tight font-medium mb-2">
                EMR Strapi
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RecentOrders;
