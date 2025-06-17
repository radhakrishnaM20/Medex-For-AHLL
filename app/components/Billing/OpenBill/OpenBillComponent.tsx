import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import _ from "lodash";
import {
  Badge,
  Button,
  Checkbox,
  DatePicker,
  Drawer,
  Input,
  Pagination,
  PaginationProps,
  Select,
  Spin,
  Statistic,
  TableColumnsType,
  Timeline,
  TimeRangePickerProps,
  Tooltip,
} from "antd";
import {
  ArrowCircleRightIcon,
  MapIcon,
  SearchIcon,
  XIcon,
} from "@heroicons/react/outline";
import dayjs from "dayjs";
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

import ordersService from "../../../services/orders.service";
import DataTableComponent from "../../../common/DataTable/DataTable";
import useDebounce from "../../../hooks/useDebounce";
import { MedexOrderStatus } from "../../../models/MedexOrder";
import OrderStatusBadge from "../../../common/OrderStatusBadge/OrderStatusBadge";
import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";
import { PREFERENCE_TYPES } from "../../../constants";
import NotAuthorized from "../../NotAuthorized/notAuthorized";

dayjs.extend(utc);
dayjs.extend(timezone);
const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

type PaginationDataType = {
  pageSize: number;
  total: number;
  currentPage: number;
};

type FilterDataType = {
  dateRanges: any[];
  orderType: string | null;
  status: string | null;
  searchString: string | null;
  myOrders: boolean;
};

const paginationData: PaginationDataType = {
  pageSize: 20,
  total: 0,
  currentPage: 1,
};

const filterData: FilterDataType = {
  dateRanges: [dayjs().tz(localTimeZone).startOf("day"), dayjs().tz(localTimeZone).endOf("day")],
  status: null,
  searchString: null,
  orderType: null,
  myOrders: true,
};

console.log(filterData.dateRanges);

const FilterDataDispatchFunction = (state: any, action: any) => {
  switch (action.type) {
    case "orderType":
    case "status":
    case "searchString":
    case "myOrders":
    case "dateRanges":
      return {
        ...state,
        [action.type]: action.value === undefined ? null : action.value,
      };
    default:
      return { ...state, ...filterData };
  }
};

const OpenBillComponent = () => {
  const { RangePicker } = DatePicker;
  const router: NextRouter = useRouter();
  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [preferences, setPreferences] = useState<any>({});
  const [drawerOpen, setDrawerOpen] = useState<any>({
    activeOrder: "",
    open: false,
    loading: true,
    list: [],
  });
  const [tableData, setTableData] = useState<any[]>([]);
  const [openCalender, setOpenCalender] = useState<boolean>(false);
  const [filterDataState, filterDataDispatch] = useReducer(
    FilterDataDispatchFunction,
    filterData
  );
  const [pagination, setPagination] =
    useState<PaginationDataType>(paginationData);

  function convertEpochToFormattedDate(epoch: any) {
    console.log(epoch);
    return dayjs.unix(epoch).format("DD/MM/YYYY"); // 'A' is for AM/PM
  }

  function handleBtnAction(data: any, btnType: string) {
    switch (btnType) {
      case "billNo":
      case "visitId":
        if (data.orderType === "corporate_agreement") {
          router.push(`/billing/corporatebill?orderId=${data.orderId}`);
        } else {
          router.push(`/billing/retailBill?orderId=${data.orderId}`);
        }
        break;
      case "uhid":
        router.push(`/customer/${data.customerInfo.medexUID}`);
      default:
        break;
    }
  }

  // columns data
  const columns: TableColumnsType<any[]> = [
    {
      key: "key",
      dataIndex: "key",
      title: "S.NO",
      fixed: "left",
      width: 80,
      render(value, record, index) {
        return <div>{index + 1}</div>;
      },
    },
    {
      key: "visitDisplayId",
      dataIndex: "visitDisplayId",
      title: "Visit Id",
      fixed: "left",
      width: 160,
      render(value, record, index) {
        return (
          <Button
            onClick={() => handleBtnAction(record, "visitId")}
            type="link"
          >
            {value && value.length > 0 ? value : "--"}
          </Button>
        );
      },
    },
    {
      key: "orderBillId",
      dataIndex: "orderBillId",
      fixed: "left",
      title: "Bill No",
      width: 160,
      render(value, record, index) {
        return (
          <Button onClick={() => handleBtnAction(record, "billNo")} type="link">
            {value && value.length > 0 ? value : "--"}
          </Button>
        );
      },
    },
    {
      key: "billDate",
      dataIndex: "billDate",
      title: "Bill Date",
      width: 160,
      render(value: any, record: any, index) {
        return (
          <div>{convertEpochToFormattedDate(record.metaInfo.createdAt)}</div>
        );
      },
    },
    {
      key: "uhid",
      dataIndex: "uhid",
      fixed: "left",
      title: "UHID",
      width: 180,
      render(value: any, record: any, index) {
        return (
          <Button type="link" onClick={() => handleBtnAction(record, "uhid")}>
            {record.customerInfo.appUserDisplayId}
          </Button>
        );
      },
    },
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "Customer Name",
      width: 200,
      render(value: any, record: any, index) {
        return <div>{record.customerInfo.fullName}</div>;
      },
    },
    {
      key: "mobileNo",
      dataIndex: "mobileNo",
      title: "Mobile Number",
      width: 160,
      render(value, record: any, index) {
        return (
          <Button type="link" onClick={() => handleBtnAction(record, "phone")}>
            {record.customerInfo.phone}
          </Button>
        );
      },
    },
    {
      key: "totalAfterDiscount",
      dataIndex: "totalAfterDiscount",
      title: "Amount",
      width: 160,
      render(value, record, index) {
        return (
          <Statistic
            prefix={<span>&#8377;</span>}
            value={value}
            precision={2}
            valueStyle={{ fontSize: "14px" }}
          />
        );
      },
    },
    {
      key: "orderType",
      dataIndex: "orderType",
      title: "Order Type",
      width: 160,
      render(value: string, record, index) {
        return <OrderStatusBadge status={value} />
      },
    },
    {
      key: "sponsorInfo",
      dataIndex: "sponsorInfo",
      title: "Sponsor Name",
      width: 160,
      render(value, record: any, index) {
        return (
          <div>
            {value && Object.keys(value).length > 0
              ? record?.employerInfo?.employerName
              : "--"}
          </div>
        );
      },
    },
    {
      key: "status",
      dataIndex: "status",
      title: "Status",
      width: 160,
      fixed: "right",
      render(value: string, record, index) {
        return <OrderStatusBadge status={value} />;
      },
    },
    {
      key: "orderId",
      dataIndex: "orderId",
      title: "Actions",
      width: 100,
      fixed: "right",
      render(value, record, index) {
        return (
          <div>
            {preferences?.preferenceInfo?.billing?.billingDashboard?.config
              ?.isOpenBillEnable && (
              <Tooltip title="Open Bill">
                <Button
                  type="text"
                  icon={<ArrowCircleRightIcon width={24} height={24} />}
                ></Button>
              </Tooltip>
            )}
            {preferences?.preferenceInfo?.billing?.billingDashboard?.config
              ?.isTrackApprovalEnable && (
              <Tooltip title="Track Approvals">
                <Button
                  onClick={() => handleApprovalTrack(value)}
                  type="text"
                  icon={<MapIcon width={24} height={24} />}
                ></Button>
              </Tooltip>
            )}
          </div>
        );
      },
    },
  ];

  async function handleApprovalTrack(value: string) {
    setDrawerOpen((prevState: any) => ({
      ...prevState,
      open: true,
    }));
    let result: any = await ordersService.getApprovalLog(value);
    let list = result.data.approvalList;
    let childs: any = [];
    if (list) {
      childs.push({
        color: "green",
        children: `Approval requested on ${convertEpochToFormattedDate(
          list.metaInfo.createdAt
        )}`,
      });
      list.changeLog.forEach((item: any) => {
        if (item.status === "Pending") {
          childs.push({
            children: `Approval pending from ${item.name} - ${item.role}`,
          });
        } else if (item.status === "Approved") {
          childs.push({
            color: "green",
            children: `Approved by ${item.name} - ${
              item.role
            } on ${convertEpochToFormattedDate(item.updatedAt)}`,
          });
        } else {
          childs.push({
            color: "red",
            children: `Rejected due to ${
              item.remarks ? item.remarks : "--"
            } by ${item.name} (${item.role}) on ${convertEpochToFormattedDate(
              item.updatedAt ? item.updatedAt : list.metaInfo.updatedAt
            )}`,
          });
        }
      });
    } else {
      childs.push({ children: "No Approvals Found." });
    }
    setDrawerOpen((prevState: any) => ({
      ...prevState,
      activeOrder: result?.data?.approvalList || {},
      list: childs,
    }));
    setTimeout(
      () =>
        setDrawerOpen((prevState: any) => ({ ...prevState, loading: false })),
      500
    );
  }

  function tableHeader() {
    const rangePresets: TimeRangePickerProps["presets"] = [
      {
        label: "Today",
        value: [dayjs().startOf("day"), dayjs().endOf("day")],
      },
      {
        label: "Last Week",
        value: [dayjs().add(-7, "d").startOf("day"), dayjs()],
      },
      {
        label: "This Month",
        value: [dayjs().startOf("month"), dayjs()],
      },
    ];

    const statusOptions: any = [
      { key: "1", label: "Open", value: MedexOrderStatus.OPEN, color: "blue" },
      {
        key: "2",
        label: "Pending",
        value: MedexOrderStatus.PENDING,
        color: "#f59e0b",
      },
      {
        key: "3",
        label: "Cancellation In Progress",
        value: MedexOrderStatus.CANCELLATION_IN_PROGRESS,
        color: "orange",
      },
      {
        key: "4",
        label: "EMI Approval",
        value: MedexOrderStatus.EMI_APPROVAL,
        color: "cyan",
      },
      {
        key: "5",
        label: "Cancelled with Value Transfer",
        value: MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER,
        color: "purple",
      },
      {
        key: "6",
        label: "Discount In Progress",
        value: MedexOrderStatus.DISCOUNT_PENDING,
        color: "yellow",
      },
      {
        key: "7",
        label: "Value Transfer In Progress",
        value: MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING,
        color: "#6366f1",
      },
      {
        key: "8",
        label: "Cancelled",
        value: MedexOrderStatus.CANCELLED,
        color: "red",
      },
      {
        key: "9",
        label: "Closed",
        value: MedexOrderStatus.CLOSED,
        color: "green",
      },
    ];

    return (
      <div className="flex items-center gap-4 bg-[#FAFAFA] px-2 py-4">
        <RangePicker
          className="xl:w-64 flex"
          presets={rangePresets}
          value={filterDataState.dateRanges}
          placeholder={["Select Start Date", "Select End Date"]}
          open={openCalender}
          onChange={(e: any) =>
            filterDataDispatch({ type: "dateRanges", value: e })
          }
          disabledDate={(current: any) => {
            return current && current.isAfter(dayjs(), "day");
          }}
          allowClear
          onOpenChange={(value: boolean) => value && setOpenCalender(true)}
          renderExtraFooter={() => {
            return (
              <>
                <Button
                  type="primary"
                  size={"small"}
                  className="float-right my-2"
                  onClick={(e: any) => setOpenCalender(false)}
                >
                  Ok
                </Button>
                <Button
                  type="default"
                  size={"small"}
                  className="float-right my-2 mr-2"
                  onClick={(e: any) => {
                    setOpenCalender(false);
                    filterDataDispatch({
                      type: "dateRanges",
                      value: [dayjs().startOf("day"), dayjs().endOf("day")],
                    });
                  }}
                >
                  Cancel
                </Button>
              </>
            );
          }}
        />
        <Select
          placeholder="Select Order Type"
          value={filterDataState.orderType}
          onChange={(e: any) =>
            filterDataDispatch({ type: "orderType", value: e })
          }
          allowClear
          className="w-40"
        >
          <Select.Option value="retail">
            <Badge text="Retail" color="#0A91B1" />
          </Select.Option>
          <Select.Option value="corporate_agreement">
            <Badge text="Corporate" color="#FBBF24" />
          </Select.Option>
        </Select>
        <Select
          value={filterDataState.status}
          placeholder="Select Order Status"
          allowClear
          className="w-56"
          labelRender={(value: any) => {
            let option: any = statusOptions.find(
              (item: any) => item.label === value.label
            );
            if (option) {
              return (
                <Badge
                  color={option.color}
                  status="success"
                  text={option.label}
                />
              );
            }
          }}
          options={statusOptions}
          onChange={(e: any) =>
            filterDataDispatch({ type: "status", value: e })
          }
          optionRender={(option: any) => (
            <Badge
              color={option.data.color}
              status="success"
              text={option.label}
            />
          )}
        />
        <Input
          id="search-input"
          value={filterDataState.searchString}
          onChange={(e: any) =>
            filterDataDispatch({ type: "searchString", value: e.target.value })
          }
          className="h-8 rounded-md border-gray-200 w-60"
          placeholder="Search by Name, Phone No, Visit Id, Bill No"
        />
        <Checkbox
          checked={filterDataState.myOrders}
          onChange={(e: any) =>
            filterDataDispatch({ type: "myOrders", value: e.target.checked })
          }
        >
          My Orders
        </Checkbox>
        <Tooltip title="Search">
          <Button
            onClick={() => handleSearch()}
            icon={<SearchIcon width={20} height={20} />}
          ></Button>
        </Tooltip>
        {!_.isEqual(filterData, filterDataState) && (
          <Tooltip title="Reset Filters">
            <Button
              onClick={() => handleClear()}
              icon={<XIcon width={20} height={20} />}
            ></Button>
          </Tooltip>
        )}
      </div>
    );
  }

  function paginationContent() {
    const onShowSizeChange: PaginationProps["onShowSizeChange"] = (
      current,
      pageSize
    ) => {
      setPagination((prevState: any) => ({
        ...prevState,
        pageSize: pageSize,
        currentPage: current,
      }));
      let { dateRanges, orderType, status, searchString, myOrders } =
        filterDataState;
      let startDate = dateRanges[0].unix();
      let endDate = dateRanges[1].unix();
      DebouncedOrdersList({
        startDate,
        endDate,
        myOrders,
        orderType,
        skip: current,
        limit: pageSize,
        status,
        search: searchString,
      });
    };

    return (
      <Pagination
        align="center"
        total={pagination.total}
        className="bg-[#FAFAFA] p-2"
        showTotal={(total) => `Total ${total} items`}
        defaultPageSize={20}
        defaultCurrent={1}
        showSizeChanger
        current={pagination.currentPage}
        onChange={onShowSizeChange}
        pageSizeOptions={[10, 20, 50, 100]}
        onShowSizeChange={onShowSizeChange}
        pageSize={pagination.pageSize}
      />
    );
  }

  useEffect(() => {
    let { dateRanges, orderType, status, searchString, myOrders } =
      filterDataState;
    let startDate = dateRanges[0].unix();
    let endDate = dateRanges[1].unix();
    console.log(startDate, endDate);
    console.log(dayjs().startOf("day").unix())
    DebouncedOrdersList({
      startDate,
      endDate,
      myOrders,
      orderType,
      status,
      search: searchString,
    });
  }, []);

  useEffect(() => {
    if (Object.keys(getScopes).length > 0) {
      let preferneces: any = getScopes?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setPreferences(preferneces);
    }
  }, [getScopes]);

  const DebouncedOrdersList = useDebounce(ApplyFilter, 500);

  async function ApplyFilter(data: any) {
    setLoading(true);
    let result: any = await ordersService.getOrderList({ ...data });
    setTableData(result.orders.result);
    setPagination((prevState: any) => ({
      ...prevState,
      total: result.orders.count,
    }));
    setTimeout(() => setLoading(false), 500);
  }

  function handleSearch() {
    let { pageSize } = pagination;
    let { dateRanges, orderType, status, searchString, myOrders } =
      filterDataState;
    let startDate = dateRanges[0].unix();
    let endDate = dateRanges[1].unix();
    DebouncedOrdersList({
      startDate,
      endDate,
      myOrders,
      orderType,
      skip: 1,
      limit: pageSize,
      status,
      search: searchString,
    });
  }

  function handleClear() {
    filterDataDispatch({ type: "", value: "" });
    let { pageSize } = pagination;
    let { dateRanges, orderType, status, searchString, myOrders } = filterData;
    let startDate = dateRanges[0].unix();
    let endDate = dateRanges[1].unix();
    DebouncedOrdersList({
      startDate,
      endDate,
      myOrders,
      orderType,
      skip: 1,
      limit: pageSize,
      status,
      search: searchString,
    });
  }

  return (
    <>
      {Object.keys(preferences).length === 0 ? (
        <Spin
          style={{
            height: "calc(100vh - 64px)",
            display: "flex",
            width: "100%",
            justifyContent: "center",
            alignItems: "center",
          }}
          tip={"Loading..."}
          size="large"
        >
          .
        </Spin>
      ) : (
        <>
          {preferences?.preferenceInfo?.billing?.billingDashboard
            ?.isBillingDashboardEnable ? (
            <div className="shadow-md m-4 rounded-md p-2 bg-white">
              <DataTableComponent
                className={"tableClass"}
                loading={loading}
                scrollY={540}
                rowKey={"orderId"}
                emptyText="No Orders Found"
                columns={columns}
                title={tableHeader}
                footer={paginationContent}
                tableData={tableData}
              />
              {drawerOpen.open && (
                <Drawer
                  closable
                  destroyOnClose
                  title={"Approvals Tracker"}
                  placement="right"
                  open={drawerOpen.open}
                  loading={drawerOpen.loading}
                  onClose={() =>
                    setDrawerOpen((prevState: any) => ({
                      ...prevState,
                      activeOrder: "",
                      open: false,
                      loading: true,
                      list: [],
                    }))
                  }
                >
                  <Timeline
                    pending={
                      drawerOpen?.activeOrder?.currentApproverInfo?.status ===
                        "Pending" &&
                      drawerOpen?.activeOrder?.status === "Pending" &&
                      drawerOpen.list[drawerOpen.list.length - 1].children
                    }
                    items={[
                      ...(drawerOpen?.activeOrder?.currentApproverInfo
                        ?.status === "Pending" &&
                      drawerOpen?.activeOrder?.status === "Pending"
                        ? drawerOpen?.list.slice(0, -1) // Exclude last item if status is "Pending"
                        : drawerOpen?.list), // Use the full list otherwise
                    ]}
                  />
                </Drawer>
              )}
            </div>
          ) : (
            <NotAuthorized />
          )}
        </>
      )}
    </>
  );
};

export default OpenBillComponent;
