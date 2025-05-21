import { lazy, Suspense, useEffect, useState } from "react";
import { Card, Col, Input, Row, TableColumnsType } from "antd";
import _ from "lodash";
import dayjs from "dayjs";

import DataTableComponent from "../../../../common/DataTable/DataTable";
import ordersService from "../../../../services/orders.service";

const LazyPieChart = lazy(() => import("@ant-design/charts").then((module) => ({ default: module.Pie })));

const BillingInfo = () => {
  const [loading, setLoading] = useState<boolean>(true);

  const columns: TableColumnsType<any[]> = [
    { key: "key", dataIndex: "key", title: "S.No", width: 80 },
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "Customer Name",
      width: 200,
    },
    { key: "billDate", dataIndex: "billDate", title: "Bill Date", width: 140 },
    { key: "amount", dataIndex: "amount", title: "Amount", width: 140 },
    { key: "status", dataIndex: "status", title: "Status", width: 160 },
    { key: "", dataIndex: "", title: "Actions", width: 100 },
  ];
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
    width: 300,
    height: 300,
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
          fontSize: 24,
          fontStyle: "bold",
        },
      },
    ],
  });

  useEffect(() => {
    (async () => {
      // let data: any = await ordersService;
      let result: any = await ordersService.getCustomerOrderInfo({
        startDate: dayjs().startOf("day").valueOf(),
        endDate: dayjs().endOf("day").valueOf(),
      });
      if (result.length > 0) {
        debugger;
      }
      _.delay(() => setLoading(false), 500);
    })();
  }, []);

  function renderHeader() {
    return (
      <div className="flex justify-between items-center">
        <div className="text-base font-semibold">Billing Info</div>
        <Input
          className="rounded-md border-gray-200 w-60 h-8 text-sm"
          placeholder="Search by Customer Name"
          allowClear
        />
      </div>
    );
  }

  return (
    <Row gutter={[16, 16]} justify="start">
      {/* First Card (70%) */}
      <Col xs={24} sm={24} md={24} lg={17} span={17}>
        <Card id="datatableClass" className="h-max shadow-md">
          <DataTableComponent
            loading={loading}
            title={renderHeader}
            isVirtual={true}
            bordered={false}
            columns={columns}
            tableData={[]}
            emptyText="No Orders Found"
            scrollY={240}
          />
        </Card>
      </Col>

      {/* Second Card (30%) */}
      <Col xs={24} sm={24} md={24} lg={7} span={7}>
        <Card className="shadow-md" style={{ height: "336px", overflow: "scroll"}}>
          <Suspense fallback={<></>}>
           { loading ? <></>  : <LazyPieChart {...pieData} loading={loading} />}
          </Suspense>
        </Card>
      </Col>
    </Row>
  );
};

export default BillingInfo;
