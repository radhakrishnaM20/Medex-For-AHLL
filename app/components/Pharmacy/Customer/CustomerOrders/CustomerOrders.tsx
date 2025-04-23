import { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
    Badge,
  Button,
  ConfigProvider,
  Empty,
  Statistic,
  Table,
  TableProps,
  Tooltip,
} from "antd";
import { ArrowCircleRightIcon } from "@heroicons/react/outline";

import useDebounce from "../../../../hooks/useDebounce";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import { formatUnixToDDMMYYYY } from "../../../../utilities/commons";

import "antd/dist/antd.css";
import StatusBadge from "../../../../common/Status/StatusBadge";

const CustomerOrders = (props: any) => {
  const { customerInfo, type } = props;
  const router: NextRouter = useRouter();

  function handleRouteChange(record: any) {
    if (record.status === "new") {
        router.push(`orders/create?orderId=${record.id}`);
      } else {
        router.push(`orders/view/${record.id}`);
      }
};

  const columns: TableProps<any>["columns"] = [
    {
      key: "key",
      dataIndex: "key",
      title: "S.No",
      fixed: "left",
      render(value: any) {
        return <div className="w-8">{value}</div>;
      },
    },
    {
      key: "orderId",
      dataIndex: "orderId",
      title: "Order Id",
      render(value: any) {
        return <div className="w-max">{value}</div>;
      },
    },
    {
      key: "billId",
      dataIndex: "billId",
      title: "Invoice Id",
      render(value: any) {
        return <div className="min-w-20 w-max">{value.length > 0 ? value : "--"}</div>;
      },
    },
    { key: "lineItems", dataIndex: "lineItems", title: "Line Items", render(value: any) { return <div className="w-20">{value}</div> }  },
    { key: "status", dataIndex: "status", title: "Status", render(value: any) {
      switch (value) {
        case "Discount_Pending":
        case "partial_paid":
          return (
            <Badge
              color="yellow"
              text={
                value === "partial_paid"
                  ? "Partial Paid"
                  : "Discount Approval Pending"
              }
              className={`border-2 border-yellow-500 px-2 bg-yellow-50 text-yellow-500 rounded-md ${
                value === "partial_paid" ? "w-max" : "w-36"
              }`}
            />
          );
        case "credit_bill":
          return (
            <Badge
              color="#a855f7"
              text={"Self Credit"}
              className="border-2 border-purple-500 px-2 bg-purple-50 text-purple-500 rounded-md"
            />
          );
        case "Cancellation_In_Progress":
          return (
            <Badge
              status="warning"
              text="Return In Progress"
              className="border-2 w-max border-orange-500 px-2 bg-orange-50 text-orange-500 rounded-md"
            />
          );
        case "closed":
        case "cancelled":
          return (
            <Badge
              status="error"
              text="Returned"
              className="border-2 w-max border-red-500 px-2 bg-red-50 text-red-500 rounded-md"
            />
          );
        case "success":
          return (
            <Badge
              status="success"
              text="Completed"
              className="border-2 w-max border-green-500 px-2 bg-green-50 text-green-500 rounded-md"
            />
          );
        case "new":
          return (
            <Badge
              status="processing"
              text="Draft"
              className="border-2 w-max border-blue-500 px-2 bg-blue-50 text-blue-500 rounded-md"
            />
          );
        default:
          break;
      }
    } },
    {
      key: "amountPaid",
      dataIndex: "amountPaid",
      title: "Amount Paid",
      render(value, record, index) {
        return (
          <div className="flex items-center w-24">
            <Statistic
              prefix={"₹"}
              valueStyle={{ fontSize: "14px" }}
              value={value}
              precision={2}
            />
          </div>
        );
      },
    },
    { key: "dueAmount", dataIndex: "dueAmount", title: "Due Amount", render(value, record, index) {
        return (
          <div className="flex items-center w-24">
            <Statistic
              prefix={"₹"}
              valueStyle={{ fontSize: "14px" }}
              value={value}
              precision={2}
            />
          </div>
        );
      }, },
    {
      key: "createdAt",
      dataIndex: "createdAt",
      title: "Created At",
      render(value, record, index) {
        return (
          <div className="min-w-24 w-24">{formatUnixToDDMMYYYY(value)}</div>
        );
      },
    },
    { key: "", dataIndex: "", title: "Actions", render(value: any, record: any) {

        return <Tooltip title={"View Order"}><Button onClick={() => handleRouteChange(record)} type="text" className="flex items-center justify-center w-12" icon={<ArrowCircleRightIcon width={24} height={24} />}></Button></Tooltip>
    } },
  ];
  const [tableData, setTableData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const pharmacyOrdersService = new PharmacyOrdersService();

  function convertDataToTable(data: any) {
    let result: any[] = [];
    data.forEach((item: any, index: number) => {
      let obj = {
        key: (index + 1).toString(),
        orderId: item.orderDisplayId,
        billId: item.orderBillId,
        lineItems: item.lineItems.length,
        status: item.status,
        createdAt: item.metaInfo.createdAt,
        amountPaid: item.amountPaid,
        dueAmount: item.dueAmount,
        id: item.orderId,
      };
      result.push(obj);
    });
    return result;
  }

  async function fetchProducts() {
    try {
      let result: any = await pharmacyOrdersService.getCustomerDueOrders(
        customerInfo.appUserInfo.mobileNumber,
        type
      );
      let data: any[] = convertDataToTable(result);
      setTableData(data);
      setTimeout(() => setLoading(false), 500);
    } catch (error: any) {
      console.error(error);
      throw new Error(error);
    }
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  useEffect(() => {
    if (customerInfo && Object.keys(customerInfo).length > 0) {
      debouncedFetchProducts();
    }
  }, [customerInfo]);

  const renderEmpty = (componentName: any) => {
    if (componentName === "Table.filter") {
      return (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No Filter(Custom)"
        />
      );
    }
  };

  return (
    <>
    <ConfigProvider renderEmpty={renderEmpty}>
      <Table
        columns={columns}
        loading={loading}
        pagination={false}
        dataSource={tableData}
        scroll={{ y: 400, x: "max-content" }}
        locale={{
          emptyText: (
            <Empty
              className="flex flex-col justify-center items-center"
              description="No Orders Found"
            ></Empty>
          ),
        }}
        bordered
      ></Table>
    </ConfigProvider>
    </>
  );
};

export default CustomerOrders;
