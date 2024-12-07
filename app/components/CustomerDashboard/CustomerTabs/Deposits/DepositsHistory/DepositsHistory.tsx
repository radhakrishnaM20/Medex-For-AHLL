import {
  Badge,
  Button,
  ConfigProvider,
  InputNumber,
  Select,
  Statistic,
  Table,
  TableColumnsType,
  Tooltip,
} from "antd";
import { useEffect, useState } from "react";
import patientDepositService from "../../../../../services/patientDeposit.service";
import { useAppSelector } from "../../../../../redux/hooks";
import { RootState } from "../../../../../redux/store";
import { PrinterIcon } from "@heroicons/react/outline";
import dayjs from "dayjs";

const DepositsHistory = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [patientDepositInfo, setPatientDepositInfo] = useState<any>({});
  const { customerInfo } = useAppSelector((state: RootState) => state.customer);
  const columns: TableColumnsType<any[]> = [
    { key: "key", dataIndex: "key", title: "S.NO", width: 100, fixed: "left" , render(value: any) { return <div>{value}</div> }},
    {
      key: "depositNo",
      dataIndex: "depositNo",
      title: "Bill/ Deposit No",
      fixed: "left",
      width: 200,
      render(value, record, index) {
        return <div className="w-max">{value}</div>;
      },
    },
    { key: "date", dataIndex: "date", title: "Date", width: 140 },
    {
      key: "paymentMode",
      dataIndex: "paymentMode",
      title: "Payment Mode",
      width: 200,
      render(value: any) {
        switch (value) {
          case "Cash":
          case "Bill Credit":
            return (
              <Badge
                status="success"
                className="text-green-500 bg-green-50 border-green-500 rounded-md border-2 px-1"
                text={value}
              />
            );
          case "Self_Refund":
            return (
              <Badge
                text={"Self Refund"}
                status="error"
                className="w-max text-red-500 bg-red-50 border-red-500 rounded-md border-2 px-1 "
              />
            );
          case "medex_patientDeposit":
            return (
              <Badge
                text={"Adjusted"}
                status="default"
                className="w-max text-gray-500 bg-gray-50 border-gray-500 rounded-md border-2 px-1"
              />
            );
          default:
            return <></>;
        }
      },
    },
    {
      key: "openBalance",
      dataIndex: "openBalance",
      title: "Open Balance",
      width: 120,
      render(value, record, index) {
        return (
          <Statistic
            className="w-max tableClass"
            value={value}
            precision={2}
            style={{ fontSize: "14px" }}
          />
        );
      },
    },
    {
      key: "credit",
      dataIndex: "credit",
      title: "Credit",
      width: 120,
      render(value, record, index) {
        return (
          <Statistic
            className="w-max tableClass"
            value={value}
            precision={2}
            style={{ fontSize: "14px" }}
          />
        );
      },
    },
    {
      key: "debit",
      dataIndex: "debit",
      width: 120,
      title: "Debit",
      render(value, record, index) {
        return (
          <Statistic
            className="w-max tableClass"
            value={value}
            precision={2}
            style={{ fontSize: "14px" }}
          />
        );
      },
    },
    {
      key: "balance",
      dataIndex: "balance",
      width: 120,
      title: "Balance",
      render(value, record, index) {
        return (
          <Statistic
            className="w-max tableClass"
            value={value}
            precision={2}
            style={{ fontSize: "14px" }}
          />
        );
      },
    },
    { key: "remarks", dataIndex: "remarks", title: "Remarks",width: 200 },
    {
      key: "",
      dataIndex: "",
      title: "Print",
      width: 100,
      render(value: any, record: any) {
        if (record.paymentMode === "medex_patientDeposit") {
          return <></>;
        }

        function handlePrint() {
          window.open(
            `/print/depositPrintPdf?patientDepsoitHistoryId=${record?.historyId}`
          ),
            localStorage.setItem(
              "patientDepsoitHistoryId",
              record?.historyId
            );
        }
        return (
            <Tooltip title="Print">
                <Button
                  onClick={() => handlePrint()}
                  type="text"
                  icon={<PrinterIcon width={20} height={20} />}
                />
            </Tooltip>
        );
      },
    },
  ];

  function convertEpochToFormattedDate(epoch: any) {
    return dayjs.unix(epoch).format("DD/MM/YYYY"); // 'A' is for AM/PM
  }

  function convertRawDataToTableFormat(data: any) {
    let tableData = data.map((item: any, index: number) => {
      return {
        key: (index + 1).toString(),
        historyId: item.patientDepsoitHistoryId,
        depositNo: item.transactionTypeRefId,
        date: convertEpochToFormattedDate(item.createdAt),
        paymentMode: item.paymentInfo[0]?.paymentMethod,
        openBalance: (Number(item.patientDepsoitBalanceBefore) / 100).toFixed(
          2
        ),
        credit:
          item.paymentInfo[0]?.paymentMethod === "Bill Credit" ||
          item.paymentInfo[0]?.paymentMethod === "Cash"
            ? (item.paymentInfo[0]?.paymentAmount / 100).toFixed(2)
            : 0,
        debit:
          item.paymentInfo[0]?.paymentMethod === "Bill Credit"
            ? 0
            : (item.paymentInfo[0]?.paymentAmount / 100).toFixed(2),
        balance:
          item.paymentInfo[0]?.paymentMethod === "Bill Credit" ||
          item.paymentInfo[0]?.paymentMethod === "Cash"
            ? Number(
                (Number(item.patientDepsoitBalanceBefore) / 100).toFixed(2)
              ) + Number((item.paymentInfo[0]?.paymentAmount / 100).toFixed(2))
            : Number(
                (Number(item.patientDepsoitBalanceBefore) / 100).toFixed(2)
              ) - Number((item.paymentInfo[0]?.paymentAmount / 100).toFixed(2)),
        remarks: item.refundReason,
      };
    });
    return tableData;
  }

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
    data = convertRawDataToTableFormat(data);
    setTableData(data);
    setTimeout(() => {
      setLoading(false);
    }, 500);
  }

  useEffect(() => {
    getDepositsHistory();
  }, []);

  function renderHeader() {

    return (
        <div className="flex items-center justify-between">
            <Select allowClear className="w-44" placeholder={"Select Transaction Type"} >
                <Select.Option value={"credit"}><Badge text="Credit" status="success" /></Select.Option>
                <Select.Option value={"debit"}><Badge text="Debit" status="error" /></Select.Option>
            </Select>
            <Button className="bg-[#0A91B1] border-[#0A91B1] text-white font-semibold" icon={<PrinterIcon width={20} height={20} />}>Statement</Button>
        </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="header flex justify-between items-center">
        <Statistic
          title="Deposit Balance"
          value={patientDepositInfo?.totalBalance ? (patientDepositInfo?.totalBalance / 100) : 0}
          precision={2}
        />
        <div className="flex items-center gap-2">
            <InputNumber min={0} placeholder="Enter Amount to Add" className="w-40" />
            <Button className="bg-white text-green-500 font-semibold border-green-500">Add Money</Button>
            <Button className="bg-[#FBBF24] border-[#FBBF24] text-white font-semibold">Refund</Button>
        </div>
      </div>
      <div className="content">
        <ConfigProvider>
          <Table
            pagination={false}
            title={renderHeader}
            dataSource={tableData}
            scroll={{ x: "max-content", y: 240 }}
            virtual
            loading={loading}
            bordered
            columns={columns}
          ></Table>
        </ConfigProvider>
      </div>
    </div>
  );
};

export default DepositsHistory;
