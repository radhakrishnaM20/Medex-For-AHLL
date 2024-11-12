import { memo, useEffect, useState } from "react";
import { Button, Input, InputNumber, Modal, Select, Table, Upload, Form } from "antd";
import { UploadIcon } from "@heroicons/react/outline";

import { convertString } from "../../../../utilities/commons";
import { useAppSelector } from "../../../../redux/hooks";
import { PREFERENCE_TYPES } from "../../../../constants";
import { RootState } from "../../../../redux/store";

import "antd/dist/antd.css";

type ReturnPopupProps = { showReturnPopup: boolean; setShowReturnPopup: any; };

const ReturnPopUpComponent = memo((props: ReturnPopupProps) => {
  const [form] = Form.useForm();
  const { showReturnPopup, setShowReturnPopup } = props;
  // state variables
  const { selectedLineItems, activeOrder } = useAppSelector((state: RootState) => state.pharmacyOrders);
  const getScopes: any = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [error, setError] = useState<any>({});
  const [quantities, setQuantities] = useState<any>({});
  const [tableItems, setTableItems] = useState<any[]>([]);
  const [reasonList, setReasonList] = useState<any[]>([]);
  const [showBankDetails, setShowBankDetails] = useState<boolean>(false);
  // form variables
  // const { control, handleSubmit, setValue, getValues, reset, formState } = useForm({ defaultValues: defaultFormValues, mode: "onBlur", });

  const returnInfoItems: any[] = [
    { id: 1, label: "refundMode", type: "select", options: [
      { label: "Refundable", value: 1  },
      { label: "Non-Refundable", value: 2 },
      { label: "Cancel-Without-Refund", value: 3 }
    ], required: true },
    { id: 2, label: "refundType", type: "select", options: [...reasonList], required: true },
    // { id: 3, label: "referenceBillNo", type: "input", required: false },
    // { id: 4, label: "", type: "" },
    { id: 4, label: "refundRemarks", type: "input", maxLength: 256, required: true },
    { id: 5, label: "uploadDocuments", type: "upload", required: false },
  ];

  const refundInfoItems: any[] = [
    { id: 1, label: "accountHolderName", type: "input", maxLength: 256, required: true },
    { id: 2, label: "accountNumber", type: "input", maxLength: 128, required: true },
    { id: 3, label: "ifscCode", type: "input", maxLength: 128, required: true },
    { id: 4, label: "bankName", type: "input", maxLength: 256, required: true },
    { id: 5, label: "accountType", type: "select", options: [
      { label: "Savings", value: 1 }, { label: "Current", value: 2 }
    ], required: true }
  ];

  const columns: any["columns"] = [
    {
      title: "S.No", dataIndex: "key", key: "key", fixed: "left",
      render: (value: any, record: any, index: any) => { return <div style={{ width: "36px" }} key={index}>{index + 1}</div> },
    },
    {
      title: "Item Code", dataIndex: "itemCode", key: "itemCode", fixed: "left",
      render: (value: any) => { return <div style={{ width: "94px" }}>{value}</div> },
    },
    {
      title: "Item Name", dataIndex: "itemName", key: "itemName", fixed: "left",
      render: (value: any) => { return <div style={{ width: "200px", maxWidth: "240px" }}>{value}</div> },
    },
    {
      title: "Batch No", dataIndex: "batchNo", key: "batchNo",
      render: (value: any) => { return <div style={{ width: "94px" }}>{value}</div> },
    },
    {
      title: "Expiry Date", dataIndex: "expiryDate", key: "expiryDate",
      render: (value: any) => { return <div style={{ width: "94px" }}>{value}</div> },
    },
    {
      title: "Purchased Quantity", dataIndex: "quantity", key: "quantity",
      render: (value: any) => { return <div style={{ width: "80px" }}>{value}</div> },
    },
    {
      title: "Unit Price", dataIndex: "unitPrice", key: "unitPrice",
      render: (value: any) => { return <div style={{ width: "94px" }}>{value}</div> },
    },
    {
      title: "Return Quantity", dataIndex: "returnQuantity", key: "returnQuantity",
      render(value: any, record: any, index: any) {
        const handleInputChange = (newValue: number) => {
          if (newValue <= record.quantity) {
            setQuantities((prev: any) => ({ ...prev, [`${record.itemCode}+${record.batchNo}`]: newValue }));
            let errObj = JSON.parse(JSON.stringify(error));
            delete errObj[`${record.itemCode}+${record.batchNo}`];
            setError(errObj);
          } else {
            setQuantities((prev: any) => ({ ...prev, [`${record.itemCode}+${record.batchNo}`]: newValue }));
            setError((prev: any) => ({ ...prev, [`${record.itemCode}+${record.batchNo}`]: true }));
          }
        };

        return (
            <Form.Item key={`${record.itemCode}+${record.batchNo}`} name={`${record.itemCode}+${record.batchNo}`} rules={[{ required: true, message: "" },{
              message: 'Invalid',
              validator: (_, value: any) => {
                if (value <= record.quantity) {
                  return Promise.resolve();
                } else {
                  return Promise.reject('Some message here');
                }
              }
            }]}>
              <InputNumber
                key={`${record.itemCode}+${record.batchNo}`}
                onChange={(e: any) => handleInputChange(e === null ? 1 : e)}
                style={{ width: "64px" }}
                min={1}
                className={`rounded-md border-gray-200 ${error[`${record.itemCode}+${record.batchNo}`] && 'border-red-500'}`}
                value={quantities[`${record.itemCode}+${record.batchNo}`] || value}
              />

            </Form.Item>
        );
      },
    },
    {
      title: "MRP", dataIndex: "netValue", key: "netValue",
      render: (value: any) => { return <div style={{ width: "94px" }}>{value}</div> },
    },
  ];

  useEffect(() => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = [...getScopes]?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.CANCELLATION_REASONS);
      let reasons: any = scopesFromPreference[0]?.preferenceInfo?.cancellationReasons.map((item: string, index: number) => {
        return { id: index+1, label: item, value: index + 1};
      })
      setReasonList(reasons);
    }
  },[getScopes]);

  useEffect(() => {
    let items: any[] = activeOrder.lineItems;
    let lineItemList: any[] = [];
    if (showReturnPopup) {
      selectedLineItems.forEach((item: any) => {
        let [code, batch] = item.split("+");
        let lineItem = items.find((line: any) => line.itemCode === code && line.batchInfo.batchNo === batch);
        let currentBatch = lineItem.batchInfo;
        let obj = {
          ...lineItem,
          batchNo: currentBatch.batchNo,
          expiryDate: currentBatch.expiryDate,
          quantity: lineItem.quantity,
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

  function returnLineitemsQuantity() {}

  function onReset() {
    form.resetFields();
  }

  // render custom footer component
  function renderFooter() {
    return (
      <div className="w-full justify-end border-gray-200 pt-2 flex gap-2">
        <Button htmlType="reset" className="border-none rounded-md shadow-md" onClick={() => {setShowReturnPopup(false); onReset()}}>Cancel</Button>
        <Button htmlType="submit" className={`rounded-md bg-red-500 border-none text-white`} onClick={() => form.submit()}>Return</Button>
      </div>
    );
  }

  function onSubmit(values: any) {
    form.validateFields();
    
  };

  function handleChanges (change: any, all: any) {
    let checkRefundActive = all.find((item: any) => item.name[0] === 'refundMode');
    if (checkRefundActive.touched && checkRefundActive.value === 1) {
      setShowBankDetails(true);
    } else {
      setShowBankDetails(false);
    }
 }

  return (
    <Modal open={showReturnPopup} className="w-4/5" title={<div className="text-lg text-red-500 font-bold">Return Items</div>} onCancel={() => setShowReturnPopup(false)} footer={renderFooter()}>
      <Form
      form={form}
      name="control-hooks"
      onFieldsChange={handleChanges}
      onFinish={onSubmit}
    >
        <Table rowKey={(record: any) => `${record.itemCode}+${record.batchInfo.batchNo}`} className="rounded-md" scroll={{ x: "max-content", y: 300 }} pagination={false} bordered dataSource={tableItems} columns={columns}></Table>
        <div className="refund-info flex flex-col gap-2 mt-4">
          <div className="grid gap-x-6 gap-y-4 grid-cols-4">
            {returnInfoItems.map((refundItem: any, index: number) => (
              <div key={`${refundItem.label}_${index}`} className="flex flex-col gap-1">
                <label className="flex items-center gap-1">
                  {convertString(refundItem.label)}
                  {refundItem.required && <span className="text-red-500">*</span>}
                </label>
                {(() => {
                  switch (refundItem.type) {
                    case "select":
                      return (
                        <Form.Item name={`${refundItem.label}`} rules={[{ required: true, message: `${convertString(refundItem.label)} is required`}]}>
                          <Select options={refundItem.options} placeholder={`Select ${convertString(refundItem.label)}`} className="flex items-center" style={{ height: "32px" }} />
                        </Form.Item>
                      );
                    case "input":
                      return (
                       <Form.Item name={`${refundItem.label}`} rules={[{ required: true, message: `${convertString(refundItem.label)} is required` }]}>
                         <Input maxLength={refundItem.maxLength} className="rounded-md" placeholder={`Enter ${convertString(refundItem.label)}`} style={{ height: "32px" }} />
                       </Form.Item>
                         
                      );
                    case "upload":
                      return (
                        <Upload>
                          <Button style={{ height: "32px" }} className="flex w-full justify-center items-center rounded-md gap-1" icon={<UploadIcon width={20} height={20} />}>Select File</Button>
                        </Upload>
                      );
                  }
                })()}
              </div>
            ))}
          </div>
          {
            showBankDetails && 
            <div>
              Bank Details:
              <div className="grid gap-x-6 grid-cols-4">
            {refundInfoItems.map((refundItem: any, index: number) => (
              <div key={`${refundItem.label}_${index}`} className="flex flex-col gap-1">
                <label className="flex items-center gap-1">
                  {convertString(refundItem.label)}
                  {refundItem.required && <span className="text-red-500">*</span>}
                </label>
                {(() => {
                  switch (refundItem.type) {
                    case "select":
                      return (
                        <Form.Item name={`${refundItem.label}`} rules={[{ required: true, message: `${convertString(refundItem.label)} is required`}]}>
                          <Select options={refundItem.options} placeholder={`Select ${convertString(refundItem.label)}`} className="flex items-center" style={{ height: "32px" }} />
                        </Form.Item>
                      );
                    case "input":
                      return (
                       <Form.Item name={`${refundItem.label}`} rules={[{ required: true, message: `${convertString(refundItem.label)} is required` }]}>
                         <Input maxLength={refundItem.maxLength} className="rounded-md" placeholder={`Enter ${convertString(refundItem.label)}`} style={{ height: "32px" }} />
                       </Form.Item>
                         
                      );
                  }
                })()}
              </div>
            ))}
          </div>
        </div>
          }
        </div>
      </Form>
    </Modal>
  );
});

export default ReturnPopUpComponent;
