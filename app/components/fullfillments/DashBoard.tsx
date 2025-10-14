import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import moment from "moment";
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
import { SearchIcon, XIcon } from "@heroicons/react/solid";

import Envelope from "../../public/images/envelope.svg";
import { MedexFulfillmentStatus } from "../../models/MedexOrder";
import DataTable from "../../common/DataTable/DataTableComponent";
import { disableFutureDates, getDirtyValues } from "../../utilities/commons";
import useDebounce from "../../hooks/useDebounce";

import StatusBadge from "../../common/Status/StatusBadge";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import NotAuthorized from "../NotAuthorized/notAuthorized";
import fulfillmentService from "../../services/fulfillment.service";
import FullfillmentSlider from "./fullFillmentsSlider";
import { Status } from "../../constants/orders.constants";

import "antd/dist/antd.css";

const filters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  inputSearch: "",
  selectType: null,
};
const selectOptions = [
  {
    label: "Created",
    value: MedexFulfillmentStatus.CREATED,
    color: "oklch(72.3% 0.219 149.579)",
  },
  {
    label: "In Progress",
    value: MedexFulfillmentStatus.INPROGRESS,
    color: "oklch(79.5% 0.184 86.047)",
  },
  {
    label: "Fulfilled",
    value: MedexFulfillmentStatus.FULFILLED,
    color: "oklch(62.3% 0.214 259.815)",
  },
  {
    label: "Cancelled",
    value: MedexFulfillmentStatus.CANCELLED,
    color: "oklch(63.7% 0.237 25.331)",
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

const FulfillmentsDashboard = () => {
  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const router: NextRouter = useRouter();
  const [selectedTrackingItem, setSelectedTrackingItem] = useState<any>(null);
  const [statusesArray, setStatusesArray] = useState<any>(null);
  const [show, setShow] = useState<boolean>(false);
  const [tableData, setTableData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [orderScopes, setOrderScopes] = useState<any>(false);
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );
  const [showButtons, setShowButtons] = useState<any>({
    view: false,
    print: false,
  });

  // side-effects
  useEffect(() => {
    (async () => {
      setLoading(true);
      debouncedFetchProducts({ dates: filters.dateRange });
    })();

    if (getScopes) {
      let orderScopes = getScopes.filter(
        (item: any) =>
          item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
      );
      setOrderScopes(
        orderScopes[0]?.preferenceInfo?.fullfillment?.fulfillmentDashBoard
          ?.isFulfillmentDashBoardEnable
      );
      let ordersEnabled = orderScopes[0]?.preferenceInfo?.fullfillment;
      if (ordersEnabled) {
        setShowButtons((prevState: any) => ({
          ...prevState,
          view: ordersEnabled?.fulfillmentDashBoard?.config
            ?.isViewFulfillmentEnable,
          track:
            ordersEnabled?.fulfillmentDashBoard?.config
              ?.isTrackFulfillmentEnable,
        }));
      }
    }
  }, [getScopes]);

  const columns: TableProps<any>["columns"] = [
    {
      title: "S.No",
      dataIndex: "key",
      key: "key",
      render: (value: any, record: any, index: number) => (
        <div className="w-8">{(paginationState.pageSize * (paginationState.currentPage - 1)) + index + 1}</div>
      ),
      fixed: "left",
    },
    {
      title: "Bill No",
      dataIndex: "orderBillId",
      key: "orderBillId",
      render: (value: any, record: any, index: number) => {
        if (value) {
          return <div className="w-32">{value}</div>;
        }
        return <div className="w-32">--</div>;
      },
      fixed: "left",
    },
    {
      title: "Visit Id",
      dataIndex: "visitDisplayId",
      key: "visitDisplayId",
      render: (value: any, record: any, index: number) => {
        if (value) {
          return <div className="w-32">{value}</div>;
        }
        return <div className="w-32">--</div>;
      },
      fixed: "left",
    },
    {
      title: "Customer Name",
      dataIndex: "customerName",
      key: "customerName",
      render: (value: any, record: any, index: number) => {
        return <div className="w-40">{value}</div>;
      },
    },
    {
      title: "UHID",
      dataIndex: "prismUHID",
      key: "prismUHID",
      render: (value: any, record: any, index: number) => {
        return <div className="w-36">{value}</div>;
      },
    },
    {
      title: "Item Name",
      dataIndex: "itemName",
      key: "itemName",
      render(value, record, index) {
        return <div className="w-32">{value || "--"}</div>;
      },
    },
    {
      title: "Item Type",
      dataIndex: "itemType",
      key: "itemType",
      render(value, record, index) {
        return <div className="w-24">{value || "--"}</div>;
      },
    },
    {
      title: "Group",
      dataIndex: "group",
      key: "group",
      render(value, record, index) {
        return <div className="w-24">{value || "--"}</div>;
      },
    },
    {
      title: "Department",
      dataIndex: "department",
      key: "department",
      render(value, record, index) {
        return <div className="w-24">{value || "--"}</div>;
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (value: any, record: any, index: number) => (
        <div className="w-30">
          <StatusBadge status={value} />
        </div>
      ),
      fixed: "right",
    },
    {
      title: "Actions",
      dataIndex: "orderId",
      key: "orderId",
      render: (value: any, record: any, index: number) => {
        function routeToOrder() {
          router.push({
            pathname: "./fulfillmentDetails",
            query: { fulfillmentId: record?.fulfillmentId },
          });
        }
        const openItemTrackDailog = (item: any) => {
          let statusesObj: any = {
            created: [],
            confirmed: [],
            inProgress: [],
            fulfilled: [],
            cancelled: [],
          };

          item?.statusLog?.forEach((logObj: any) => {
            if (logObj?.status === Status.CREATED) {
              statusesObj.created.push(logObj);
            } else if (logObj?.status === Status.CONFIRMED) {
              statusesObj.confirmed.push(logObj);
            } else if (logObj?.status === Status.IN_PROGRESS) {
              statusesObj.inProgress.push(logObj);
            } else if (logObj?.status === Status.FULFILLED) {
              statusesObj.fulfilled.push(logObj);
            } else if (logObj?.status === Status.CANCELLED) {
              statusesObj.cancelled.push(logObj);
            }
          });
          setStatusesArray(statusesObj);
        };

        return (
          <div className="flex w-16">
            {showButtons.view && (
              <Tooltip placement="bottom" title="View Fulfillment Info">
                <Button
                  className="flex justify-center items-center"
                  onClick={() => routeToOrder()}
                  type="text"
                  icon={<Envelope width={20} height={20} />}
                ></Button>
              </Tooltip>
            )}
            {showButtons.track && (
              <Tooltip placement="bottom" title="Track Approval">
                <Button
                  className="flex justify-center items-center"
                  type="text"
                  onClick={() => {
                    setShow(true);
                    setSelectedTrackingItem(record);
                    openItemTrackDailog(record);
                  }}
                  icon={
                    <img
                      src="/icons/map-pin-svgrepo-com.svg"
                      alt="Approval Icon"
                      width={20}
                      height={20}
                    />
                  }
                ></Button>
              </Tooltip>
            )}
          </div>
        );
      },
      fixed: "right",
    },
  ];

  async function fetchProducts(payload: any): Promise<void> {
    const result: any = await fulfillmentService.getFulfillments(payload);
    paginationDispatch({ type: "totalItems", value: result.totalDocs });
    setLoading(false);
    setTableData([...result.fulfillments]);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  function searchFilter(): void {
    const { dateRange, inputSearch, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
        dates: dateRange,
        search: inputSearch,
        billType: selectType,
      };
    } else {
      payload = {
        dates: filters.dateRange,
        limit: paginationState.pageSize,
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
    debouncedFetchProducts({ dates: filters.dateRange, myOrders: true });
  }

  function handleChange(page: any, pageSize: any): any {
    const { dateRange, inputSearch, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page - 1,
        dates: dateRange,
        search: inputSearch,
        billType: selectType,
      };
    } else {
      payload = { dates: filters.dateRange, skip: page - 1, limit: pageSize };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  }

  function headerComponent() {
    return (
      <div className="flex md:flex-row sm:flex-col gap-2 flex-col md:justify-between md:items-center w-full">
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
          {/* <div className="flex flex-col gap-1">
            <label
              htmlFor="orderType"
              className="text-xs text-semibold text-gray-900"
            >
              Filter by Order Type
            </label>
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
              onSelect={(e) => filterDispatch({ type: "orderType", value: e })}
              style={{ width: "160px" }}
              className="rounded-md shadow-sm text-sm hover:border-green-200"
            >
              {[
                {
                  label: "Retail",
                  value: "retail",
                  color: "oklch(71.5% 0.143 215.221)",
                },
                {
                  label: "Corporate",
                  value: "corporate_agreement",
                  color: "oklch(76.9% 0.188 70.08)",
                },
              ].map((item) => (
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
          </div> */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="orderStatus"
              className="text-xs text-semibold text-gray-900"
            >
              Filter by Fulfillment Status
            </label>
            <Select
              id="orderStatus"
              size="middle"
              value={filterState.selectType}
              allowClear
              popupClassName="overflow-x-auto"
              placeholder="Select Fulfillment Status"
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
          </div>
          <div className="flex flex-col gap-1">
            <label
              id="searchInput"
              className="text-xs text-semibold text-gray-900"
            >
              Search by Visit Id, Bill Id, Customer Name, Mobile
            </label>
            <Input
              placeholder="Search by Visit Id, Bill Id, Customer Name, Mobile"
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
          {/* <div className="flex gap-2 items-center mt-4">
            <Checkbox
              checked={filterState.myOrders}
              onChange={(e: CheckboxChangeEvent) =>
                filterDispatch({ type: "myOrders", value: e.target.checked })
              }
            />
            <label>My Orders</label>
          </div> */}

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
          onChange={handleChange}
          showLessItems={true}
          showSizeChanger
        />
      </div>
    );
  }
  return (
    <>
      {orderScopes ? (
        <>
          <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-1 items-center text-[#0081a0]">
            <img
              src="/icons/fulfillment-order.svg"
              alt="Empty Icon"
              width={25}
              height={25}
            />
            Fulfillments Dashboard
          </div>
          <div className="h-max shadow-md m-2">
             <div className="flex-1 overflow-auto">
              <DataTable
                title={headerComponent}
                footer={null}
                loading={loading}
                columns={columns}
                dataSource={tableData}
                rowKey={"orderId"}
                scrollY={window.innerHeight - 340}
                styles={{ height: "calc(100vh - 196px)" }}
                className="rounded-md"
                emptyText="No Fulfillments Found"
              />
              <div>{footer()}</div>
             </div>
            <FullfillmentSlider
              show={show}
              setShow={setShow}
              selectedTrackingItem={selectedTrackingItem}
              statusesArray={statusesArray}
            />
          </div>
        </>
      ) : (
        <NotAuthorized />
      )}
    </>
  );
};

export default FulfillmentsDashboard;
