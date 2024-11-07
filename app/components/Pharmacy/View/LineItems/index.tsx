import { useEffect, useState } from "react";
import { ConfigProvider, Empty, Table, TableColumnsType } from "antd";
import { TableRowSelection } from "antd/lib/table/interface";

import { AppDispatch } from "../../../../redux/store";
import { useAppDispatch } from "../../../../redux/hooks";

import "antd/dist/antd.css";
import { addSelectedLineItems } from "../../../../redux/slices/pharmacyorders";

type LineItemsProps = {
  lineItems: any[];
  setIsLineItemSelected: any;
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
  { key: "unitPrice", dataIndex: "unitPrice", title: "Unit Price" },
  { key: "batchNo", dataIndex: "batchNo", title: "Batch No" },
  { key: "expiryDate", dataIndex: "expiryDate", title: "Expiry Date" },
  { key: "quantity", dataIndex: "quantity", title: "Quantity" },
  { key: "taxAmount", dataIndex: "taxAmount", title: "Tax Amount" },
  { key: "netValue", dataIndex: "netValue", title: "MRP"  },
  {
    key: "price",
    dataIndex: "price",
    title: "Total",
    render(value: any, record: any, index: number) {
      return <div>{value}</div>;
    },
  },
];

const LineItems = (props: LineItemsProps) => {
  const { lineItems, setIsLineItemSelected } = props;
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  // component variables
  const [tableData, setTableData] = useState<any[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);

  const onSelectChange = (newSelectedRowKeys: any[]) => {
    console.log("selectedRowKeys changed: ", newSelectedRowKeys);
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
      <Table
        columns={columns}
        rowSelection={rowSelection}
        id="pharmacy_order_table"
        showHeader={true}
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
  );
};

export default LineItems;
