import Link from "next/link";
import { useEffect, useState } from "react";
import { MedexOrderType } from "../../models/MedexOrder";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import StatusBadge from "../../common/Status/StatusBadge";
import moment from "moment";
import { Statistic } from "antd";

const RecentOrders = () => {
  const [ordersData, setOrdersData] = useState<any[]>([]);

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const callAPI = async () => {
    let dt: any = [];
    if (loggedInUser?.decodedTokenInfo?.facility?.facilityId === undefined) {
      return;
    } else {
      const res = await ordersService.getOrdersFromDashboard({
        limit: 5,
        myOrders: false,
        dates: [moment().startOf("day"), moment().endOf("day")],
      });
      setOrdersData(res.list);
    }
  };

  // console.log("order data", ordersData);

  useEffect(() => {
    callAPI();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  const routeHandler = (contest: any) => {
    //console.log(JSON.stringify(contest));
    if (MedexOrderType.CORPORATE_AGREEMENT === contest.orderType) {
      window.location.href = `/billing/corporatebill?orderId=${contest?.orderId}`;
    }

    if (MedexOrderType.RETAIL === contest.orderType) {
      window.location.href = `/billing/retailBill?orderId=${contest?.orderId}`;
    }
    if (MedexOrderType.CUSTOM === contest.orderType) {
      window.location.href = `/billing/viewCustomPage?orderId=${contest?.orderId}`;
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
          <div className="flow-root mt-4">
            <ul role="list" className="-my-5 divide-y divide-gray-200">
              {ordersData
                ? ordersData?.map((res: any, idx: any) => (
                    <li key={idx} className="py-4">
                      <div className="flex items-center space-x-4">
                        <div className="flex-1 min-w-0">
                          <p className="text-md m-0 font-semibold text-gray-900 truncate">
                            {res?.customerName}
                          </p>
                          <p className="flex m-0 items-center gap-1 text-sm text-gray-500 capitalize truncate">
                            <StatusBadge status={res?.orderType} /> |{" "}
                            <Statistic
                              prefix={"₹."}
                              valueStyle={{ fontSize: "14px" }}
                              value={res?.amount || 0}
                              precision={2}
                            />
                          </p>
                        </div>
                        <div
                          className="cursor-pointer w-40 text-right"
                          onClick={() => routeHandler(res)}
                        >
                          <StatusBadge status={res?.status} />
                        </div>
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
