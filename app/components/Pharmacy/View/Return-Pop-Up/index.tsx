import { memo, useEffect, useState } from "react";
import {
  Button,
  Input,
  InputNumber,
  Modal,
  Select,
  Table,
  Upload,
  Form,
  UploadFile,
  message,
  Statistic,
} from "antd";
import { UploadIcon } from "@heroicons/react/outline";
import { NextRouter, useRouter } from "next/router";
import { nanoid } from "nanoid";
import moment from "moment";

import {
  convertApprovalHeirarchyObject,
  convertString,
  roundToTwo,
} from "../../../../utilities/commons";
import {
  ApprovalFlowTypes,
  LineItemStatus,
  MedexOrderStatus,
} from "../../../../models/MedexOrder";
import ordersService from "../../../../services/orders.service";
import blobService from "../../../../services/blob.service";
import { useAppSelector } from "../../../../redux/hooks";
import { PREFERENCE_TYPES } from "../../../../constants";
import { RootState } from "../../../../redux/store";

import "antd/dist/antd.css";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import PharmacyUsersService from "../../../../services/pharmacyUsers.service";
import checkoutService from "../../../../services/checkout.service";

type ReturnPopupProps = {
  showReturnPopup: boolean;
  setShowReturnPopup: any;
  orderInfo: any;
};

const ReturnPopUpComponent = memo((props: ReturnPopupProps) => {
  const [form] = Form.useForm();
  const router: NextRouter = useRouter();
  const { showReturnPopup, setShowReturnPopup, orderInfo } = props;
  const pharamcyOrdersService = new PharmacyOrdersService();
  const pharamcyUsersService = new PharmacyUsersService();
  // state variables
  const { selectedLineItems, activeOrder } = useAppSelector(
    (state: RootState) => state.pharmacyOrders
  );
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const getScopes: any = useAppSelector(
    (state: RootState) => state.preferences
  );
  // component variables
  const [error, setError] = useState<any>({});
  const [quantities, setQuantities] = useState<any>({});
  const [tableItems, setTableItems] = useState<any[]>([]);
  const [reasonList, setReasonList] = useState<any[]>([]);
  const [showBankDetails, setShowBankDetails] = useState<boolean>(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const refundModeOptions: any[] = [
    { label: "Refundable", value: 1 },
    // { label: "Non-Refundable", value: 2 },
    { label: "Cancel-Without-Refund", value: 3 },
  ];
  const returnInfoItems: any[] = [
    {
      id: 1,
      label: "refundMode",
      type: "select",
      required: true,
      options: [...refundModeOptions],
    },
    {
      id: 2,
      label: "refundType",
      type: "select",
      options: [...reasonList],
      required: true,
    },
    // { id: 3, label: "referenceBillNo", type: "input", required: false },
    // { id: 4, label: "", type: "" },
    {
      id: 4,
      label: "refundRemarks",
      type: "input",
      maxLength: 256,
      required: true,
    },
    { id: 5, label: "uploadDocuments", type: "upload", required: false },
  ];

  const refundInfoItems: any[] = [
    {
      id: 1,
      label: "accountHolderName",
      type: "input",
      maxLength: 256,
      required: true,
    },
    {
      id: 2,
      label: "accountNumber",
      type: "input",
      maxLength: 128,
      required: true,
    },
    { id: 3, label: "ifscCode", type: "input", maxLength: 128, required: true },
    { id: 4, label: "bankName", type: "input", maxLength: 256, required: true },
    {
      id: 5,
      label: "accountType",
      type: "select",
      required: true,
      options: [
        { label: "Savings", value: 1 },
        { label: "Current", value: 2 },
      ],
    },
  ];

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
          if (record.status === "cancelled" || orderInfo.dueAmount > 0) {
            if (record.returnedQuantityInfo) {
              let presentTotalQty = record.returnedQuantityInfo.reduce(
                (accm: number, item: any) => {
                  return  item.status !== "rejected" ?  accm + item.refundQuantity : accm + 0;
                },
                0
              );
              if (newValue <= record.quantity - presentTotalQty) {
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
            } else {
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
            }
          } else {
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
          }
        };

        return (
          <Form.Item
            key={`${record.itemCode}+${record.batchNo}`}
            name={`${record.itemCode}+${record.batchNo}`}
            rules={[
              { required: true, message: "" },
              {
                message: "Invalid",
                validator: (_, value: any) => {
                  if (
                    record.status === "cancelled" ||
                    orderInfo.dueAmount > 0
                  ) {
                    if (record.returnedQuantityInfo) {
                      let presentTotalQty = record.returnedQuantityInfo.reduce(
                        (accm: number, item: any) => {
                          return item.status !== "rejected" ? accm + item.refundQuantity : accm + 0;
                        },
                        0
                      );
                      if (value <= record.quantity - presentTotalQty) {
                        return Promise.resolve();
                      } else {
                        return Promise.reject("Some message here");
                      }
                    } else {
                      if (value <= record.quantity) {
                        return Promise.resolve();
                      } else {
                        return Promise.reject("Some message here");
                      }
                    }
                  } else {
                    if (value <= record.quantity) {
                      return Promise.resolve();
                    } else {
                      return Promise.reject("Some message here");
                    }
                  }
                },
              },
            ]}
          >
            <InputNumber
              key={`${record.itemCode}+${record.batchNo}`}
              onChange={(e: any) => handleInputChange(e === null ? 1 : e)}
              style={{ width: "64px" }}
              min={1}
              className={`rounded-md border-gray-200 ${
                error[`${record.itemCode}+${record.batchNo}`] &&
                "border-red-500"
              }`}
              value={
                quantities[`${record.itemCode}+${record.batchNo}`] || value
              }
            />
          </Form.Item>
        );
      },
    },
    {
      title: "Total",
      dataIndex: "netValue",
      key: "netValue",
      render: (value: any) => {
        return (
          <Statistic
            valueStyle={{ fontSize: "14px" }}
            value={value}
            precision={2}
          />
        );
      },
    },
  ];

  useEffect(() => {
    setShowBankDetails(false);
    form.resetFields();
    setFileList([]);
  }, []);

  useEffect(() => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = [...getScopes]?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.CANCELLATION_REASONS
      );
      let reasons: any =
        scopesFromPreference[0]?.preferenceInfo?.cancellationReasons.map(
          (item: string, index: number) => {
            return { id: index + 1, label: item, value: index + 1 };
          }
        );
      setReasonList(reasons);
    }
  }, [getScopes]);

  useEffect(() => {
    let items: any[] = activeOrder.lineItems;
    let lineItemList: any[] = [];
    if (showReturnPopup) {
      selectedLineItems.forEach((item: any) => {
        let [code, batch] = item.split("+");
        let lineItem = items.find(
          (line: any) =>
            line.itemCode === code && line.batchInfo.batchNo === batch
        );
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
        <Button
          htmlType="reset"
          className="border-none rounded-md shadow-md"
          onClick={() => {
            setShowReturnPopup(false);
            onReset();
          }}
        >
          Cancel
        </Button>
        <Button
          htmlType="submit"
          className={`rounded-md bg-red-500 border-none text-white`}
          onClick={() => form.submit()}
        >
          Return
        </Button>
      </div>
    );
  }

  async function onSubmit(values: any) {
    form.validateFields();
    let totalRefundAmount: number = 0;
    let lineItemsList = JSON.parse(JSON.stringify([...orderInfo.lineItems]));
    let lineitems: any[] = [];
    for (let i = 0; i < lineItemsList.length; i++) {
      let item: any = { ...lineItemsList[i] };
      let key = `${item.itemCode}+${item.batchInfo.batchNo}`;
      let findQtyValue = values[key];
      if (findQtyValue) {
        let amount = findQtyValue * item.unitPrice;
        let refundAmount = 0;
        if (
          item.discountInfo.isDiscountApplicable &&
          item.discountInfo.discount > 0
        ) {
          if (item.discountInfo.discountType === "RUPEE") {
            refundAmount =
              item.totalAfterDiscount * (findQtyValue / item.quantity);
            totalRefundAmount += refundAmount;
          } else {
            totalRefundAmount +=
              (amount + (Number(item.batchInfo.gstPer) / 100) * amount) *
              ((100 - item.discountInfo.discount) / 100);
            refundAmount =
              (amount + (Number(item.batchInfo.gstPer) / 100) * amount) *
              ((100 - item.discountInfo.discount) / 100);
          }
        } else {
          totalRefundAmount +=
            amount + (Number(item.batchInfo.gstPer) / 100) * amount;
          refundAmount =
            amount + (Number(item.batchInfo.gstPer) / 100) * amount;
        }
        let returnedQuantityInfo = {
          refundQuantity: findQtyValue,
          status: MedexOrderStatus.PENDING,
          refundAmount: roundToTwo(refundAmount),
          raisedBy: loggedInUser.resourceId,
          raisedAt: moment().unix(),
        };
        if (item?.returnedQuantityInfo) {
          let refundArr = [...item.returnedQuantityInfo];
          refundArr.push(returnedQuantityInfo);
          item.returnedQuantityInfo = [...refundArr];
        } else {
          item["returnedQuantityInfo"] = [{ ...returnedQuantityInfo }];
        }
        lineitems.push({ ...item, status: LineItemStatus.CANCEL_REQUESTED });
      } else {
        lineitems.push({ ...item });
      }
    }
    let payload = convertApprovalHeirarchyObject(orderInfo, lineitems, values);
    if (values.refundMode === 1) {
      payload.approvalLog.approvalType =
        ApprovalFlowTypes.PHARMACY_REFUND_APPROVAL;
      payload.approvalLog.sourceInfo.refundInfo = {
        ...payload.approvalLog.sourceInfo.refundInfo,
        accountName: values.accountName,
        accountNo: values.accountNumber,
        ifsc: values.ifscCode,
        bankName: values.bankName,
        accountType: values.accountType,
      };
    }
    payload.approvalLog.sourceInfo.status =
      MedexOrderStatus.CANCELLATION_IN_PROGRESS;
    payload.approvalLog.sourceInfo.refundInfo = {
      ...payload.approvalLog.sourceInfo.refundInfo,
      refundMode: refundModeOptions.find(
        (item: any) => item.value === values?.refundMode
      )?.label,
      documents: [
        ...fileList.map((item: any) => {
          return { ...item, documentName: item.name };
        }),
      ],
      refundRemarks: values.refundRemarks,
    };
    payload.approvalLog.sourceInfo.cancelInfo = {
      cancelledRequestedAt: moment().unix(),
      cancelledBy: loggedInUser.resourceId,
      cancelReason: reasonList.find(
        (item: any) => item.value === values.refundType
      ).label,
      description: "",
    };
    payload.approvalLog.sourceInfo.refundableAmount =
      roundToTwo(totalRefundAmount);
    payload.approvalLog.sourceInfo.refundAmount = roundToTwo(totalRefundAmount);
    if (orderInfo.status === "credit_bill") {
      // Assuming `lineitems` is an array of items and the service call is asynchronous
      lineitems = await Promise.all(
        lineitems.map(async (item: any) => {
          if (item.status === "cancel_requested") {
            const returnedInfo = item.returnedQuantityInfo;
            const returnObj = await pharamcyUsersService.returnQtyForItem({
              location_id:
                loggedInUser.decodedTokenInfo.facility.facilityDisplayId,
              item_id: item.itemId,
              batch_no: item.batchInfo.batchNo,
              return_qty:
                returnedInfo[returnedInfo.length - 1].refundQuantity,
            });
            // Update the status of the returned item
            returnedInfo[returnedInfo.length - 1] = {
              ...returnedInfo[returnedInfo.length - 1],
              status: "approved",
            };
            // Return a new item with the updated status
            return { ...item, returnedQuantityInfo: returnedInfo };
          }
          // For items that do not require processing, return them unchanged
          return { ...item };
        })
      );
      let updateOrderObj = {
        dueAmount: roundToTwo(orderInfo.dueAmount) - roundToTwo(totalRefundAmount),
        lineItems: [...lineitems],
        refundableAmount: roundToTwo(totalRefundAmount),
        customerToPay: roundToTwo(orderInfo.dueAmount) - roundToTwo(totalRefundAmount),
        status: orderInfo.status,
        refundAmount: roundToTwo(totalRefundAmount),
        cancelInfo: payload.approvalLog.sourceInfo.cancelInfo,
        refundInfo: payload.approvalLog.sourceInfo.refundInfo,
        changelog: [
          ...orderInfo.changelog,
          {
            status: "Cancelled",
            updatedBy: loggedInUser.resourceId,
            emailId: loggedInUser.email,
            updatedAt: moment().unix(),
          },
        ],
      };
      let count = 0;
      lineitems = lineitems.map((item: any) => {
        if (item.returnedQuantityInfo) {
          let totalreturnQty = item.returnedQuantityInfo.reduce((accm: number, child: any) => accm + child.refundQuantity, 0);
          if (totalreturnQty === item.quantity) {
            count++;
            return { ...item, status: "cancelled" };
          } else {
            return { ...item };
          }
        }
      });
      if (count === lineitems.length) {
        updateOrderObj = { ...updateOrderObj, status: MedexOrderStatus.CANCELLED };
      }
      let result: any = await pharamcyOrdersService.updateCreditBillOrder(
        updateOrderObj,
        orderInfo.orderId
      );
      if (result) {
        success("Order Cancelled Successfully");
        form.resetFields();
        setShowReturnPopup(false);
        router.reload();
      }
    } else {
      if (orderInfo.dueAmount - roundToTwo(totalRefundAmount) > 0) {
        payload.approvalLog.sourceInfo.dueAmount = roundToTwo(
          orderInfo.dueAmount - roundToTwo(totalRefundAmount)
        );
        payload.approvalLog.sourceInfo.refundableAmount = 0;
        payload.approvalLog.sourceInfo.refundAmount = 0;
        // Assuming `lineitems` is an array of items and the service call is asynchronous
        lineitems = await Promise.all(
          lineitems.map(async (item: any) => {
            if (item.status === "cancel_requested") {
              const returnedInfo = item.returnedQuantityInfo;
              const returnObj = await pharamcyUsersService.returnQtyForItem({
                location_id:
                  loggedInUser.decodedTokenInfo.facility.facilityDisplayId,
                item_id: item.itemId,
                batch_no: item.batchInfo.batchNo,
                return_qty:
                  returnedInfo[returnedInfo.length - 1].refundQuantity,
              });
              // Update the status of the returned item
              returnedInfo[returnedInfo.length - 1] = {
                ...returnedInfo[returnedInfo.length - 1],
                status: "approved",
              };
              // Return a new item with the updated status
              return { ...item, status: "cancelled" };
            }
            // For items that do not require processing, return them unchanged
            return { ...item };
          })
        );
        let updateOrderObj = {
          dueAmount: roundToTwo(
            orderInfo.dueAmount - roundToTwo(totalRefundAmount)
          ),
          lineItems: [...lineitems],
          refundableAmount: 0,
          refundAmount: 0,
          cancelInfo: payload.approvalLog.sourceInfo.cancelInfo,
          refundInfo: payload.approvalLog.sourceInfo.refundInfo,
          changelog: [
            ...orderInfo.changelog,
            {
              status: "Cancelled",
              updatedBy: loggedInUser.resourceId,
              emailId: loggedInUser.email,
              updatedAt: moment().unix(),
            },
          ],
        };
        let result: any = await pharamcyOrdersService.updateOrder(
          updateOrderObj,
          orderInfo.orderId
        );
        
        let checkout: any = await checkoutService.updateCheckOutByCheckoutId(
          orderInfo.checkoutId,
          { lineItems: lineitems }
        );

        if (result) {
          success("Order Cancelled Successfully");
          form.resetFields();
          setShowReturnPopup(false);
          router.reload();
        }
      } else {
        payload.approvalLog.sourceInfo.dueAmount = 0;
        payload.approvalLog.sourceInfo.refundableAmount = roundToTwo(
          roundToTwo(totalRefundAmount) - orderInfo.dueAmount
        );
        payload.approvalLog.sourceInfo.refundAmount = roundToTwo(
          roundToTwo(totalRefundAmount) - orderInfo.dueAmount
        );
        if (values.refundMode === 1) {
          payload.approvalLog.approvalType =
            ApprovalFlowTypes.PHARMACY_REFUND_APPROVAL;
          payload.approvalLog.sourceInfo.refundInfo = {
            ...payload.approvalLog.sourceInfo.refundInfo,
            accountName: values.accountName,
            accountNo: values.accountNumber,
            ifsc: values.ifscCode,
            bankName: values.bankName,
            accountType: values.accountType,
          };
        }
        let result = await ordersService.createApprovallog(payload);
        if (result.data.approvalHierarchyLog.message !== "no approvals found") {
          let message = result.data.approvalHierarchyLog.message;
          success(message);
          form.resetFields();
          setShowReturnPopup(false);
          router.reload();
        } else {
          let lineitemsArr = await Promise.all(
            payload.approvalLog.sourceInfo.lineItems.map(async (item: any) => {
              if (item.status === "cancel_requested") {
                const returnedInfo = item.returnedQuantityInfo;
                const returnObj = await pharamcyUsersService.returnQtyForItem({
                  location_id:
                    loggedInUser.decodedTokenInfo.facility.facilityDisplayId,
                  item_id: item.itemId,
                  batch_no: item.batchInfo.batchNo,
                  return_qty:
                    returnedInfo[returnedInfo.length - 1].refundQuantity,
                });
                // Update the status of the returned item
                returnedInfo[returnedInfo.length - 1] = {
                  ...returnedInfo[returnedInfo.length - 1],
                  status: "approved",
                };
                // Return a new item with the updated status
                return { ...item, status: "cancelled" };
              }
              // For items that do not require processing, return them unchanged
              return { ...item };
            })
          );
          payload.approvalLog.sourceInfo = {
            ...payload.approvalLog.sourceInfo,
            lineItems: lineitemsArr,
            changelog: [
              ...payload.approvalLog.sourceInfo.changelog,
              {
                status: "Cancelled",
                updatedBy: loggedInUser.resourceId,
                emailId: loggedInUser.email,
                updatedAt: moment().unix(),
              },
            ],
            status: MedexOrderStatus.CANCELLED,
          };
          let result: any = await pharamcyOrdersService.updateOrder(
            payload.approvalLog.sourceInfo,
            orderInfo.orderId
          );
          if (result) {
            message.success("Order Cancelled Successfully.", 500);
            form.resetFields();
            setShowReturnPopup(false);
            router.reload();
          }
        }
      }
    }
  }

  const success = (text: any) => {
    message.success(text, 500);
  };

  async function handleFileUpload(info: any) {
    if (info.file.status === "uploading") {
      const formData = new FormData();
      formData.append("file", info.file.originFileObj);
      const photoid = nanoid();
      const data = {
        photoid: photoid,
        thumbnailWidth: 65,
        thumbnailHeight: 65,
        file: formData,
      };
      const uploadResult = await blobService.uploadBlob(data);
      let doc = {
        url: uploadResult?.data?.data?.blobUrl,
        documentName: uploadResult?.data?.data?.extraInfo?.fileOriginalName,
      };
      setFileList((prev: any) => {
        const fileExists = prev.some((file: any) => file.id === info.file.uid);

        if (fileExists) {
          // If file exists, update the matching object
          return prev.map((file: any) =>
            file.id === info.file.uid
              ? {
                  ...file,
                  name: doc.documentName,
                  documentName: doc.documentName,
                  url: doc.url,
                }
              : file
          );
        } else {
          // If file doesn't exist, add it to the array
          return [
            ...prev,
            { id: info.file.uid, name: doc.documentName, url: doc.url },
          ];
        }
      });
    } else {
      setFileList(info.fileList);
    }
  }

  function handleChanges(change: any, all: any) {
    let checkRefundActive = all.find(
      (item: any) => item.name[0] === "refundMode"
    );
    if (
      checkRefundActive &&
      checkRefundActive.touched &&
      checkRefundActive.value === 1
    ) {
      setShowBankDetails(true);
    } else {
      setShowBankDetails(false);
    }
  }

  return (
    <Modal
      open={showReturnPopup}
      className="w-4/5"
      title={<div className="text-lg text-red-500 font-bold">Return Items</div>}
      onCancel={() => setShowReturnPopup(false)}
      footer={renderFooter()}
    >
      <Form
        form={form}
        name="control-hooks"
        onFieldsChange={handleChanges}
        onFinish={onSubmit}
      >
        <Table
          rowKey={(record: any) =>
            `${record.itemCode}+${record.batchInfo.batchNo}`
          }
          className="rounded-md"
          scroll={{ x: "max-content", y: 300 }}
          pagination={false}
          bordered
          dataSource={tableItems}
          columns={columns}
        ></Table>
        <div className="refund-info flex flex-col gap-2 mt-4">
          <div className="grid gap-x-6 gap-y-4 grid-cols-4">
            {returnInfoItems.map((refundItem: any, index: number) => (
              <div
                key={`${refundItem.label}_${index}`}
                className="flex flex-col gap-1"
              >
                <label className="flex items-center gap-1">
                  {convertString(refundItem.label)}
                  {refundItem.required && (
                    <span className="text-red-500">*</span>
                  )}
                </label>
                {(() => {
                  switch (refundItem.type) {
                    case "select":
                      return (
                        <Form.Item
                          name={`${refundItem.label}`}
                          required={orderInfo.status === "credit_bill" &&
                            refundItem.label === "refundMode"
                              ? false
                              : true}
                          rules={[
                            {
                              required:
                                orderInfo.status === "credit_bill" &&
                                refundItem.label === "refundMode"
                                  ? false
                                  : true,
                              message: `${convertString(
                                refundItem.label
                              )} is required`,
                            },
                          ]}
                        >
                          <Select
                            options={refundItem.options}
                            disabled={
                              orderInfo.status === "credit_bill" &&
                              refundItem.label === "refundMode"
                            }
                            placeholder={`Select ${convertString(
                              refundItem.label
                            )}`}
                            className="flex items-center"
                            style={{ height: "32px" }}
                          />
                        </Form.Item>
                      );
                    case "input":
                      return (
                        <Form.Item
                          name={`${refundItem.label}`}
                          rules={[
                            {
                              required: true,
                              message: `${convertString(refundItem.label
                              )} is required`,
                            },
                          ]}
                        >
                          <Input
                            maxLength={refundItem.maxLength}
                            className="rounded-md"
                            placeholder={`Enter ${convertString(
                              refundItem.label
                            )}`}
                            style={{ height: "32px" }}
                          />
                        </Form.Item>
                      );
                    case "upload":
                      return (
                        <>
                          <Upload
                            fileList={fileList}
                            onChange={(e: any) => handleFileUpload(e)}
                          >
                            <Button
                              style={{ height: "32px" }}
                              className="flex w-full justify-center items-center rounded-md gap-1"
                              icon={<UploadIcon width={20} height={20} />}
                            >
                              Select File
                            </Button>
                          </Upload>
                        </>
                      );
                  }
                })()}
              </div>
            ))}
          </div>
          {showBankDetails && (
            <div>
              Bank Details:
              <div className="grid gap-x-6 grid-cols-4">
                {refundInfoItems.map((refundItem: any, index: number) => (
                  <div
                    key={`${refundItem.label}_${index}`}
                    className="flex flex-col gap-1"
                  >
                    <label className="flex items-center gap-1">
                      {convertString(refundItem.label)}
                      {refundItem.required && (
                        <span className="text-red-500">*</span>
                      )}
                    </label>
                    {(() => {
                      switch (refundItem.type) {
                        case "select":
                          return (
                            <Form.Item
                              name={`${refundItem.label}`}
                              rules={[
                                {
                                  required: true,
                                  message: `${convertString(
                                    refundItem.label
                                  )} is required`,
                                },
                              ]}
                            >
                              <Select
                                options={refundItem.options}
                                placeholder={`Select ${convertString(
                                  refundItem.label
                                )}`}
                                className="flex items-center"
                                style={{ height: "32px" }}
                              />
                            </Form.Item>
                          );
                        case "input":
                          return (
                            <Form.Item
                              name={`${refundItem.label}`}
                              rules={[
                                {
                                  required: true,
                                  message: `${convertString(
                                    refundItem.label
                                  )} is required`,
                                },
                              ]}
                            >
                              <Input
                                maxLength={refundItem.maxLength}
                                className="rounded-md"
                                placeholder={`Enter ${convertString(
                                  refundItem.label
                                )}`}
                                style={{ height: "32px" }}
                              />
                            </Form.Item>
                          );
                      }
                    })()}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Form>
    </Modal>
  );
});

export default ReturnPopUpComponent;
