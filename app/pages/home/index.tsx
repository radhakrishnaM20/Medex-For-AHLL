import { useEffect, useState } from "react";
import { Avatar, Button, Card, Col, Row, TableProps, Tooltip } from "antd";
import { OfficeBuildingIcon } from "@heroicons/react/outline";
import { Sun, Moon, UsersIcon, Megaphone } from "lucide-react";
import { motion } from "framer-motion";
import moment from "moment";
import parse from "html-react-parser";
import { Pie } from "@ant-design/charts";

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

const HomePage = () => {
  // state variables
  const userPreferences = useAppSelector(
    (state: RootState) => state.preferences
  );
  const loggedInUser: any = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [recentOrders, setRecentOrders] = useState<any>({ list: [], pie: [] });
  const [announcements, setAnnouncements] = useState<any>(null);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);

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
      setRecentOrders((prev: any) => ({ ...prev, list: res.list, pie: list }));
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
        return <div className="w-32">{value}</div>;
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
          <div className="w-16">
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

  const pieConfig = {
    appendPadding: 10,
    data: recentOrders?.pie,
    angleField: "value",
    colorField: "type",
    radius: 1,
    innerRadius: 0.6,
    label: {
      type: "inner",
      content: "{percentage}",
      style: {
        fontSize: 14,
        textAlign: "center",
      },
    },
    interactions: [{ type: "element-active" }],
  };

  return (
    <div className="m-4">
      <Card
        className="rounded-md mb-4 w-full bg-[#F2FAFC]"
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
        <Col xs={24} sm={12} md={12} lg={6} xl={6}>
          <Card title="Card 1" className="rounded-md">
            Content 1
          </Card>
        </Col>
        <Col xs={24} sm={12} md={12} lg={6} xl={6}>
          <Card title="Card 2" className="rounded-md">
            Content 2
          </Card>
        </Col>
        <Col xs={24} sm={12} md={12} lg={6} xl={6}>
          <Card title="Card 3" className="rounded-md">
            Content 3
          </Card>
        </Col>
        <Col xs={24} sm={12} md={12} lg={6} xl={6}>
          <Card title="Card 4" className="rounded-md">
            Content 4
          </Card>
        </Col>
      </Row>
      {oneHubUserPreferences?.preferenceInfo?.home?.config
        ?.isRecentOrderEnable && (
        <Row gutter={16} className="mt-4">
          <Col span={17}>
            <Card
              className="rounded-md"
              bodyStyle={{ height: "300px", padding: "4px" }}
            >
              <DataTable
                columns={columns}
                title={() => (
                  <div className="text-base font-semibold">Recent Orders</div>
                )}
                dataSource={recentOrders?.list}
                emptyText="No Orders Found"
                scrollY={500}
                className="h-40"
                loading={false}
                rowKey={"orderId"}
              />
            </Card>
          </Col>
          <Col span={7}>
            <Card
              className="rounded-md"
              bodyStyle={{ height: "300px", padding: "4px" }}
            >
              <Pie {...pieConfig} />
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
