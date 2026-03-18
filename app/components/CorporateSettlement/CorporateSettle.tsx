import { useCallback, useMemo, useReducer, useState } from "react";
import {
  Button,
  Input,
  Select,
  Statistic,
  TableProps,
  Tooltip,
  DatePicker,
  Pagination,
  PaginationProps,
  InputNumber,
  Form,
  message,
  Upload,
} from "antd";
import {
  FilterIcon,
  SaveIcon,
  SearchIcon,
  XIcon,
} from "@heroicons/react/outline";
import { useWatch } from "antd/lib/form/Form";
import moment from "moment";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import weekday from "dayjs/plugin/weekday";
import * as XLSX from "xlsx";

import AutoApplyIcon from "../../public/icons/double-check-svgrepo.svg";
import DebounceSelect from "../../common/DebounceSelect/DebounceSelect";
import ExcelIcon from "../../public/icons/microsoft-excel-svgrepo.svg";
import DataTable from "../../common/DataTable/DataTableComponent";
import sponsorsService from "../../services/sponsors.service";
import { MedexOrderStatus } from "../../models/MedexOrder";
import ordersService from "../../services/orders.service";
import StatusBadge from "../../common/Status/StatusBadge";
import useDebounce from "../../hooks/useDebounce";
import {
  disableFutureDates,
  formatUnixToDDMMYYYY,
  formatUnixToDDMMYYYYWithTime,
  getDirtyValues,
  parseExcelDate,
} from "../../utilities/commons";

import "antd/dist/antd.css";
import { FolderDownloadOutline } from "heroicons-react";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(weekday);

type agreementsStateType = {
  employersList: any[];
  selectedEmployer: any;
  agreementsList: any[];
  selectedAgreement: any;
  employerDepositList: any[];
  selectedEmpDeposit: any;
  selectedEmpDepositList: any[];
  selectedEmpDepositHis: any;
  selectedEmpDepositEnt: any;
};

const initialAgreementState: any = {
  employersList: [],
  agreementsList: [],
  selectedEmployer: null,
  selectedAgreement: null,
  employerDepositList: [],
  selectedEmpDeposit: null,
  selectedEmpDepositList: [],
  selectedEmpDepositHis: null,
  selectedEmpDepositEnt: null,
};

const agreementsReducer = (state: agreementsStateType, action: any) => {
  switch (action.type) {
    case "employer-list":
      return { ...state, employersList: action.value };
    case "agreements-list":
      return { ...state, agreementsList: action.value };
    case "selected-employer":
      return { ...state, selectedEmployer: action.value };
    case "selected-agreement":
      return { ...state, selectedAgreement: action.value };
    case "empDeposit-list":
      return { ...state, employerDepositList: action.value };
    case "selected-empDepositList":
      return { ...state, selectedEmpDeposit: action.value };
    case "selected-empDepositHisList":
      let creditList: any = action.value.filter(
        (item: any) =>
          item.transactionType === "credit" &&
          item.transactionAmount - (item?.consumedAmount || 0) > 0
      );
      return {
        ...state,
        selectedEmpDepositList: action.value,
        selectedEmpDepositHis: creditList,
      };
    case "selected-empDepositHisEntry":
      return { ...state, selectedEmpDepositEnt: action.value };
    default:
      return { ...state, ...initialAgreementState };
  }
};

const filters: any = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  inputSearch: "",
  orderType: "corporate_agreement",
  selectType: MedexOrderStatus.CLOSED,
};

const selectOptions = [
  {
    label: "Closed",
    value: MedexOrderStatus.CLOSED,
    color: "oklch(62.3% 0.214 259.815)",
  },
  {
    label: "Partially-Cancelled",
    value: MedexOrderStatus.PARTIALLY_CANCELLED,
    color: "oklch(62.7% 0.265 303.9)",
  },
];
const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "inputSearch":
      return { ...state, inputSearch: action.value };
    case "dateRange":
      return { ...state, dateRange: action.value };
    case "selectType":
      return { ...state, selectType: action.value };
    default:
      return { ...state, ...filters };
  }
};

type PaginationData = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
};

const paginationData: PaginationData = {
  currentPage: 1,
  pageSize: 10,
  totalItems: 10,
};

const paginationReducerFn = (state: any, action: any) => {
  switch (action.type) {
    case "currentPage":
      return { ...state, currentPage: action.value };
    case "pageSize":
      return { ...state, pageSize: action.value };
    case "totalItems":
      return { ...state, totalItems: action.value };
    default:
      return { ...state, currentPage: 1, pageSize: 10, totalItems: 0 };
  }
};

const { RangePicker } = DatePicker;
const { Option } = Select;
const { TextArea } = Input;

const CorporateSettle = (props: any) => {
  const { prefInfo } = props;
  const [form] = Form.useForm();
  const [tableData, setTableData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [disableData, setDisableData] = useState<boolean>(true);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );
  const [agreementsState, agreementsDispatch] = useReducer(
    agreementsReducer,
    initialAgreementState
  );

  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
      setSelectedRows(selectedRowKeys);
    },
    getCheckboxProps: (record: any) => ({
      disabled: record.name === "Disabled User", // Column configuration not to be checked
      name: record.name,
    }),
  };

  const columns: TableProps<any>["columns"] = [
    {
      key: "orderId",
      dataIndex: "orderId",
      title: "S.No",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-8">{index + 1}</div>;
      },
    },
    {
      key: "visitDisplayId",
      dataIndex: "visitDisplayId",
      title: "Visit No",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-28">{value}</div>;
      },
    },
    {
      key: "orderBillId",
      dataIndex: "orderBillId",
      title: "Bill No",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-28">{value}</div>;
      },
    },
    {
      key: "prismUHID",
      dataIndex: "prismUHID",
      title: "Customer UHID",
      render(value, record, index) {
        return <div className="w-32">{value || "--"}</div>;
      },
    },
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "Customer Name",
      render(value, record, index) {
        return <div className="w-32">{value || "--"}</div>;
      },
    },
    {
      key: "billDate",
      dataIndex: "billDate",
      title: "Bill Date and Time",
      render(value, record, index) {
        return (
          <div className="w-44">
            {formatUnixToDDMMYYYYWithTime(value) || "--"}
          </div>
        );
      },
    },
    {
      key: "amount",
      dataIndex: "amount",
      title: "Bill Amount",
      render(value, record, index) {
        return (
          <div className="w-28">
            <Statistic
              prefix={"₹"}
              value={value}
              valueStyle={{ fontSize: "14px" }}
              precision={2}
            />
          </div>
        );
      },
    },
    {
      key: "customerPaid",
      dataIndex: "customerPaid",
      title: "Customer Amount",
      render(value, record, index) {
        return (
          <div className="w-32">
            <Statistic
              prefix={"₹"}
              value={value}
              valueStyle={{ fontSize: "14px" }}
              precision={2}
            />
          </div>
        );
      },
    },
    {
      key: "employerToPay",
      dataIndex: "employerToPay",
      title: "Corporate To Pay",
      render(value, record, index) {
        return (
          <div className="w-32">
            <Statistic
              prefix={"₹"}
              value={value}
              valueStyle={{ fontSize: "14px" }}
              precision={2}
            />
          </div>
        );
      },
    },
    {
      key: "employerBalanceAmount",
      dataIndex: "employerBalanceAmount",
      title: "Corporate Paid",
      render(value, record, index) {
        return (
          <div className="w-32">
            <Statistic
              prefix={"₹"}
              value={value ? record.employerToPay - value : 0}
              valueStyle={{ fontSize: "14px" }}
              precision={2}
            />
          </div>
        );
      },
    },
    // employerBalanceAmount
    {
      key: "settleAmt",
      dataIndex: "settleAmt",
      title: "Settlement Amount",
      render(value, record, index) {
        const isSelected = selectedRows.includes(record.orderBillId);
        return (
          <Form.Item
            name={`${record.orderBillId}_settleAmt`}
            dependencies={[
              `${record.orderBillId}_tdsAmt`,
              `${record.orderBillId}_disallowanceAmt`,
            ]}
            rules={
              isSelected
                ? [
                  { required: true, message: "Settle Amt is required" },
                  {
                    validator(_, value) {
                      let alreadyPaidAmt = record?.employerBalanceAmount
                        ? record?.employerToPay -
                        (record?.employerBalanceAmount || 0)
                        : 0;
                      if (value + alreadyPaidAmt > record.employerToPay) {
                        return Promise.reject(
                          new Error("Amount exceeds Total")
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]
                : []
            }
          >
            <InputNumber
              maxLength={10}
              precision={2}
              min={0}
              className="rounded-md w-32"
              placeholder="Enter Settlement Amount"
            />
          </Form.Item>
        );
      },
    },
    {
      key: "tdsAmount",
      dataIndex: "tdsAmount",
      title: "TDS Amount",
      render(value, record, index) {
        const isSelected = selectedRows.includes(record.orderBillId);
        return (
          <Form.Item
            name={`${record.orderBillId}_tdsAmt`}
            dependencies={[
              `${record.orderBillId}_settleAmt`,
              `${record.orderBillId}_disallowanceAmt`,
            ]}
            rules={
              isSelected
                ? [
                  { required: true, message: "TDS Amt is required" },
                  {
                    validator(_, value) {
                      let total =
                        settleValues[`${record.orderBillId}_settleAmt`];
                      let alreadyPaidAmt = record.employerBalanceAmount || 0;
                      let disAllowAmt =
                        settleValues[
                        `${record.orderBillId}_disallowanceAmt`
                        ] || 0;
                      if (
                        (value + disAllowAmt + total) >
                        (alreadyPaidAmt > 0 ? alreadyPaidAmt : record?.employerToPay)
                      ) {
                        return Promise.reject(
                          new Error("settlement Amount +TDS + DisAllowance exceeds")
                        );
                      }
                      if (value >= total) {
                        return Promise.reject(
                          new Error("TDS should not be exceeded then settlement Amount")
                        );
                      }
                      // debugger
                      if (consumedTdsAmount > renderAmtValue("tdsAmt")) {
                        return Promise.reject(
                          new Error("TDS should not be exceeded then Tds Balance")
                        );
                      }
                      // if (value + disAllowAmt + total < (alreadyPaidAmt > 0 ? alreadyPaidAmt : record?.employerToPay)) {
                      //   return Promise.reject(
                      //     new Error("settlement Amount + TDS + Dis..Amt must equal Settle Amt")
                      //   );
                      // }
                      if (value + disAllowAmt + total > (alreadyPaidAmt > 0 ? alreadyPaidAmt : record?.employerToPay)) {
                        return Promise.reject(
                          new Error("settlement Amount + TDS + DisAllowance exceeds")
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]
                : []
            }
          >
            <InputNumber
              maxLength={10}
              precision={2}
              min={0}
              className="rounded-md w-32"
              placeholder="Enter TDS Amount"
            />
          </Form.Item>
        );
      },
    },
    {
      key: "disallowanceAmt",
      dataIndex: "disallowanceAmt",
      title: "Disallowance Amount",
      render(value, record, index) {
        const isSelected = selectedRows.includes(record.orderBillId);
        return (
          <Form.Item
            name={`${record.orderBillId}_disallowanceAmt`}
            dependencies={[
              `${record.orderBillId}_settleAmt`,
              `${record.orderBillId}_tdsAmt`,
            ]}
            rules={
              isSelected
                ? [
                  { required: true, message: "disAllowance Amt is required" },
                  {
                    validator(_, value) {
                      let total =
                        settleValues[`${record.orderBillId}_settleAmt`];
                      let alreadyPaidAmt = record.employerBalanceAmount || 0;
                      let tdsAmount =
                        settleValues[`${record.orderBillId}_tdsAmt`] || 0;
                      if (
                        value + tdsAmount + total >
                        (alreadyPaidAmt ? alreadyPaidAmt : record?.employerToPay)
                      ) {
                        return Promise.reject(
                          new Error("settlement Amount + TDS + DisAllowance exceeds")
                        );
                      }
                      if (consumedDisallowanceAmount > renderAmtValue("disAmt")) {
                        return Promise.reject(
                          new Error("Disallowance should not be exceeded then Disallowance Balance")
                        );
                      }
                      // if (value + tdsAmount + total < (alreadyPaidAmt ? alreadyPaidAmt : record?.employerToPay)) {
                      //   return Promise.reject(
                      //     new Error("settlement Amount +  TDS + Dis..Amt must equal Settle Amt")
                      //   );
                      // }
                      if (value + tdsAmount + total > (alreadyPaidAmt ? alreadyPaidAmt : record?.employerToPay)) {
                        return Promise.reject(
                          new Error("settlement Amount +  TDS + DisAllowance exceeds")
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]
                : []
            }
          >
            <InputNumber
              maxLength={10}
              precision={2}
              min={0}
              className="rounded-md w-32"
              placeholder="Enter Disallowance Amount"
            />
          </Form.Item>
        );
      },
    },
    {
      key: "balance",
      dataIndex: "balance",
      title: "Remaining Balance",
      render(value, record, index) {
        // debugger;
        let recvalue = settleValues[`${record.orderBillId}_settleAmt`] || 0;
        let tdsvalue = settleValues[`${record.orderBillId}_tdsAmt`] || 0;
        let disvalue = settleValues[`${record.orderBillId}_disallowanceAmt`] || 0;
        let remainBalance = record?.employerBalanceAmount || 0;
        return (
          <div className="w-28">
            <Statistic
              prefix={"₹"}
              valueStyle={{ fontSize: "14px" }}
              value={
                remainBalance > 0
                  ? remainBalance - (recvalue + tdsvalue + disvalue) < 0 ? 0 : remainBalance - (recvalue + tdsvalue + disvalue)
                  : record.employerToPay - (recvalue + tdsvalue + disvalue) < 0 ? 0 : record.employerToPay - (recvalue + tdsvalue + disvalue)
              }
              precision={2}
            />
          </div>
        );
      },
    },
    {
      key: "claimNo",
      dataIndex: "claimNo",
      title: "Claim No",
      render(value, record, index) {
        const isSelected = selectedRows.includes(record.orderBillId);
        return (
          <Form.Item
            name={`${record.orderBillId}_claimNo`}
            initialValue={agreementsState?.selectedEmpDepositEnt?.claimNo}
            rules={
              isSelected
                ? [
                  { required: true, message: "Claim No is required" },
                  {
                    pattern: /^(?! )(?!.* {2})(?!.* $).+$/,
                    message: "Claim No is not valid",
                  },
                ]
                : []
            }
          >
            <Input
              maxLength={32}
              className="rounded-md w-40"
              placeholder="Enter Claim No"
            />
          </Form.Item>
        );
      },
    },
    {
      key: "settlementDate",
      dataIndex: "settlementDate",
      title: "Settlement Date",
      render(value, record, index) {
        const isSelected = selectedRows.includes(record.orderBillId);
        return (
          <Form.Item
            name={`${record.orderBillId}_settlementDate`}
            initialValue={dayjs()}
            rules={
              isSelected
                ? [
                  { required: true, message: "Settle Date is required" },
                  {
                    validator: (_, value) => {
                      if (!value) return Promise.resolve();

                      if (value.isAfter(dayjs(), "day")) {
                        return Promise.reject(
                          new Error("Future dates not allowed")
                        );
                      }

                      return Promise.resolve();
                    },
                  },
                ]
                : []
            }
          >
            <DatePicker
              format={"DD/MM/YYYY"}
              className="rounded-md w-40"

              disabledDate={disableFutureDates}
            />
          </Form.Item>
        );
      },
    },
    {
      key: "remarks",
      dataIndex: "remarks",
      title: "Remarks",
      render(value, record, index) {
        const isSelected = selectedRows.includes(record.orderBillId);
        return (
          <Form.Item name={`${record.orderBillId}_remarks`}>
            <TextArea
              autoSize={{ minRows: 2, maxRows: 3 }}
              maxLength={200}
              className="w-52 rounded-md"
              placeholder="Enter Remarks..."
            />
          </Form.Item>
        );
      },
    },
    {
      key: "status",
      dataIndex: "status",
      title: "Status",
      align: "center",
      render(value, record, index) {
        return (
          <div className="w-28">
            <StatusBadge status={value} />
          </div>
        );
      },
    },
  ];

  async function handleCorporateSearch(val: any): Promise<any[]> {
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

  async function handleAgreementSearch(val: any): Promise<any[]> {
    if (val && val?.length >= 3) {
      const response = await sponsorsService.getAgreementBySponsorId(
        agreementsState.selectedEmployer.employerId,
        val
      );
      agreementsDispatch({
        type: "agreements-list",
        value: response?.agreements,
      });
      const agreements = response?.agreements?.map((item: any) => {
        return { label: item?.agreementName, value: item?.agreementId };
      });
      return [...agreements];
    } else {
      agreementsDispatch({ type: "agreements-list", value: [] });
      return [];
    }
  }

  async function handleCorporateSelection(val: any) {
    try {
      agreementsDispatch({ type: undefined, value: null });
      setTableData([]);
      setDisableData(true);
      if (val) {
        const selectedEmp = agreementsState?.employersList?.find(
          (item: any) => item.employerId === val?.value
        );
        if (selectedEmp) {
          agreementsDispatch({ type: "selected-employer", value: selectedEmp });
          const objCorpDeposits: any = await ordersService.getCorporateDeposits(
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
            let filteredList: any = objCorpDeposits?.data?.corporateDepositHis;
            agreementsDispatch({
              type: "selected-empDepositHisList",
              value: filteredList,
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
    }
  }

  async function handleAgreementSelection(val: any) {
    try {
      setTableData([]);
      if (val) {
        const selectedAg = agreementsState?.agreementsList?.find(
          (item: any) => item.agreementId === val?.value
        );
        if (selectedAg) {
          agreementsDispatch({
            type: "selected-agreement",
            value: selectedAg,
          });
        } else {
          agreementsDispatch({ type: "selected-agreement", value: null });
        }
      } else {
        agreementsDispatch({ type: "selected-agreement", value: null });
      }
    } catch (error: any) {
      console.error(error);
    }
  }

  async function fetchProducts(payload: any): Promise<void> {
    setLoading(true);
    payload = {
      ...payload,
      orderType: "corporate_agreement",
      employerId: agreementsState.selectedEmployer.employerId,
      employerPaymentStatus: "paid",
    };
    if (agreementsState.selectedAgreement) {
      payload = {
        ...payload,
        agreementId: agreementsState.selectedAgreement.agreementId,
      };
    }
    const result: any = await ordersService.getOrdersFromDashboard(payload);
    paginationDispatch({ type: "totalItems", value: result.count });
    setLoading(false);
    setTableData([...result.list]);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  function searchFilter(): void {
    form.resetFields();
    setSelectedRows([]);
    const { dateRange, inputSearch, selectType, orderType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
        dates: dateRange,
        search: inputSearch,
        billType: selectType,
        orderType: orderType,
      };
    } else {
      payload = {
        dates: filters.dateRange,
        orderType: "corporate_agreement",
        limit: paginationState.pageSize,
        billType: selectType,
        skip: paginationState.currentPage - 1,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
  }

  function clearFilters(): void {
    filterDispatch({});
    paginationDispatch({});
    setLoading(true);
    debouncedFetchProducts({
      dates: filters.dateRange,
      orderType: "corporate_agreement",
    });
    setSelectedRows([]);
    form.resetFields();
  }

  function applyAutoAdjust() {
    const deposit = agreementsState.selectedEmpDepositEnt.paymentInfo[0];

    let remainingDeposit = renderAmtValue("total");
    let remainingTDS = renderAmtValue("tdsAmt");
    let remainingDis = renderAmtValue("disAmt");
    let remainingSettle = renderAmtValue("settlementAmount");

    const tdsPercent = deposit?.tds / (deposit?.paymentAmount - deposit?.tds - deposit?.disAllowAmt);
    const disPercent = deposit?.disAllowAmt / (deposit?.paymentAmount - deposit?.tds - deposit?.disAllowAmt);
    // debugger;
    const updates: any = {};
    const selectedRowKeys: any[] = [];

    tableData.forEach((row) => {
      // debugger;
      let billAmt = row.employerToPay;
      if (row?.employerBalanceAmount) {
        billAmt = row?.employerBalanceAmount;
      }
      if (remainingDeposit <= 0) {
        updates[`${row.orderBillId}_settleAmt`] = 0;
        updates[`${row.orderBillId}_tdsAmt`] = 0;
        updates[`${row.orderBillId}_disallowanceAmt`] = 0;
        return;
      }

      let tdsAmt = billAmt * tdsPercent;
      let disAmt = billAmt * disPercent;
      let settleAmt = billAmt - tdsAmt - disAmt;

      if (settleAmt > remainingSettle) settleAmt = remainingSettle;
      if (disAmt > remainingDis) disAmt = remainingDis;
      if (tdsAmt > remainingTDS) tdsAmt = remainingTDS;
      if (disAmt > remainingDis) disAmt = remainingDis;

      const totalApplied = settleAmt + tdsAmt + disAmt;

      if (totalApplied <= 0 || totalApplied > remainingDeposit) {
        // NOTHING APPLIED → DON'T SELECT THE ROW
        updates[`${row.orderBillId}_settleAmt`] = 0;
        updates[`${row.orderBillId}_tdsAmt`] = 0;
        updates[`${row.orderBillId}_disallowanceAmt`] = 0;
        return;
      }

      // Deduct balances
      remainingDeposit -= totalApplied;
      remainingTDS -= tdsAmt;
      remainingDis -= disAmt;
      remainingSettle -= settleAmt;

      // Update fields
      updates[`${row.orderBillId}_settleAmt`] = Number(settleAmt.toFixed(2));
      updates[`${row.orderBillId}_tdsAmt`] = Number(tdsAmt.toFixed(2));
      updates[`${row.orderBillId}_disallowanceAmt`] = Number(disAmt.toFixed(2));
      updates[`${row.orderBillId}_claimNo`] = agreementsState.selectedEmpDepositEnt.claimNo;

      // ONLY SELECT IF NON-ZERO APPLIED
      selectedRowKeys.push(row.orderBillId);
    });

    // Update Form
    form.setFieldsValue(updates);
    // Update row selection in table
    setSelectedRows(selectedRowKeys);
  }

  const settleValues = useWatch([], form);

  const consumedAmount = useMemo(() => {
    let sum = 0;
    tableData.forEach((row) => {
      // debugger;
      if (selectedRows?.includes(row?.orderBillId)) {
        sum += (settleValues[`${row?.orderBillId}_settleAmt`] + settleValues[`${row?.orderBillId}_tdsAmt`] + settleValues[`${row?.orderBillId}_disallowanceAmt`]);
      }
    });
    return sum || 0;
  }, [settleValues, selectedRows]);

  const consumedTdsAmount = useMemo(() => {
    let sum = 0;
    tableData.forEach((row) => {
      // debugger;
      if (selectedRows?.includes(row?.orderBillId)) {
        sum += settleValues[`${row?.orderBillId}_tdsAmt`];
      }
    });
    return sum || 0;
  }, [settleValues, selectedRows]);

  const consumedDisallowanceAmount = useMemo(() => {
    let sum = 0;
    tableData.forEach((row) => {
      // debugger;
      if (selectedRows?.includes(row?.orderBillId)) {
        sum += settleValues[`${row?.orderBillId}_disallowanceAmt`];
      }
    });
    return sum || 0;
  }, [settleValues, selectedRows]);

  const consumedSettlementAmount = useMemo(() => {
    let sum = 0;
    tableData.forEach((row) => {
      // debugger;
      if (selectedRows?.includes(row?.orderBillId)) {
        sum += settleValues[`${row?.orderBillId}_settleAmt`];
      }
    });
    return sum || 0;
  }, [settleValues, selectedRows]);

  const handleFileUpload = async (file: File) => {
    const reader = new FileReader();

    reader.onload = async (e: any) => {
      const workbook = XLSX.read(e.target.result, { type: "binary" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      const jsonData: any[] = XLSX.utils.sheet_to_json(sheet, {
        defval: "", // prevent undefined values
      });

      if (!jsonData.length) {
        message.error("Empty Excel file");
        return;
      }
      if (jsonData.length > 100) {
        message.error(
          `Maximum 100 records allowed. You uploaded ${jsonData.length}.`
        );
        return;
      }

      // Generate table columns dynamically

      const billsList = [...jsonData].map((item: any) => item["Bill No"]);
      const list: any = await ordersService.returnOrderFromExcel(billsList);
      const updates: any = {};
      const selectedRowKeys: any[] = [];
      list.data.orders.forEach((row: any) => {
        let findItem: any = jsonData.find(
          (item: any) => item["Bill No"] === row.orderBillId
        );
        updates[`${row.orderBillId}_settleAmt`] = findItem[`Settlement Amount`];
        updates[`${row.orderBillId}_tdsAmt`] = findItem[`TDS Amount`];
        updates[`${row.orderBillId}_disallowanceAmt`] =
          findItem[`Disallowance Amount`];
        updates[`${row.orderBillId}_claimNo`] = findItem[`Claim No`];
        updates[`${row.orderBillId}_settlementDate`] = parseExcelDate(
          findItem[`Settlement Date`]
        );
        updates[`${row.orderBillId}_remarks`] = findItem[`Remarks`];
        selectedRowKeys.push(row.orderBillId);
      });
      setTableData(list.data.orders);
      form.setFieldsValue(updates);
      setSelectedRows(selectedRowKeys);
    };

    reader.readAsBinaryString(file);
    return false; // prevent auto upload
  };

  function downloadExcel() {
    const data: any[] = [
      {
        "Visit No": "AHLLOPV0001",
        "Bill No": "AHLL-OCR-0001",
        "Settlement Amount": "1000",
        "TDS Amount": "100",
        "Disallowance Amount": "900",
        "Claim No": "AHLL-CLAIM-123",
        "Settlement Date": "31/12/2025",
        Remarks: "Test Remarks",
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Sample_Format");

    XLSX.writeFile(workbook, "Corporate_Settlement_Sample.xlsx");
  }

  function renderHeader() {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex gap-2 items-center">
          <FilterIcon width={20} height={20} />
          <RangePicker
            id="rangePicker"
            allowClear={false}
            className="rounded-md hover:border-green-200 w-60"
            disabledDate={disableFutureDates}
            ranges={{
              Today: [
                moment().startOf("day").set({ hour: 0, minute: 0, second: 0 }),
                moment().endOf("day").set({ hour: 23, minute: 59, second: 59 }),
              ],
              "Last Week": [
                moment()
                  .subtract(6, "days")
                  .startOf("day")
                  .set({ hour: 0, minute: 0, second: 0 }),
                moment().endOf("day").set({ hour: 23, minute: 59, second: 59 }),
              ],
              "This Month": [
                moment()
                  .startOf("month")
                  .set({ hour: 0, minute: 0, second: 0 }),
                moment()
                  .endOf("month")
                  .set({ hour: 23, minute: 59, second: 59 }),
              ],
            }}
            disabled={disableData}
            format={"DD/MM/YYYY"}
            placeholder={["Start Date", "End Date"]}
            open={datePanel}
            value={filterState.dateRange}
            onChange={(e: any) =>
              filterDispatch({ type: "dateRange", value: e })
            }
            onOpenChange={(e: any) => setDatePanel(true)}
            renderExtraFooter={() => {
              return (
                <>
                  <Button
                    type="primary"
                    size={"small"}
                    className="float-right mt-2"
                    onClick={(e: any) => setDatePanel(false)}
                  >
                    Ok
                  </Button>
                  <Button
                    type="default"
                    size={"small"}
                    className="float-right mt-2 mr-2"
                    onClick={(e: any) => {
                      setDatePanel(false);
                    }}
                  >
                    Cancel
                  </Button>
                </>
              );
            }}
          />
          <Select
            id="orderStatus"
            size="middle"
            value={filterState.selectType}
            disabled={disableData}
            popupClassName="overflow-x-auto"
            placeholder="Select Order Status"
            onChange={(e: any) =>
              filterDispatch({
                type: "selectType",
                value: e === undefined ? null : e,
              })
            }
            onSelect={(e) => filterDispatch({ type: "selectType", value: e })}
            style={{ width: "200px" }}
            className="rounded-md shadow-sm text-sm"
          >
            {selectOptions.map((item) => (
              <Option
                label={item.label}
                value={item.value}
                key={item.label}
                className="flex items-center"
              >
                <Tooltip title={item.label}>
                  <div className="flex items-center w-max space-x-2">
                    <span
                      className={`h-2 w-2 rounded-md`}
                      style={{ backgroundColor: item.color }}
                    ></span>
                    <span>{item.label}</span>
                  </div>
                </Tooltip>
              </Option>
            ))}
          </Select>
          <Input
            placeholder="Search by Order Visit Id, Bill Id, Customer Name, Mobile"
            value={filterState.inputSearch}
            disabled={disableData}
            id="searchInput"
            className="lg:w-80 rounded-md h-8 mb-0 border-gray-200"
            onChange={(e) => {
              filterDispatch({ type: "inputSearch", value: e.target.value });
              if (e.target.value === "") {
                setTimeout(() => searchFilter(), 500);
              }
            }}
            onPressEnter={() => searchFilter()}
            style={{ marginBottom: 16 }}
          />
          <Tooltip title="Search" placement="bottom">
            <Button
              onClick={() => searchFilter()}
              disabled={disableData}
              className="flex justify-center items-center rounded-md"
              icon={<SearchIcon width={20} height={20} />}
            ></Button>
          </Tooltip>
          {getDirtyValues(filters, filterState) && (
            <Button
              onClick={() => clearFilters()}
              className="flex justify-center items-center rounded-md"
              icon={<XIcon width={20} height={20} />}
            ></Button>
          )}
        </div>
        <div className="flex items-center justify-between gap-4">
          <Statistic
            title={<span className="text-red-500">Consumed Deposit Amount</span>}
            precision={2}
            value={consumedAmount}
            prefix={"₹"}
            valueStyle={{ fontSize: "14px", color: "oklch(63.7% 0.237 25.331)" }}
          />
          <div className="flex items-center justify-end gap-4">
            <Tooltip title="Download Format">
              <Button
                onClick={() => downloadExcel()}
                className="flex text-blue-500 items-center justify-center"
                type="text"
                icon={<FolderDownloadOutline width={28} height={28} />}
              ></Button>
            </Tooltip>
            <Upload
              beforeUpload={handleFileUpload}
              accept=".xlsx,.xls"
              showUploadList={false}
            >
              <Button
                className="flex items-center bg-green-600 rounded-md gap-1 text-white font-semibold border-green-600"
                icon={<ExcelIcon width={18} height={18} />}
                disabled={!agreementsState.selectedEmpDepositEnt}
              >
                Upload Excel
              </Button>
            </Upload>
            <Button
              disabled={disableData}
              title="Adjust Amount to Bills"
              onClick={() => applyAutoAdjust()}
              icon={<AutoApplyIcon width={20} height={20} />}
              className="flex items-center gap-1 rounded-md bg-violet-600 font-semibold text-white border-violet-600"
            >
              Apply Auto Adjust
            </Button>
            <Button
              disabled={disableData}
              htmlType="submit"
              title="Submit Bills"
              icon={<SaveIcon width={20} height={20} />}
              className="flex items-center gap-1 rounded-md bg-blue-600 font-semibold text-white border-blue-600"
            >
              Submit Bills
            </Button>
          </div>
        </div>
      </div>
    );
  }

  function handleDepEntrySel(val: any) {
    const findItem = agreementsState.selectedEmpDepositHis.find(
      (item: any) => item.corporateDepositHistoryId === val
    );
    if (findItem) {
      setDisableData(false);
    } else {
      setTableData([]);
      setDisableData(true);
    }
    agreementsDispatch({
      type: "selected-empDepositHisEntry",
      value: findItem || {},
    });
  }

  const showTotal: PaginationProps["showTotal"] = (total: number) =>
    `Total ${total} items`;

  function handleChange(page: any, pageSize: any): any {
    const { dateRange, inputSearch, selectType, orderType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page - 1,
        dates: dateRange,
        search: inputSearch,
        billType: selectType,
        orderType: orderType,
      };
    } else {
      payload = {
        dates: filters.dateRange,
        orderType: "corporate_agreement",
        billType: selectType,
        skip: page - 1,
        limit: pageSize,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  }

  function footer() {
    return (
      <div className="bg-gray-200 p-2">
        <Pagination
          current={paginationState.currentPage}
          disabled={disableData}
          pageSize={paginationState.pageSize}
          total={Math.min(100, paginationState.totalItems)}
          className="flex justify-center"
          responsive={true}
          showTotal={showTotal}
          onChange={handleChange}
          showLessItems={true}
          showSizeChanger
        />
      </div>
    );
  }

  async function submitForm(values: any) {
    try {
      setLoading(true);
      if (selectedRows.length === 0) {
        message.error(`No Bills selected for submission.`, 2);
        return;
      }
      if (consumedAmount > renderAmtValue("total")) {
        message.error(`Amount Exceeds Deposit Balance.`, 2);
        return;
      }
      if (consumedTdsAmount > renderAmtValue("tdsAmt")) {
        message.error(`Amount Exceeds Deposit Tds Balance.`, 2);
        return;
      }
      if (consumedDisallowanceAmount > renderAmtValue("disAmt")) {
        message.error(`Amount Exceeds Deposit Disallowance Balance.`, 2);
        return;
      }
      if (consumedSettlementAmount > renderAmtValue("settlementAmount")) {
        message.error(`Amount Exceeds Deposit Settlement Balance.`, 2);
        return;
      }
      let payload: any = {
        employerId: agreementsState?.selectedEmployer?.employerId,
        agreementId: agreementsState?.selectedAgreement?.agreementId,
        selectedDeposits: [agreementsState?.selectedEmpDepositEnt],
        settleBills: selectedRows?.map((item: any) => {
          let obj: any = tableData.find(
            (record: any) => record.orderBillId === item
          );
          let balanceAmt: number = obj?.employerBalanceAmount
            ? obj?.employerBalanceAmount
            : 0;
          return {
            orderBillId: item,
            employerToPay: obj?.employerToPay,
            claimNo: values[`${item}_claimNo`],
            settleAmt: values[`${item}_settleAmt`],
            tdsAmt: values[`${item}_tdsAmt`],
            disallowanceAmt: values[`${item}_disallowanceAmt`],
            remarks: values[`${item}_remarks`],
            settledAt: dayjs(values[`${item}_settlementDate`])
              .tz("Asia/Kolkata")
              .startOf("day")
              .unix(),
            balance:
              balanceAmt > 0
                ? Number(balanceAmt) - Number(values[`${item}_settleAmt`]) - Number(values[`${item}_tdsAmt`]) - Number(values[`${item}_disallowanceAmt`])
                : Number(obj?.employerToPay) -
                Number(values[`${item}_settleAmt`]) - Number(values[`${item}_tdsAmt`]) - Number(values[`${item}_disallowanceAmt`]),
          };
        }),
      };
      const objReturn = await ordersService.saveCorporateOrdersSettle(payload);
      if (objReturn) {
        message.success(`Corporate bill(s) settled successfully.`, 2);
        agreementsDispatch({ type: undefined, value: null });
        setTableData([]);
        setDisableData(true);
        setSelectedRows([]);
        form.resetFields();
      }
    } catch (error: any) {
      console.error(error);
      message.error(`Error while settling bills.`, 2);
    } finally {
      setLoading(false);
    }
  }

  const renderAmtValue = useCallback(
    (val: any) => {
      // debugger;
      const selectedDepDebitList =
        agreementsState.selectedEmpDepositList?.filter(
          (item: any) =>
            item.creditReferenceId ===
            agreementsState?.selectedEmpDepositEnt?.corporateDepositHistoryId
        );

      const creditSum =
        agreementsState.selectedEmpDepositEnt?.transactionAmount || 0;

      const debitSum = selectedDepDebitList?.reduce(
        (accm: number, item: any) => accm + (item.transactionAmount || 0),
        0
      );
      switch (val) {
        case "total":
          return creditSum > 0 ? creditSum - debitSum : 0;
        case "settlementAmount": {
          const creditSettleAmt =
            agreementsState.selectedEmpDepositEnt?.paymentInfo?.[0]?.settlementAmount || 0;

          return +(creditSettleAmt - (agreementsState.selectedEmpDepositEnt?.consumedSettledAmount || 0)).toFixed(2);
        }
        case "tdsAmt": {
          const creditTdsAmt =
            agreementsState.selectedEmpDepositEnt?.paymentInfo?.[0]?.tds || 0;

          return +(
            (creditTdsAmt - (agreementsState.selectedEmpDepositEnt?.consumedTdsAmount || 0))
          ).toFixed(2);
        }
        case "disAmt": {
          const creditDisAmt =
            agreementsState.selectedEmpDepositEnt?.paymentInfo?.[0]
              ?.disAllowAmt || 0;
          return +(
            creditDisAmt - (agreementsState.selectedEmpDepositEnt?.consumedDisAllowanceAmount || 0)
          ).toFixed(2);
        }
        default:
          return 0;
      }
    },
    [agreementsState]
  );

  return (
    <div className="p-2 overflow-auto">
      <div className="grid grid-cols-3 gap-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="corporateSearch" className="font-semibold text-md">
            Corporate Name
          </label>
          <DebounceSelect
            className="w-full"
            id="corporateSearch"
            allowClear
            value={agreementsState.selectedEmployer?.employerName || null}
            onChange={handleCorporateSelection}
            placeholder="Search and Select Corporate Name"
            noFoundContent="No Corporate Found"
            fetchOptions={handleCorporateSearch}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="agreementSearch" className="font-semibold text-md">
            Agreement Name
          </label>
          <DebounceSelect
            className="w-full"
            disabled={!agreementsState.selectedEmployer}
            value={agreementsState.selectedAgreement?.agreementName || null}
            id="agreementSearch"
            allowClear
            onChange={handleAgreementSelection}
            noFoundContent="No Agreements Found"
            placeholder="Search and Select Agreement Name"
            fetchOptions={handleAgreementSearch}
          />
        </div>
        <div className="flex justify-end gap-1">
          <Statistic
            title="Total Deposit Balance"
            precision={2}
            prefix={"₹"}
            value={(agreementsState?.selectedEmpDeposit?.depositBalance || 0)-(agreementsState?.selectedEmpDeposit?.tdsAmount || 0)-(agreementsState?.selectedEmpDeposit?.disallowanceAmount || 0)}
          />
        </div>
      </div>
      <div className="grid grid-cols-5 gap-2 w-full mb-2">
        <div className="flex flex-col gap-1">
          <label className="text-md font-semibold" htmlFor="depositHisSel">
            Deposit Transaction
          </label>
          <Select
            id="depositHisSel"
            placeholder="Select Deposit Transaction"
            className="w-full"
            allowClear
            value={
              agreementsState?.selectedEmpDepositEnt?.corporateDepositHistoryId
            }
            onChange={(e: any) => handleDepEntrySel(e)}
          >
            {agreementsState?.selectedEmpDepositHis?.map((item: any) => (
              <Option
                value={item.corporateDepositHistoryId}
                key={item.corporateDepositHistoryId}
              >
                <div className="flex flex-col gap-1">
                  <span className="text-md font-semibold">
                    {item.paymentInfo[0]?.paymentDisplayId} -{" "}
                    {formatUnixToDDMMYYYY(item.paymentInfo[0].paymentDate)}
                  </span>
                  <Statistic
                    precision={2}
                    prefix={"₹"}
                    className="italic"
                    valueStyle={{ fontSize: "14px", fontWeight: "500" }}
                    value={
                        (item?.paymentInfo[0]?.settlementAmount || 0) - (item?.consumedSettledAmount || 0)
                    }
                  />
                </div>
              </Option>
            ))}
          </Select>
        </div>
        <div className="flex justify-end">
          <Statistic
            title="Settlement Balance"
            precision={2}
            prefix={"₹"}
            value={renderAmtValue("settlementAmount")}
          />
        </div>
        <div className="flex justify-end">
          <Statistic
            title="TDS Balance"
            precision={2}
            prefix={"₹"}
            value={renderAmtValue("tdsAmt")}
          />
        </div>
        <div className="flex justify-end">
          <Statistic
            title="Disallowance Balance"
            precision={2}
            prefix={"₹"}
            value={renderAmtValue("disAmt")}
          />
        </div>

        {/* <div className="flex justify-end">
          <Statistic
            title="Deposit Balance"
            precision={2}
            prefix={"₹"}
            value={renderAmtValue("total")}
          />
        </div> */}
      </div>
      <Form form={form} layout="vertical" onFinish={submitForm}>
        <DataTable
          title={renderHeader}
          rowSelection={{
            type: "checkbox",
            selectedRowKeys: selectedRows,
            ...rowSelection,
          }}
          columns={columns}
          dataSource={tableData}
          className="overflow-auto"
          scrollY={window.innerHeight - 300}
          styles={{ height: "calc(100vh - 300px)" }}
          rowKey={"orderBillId"}
          loading={loading}
          emptyText="No Orders Found"
        />
        {footer()}
      </Form>
    </div>
  );
};

export default CorporateSettle;
