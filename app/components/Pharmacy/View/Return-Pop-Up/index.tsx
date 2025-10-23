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
  compareOrderInfo,
  convertApprovalHeirarchyObject,
  convertString,
  returnPaymentType,
  roundToTwo,
} from "../../../../utilities/commons";
import {
  ApprovalFlowTypes,
  DiscountType,
  LineItemStatus,
  MedexOrderStatus,
  RefundTypes,
} from "../../../../models/MedexOrder";
import ordersService from "../../../../services/orders.service";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import PharmacyUsersService from "../../../../services/pharmacyUsers.service";
import checkoutService from "../../../../services/checkout.service";
import blobService from "../../../../services/blob.service";
import { useAppSelector } from "../../../../redux/hooks";
import { PREFERENCE_TYPES } from "../../../../constants";
import { RootState } from "../../../../redux/store";

import "antd/dist/antd.css";

type ReturnPopupProps = {
  showReturnPopup: boolean;
  setShowReturnPopup: any;
  orderInfo: any;
  disabled?: boolean;
};

const ReturnPopUpComponent = memo((props: ReturnPopupProps) => {
  const [form] = Form.useForm();
  const router: NextRouter = useRouter();
  const {
    showReturnPopup,
    setShowReturnPopup,
    orderInfo,
    disabled = false,
  } = props;
  const pharamcyOrdersService = new PharmacyOrdersService();
  const pharamcyUsersService = new PharmacyUsersService();
  // state variables
  const { selectedLineItems, activeOrder, cancelOrder } = useAppSelector(
    (state: RootState) => state.pharmacyOrders
  );
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const getScopes: any = useAppSelector(
    (state: RootState) => state.preferences
  );
  // component variables
  const [disableReturn, setDisableReturn] = useState<boolean>(false);
  const [error, setError] = useState<any>({});
  const [quantities, setQuantities] = useState<any>({});
  const [paymentModeOptions, setPaymentModeOptions] = useState<any[]>([]);
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<any>(null);
  const [tableItems, setTableItems] = useState<any[]>([]);
  const [reasonList, setReasonList] = useState<any[]>([]);
  const [showBankDetails, setShowBankDetails] = useState<boolean>(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const refundModeOptions: any[] = [
    { label: "Refundable", value: "Refundable" },
    // { label: "Non-Refundable", value: 2 },
    { label: "Return-Without-Refund", value: "Cancel-Without-Refund" },
  ];
  const cardTypesOptions: any[] = [
    { label: "VISA", value: "VISA" },
    { label: "MASTERCARD", value: "MASTERCARD" },
    { label: "RUPAY", value: "RUPAY" },
  ];
  const bankNameOptions: any[] = [
    { label: "SBI", value: "SBI" },
    { label: "ICICI", value: "ICICI" },
    { label: "HDFC", value: "HDFC" },
    { label: "IDFC", value: "IDFC" },
    { label: "PAYMENT GATEWAY", value: "PAYMENT GATEWAY" },
    { label: "OTHERS", value: "OTHERS" },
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
      title: "M.R.P.",
      dataIndex: "mrp",
      key: "mrp",
      render: (value: any, record: any) => {
        return <div style={{ width: "94px" }}>{record?.batchInfo?.packMrp}</div>;
      },
    },
    {
      title: "Sale Quantity",
      dataIndex: "quantity",
      key: "quantity",
      render: (value: any) => {
        return <div style={{ width: "80px" }}>{value}</div>;
      },
    },
    {
      title: "Returned Quantity",
      dataIndex: "quantity",
      key: "quantity",
      render: (value: any, record: any) => {
        return (
          <div style={{ width: "80px" }}>
            {record?.returnedQuantityInfo?.reduce(
              (accm: number, i: any) =>
                i.status === "approved" ? accm + i.refundQuantity : accm,
              0
            ) || 0}
          </div>
        );
      },
    },
    {
      title: "Balance Quantity",
      dataIndex: "quantity",
      key: "quantity",
      render: (value: any, record: any) => {
        return (
          <div style={{ width: "80px" }}>
            {roundToTwo(
              record.quantity -
                roundToTwo(
                  record?.returnedQuantityInfo?.reduce(
                    (accm: number, i: any) =>
                      i.status === "approved" ? accm + i.refundQuantity : accm,
                    0
                  ) || 0
                )
            )}
          </div>
        );
      },
    },
    {
      title: "Return Quantity",
      dataIndex: "returnQuantity",
      key: "returnQuantity",
      render(value: any, record: any, index: any) {
        if (disabled) {
          return (
            <div className="w-16">
              {record.returnedQuantityInfo.find(
                (item: any) => item.status === "pending"
              )?.refundQuantity || 0}
            </div>
          );
        }

        const handleInputChange = (newValue: number) => {
          if (record.returnedQuantityInfo) {
            let presentTotalQty = roundToTwo(
              record.returnedQuantityInfo.reduce((accm: number, item: any) => {
                return item.status !== "rejected"
                  ? accm + item.refundQuantity
                  : accm + 0;
              }, 0)
            );
            if (!newValue && newValue <= 0) {
              setQuantities((prev: any) => ({
                ...prev,
                [`${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`]: 0,
              }));
              setError((prev: any) => ({
                ...prev,
                [`${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`]:
                  true,
              }));
              return;
            } else if (
              newValue &&
              newValue <= roundToTwo(record.quantity - presentTotalQty)
            ) {
              setQuantities((prev: any) => ({
                ...prev,
                [`${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`]:
                  roundToTwo(newValue),
              }));
              let errObj = JSON.parse(JSON.stringify(error));
              delete errObj[
                `${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`
              ];
              setError(errObj);
              return;
            } else {
              setQuantities((prev: any) => ({
                ...prev,
                [`${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`]:
                  newValue,
              }));
              setError((prev: any) => ({
                ...prev,
                [`${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`]:
                  true,
              }));
              return;
            }
          } else {
            if (newValue && newValue <= record.quantity) {
              setQuantities((prev: any) => ({
                ...prev,
                [`${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`]:
                  roundToTwo(newValue),
              }));
              let errObj = JSON.parse(JSON.stringify(error));
              delete errObj[
                `${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`
              ];
              setError(errObj);
              return;
            } else {
              setQuantities((prev: any) => ({
                ...prev,
                [`${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`]:
                  newValue,
              }));
              setError((prev: any) => ({
                ...prev,
                [`${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`]:
                  true,
              }));
              return;
            }
          }
        };
        return (
          <Form.Item
            key={`${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`}
            name={`${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`}
            rules={[
              { required: true, message: "" },
              {
                message: "Invalid",
                validator: (_, value: any) => {
                  if (record.returnedQuantityInfo) {
                    let presentTotalQty = roundToTwo(
                      record.returnedQuantityInfo.reduce(
                        (accm: number, item: any) => {
                          return item.status !== "rejected"
                            ? accm + item.refundQuantity
                            : accm + 0;
                        },
                        0
                      )
                    );

                    if (
                      value &&
                      value > 0 &&
                      value <= roundToTwo(record.quantity - presentTotalQty)
                    ) {
                      return Promise.resolve();
                    } else {
                      return Promise.reject("Some message here");
                    }
                  } else {
                    if (value && value > 0 && value <= record.quantity) {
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
              key={`${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`}
              disabled={disabled}
              controls={false}
              onChange={(e: any) => handleInputChange(e)}
              style={{ width: "64px" }}
              className={`rounded-md border-gray-200 ${
                error[
                  `${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`
                ] && "border-red-500"
              }`}
              value={
                quantities[
                  `${record.itemCode}+${record.batchNo}+${record.expiryDate}+${record.unitCost}+${record.mrp}`
                ] || value
              }
            />
          </Form.Item>
        );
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
      title: "Total",
      dataIndex: "totalAfterDiscount",
      key: "totalAfterDiscount",
      fixed: "right",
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
    if (activeOrder && Object.keys(activeOrder).length > 0) {
      let paymentPreferences: any[] = getScopes.filter(
        (preferences: any) =>
          preferences.preferenceType === PREFERENCE_TYPES?.PAYMENT_MODES
      );
      let availableModes: any[] =
        paymentPreferences[0]?.preferenceInfo?.gateways.filter(
          (item: any) =>
            item.isEnabled && item.gatewayName !== "patient_deposit"
        );
      setPaymentModeOptions(availableModes);
    }
  }, [activeOrder]);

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

  function updateRefundFields(refundInfo: any, cancelInfo: any) {
    form.setFieldValue("refundMode", refundInfo?.refundMode);
    form.setFieldValue("refundRemarks", refundInfo?.refundRemarks);
    form.setFieldValue("documents", refundInfo?.documents);
    setFileList(refundInfo?.documents);
    form.setFieldValue("refundType", cancelInfo?.cancelReason);
    if (refundInfo.refundMode === RefundTypes?.REFUNDABLE) {
      setShowBankDetails(true);
      form.setFieldValue("paymentMode", refundInfo.paymentMode);
      setSelectedPaymentMode(refundInfo.paymentMode);
      switch (refundInfo.paymentMode) {
        case "neft":
          form.setFieldValue("accountNumber", refundInfo.accountNo);
          form.setFieldValue("accountHolderName", refundInfo.accountName);
          form.setFieldValue("ifscCode", refundInfo.ifsc);
          form.setFieldValue("bankName", refundInfo.bankName);
          form.setFieldValue("accountType", refundInfo.accountType);
          break;
        case "upi":
          form.setFieldValue("referenceNo", refundInfo.referenceNo);
          form.setFieldValue("bankName", "");
          break;
        case "debit_card":
        case "credit_card":
          form.setFieldValue("referenceNo", refundInfo?.referenceNo);
          form.setFieldValue("cardNo", refundInfo?.cardDetails?.cardNo);
          form.setFieldValue("cardType", refundInfo?.cardDetails?.cardType);
          break;
        default:
          form.setFieldValue("referenceNo", refundInfo?.referenceNo);
          break;
      }
    }
  }

  useEffect(() => {
    let items: any[] = activeOrder.lineItems;
    let selectedList = [...selectedLineItems];
    if (disabled && cancelOrder && Object.keys(cancelOrder).length > 0) {
      let cancelledList = [...cancelOrder?.lineItems];
      selectedList = cancelledList.filter(
        (item: any) => item.status === "cancel_requested"
      );
      updateRefundFields(cancelOrder?.refundInfo, cancelOrder?.cancelInfo);
    }
    let lineItemList: any[] = [];
    if (showReturnPopup) {
      selectedList.forEach((item: any) => {
        let [code, batch, expiryDate, unitCost, mrp] = ["", "", "", "", ""];
        if (!disabled) {
          [code, batch, expiryDate, unitCost, mrp] = item.split("+");
        } else {
          [code, batch, expiryDate, unitCost, mrp] = [
            item.itemCode,
            item.batchInfo.batchNo,
            item.batchInfo.expiryDate,
            item.batchInfo.unitCost,
            item.batchInfo.mrp,
          ];
        }
        let lineItem = items.find(
          (line: any) =>
            line.itemCode === code &&
            line.batchInfo.batchNo === batch &&
            line.batchInfo.expiryDate === expiryDate &&
            line.batchInfo.unitCost === parseFloat(unitCost) &&
            line.batchInfo.mrp === parseFloat(mrp)
        );
        let currentBatch = lineItem?.batchInfo;
        let obj = {
          ...lineItem,
          batchNo: currentBatch.batchNo,
          expiryDate: currentBatch.expiryDate,
          unitCost: currentBatch.unitCost,
          mrp: currentBatch.mrp,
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
  }, [showReturnPopup, disabled, cancelOrder]);

  function onReset() {
    form.resetFields();
    setDisableReturn(false);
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
          disabled={disableReturn}
          className={`rounded-md bg-red-500 border-none text-white`}
          onClick={() => form.submit()}
        >
          Return
        </Button>
      </div>
    );
  }

  async function onSubmit(values: any) {
    try {
      await compareOrderInfo(activeOrder);
      setDisableReturn(true);
      form.validateFields();
      let totalRefundAmount: number = 0;
      let lineItemsList = JSON.parse(JSON.stringify([...orderInfo.lineItems]));
      let lineitems: any[] = [];
      for (let item of lineItemsList) {
        let key = `${item.itemCode}+${item.batchInfo.batchNo}+${item.batchInfo.expiryDate}+${item.batchInfo.unitCost}+${item.batchInfo.mrp}`;
        if (values[key]) {
          let findQtyValue = roundToTwo(values[key]);
          let amount = roundToTwo(findQtyValue * item?.batchInfo?.packMrp);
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
                amount * ((100 - item.discountInfo.discount) / 100);
              refundAmount =
                amount * ((100 - item.discountInfo.discount) / 100);
            }
          } else {
            totalRefundAmount += amount;
            refundAmount += amount;
          }
          let cgstAfterDiscount: number = roundToTwo(
            Number(item?.batchInfo?.packMrp) *
              findQtyValue *
              (Number(item.batchInfo.cgst) / 100)
          );
          let sgstAfterDiscount: number = roundToTwo(
            Number(item?.batchInfo?.packMrp) *
              findQtyValue *
              (Number(item.batchInfo.sgst) / 100)
          );
          if (item.discountInfo.discountType === DiscountType.PERCENTAGE) {
            cgstAfterDiscount = roundToTwo(
              ((Number(item?.batchInfo?.packMrp) * findQtyValue * Number(item.batchInfo.cgst)) /
                100) *
                ((100 - item.discountInfo.discount) / 100)
            );
            sgstAfterDiscount = roundToTwo(
              ((Number(item?.batchInfo?.packMrp) * findQtyValue * Number(item.batchInfo.sgst)) /
                100) *
                ((100 - item.discountInfo.discount) / 100)
            );
          } else if (item.discountInfo.discountType === DiscountType.RUPEE) {
            cgstAfterDiscount = roundToTwo(
              (Number(item?.batchInfo?.packMrp) * findQtyValue - item.discountInfo.discount) *
                (Number(item.batchInfo.cgst) / 100)
            );
            sgstAfterDiscount = roundToTwo(
              (Number(item?.batchInfo?.packMrp) * findQtyValue - item.discountInfo.discount) *
                (Number(item.batchInfo.sgst) / 100)
            );
          }
          let returnedQuantityInfo = {
            taxAmounts: [
              { type: "CGST", amount: cgstAfterDiscount },
              { type: "SGST", amount: sgstAfterDiscount },
            ],
            taxAmount: roundToTwo(
              (Number(item?.batchInfo?.packMrp) *
                findQtyValue *
                Number(item.batchInfo.gstPer)) /
                100
            ),
            taxAfterDiscount: roundToTwo(cgstAfterDiscount + sgstAfterDiscount),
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
      let payload = convertApprovalHeirarchyObject(
        orderInfo,
        lineitems,
        values
      );
      if (values.refundMode === RefundTypes?.REFUNDABLE) {
        payload.approvalLog.approvalType =
          ApprovalFlowTypes.PHARMACY_REFUND_APPROVAL;
        if (values.paymentMode === "neft") {
          payload.approvalLog.sourceInfo.refundInfo = {
            ...payload.approvalLog.sourceInfo.refundInfo,
            accountName: values.accountHolderName,
            accountNo: values.accountNumber,
            ifsc: values.ifscCode,
            bankName: values.bankName,
            accountType: values.accountType,
            paymentMode: values.paymentMode,
          };
        } else if (values.paymentMode.includes("upi")) {
          payload.approvalLog.sourceInfo.refundInfo = {
            ...payload.approvalLog.sourceInfo.refundInfo,
            paymentMode: values.paymentMode,
            referenceNo: values.referenceNo,
            upiDetails: {
              referenceNo: values.referenceNo,
              bankName: values.bankName,
            },
          };
        } else if (values.paymentMode.includes("card")) {
          payload.approvalLog.sourceInfo.refundInfo = {
            ...payload.approvalLog.sourceInfo.refundInfo,
            paymentMode: values.paymentMode,
            referenceNo: values.referenceNo,
            cardDetails: {
              referenceNo: values.referenceNo,
              cardType: values.cardType,
              cardNo: values.cardNo,
            },
          };
        } else {
          payload.approvalLog.sourceInfo.refundInfo = {
            ...payload.approvalLog.sourceInfo.refundInfo,
            paymentMode: values.paymentMode,
            referenceNo: values.referenceNo,
          };
        }
      }
      payload.approvalLog.sourceInfo.status =
        MedexOrderStatus.CANCELLATION_IN_PROGRESS;
      payload.approvalLog.sourceInfo.refundInfo = {
        ...payload.approvalLog.sourceInfo.refundInfo,
        refundMode: values?.refundMode || "",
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
      payload.approvalLog.sourceInfo.refundAmount =
        roundToTwo(totalRefundAmount);
      if (orderInfo.status === "credit_bill") {
        // Assuming `lineitems` is an array of items and the service call is asynchronous
        lineitems = await Promise.all(
          lineitems.map(async (item: any) => {
            let key = `${item.itemCode}+${item.batchInfo.batchNo}+${item.batchInfo.expiryDate}+${item.batchInfo.unitCost}+${item.batchInfo.mrp}`;
            if (values[key] && item.status === "cancel_requested") {
              const returnedInfo = item.returnedQuantityInfo;
              const returnObj = await pharamcyUsersService.returnQtyForItem({
                order_id: activeOrder.orderRefId,
                remarks: "return quantity",
                return_qty:
                  returnedInfo[returnedInfo.length - 1].refundQuantity,
                care_center_id:
                  loggedInUser?.decodedTokenInfo.facility.facilityId,
                return_bill_number: null,
                item_id: item.itemId,
                gst_per: item.batchInfo.gstPer,
                cgst: item.batchInfo.cgst,
                sgst: item.batchInfo.sgst,
                igst: item.batchInfo.igst,
                mrp: item.batchInfo.mrp,
                unit_cost: item.batchInfo.unitCost,
                expiry_date: item.batchInfo.expiryDate,
                batch_no: item.batchInfo.batchNo,
              });
              // Update the status of the returned item
              returnedInfo[returnedInfo.length - 1] = {
                ...returnedInfo[returnedInfo.length - 1],
                status: "approved",
              };
              // Return a new item with the updated status
              return { ...item, returnedQuantityInfo: returnedInfo };
            } else {
              // For items that do not require processing, return them unchanged
              return { ...item };
            }
          })
        );
        let updateOrderObj = {
          dueAmount:
            orderInfo?.dueAmount > totalRefundAmount
              ? roundToTwo(
                  roundToTwo(orderInfo.dueAmount) -
                    roundToTwo(totalRefundAmount)
                )
              : roundToTwo(
                  roundToTwo(totalRefundAmount) -
                    roundToTwo(orderInfo.dueAmount)
                ),
          lineItems: [...lineitems],
          refundableAmount:
            orderInfo?.dueAmount > totalRefundAmount
              ? roundToTwo(
                  roundToTwo(orderInfo.dueAmount) -
                    roundToTwo(totalRefundAmount)
                )
              : roundToTwo(
                  roundToTwo(totalRefundAmount) -
                    roundToTwo(orderInfo.dueAmount)
                ),
          customerToPay:
            orderInfo?.dueAmount > totalRefundAmount
              ? roundToTwo(
                  roundToTwo(orderInfo.dueAmount) -
                    roundToTwo(totalRefundAmount)
                )
              : roundToTwo(
                  roundToTwo(totalRefundAmount) -
                    roundToTwo(orderInfo.dueAmount)
                ),
          status: orderInfo.status,
          refundAmount:
            orderInfo?.dueAmount > totalRefundAmount
              ? roundToTwo(
                  roundToTwo(orderInfo.dueAmount) -
                    roundToTwo(totalRefundAmount)
                )
              : roundToTwo(
                  roundToTwo(totalRefundAmount) -
                    roundToTwo(orderInfo.dueAmount)
                ),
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
            let totalreturnQty = item.returnedQuantityInfo.reduce(
              (accm: number, child: any) => accm + child.refundQuantity,
              0
            );
            if (totalreturnQty === item.quantity) {
              count++;
              return { ...item, status: "cancelled" };
            } else {
              return { ...item };
            }
          }
        });
        if (count === lineitems.length) {
          updateOrderObj = {
            ...updateOrderObj,
            status: MedexOrderStatus.CANCELLED,
          };
        }
        let result: any = await pharamcyOrdersService.updateCreditBillOrder(
          updateOrderObj,
          orderInfo.orderId
        );
        if (result) {
          success("Order Returned Successfully");
          form.resetFields();
          setShowReturnPopup(false);
          setTimeout(() => {
            router.reload();
          }, 500);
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
              let key = `${item.itemCode}+${item.batchInfo.batchNo}+${item.batchInfo.expiryDate}+${item.batchInfo.unitCost}+${item.batchInfo.mrp}`;
              if (values[key] && item.status === "cancel_requested") {
                const returnedInfo = item.returnedQuantityInfo;
                const returnObj = await pharamcyUsersService.returnQtyForItem({
                  order_id: activeOrder.orderRefId,
                  remarks: "return quantity",
                  return_qty:
                    returnedInfo[returnedInfo.length - 1].refundQuantity,
                  care_center_id:
                    loggedInUser?.decodedTokenInfo.facility.facilityId,
                  return_bill_number: null,
                  item_id: item.itemId,
                  gst_per: item.batchInfo.gstPer,
                  cgst: item.batchInfo.cgst,
                  sgst: item.batchInfo.sgst,
                  igst: item.batchInfo.igst,
                  mrp: item.batchInfo.mrp,
                  unit_cost: item.batchInfo.unitCost,
                  expiry_date: item.batchInfo.expiryDate,
                  batch_no: item.batchInfo.batchNo,
                });
                // Update the status of the returned item
                returnedInfo[returnedInfo.length - 1] = {
                  ...returnedInfo[returnedInfo.length - 1],
                  status: "approved",
                };
                // Return a new item with the updated status
                return { ...item, status: "cancelled" };
              } else {
                // For items that do not require processing, return them unchanged
                return { ...item };
              }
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
            success("Order Returned Successfully");
            form.resetFields();
            setShowReturnPopup(false);
            setTimeout(() => {
              router.reload();
            }, 500);
          }
        } else {
          payload.approvalLog.sourceInfo.dueAmount = 0;
          payload.approvalLog.sourceInfo.refundableAmount = roundToTwo(
            roundToTwo(totalRefundAmount) - orderInfo.dueAmount
          );
          payload.approvalLog.sourceInfo.refundAmount = roundToTwo(
            roundToTwo(totalRefundAmount) - orderInfo.dueAmount
          );
          if (values.refundMode === RefundTypes?.REFUNDABLE) {
            payload.approvalLog.approvalType =
              ApprovalFlowTypes.PHARMACY_REFUND_APPROVAL;
            if (values.paymentMode === "neft") {
              payload.approvalLog.sourceInfo.refundInfo = {
                ...payload.approvalLog.sourceInfo.refundInfo,
                accountName: values.accountHolderName,
                accountNo: values.accountNumber,
                ifsc: values.ifscCode,
                bankName: values.bankName,
                accountType: values.accountType,
                paymentMode: values.paymentMode,
              };
            } else if (values.paymentMode.includes("upi")) {
              payload.approvalLog.sourceInfo.refundInfo = {
                ...payload.approvalLog.sourceInfo.refundInfo,
                paymentMode: values.paymentMode,
                referenceNo: values.referenceNo,
                upiDetails: {
                  referenceNo: values.referenceNo,
                  bankName: values.bankName,
                },
              };
            } else if (values.paymentMode.includes("card")) {
              payload.approvalLog.sourceInfo.refundInfo = {
                ...payload.approvalLog.sourceInfo.refundInfo,
                paymentMode: values.paymentMode,
                referenceNo: values.referenceNo,
                cardDetails: {
                  referenceNo: values.referenceNo,
                  cardType: values.cardType,
                  cardNo: values.cardNo,
                },
              };
            } else {
              payload.approvalLog.sourceInfo.refundInfo = {
                ...payload.approvalLog.sourceInfo.refundInfo,
                paymentMode: values.paymentMode,
                referenceNo: values.referenceNo,
              };
            }
          }
          let result = await ordersService.createApprovallog(payload);
          if (
            result.data.approvalHierarchyLog.message !== "no approvals found"
          ) {
            let message = result.data.approvalHierarchyLog.message;
            success(message);
            form.resetFields();
            setShowReturnPopup(false);
            setTimeout(() => {
              router.reload();
            }, 500);
          } else {
            let lineitemsArr = await Promise.all(
              payload.approvalLog.sourceInfo.lineItems.map(
                async (item: any) => {
                  let key = `${item.itemCode}+${item.batchInfo.batchNo}+${item.batchInfo.expiryDate}+${item.batchInfo.unitCost}+${item.batchInfo.mrp}`;
                  if (values[key] && item.status === "cancel_requested") {
                    const returnedInfo = item?.returnedQuantityInfo;
                    const returnObj =
                      await pharamcyUsersService.returnQtyForItem({
                        order_id: activeOrder.orderRefId,
                        remarks: "return quantity",
                        return_qty:
                          returnedInfo[returnedInfo.length - 1].refundQuantity,
                        care_center_id:
                          loggedInUser?.decodedTokenInfo.facility.facilityId,
                        return_bill_number: null,
                        item_id: item.itemId,
                        gst_per: item.batchInfo.gstPer,
                        cgst: item.batchInfo.cgst,
                        sgst: item.batchInfo.sgst,
                        igst: item.batchInfo.igst,
                        mrp: item.batchInfo.mrp,
                        unit_cost: item.batchInfo.unitCost,
                        expiry_date: item.batchInfo.expiryDate,
                        batch_no: item.batchInfo.batchNo,
                      });
                    // Update the status of the returned item
                    returnedInfo[returnedInfo.length - 1] = {
                      ...returnedInfo[returnedInfo.length - 1],
                      status: "pending",
                    };
                    // Return a new item with the updated status
                    return { ...item, status: "cancel_requested" };
                  } else {
                    // For items that do not require processing, return them unchanged
                    return { ...item };
                  }
                }
              )
            );
            payload.approvalLog.sourceInfo = {
              ...payload.approvalLog.sourceInfo,
              lineItems: lineitemsArr.map((item: any) => {
                if (item.status === "cancel_requested") {
                  const returnedInfo = item?.returnedQuantityInfo;
                  if (returnedInfo) {
                    if (
                      returnedInfo[returnedInfo.length - 1]?.status ===
                      "pending"
                    ) {
                      returnedInfo[returnedInfo.length - 1] = {
                        ...returnedInfo[returnedInfo.length - 1],
                        status: "approved",
                      };
                    }
                  }
                  return {
                    ...item,
                    returnedQuantityInfo: returnedInfo,
                    status: "cancelled",
                  };
                }
                return { ...item };
              }),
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
            if (payload.approvalLog.sourceInfo.refundAmount > 0) {
              let res: any = await pharamcyOrdersService.cancelOrder({
                orderId: orderInfo.orderId,
              });
            }
            if (result) {
              message.success("Order Returned Successfully.", 2);
              form.resetFields();
              setShowReturnPopup(false);
              setTimeout(() => {
                router.reload();
              }, 500);
            }
          }
        }
      }
    } catch (error: any) {
      console.error(error);
      message.error(error.message, 5);
      if (error.message === "Invalid Operation.") {
        setTimeout(() => {
          router.reload();
        }, 500);
      }
    }
  }

  const success = (text: any) => {
    message.success(text, 2);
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
    let checkPaymentChange = all.find(
      (item: any) => item.name[0] === "paymentMode"
    );
    console.log(selectedPaymentMode);
    if (checkPaymentChange && checkPaymentChange.touched) {
      setSelectedPaymentMode(checkPaymentChange.value);
    }
    if (
      checkRefundActive &&
      checkRefundActive.touched &&
      checkRefundActive.value === RefundTypes?.REFUNDABLE
    ) {
      setShowBankDetails(true);
    } else {
      setShowBankDetails(false);
      form.setFieldValue("paymentMode", null);
      setSelectedPaymentMode(null);
    }
  }

  return (
    <Modal
      open={showReturnPopup}
      className="w-4/5"
      title={<div className="text-lg text-red-500 font-bold">Return Items</div>}
      onCancel={() => setShowReturnPopup(false)}
      footer={disabled ? null : renderFooter()}
    >
      <Form
        form={form}
        name="control-hooks"
        onFieldsChange={handleChanges}
        onFinish={onSubmit}
      >
        <Table
          rowKey={(record: any) =>
            `${record.itemCode}+${record.batchInfo.batchNo}+${record.batchInfo.expiryDate}+${record.batchInfo.unitCost}+${record.batchInfo.mrp}`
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
                          required={
                            orderInfo.status === "credit_bill" &&
                            refundItem.label === "refundMode"
                              ? false
                              : true
                          }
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
                              (orderInfo.status === "credit_bill" &&
                                refundItem.label === "refundMode") ||
                              disabled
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
                              message: `${convertString(
                                refundItem.label
                              )} is required`,
                            },
                          ]}
                        >
                          <Input
                            maxLength={refundItem.maxLength}
                            disabled={disabled}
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
                            disabled={disabled}
                            fileList={fileList}
                            onChange={(e: any) => handleFileUpload(e)}
                          >
                            <Button
                              style={{ height: "32px" }}
                              disabled={disabled}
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
            <div className="grid gap-x-6 grid-cols-4">
              <div key={`paymentMode`} className="flex flex-col gap-1">
                <label className="flex items-center gap-1">
                  {convertString("paymentMode")}
                  <span className="text-red-500">*</span>
                </label>
                <Form.Item
                  name={"paymentMode"}
                  rules={[
                    {
                      required: true,
                      message: `${convertString("paymentMode")} is required`,
                    },
                  ]}
                >
                  <Select
                    disabled={disabled}
                    options={paymentModeOptions.map((item: any) => {
                      return {
                        label: returnPaymentType(item.gatewayName),
                        value: item.gatewayName,
                      };
                    })}
                    placeholder={`Select ${convertString("paymentMode")}`}
                    className="flex items-center"
                    style={{ height: "32px" }}
                  />
                </Form.Item>
              </div>
            </div>
          )}
          {selectedPaymentMode === "neft" && (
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
                                disabled={disabled}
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
                                disabled={disabled}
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
          <div className="grid gap-x-6 grid-cols-4">
            {selectedPaymentMode && selectedPaymentMode !== "neft" && (
              <div key={`referenceNo`} className="flex flex-col gap-1">
                <label className="flex items-center gap-1">
                  {convertString("referenceNo")}
                  <span className="text-red-500">*</span>
                </label>
                <Form.Item
                  name={"referenceNo"}
                  rules={[
                    {
                      required: true,
                      message: `${convertString("referenceNo")} is required`,
                    },
                  ]}
                >
                  <Input
                    placeholder={`Enter ${convertString("referenceNo")}`}
                    maxLength={64}
                    disabled={disabled}
                    className="flex items-center rounded-md"
                    style={{ height: "32px" }}
                  />
                </Form.Item>
              </div>
            )}
            {selectedPaymentMode === "upi" && (
              <div key={`bankName`} className="flex flex-col gap-1">
                <label className="flex items-center gap-1">
                  {convertString("bankName")}
                  <span className="text-red-500">*</span>
                </label>
                <Form.Item
                  name={"bankName"}
                  rules={[{ required: true, message: "Bank Name is required" }]}
                >
                  <Select
                    options={bankNameOptions}
                    disabled={disabled}
                    placeholder={`Select ${convertString("bankName")}`}
                    className="flex items-center rounded-md"
                    style={{ height: "32px" }}
                  />
                </Form.Item>
              </div>
            )}
            {selectedPaymentMode && selectedPaymentMode?.includes("card") && (
              <>
                <div key={`cardType`} className="flex flex-col gap-1">
                  <label className="flex items-center gap-1">
                    {convertString("cardType")}
                    <span className="text-red-500">*</span>
                  </label>
                  <Form.Item
                    name={"cardType"}
                    rules={[
                      { required: true, message: "Card Type is required" },
                    ]}
                  >
                    <Select
                      options={cardTypesOptions}
                      disabled={disabled}
                      placeholder={`Select ${convertString("cardType")}`}
                      className="flex items-center rounded-md"
                      style={{ height: "32px" }}
                    />
                  </Form.Item>
                </div>
                <div key={`cardNo`} className="flex flex-col gap-1">
                  <label className="flex items-center gap-1">
                    {convertString("cardNo")}
                    <span className="text-red-500">*</span>
                  </label>
                  <Form.Item
                    name={"cardNo"}
                    rules={[
                      { required: true, message: "Credit Card No is required" },
                    ]}
                  >
                    <InputNumber
                      type="number"
                      placeholder={`Enter last 4 digits of ${convertString(
                        "cardNo"
                      )}`}
                      className="flex w-full items-center rounded-md"
                      maxLength={4}
                      disabled={disabled}
                      minLength={4}
                      min={1000}
                      max={9999}
                      style={{ height: "32px" }}
                    />
                  </Form.Item>
                </div>
              </>
            )}
          </div>
        </div>
      </Form>
    </Modal>
  );
});

export default ReturnPopUpComponent;
