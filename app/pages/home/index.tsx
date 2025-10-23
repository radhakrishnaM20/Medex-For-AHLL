import { cloneElement, lazy, Suspense, useEffect, useState } from "react";
import { Button, Card, Col, Row, Statistic, TableProps, Tooltip } from "antd";
import { Megaphone, Store, Building, Calendar, TrendingUp, Timer, FolderClock, PieChart } from "lucide-react";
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
    data: [{ key: "1", type: "No Orders", value: 0 }],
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
    statistic: {
      title: {
        offsetY: -4,
        customHtml: () => "Total Orders",
      },
      content: {
        offsetY: 4,
        style: { fontWeight: 600, fontSize: 18 },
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
      icon: <Store size={24} color="#fff" />, // icon color white; background will be colored
      color: "#22c55e",
      value: ordersCount.retail,
    },
    {
      key: "2",
      label: "Corporate Orders",
      icon: <Building size={24} color="#fff" />,
      color: "#facc15",
      value: ordersCount.corporate,
    },
    {
      key: "3",
      label: "Appointments",
      icon: <Calendar size={24} color="#fff" />,
      color: "#ef4444",
      value: ordersCount.appointments,
    },
    {
      key: "4",
      label: "CAP Leads",
      icon: <TrendingUp size={24} color="#fff" />,
      color: "#a855f7",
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
      if (res?.list?.length > 0) {
        setRecentOrders(res.list);
        setPieData((prev: any) => ({ ...prev, data: list }));
      }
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
      fixed: "left",
      render(value, record, index) {
        return <div className="min-w-8">{index + 1}</div>;
      },
    },
    {
      key: "orderBillId",
      dataIndex: "orderBillId",
      title: "Bill No",
      render(value, record, index) {
        return <div className="min-w-36">{value || "--"}</div>;
      },
    },
    {
      key: "visitDisplayId",
      dataIndex: "visitDisplayId",
      title: "Visit No",
      render(value, record, index) {
        return <div className="min-w-32">{value}</div>;
      },
    },
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "Customer Name",
      render(value, record, index) {
        return <div className="min-w-36">{value}</div>;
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
          <div className="min-w-24">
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
                className="flex justify-center items-center w-full text-yellow-500"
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
          <Col
            xs={24}
            sm={12}
            md={12}
            lg={6}
            xl={6}
            key={`${item.label}_${item.key}`}
          >
            <Card
              bordered
              bodyStyle={{ padding: "12px" }}
              className="shadow-md rounded-md"
              style={{ height: "90px", background: "#fff" }} // card stays neutral
            >
              <div className="flex items-center justify-between">
                <div
                  className="flex items-center justify-center w-10 h-10 rounded-full"
                  style={{ background: item.color }}
                >
                  {item.icon && cloneElement(item.icon)}
                </div>
                <Statistic
                  title={item.label}
                  value={item.value}
                  loading={loading}
                  valueStyle={{
                    color: "#000",
                    display: "flex",
                    justifyContent: "end",
                  }}
                  precision={0}
                />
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
              className="rounded-md overflow-auto"
              bodyStyle={{ height: "446px", padding: "4px" }}
            >
              <DataTable
                columns={columns}
                title={() => (
                  <div className="flex items-center gap-2 text-base font-semibold"><FolderClock size={20} className="text-cyan-600" /> Recent Orders</div>
                )}
                dataSource={recentOrders}
                emptyText="No Orders Found"
                scrollY={400}
                loading={loading}
                rowKey={"orderId"}
              />
            </Card>
          </Col>
          <Col span={7}>
            <Card
              className="rounded-md"
              bodyStyle={{
                height: 446,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                padding: "0",
              }}
            >
              <h3 className="flex items-center gap-2 border-b p-3 w-full text-base font-semibold mb-2">
                <PieChart size={20} className="text-cyan-600" />
                Order Status Overview
              </h3>
              <div className="p-3">
                <Suspense fallback={null}>
                  <LazyPieChart {...pieData} loading={loading} />
                </Suspense>
              </div>
            </Card>
          </Col>
        </Row>
      )}
      <Card
        title={
          <div className="flex items-center gap-2">
            <Megaphone size={20} className="text-cyan-600" />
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
