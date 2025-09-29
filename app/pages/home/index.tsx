import { lazy, Suspense, useEffect, useState } from "react";
import {
  Avatar,
  Button,
  Card,
  Col,
  Row,
  Statistic,
  TableProps,
  Tooltip,
} from "antd";
import { OfficeBuildingIcon } from "@heroicons/react/outline";
import {
  Sun,
  Moon,
  UsersIcon,
  Megaphone,
  StoreIcon,
  CalendarIcon,
  TrendingUpIcon,
  BuildingIcon,
} from "lucide-react";
import { motion } from "framer-motion";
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
  import("@ant-design/charts").then((module) => ({ default: module.Pie }))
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
    data: [
      { key: "1", type: "Draft", value: 1 },
      { key: "2", type: "Success", value: 12 },
      { key: "3", type: "Cancelled", value: 8 },
    ],
    angleField: "value",
    colorField: "type",
    label: {
      text: "value",
      style: {
        fontWeight: "bold",
      },
    },
    width: 250,
    height: 250,
    innerRadius: 0.6,
    legend: {
      color: {
        title: false,
        position: "top",
        rowPadding: 5,
      },
    },
    annotations: [
      {
        type: "text",
        style: {
          text: "Orders",
          x: "50%",
          y: "50%",
          textAlign: "center",
          fontSize: 20,
          fontStyle: "bold",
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

  const hour = new Date().getHours();
  const isDay = hour >= 6 && hour < 18;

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
      debugger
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
          <div className="w-24">
            <StatusBadge status={value} />
          </div>
        );
      },
    },
    {
      key: "orderId",
      dataIndex: "orderId",
      title: "Actions",
      render(value, record, index) {
        function routeToOrder() {
          if (record.orderType === MedexOrderType.RETAIL) {
            window.location.href = `/billing/retailBill?orderId=${record?.orderId}`;
          } else {
            window.location.href = `/billing/corporatebill?orderId=${record?.orderId}`;
          }
        }
        return (
          <div className="w-12">
            <Tooltip placement="right" title="View Order Info">
              <Button
                className="flex justify-center items-center"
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
      <Card
        className="rounded-md mb-4 w-full bg-[#F2FAFC]"
        loading={loading}
        bodyStyle={{ padding: "12px" }}
      >
        <div className="flex items-center text-white justify-between">
          <div>
            <h2 className="text-base text-[#0081a0] m-0">
              Hello, {loggedInUser?.user_metadata?.fullName}
            </h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center mb-2 space-x-2">
                <Avatar
                  className="flex items-center justify-center bg-white border-1 border-[#fbb900]"
                  icon={<UsersIcon color="#fbb900" width={20} height={20} />}
                />
                <span className="text-[#fbb900] font-medium capitalize">
                  {loggedInUser?.decodedTokenInfo?.role}
                </span>
              </div>
              <div className="flex items-center mb-2 space-x-2">
                <Avatar
                  className="flex items-center justify-center bg-white border-1 border-[#fbb900]"
                  icon={
                    <OfficeBuildingIcon
                      color="#fbb900"
                      width={20}
                      height={20}
                    />
                  }
                />
                <span className="text-[#fbb900] font-medium">
                  {loggedInUser?.decodedTokenInfo?.facility?.facilityName}
                </span>
              </div>
            </div>
          </div>
          <motion.div
            initial={{ rotate: -20, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            transition={{ duration: 1 }}
          >
            {isDay ? (
              <Sun size={32} color="#facc15" />
            ) : (
              <Moon size={32} color="#0081a0" />
            )}
          </motion.div>
        </div>
      </Card>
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
              bodyStyle={{ height: "380px", padding: "4px" }}
            >
              <DataTable
                columns={columns}
                title={() => (
                  <div className="text-base font-semibold">Recent Orders</div>
                )}
                dataSource={recentOrders}
                emptyText="No Orders Found"
                scrollY={500}
                className="h-40"
                loading={loading}
                rowKey={"orderId"}
              />
            </Card>
          </Col>
          <Col span={7}>
            <Card
              className="rounded-md"
              loading={loading}
              bodyStyle={{ height: "380px", padding: "4px" }}
            >
              <Suspense fallback={<></>}>
                {loading ? (
                  <></>
                ) : (
                  <LazyPieChart {...pieData} loading={loading} />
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
