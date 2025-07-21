import { useEffect, useReducer, useState } from "react";
import Link from "next/link";
import {
  Breadcrumb,
  Button,
  DatePicker,
  Input,
  Pagination,
  PaginationProps,
  Select,
  TableColumnsType,
  Tooltip,
} from "antd";
import { PencilAltIcon, SearchIcon, TrashIcon, XIcon } from "@heroicons/react/outline";
import moment from "moment";

import { disableFutureDates, formatUnixToDDMMYYYY, getDirtyValues } from "../../utilities/commons";
import DataTable from "../../common/DataTable/DataTableComponent";
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import useDebounce from "../../hooks/useDebounce";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";
import iamService from "../../services/iam.service";

const filters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  inputSearch: "",
  orderType: null,
  selectType: null,
};

const selectOptions: any[] = [];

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

const { Option } = Select;
const { RangePicker } = DatePicker;

const ViewMappedTemplates = () => {
  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [filterState, filterDispatch] = useReducer(FilterModeForDataReducer, filters);
  const [paginationState, paginationDispatch] = useReducer(paginationReducerFn, paginationData);

  // side effects
  useEffect(() => {
    if (getScopes) {
      getDepartmentsLists();
      debouncedFetchProducts({ from: moment(filters.dateRange[0]).startOf('day').unix(), to: moment(filters.dateRange[1]).endOf('day').unix(), limit: 10, skip: 0 });
    }
  },[getScopes]);

  async function getDepartmentsLists() {
    const response: any = await iamService.getDepartmentsList();
    let departments: any[] = response?.data?.departments || [];
    departments = departments.sort((a, b) =>
      a.departmentName.localeCompare(b.departmentName)
    );
    selectOptions.push(...departments.map((item) => ({
      label: item.departmentName,
      value: item.departmentId,
    })));
  }

  async function fetchProducts(payload: any): Promise<void> {
    const result: any = await ordersService.getAllTestsTemplates(payload);
    const list = convertResponseToTableObj(result.templateAssign.list);
    paginationDispatch({ type: "totalItems", value: result.templateAssign.count });
    setLoading(false);
    setTableData([...list]);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  const columns: TableColumnsType<any> = [
    { key: "key", title: "S.No", dataIndex: "key", width: 100, render(value, record, index) {
      return <div className="w-12">{value}</div>
    }, },
    { key: "testName", title: "Test Name", dataIndex: "testName", width: 300, render(value, record, index) {
      return <div className="w-max">{value}</div>
    }, },
    {
      key: "templates",
      title: "Templates Count",
      dataIndex: "templates",
      width: 120,
      render(value, record, index) {
        return <div className="w-32">{value.length || 0}</div>
      },
    },
    { key: "departmentInfo", title: "Department", dataIndex: "departmentInfo", width: 240, render(value, record, index) {
      return <div className="w-max">{value.departmentName || "--"}</div>
    }, },
    { key: "createdAt", title: "Created At", dataIndex: "createdAt", width: 200, render(value, record, index) {
      return <div>{value ? formatUnixToDDMMYYYY(value) : "--"}</div>
    }, },
    { key: "testId", title: "Actions", dataIndex: "testId", render(value, record, index) {
      return (
        <div className="flex items-center gap-2">
          <Tooltip title="Edit">
            <Button type="text" className="text-blue-500 flex items-center justify-center" icon={<PencilAltIcon width={24} height={24} />}></Button>
          </Tooltip>
          <Tooltip title="Delete">
            <Button type="text" className="text-red-500 flex items-center justify-center" icon={<TrashIcon width={24} height={24} />}></Button>
          </Tooltip>
        </div>
      )
    }, },
  ];

  function convertResponseToTableObj(data: any[]): any[] {
    let list: any[] = [];
    data.forEach((item: any, index: number) => {
      let obj = {
        key:
          paginationState.pageSize * (paginationState.currentPage - 1) +
          (index + 1),
        testId: item?.testId,
        testName: item?.testName || "--",
        departmentInfo: item?.departmentInfo || "--",
        templates: item?.templateIds || [],
        createdAt: item?.metaInfo?.createdAt || null,
      };
      list.push(obj);
    });
    return list;
  }

  function searchFilter() {
    const { dateRange, department } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
        from: dateRange ? moment(dateRange[0]).startOf("day").unix() : null,
        to: dateRange ? moment(dateRange[1]).endOf("day").unix() : null,
        departmentId: department,
      };
    } else {
      payload = {
        from: moment(filters.dateRange[0]).startOf("day").unix(),
        to: moment(filters.dateRange[1]).endOf("day").unix(),
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
  }

  function clearFilters() {}

  const title = () => (
    <div className="flex md:flex-row sm:flex-col gap-2 bg-[#B8CFB5] flex-col md:justify-between md:items-center w-full">
      <div
        id="billingHeader"
        className="flex md:flex-row sm:flex-col flex-col items-center gap-2"
      >
        <div className="flex flex-col gap-1">
          <label
            htmlFor="rangePicker"
            className="text-xs text-semibold text-gray-900"
          >
            Filter by Date
          </label>
          <RangePicker
            id="rangePicker"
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
        <div className="flex flex-col gap-1">
          <label
            htmlFor="orderStatus"
            className="text-xs text-semibold text-gray-900"
          >
            Filter by Department
          </label>
          <Select
            id="orderStatus"
            size="middle"
            value={filterState.selectType}
            allowClear
            popupClassName="overflow-x-auto"
            placeholder="Select Department"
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
                  <div className="flex items-center w-max">
                    <span>{item.label}</span>
                  </div>
                </Tooltip>
              </Option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <label
            id="searchInput"
            className="text-xs text-semibold text-gray-900"
          >
            Search by Test Name
          </label>
          <Input
            placeholder="Search by Test Name"
            value={filterState.inputSearch}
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
        </div>

        <Tooltip title="Search" placement="bottom">
          <Button
            onClick={() => searchFilter()}
            className="flex justify-center items-center rounded-md mt-4"
            icon={<SearchIcon width={20} height={20} />}
          ></Button>
        </Tooltip>
        {getDirtyValues(filters, filterState) && (
          <Button
            onClick={() => clearFilters()}
            className="flex justify-center items-center rounded-md mt-4"
            icon={<XIcon width={20} height={20} />}
          ></Button>
        )}
      </div>
    </div>
  );

  const showTotal: PaginationProps["showTotal"] = (total: number) =>
    `Total ${total} items`;

  function handleChange() {

  }

  function footer() {
    return (
      <div className="bg-[#B8CFB5] p-2">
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
    <div className="bg-white m-2 shadow-md rounded-md border">
      <div className="header px-2 py-4 border-b">
        <Breadcrumb className="font-semibold">
          <Breadcrumb.Item key={"home"}>
            <Link href={"/home"}>
              <span className="cursor-pointer">Home</span>
            </Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item key={"specialityTemplates"}>
            <Link href={`/specialityTemplates/templatesDashboard`}>
              <span className="cursor-pointer">Templates Dashboard</span>
            </Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item key={"add"}>View Mapped Templates</Breadcrumb.Item>
        </Breadcrumb>
      </div>
      <div className="p-2">
        <DataTable
          title={title}
          footer={footer}
          id="billingTable"
          rowKey={"templateId"}
          loading={loading}
          dataSource={tableData}
          columns={columns}
          scrollY={window.innerHeight - 320}
          styles={{ height: "calc(100vh - 156px)" }}
          className="rounded-md h-inherit"
          emptyText="No Mapped Templates Found"
        />
      </div>
    </div>
  );
};

export default ViewMappedTemplates;
