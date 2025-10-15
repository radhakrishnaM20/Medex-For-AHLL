import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import moment from "moment";
import {
  Button,
  Checkbox,
  DatePicker,
  Input,
  Pagination,
  PaginationProps,
  Select,
  Statistic,
  TableProps,
  Tooltip,
} from "antd";
import { SearchIcon, XIcon } from "@heroicons/react/solid";

import Envelope from "../../public/images/envelope.svg";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import DataTable from "../../common/DataTable/DataTableComponent";
import {
  disableFutureDates,
  formatDateIST,
  getDirtyValues,
} from "../../utilities/commons";
import useDebounce from "../../hooks/useDebounce";
import ordersService from "../../services/orders.service";

import StatusBadge from "../../common/Status/StatusBadge";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import TrackApprovalsSlider from "./TrackApprovalsSlider";
import NotAuthorized from "../NotAuthorized/notAuthorized";
import { CheckboxChangeEvent } from "antd/lib/checkbox";

import "antd/dist/antd.css";

const filters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  inputSearch: "",
  orderType: null,
  selectType: null,
  myOrders: true,
};
const selectOptions = [
  {
    label: "Open",
    value: MedexOrderStatus.OPEN,
    color: "oklch(72.3% 0.219 149.579)",
  },
  {
    label: "Pending",
    value: MedexOrderStatus.PENDING,
    color: "oklch(79.5% 0.184 86.047)",
  },
  {
    label: "Cancellation In Progress",
    value: MedexOrderStatus.CANCELLATION_IN_PROGRESS,
    color: "oklch(70.5% 0.213 47.604)",
  },
  {
    label: "EMI Approval",
    value: MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS,
    color: "oklch(60.6% 0.25 292.717)",
  },
  {
    label: "Cancelled With ValueTransfer",
    value: MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER,
    color: "oklch(63.7% 0.237 25.331)",
  },
  {
    label: "Discount In Progress",
    value: MedexOrderStatus.DISCOUNT_PENDING,
    color: "oklch(79.5% 0.184 86.047)",
  },
  {
    label: "Value Transfer In Progress",
    value: MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING,
    color: "oklch(79.5% 0.184 86.047)",
  },
  {
    label: "Cancelled",
    value: MedexOrderStatus.CANCELLED,
    color: "oklch(63.7% 0.237 25.331)",
  },
  {
    label: "Closed",
    value: MedexOrderStatus.CLOSED,
    color: "oklch(62.3% 0.214 259.815)",
  },
  {
    label: "Self-Credit",
    value: MedexOrderStatus.SELFCREDIT,
    color: "oklch(62.7% 0.265 303.9)",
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
    case "orderType":
      return { ...state, orderType: action.value };
    case "myOrders":
      return { ...state, myOrders: action.value };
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
const BillDataTable = () => {
  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const router: NextRouter = useRouter();
  const [showApprovalsSlider, setShowApprovalsSlider] = useState(false);
  const [approvalListOrders, setApprovalListOrders] = useState<any>([]);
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
      debouncedFetchProducts({ dates: filters.dateRange, myOrders: true });
    })();

    if (getScopes) {
      let orderScopes = getScopes.filter(
        (item: any) =>
          item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
      );
      setOrderScopes(
        orderScopes[0]?.preferenceInfo?.billing?.billingDashboard
          ?.isBillingDashboardEnable
      );
      let ordersEnabled = orderScopes[0]?.preferenceInfo?.billing;
      if (ordersEnabled) {
        setShowButtons((prevState: any) => ({
          ...prevState,
          view: ordersEnabled?.billingDashboard?.config?.isOpenBillEnable,
        }));
      }
    }
  }, [getScopes]);

  const columns: TableProps<any>["columns"] = [
    {
      title: "S.No",
      dataIndex: "key",
      key: "key",
      width: 80,
      render: (value: any, record: any, index: number) => (
        <div className="w-max">
          {paginationState.pageSize * (paginationState.currentPage - 1) +
            index +
            1}
        </div>
      ),
      fixed: "left",
    },
    {
      title: "Visit Id",
      dataIndex: "visitDisplayId",
      key: "visitDisplayId",
      render: (value: any, record: any, index: number) => {
        function routeToOrder() {
          if (record.orderType === MedexOrderType.RETAIL) {
            window.location.href = `/billing/retailBill?orderId=${record?.orderId}`;
          } else {
            window.location.href = `/billing/corporatebill?orderId=${record?.orderId}`;
          }
        }
        if (value) {
          return (
            <div
              onClick={() => routeToOrder()}
              className="w-32 underline text-blue-500 cursor-pointer"
            >
              {value}
            </div>
          );
        }
        return <div className="w-32">--</div>;
      },
      fixed: "left",
    },
    {
      title: "Bill No",
      dataIndex: "orderBillId",
      key: "orderBillId",
      render: (value: any, record: any, index: number) => {
        function routeToOrder() {
          if (record.orderType === MedexOrderType.RETAIL) {
            window.location.href = `/billing/retailBill?orderId=${record?.orderId}`;
          } else {
            window.location.href = `/billing/corporatebill?orderId=${record?.orderId}`;
          }
        }
        if (value) {
          return (
            <div
              onClick={() => routeToOrder()}
              className="w-36 underline text-blue-500 cursor-pointer"
            >
              {value}
            </div>
          );
        }
        return <div className="w-32">--</div>;
      },
      fixed: "left",
    },
    {
      title: "Bill Date",
      dataIndex: "billDate",
      key: "billDate",
      render: (value: any, record: any, index: number) => (
        <div className="w-44">{formatDateIST(value)}</div>
      ),
    },
    {
      title: "UHID",
      dataIndex: "prismUHID",
      key: "prismUHID",
      width: 180,
      render: (value: any, record: any, index: number) => {
        return (
          <div
            onClick={() => router.push(`/customer/${record?.medexUID}`)}
            className="w-max underline text-blue-500 cursor-pointer"
          >
            {value}
          </div>
        );
      },
    },
    {
      title: "Customer Name",
      dataIndex: "customerName",
      key: "customerName",
      render: (value: any, record: any, index: number) => {
        return (
          <div
            onClick={() => router.push(`/customer/${record?.medexUID}`)}
            className="w-36 underline text-blue-500 cursor-pointer"
          >
            {value}
          </div>
        );
      },
    },
    {
      title: "Mobile Number",
      dataIndex: "mobileNumber",
      key: "mobileNumber",
      render: (value: any, record: any, index: number) => {
        return (
          <div
            onClick={() => router.push(`/customer/${record?.medexUID}`)}
            className="w-36 underline text-blue-500 cursor-pointer"
          >
            {value}
          </div>
        );
      },
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      render: (value: any, record: any, index: number) => (
        <div className="w-24">
          <Statistic
            prefix={"₹"}
            valueStyle={{ fontSize: "14px" }}
            value={value || 0}
            precision={2}
          />
        </div>
      ),
    },
    {
      title: "Order Type",
      dataIndex: "orderType",
      key: "orderType",
      width: 150,
      render: (value: any, record: any, index: number) => (
        <div className="max-w-20">
          <StatusBadge status={value} />
        </div>
      ),
    },
    {
      title: "Sponsor Name",
      dataIndex: "sponsorName",
      key: "sponsorName",
      render: (value: any, record: any, index: number) => (
        <div className="w-32">{value || "--"}</div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (value: any, record: any, index: number) => (
        <div className="min-w-32">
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
          if (record.orderType === MedexOrderType.RETAIL) {
            window.location.href = `/billing/retailBill?orderId=${record?.orderId}`;
          } else {
            window.location.href = `/billing/corporatebill?orderId=${record?.orderId}`;
          }
        }

        const showTrackApprovalsSlider = async () => {
          await ordersService.getApprovalLog(value).then((res) => {
            setApprovalListOrders(res?.data?.approvalList); //changeLog
          });
          setShowApprovalsSlider(true);
        };

        return (
          <div className="flex w-16">
            {showButtons.view && (
              <Tooltip placement="bottom" title="View Order Info">
                <Button
                  className="flex justify-center items-center"
                  onClick={() => routeToOrder()}
                  type="text"
                  icon={<Envelope width={20} height={20} />}
                ></Button>
              </Tooltip>
            )}
            <Tooltip placement="bottom" title="Track Approval">
              <Button
                className="flex justify-center items-center"
                type="text"
                onClick={() => showTrackApprovalsSlider()}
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
          </div>
        );
      },
      fixed: "right",
    },
  ];

  async function fetchProducts(payload: any): Promise<void> {
    const result: any = await ordersService.getOrdersFromDashboard(payload);
    paginationDispatch({ type: "totalItems", value: result?.count || 0 });
    setLoading(false);
    setTableData([...result?.list || []]);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  function searchFilter(): void {
    const { dateRange, inputSearch, selectType, orderType, myOrders } =
      filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
        dates: dateRange,
        search: inputSearch,
        billType: selectType,
        orderType: orderType,
        myOrders: myOrders,
      };
    } else {
      payload = {
        dates: filters.dateRange,
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
        myOrders: myOrders,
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
          <div className="flex flex-col gap-1">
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
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="orderStatus"
              className="text-xs text-semibold text-gray-900"
            >
              Filter by Order Status
            </label>
            <Select
              id="orderStatus"
              size="middle"
              value={filterState.selectType}
              allowClear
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
          </div>
          <div className="flex flex-col gap-1">
            <label
              id="searchInput"
              className="text-xs text-semibold text-gray-900"
            >
              Search by Order Visit Id, Bill Id, Customer Name, Mobile
            </label>
            <Input
              placeholder="Search by Order Visit Id, Bill Id, Customer Name, Mobile"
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
          <div className="flex gap-2 items-center mt-4">
            <Checkbox
              checked={filterState.myOrders}
              onChange={(e: CheckboxChangeEvent) =>
                filterDispatch({ type: "myOrders", value: e.target.checked })
              }
            />
            <label>My Orders</label>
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
    <div className="h-full shadow-md">
      {orderScopes ? (
        <div className="flex-1 overflow-auto">
          <DataTable
            title={headerComponent}
            footer={null}
            loading={loading}
            columns={columns}
            dataSource={tableData}
            rowKey={"orderId"}
            scrollY={window.innerHeight - 340}
            styles={{ height: "calc(100vh - 188px)" }}
            className="rounded-md"
            emptyText="No Orders Found"
          />
          {footer()}
        </div>
      ) : (
        <NotAuthorized />
      )}
      <TrackApprovalsSlider
        show={showApprovalsSlider}
        setShow={setShowApprovalsSlider}
        // approvalsList={approvalsList}
        // setApprovalsList={setApprovalsList}
        approvalListOrders={approvalListOrders}
      />
    </div>
  );
};

export default BillDataTable;
