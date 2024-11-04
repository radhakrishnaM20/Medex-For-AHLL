import { Button, InputNumber, Modal, Table } from "antd";
import { memo, useEffect, useState } from "react";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";

type ReturnPopupProps = {
  showReturnPopup: boolean;
  setShowReturnPopup: any;
};

const ReturnPopUpComponent = memo((props: ReturnPopupProps) => {
  const { showReturnPopup, setShowReturnPopup } = props;
  // state variables
  const { selectedLineItems, activeOrder } = useAppSelector(
    (state: RootState) => state.pharmacyOrders
  );
  // component variables
  const [error, setError] = useState<any>({});
  const [quantities, setQuantities] = useState<any>({});
  const [tableItems, setTableItems] = useState<any[]>([]);

  const columns: any["columns"] = [
    {
      title: "S.No",
      dataIndex: "key",
      key: "key",
      fixed: "left",
      render: (value: any, record: any, index: any) => {
        return (
          <div style={{ width: "36px" }} key={index}>
            {index + 1}
          </div>
        );
      },
    },
    {
      title: "Item Code",
      dataIndex: "itemCode",
      key: "itemCode",
      fixed: "left",
      render: (value: any) => {
        return <div style={{ width: "94px" }}>{value}</div>;
      },
    },
    {
      title: "Item Name",
      dataIndex: "itemName",
      key: "itemName",
      fixed: "left",
      render: (value: any) => {
        return <div style={{ width: "200px", maxWidth: "240px" }}>{value}</div>;
      },
    },
    {
      title: "Batch No",
      dataIndex: "batchNo",
      key: "batchNo",
      render: (value: any) => {
        return <div style={{ width: "94px" }}>{value}</div>;
      },
    },
    {
      title: "Expiry Date",
      dataIndex: "expiryDate",
      key: "expiryDate",
      render: (value: any) => {
        return <div style={{ width: "94px" }}>{value}</div>;
      },
    },
    {
      title: "Purchased Quantity",
      dataIndex: "quantity",
      key: "quantity",
      render: (value: any) => {
        return <div style={{ width: "80px" }}>{value}</div>;
      },
    },
    {
        title: "Unit Price",
        dataIndex: "unitPrice",
        key: "unitPrice",
        render: (value: any) => {
          return <div style={{ width: "94px" }}>{value}</div>;
        },
      },
    {
      title: "Return Quantity",
      dataIndex: "returnQuantity",
      key: "returnQuantity",
      render(value: any, record: any, index: any) {
        const handleInputChange = (newValue: number) => {
          if (newValue <= record.quantity) {
            setQuantities((prev: any) => ({
              ...prev,
              [`${record.itemCode}+${record.batchNo}`]: newValue,
            }));
            let errObj = JSON.parse(JSON.stringify(error));
            delete errObj[`${record.itemCode}+${record.batchNo}`];
            setError(errObj);
          } else {
            setQuantities((prev: any) => ({
              ...prev,
              [`${record.itemCode}+${record.batchNo}`]: newValue,
            }));
            setError((prev: any) => ({
              ...prev,
              [`${record.itemCode}+${record.batchNo}`]: true,
            }));
          }
        };
        return (
          <InputNumber
            key={index}
            onChange={(e: any) => handleInputChange(e === null ? 1 : e)}
            style={{ width: "64px" }}
            min={1}
            className={`rounded-md border-gray-200 ${
              error[`${record.itemCode}+${record.batchNo}`]
                ? "border-red-500"
                : ""
            }`}
            value={
              quantities[`${record.itemCode}+${record.batchNo}`] || value
            }
          />
        );
      },
    },
    
    {
      title: "MRP",
      dataIndex: "price",
      key: "price",
      render: (value: any) => {
        return <div style={{ width: "94px" }}>{value}</div>;
      },
    },
  ];

  useEffect(() => {
    let items: any[] = activeOrder.lineItems;
    let lineItemList: any[] = [];
    if (showReturnPopup) {
        selectedLineItems.forEach((item: any) => {
          let [code, batch] = item.split("+");
          let lineItem = items.find((line: any) => line.itemCode === code);
          let batches = lineItem.batchInfo;
          let currentBatch = batches.find((child: any) => child.batch_no === batch);
          let obj = {
            ...lineItem,
            batchNo: currentBatch.batch_no,
            expiryDate: currentBatch.expiry_date,
            quantity: currentBatch.quantity,
          };
          lineItemList.push(obj);
        });
    } else {
        setTableItems([]);
        setQuantities({});
        setError({});
    }
    setTableItems(lineItemList);
  }, [showReturnPopup]);

  function returnLineitemsQuantity() {

  }

  // render custom footer component
  function renderFooter() {
    return (
      <div className="w-full justify-end border-gray-200 pt-2 flex gap-2">
        <Button
          onClick={() => {
            setShowReturnPopup(false);
          }}
        >
          Cancel
        </Button>
        <Button onClick={() => returnLineitemsQuantity()} disabled={Object.keys(error).length > 0}>
          Return
        </Button>
      </div>
    );
  }

  return (
    <Modal
      open={showReturnPopup}
      className="w-4/5"
      title={"Return Items"}
      onCancel={() => setShowReturnPopup(false)}
      footer={renderFooter()}
    >
      <Table
        className="rounded-md"
        scroll={{ x: "max-content", y: 420 }}
        pagination={false}
        bordered
        dataSource={tableItems}
        columns={columns}
      ></Table>
    </Modal>
  );
});

export default ReturnPopUpComponent;
