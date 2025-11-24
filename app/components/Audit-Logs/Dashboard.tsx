import { useEffect, useReducer, useState } from "react";
import {
  Button,
  DatePicker,
  Input,
  message,
  Pagination,
  PaginationProps,
  Select,
  TableProps,
} from "antd";

import DataTable from "../../common/DataTable/DataTableComponent";
import moment from "moment";
import {
  disableFutureDates,
  formatUnixToDDMMYYYYWithTime,
  getDirtyValues,
} from "../../utilities/commons";
import { FileSearch, SearchIcon, XIcon } from "lucide-react";
import useDebounce from "../../hooks/useDebounce";
import AuditLogsService from "../../services/auditlog.service";
import DetailedView from "./Detailed-View/DetailedView";

const filters: any = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  inputSearch: null,
  moduleType: null,
};

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "inputSearch":
      return { ...state, inputSearch: action.value };
    case "dateRange":
      return { ...state, dateRange: action.value };
    case "moduleType":
      return { ...state, moduleType: action.value };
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

const AuditDashboard = () => {
  const auditLogsService = new AuditLogsService();
  const [openDetailedView, setOpenDetailedView] = useState<any>({
    open: false,
    content: {},
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [tableData, setTableData] = useState<any[]>([]);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );
  const modulesList: any = [
    { id: 1, label: "Billing", value: "orders" },
    { id: 1, label: "Pharmacy", value: "pharmacyOrders" },
  ];

  async function fetchProducts(payload: any): Promise<void> {
    const result: any = await auditLogsService.getAuditLogInfo(payload);
    paginationDispatch({ type: "totalItems", value: result?.count || 0 });
    setLoading(false);
    setTableData([...(result?.data || [])]);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  useEffect(() => {
    console.log(filterState);
  }, [filterState]);

  const columns: TableProps<any>["columns"] = [
    {
      title: "S.No",
      dataIndex: "key",
      key: "key",
      width: 80,
      render: (value: any, record: any, index: number) => (
        <div className="w-12">
          {paginationState.pageSize * (paginationState.currentPage - 1) +
            index +
            1}
        </div>
      ),
      fixed: "left",
    },
    {
      title: "Module",
      dataIndex: "changedAt",
      key: "changedAt",
      render(value, record, index) {
        return (
          <div className="w-16">
            {
              modulesList.find(
                (item: any) => item.value === filterState.moduleType
              ).label
            }
          </div>
        );
      },
    },
    {
      title: "Visit No.",
      dataIndex: "email",
      key: "email",
      render: (value, record, index) => (
        <div className="w-36">{filterState?.inputSearch}</div>
      ),
    },
    {
      title: "Action taken by",
      dataIndex: "username",
      key: "username",
      render(value, record, index) {
        return (
          <div className="w-60 font-normal flex">
            <strong>{value}</strong>(
            <span className="italic">{record.email}</span>)
          </div>
        );
      },
    },
    {
      title: "Action taken on",
      dataIndex: "changedAt",
      key: "changedAt",
      render(value, record, index) {
        return (
          <div className="w-48">{formatUnixToDDMMYYYYWithTime(value)}</div>
        );
      },
    },
    {
      title: "Actions",
      dataIndex: "changeAt",
      align: "center",
      key: "changedAt",
      render(value, record, index) {
        return (
          <div className="w-full flex justify-center">
            <Button
              icon={<FileSearch size={16} />}
              onClick={() => setOpenDetailedView({ open: true, content: record })}
              className="flex items-center gap-1 text-cyan-600 border-cyan-600 rounded-md w-max"
            >
              View Info
            </Button>
          </div>
        );
      },
    },
  ];

  function searchFilter(): void {
    const { dateRange, inputSearch, moduleType } = filterState;
    if (inputSearch === null) {
      message.error(`Visit Number is required.`, 2);
      return;
    }
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
        from: dateRange ? dateRange[0] : null,
        to: dateRange ? dateRange[1] : null,
        search: inputSearch,
        moduleType: moduleType,
      };
    } else {
      payload = {
        from: filters.dateRange[0],
        to: filters.dateRange[1],
        moduleType: modulesList[0].value,
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
  }

  function clearFilters() {
    filterDispatch({});
    setTableData([]);
    paginationDispatch({});
  }

  function renderHeader() {
    return (
      <div className="flex items-center gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="module" className="text-md font-normal">
            Module Type
          </label>
          <Select
            className="w-60"
            id="module"
            placeholder="Select Module"
            allowClear
            value={filterState.moduleType}
            onChange={(e: any) =>
              filterDispatch({ type: "moduleType", value: e })
            }
            options={modulesList}
          />
        </div>
        {filterState.moduleType && (
          <div className="flex flex-col gap-1">
            <label className="text-md font-normal" htmlFor="billNo">
              Visit Number
            </label>
            <Input
              id="billNo"
              className="rounded-md w-60"
              allowClear
              placeholder="Enter Visit No"
              onChange={(e: any) =>
                filterDispatch({ type: "inputSearch", value: e.target.value })
              }
            />
          </div>
        )}
        {filterState.moduleType && (
          <div className="flex flex-col gap-1">
            <label>Date Range</label>
            <RangePicker
              id="rangePicker"
              allowClear={false}
              className="rounded-md hover:border-blue-500 w-64"
              disabledDate={disableFutureDates}
              ranges={{
                Today: [
                  moment()
                    .startOf("day")
                    .set({ hour: 0, minute: 0, second: 0 }),
                  moment()
                    .endOf("day")
                    .set({ hour: 23, minute: 59, second: 59 }),
                ],
                "Last Week": [
                  moment()
                    .subtract(6, "days")
                    .startOf("day")
                    .set({ hour: 0, minute: 0, second: 0 }),
                  moment()
                    .endOf("day")
                    .set({ hour: 23, minute: 59, second: 59 }),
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
          </div>
        )}
        <div className="flex flex-col gap-1">
          <label htmlFor="search" className="text-md font-normal">
            &nbsp;
          </label>
          <Button
            id="search"
            onClick={() => searchFilter()}
            icon={<SearchIcon size={16} />}
            disabled={
              filterState.moduleType === null ||
              filterState.moduleType === undefined
            }
            className="rounded-md flex items-center gap-1 w-max bg-cyan-600 text-white border-cyan-600"
          >
            Search
          </Button>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="clear" className="text-md font-normal">
            &nbsp;
          </label>
          <Button
            id="clear"
            onClick={() => clearFilters()}
            disabled={
              filterState.moduleType === null ||
              filterState.moduleType === undefined
            }
            icon={<XIcon size={16} />}
            className="rounded-md flex items-center gap-1 w-max bg-yellow-500 text-white border-yellow-500"
          >
            Clear
          </Button>
        </div>
      </div>
    );
  }

  function handleChange(page: any, pageSize: any): any {
    const { dateRange, inputSearch, selectType, orderType, myOrders } =
      filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page - 1,
        dates: dateRange,
        search: inputSearch,
        billType: selectType,
        orderType: orderType,
        myOrders: myOrders,
      };
    } else {
      payload = { dates: filters.dateRange, skip: page - 1, limit: pageSize };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  }

  const showTotal: PaginationProps["showTotal"] = (total: number) =>
    `Total ${total} items`;

  function footer() {
    return (
      <div className="bg-gray-200 px-2 py-1">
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
    <>
      <div className="flex-1 overflow-auto">
        <DataTable
          title={renderHeader}
          footer={null}
          rowKey={"auditLogId"}
          emptyText="No Logs Found"
          loading={loading}
          columns={columns}
          dataSource={tableData}
          scrollY={window.innerHeight - 340}
          styles={{ height: "calc(100vh - 170px)" }}
        />
        {footer()}
      </div>
      <DetailedView open={openDetailedView} setOpen={setOpenDetailedView} />
    </>
  );
};

export default AuditDashboard;
