import { useState } from "react";
import { Card, Col, Input, Radio, Row, TableColumnsType } from "antd";

import DataTableComponent from "../../../../common/DataTable/DataTable";

const Reports = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const columns: TableColumnsType<any[]> = [
    { key: "key", dataIndex: "key", title: "S.No", width: 80 },
    { key: "customerName", dataIndex: "customerName", title: "Customer Name", width: 200 },
    { key: "billDate", dataIndex: "billDate", title: "Bill Date", width: 140 },
    { key: "amount", dataIndex: "amount", title: "Amount", width: 140 },
    { key: "status", dataIndex: "status", title: "Status", width: 160 },
    { key: "", dataIndex: "", title: "Actions", width: 100 },
  ];

  function renderHeader() {
    return (
      <div className="flex justify-between items-center">
        <Radio.Group className="flex" defaultValue={1}>
          <Radio value={1} className="font-semibold">Radiology</Radio>
          <Radio value={2} className="font-semibold">Cardiology</Radio>
        </Radio.Group>
        <Input
          className="rounded-md border-gray-200 w-60 h-8 text-sm"
          placeholder="Search by Customer Name"
          allowClear
        />
      </div>
    );
  }

  const reportColumns: TableColumnsType<any[]> = [
    { key: "key", dataIndex: "key", title: "S.No", width: 80 },
    { key: "name", dataIndex: "name", title: "Report Name", width: 200 },
    { key: "name", dataIndex: "name", title: "Report Type", width: 200 },
    { key: "", dataIndex: "", title: "Actions", width: 100 },
  ]

  function reportsCard() {
    return (
      <div className="flex justify-between items-center">
        <div className="text-base font-semibold">Reports Info</div>
        <Input className="rounded-md border-gray-200 w-60 h-8 text-sm" allowClear
          placeholder="Search by Customer Name" />
      </div>
    )
  }

  return (
    <Row gutter={[16, 16]} justify="start">
      <Col xs={24} sm={12} md={12} lg={12} span={12}>
        <Card id="datatableClass" className="h-max shadow-md">
        <DataTableComponent
            loading={loading}
            title={reportsCard}
            bordered={false}
            isVirtual={true}
            columns={reportColumns}
            tableData={[]}
            emptyText="No Reports Found"
            scrollY={240}
          />  
        </Card>
      </Col>
      <Col xs={24} sm={12} md={12} lg={12} span={12}>
        <Card id="datatableClass" className="shadow-md h-max">
          <DataTableComponent
            loading={loading}
            title={renderHeader}
            bordered={false}
            isVirtual={true}
            columns={columns}
            tableData={[]}
            emptyText="No Reports Found"
            scrollY={240}
          />
        </Card>
      </Col>
    </Row>
  );
};

export default Reports;
