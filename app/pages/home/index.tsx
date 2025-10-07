import { lazy, Suspense, useEffect, useState } from "react";
import { Button, Card, Col, Row, Statistic, TableProps, Tooltip } from "antd";
import {
  Megaphone,
  StoreIcon,
  CalendarIcon,
  TrendingUpIcon,
  BuildingIcon,
} from "lucide-react";
import moment from "moment";
import parse from "html-react-parser";

import DataTable from "../../common/DataTable/DataTableComponent";
import ordersService from "../../services/orders.service";
import StatusBadge from "../../common/Status/StatusBadge";
import { MedexOrderType } from "../../models/MedexOrder";
import Envelope from "../../public/images/envelope.svg";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

const LazyPieChart = lazy(() =>
  import("@ant-design/plots").then((module) => ({ default: module.Pie }))
);

const HomePage = () => {
  // state variables
  const userPreferences = useAppSelector(
    (state: RootState) => state.preferences
  );
  const loggedInUser: any = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [announcements, setAnnouncements] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [ordersCount, setOrdersCount] = useState({
    retail: 0,
    corporate: 0,
    appointments: 0,
    capLeads: 0,
  });
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);
  const [pieData, setPieData] = useState<any>({
    data: [{ key: "1", type: "No Orders", value: 1 }],
    angleField: "value",
    colorField: "type",
    width: 300, // pie chart width
    height: 350, // pie chart height
    autoFit: false, // prevent auto resize
    innerRadius: 0.7,
    label: false, // hide labels on pie slices
    appendPadding: [20, 0, 20, 0],
    legend: {
      position: "bottom", // legend below pie
      layout: "horizontal", // horizontal legend
      itemSpacing: 20,
      flipPage: false,
      formatter: (text: string, item: any) => {
        // text = type, item = the data object
        return `${item.type} (${item.value})`;
      },
    },
    annotations: [
      {
        type: "text",
        position: ["50%", "50%"],
        content: "",
        style: {
          textAlign: "center",
          fontSize: 18,
          fontWeight: "bold",
        },
      },
    ],
  });
  const ordersCountDisplay: any[] = [
    {
      key: "1",
      label: "Retail Orders",
      icon: <StoreIcon width={24} height={24} fill="#22c55e" />,
      color: "#22c55e",
      value: ordersCount.retail,
    },
    {
      key: "2",
      label: "Corporate Orders",
      icon: <BuildingIcon width={24} height={24} color="#facc15" />,
      color: "#facc15",
      value: ordersCount.corporate,
    },
    {
      key: "3",
      label: "Appointments",
      icon: <CalendarIcon width={24} height={24} color="#ef4444" />,
      color: "#ef4444",
      value: ordersCount.appointments,
    },
    {
      key: "4",
      label: "CAP Leads",
      color: "#a855f7",
      icon: <TrendingUpIcon width={24} height={24} color="#a855f7" />,
      value: ordersCount.capLeads,
    },
  ];

  const getAnnouncements = async () => {
    const objAnnouncemnets = await iamService.getAnnouncements();
    setAnnouncements(() => objAnnouncemnets?.data?.announcements);
  };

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
      const list = await ordersService.getOrdersCharts({
        startDate: moment().startOf("day"),
        endDate: moment().endOf("day"),
      });
      const countsList = await ordersService.getOrdersCount({
        startDate: moment().startOf("day"),
        endDate: moment().endOf("day"),
      });
      setRecentOrders(res.list);
      setPieData((prev: any) => ({ ...prev, data: list }));
      setOrdersCount(countsList);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
      getAnnouncements();
      callAPI();
    }
  }, [userPreferences]);

  const getAhllAppScopes = () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };

  const columns: TableProps<any>["columns"] = [
    {
      key: "key",
      dataIndex: "key",
      title: "S.No",
      render(value, record, index) {
        return <div className="w-8">{index + 1}</div>;
      },
    },
    {
      key: "orderBillId",
      dataIndex: "orderBillId",
      title: "Bill No",
      render(value, record, index) {
        return <div className="w-36">{value || "--"}</div>;
      },
    },
    {
      key: "visitDisplayId",
      dataIndex: "visitDisplayId",
      title: "Visit No",
      render(value, record, index) {
        return <div className="w-32">{value}</div>;
      },
    },
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "Customer Name",
      render(value, record, index) {
        return <div className="w-36">{value}</div>;
      },
    },
    {
      key: "orderType",
      dataIndex: "orderType",
      title: "Order Type",
      render(value, record, index) {
        return (
          <div className="w-20">
            <StatusBadge status={value} />
          </div>
        );
      },
    },
    {
      key: "status",
      dataIndex: "status",
      title: "Status",
      render(value, record, index) {
        return (
          <div className="w-32">
            <StatusBadge status={value} />
          </div>
        );
      },
    },
    {
      key: "orderId",
      dataIndex: "orderId",
      fixed: "right",
      title: "Actions",
      align: "center",
      render(value, record, index) {
        function routeToOrder() {
          if (record.orderType === MedexOrderType.RETAIL) {
            window.location.href = `/billing/retailBill?orderId=${record?.orderId}`;
          } else {
            window.location.href = `/billing/corporatebill?orderId=${record?.orderId}`;
          }
        }
        return (
          <div className="w-16">
            <Tooltip placement="right" title="View Order Info">
              <Button
                className="flex justify-center items-center w-full"
                type="text"
                onClick={() => routeToOrder()}
                icon={<Envelope width={20} height={20} />}
              ></Button>
            </Tooltip>
          </div>
        );
      },
    },
  ];

  return (
    <div className="m-4">
      <Row gutter={[16, 16]}>
        {ordersCountDisplay.map((item: any) => (
          <Col xs={24} sm={12} md={12} lg={6} xl={6}>
            <Card
              key={`${item.label}_${item.key}`}
              loading={loading}
              className="shadow-md rounded-md"
              style={{ height: "90px", background: item.color, border: "none" }}
            >
              <div
                className="flex items-center justify-between"
                id="dashboardCard"
              >
                <Statistic
                  title={item.label}
                  className="custom-statistic"
                  style={{ color: "white" }}
                  value={item.value}
                  valueStyle={{ color: "white" }}
                  precision={0}
                />
                <Button
                  icon={item.icon}
                  className={`text-white flex items-center justify-center w-10 h-10`}
                  style={{ borderRadius: "50%", border: "none" }}
                ></Button>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
      {oneHubUserPreferences?.preferenceInfo?.home?.config
        ?.isRecentOrderEnable && (
        <Row gutter={16} className="mt-4">
          <Col span={17}>
            <Card
              className="rounded-md"
              bodyStyle={{ height: "420px", padding: "4px" }}
            >
              <DataTable
                columns={columns}
                title={() => (
                  <div className="text-base font-semibold">Recent Orders</div>
                )}
                dataSource={recentOrders}
                emptyText="No Orders Found"
                scrollY={300}
                loading={loading}
                rowKey={"orderId"}
              />
            </Card>
          </Col>
          <Col span={7}>
            <Card
              className="rounded-md"
              loading={loading}
              bodyStyle={{
                height: 420,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Suspense fallback={null}>
                {loading ? null : pieData.data.length > 0 ? (
                  <LazyPieChart {...pieData} loading={loading} />
                ) : (
                  <div className="flex flex-col items-center justify-center w-full h-full font-semibold text-md">
                    <img
                      src="/icons/undraw_no-data.svg"
                      width={80}
                      height={100}
                    />
                    No Orders Found
                  </div>
                )}
              </Suspense>
            </Card>
          </Col>
        </Row>
      )}
      <Card
        title={
          <div className="flex items-center gap-2">
            <Megaphone size={18} className="text-blue-500" />
            <span>Announcements</span>
          </div>
        }
        loading={loading}
        className="mt-4 rounded-md"
      >
        <ul className="list-disc pl-5 space-y-2">
          {announcements?.length
            ? announcements?.map((announcement: any, idx: any) => (
                <li key={idx} className="py-5">
                  <div className="relative focus-within:ring-2 focus-within:ring-cyan-500">
                    <h3 className="text-sm font-bold text-gray-800">
                      <a
                        href={announcement?.href}
                        className="hover:underline focus:outline-none"
                      >
                        {/* Extend touch target to entire panel */}
                        <span className="absolute inset-0" aria-hidden="true" />
                        {announcement?.title}
                      </a>
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                      {announcement?.subTitle}
                    </p>
                    <br />
                    {/* {console.log(parse(announcement?.content), "announcement?.content")} */}
                    {parse(announcement?.content)?.length ? (
                      parse(announcement?.content)?.map(
                        (objContent: any, idx: any) => (
                          <div key={idx}>{objContent}</div>
                        )
                      )
                    ) : (
                      <div key={idx}>{parse(announcement?.content)}</div>
                    )}
                  </div>
                </li>
              ))
            : "---"}
        </ul>
      </Card>
    </div>
  );
};

export default HomePage;
