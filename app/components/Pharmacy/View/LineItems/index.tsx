import { useEffect, useState } from "react";
import { Badge, ConfigProvider, Empty, Statistic, Table, TableColumnsType } from "antd";
import { TableRowSelection } from "antd/lib/table/interface";

import { addSelectedLineItems } from "../../../../redux/slices/pharmacyorders";
import { AppDispatch } from "../../../../redux/store";
import { useAppDispatch } from "../../../../redux/hooks";

import "antd/dist/antd.css";

type LineItemsProps = {
  loading: boolean;
  lineItems: any[];
  setIsLineItemSelected: any;
  hideSelectable?: boolean;
  customColumns?: any[]
};

const columns: TableColumnsType<any> = [
  {
    key: "key",
    title: "S.No",
    dataIndex: "key",
    fixed: "left",
    render(value: any, record: any, index: number) {
      return <div>{index + 1}</div>;
    },
  },
  {
    key: "itemName",
    dataIndex: "itemName",
    title: "Item Name",
    fixed: "left",
  },
  { key: "itemCode", dataIndex: "itemCode", title: "Item Code" },
  { key: "unitPrice", dataIndex: "unitPrice", title: "Unit Price", render(value, record, index) {
    return (
      <Statistic valueStyle={{ fontSize: "14px" }} value={value} precision={2} />
    )
  }, },
  { key: "batchNo", dataIndex: "batchNo", title: "Batch No" },
  { key: "expiryDate", dataIndex: "expiryDate", title: "Expiry Date" },
  { key: "quantity", dataIndex: "quantity", title: "Quantity" },
  { key: "refundQuantity", dataIndex: "refundQuantity", title: "Refund Quantity", render: (value, record, index) => (value ? value : "N/A") },
  { key: "status",  dataIndex: "status", title: "Status", render(value, record, index) {
    if (value === "cancel_requested") {
      return (
        <Badge status="warning" text="Cancellation In progress" className="border-2 border-orange-500 px-2 bg-orange-50 text-orange-500 rounded-md" />
      )
    }
    return <Badge status="default" text="Order Created" />
  }, },
  { key: "taxAmount", dataIndex: "taxAmount", title: "Tax Amount", render(value, record, index) {
    return (
      <Statistic valueStyle={{ fontSize: "14px" }} value={value} precision={2} />
    )
  }, },
  { key: "netValue", dataIndex: "netValue", title: "Total", render(value, record, index) {
    return (
      <Statistic valueStyle={{ fontSize: "14px" }} value={value} precision={2} />
    )
  },  },
];

const LineItems = (props: LineItemsProps) => {
  const { loading, lineItems, setIsLineItemSelected, customColumns=columns, hideSelectable = false } = props;
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  // component variables
  const [tableData, setTableData] = useState<any[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);

  const onSelectChange = (newSelectedRowKeys: any[]) => {
    // console.log("selectedRowKeys changed: ", newSelectedRowKeys);
    setIsLineItemSelected(!(newSelectedRowKeys.length > 0));
    dispatch(addSelectedLineItems(newSelectedRowKeys));
    setSelectedRowKeys(newSelectedRowKeys);
  };

  const rowSelection: TableRowSelection<any> = { selectedRowKeys, onChange: onSelectChange };

  // side-effects
  useEffect(() => {
    let data: any[] = [];
    if (lineItems && lineItems.length > 0) {
      lineItems.forEach((item: any) => {
          let obj = {
            ...item,
            key: `${item.itemCode}+${item.batchInfo.batch_no}`,
            batchNo: item.batchInfo.batchNo,
            expiryDate: item.batchInfo.expiryDate,
            quantity: item.quantity,
          };
          data.push(obj);
      });
    }
    setTableData(data);
  }, [lineItems]);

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
    <ConfigProvider renderEmpty={renderEmpty}>
      {
        hideSelectable ? <Table
        columns={customColumns}
        loading={loading}
        id="pharmacy_order_table"
        showHeader={true}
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
      /> : 
      <Table
        columns={columns}
        loading={loading}
        rowSelection={rowSelection}
        id="pharmacy_order_table"
        showHeader={true}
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
      }
    </ConfigProvider>
  );
};

export default LineItems;
