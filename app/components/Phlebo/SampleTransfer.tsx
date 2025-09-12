

import { useEffect, useReducer, useState } from "react";
import { Button, DatePicker, Input, Select, TableColumnsType, Tooltip } from "antd";
import moment from "moment";

import DataTable from "../../common/DataTable/DataTableComponent";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";
import { disableFutureDates, getDirtyValues } from "../../utilities/commons";
import useDebounce from "../../hooks/useDebounce";
import { SearchIcon, XIcon } from "@heroicons/react/outline";
import phleboservice from "../../services/phlebo.service";

const filters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  inputSearch: "",
  orderType: null,
  selectType: null,
  myOrders: true,
};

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
    case "myOrders":
      return { ...state, myOrders: action.value };
    default:
      return { ...state, ...filters };
  }
};

const { RangePicker } = DatePicker;

const SampleTransfer = () => {
  const columns: TableColumnsType<any> = [
    { key: "key", title: "S.No", dataIndex: "key" },
    { key: "sampleId", title: "Sample Id", dataIndex: "sampleId" },
    { key: "uhid", title: "UHID", dataIndex: "uhid" },
    { key: "customerName", title: "Customer Name", dataIndex: "customerName" },
    { key: "mobileNumber", title: "Mobile Number", dataIndex: "mobileNumber" },
    { key: "testName", title: "Test Name", dataIndex: "testName" },
    { key: "department", title: "Department", dataIndex: "kdepartmentey" },
    { key: "collectedAt", title: "Collected At", dataIndex: "collectedAt" },
    { key: "actions", title: "Actions", dataIndex: "actions" },
  ];
  // state variables
  const userPreferences = useAppSelector((state: RootState) => state.preferences);
  const loggedInUser = useAppSelector((state: RootState) => state.loggedInUserInfo);
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);
  const [filterState, filterDispatch] = useReducer(FilterModeForDataReducer, filters);
  
  // side-effects
  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  },[]);

  function getAhllAppScopes() {
    if (userPreferences?.length > 0) {
      const preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS);
      setOneHubUserPreferences(preferneces);
    }
  }

  async function fetchProducts(payload: any): Promise<void> {
    const result: any = await phleboservice.labSampleCollection(payload);
    setLoading(false);
    setTableData([...result.list]);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  function searchFilter(): void {
    const { dateRange, inputSearch, selectType, orderType, myOrders } =
      filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        dates: dateRange,
        search: inputSearch,
        billType: selectType,
        orderType: orderType,
        myOrders: myOrders,
      };
    } else {
      payload = {
        dates: filters.dateRange,
        myOrders: myOrders,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
  }

  function clearFilters(): void {
    filterDispatch({});
    setLoading(true);
    debouncedFetchProducts({ dates: filters.dateRange, myOrders: true });
  }

  function headerComponent() {
    return (
      <div className="flex md:flex-row sm:flex-col gap-2 bg-[#B8CFB5] flex-col md:justify-between md:items-center w-full">
        <div
          id="billingHeader"
          className="flex md:flex-row sm:flex-col flex-col items-center gap-2"
        >
          <div className="flex flex-col gap-1">
            <label htmlFor="rangePicker" className="text-xs text-semibold text-gray-900">Filter by Date</label>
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
  }

  return (
    <div className="flex flex-col rounded-md shadow-md m-2 border-1 border-gray-200">
      <div className="header bg-[#ebf4ee] flex gap-2 p-2 border-b border-gray-200">
        <img src="/icons/transfer-svgrepo.svg" alt="Empty Icon" width={25} height={25} />
        <div className="text-green-800 font-bold text-lg">Samples Transfer Dashboard</div>
      </div>
      <div className="content p-2 flex flex-col gap-4">
        <div className="flex justify-between">
          { oneHubUserPreferences?.preferenceInfo.phlebo.sampleTransfer.config.isSampleTransferAddEnable && <div className="flex gap-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="sampleId" className="text-md font-semibold">Sample Id</label>
              <Input placeholder="Search by Sample Id" id="sampleId" className="w-60 rounded-md" />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="addBtn" className="text-md font-semibold">&nbsp;</label>
              <Button className="rounded-md bg-blue-800 border-blue-800 text-white font-semibold">Add</Button>
            </div>
          </div>}
          <div className="flex flex-col gap-1">
            <label>&nbsp;</label>
            <Button className="rounded-md bg-green-800 border-green-800 text-white font-semibold">Transfer Samples</Button>
          </div>
        </div>
        <DataTable id="billingTable" title={headerComponent} columns={columns} dataSource={[]} loading={false} rowKey={"sampleId"} scrollY={window.innerHeight - 300}
          styles={{ height: "calc(100vh - 106px)"}} emptyText="No Samples To Transfer." />
      </div>
    </div>
  )
}

export default SampleTransfer;