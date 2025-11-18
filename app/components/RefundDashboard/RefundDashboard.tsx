import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Button,
  DatePicker,
  Input,
  Pagination,
  PaginationProps,
  Select,
  Statistic,
  TableProps,
  Tooltip,
} from "antd";
import {
  ArrowCircleRightIcon,
  PrinterIcon,
  SearchIcon,
  XIcon,
} from "@heroicons/react/outline";
import moment from "moment";

import {
  disableFutureDates,
  formatUnixToDDMMYYYY,
  getDirtyValues,
} from "../../utilities/commons";
import {
  CreditNoteStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import DataTable from "../../common/DataTable/DataTableComponent";
import creditNoteService from "../../services/creditNote.service";
import StatusBadge from "../../common/Status/StatusBadge";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import useDebounce from "../../hooks/useDebounce";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

type PaginationData = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
};

const filters: any = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  orderType: null,
  status: null,
  facility: null,
  inputSearch: null,
};

const selectOptions = [
  {
    key: "1",
    label: "Initiated",
    value: CreditNoteStatus.INITIATED,
    color: "oklch(62.3% 0.214 259.815)",
  },
  {
    key: "2",
    label: "Partially Refunded",
    value: CreditNoteStatus.PARTIALLY_REFUND,
    color: "oklch(70.5% 0.213 47.604)",
  },
  {
    key: "3",
    label: "Refunded",
    value: CreditNoteStatus.REFUNDED,
    color: "oklch(63.7% 0.237 25.331)",
  },
  {
    key: "4",
    label: "Corporate with Zero Refund",
    value: CreditNoteStatus.CORPORATE_WITH_ZERO_REFUND,
    color: "oklch(79.5% 0.184 86.047)",
  },
  {
    key: "5",
    label: "Cancel without Refund",
    value: CreditNoteStatus.CANCEL_WITHOUT_REFUND,
    color: "oklch(72.3% 0.219 149.579)",
  },
];

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "dateRange":
      return { ...state, dateRange: action.value };
    case "orderType":
      return { ...state, orderType: action.value };
    case "status":
      return { ...state, status: action.value };
    case "facility":
      return { ...state, facility: action.value };
    case "inputSearch":
      return { ...state, inputSearch: action.value };
    default:
      return { ...state, ...filters };
  }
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

const orderTypesList = [
  {
    key: "1",
    label: "Retail Order",
    value: MedexOrderType.RETAIL,
  },
  {
    key: "2",
    label: "Corporate Order",
    value: MedexOrderType.CORPORATE_AGREEMENT,
  },
  {
    key: "3",
    label: "UHID Deposit",
    value: MedexOrderType.DEPOSITS,
  },
  {
    key: "4",
    label: "Deposit Service",
    value: MedexOrderType.DEPOSITS_SERVICE,
  },
];

const RefundDashboard = () => {
  const router: NextRouter = useRouter();
  // state variables
  const Scopes = useAppSelector((state: RootState) => state.preferences);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [facilities, setFacilities] = useState<any>(null);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [orderTypes, setOrderTypes] = useState<any[]>([]);
  const [defaultFacility, setDefaultFacility] = useState<any>(null);
  const debouncedFetchProcedures = useDebounce<any>(fetchProcedures, 300);
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );

  function convertRepsonseToTableObj(data: any) {
    let arr: any[] = [];
    data.forEach((item: any) => {
      let obj: any = {
        ...item,
        id: item.creditNoteId,
        billNo: item?.refBillId || "--",
        facilityName: item?.facilityInfo.facilityName,
        creditNoteDate: item.createdAt,
        patientName: item.customerInfo.fullName,
        mobileNumber: item.customerInfo.phone,
        amount: item.creditAmount,
        orderType: item.orderType,
        status: item.status,
      };
      arr.push(obj);
    });
    return arr;
  }

  useEffect(() => {
    if (Scopes) {
      getScopes();
    }
  }, [Scopes, defaultFacility]);

  function getScopes() {
    const oneHubScopes = Scopes.find(
      (item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
    );
    let addPharmacy =
      oneHubScopes?.preferenceInfo?.pharmacy?.isEnabled || false;
    if (addPharmacy) {
      setOrderTypes([
        ...orderTypesList,
        { key: "5", label: "Pharmacy", value: MedexOrderType.PHARMACY },
      ]);
    }
    setDefaultFacility(loggedInUser?.defaultFacility);
    debouncedFetchProcedures({
      skip: 1,
      limit: 10,
      from: filterState?.dateRange[0],
      to: filterState?.dateRange[1],
      facility: loggedInUser?.defaultFacility?.facilityId,
    });
    filterDispatch({
      type: "facility",
      value: loggedInUser?.defaultFacility.facilityId,
    });
    let facilitiesList: any = loggedInUser?.facilities.map((item: any) => ({
      key: item.facilityId,
      label: item.facilityName,
      value: item.facilityId,
    }));
    setFacilities(facilitiesList);
  }

  async function fetchProcedures(payload: any): Promise<void> {
    const result: any = await creditNoteService.creditNoteListAll({
      ...payload,
    });
    let response: any = convertRepsonseToTableObj(result.CreditNote.data);
    paginationDispatch({
      type: "totalItems",
      value: result.CreditNote.totalCount,
    });
    setTableData(response);
    setLoading(false);
  }

  function searchFilter() {
    const { dateRange, inputSearch, orderType, status, facility } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage,
        search: inputSearch,
        from: dateRange ? dateRange[0] : null,
        to: dateRange ? dateRange[1] : null,
        status: status,
        facility: facility,
        orderType: orderType,
      };
    } else {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage,
        from: filterState?.dateRange[0],
        facility: filterState?.facility,
        to: filterState?.dateRange[1],
      };
    }
    setLoading(true);
    debouncedFetchProcedures(payload);
  }

  function clearFilters() {
    filterDispatch({});
    paginationDispatch({});
    setLoading(true);
    debouncedFetchProcedures({
      limit: paginationState.pageSize,
      skip: paginationState.currentPage,
    });
  }

  function routeHandler(record: any) {
    router.push(`/refundDashboard/refundModel?creditNoteId=${record.id}`);
  }

  function printHandler(record: any) {
    if (record?.orderId) {
      window.open(
        `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/refundedReceiptPDF?orderId=${record?.orderId}&creditNoteId=${record?.creditNoteId}&authToken=${exchangeToken}&creditNoteDownload=true`
      );
    }
    if (record?.depositId) {
      window.open(
        `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/refundedReceiptPDF?depositId=${record?.depositId}&creditNoteId=${record?.creditNoteId}&authToken=${exchangeToken}&creditNoteDownload=true`
      );
    }
    if (record?.patientDepositId) {
      window.open(
        `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/refundedReceiptPDF?patientDepositId=${record?.patientDepositId}&creditNoteId=${record?.creditNoteId}&authToken=${exchangeToken}&creditNoteDownload=true`
      );
    }
  }

  const columnsList: TableProps<any>["columns"] = [
    {
      key: "id",
      title: "S.No",
      dataIndex: "id",
      render(value, record, index) {
        return <div className="w-8">{(paginationState.pageSize * (paginationState.currentPage - 1)) + index + 1}</div>;
      },
      fixed: "left",
    },
    {
      key: "creditNoteDisplayId",
      title: "Credit Note Id",
      dataIndex: "creditNoteDisplayId",
      render(value, record, index) {
        return <div className="w-28">{value || "--"}</div>;
      },
      fixed: "left",
    },
    {
      key: "billNo",
      title: "Bill No",
      dataIndex: "billNo",
      render(value, record, index) {
        return <div className="w-40">{value || "--"}</div>;
      },
    },
    {
      key: "facilityName",
      title: "Facility Name",
      dataIndex: "facilityName",
      render(value, record, index) {
        return <div className="w-28">{value || "--"}</div>;
      },
    },
    {
      key: "creditNoteDate",
      title: "Credit Note Date",
      dataIndex: "creditNoteDate",
      render(value, record, index) {
        return (
          <div className="w-28">{formatUnixToDDMMYYYY(value) || "--"}</div>
        );
      },
    },
    {
      key: "patientName",
      title: "Patient Name",
      dataIndex: "patientName",
      render(value, record, index) {
        return <div className="w-36">{value || "--"}</div>;
      },
    },
    {
      key: "mobileNumber",
      title: "Mobile Number",
      dataIndex: "mobileNumber",
      render(value, record, index) {
        return <div className="w-28">{value || "--"}</div>;
      },
    },
    {
      key: "amount",
      title: "Amount",
      dataIndex: "amount",
      render(value, record, index) {
        return (
          <div className="w-28">
            <Statistic
              prefix={"₹"}
              valueStyle={{ fontSize: "14px" }}
              value={value || 0}
              precision={2}
            />
          </div>
        );
      },
    },
    {
      key: "orderType",
      title: "Order Type",
      dataIndex: "orderType",
      render(value, record, index) {
        return (
          <div className="w-28">
            {value ? <StatusBadge status={value} /> : "UHID Deposit"}
          </div>
        );
      },
    },
    {
      key: "status",
      title: "Status",
      dataIndex: "status",
      fixed: "right",
      render(value, record, index) {
        return (
          <div className="min-w-36">
            <StatusBadge status={value} />
          </div>
        );
      },
    },
    {
      key: "actions",
      title: "Actions",
      dataIndex: "actions",
      fixed: "right",
      render(value, record, index) {
        return (
          <div className="flex items-center gap-2">
            <Tooltip title="View Credit Note Info">
              <Button
                className="flex items-center justify-center w-max"
                type="text"
                icon={<ArrowCircleRightIcon width={24} height={24} />}
                onClick={() => routeHandler(record)}
              ></Button>
            </Tooltip>
            <Tooltip title="Print Credit Note">
              <Button
                className="flex items-center justify-center w-max"
                type="text"
                icon={<PrinterIcon width={24} height={24} />}
                onClick={() => printHandler(record)}
              ></Button>
            </Tooltip>
          </div>
        );
      },
    },
  ];

  const title = () => (
    <div className="flex gap-2 flex-col md:items-center w-full">
      <div className="flex items-center gap-2 w-full justify-start">
        <RangePicker
          id="rangePicker"
          className="rounded-md hover:border-blue-500 w-60"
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
              moment().startOf("month").set({ hour: 0, minute: 0, second: 0 }),
              moment().endOf("month").set({ hour: 23, minute: 59, second: 59 }),
            ],
          }}
          format={"DD/MM/YYYY"}
          placeholder={["Start Date", "End Date"]}
          open={datePanel}
          value={filterState.dateRange}
          onChange={(e: any) => filterDispatch({ type: "dateRange", value: e })}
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
          id="facility"
          size="middle"
          value={filterState.facility}
          allowClear
          popupClassName="overflow-x-auto"
          placeholder="Select Facility Name"
          onChange={(e: any) =>
            filterDispatch({
              type: "facility",
              value: e === undefined ? null : e,
            })
          }
          options={facilities}
          onSelect={(e) => filterDispatch({ type: "facility", value: e })}
          style={{ width: "200px" }}
          className="rounded-md shadow-sm text-sm"
        ></Select>
      </div>
      <div className="flex items-center justify-start gap-2 w-full">
        <Select
          id="orderType"
          size="middle"
          value={filterState.orderType}
          allowClear
          popupClassName="overflow-x-auto"
          placeholder="Select Order Type"
          onChange={(e: any) =>
            filterDispatch({
              type: "orderType",
              value: e === undefined ? null : e,
            })
          }
          options={orderTypes}
          onSelect={(e) => filterDispatch({ type: "orderType", value: e })}
          style={{ width: "160px" }}
          className="rounded-md shadow-sm text-sm hover:border-blue-500"
        ></Select>
        <Select
          id="orderStatus"
          size="middle"
          value={filterState.status}
          allowClear
          popupClassName="overflow-x-auto"
          placeholder="Select Refund Status"
          onChange={(e: any) =>
            filterDispatch({
              type: "status",
              value: e === undefined ? null : e,
            })
          }
          onSelect={(e) => filterDispatch({ type: "status", value: e })}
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
          placeholder="Search by Credit Note No, Patient Name, Mobile No"
          value={filterState.inputSearch}
          className="lg:w-96 rounded-md h-8 mb-0 border-gray-200"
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
    </div>
  );

  const showTotal: PaginationProps["showTotal"] = (total: number) =>
    `Total ${total} items`;

  const handleChange = (page: any, pageSize: any): void => {
    const { dateRange, inputSearch, orderType, status, facility } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page,
        search: inputSearch,
        from: dateRange ? dateRange[0] : null,
        to: dateRange ? dateRange[1] : null,
        status: status,
        facility: facility,
        orderType: orderType,
      };
    } else {
      payload = {
        skip: page,
        limit: pageSize,
        from: filterState?.dateRange[0],
        facility: filterState?.facility,
        to: filterState?.dateRange[1],
      };
    }
    setLoading(true);
    debouncedFetchProcedures(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  };

  function footer() {
    return (
      <div className="bg-gray-200 p-2">
        <Pagination
          current={paginationState.currentPage}
          pageSize={paginationState.pageSize}
          total={paginationState.totalItems}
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

  return (
    <div className="flex-1 overflow-auto">
      <DataTable
        title={title}
        footer={null}
        loading={loading}
        rowKey={(item: any) => `${item.id}`}
        columns={columnsList}
        dataSource={tableData}
        emptyText="No Data Found"
        scrollY={window.innerHeight - 360}
        styles={{ height: "calc(100vh - 196px)" }}
      />
      {footer()}
    </div>
  );
};

export default RefundDashboard;
