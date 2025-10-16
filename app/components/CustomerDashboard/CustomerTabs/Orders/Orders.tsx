import { useEffect, useState } from "react";
import { Badge, Button, Statistic, TableColumnsType, Tooltip } from "antd";
import { ArrowCircleRightIcon } from "@heroicons/react/outline";
import dayjs from "dayjs";

import ordersService from "../../../../services/orders.service";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";
import DataTable from "../../../../common/DataTable/DataTableComponent";
import StatusBadge from "../../../../common/Status/StatusBadge";
import { MedexOrderType } from "../../../../models/MedexOrder";

const Orders = (props: any) => {
  const { customerInfo } = props;
  const [loading, setLoading] = useState<boolean>(true);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const [tableData, setTableData] = useState<any[]>([]);

  function convertEpochToFormattedDate(epoch: any) {
    return dayjs.unix(epoch).format("DD/MM/YYYY");
  }

  const columns: TableColumnsType<any[]> = [
    {
      key: "key",
      dataIndex: "key",
      title: "S.NO",
      fixed: "left",
      width: 100,
      render(value: any) {
        return <div className="w-12">{value}</div>;
      },
    },
    {
      key: "visitId",
      dataIndex: "visitId",
      title: "Visit Id",
      fixed: "left",
      width: 200,
    },
    {
      key: "billNo",
      dataIndex: "billNo",
      title: "Bill No.",
      width: 200,
      render(value: any) {
        return (
          <div className="w-36">{value && value.length > 0 ? value : "--"}</div>
        );
      },
    },
    {
      key: "date",
      dataIndex: "date",
      title: "Date",
      width: 200,
      render(value: any) {
        return <div className="w-44">{convertEpochToFormattedDate(value)}</div>;
      },
    },
    {
      key: "totalAmount",
      dataIndex: "totalAmount",
      title: "Total Amount(Rs.)",
      width: 160,
      render(value: any) {
        return (
          <Statistic
            prefix={<span>&#8377;</span>}
            className="w-32"
            precision={2}
            value={value}
            valueStyle={{ fontSize: "14px" }}
          />
        );
      },
    },
    {
      key: "netAmount",
      dataIndex: "netAmount",
      title: "Net Amount(Rs.)",
      width: 160,
      render(value: any) {
        return (
          <Statistic
            prefix={<span>&#8377;</span>}
            className="w-32"
            precision={2}
            value={value}
            valueStyle={{ fontSize: "14px" }}
          />
        );
      },
    },
    {
      key: "orderType",
      dataIndex: "orderType",
      title: "Order Type",
      width: 140,
      render(value, record, index) {
        return <StatusBadge status={value} />;
      },
    },
    {
      key: "status",
      dataIndex: "status",
      title: "Status",
      fixed: "right",
      width: 160,
      render(value: any) {
        return <StatusBadge status={value} />;
      },
    },
    {
      key: "",
      dataIndex: "",
      title: "Actions",
      fixed: "right",
      align: "center",
      width: 100,
      render(value: any, record: any) {
        function routeToOrder() {
          if (record.orderType === MedexOrderType.RETAIL) {
            window.location.href = `/billing/retailBill?orderId=${record?.orderId}`;
          } else {
            window.location.href = `/billing/corporatebill?orderId=${record?.orderId}`;
          }
        }
        return (
          <Tooltip title="View Order Info" placement="right">
            <Button
              onClick={() => routeToOrder()}
              className="flex items-center justify-center w-full"
              type="text"
              icon={<ArrowCircleRightIcon width={24} height={24} />}
            ></Button>
          </Tooltip>
        );
      },
    },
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
        orderId: item.orderId,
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
      <DataTable
        rowKey={"orderId"}
        scrollY={460}
        columns={columns}
        dataSource={tableData}
        loading={loading}
        emptyText="No Orders Found"
      />
    </div>
  );
};

export default Orders;
