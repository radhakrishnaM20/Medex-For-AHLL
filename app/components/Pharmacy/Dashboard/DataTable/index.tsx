import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Badge,
  Button,
  DatePicker,
  Drawer,
  Input,
  Pagination,
  PaginationProps,
  Select,
  Statistic,
  TableProps,
  Timeline,
  Tooltip,
} from "antd";
import {
  ClockIcon,
  PrinterIcon,
  SearchIcon,
  XIcon,
} from "@heroicons/react/outline";
import moment from "moment";

import Envelope from "../../../../public/images/envelope.svg";

import {
  disableFutureDates,
  formatUnixToDDMMYYYYWithTime,
  getDirtyValues,
} from "../../../../utilities/commons";
import useDebounce from "../../../../hooks/useDebounce";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import DataTable from "../../../../common/DataTable/DataTableComponent";
import { MedexOrderStatus } from "../../../../models/MedexOrder";
import ordersService from "../../../../services/orders.service";
import { useAppSelector } from "../../../../redux/hooks";
import { PREFERENCE_TYPES } from "../../../../constants";
import { RootState } from "../../../../redux/store";
import { SampleDataType } from "../../../../types";

import "antd/dist/antd.css";

const filters: any = {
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

const DataTableComponent = () => {
  const router: NextRouter = useRouter();
  const { RangePicker } = DatePicker;
  const { Option } = Select;
  const pharmacyOrdersService = new PharmacyOrdersService();
  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  const { decodedTokenInfo } = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [drawer, setDrawer] = useState<any>({ open: false, record: [] });
  const [tableData, setTableData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );
  const [showButtons, setShowButtons] = useState<any>({
    view: false,
    print: false,
  });

  const showTotal: PaginationProps["showTotal"] = (total: number) =>
    `Total ${total} items`;

  function checkToShowPrint(value: string, record: any): boolean {
    switch (value) {
      case "discount":
      case "new":
      case "credit_bill":
        return false;
      case "partial_paid":
      case "success":
      case "closed":
        return false;
      case "cancelled": {
        let check: boolean = record.changelog.some(
          (item: any) =>
            item.remarks === "daily Scheduler" ||
            item.status === "Cancelled_From_Draft"
        );
        return !check && record.amountPaid > 0;
      }
      default:
        return false;
    }
  }

  const columns: TableProps<SampleDataType>["columns"] = [
    {
      title: "S.NO",
      dataIndex: "key",
      key: "key",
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
      title: "Invoice Id",
      dataIndex: "billId",
      key: "billId",
      render: (value: any, record: any) => {
        function handleRouteChange() {
          if (record.payment === "new") {
            router.push(`orders/create?orderId=${record.orderId}`);
          } else {
            router.push(`orders/view/${record.orderId}`);
          }
        }
        return (
        <Button type="text" className={`w-32 overflow-hidden text-left text-ellipsis whitespace-nowrap p-0 ${value ? "text-blue-500 cursor-pointer" : ""}`} onClick={() => handleRouteChange()}>
          {value || "--"}
        </Button>
      )},
      fixed: "left",
    },
    {
      title: "Mobile Number",
      dataIndex: "mobileNumber",
      key: "mobileNumber",
      width: 140,
      render: (text: string, record: any) => {
        if (record.prismUHID && record?.prismUHID.length > 0) {
          return (
            <Tooltip title={text}>
              <Button
                type="text"
                className="w-32 overflow-hidden text-left text-ellipsis whitespace-nowrap text-blue-500 cursor-pointer p-0"
                onClick={() =>
                  router.push(
                    `/pharmacy/customers?prismUHID=${record.prismUHID}`
                  )
                }
              >
                {text}
              </Button>
            </Tooltip>
          );
        }
        return (
          <div
            className="w-32 overflow-hidden text-ellipsis whitespace-nowrap text-blue-500 cursor-pointer"
            onClick={() =>
              router.push(`/pharmacy/customers?appUserId=${record.appUserId}`)
            }
          >
            {text}
          </div>
        );
      },
    },
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      render: (text) => (
        <div className="min-w-28">{formatUnixToDDMMYYYYWithTime(text)}</div>
      ),
    },
    {
      title: "Customer UHID",
      dataIndex: "prismUHID",
      key: "prismUHID",
      render: (text: string, record: any) => {
        if (text && text.length > 0) {
          return (
            <Tooltip title={text}>
              <Button
                type="text"
                className="w-32 overflow-hidden text-left text-ellipsis whitespace-nowrap text-blue-500 cursor-pointer p-0"
                onClick={() => router.push(`/pharmacy/customers?prismUHID=${text}`)}>
                {text}
              </Button>
            </Tooltip>
          );
        }
        return <div className="w-32 overflow-hidden text-ellipsis whitespace-nowrap text-gray-500">--</div>;
      }
    },
    {
      title: "Customer Name",
      dataIndex: "customer",
      key: "customer",
      align: "left",
      render: (text: string, record: any) => {
        if (record.prismUHID && record?.prismUHID.length > 0) {
          return (
            <Tooltip title={text}>
              <Button
                type="text"
                className="min-w-32 overflow-hidden text-ellipsis whitespace-nowrap text-blue-500 cursor-pointer p-0"
                onClick={() => router.push(`/pharmacy/customers?prismUHID=${record.prismUHID}`)}>
                {text}
              </Button>
            </Tooltip>
          );
        }
        return (
          <div
            className="w-32 overflow-hidden text-ellipsis whitespace-nowrap text-blue-500 cursor-pointer p-0"
            onClick={() =>
              router.push(`/pharmacy/customers?appUserId=${record.appUserId}`)
            }
          >
            {text}
          </div>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "payment",
      className: "w-40",
      key: "payment",
      render(value) {
        switch (value) {
          case "Discount_Pending":
          case "partial_paid":
            return (
              <Badge
                color="yellow"
                text={
                  value === "partial_paid"
                    ? "Partial Paid"
                    : "Discount Approval Pending"
                }
                className={`border-2 border-yellow-500 px-2 bg-yellow-50 text-yellow-500 rounded-md ${
                  value === "partial_paid" ? "w-max" : "min-w-36 w-max"
                }`}
              />
            );
          case "credit_bill":
            return (
              <Badge
                color="#a855f7"
                text={"Self Credit"}
                className="border-2 border-purple-500 px-2 bg-purple-50 text-purple-500 rounded-md"
              />
            );
          case "Cancellation_In_Progress":
            return (
              <Badge
                status="warning"
                text="Return In Progress"
                className="border-2 w-max border-orange-500 px-2 bg-orange-50 text-orange-500 rounded-md"
              />
            );
          case "closed":
          case "cancelled":
            return (
              <Badge
                status="error"
                text="Returned"
                className="border-2 w-max border-red-500 px-2 bg-red-50 text-red-500 rounded-md"
              />
            );
          case "success":
            return (
              <Badge
                status="success"
                text="Completed"
                className="border-2 w-max border-green-500 px-2 bg-green-50 text-green-500 rounded-md"
              />
            );
          case "new":
            return (
              <Badge
                status="processing"
                text="Draft"
                className="border-2 w-max border-blue-500 px-2 bg-blue-50 text-blue-500 rounded-md"
              />
            );
          default:
            break;
        }
      },
    },
    {
      title: "Amount Paid",
      dataIndex: "total",
      key: "total",
      render(value: any) {
        return (
          <div className="flex items-center w-24">
            <Statistic
              prefix={"₹"}
              valueStyle={{ fontSize: "14px" }}
              value={value}
              precision={2}
            />
          </div>
        );
      },
    },
    {
      title: "Items",
      dataIndex: "items",
      key: "items",
      render(value: any) {
        return <div className="min-w-12">{value}</div>;
      },
    },
    {
      title: "Actions",
      key: "payment",
      dataIndex: "payment",
      fixed: "right",
      render(value: any, record: any, index: number) {
        function handleRouteChange() {
          if (record.payment === "new") {
            router.push(`orders/create?orderId=${record.orderId}`);
          } else {
            router.push(`orders/view/${record.orderId}`);
          }
        }

        function goToPrintPage() {
          let baseUrl = window.location.href.split("/pharmacy")[0];
          let url = `${baseUrl}/print/pharmacyinvoicePdf?orderId=${
            record.orderId
          }&authToken=${localStorage.getItem("exchangeToken")}&facilityId=${
            decodedTokenInfo.facility.facilityId
          }`;
          window.open(url, "_blank");
        }

        async function handleApprovalTracker() {
          let result: any = await ordersService.getApprovalLog(record.orderId);
          let approvals = result?.data?.approvalList;
          let timeline: any[] = [];
          if (approvals) {
            timeline = [
              {
                color: "blue",
                dot: null,
                label: formatUnixToDDMMYYYYWithTime(
                  approvals.metaInfo.createdAt
                ),
                value: "Approval Requested",
              },
            ];
            approvals.changeLog.map((item: any) => {
              let obj = {};
              if (item.status === "Approved") {
                obj = {
                  color: "green",
                  dot: null,
                  label: formatUnixToDDMMYYYYWithTime(item.updatedAt),
                  value: `${item.name} (${item.role}) - Approved.`,
                };
              } else if (item.status === "Rejected") {
                obj = {
                  color: "red",
                  dot: null,
                  label: formatUnixToDDMMYYYYWithTime(item.updatedAt),
                  value: `${item.name} (${item.role}) - Rejected with Remarks as ${item.remarks}.`,
                };
              } else {
                obj = {
                  color: "blue",
                  dot: <ClockIcon width={16} height={16} />,
                  label: formatUnixToDDMMYYYYWithTime(
                    item.updatedAt || moment().unix()
                  ),
                  value: `Pending Action - ${item.name} (${item.role}).`,
                };
              }
              timeline.push(obj);
            });
          }
          setDrawer({ open: true, record: timeline });
        }

        return (
          <div className="w-20 flex justify-start gap-2 items-center">
            {showButtons.view && (
              <Tooltip placement="bottom" title="View Order Info">
                <Button
                  className="flex justify-center items-center"
                  onClick={() => handleRouteChange()}
                  type="text"
                  icon={<Envelope width={20} height={20} />}
                ></Button>
              </Tooltip>
            )}
            {showButtons.print && (
              <>
                {checkToShowPrint(value, record) && (
                  <Tooltip placement="bottom" title="Print Order">
                    <Button
                      className="flex justify-center items-center"
                      type="text"
                      onClick={() => goToPrintPage()}
                      icon={<PrinterIcon width={20} height={20} />}
                    ></Button>
                  </Tooltip>
                )}
              </>
            )}
            <Tooltip placement="bottom" title="Track Approval">
              <Button
                className="flex justify-center items-center"
                type="text"
                onClick={() => handleApprovalTracker()}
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
    },
  ];

  // side-effects
  useEffect(() => {
    (async () => {
      setLoading(true);
      debouncedFetchProducts({ dates: filters.dateRange });
    })();

    if (getScopes) {
      let pharmacyScopes = getScopes.filter(
        (item: any) =>
          item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
      );
      let ordersEnabled = pharmacyScopes[0].preferenceInfo.pharmacy;
      if (ordersEnabled) {
        setShowButtons((prevState: any) => ({
          ...prevState,
          view: ordersEnabled.createOrder.config
            .isPharmacyViewTransactionEnable,
          print: ordersEnabled.createOrder.config.isPharmacyPrintInvoiceEnable,
        }));
      }
    }
  }, [getScopes]);

  function convertResponseToTableObj(data: any[]): any {
    let tableData: any[] = data?.map((item: any) => {
      let obj = {
        customer: item.customerInfo?.appUserInfo?.fullName || "--",
        prismUHID: item.customerInfo.appUserDisplayId || "",
        appUserId: item.customerInfo.appUserId || "",
        mobileNumber:
          item.customerInfo?.appUserInfo?.mobileNumber ||
          item.customerInfo.phoneNumber,
        date: item.metaInfo.createdAt,
        items: item.lineItems.length,
        orderId: item.orderId,
        billId: item?.orderBillId,
        orderDisplayId: item.orderDisplayId,
        payment: item.status,
        changelog: item.changelog,
        total: item.amountPaid,
        recordType:
          item.customerInfo.appUserDisplayId !== undefined
            ? "onehub"
            : "pharmacy",
      };
      return obj;
    });
    return tableData;
  }

  const handleChange = (page: any, pageSize: any): void => {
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
      payload = { dates: filters.dateRange, skip: page - 1, limit: pageSize };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  };

  async function fetchProducts(payload: any): Promise<void> {
    const result = await pharmacyOrdersService.getOrders(payload);
    let response = convertResponseToTableObj(result.list);
    paginationDispatch({ type: "totalItems", value: result.count });
    setLoading(false);
    setTableData(response);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  function searchFilter(): void {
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
    debouncedFetchProducts({ dates: filters.dateRange });
  }

  const title = () => (
    <div className="flex md:flex-row sm:flex-col gap-2 flex-col md:justify-between md:items-center w-full">
      <div className="flex md:flex-row sm:flex-col flex-col items-center gap-2">
        <RangePicker
          className="rounded-md border-gray-200 w-60"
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
          placeholder="Order Type"
          onChange={(e: any) =>
            filterDispatch({
              type: "orderType",
              value: e === undefined ? null : e,
            })
          }
          onSelect={(e) => filterDispatch({ type: "orderType", value: e })}
          style={{ width: "180px" }}
          className="rounded-md shadow-sm text-sm"
          options={[
            { label: "Retail", value: "pharmacy" },
            { label: "Corporate", value: "pharmacy-sponsor" },
          ]}
        ></Select>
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
          placeholder="Search by Invoice ID, Customer UHID, Mobile, Name"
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

  function onDrawerClose() {
    setDrawer({ open: false, record: [] });
  }

  return (
    <div className="bg-white shadow-md rounded-md h-full m-2">
      <div className="flex-1 overflow-auto">
        <DataTable
          columns={columns}
          loading={loading}
          rowKey={"orderId"}
          title={title}
          footer={null}
          dataSource={tableData}
          scrollY={window.innerHeight - 340}
          styles={{ height: "calc(100vh - 206px)" }}
          className="rounded-md"
          emptyText="No Orders Found"
        />
        <div>{footer()}</div>
      </div>
      <Drawer
        title="Approvals Tracker"
        width={500}
        closable={true}
        onClose={(e) => onDrawerClose()}
        open={drawer.open}
      >
        {drawer.record.length > 0 ? (
          <Timeline className="w-full" mode="left">
            {drawer.record.map((item: any) => (
              <Timeline.Item
                className="w-full"
                dot={item.dot}
                color={item.color}
                label={item.label}
              >
                {item.value}
              </Timeline.Item>
            ))}
          </Timeline>
        ) : (
          <div className="flex flex-col items-center justify-center my-4">
            <img
              src="/icons/undraw_no-data.svg"
              alt="Empty Icon"
              width={100}
              height={100}
            />
            <span className="font-semibold mt-2 text-gray-900">
              No Approvals Found.
            </span>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default DataTableComponent;
