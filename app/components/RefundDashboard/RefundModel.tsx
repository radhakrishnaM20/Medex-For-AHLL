import { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import Link from "next/link";
import {
  Breadcrumb,
  Button,
  Card,
  Collapse,
  DatePicker,
  Descriptions,
  Form,
  Input,
  InputNumber,
  message,
  Select,
  Statistic,
  TableProps,
  Upload,
} from "antd";
import dayjs from "dayjs";
import {
  ClipboardCheck,
  ReceiptIndianRupeeIcon,
  UploadIcon,
} from "lucide-react";

import {
  formatUnixToDDMMYYYYWithTime,
  returnPaymentType,
  roundToTwo,
} from "../../utilities/commons";
import TrackApprovalsSlider from "../Billing/TrackApprovalsSlider";
import creditNoteService from "../../services/creditNote.service";
import DataTable from "../../common/DataTable/DataTableComponent";
import BillCustomerInfo from "../Billing/BillCustomerInfo";
import ordersService from "../../services/orders.service";
import StatusBadge from "../../common/Status/StatusBadge";
import ViewDepositTransactions from "./slider";
import blobService from "../../services/blob.service";
import { nanoid } from "nanoid";
import { CreditNoteStatus } from "../../models/MedexOrder";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import {
  PAYMENT_MODES,
  PAYMENT_MODES_RESPONSE,
  PREFERENCE_TYPES,
} from "../../constants";
import patientDepositService from "../../services/patientDeposit.service";

const { Panel } = Collapse;

const RefundModel = () => {
  const router: NextRouter = useRouter();
  // state variables
  const scopes = useAppSelector((state: RootState) => state.preferences);
  const loggedInUserInfo = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showPayment, setShowPayment] = useState<boolean>(false);
  const [creditNoteInfo, setCreditNoteInfo] = useState<any>(null);
  const [paymentModesList, setPaymentModesList] = useState<any>([]);
  const [approvalInfo, setApprovalInfo] = useState<any>(null);
  const [showApprovalsSlider, setShowApprovalsSlider] =
    useState<boolean>(false);

  // side-effects
  useEffect(() => {
    if (router.query && router.query.creditNoteId && scopes) {
      const creditId: any = router.query.creditNoteId;
      getCreditNoteInfo(creditId);
    }
  }, [router.query, scopes]);

  async function getCreditNoteInfo(creditNoteId: string) {
    try {
      const authToken: any = localStorage.getItem(`exchangeToken`);
      const response: any = await creditNoteService.getCreditNoteByCreditNoteId(
        router.query.creditNoteId,
        authToken
      );
      let paymentPreferences: any[] = scopes.filter(
        (preferences: any) =>
          preferences.preferenceType === PREFERENCE_TYPES?.PAYMENT_MODES
      );
      let availableModes: any[] =
        paymentPreferences[0]?.preferenceInfo?.gateways.filter(
          (item: any) => item.isEnabled
        );
      availableModes = availableModes.map((item: any) => {
        return {
          label: returnPaymentType(item.gatewayName),
          value: item.gatewayName,
        };
      });
      availableModes = availableModes.filter(
        (item: any) => item.label !== undefined
      );
      if (response?.data?.CreditNote?.patientDepositId) {
        availableModes = availableModes.filter(
          (item: any) => !(item.value === "patient_deposit")
        );
      }
      if (response?.data?.CreditNote?.orderType === "pharmacy") {
        availableModes = availableModes.filter(
          (item: any) => item.value !== "patient_deposit"
        );
      }
      setPaymentModesList(availableModes);
      setCreditNoteInfo(response.data.CreditNote);
    } catch (error: any) {
      console.error(error);
      message.error(`Something went wrong. Try again.`, 2);
    } finally {
      setLoading(false);
    }
  }

  function renderHeader(data: any) {
    function routeToCustomerPage() {
      router.push(`/customer/${data?.customerInfo?.medexUID}`);
    }
    return (
      <div className="">
        <span className="">Customer Info: </span>
        <Button
          onClick={() => routeToCustomerPage()}
          type="text"
          className="h-max p-0 m-0 text-blue-500 underline font-semibold"
        >
          {data?.customerInfo?.appUserDisplayId}
        </Button>
      </div>
    );
  }

  const columns: TableProps<any>["columns"] = [
    {
      key: "itemId",
      dataIndex: "itemId",
      title: "S.No",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-12">{index + 1}</div>;
      },
    },
    {
      key: "itemName",
      dataIndex: "itemName",
      title: "Item Name",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-40">{value}</div>;
      },
    },
    {
      key: "rateCardInfo",
      dataIndex: "rateCardInfo",
      title: "Rate Card",
      render(value, record, index) {
        return <div className="w-40">{value.rateCardName}</div>;
      },
    },
    {
      key: "status",
      dataIndex: "status",
      title: "Status",
      render(value, record, index) {
        return (
          <div className="w-40">
            <StatusBadge status={value} />
          </div>
        );
      },
    },
    {
      key: "unitPrice",
      dataIndex: "unitPrice",
      title: "Unit Price",
      render(value, record, index) {
        return (
          <div className="min-w-24">
            <Statistic
              prefix={"₹"}
              precision={2}
              valueStyle={{
                fontSize: "14px",
                color: "oklch(62.3% 0.214 259.815)",
              }}
              value={value}
            />
          </div>
        );
      },
    },
    {
      key: "quantity",
      dataIndex: "quantity",
      title: "Quantity",
      render(value, record, index) {
        return <div className="w-20">{value}</div>;
      },
    },
    {
      key: "discountInfo",
      dataIndex: "discountInfo",
      title: "Discount",
      render(value, record, index) {
        return (
          <div className="w-20 flex items-center">
            {value.discountType === "PERCENTAGE" ? "" : "₹"} <Statistic value={value?.discount} precision={2} valueStyle={{ fontSize: "14px" }} />
            {value.discountType === "PERCENTAGE" ? "%" : ""}
          </div>
        );
      },
    },
    {
      key: "price",
      dataIndex: "price",
      title: "Gross Amount",
      render(value, record, index) {
        return (
          <div className="w-24">
            <Statistic
              prefix={"₹"}
              precision={2}
              valueStyle={{
                fontSize: "14px",
                color: "oklch(62.3% 0.214 259.815)",
              }}
              value={value}
            />
          </div>
        );
      },
    },
    {
      key: "priceAfterDiscount",
      dataIndex: "priceAfterDiscount",
      title: "Discounted Gross Amount",
      render(value, record, index) {
        return (
          <div className="w-44">
            <Statistic
              prefix={"₹"}
              precision={2}
              valueStyle={{
                fontSize: "14px",
                color: "oklch(62.3% 0.214 259.815)",
              }}
              value={value}
            />
          </div>
        );
      },
    },
    {
      key: "taxAmount",
      dataIndex: "taxAmount",
      title: "Tax Amount",
      fixed: "right",
      render(value, record, index) {
        return (
          <div className="w-24">
            <Statistic
              prefix={"₹"}
              precision={2}
              valueStyle={{
                fontSize: "14px",
                color: "oklch(62.3% 0.214 259.815)",
              }}
              value={value}
            />
          </div>
        );
      },
    },
    {
      key: "totalAfterDiscount",
      dataIndex: "totalAfterDiscount",
      title: "Net Amount",
      fixed: "right",
      render(value, record, index) {
        return (
          <div className="w-24">
            <Statistic
              prefix={"₹"}
              precision={2}
              valueStyle={{
                fontSize: "14px",
                color: "oklch(62.3% 0.214 259.815)",
              }}
              value={value || record.netValue}
            />
          </div>
        );
      },
    },
  ];

  async function handleApprovalsSlider() {
    const getApprovalsList: any = await ordersService.trackApprovalLog(
      creditNoteInfo?.orderId
    );
    let apporvalInfo: any = getApprovalsList.data.approvalList.find(
      (item: any) => item.metaInfo.updatedAt === creditNoteInfo.createdAt
    );
    setApprovalInfo(apporvalInfo);
    setShowApprovalsSlider(true);
  }

  console.log(fileList);

  async function onFinish(values: any) {
    try {
      setLoading(true);
      let tempRefundAmountArray: any = [];
      let refundAmontArray: any = {
        refundedMode: returnPaymentType(values.paymentMode),
        refundedAmount: Number(values.paymentAmount),
        transactionReferenceNo: values.transactionId,
        transactionDate: Math.floor(
          new Date(values.paymentDate).getTime() / 1000
        ),
        refundedRemarks: values.remarks,
        uploadDoc: { url: fileList[0].url, documentName: fileList[0].name },
        paymentGateway: returnPaymentType(values.paymentMode),
        paymentReceivedBy: loggedInUserInfo?.metaInfo?.updatedBy,
      };
      tempRefundAmountArray.push({ ...refundAmontArray });

      if (values.paymentMode === "patient_deposit") {
        const patientDepositFilter: any =
          await patientDepositService.getPatientDepositByAppUserId(
            creditNoteInfo?.customerInfo?.appUserId
          );
        if (values.paymentAmount > 0) {
          if (
            patientDepositFilter?.data?.singlePatientDepositData === null ||
            patientDepositFilter?.data?.singlePatientDepositData === undefined
          ) {
            message.error(`Add Patient Deposit before Process the Refund.`, 2);
            return;
          } else {
            refundAmontArray = {
              refundedMode: "medex_patientDeposit",
              paymentMode: "medex_patientDeposit",
              refundedAmount: Number(values.paymentAmount),
              transactionReferenceNo: values.transactionId,
              transactionDate: Math.floor(
                new Date(values.paymentDate).getTime() / 1000
              ),
              refundedRemarks: values.remarks,
              uploadDoc: { url: fileList[0].url, documentName: fileList[0].name },
              paymentGateway: PAYMENT_MODES_RESPONSE?.DEPOSIT,
              paymentReceivedBy: loggedInUserInfo?.metaInfo?.updatedBy,
            };
            tempRefundAmountArray.push({ ...refundAmontArray });
          }
        }
      }

      if (values.paymentAmount > 0 && values.paymentMode === "one_apollo") {
        (refundAmontArray = {
          refundedMode: PAYMENT_MODES?.LOYALTYPOINT,
          paymentMode: PAYMENT_MODES?.LOYALTYPOINT,
          refundedAmount: Number(values.paymentAmount),
          transactionReferenceNo: values.transactionId,
          transactionDate: Math.floor(
            new Date(values.paymentDate).getTime() / 1000
          ),
          refundedRemarks: values.remarks,
          uploadDoc: { url: fileList[0].url, documentName: fileList[0].name },
          paymentGateway: PAYMENT_MODES_RESPONSE?.LOYALTYPOINT,
          paymentReceivedBy: loggedInUserInfo?.metaInfo?.updatedBy,
        }),
          tempRefundAmountArray.push({ ...refundAmontArray });
      }
      let totalRefundedAmount: number = 0;
      let totalUpdatedAmount: number = creditNoteInfo?.refundedInfo.reduce((accm: any, item: any) => accm += item.refundedAmount, 0);
      totalRefundedAmount =
        tempRefundAmountArray.length > 0
          ? totalRefundedAmount +
            tempRefundAmountArray?.reduce(
              (total: number, mode: any) => total + mode.refundedAmount,
              0
            )
          : 0;
      let CreditNotesData = {
        creditNoteId: creditNoteInfo?.creditNoteId,
        invoiceId: creditNoteInfo?.invoiceId,
        orderId: creditNoteInfo?.orderId,
        depositId: creditNoteInfo?.depositId,
        patientDepositId: creditNoteInfo?.patientDepositId,
        clientId: creditNoteInfo?.clientId,
        status:
          roundToTwo(creditNoteInfo?.creditAmount) ===
          roundToTwo(Number(totalUpdatedAmount) + Number(totalRefundedAmount))
            ? "refunded"
            : "partially refunded",
        creditNoteDisplayId: creditNoteInfo?.creditNoteDisplayId,
        createdAt: creditNoteInfo?.createdAt, // epoch time at which the credit note was created.
        customerInfo: creditNoteInfo?.customerInfo,
        employerInfo: creditNoteInfo?.employerInfo,
        refBillId: creditNoteInfo?.refBillId,
        facilityInfo: creditNoteInfo?.facilityInfo,
        lineItems: creditNoteInfo?.lineItems, // items against refund
        rateCardInfo: creditNoteInfo?.lineItems.rateCardInfo,
        totalAmount: creditNoteInfo?.totalAmount,
        creditAmount: creditNoteInfo?.creditAmount,
        creditTo: creditNoteInfo?.creditTo,
        templateInfo: creditNoteInfo?.templateInfo,

        notes: creditNoteInfo?.notes, //short note for the credit note

        metaInfo: creditNoteInfo?.metaInfo,
        refundInfo: {
          accountName: creditNoteInfo?.refundInfo?.accountName,
          accountNo: creditNoteInfo?.refundInfo?.accountNo,
          ifsc: creditNoteInfo?.refundInfo?.ifsc,
          bankName: creditNoteInfo?.refundInfo?.bankName,
          documents: creditNoteInfo?.refundInfo?.documents,
          paymentMode: values.paymentMode,
          cardDetails: {},
          upiDetails: {},
        },
        refundedInfo: tempRefundAmountArray,
      };

      if (values.paymentMode?.includes("card")) {
        CreditNotesData = {
          ...CreditNotesData,
          refundInfo: {
            ...CreditNotesData.refundInfo,
            cardDetails: {
              ...creditNoteInfo.refundInfo.cardDetails,
            },
          },
        };
      } else if (values.paymentMode?.includes("upi")) {
        CreditNotesData = {
          ...CreditNotesData,
          refundInfo: {
            ...CreditNotesData.refundInfo,
            upiDetails: {
              bankType: creditNoteInfo?.refundInfo.upiDetails.bankType,
              upiId: "",
            },
          },
        };
      }
      let updateAhllCreditNote =
        await creditNoteService.updateAhllCreditNoteByCreditNoteId(
          CreditNotesData?.facilityInfo?.facilityId,
          CreditNotesData
        );
        if (updateAhllCreditNote) {
          message.success(`Refund updated successfully.`, 2);
          await getCreditNoteInfo(creditNoteInfo?.creditNoteId);
        }
    } catch (error: any) {
    } finally {
      setLoading(false);
    }
  }

  const beforeUpload = (file: any) => {
    const isAllowedType =
      file.type === "application/pdf" || file.type.startsWith("image/"); // PDF or images only
    if (!isAllowedType) {
      message.error("You can only upload PDF or image files!");
    }
    const isLt2M = file.size / 1024 / 1024 < 2; // max 2MB
    if (!isLt2M) {
      message.error("File must be smaller than 2MB!");
    }
    return isAllowedType && isLt2M;
  };

  function renderFooter() {
    return (
      <div className="w-full justify-end border-gray-200 flex gap-2">
        <Button
          htmlType="reset"
          className="border-none rounded-md shadow-md"
          onClick={() => {
            form.resetFields();
            setFileList([]);
          }}
        >
          Cancel
        </Button>
        <Button
          htmlType="submit"
          className={`rounded-md bg-red-500 border-none text-white`}
          onClick={() => form.submit()}
        >
          Refund
        </Button>
      </div>
    );
  }

  const handleCustomUpload = async ({ file, onSuccess, onError }: any) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const photoid = nanoid();
      const data = {
        photoid,
        thumbnailWidth: 65,
        thumbnailHeight: 65,
        file: formData,
      };
      const uploadResult: any = await blobService.uploadBlob(data);
      // update fileList to show uploaded file in Form
      setFileList([
        {
          uid: file.uid,
          name: file.name,
          status: "done",
          url: uploadResult.data.data.blobUrl, // ensure blobService returns a URL
        },
      ]);
      message.success(`File uploaded successfully`);
      onSuccess("ok");
    } catch (error) {
      console.error(error);
      message.error(`File upload failed.`);
      onError({ error });
    }
  };

  function renderIntialPayment(): number {
    if (creditNoteInfo) {
      if (creditNoteInfo?.refundedInfo && creditNoteInfo?.refundedInfo?.length > 0) {
        let sumRefund: number = creditNoteInfo.refundedInfo.reduce((accm: any, item: any) => accm += item.refundedAmount, 0);
        let totalAmount: number = roundToTwo(creditNoteInfo?.creditAmount - sumRefund);
        return totalAmount; 
      }
      return creditNoteInfo?.creditAmount;
    }
    return 0;
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="shadow-md p-3 bg-blue-50 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Breadcrumb>
              <Breadcrumb.Item key={"home"}>
                <Link href={"/home"}>
                  <span className="cursor-pointer">Home</span>
                </Link>
              </Breadcrumb.Item>
              <Breadcrumb.Item key={"refundDashboard"}>
                <Link href={"/refundDashboard/refundDashboard"}>
                  <span className="cursor-pointer">Refund Dashboard</span>
                </Link>
              </Breadcrumb.Item>
              <Breadcrumb.Item key={creditNoteInfo?.creditNoteDisplayId}>
                {creditNoteInfo?.creditNoteDisplayId}
              </Breadcrumb.Item>
            </Breadcrumb>
            <StatusBadge status={creditNoteInfo?.status} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="billId" className="text-xs font-semibold">
              Bill No.
            </label>
            <div id="billId" className="text-blue-500 font-semibold italic">
              {creditNoteInfo?.refBillId ? creditNoteInfo?.refBillId : "--"}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button
              icon={<ReceiptIndianRupeeIcon size={18} />}
              onClick={() => setShowPayment(true)}
              className="flex items-center gap-1 rounded-md bg-green-500 border-green-500 text-white"
            >
              View Payment Details
            </Button>
            <Button
              icon={<ClipboardCheck size={18} />}
              onClick={() => handleApprovalsSlider()}
              className="flex items-center gap-1 rounded-md bg-blue-500 border-blue-500 text-white"
            >
              Track Apporval
            </Button>
          </div>
        </div>
        <div className="content flex flex-col gap-2 px-2">
          <Collapse defaultActiveKey={["0"]} className="mt-1 customCollapse">
            <Panel
              header={renderHeader(creditNoteInfo)}
              key="1"
              className="bg-white"
            >
              <BillCustomerInfo customerDetails={creditNoteInfo} />
            </Panel>
          </Collapse>
          <Card
            className="rounded-md custom-card-desc"
            title="Credit Note Details"
            loading={loading}
            bodyStyle={{ padding: "8px" }}
          >
            <div className="flex flex-col gap-2">
              <Descriptions bordered>
                <Descriptions.Item label="Credit For">
                  {creditNoteInfo?.creditFor}
                </Descriptions.Item>
                <Descriptions.Item label="Credit Amount">
                  <Statistic
                    prefix={"₹"}
                    precision={2}
                    valueStyle={{
                      fontSize: "14px",
                      color: "oklch(62.3% 0.214 259.815)",
                    }}
                    value={creditNoteInfo?.creditAmount}
                  />
                </Descriptions.Item>
                <Descriptions.Item label="Total Amount">
                  <Statistic
                    prefix={"₹"}
                    precision={2}
                    valueStyle={{
                      fontSize: "14px",
                      color: "oklch(62.3% 0.214 259.815)",
                    }}
                    value={creditNoteInfo?.totalAmount}
                  />
                </Descriptions.Item>
                <Descriptions.Item label="Credit Note Created At">
                  {formatUnixToDDMMYYYYWithTime(creditNoteInfo?.createdAt)}
                </Descriptions.Item>
                <Descriptions.Item label="Remarks">
                  {creditNoteInfo?.notes || "--"}
                </Descriptions.Item>
              </Descriptions>
              {creditNoteInfo?.lineItems &&
                creditNoteInfo?.lineItems.length > 0 && (
                  <DataTable
                    columns={columns}
                    dataSource={creditNoteInfo?.lineItems}
                    scrollY={500}
                    loading={loading}
                    rowKey={"itemId"}
                    emptyText="No Items Found."
                  />
                )}
              <Descriptions
                className="custom-descriptions"
                bordered
                title="Account Details"
              >
                <Descriptions.Item label="Account Holder Name">
                  {creditNoteInfo?.refundInfo?.accountName || "--"}
                </Descriptions.Item>
                <Descriptions.Item label="Account No">
                  {creditNoteInfo?.refundInfo?.accountNo || "--"}
                </Descriptions.Item>
                <Descriptions.Item label="IFSC Code">
                  {creditNoteInfo?.refundInfo?.ifsc || "--"}
                </Descriptions.Item>
                <Descriptions.Item label="Bank Name">
                  {creditNoteInfo?.refundInfo?.bankName || "--"}
                </Descriptions.Item>
                <Descriptions.Item label="Account Type">
                  {creditNoteInfo?.refundInfo?.accountType ? creditNoteInfo?.refundInfo?.accountType === 1
                    ? "Savings"
                    : "Current" : "--"}
                </Descriptions.Item>
              </Descriptions>
            </div>
          </Card>
          {(creditNoteInfo?.status === CreditNoteStatus.INITIATED ||
            creditNoteInfo?.status === CreditNoteStatus.PARTIALLY_REFUND) && (
              <Card
                className="rounded-md custom-card-desc"
                title="Refund Details"
                headStyle={{}}
                extra={renderFooter()}
                loading={loading}
                bodyStyle={{ padding: "8px" }}
              >
                <Form
                  form={form}
                  layout="horizontal"
                  initialValues={{
                    paymentMode: "neft",
                    paymentAmount: renderIntialPayment(),
                    paymentDate: dayjs(),
                    transactionId: null,
                    remarks: null,
                    paymentReceipt: [],
                  }}
                  onFinish={onFinish}
                  className="mb-4 flex flex-wrap gap-3"
                >
                  <div className="flex flex-wrap gap-6">
                    <div className="flex items-start gap-2">
                      <div className="flex flex-col gap-1">
                        <label
                          className="font-normal text-md"
                          htmlFor="paymentMode"
                        >
                          Payment Mode <span className="text-red-500">*</span>
                        </label>
                        <Form.Item
                          name="paymentMode"
                          rules={[
                            {
                              required: true,
                              message: `Payment Mode is required`,
                            },
                          ]}
                        >
                          <Select
                            id="paymentMode"
                            className="rounded-md w-60"
                            allowClear={false}
                            options={paymentModesList}
                            placeholder="Select Payment Mode"
                          />
                        </Form.Item>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label
                          className="font-normal text-md"
                          htmlFor="paymentAmount"
                        >
                          Payment Amount <span className="text-red-500">*</span>
                        </label>
                        <Form.Item
                          name="paymentAmount"
                          rules={[
                            {
                              required: true,
                              message: `Payment Amount is required`,
                            },
                            {
                              validator: (_, value) => {
                                if (
                                  Number(value) > creditNoteInfo.creditAmount
                                ) {
                                  return Promise.reject(
                                    new Error(
                                      `Amount cannot exceed total amount`
                                    )
                                  );
                                }
                                return Promise.resolve();
                              },
                            },
                          ]}
                        >
                          <InputNumber
                            id="paymentAmount"
                            type="number"
                            min={0}
                            className="rounded-md w-60"
                            placeholder="Enter Payment Amount"
                          />
                        </Form.Item>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label
                          className="font-normal text-md"
                          htmlFor="paymentDate"
                        >
                          Payment Date <span className="text-red-500">*</span>
                        </label>
                        <Form.Item name="paymentDate">
                          <DatePicker
                            id="paymentDate"
                            showTime={{
                              use12Hours: true,
                              format: "hh:mm A",
                            }}
                            format="DD/MM/YYYY hh:mm A"
                            className="rounded-md w-60"
                            style={{ width: "100%" }}
                            allowClear={false}
                            placeholder="Select date and time"
                            disabledDate={(current: any) =>
                              current && current > dayjs().endOf("day")
                            }
                            disabledTime={(current) => {
                              const now: any = dayjs();
                              if (current && current.isSame(now, "day")) {
                                return {
                                  disabledHours: () =>
                                    Array.from({ length: 24 }, (_, i) =>
                                      i > now.hour() ? i : -1
                                    ).filter((i) => i !== -1),
                                  disabledMinutes: () =>
                                    current.hour() === now.hour()
                                      ? Array.from({ length: 60 }, (_, i) =>
                                          i > now.minute() ? i : -1
                                        ).filter((i) => i !== -1)
                                      : [],
                                  disabledSeconds: () =>
                                    current.hour() === now.hour() &&
                                    current.minute() === now.minute()
                                      ? Array.from({ length: 60 }, (_, i) =>
                                          i > now.second() ? i : -1
                                        ).filter((i) => i !== -1)
                                      : [],
                                };
                              }
                              return {};
                            }}
                          />
                        </Form.Item>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label
                          className="font-normal text-md"
                          htmlFor="transactionId"
                        >
                          Transaction Id <span className="text-red-500">*</span>
                        </label>
                        <Form.Item
                          name="transactionId"
                          rules={[
                            {
                              required: true,
                              message: "Transaction Id is required.",
                            },
                          ]}
                        >
                          <Input
                            id="transactionId"
                            placeholder="Enter Transaction Id"
                            className="w-60 rounded-md"
                          />
                        </Form.Item>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label
                          className="font-normal text-md"
                          htmlFor="remarks"
                        >
                          Remarks <span className="text-red-500">*</span>
                        </label>
                        <Form.Item
                          name="remarks"
                          rules={[
                            {
                              required: true,
                              message: "Remarks is required.",
                            },
                          ]}
                        >
                          <Input
                            id="remarks"
                            placeholder="Enter Remarks"
                            className="w-60 rounded-md"
                          />
                        </Form.Item>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-normal text-md" htmlFor="remarks">
                        Payment Receipt <span className="text-red-500">*</span>
                      </label>
                      <Form.Item
                        name="paymentReceipt"
                        valuePropName="fileList"
                        getValueFromEvent={(e) => e?.fileList}
                        rules={[
                          {
                            required: true,
                            message: "Payment receipt is required",
                          },
                        ]}
                      >
                        <Upload
                          name="paymentReceipt"
                          className="w-60 overflow-auto"
                          customRequest={handleCustomUpload}
                          listType="text"
                          beforeUpload={beforeUpload}
                          disabled={fileList.length > 0}
                          fileList={fileList}
                          maxCount={1}
                        >
                          <Button
                            className="flex items-center text-blue-500 border-blue-500 rounded-md gap-1"
                            disabled={fileList.length > 0}
                            icon={<UploadIcon size={"16"} />}
                          >
                            Click to Upload
                          </Button>
                        </Upload>
                      </Form.Item>
                    </div>
                  </div>
                </Form>
              </Card>
            )}
        </div>
      </div>
      <ViewDepositTransactions
        show={showPayment}
        setShow={setShowPayment}
        depositId={creditNoteInfo?.depositId}
        creditNoteAPIData={creditNoteInfo}
      />
      <TrackApprovalsSlider
        show={showApprovalsSlider}
        setShow={setShowApprovalsSlider}
        approvalListOrders={approvalInfo}
      />
    </>
  );
};

export default RefundModel;