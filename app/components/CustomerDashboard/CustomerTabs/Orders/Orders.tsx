import { Badge, Button, ConfigProvider, Statistic, Table, Tooltip } from "antd";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";
import ordersService from "../../../../services/orders.service";
import dayjs from "dayjs";
import { render } from "nprogress";
import { ArrowCircleRightIcon } from "@heroicons/react/outline";

const Orders = (props: any) => {
  const { customerInfo } = props;
  const [loading, setLoading] = useState<boolean>(true);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const [tableData, setTableData] = useState<any[]>([]);

  function convertEpochToFormattedDate(epoch: any) {
    return dayjs.unix(epoch).format("DD/MM/YYYY hh:mm:ss A"); // 'A' is for AM/PM
  };

  const columns: any[] = [
    { key: "key", dataIndex: "key", title: "S.NO" },
    { key: "date", dataIndex: "date", title: "Date", render(value: any) {
        return (
            <div>{convertEpochToFormattedDate(value)}</div>
        )
    } },
    { key: "visitId", dataIndex: "visitId", title: "Visit Id" },
    { key: "billNo", dataIndex: "billNo", title: "Bill No." },
    {
      key: "totalAmount",
      dataIndex: "totalAmount",
      title: "Total Amount(Rs.)",
      render(value: any) {
        return <Statistic className="tableClass" precision={2} value={value} />
      }
    },
    { key: "netAmount", dataIndex: "netAmount", title: "Net Amount(Rs.)", render(value: any) {
      return <Statistic className="tableClass" precision={2} value={value} />
    } },
    { key: "orderType", dataIndex: "orderType", title: "Order Type" },
    { key: "status", dataIndex: "status", title: "Status", render(value: any) {
        return <Badge text="Pending" color="#eab308" className="bg-yellow-50 px-2 border-2 border-yellow-500 text-yellow-500 rounded-md" />
    } },
    { key: "", dataIndex: "", title: "Actions", render() {
      return (
        <Tooltip title="Open Order" placement="right">
          <Button type="text" icon={<ArrowCircleRightIcon width={20} height={20} />}></Button>
        </Tooltip>
      )
    } },
  ];

  async function getOrderDetails() {
    let data: any = {
      patientId: customerInfo?.appUserId,
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    };
    const ordersResult: any = await ordersService.Getordersbyid(data);
    let orders: any = ordersResult?.data?.ahllOrder;
    orders = orders.map((item: any, index: number) => {
      return {
        key: index + 1,
        date: item.metaInfo.createdAt,
        visitId: item.visitDisplayId,
        billNo: item.orderBillId,
        totalAmount: item.totalAfterDiscount,
        netAmount: item.totalAmount,
        orderType: item.orderType,
        status: item.status,
      };
    });
    setTableData(orders);
    setTimeout(() => setLoading(false), 500);
  }

  useEffect(() => {
    if (Object.keys(customerInfo).length > 0 && loggedInUser) {
      getOrderDetails();
    }
  }, [customerInfo]);

  return (
    <div className="mt-4">
      <ConfigProvider>
        <Table
          pagination={false}
          className="overflow-auto"
          dataSource={tableData}
          loading={loading}
          bordered
          columns={columns}
        ></Table>
      </ConfigProvider>
    </div>
  );
};

export default Orders;
