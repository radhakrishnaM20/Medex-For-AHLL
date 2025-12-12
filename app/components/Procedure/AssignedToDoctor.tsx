import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Button,
  DatePicker,
  Input,
  Pagination,
  PaginationProps,
  Select,
  TableProps,
  Tooltip,
} from "antd";
import {
  ArrowCircleRightIcon,
  SearchIcon,
  XIcon,
} from "@heroicons/react/outline";
import moment from "moment";

import DataTable from "../../common/DataTable/DataTableComponent";
import { disableFutureDates, getDirtyValues } from "../../utilities/commons";
import { CardiologyStatus } from "../../models/MedexOrder";
import useDebounce from "../../hooks/useDebounce";
import procedureService from "../../services/procedures.service";
import StatusBadge from "../../common/Status/StatusBadge";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

type PaginationData = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
};

const filters: any = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  inputSearch: "",
  orderType: null,
  selectType: CardiologyStatus.ASSIGNED_TO_DOCTOR,
};
const selectOptions = [
  { label: "Pending", value: CardiologyStatus.PENDING, color: "#00c950" },
  {
    label: "Patient Arrived",
    value: CardiologyStatus.PATIENT_ARRIVED,
    color: "#f0b100",
  },
  {
    label: "Report Drafted",
    value: CardiologyStatus.REPORT_DRAFTED,
    color: "#2b7fff",
  },
  {
    label: "Assigned To Doctor",
    value: CardiologyStatus.ASSIGNED_TO_DOCTOR,
    color: "#ad46ff",
  },
  {
    label: "Amendment",
    value: CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT,
    color: "#fb2c36",
  },
  {
    label: "Addendum",
    value: CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM,
    color: "#fb2c36",
  },
  {
    label: "Report Signed Off",
    value: CardiologyStatus.REPORT_SIGNED_OFF,
    color: "#00c950",
  },
  {
    label: "Report Rejected",
    value: CardiologyStatus.REPORT_REJECTED,
    color: "#fb2c36",
  },
  {
    label: "Report Cancelled",
    value: CardiologyStatus.REPORT_CANCELLED,
    color: "#fb2c36",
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
    case "orderType":
      return { ...state, orderType: action.value };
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

const AssignedToDoctorComponent = (props: any) => {
  const { departments } = props;
  const { Option } = Select;
  const { RangePicker } = DatePicker;
  const router: NextRouter = useRouter();
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [filterState, filterDispatch] = useReducer(FilterModeForDataReducer, filters);
  const [paginationState, paginationDispatch] = useReducer(paginationReducerFn, paginationData);
  const debouncedFetchProcedures = useDebounce<any>(fetchProcedures, 300);
  const loggedInUserInfo = useAppSelector((state: RootState) => state.loggedInUserInfo);

  function convertRepsonseToTableObj(data: any) {
    let arr: any[] = [];
    data.forEach((item: any) => {
      let obj: any = {
        id: item.fulfillmentId,
        reportId: item.reportId,
        visitId: item.orderInfo.visitDisplayId,
        billNo: item.orderInfo.orderBillId,
        uhid: item.customerInfo.appUserDisplayId,
        patientName: item.customerInfo.fullName,
        referralName: item?.referralInfo?.referralName,
        testName: item.testName,
        status: item.status,
      };
      arr.push(obj);
    });
    return arr;
  }

  async function fetchProcedures(payload: any): Promise<void> {
    const result: any = await procedureService.procedureTests({ ...payload, conductingDoctorId: loggedInUserInfo?.resourceId });
    let response: any = convertRepsonseToTableObj(result.data.data.results);
    paginationDispatch({
      type: "totalItems",
      value: result.data.data.totalCount,
    });
    setTableData(response);
    setLoading(false);
  }

  function searchFilter() {
    const { dateRange, inputSearch, selectType, orderType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage,
        from: dateRange ? dateRange[0] : null,
        to: dateRange ? dateRange[1] : null,
        search: inputSearch,
        status: selectType,
        orderType: orderType,
      };
    } else {
      payload = {
        from: filters.dateRange[0],
        to: filters.dateRange[1],
        status: filters.selectType,
        limit: paginationState.pageSize,
        skip: paginationState.currentPage,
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
      from: filters.dateRange[0],
      to: filters.dateRange[1],
      status: filters.selectType,
      limit: paginationState.pageSize,
      skip: paginationState.currentPage,
    });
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
      key: "visitId",
      title: "Visit Id",
      dataIndex: "visitId",
      render(value, record, index) {
        return <div className="w-28">{value || "--"}</div>;
      },
      fixed: "left",
    },
    {
      key: "billNo",
      title: "Bill No.",
      dataIndex: "billNo",
      render(value, record, index) {
        return <div className="w-32">{value || "--"}</div>;
      },
    },
    {
      key: "uhid",
      title: "UHID",
      dataIndex: "uhid",
      render(value, record, index) {
        return <div className="w-32">{value || "--"}</div>;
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
      key: "testName",
      title: "Test Name",
      dataIndex: "testName",
      render(value, record, index) {
        return <div className="w-40">{value || "--"}</div>;
      },
    },
    {
      key: "referralName",
      title: "Referral Name",
      dataIndex: "referralName",
      render(value, record, index) {
        return <div className="w-40">{value || "--"}</div>;
      },
    },
    {
      key: "status",
      title: "Status",
      dataIndex: "status",
      fixed: "right",
      render(value, record, index) {
        return (
          <div className="w-28">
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
            <Tooltip title="View Test Info">
              <Button
                className="flex items-center justify-center w-20"
                type="text"
                icon={<ArrowCircleRightIcon width={24} height={24} />}
                onClick={() => router.push(`/procedure/procedure?reportId=${record.reportId}&isRequired=false`)}
              ></Button>
            </Tooltip>
        );
      },
    },
  ];

  const title = () => (
    <div className="flex md:flex-row sm:flex-col gap-2 flex-col md:justify-between md:items-center w-full">
      <div className="flex md:flex-row sm:flex-col flex-col items-center gap-2">
        <RangePicker
          className="rounded-md border-gray-200"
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
          size="middle"
          value={filterState.orderType}
          allowClear
          popupClassName="overflow-x-auto"
          placeholder="Select Department"
          onChange={(e: any) =>
            filterDispatch({
              type: "orderType",
              value: e === undefined ? null : e,
            })
          }
          onSelect={(e) => filterDispatch({ type: "orderType", value: e })}
          style={{ width: "200px" }}
          className="rounded-md shadow-sm text-sm"
          options={[
            ...departments
          ]}
        ></Select>
        <Select
          size="middle"
          value={filterState.selectType}
          allowClear
          popupClassName="overflow-x-auto"
          placeholder="Select Status"
          disabled
          onChange={(e: any) =>
            filterDispatch({
              type: "selectType",
              value: e === undefined ? null : e,
            })
          }
          onSelect={(e) => filterDispatch({ type: "selectType", value: e })}
          style={{ width: "180px" }}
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
          placeholder="Search by VisitID, Bill No, Patient Name, Test Name"
          value={filterState.inputSearch}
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
      const { dateRange, inputSearch, selectType, orderType } = filterState;
      let payload: any = {};
      if (getDirtyValues(filterState, filters)) {
        payload = {
          limit: pageSize,
          skip: page,
          from: dateRange ? dateRange[0] : null,
          to: dateRange ? dateRange[1] : null,
          search: inputSearch,
          status: selectType,
          orderType: orderType
        };
      } else {
        payload = { from: filters.dateRange[0], to: filters.dateRange[1], status: filters.selectType, skip: page, limit: pageSize };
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

  useEffect(() => {
    debouncedFetchProcedures({
      from: filters.dateRange[0],
      to: filters.dateRange[1],
      status: filters.selectType,
      skip: 1,
      limit: 10,
    });
  }, []);

  return (
    <div className="flex-1 overflow-auto">
      <DataTable
        title={title}
        footer={null}
        loading={loading}
        rowKey={(item: any) => `${item.id}`}
        columns={columnsList}
        dataSource={tableData}
        emptyText="No Procedures Found"
        scrollY={window.innerHeight - 366}
        styles={{ height: "calc(100vh - 244px)"}}
      />
      {footer()}
    </div>
  );
};

export default AssignedToDoctorComponent;
