import { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Badge,
  Button,
  InputNumber,
  message,
  Select,
  Statistic,
  TableColumnsType,
  Tooltip,
} from "antd";
import { PrinterIcon } from "@heroicons/react/outline";

import patientDepositService from "../../../../../services/patientDeposit.service";
import { useAppSelector } from "../../../../../redux/hooks";
import { RootState } from "../../../../../redux/store";
import DataTable from "../../../../../common/DataTable/DataTableComponent";
import iamService from "../../../../../services/iam.service";
import { dateNew } from "../../../../Billing/ReUsableFunctions";
import { PAYMENT_MODES_RESPONSE } from "../../../../../constants";
import { TransactionSource } from "../../../../../models/MedexOrder";
import checkoutService from "../../../../../services/checkout.service";
import PatientRefundModal from "./Patient-Refund/Patient-Refund";

const DepositsHistory = () => {
  const router: NextRouter = useRouter();
  // state variables
  const { customerInfo } = useAppSelector((state: RootState) => state.customer);
  const loggedInUserInfo = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [filteredList, setFilteredList] = useState<any[]>([]);
  const [facilityInfo, setFacilityInfo] = useState<any>(null);
  const [transactionType, setTransactionType] = useState<any>(null);
  const [patientRecharge, setPatientRecharge] = useState<any>(null);
  const [showPatientRefund, setShowPatientRefund] = useState<boolean>(false);
  const [patientDepositInfo, setPatientDepositInfo] = useState<any>({});

  const columns: TableColumnsType<any[]> = [
    {
      key: "serialNo",
      dataIndex: "serialNo",
      title: "S.NO",
      fixed: "left",
      render(value: any) {
        return <div className="w-12">{value}</div>;
      },
    },
    {
      key: "transactionId",
      dataIndex: "transactionId",
      title: "Bill/ Deposit No",
      fixed: "left",
      render(value, record: any, index) {
        return (
          <div className="w-32">{value || record?.orderInfo?.orderBillId}</div>
        );
      },
    },
    {
      key: "date",
      dataIndex: "date",
      title: "Date",
      width: 140,
      render(value, record, index) {
        return <div className="w-28">{value}</div>;
      },
    },
    {
      key: "paymentMethod",
      dataIndex: "paymentMethod",
      title: "Payment Mode",
      width: 140,
      render(value: any, record: any) {
        return (
          <p
            className={`${
              record?.transactionType === "credit" ||
              record?.transactionType === "patientDeposit"
                ? "text-center flex-shrink-0 px-2 py-0.5 m-0 text-green-800 text-sm font-medium bg-green-100 rounded-full"
                : "text-center flex-shrink-0 px-2 py-0.5 m-0 text-red-800 text-sm font-medium bg-red-100 rounded-full"
            }`}
          >
            {record?.transactionType === "credit"
              ? record?.paymentMethod
                ? `${
                    record?.paymentMethod === PAYMENT_MODES_RESPONSE?.DEPOSIT ||
                    record?.paymentMethod === "Bill Credit"
                      ? record?.paymentMethod
                      : "Credited"
                  }`
                : `${
                    record?.paymentMethod === PAYMENT_MODES_RESPONSE?.DEPOSIT ||
                    record?.paymentMethod === "Bill Credit"
                      ? record?.paymentMethod
                      : "Debited"
                  }`
              : `${record?.paymentMethod}`}
          </p>
        );
      },
    },
    {
      key: "balanceBefore",
      dataIndex: "balanceBefore",
      title: "Open Balance",
      render(value, record, index) {
        return (
          <Statistic
            className="w-28 tableClass"
            value={value}
            precision={2}
            prefix={"₹"}
            valueStyle={{ fontSize: "14px" }}
          />
        );
      },
    },
    {
      key: "creditAmount",
      dataIndex: "creditAmount",
      title: "Credit",
      width: 120,
      render(value, record, index) {
        return (
          <Statistic
            className="w-max tableClass"
            value={value}
            precision={2}
            prefix={"₹"}
            valueStyle={{ fontSize: "14px" }}
          />
        );
      },
    },
    {
      key: "debitAmount",
      dataIndex: "debitAmount",
      width: 120,
      title: "Debit",
      render(value, record, index) {
        return (
          <Statistic
            className="w-max tableClass"
            value={value}
            precision={2}
            prefix={"₹"}
            valueStyle={{ fontSize: "14px" }}
          />
        );
      },
    },
    {
      key: "balanceAfter",
      dataIndex: "balanceAfter",
      width: 120,
      title: "Balance",
      render(value, record, index) {
        return (
          <Statistic
            className="w-max tableClass"
            value={value}
            precision={2}
            prefix={"₹"}
            valueStyle={{ fontSize: "14px" }}
          />
        );
      },
    },
    {
      key: "refundReason",
      dataIndex: "refundReason",
      title: "Remarks",
      width: 200,
    },
    {
      key: "printable",
      dataIndex: "printable",
      title: "Print",
      fixed: "right",
      align: "center",
      width: 100,
      render(value: any, record: any) {
        if (record.paymentMode === "medex_patientDeposit") {
          return <></>;
        }

        function handlePrint() {
          window.open(
            `/print/depositPrintPdf?patientDepsoitHistoryId=${record?.patientDepsoitHistoryId}`
          ),
            localStorage.setItem(
              "patientDepsoitHistoryId",
              record?.patientDepsoitHistoryId
            );
        }
        if (value) {
          return (
            <Tooltip title="Print">
              <Button
                onClick={() => handlePrint()}
                type="text"
                icon={<PrinterIcon width={20} height={20} />}
              />
            </Tooltip>
          );
        }
        return <>--</>;
      },
    },
  ];

  const getPatientDepositHistoryData = (patientDepositHistory = []) => {
    let mainserialNo = 0;

    return patientDepositHistory
      .sort((a: any, b: any) => b?.metaInfo?.createdAt - a?.metaInfo?.createdAt)
      .flatMap((history: any) => {
        let rows = [];

        // Handle refundInfo (if exists)
        if (history?.refundInfo && history?.refundInfo?.length > 0) {
          let paymentSummary = 0;

          rows = history.refundInfo.map((objPaymodes: any) => {
            paymentSummary += Number(objPaymodes?.paymentAmount / 100);
            mainserialNo++;

            const balanceBefore = history?.patientDepsoitBalanceBefore / 100;
            const transactionAmt = history?.transactionAmount / 100;
            const payAmt = objPaymodes?.paymentAmount / 100;

            const balanceAfter =
              history?.transactionType === "debit"
                ? balanceBefore - transactionAmt
                : balanceBefore + transactionAmt - paymentSummary + payAmt;

            return {
              serialNo: mainserialNo,
              transactionId:
                history?.transactionTypeRefId ||
                (history?.transactionType === "credit"
                  ? objPaymodes?.paymentDisplayId
                  : "--"),
              date: dateNew(history?.createdAt),
              transactionType: history?.transactionType,
              paymentMethod:
                history?.transactionType === "credit" ||
                history?.transactionType === "patientDeposit"
                  ? objPaymodes?.paymentMethod === "medex_patientDeposit" &&
                    history?.transactionType === "debit"
                    ? "refund"
                    : objPaymodes?.paymentMethod
                  : objPaymodes?.paymentMethod === "Self_Refund"
                  ? "Self_Refund"
                  : "Adjusted",
              balanceBefore: balanceBefore.toFixed(2),
              creditAmount:
                history?.transactionType === "credit" ||
                history?.transactionType === "patientDeposit"
                  ? payAmt.toFixed(2)
                  : "0.00",
              debitAmount:
                history?.transactionType === "debit"
                  ? payAmt.toFixed(2)
                  : "0.00",
              balanceAfter: balanceAfter.toFixed(2),
              refundReason: history?.refundReason || "--",
              printable:
                history?.transactionType === "credit" ||
                history?.transactionType === "patientDeposit" ||
                history?.refundReason?.length
                  ? true
                  : false,
              paymentDisplayId: objPaymodes?.paymentDisplayId,
              patientDepsoitHistoryId: history?.patientDepsoitHistoryId,
            };
          });
        } else {
          // Handle non-refundInfo transactions
          mainserialNo++;

          const balanceBefore = history?.patientDepsoitBalanceBefore / 100;
          const transactionAmt = history?.transactionAmount / 100;

          const balanceAfter =
            history?.transactionType === "debit"
              ? balanceBefore - transactionAmt
              : balanceBefore + transactionAmt;

          rows.push({
            serialNo: mainserialNo,
            transactionId:
              history?.transactionTypeRefId ||
              (history?.transactionType === "credit"
                ? history?.paymentInfo
                    ?.map((p: any) => p?.paymentDisplayId)
                    ?.join(", ")
                : "--"),
            date: dateNew(history?.createdAt),
            transactionType: history?.transactionType,
            paymentMethod:
              history?.transactionType === "credit"
                ? history?.paymentInfo
                    ?.map((p: any) => p?.paymentMethod)
                    ?.join(", ")
                : history?.paymentInfo
                    ?.map((p: any) => p?.paymentMethod)
                    ?.join(", "),
            balanceBefore: balanceBefore.toFixed(2),
            creditAmount:
              history?.transactionType === "credit" ||
              history?.transactionType === "patientDeposit"
                ? transactionAmt.toFixed(2)
                : "0.00",
            debitAmount:
              history?.transactionType === "debit"
                ? transactionAmt.toFixed(2)
                : "0.00",
            balanceAfter: balanceAfter.toFixed(2),
            refundReason: history?.refundReason || "--",
            printable:
              history?.transactionType === "credit" ||
              history?.transactionType === "patientDeposit" ||
              history?.refundReason?.length
                ? true
                : false,
            patientDepsoitHistoryId: history?.patientDepsoitHistoryId,
          });
        }

        return rows;
      });
  };

  async function getDepositsHistory() {
    let result: any =
      await patientDepositService.getPatientDepositByAppUserDisplayId(
        customerInfo?.appUserDisplayId
      );
    setPatientDepositInfo(result.data.singlePatientDepositData);
    const patientDepositHistoryData =
      await patientDepositService.getPatientDepositHistoryByAppUserId(
        customerInfo.appUserId
      );
    let data: any = patientDepositHistoryData.data.getHistory;
    data = getPatientDepositHistoryData(data);
    let facilityId: any =
      loggedInUserInfo?.decodedTokenInfo?.facility?.facilityId;
    const objFacility = await iamService.getFacilityBasedOnId(
      facilityId,
      loggedInUserInfo?.decodedTokenInfo?.authToken
    );
    if (objFacility) {
      setFacilityInfo(objFacility?.data?.facility);
    } else {
      console.log(`facility is not found against the - ${facilityId}`);
    }
    setTableData(data);
    setFilteredList(data);
    setTimeout(() => {
      setLoading(false);
    }, 500);
  }

  useEffect(() => {
    getDepositsHistory();
  }, []);

  function handleTransactionType(val: any) {
    setTransactionType(val);
    if (val) {
      let filtersList = tableData.filter(
        (item: any) => item.transactionType === val
      );
      setFilteredList(filtersList);
    } else {
      setFilteredList(tableData);
    }
  }

  function renderHeader() {
    if (patientDepositInfo) {
      function handlePrintStatement() {
        localStorage.setItem("CustomerId", customerInfo.appUserId);
        window.open(
          `/print/depositStatementPrint?appUserId=${customerInfo.appUserId}`
        );
      }

      return (
        <div className="flex items-center justify-between">
          <Select
            allowClear
            className="w-52"
            value={transactionType}
            onChange={(e: any) => handleTransactionType(e)}
            placeholder={"Select Transaction Type"}
          >
            <Select.Option value={"credit"}>
              <Badge text="Credit" status="success" />
            </Select.Option>
            <Select.Option value={"debit"}>
              <Badge text="Debit" status="error" />
            </Select.Option>
          </Select>
          <Button
            className="flex rounded-md bg-[#0A91B1] border-[#0A91B1] text-white font-semibold"
            icon={<PrinterIcon width={20} height={20} />}
            onClick={() => handlePrintStatement()}
          >
            Statement
          </Button>
        </div>
      );
    }

    return <></>;
  }

  async function createPatientDeposit() {
    try {
      const patientDepositFilter: any =
        await patientDepositService.getPatientDepositByAppUserId(
          customerInfo?.appUserId
        );
      if (
        patientDepositFilter.data.singlePatientDepositData === null ||
        patientDepositFilter.data.singlePatientDepositData === undefined
      ) {
        const createPatientDepositObj = {
          clientId: loggedInUserInfo?.clientId,
          customerInfo: {
            medexUID: customerInfo?.medexUID,
            appUserId: customerInfo?.appUserId,
            appUserDisplayId: customerInfo?.appUserDisplayId,
            fullName: customerInfo?.appUserInfo?.fullName
              ? customerInfo?.appUserInfo?.fullName
              : `${customerInfo?.appUserInfo?.firstName} ${customerInfo?.appUserInfo?.lastName}`,
            age: customerInfo?.appUserInfo?.age,
            gender: customerInfo?.appUserInfo?.gender,
            email: customerInfo?.appUserInfo?.email,
            phone: Number(customerInfo?.appUserInfo?.mobileNumber),
            address: customerInfo?.appUserInfo?.address
              ? customerInfo?.appUserInfo?.address
              : customerInfo?.appUserInfo?.temporaryAddress?.address,
            prismUHID: customerInfo?.prismUHID,
            dobInEpoch: customerInfo?.appUserInfo?.dobInEpoch,
            appUserInfo: customerInfo?.appUserInfo,
          },
          refundInfo: {
            accountName: "",
            accountNo: "",
            ifsc: "",
            bankName: "",
            refundRemarks: "",
            accountType: "",
            refundMode: "",
            documents: [],
          },
          transactionType: "credit",
          transactionAmount: 0,
          facilityInfo: {
            facilityId:
              loggedInUserInfo?.decodedTokenInfo?.facility?.facilityId,
            facilityName:
              loggedInUserInfo?.decodedTokenInfo?.facility?.facilityName,
            facilityType:
              loggedInUserInfo?.decodedTokenInfo?.facility?.facilityType,
          },
        };
        const result: any = await patientDepositService.createPatientDeposit(
          createPatientDepositObj
        );
        if (result) {
          debugger;
          // set
          message.success(`Patient Deposit created successfully.`, 2);
        }
      }
    } catch (error: any) {
      console.error(error);
      message.error(`Something went wrong. Try again.`, 2);
    }
  }

  async function patientRechargeHandler() {
    if (patientRecharge && patientRecharge > 0) {
      let payload: any = {
        clientId: customerInfo?.appUserId,
        facilityInfo: loggedInUserInfo?.decodedTokenInfo?.facility,
        transactionSource: TransactionSource?.PATIENT_DEPOSIT,
        orderRefId: patientDepositInfo?.patientDepositId,
        lineItems: [
          {
            itemId: patientDepositInfo?.patientDepositId,
            itemCode: patientDepositInfo?.patientDepositId,
            mobile: customerInfo?.appUserInfo?.mobileNumber,
            email: customerInfo?.appUserInfo?.email,
            itemName: "recharge",
            amountInPaise: Number(patientRecharge) * 100,
            price: Number(patientRecharge),
            netValue: Number(patientRecharge),
            quantity: 1,
          },
        ],
        successCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/customer/${customerInfo?.medexUID}`,
        failureCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/customer/${customerInfo?.medexUID}`,
        webhookUrl: patientDepositService.successCallBackWebHook(),
        customerInfo: {
          appUserDisplayId: customerInfo?.appUserDisplayId,
          customerId: customerInfo?.appUserId,
          firstName: customerInfo?.appUserInfo?.firstName,
          lastName: customerInfo?.appUserInfo?.lastName,
          middleName: customerInfo?.appUserInfo?.middleName,
          age: customerInfo?.appUserInfo?.dobInEpoch,
          gender: customerInfo?.appUserInfo?.gender,
          address: customerInfo?.appUserInfo?.temporaryAddress
            ? customerInfo?.appUserInfo?.temporaryAddress
            : customerInfo?.appUserInfo?.permanentAddress,
          email: customerInfo?.appUserInfo?.email,
          phoneNumber: customerInfo?.appUserInfo?.mobileNumber,
        },
        checkoutAmount: Number(patientRecharge) * 100,
        checkoutStatus: "initiated",
        isAllowPartialPayment: false,
        totalDisocuntAmount: 0,
        totalGstAmount: 0,
      };
      const result: any = await checkoutService.paymentCheckoutCreate(payload);
      if (result?.data?.checkoutId) {
        let razorpayLink = checkoutService.connectRazorpaygateway(
          result?.data?.checkoutId,
          customerInfo?.appUserInfo?.mobileNumber,
          customerInfo?.appUserInfo?.email,
          customerInfo?.appUserId,
          customerInfo.appUserId,
          "",
          result?.data?.checkoutId
        );
        router.push(razorpayLink);
      }
    } else {
      message.error(`Invalid Amount Added. Try Again.`, 2);
    }
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        {patientDepositInfo ? (
          <div className="mb-2 flex justify-between items-center">
            <div className="flex gap-4 items-center">
              <Statistic
                title="Deposit Balance"
                prefix={"₹"}
                value={
                  patientDepositInfo?.totalBalance
                    ? patientDepositInfo?.totalBalance / 100
                    : 0
                }
                precision={2}
              />
              {patientDepositInfo?.holdFunds && <Statistic
                title="Funds On Hold"
                prefix={"₹"}
                value={
                  patientDepositInfo?.holdFunds
                    ? patientDepositInfo?.holdFunds / 100
                    : 0
                }
                precision={2}
              />}
            </div>
            <div className="flex items-center gap-2">
              {!customerInfo?.deactivatedInfo?.deactivatedAt && <InputNumber
                min={0}
                value={patientRecharge}
                onChange={(e: any) => setPatientRecharge(e)}
                placeholder="Enter Amount to Add"
                className="w-44 rounded-md"
              />}
              { !customerInfo?.deactivatedInfo?.deactivatedAt && <Button
                onClick={() => patientRechargeHandler()}
                className="bg-white rounded-md text-green-500 font-semibold border-green-500"
              >
                Add Money
              </Button>}
              <Button
                onClick={() => setShowPatientRefund(true)}
                className="bg-[#FBBF24] rounded-md border-[#FBBF24] text-white font-semibold"
              >
                Refund
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <Button
              disabled={
                facilityInfo?.isActive === false ||
                facilityInfo?.isDeleted === true ||
                !facilityInfo
              }
              onClick={() => createPatientDeposit()}
              className="bg-blue-50 border-blue-500 rounded-md font-semibold text-blue-500"
            >
              Create Patient Deposit
            </Button>
          </div>
        )}
        <div className="content">
          <DataTable
            rowKey={"depositId"}
            columns={columns}
            title={renderHeader}
            scrollY={380}
            dataSource={filteredList}
            className="h-full"
            loading={loading}
            emptyText="No History Found"
          />
        </div>
      </div>
      <PatientRefundModal
        show={showPatientRefund}
        setShow={setShowPatientRefund}
        depositData={patientDepositInfo}
        loggedInUser={loggedInUserInfo}
        customerInfo={customerInfo}
        setPatientDepositInfo={setPatientDepositInfo}
      />
    </>
  );
};

export default DepositsHistory;
