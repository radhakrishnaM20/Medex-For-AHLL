import React, { useEffect, useState, useReducer, useMemo } from "react";
import {
  Button,
  Drawer,
  message,
  Select,
  Descriptions,
  Statistic,
  TableProps,
  Form,
  Input,
  DatePicker,
  InputNumber,
} from "antd";
import {
  ReceiptRefundIcon,
  TrashIcon,
  ViewGridAddIcon,
} from "@heroicons/react/outline";
import { useWatch } from "antd/lib/form/Form";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { nanoid } from "nanoid";

import DebounceSelect from "../../common/DebounceSelect/DebounceSelect";
import { PAYMENT_MODES, PREFERENCE_TYPES } from "../../constants";
import DataTable from "../../common/DataTable/DataTableComponent";
import sponsorsService from "../../services/sponsors.service";
import OrdersService from "../../services/orders.service";
import ordersService from "../../services/orders.service";
import StatusBadge from "../../common/Status/StatusBadge";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import {
  convertString,
  disableFutureDates,
  formatUnixToDDMMYYYY,
  formatUnixToDDMMYYYYWithTime,
} from "../../utilities/commons";

import "antd/dist/antd.css";

dayjs.extend(utc);
dayjs.extend(timezone);

type agreementsStateType = {
  employersList: any[];
  selectedEmployer: any;
  employerDepositList: any[];
  selectedEmpDeposit: any;
  selectedEmpDepositHis: any;
  paymentModes: any[];
  selectedPayModes: any;
  banksList: any;
  selectedBank: any;
  addPayments: any[];
};

const agreementsReducer = (state: agreementsStateType, action: any) => {
  switch (action.type) {
    case "employer-list":
      return { ...state, employersList: action.value };
    case "selected-employer":
      return { ...state, selectedEmployer: action.value };
    case "empDeposit-list":
      return { ...state, employerDepositList: action.value };
    case "selected-empDepositList":
      return { ...state, selectedEmpDeposit: action.value };
    case "selected-empDepositHisList":
      return { ...state, selectedEmpDepositHis: action.value };
    case "payModes-list":
      return { ...state, paymentModes: action.value };
    case "selected-payModes":
      return { ...state, selectedPayModes: action.value };
    case "banks-list":
      return { ...state, banksList: action.value };
    case "selected-banks":
      return { ...state, selectedBank: action.value };
    case "add-payments":
      return {
        ...state,
        addPayments: [...state.addPayments, action.value],
      };
    case "remove-payments":
      return {
        ...state,
        addPayments: state.addPayments.filter(
          (_, index) => index !== action.value
        ),
      };
    default:
      return { ...state };
  }
};

const initialAgreementState: any = {
  employersList: [],
  selectedEmployer: null,
  employerDepositList: [],
  selectedEmpDeposit: null,
  selectedEmpDepositHis: null,
  paymentModes: [],
  selectedPayModes: null,
  banksList: [],
  selectedBank: null,
  addPayments: [],
};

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

const { TextArea } = Input;
export default function CorporateWallet(props: any) {
  const { prefInfo } = props;
  const [form] = Form.useForm();
  // state variables
  const loggedInUser: any = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const scopes = useAppSelector((state: RootState) => state?.preferences);
  // component variables
  const [remarks, setRemarks] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [disabledDep, setDisabledDep] = useState<boolean>(false);
  const [depositsList, setDepositsList] = useState<any[]>([]);
  const [openDeposit, setOpenDeposit] = useState<boolean>(false);
  const [dataList, setDataList] = useState<any>({
    bankNames: [],
    cardTypes: [],
  });
  const [agreementsState, agreementsDispatch] = useReducer(
    agreementsReducer,
    initialAgreementState
  );

  // side-effects
  useEffect(() => {
    getDefaultData();
  }, []);

  function getDefaultData() {
    const payModesInfo: any = scopes.find(
      (item: any) =>
        item.preferenceType === PREFERENCE_TYPES.CORPORATE_PAYMENT_MODES
    );
    const bankNamesInfo: any = scopes.find(
      (item: any) => item.preferenceType === PREFERENCE_TYPES.BANK_NAMES
    );
    const cardTypesInfo: any = scopes.find(
      (item: any) => item.preferenceType === PREFERENCE_TYPES.BANK_CARD_TYPES
    );
    let banksList: any = bankNamesInfo?.preferenceInfo?.bankNames.map(
      (item: any) => ({ label: item, value: item })
    );
    let cardTypesList: any = cardTypesInfo?.preferenceInfo?.cardTypes.map(
      (item: any) => ({ label: item, value: item })
    );
    setDataList((prev: any) => ({
      ...prev,
      bankNames: banksList,
      cardTypes: cardTypesList,
    }));
    const payModesList: any = payModesInfo?.preferenceInfo?.gateways
      .filter((item: any) => item.isEnabled)
      .map((child: any, index: number) => ({
        key: `${index + 1}`,
        label: child.gatewayName.toUpperCase(),
        value: child.gatewayName,
      }));
    const bankNamesList: any = bankNamesInfo?.preferenceInfo?.bankNames.map(
      (item: any, index: number) => ({
        key: `${index + 1}`,
        label: item,
        value: item,
      })
    );
    agreementsDispatch({ type: "payModes-list", value: payModesList });
    agreementsDispatch({ type: "banks-list", value: bankNamesList });
  }

  async function handleEmployerSelection(val: any) {
    try {
      setLoading(true);

      agreementsDispatch({ type: "selected-empDepositList", value: null });
      agreementsDispatch({ type: "selected-empDepositHisList", value: [] });
      if (val) {
        const selectedEmp = agreementsState?.employersList?.find(
          (item: any) => item.employerId === val?.value
        );
        if (selectedEmp) {
          agreementsDispatch({ type: "selected-employer", value: selectedEmp });
          const objCorpDeposits: any = await OrdersService.getCorporateDeposits(
            selectedEmp?.employerId,
            selectedEmp?.employerDisplayId
          );
          if (objCorpDeposits?.data?.CorporateDeposit) {
            agreementsDispatch({
              type: "selected-empDepositList",
              value: objCorpDeposits?.data?.CorporateDeposit,
            });
          }
          if (objCorpDeposits?.data?.corporateDepositHis) {
            agreementsDispatch({
              type: "selected-empDepositHisList",
              value: objCorpDeposits?.data?.corporateDepositHis,
            });
          }
        } else {
          agreementsDispatch({ type: "selected-employer", value: null });
          agreementsDispatch({ type: "selected-empDepositList", value: {} });
        }
      } else {
        agreementsDispatch({ type: "selected-employer", value: null });
        agreementsDispatch({ type: "selected-empDepositList", value: null });
      }
    } catch (error: any) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function handleEmployerName(val: any): Promise<any[]> {
    if (val && val?.length >= 3) {
      const response = await sponsorsService.getEmployersByName(val);
      agreementsDispatch({
        type: "employer-list",
        value: response?.data?.employers,
      });
      const agreements = response?.data?.employers?.map((item: any) => {
        return { label: item?.employerName, value: item?.employerId };
      });
      return [...agreements];
    } else {
      agreementsDispatch({ type: "employer-list", value: [] });
      return [];
    }
  }

  async function submitPayment() {
    try {
      setDisabledDep(true);
      if (depositsList.length === 0) {
        message.error(`Payment details are empty. Add to continue.`, 2);
        return;
      }
      let previousItem = agreementsState.selectedEmpDeposit;
      let totalAmount: number = depositsList.reduce(
        (accm: any, item: any) => (accm += item.paymentAmount),
        0
      );
      let totalTdsAmount: number = depositsList.reduce(
        (accm: any, item: any) => (accm += item.tds),
        0
      );
      let totalDAAmount: number = depositsList.reduce(
        (accm: any, item: any) => (accm += item.disAllowAmt),
        0
      );
      const payload: any = {
        corporateDepositId: previousItem?.corporateDepositId || null,
        corporateDepositdisplayId:
          previousItem?.corporateDepositdisplayId || null,
        employerInfo: {
          ...previousItem?.employerInfo,
          employerId: agreementsState.selectedEmployer.employerId,
          employerName: agreementsState.selectedEmployer.employerName,
          employerDisplayId: agreementsState.selectedEmployer.employerDisplayId,
          employerSpocDetails: agreementsState?.selectedEmployer?.contactInfo,
        },
        corporateType:
          agreementsState?.selectedEmployer?.settlementType || "pan_india",
        facilities:
          (agreementsState?.selectedEmployer?.settlementType || "pan_india") ===
            "facility"
            ? [loggedInUser?.decodedTokenInfo?.facility.facilityId]
            : [],
        totalBalance: (previousItem?.depositBalance || 0) + totalAmount,
        tdsAmount: (previousItem?.tdsAmount || 0) + totalTdsAmount,
        disAllowanceAmount:
          (previousItem?.disallowanceAmount || 0) + totalDAAmount,
        remarks: remarks,
        holdFunds: previousItem?.holdFunds || 0,
        corpDepositHistory: depositsList.map((item: any) => {
          delete item.recordId;
          return item;
        }),
        isActive: previousItem?.isActive || true,
        isDeleted: previousItem?.isDeleted || false,
      };
      const result: any = await ordersService.createCorporateDeposits(payload);
      if (result) {
        setOpenDeposit(false);
        setDepositsList([]);
        setRemarks(null);
        message.success(`Deposit(s) added successfully.`, 2);
        handleEmployerSelection({ value: agreementsState?.selectedEmployer.employerId });
      }
    } catch (error: any) {
      console.error(error);
      message.error(`Error while adding Deposit(s).`, 2);
    } finally {
      setDisabledDep(false);
    }
  }

  const columns: TableProps<any>["columns"] = [
    {
      key: "key",
      title: "S.No",
      dataIndex: "key",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-8">{index + 1}</div>;
      },
    },
    {
      key: "paymentInfo",
      title: "Transaction Id / Claimed Bills",
      dataIndex: "paymentInfo",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-44">{value ? value?.[0]?.paymentDisplayId : record?.claimedBills || "--"}</div>;
      },
    },
    {
      key: "transactionAmount",
      title: "Transaction / Submission Amount",
      dataIndex: "transactionAmount",
      render(value, record, index) {
        return (
          <div className="w-52">
            <Statistic
              prefix={"₹"}
              precision={2}
              valueStyle={{ fontSize: "14px", fontWeight: "500" }}
              value={value}
            />
          </div>
        );
      },
    },
    {
      key: "paymentInfo",
      title: "TDS",
      dataIndex: "paymentInfo",
      render(value, record, index) {
        return (
          <div className="w-24">
            {value ? <Statistic
              value={value?.[0]?.tds || "--"}
              prefix={"₹"}
              precision={2}
              valueStyle={{ fontSize: "14px" }}
            /> : "--"}
          </div>
        );
      },
    },
    {
      key: "paymentInfo",
      title: "Disallowance",
      dataIndex: "paymentInfo",
      render(value, record, index) {
        return (
          <div className="w-32">
            {value ? <Statistic
              value={value?.[0]?.disAllowAmt || "--"}
              prefix={"₹"}
              precision={2}
              valueStyle={{ fontSize: "14px" }}
            /> : "--"}
          </div>
        );
      },
    },
    
    {
      key: "transactionType",
      title: "Transaction Type",
      dataIndex: "transactionType",
      align: "center",
      render(value, record, index) {
        return <div className="w-32"><StatusBadge status={value} /></div>;
      },
    },
    {
      key: "metaInfo",
      title: "Created On",
      dataIndex: "metaInfo",
      render(value, record, index) {
        return <div className="w-44">{formatUnixToDDMMYYYYWithTime(value.createdAt)}</div>;
      },
    },
    {
      key: "paymentInfo",
      title: "Created By",
      dataIndex: "paymentInfo",
      render(value, record, index) {
        return <div className="w-36">{`${value?.[0]?.fullName || record?.metaInfo?.fullName || "--"}`}</div>;
      },
    },
  ];

  function renderHeader() {
    return (
      <div className="w-full flex justify-end gap-4">
        {prefInfo?.config?.addDeposit && (
          <Button
            onClick={() => setOpenDeposit(true)}
            loading={loading}
            icon={<ViewGridAddIcon width={20} height={20} />}
            disabled={!agreementsState.selectedEmployer}
            className="rounded-md flex items-center gap-1 text-white bg-green-600 border-green-600"
          >
            Add Deposit(s)
          </Button>
        )}
        {prefInfo?.config?.refundDeposit && (
          <Button
            // onClick={() => setOpenDeposit(true)}
            loading={loading}
            icon={<ReceiptRefundIcon width={20} height={20} />}
            disabled={!agreementsState.selectedEmployer}
            className="rounded-md flex items-center gap-1 text-white bg-blue-600 border-blue-600"
          >
            Refund Deposit
          </Button>
        )}
      </div>
    );
  }

  function deleteLineItem(record: any) {
    let list: any[] = [...depositsList];
    list = list.filter((item: any) => item.recordId !== record.recordId);
    setDepositsList(list);
  }


  const depositColumns: TableProps<any>["columns"] = [
    {
      key: "key",
      dataIndex: "key",
      title: "S.No",
      render(value, record, index) {
        return <div className="w-8">{index + 1}</div>;
      },
    },
    {
      key: "paymentMethod",
      dataIndex: "paymentMethod",
      title: "Mode",
      render(value, record, index) {
        return <div className="w-16">{value}</div>;
      },
    },
    {
      key: "paymentAmount",
      dataIndex: "paymentAmount",
      title: "Submission Amount",
      render(value, record, index) {
        return (
          <div className="w-20">
            <Statistic
              value={value}
              prefix={"₹"}
              precision={2}
              valueStyle={{ fontSize: "14px" }}
            />
          </div>
        );
      },
    },
    {
      key: "settlementAmount",
      dataIndex: "settlementAmount",
      title: "Settlement Amount",
      render(value, record, index) {
        return (
          <div className="w-20">
            <Statistic
              value={value}
              prefix={"₹"}
              precision={2}
              valueStyle={{ fontSize: "14px" }}
            />
          </div>
        );
      },
    },
    {
      key: "tds",
      dataIndex: "tds",
      title: "TDS",
      render(value, record, index) {
        return (
          <div>
            <Statistic
              value={value}
              prefix={"₹"}
              precision={2}
              valueStyle={{ fontSize: "14px" }}
            />
          </div>
        );
      },
    },
    {
      key: "disAllowAmt",
      dataIndex: "disAllowAmt",
      title: "Disallowance",
      render(value, record, index) {
        return (
          <div>
            <Statistic
              value={value}
              prefix={"₹"}
              precision={2}
              valueStyle={{ fontSize: "14px" }}
            />
          </div>
        );
      },
    },
    {
      key: "ClaimNo",
      dataIndex: "claimNo",
      title: "ClaimNo",
      render(value, record, index) {
        return (
          <div className="w-16">{value}</div>
        );
      },
    },
    {
      key: "paymentDate",
      dataIndex: "paymentDate",
      title: "Payment Date",
      render(value, record, index) {
        return <div className="w-20">{formatUnixToDDMMYYYY(value)}</div>;
      },
    },
    {
      key: "recordId",
      dataIndex: "recordId",
      title: "Actions",
      render(value, record, index) {
        return (
          <div className="w-16">
            <Button
              onClick={() => deleteLineItem(record)}
              className="text-red-500"
              type="text"
              icon={<TrashIcon width={18} height={18} />}
            ></Button>
          </div>
        );
      },
    },
  ];
  const settlementAmt = useWatch("settlementAmount", form);
  const tdsAmt = useWatch("tdsAmount", form);
  const disallowAmt = useWatch("disallowanceAmount", form);

  let watchFields = useWatch([], form);
  const selectedPaymentMode = useWatch("paymentMode", form);

  useEffect(() => {
    let result = (watchFields?.settlementAmount || 0) + (watchFields?.tdsAmount || 0) + (watchFields?.disallowanceAmount || 0)
    form.setFieldValue("submissionAmount", result);
  }, [watchFields])

  function addRowToDeposit(values: any) {
    // debugger;
    const paymentDateUnix = dayjs(values.paymentDate).tz("Asia/Kolkata").startOf('day').unix();
    let payload: any = {
      recordId: nanoid(),
      paymentMethod: values.paymentMode,
      gatewayReferenceNo: values.referenceNo,
      settlementAmount:values?.settlementAmount,
      paymentAmount: (values?.settlementAmount || 0) + (values?.tdsAmount || 0) + (values?.disallowanceAmount || 0),
      tds: values.tdsAmount || 0,
      disAllowAmt: values.disallowanceAmount || 0,
      paymentDisplayId: "",
      paymentStatus: "captured",
      paymentDate: paymentDateUnix,
      fullName: loggedInUser?.user_metadata?.fullName,
      paymentReceivedBy: loggedInUser?.resourceId,
      paymentGateway: PAYMENT_MODES?.CORPORATE_DEPOSIT,
      claimNo: values?.claimNo
    };
    switch (values.paymentMode) {
      case "neft":
        payload = {
          ...payload,
          bankDetails: {
            accountName: values.accountHolderName,
            accountNo: values.accountNumber,
            ifsc: values.ifscCode,
            bankName: values.bankName,
            accountType: values.accountType,
          },
        };
        break;
      case "cheque":
      case "upi":
        payload = {
          ...payload,
          bankDetails: {
            bankName: values.bankName,
          },
        };
        break;
      case "card":
        payload = {
          ...payload,
          cardDetails: {
            cardType: values.cardType,
            cardNo: values.cardNo,
          },
        };
      default:
        break;
    }
    setDepositsList((prev: any) => [...prev, payload]);
    form.setFieldsValue({
      paymentMode: null,
      bankName: null,
      referenceNo: null,
      settlementAmount: null,
      submissionAmount: null,
      tdsAmount: null,
      claimNo: null,
      disallowanceAmount: null,
      paymentDate: null,
    });
  }

  return (
    <>
      <div className="grid grid-cols-2 p-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="corporateSearch" className="text-md font-semibold">
            Corporate Name
          </label>
          <DebounceSelect
            value={agreementsState?.selectedEmployer?.employerName}
            allowClear
            onChange={handleEmployerSelection}
            placeholder="Search and Select Corporate Name"
            noFoundContent={"No Employers Found"}
            className="w-full"
            id="corporateSearch"
            fetchOptions={handleEmployerName}
          />
        </div>
      </div>
      <div className="p-2">
        <Descriptions bordered>
          <Descriptions.Item label="Corporate Name">
            {agreementsState?.selectedEmployer?.employerName || "--"}
          </Descriptions.Item>
          <Descriptions.Item label="Corporate Id">
            {agreementsState?.selectedEmployer?.employerDisplayId || "--"}
          </Descriptions.Item>
          <Descriptions.Item label="Contact No">
            {agreementsState?.selectedEmployer?.contactInfo?.phoneNumber ||
              "--"}
          </Descriptions.Item>
          <Descriptions.Item label="Deposit Balance">
            <Statistic
              precision={2}
              loading={loading}
              prefix={"₹"}
              valueStyle={{ fontSize: "14px", fontWeight: "700" }}
              value={agreementsState?.selectedEmpDeposit?.depositBalance || 0}
            />
          </Descriptions.Item>
          <Descriptions.Item label="Address">
            {agreementsState?.selectedEmployer?.contactInfo?.address || "--"}
          </Descriptions.Item>
        </Descriptions>
      </div>
      <DataTable
        title={renderHeader}
        columns={columns}
        dataSource={agreementsState.selectedEmpDepositHis}
        scrollY={350}
        loading={loading}
        rowKey={"corporateDepsoitHistoryId"}
        emptyText="No Deposits Found"
      />
      <Drawer
        title={`Add Deposit Balance To ${agreementsState?.selectedEmployer?.employerName}`}
        headerStyle={{ background: "oklch(97% 0.014 254.604)" }}
        width={800}
        open={openDeposit}
        destroyOnClose
        maskClosable={false}
        onClose={() => setOpenDeposit(false)}
      >
        <Form form={form} layout="vertical" onFinish={addRowToDeposit}>
          <div className="grid grid-cols-2 gap-x-4 w-full">
            <div className="flex flex-col gap-1 w-full">
              <label htmlFor="paymentMode" className="text-md font-normal">
                Payment Mode(s) <span className="text-red-600">*</span>
              </label>
              <Form.Item
                name={"paymentMode"}
                rules={[
                  { required: true, message: "Payment mode is required" },
                ]}
              >
                <Select
                  id="paymentMode"
                  className="w-full"
                  options={agreementsState.paymentModes}
                  placeholder={"Select Payment Mode(s)"}
                />
              </Form.Item>
            </div>
            {selectedPaymentMode === "neft" && (
              <>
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
                              />
                            </Form.Item>
                          );
                      }
                    })()}
                  </div>
                ))}
              </>
            )}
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
                    className="flex items-center rounded-md"
                    style={{ height: "32px" }}
                  />
                </Form.Item>
              </div>
            )}
            {(selectedPaymentMode === "upi" ||
              selectedPaymentMode === "cheque") && (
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
                      options={dataList.bankNames}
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
                      options={dataList.cardTypes}
                      placeholder={`Select ${convertString("cardType")}`}
                      className="flex items-center rounded-md"
                      style={{ height: "32px" }}
                    />
                  </Form.Item>
                </div>
                <div key={`cardNo`} className="flex flex-col gap-1 w-full">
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
                      className="w-full rounded-md"
                      maxLength={4}
                      minLength={4}
                      min={1000}
                      max={9999}
                    />
                  </Form.Item>
                </div>
              </>
            )}
            <div className="flex flex-col gap-1">
              <label htmlFor="paymentDate" className="text-md font-normal">
                Payment Date <span className="text-red-600">*</span>
              </label>
              <Form.Item
                name={"paymentDate"}
                rules={[
                  { required: true, message: "Payment Date is required" },
                ]}
              >
                <DatePicker
                  id="paymentDate"
                  format={"DD/MM/YYYY"}
                  disabledDate={disableFutureDates}
                  placeholder={"Select Payment Date"}
                  className="w-full rounded-md"
                />
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1 w-full">
              <label htmlFor="settlementAmount" className="text-md font-normal">
                Settlement Amount <span className="text-red-600">*</span>
              </label>
              <Form.Item
                name={"settlementAmount"}
                // dependencies={[`tdsAmount`, `disallowanceAmount`]}
                rules={[
                  { required: true, message: "Settlement Amount is required" },
                  {
                    validator(_, value) {
                      if (!value) {
                        return Promise.reject()
                      }
                      return Promise.resolve();

                    },
                  },
                ]}
              >
                <InputNumber
                  precision={2}
                  min={0}
                  id="settlementAmount"
                  className="w-full rounded-md"
                  placeholder={"Enter Settlement Amount"}
                />
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="tdsAmount" className="text-md font-normal">
                TDS Amount
                {/* <span className="text-red-600">*</span> */}
              </label>
              <Form.Item
                name={"tdsAmount"}
                // dependencies={[`settlementAmount`, `disallowanceAmount`]}
                rules={[
                  { required: true, message: "TDS Amount is required" },
                  {
                    validator(_, value) {
                      const settleAmt = settlementAmt || 0;
                      const disallowance = disallowAmt || 0;
                      if (!value && value < 0) {
                        return Promise.reject();
                      }
                      if (settleAmt <= value) {
                        return Promise.reject(
                          new Error("TDS Amount should not be exceeded Settlement Amount")
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber
                  precision={2}
                  min={0}
                  id="tdsAmount"
                  className="w-full rounded-md"
                  placeholder={"Enter TDS Amount"}
                />
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1 w-full">
              <label
                htmlFor="disallowanceAmount"
                className="text-md font-normal"
              >
                Disallowance Amount
                {/* <span className="text-red-600">*</span> */}
              </label>
              <Form.Item
                name={"disallowanceAmount"}
              // dependencies={[`tdsAmount`, `settlementAmount`]}
              // rules={[
              //   {
              //     required: true,
              //     message: "Disallowance Amount is required",
              //   },
              //   {
              //     validator(_, value) {
              //       const settle = settlementAmt || 0;
              //       const tds = tdsAmt || 0;

              //       if (!value) {
              //         return Promise.resolve();
              //       }

              //       if (value + tds < settle) {
              //         return Promise.reject(
              //           new Error(
              //             "TDS + Disallowance must equal Submission Amount"
              //           )
              //         );
              //       }

              //       return Promise.reject(
              //         new Error(
              //           "TDS + Disallowance exceeds Submission Amount"
              //         )
              //       );
              //     },
              //   },
              // ]}
              >
                <InputNumber
                  precision={2}
                  min={0}
                  id="disallowanceAmount"
                  className="w-full rounded-md"
                  placeholder={"Enter Disallowance Amount"}
                />
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1 w-full">
              <label htmlFor="submissionAmount" className="text-md font-normal">
                Submission Amount

              </label>
              <Form.Item
                name={"submissionAmount"}
              >
                <InputNumber
                  precision={2}
                  min={1}
                  id="submissionAmount"
                  className="w-full rounded-md"
                  placeholder={"Enter Submission Amount"}
                  disabled={true}
                />
              </Form.Item>
            </div>


            <div className="flex flex-col gap-1 w-full">
              <label
                htmlFor="claim No"
                className="text-md font-normal"
              >
                Claim No
              </label>
              <Form.Item
                name={"claimNo"}

              >
                <Input
                  id="claimNo"
                  className="w-full rounded-md"
                  maxLength={64}
                  placeholder={"Enter Claim No"}
                />
              </Form.Item>
            </div>
          </div>
          <div className="border-t pt-2 flex justify-end gap-3">
            <Button
              htmlType="reset"
              className="rounded-md bg-white border-gray-300 text-black font-semibold"
            >
              Reset
            </Button>
            <Button
              htmlType="submit"
              className="rounded-md bg-green-600 text-white font-semibold border-green-600"
            >
              Submit
            </Button>
          </div>
        </Form>
        <DataTable
          className="mt-3"
          columns={depositColumns}
          dataSource={depositsList}
          loading={false}
          emptyText="No Entries Found"
          scrollY={280}
          rowKey="recordId"
        />
        <div className="grid grid-cols-1 mt-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="remarks">Remarks</label>
            <TextArea
              id="remarks"
              className="rounded-md w-[70%]"
              value={remarks}
              onChange={(e: any) => setRemarks(e.target.value)}
              placeholder="Enter Remarks..."
              autoSize={{ minRows: 3, maxRows: 5 }}
            />
          </div>
        </div>
        <div className="mt-3 flex justify-end w-full">
          <Button
            onClick={() => submitPayment()}
            disabled={disabledDep}
            className="rounded-md bg-cyan-600 border-cyan-600 text-white"
          >
            Add Deposit(s)
          </Button>
        </div>
      </Drawer>
    </>
  );
}
