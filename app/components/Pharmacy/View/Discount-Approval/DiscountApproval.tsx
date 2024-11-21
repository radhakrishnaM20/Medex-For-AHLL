import { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import { Badge, Button, ConfigProvider, Empty, Input, Statistic, Table, TableProps, Tooltip } from "antd";
import { ArrowCircleRightIcon, SearchIcon } from "@heroicons/react/outline";

import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import { formatUnixToDDMMYYYY } from "../../../../utilities/commons";
import { SampleDataType } from "../../../../types";

import "antd/dist/antd.css";

const DiscountApproval = () => {
    const router: NextRouter = useRouter();
    const columns: TableProps<SampleDataType>["columns"] = [
        {
          title: "S.NO",
          dataIndex: "key",
          key: "key",
          render: (value: any, record: any, index: number) => (
            <div className="min-w-12 w-12 max-w-12">{index + 1}</div>
          ),
          fixed: "left",
        },
        {
          title: "Order ID",
          dataIndex: "orderDisplayId",
          key: "orderDisplayId",
          render: (value: any, record: any) => (
            <div className="min-w-32 w-32">{record.orderDisplayId}</div>
          ),
          fixed: "left",
        },
        {
          title: "Mobile Number",
          dataIndex: "mobileNumber",
          key: "mobileNumber",
          render: (text) => <div className="min-w-32 w-32">{text}</div>,
        },
        {
          title: "Date",
          dataIndex: "date",
          key: "date",
          render: (text) => (
            <div className="min-w-24 w-24">{formatUnixToDDMMYYYY(text)}</div>
          ),
        },
        {
          title: "Customer",
          dataIndex: "customer",
          key: "customer",
          render: (text: string) => (
            <div
              className="min-w-40 w-42 capitalise max-w-60 overflow-hidden text-ellipsis whitespace-nowrap"
              title={text}
            >
              {text}
            </div>
          ),
        },
        {
          title: "Payment",
          dataIndex: "payment",
          className: "w-40",
          key: "payment",
          render(value) {
            switch (value) {
              case "Discount_Pending":
              case "partial_paid":
                return (
                  <Badge
                    color="yellow"
                    text={ value === "partial_paid" ? "Partial Paid" : "Discount Approval Pending"}
                    className={`border-2 border-yellow-500 px-2 bg-yellow-50 text-yellow-500 rounded-md ${value === "partial_paid" ? "w-max" : "w-36"}`}
                  />
                );
              case "Cancellation_In_Progress":
                return (
                  <Badge
                    status="warning"
                    text="Cancellation In Progress"
                    className="border-2 w-36 border-orange-500 px-2 bg-orange-50 text-orange-500 rounded-md"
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
                    text="Success"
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
          },
        },
        {
          title: "Amount Paid",
          dataIndex: "total",
          key: "total",
          render(value: any) {
            return (
              <div className="flex items-center w-24">
                <Statistic valueStyle={{ fontSize: "14px" }} value={value} precision={2} />
              </div>
            );
          },
        },
        {
          title: "Items",
          dataIndex: "items",
          key: "items",
          render(value: any) {
            return <div className="min-w-12">{value}</div>
          }
        },
        {
          title: "Action",
          key: "action",
          render(value: any, record: any, index: number) {
            function handleRouteChange(){ 
              router.push(`/pharmacy/orders/discount/approve?orderId=${record.orderId}`)
            }
    
            return (
              <div className="w-16 flex justify-start gap-2 items-center">
                <Tooltip placement="bottom" title="View Order Info">
                 <Button onClick={() => handleRouteChange()} className="flex items-center justify-center" type="text" icon={<ArrowCircleRightIcon width={24} height={24} />}></Button>
                </Tooltip>
              </div>
            );
          },
        },
      ];
    const pharmacyOrdersService = new PharmacyOrdersService();
    const [tableData, setTableData] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(false);

    function convertResponseToTableObj(data: any[]): any {
        let tableData: any[] = data?.map((item: any) => {
          let obj = {
            customer: item.customerInfo.name,
            mobileNumber: item.customerInfo.phoneNumber,
            date: item.metaInfo.createdAt,
            items: item.lineItems.length,
            orderId: item.orderId,
            orderDisplayId: item.orderDisplayId,
            payment: item.status,
            total: item.amountPaid,
          };
          return obj;
        });
        return tableData;
      }

    useEffect(() => {
        (async () => {
            let result: any = await pharmacyOrdersService.getOrders({ orderType: "Discount_Pending" });
            setTableData(convertResponseToTableObj(result.list));
        })();
    },[]);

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

    function titleRenderer () {
        return (
            <div className="flex items-center gap-2">
                <Input className="w-64 rounded-md" placeholder="Search" />
                <Button className="rounded-md flex items-center justify-center" icon={<SearchIcon width={20} height={20} />}></Button>
            </div>
        )
    }

  return (
    <div className="m-2 p-2 bg-white shadow-md rounded-md">
      <ConfigProvider renderEmpty={renderEmpty}>
        <Table
          columns={columns}
          loading={loading}
          id="pharmacy_order_table"
          title={titleRenderer}       
          rowKey={(record: any) => `${record.itemCode}+${record.batchNo}`}
          bordered
          scroll={{ x: "max-content" }}
          pagination={false}
          dataSource={tableData}
          rowClassName={""}
          className="rounded-md h-max"
          locale={{
            emptyText: (
              <Empty
                className="flex flex-col justify-center items-center"
                description="No Data Found"
              ></Empty>
            ),
          }}
        />
      </ConfigProvider>
    </div>
  );
};

export default DiscountApproval;
