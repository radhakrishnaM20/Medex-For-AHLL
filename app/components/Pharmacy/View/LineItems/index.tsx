import { useEffect, useState } from "react";
import {
  ConfigProvider,
  Empty,
  Statistic,
  Table,
  TableColumnsType,
} from "antd";
import { TableRowSelection } from "antd/lib/table/interface";

import { addSelectedLineItems } from "../../../../redux/slices/pharmacyorders";
import { roundToTwo } from "../../../../utilities/commons";
import { useAppDispatch } from "../../../../redux/hooks";
import { AppDispatch } from "../../../../redux/store";

import "antd/dist/antd.css";

type LineItemsProps = {
  loading: boolean;
  lineItems: any[];
  setIsLineItemSelected: any;
  hideSelectable?: boolean;
  customColumns?: any[];
};

const columns: TableColumnsType<any> = [
  {
    key: "key",
    title: "S.No",
    dataIndex: "key",
    fixed: "left",
    render(value: any, record: any, index: number) {
      return <div className="w-12">{index + 1}</div>;
    },
  },
  {
    key: "itemName",
    dataIndex: "itemName",
    title: "Item Name",
    fixed: "left",
    width: 240,
  },
  {
    key: "itemCode",
    dataIndex: "itemCode",
    title: "Item Code",
    render(value, record, index) {
      return <div className="w-20">{value}</div>;
    },
  },
  {
    key: "mrp",
    dataIndex: "mrp",
    title: "M.R.P.",
    render(value, record, index) {
      return (
        <Statistic
          prefix={"₹"}
          valueStyle={{ fontSize: "14px" }}
          value={record.batchInfo.packMrp}
          precision={2}
        />
      );
    },
  },
  {
    key: "batchNo",
    dataIndex: "batchNo",
    title: "Batch No",
    render(value, record, index) {
      return <div className="min-w-20">{value}</div>;
    },
  },
  { key: "expiryDate", dataIndex: "expiryDate", title: "Expiry Date" },
  {
    key: "quantity",
    dataIndex: "quantity",
    title: "Quantity",
    render(value, record, index) {
      return <div className="w-20">{value}</div>;
    },
  },
  {
    key: "refundQuantity",
    dataIndex: "refundQuantity",
    title: "Return Quantity",
    render: (value, record, index) => {
      return (
        <div className="w-20">
          {record.returnedQuantityInfo
            ? record.returnedQuantityInfo.reduce((accm: number, item: any) => {
                return item.status !== "rejected"
                  ? accm + item.refundQuantity
                  : accm + 0;
              }, 0)
            : "0"}
        </div>
      );
    },
  },
  {
    key: "discountInfo",
    dataIndex: "discountInfo",
    title: "Discount",
    render(value, record, index) {
      return (
        <div className="w-20">
          {record.discountInfo.discountType === "RUPEE" ? (
            <Statistic
              prefix={"₹"}
              precision={2}
              valueStyle={{ fontSize: "14px" }}
              value={value.discount}
            />
          ) : (
            <>{roundToTwo(value.discount)}%</>
          )}
        </div>
      );
    },
  },
  {
    key: "cgst",
    dataIndex: "cgst",
    title: "CGST(%)",
    width: 100,
    render(value, record, index) {
      return (
        <Statistic
          value={record.batchInfo.cgst}
          valueStyle={{ fontSize: "14px" }}
          precision={2}
          suffix={"%"}
        />
      );
    },
  },
  {
    key: "sgst",
    dataIndex: "sgst",
    title: "SGST(%)",
    width: 100,
    render(value, record, index) {
      return (
        <Statistic
          value={record.batchInfo.sgst}
          valueStyle={{ fontSize: "14px" }}
          precision={2}
          suffix={"%"}
        />
      );
    },
  },
  {
    key: "taxAfterDiscount",
    dataIndex: "taxAfterDiscount",
    title: "Total Tax Amount",
    render(value, record, index) {
      return (
        <Statistic
          className="w-20"
          prefix={"₹"}
          valueStyle={{ fontSize: "14px" }}
          value={value}
          precision={2}
        />
      );
    },
  },
  {
    key: "totalAfterDiscount",
    dataIndex: "totalAfterDiscount",
    title: "Total",
    fixed: "right",
    render(value, record, index) {
      return (
        <Statistic
          prefix={"₹"}
          valueStyle={{ fontSize: "14px" }}
          value={value}
          precision={2}
        />
      );
    },
  },
];

const LineItems = (props: LineItemsProps) => {
  const {
    loading,
    lineItems,
    setIsLineItemSelected,
    customColumns = columns,
    hideSelectable = false,
  } = props;
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  // component variables
  const [tableData, setTableData] = useState<any[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);

  const onSelectChange = (newSelectedRowKeys: any[]) => {
    setIsLineItemSelected(!(newSelectedRowKeys.length > 0));
    dispatch(addSelectedLineItems(newSelectedRowKeys));
    setSelectedRowKeys(newSelectedRowKeys);
  };

  const rowSelection: TableRowSelection<any> = {
    selectedRowKeys,
    onChange: onSelectChange,
  };

  // side-effects
  useEffect(() => {
    let data: any[] = [];
    if (lineItems && lineItems.length > 0) {
      lineItems.forEach((item: any) => {
        let obj = {
          ...item,
          key: `${item.itemCode}+${item.batchInfo.batchNo}+${item.batchInfo.expiryDate}+${item.batchInfo.unitCost}+${item.batchInfo.mrp}`,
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
      {hideSelectable ? (
        <Table
          columns={customColumns}
          loading={loading}
          id="pharmacy_order_table"
          showHeader={true}
          rowKey={(record: any) => `${record.key}`}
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
      ) : (
        <Table
          columns={columns}
          loading={loading}
          rowSelection={rowSelection}
          showHeader={true}
          rowKey={(record: any) => `${record.key}`}
          bordered
          scroll={{ x: "max-content", y: 68 * 5 }}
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
      )}
    </ConfigProvider>
  );
};

export default LineItems;
