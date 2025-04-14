import { Button, DatePicker, Input, Pagination, PaginationProps, Select, TableProps, Tooltip } from "antd";
import DataTable from "../../common/DataTable/DataTableComponent";
import { useReducer, useState } from "react";
import { disableFutureDates, getDirtyValues } from "../../utilities/commons";
import { SearchIcon, XIcon } from "@heroicons/react/outline";
import { MedexOrderStatus } from "../../models/MedexOrder";
import moment from "moment";

type PaginationData = {
    currentPage: number;
    pageSize: number;
    totalItems: number;
  };

const filters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  inputSearch: "",
  orderType: null,
  selectType: null,
};
const selectOptions = [
  { label: "Draft", value: "new", color: "#3b82f6" },
  { label: "Self Credit", value: "credit_bill", color: "#a855f7" },
  { label: "Partial", value: "partial_paid", color: "#eab308" },
  { label: "Completed", value: "success", color: "#22c55e" },
  {
    label: "Return In Progress",
    value: MedexOrderStatus.CANCELLATION_IN_PROGRESS,
    color: "#fb923c",
  },
  { label: "Returned", value: MedexOrderStatus.CANCELLED, color: "#ef4444" },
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

const AssignedToDoctorComponent = () => {
    const { Option } = Select;
  const { RangePicker } = DatePicker;
    const [datePanel, setDatePanel] = useState<boolean>(false);
      const [filterState, filterDispatch] = useReducer(
        FilterModeForDataReducer,
        filters
      );
    const [paginationState, paginationDispatch] = useReducer(
        paginationReducerFn,
        paginationData
      );


    function searchFilter() {
        
    }

    function clearFilters() {
        
    }

    const columnsList: TableProps<any>["columns"] = [
        { key: "id", title: "S.No" },
        { key: "visitId", title: "Visit Id" },
        { key: "billNo", title: "Bill No." },
        { key: "uhid", title: "UHID" },
        { key: "patientName", title: "Patient Name" },
        { key: "testName", title: "Test Name" },
        { key: "status", title: "Status" },
        { key: "actions", title: "Actions" },
    ]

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
            <Select size="middle"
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
              onSelect={(e) => filterDispatch({ type: "orderType", value: e })}
              style={{ width: "140px" }}
              className="rounded-md shadow-sm text-sm" options={[{ label: "Retail", value: "pharmacy" }, { label: "Corporate", value: "pharmacy-sponsor" }]}>
            </Select>
            <Select
              size="middle"
              value={filterState.selectType}
              allowClear
              popupClassName="overflow-x-auto"
              placeholder="Select Status"
              onChange={(e: any) =>
                filterDispatch({
                  type: "selectType",
                  value: e === undefined ? null : e,
                })
              }
              onSelect={(e) => filterDispatch({ type: "selectType", value: e })}
              style={{ width: "140px" }}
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
              placeholder="Search by Order ID, Mobile and Customer Name"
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
            //   onChange={handleChange}
              showLessItems={true}
              showSizeChanger
            />
          </div>
        );
      }

    

    return (
        <DataTable
            title={title}
            footer={footer}
            loading={false}
            rowKey={(item: any) => `${item.id}`}
            columns={columnsList}
            dataSource={[]}
            emptyText="No Procedures Found"
            scrollY={window.innerHeight - 20}
        />
    )
}

export default AssignedToDoctorComponent;