import { useEffect, useReducer, useState } from "react";
import {
  Badge,
  Button,
  DatePicker,
  Drawer,
  Input,
  Pagination,
  PaginationProps,
  Select,
  TableColumnsType,
  Timeline,
  TimeRangePickerProps,
  Tooltip,
} from "antd";
import _ from "lodash";
import dayjs from "dayjs";
import {
  ArrowCircleRightIcon,
  MapIcon,
  SearchIcon,
  XIcon,
} from "@heroicons/react/outline";

import DataTableComponent from "../../../common/DataTable/DataTable";
import useDebounce from "../../../hooks/useDebounce";
import { MedexFulfillmentStatus } from "../../../models/MedexOrder";
import OrderStatusBadge from "../../../common/OrderStatusBadge/OrderStatusBadge";
import DebounceSelect from "../../../common/DebounceSearch/DebounceSearch";
import department from "../../../services/department.service";
import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";
import fulfillmentService from "../../../services/fulfillment.service";
import { NextRouter, useRouter } from "next/router";

type PaginationDataType = {
  pageSize: number;
  total: number;
  currentPage: number;
};

type FilterDataType = {
  dates: any[];
  status: string | null;
  departmentSearch: string | null;
  searchString: string | null;
  myOrders: boolean;
};

const paginationData: PaginationDataType = {
  pageSize: 20,
  total: 0,
  currentPage: 1,
};

const filterData: FilterDataType = {
  dates: [dayjs().startOf("day"), dayjs().endOf("day")],
  status: null,
  searchString: null,
  departmentSearch: null,
  myOrders: true,
};

const FilterDataDispatchFunction = (state: any, action: any) => {
  switch (action.type) {
    case "departmentSearch":
    case "status":
    case "searchString":
    case "myOrders":
    case "dates":
      return {
        ...state,
        [action.type]: action.value === undefined ? null : action.value,
      };
    default:
      return { ...state, ...filterData };
  }
};

const FulfillmentsDashboard = () => {
  const { RangePicker } = DatePicker;
  const router: NextRouter = useRouter();
  // state variables
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [openCalender, setOpenCalender] = useState<boolean>(false);
  const [departments, setDepartments] = useState<any[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<any>({
    activeOrder: "",
    open: false,
    loading: true,
    list: [],
  });
  const [filterDataState, filterDataDispatch] = useReducer(
    FilterDataDispatchFunction,
    filterData
  );
  const [pagination, setPagination] =
    useState<PaginationDataType>(paginationData);
  function convertEpochToFormattedDate(epoch: any) {
    return dayjs.unix(epoch).format("DD/MM/YYYY"); // 'A' is for AM/PM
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
      key: "orderBillId",
      dataIndex: "orderBillId",
      fixed: "left",
      title: "Bill No",
      width: 160,
      render(value, record: any, index) {
        let BillId = record.orderInfo.orderBillId;
        return <div>{BillId && BillId.length > 0 ? BillId : "--"}</div>;
      },
    },
    {
      key: "visitDisplayId",
      dataIndex: "visitDisplayId",
      title: "Visit Id",
      fixed: "left",
      width: 160,
      render(value, record: any, index) {
        let BillId = record.orderInfo.visitDisplayId;
        return <div>{BillId && BillId.length > 0 ? BillId : "--"}</div>;
      },
    },
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "Customer Name",
      width: 200,
      render(value: any, record: any, index) {
        return <div>{record?.customerInfo?.fullName}</div>;
      },
    },
    {
      key: "uhid",
      dataIndex: "uhid",
      fixed: "left",
      title: "UHID",
      width: 180,
      render(value: any, record: any, index) {
        return <div>{record?.customerInfo?.appUserDisplayId}</div>;
      },
    },
    {
      key: "itemName",
      dataIndex: "itemName",
      title: "Item Name",
      width: 180,
      render(value: any, record: any, index) {
        return <div>{record?.itemInfo?.itemName}</div>;
      },
    },
    {
      key: "itemType",
      dataIndex: "itemType",
      title: "Item Type",
      width: 180,
      render(value: any, record: any, index) {
        return <div>{record?.itemInfo?.itemType}</div>;
      },
    },
    {
      key: "group",
      dataIndex: "group",
      title: "Group",
      width: 180,
      render(value: any, record: any, index) {
        return <div>{record?.itemInfo?.group?.groupName}</div>;
      },
    },
    {
      key: "department",
      dataIndex: "department",
      title: "Department",
      width: 180,
      render(value: any, record: any, index) {
        return (
          <div>
            {record?.itemInfo?.departmentInfo?.departmentName
              ? record?.itemInfo?.departmentInfo?.departmentName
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
      render(value: string, record, index) {
        return <OrderStatusBadge status={value} />;
      },
    },
    {
      key: "orderId",
      dataIndex: "orderId",
      title: "Actions",
      width: 100,
      render(value: any, record: any, index) {
        return (
          <div>
            {/* {preferences?.preferenceInfo?.billing?.billingDashboard?.config */}
            {/* ?.isOpenBillEnable && ( */}
            <Tooltip title="View Fulfillment">
              <Button
                type="text"
                onClick={() =>
                  router.push(
                    `/fulfillments/fulfillmentDetails?fulfillmentId=${record.fulfillmentId}`
                  )
                }
                icon={<ArrowCircleRightIcon width={24} height={24} />}
              ></Button>
            </Tooltip>
            {/* )} */}
            {/* {preferences?.preferenceInfo?.billing?.billingDashboard?.config */}
            {/* ?.isTrackApprovalEnable && ( */}
            <Tooltip title="Track Fulfillment">
              <Button
                onClick={() => handleApprovalTrack(record)}
                type="text"
                icon={<MapIcon width={24} height={24} />}
              ></Button>
            </Tooltip>
            {/* )} */}
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    (async () => {
      DebouncedOrdersList({
        startDate: filterDataState.dates[0].unix(),
        endDate: filterDataState.dates[1].unix(),
      });
      let objDepartments = await department.getDepartmentsByClinetId(
        loggedInUser?.clientId
      );
      let data: any = objDepartments.data.departments;
      setDepartments(data);
    })();
  }, []);

  function handleApprovalTrack(data: any) {
    setDrawerOpen((prevState: any) => ({
      ...prevState,
      open: true,
    }));
    let timelines: any[] = [];
    debugger;
    data.statusLog.forEach((item: any) => {
      switch (item.status) {
        case MedexFulfillmentStatus.CREATED: {
          let obj = {
            color: "green",
            children: `Item Created on ${convertEpochToFormattedDate(
              item.updatedAt
            )}`,
          };
          timelines.push(obj);
          break;
        }
        case MedexFulfillmentStatus.INPROGRESS:
          if (data.status === MedexFulfillmentStatus.INPROGRESS) {
            let obj = {
              color: "blue",
              children: (
                <>
                  <p>{`Item is in Progress`}</p>
                  <p>{`${item.subStatus} on ${convertEpochToFormattedDate(
                    item.updatedAt
                  )}`}</p>
                </>
              ),
            };
            timelines.push(obj);
          }
          break;
        case MedexFulfillmentStatus.FULFILLED: {
          let obj = {
            color: "green",
            children: (
              <>
                <p>{`Item Fulfilled on ${convertEpochToFormattedDate(
                  item.updatedAt
                )}`}</p>
                <p>{`${item.subStatus} on ${convertEpochToFormattedDate(
                  item.updatedAt
                )}`}</p>
              </>
            ),
          };
          timelines.push(obj);
          break;
        }
        case MedexFulfillmentStatus.CANCELLED: {
          let obj = {
            color: "red",
            children: (
              <>
                <p>{`Item Cancelled on ${convertEpochToFormattedDate(item.updatedAt)}`}</p>
                <p>{`Reason: ${item?.subStatus?.length > 0 ? item.subStatus : "--" }`}</p>
              </>
            )
          }
          timelines.push(obj);
          break;
        }
        default:
          break;
      }
    });
    setDrawerOpen((prevState: any) => ({
      ...prevState,
      activeOrder: data || {},
      list: timelines,
    }));
    setTimeout(
      () =>
        setDrawerOpen((prevState: any) => ({ ...prevState, loading: false })),
      500
    );
  }

  function handleDepSelect(val: any) {
    filterDataDispatch({ type: "departmentSearch", value: val });
  }

  function handleDepClear() {}

  async function handleDepFetch(val: string): Promise<any[]> {
    if (val.length >= 3) {
      let filters: any = departments.filter((item: any) =>
        item.departmentName.toLowerCase().includes(val.toLowerCase())
      );
      filters = filters.map((child: any, index: number) => {
        return {
          key: (index + 1).toString(),
          label: child.departmentName,
          value: child.departmentId,
        };
      });
      return filters;
    } else {
      let filters: any[] = [...departments];
      filters = filters.map((child: any, index: number) => {
        return {
          key: (index + 1).toString(),
          label: child.departmentName,
          value: child.departmentId,
        };
      });
      return filters;
    }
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
      {
        key: "1",
        label: "Created",
        value: MedexFulfillmentStatus.CREATED,
        color: "blue",
      },
      {
        key: "2",
        label: "In Progress",
        value: MedexFulfillmentStatus.INPROGRESS,
        color: "yellow",
      },
      {
        key: "3",
        label: "FulFilled",
        value: MedexFulfillmentStatus.FULFILLED,
        color: "green",
      },
      {
        key: "4",
        label: "Cancelled",
        value: MedexFulfillmentStatus.CANCELLED,
        color: "red",
      },
    ];

    return (
      <div className="flex items-center px-2 py-4 bg-[#FAFAFA] gap-4">
        <RangePicker
          className="xl:w-64 flex"
          presets={rangePresets}
          value={filterDataState.dates}
          placeholder={["Select Start Date", "Select End Date"]}
          open={openCalender}
          onChange={(e: any) => filterDataDispatch({ type: "dates", value: e })}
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
                      type: "dates",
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
          value={filterDataState.status}
          placeholder="Select Order Status"
          allowClear
          className="w-44"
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
        <DebounceSelect
          placeholder={"Search by Doctor or Speciality"}
          debounceTimeout={500}
          className="w-60"
          fetchOptions={(e: string) => handleDepFetch(e)}
          onSelect={(e: any) => handleDepSelect(e)}
          onClear={() => handleDepClear()}
        />
        <Input
          id="search-input"
          value={filterDataState.searchString}
          onChange={(e: any) =>
            filterDataDispatch({ type: "searchString", value: e.target.value })
          }
          className="h-8 rounded-md border-gray-200 w-72"
          placeholder="Search by Name, UHID, Visit Id or Bill No"
        />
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

  function handleClear() {}

  function handleSearch() {
    let { pageSize } = pagination;
    let { dates, status, searchString } = filterDataState;
    let startDate = dates[0].unix();
    let endDate = dates[1].unix();
    DebouncedOrdersList({
      startDate,
      endDate,
      skip: 1,
      limit: pageSize,
      status,
      search: searchString,
    });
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
      let { dates, departmentSearch, status, searchString, myOrders } =
        filterDataState;
      let startDate = dates[0].unix();
      let endDate = dates[1].unix();
      DebouncedOrdersList({
        startDate,
        endDate,
        myOrders,
        departmentSearch,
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

  async function ApplyFilter(payload: any) {
    setLoading(true);
    let result: any = await fulfillmentService.getFulfillments(payload);
    setTableData(result.fulfillments.data);
    setPagination((prevState: any) => ({
      ...prevState,
      total: result.fulfillments.count,
    }));
    setTimeout(() => setLoading(false), 500);
  }

  const DebouncedOrdersList = useDebounce(ApplyFilter, 500);

  return (
    <div className="shadow-md m-4 rounded-md p-2 bg-white">
      <DataTableComponent
        title={tableHeader}
        footer={paginationContent}
        loading={loading}
        columns={columns}
        tableData={tableData}
        scrollY={540}
        className={"tableClass"}
        emptyText="No Fulfillments Found"
      />
      {drawerOpen.open && (
        <Drawer
          closable
          destroyOnClose
          title={"Fulfillment Tracker"}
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
            items={[
              ...drawerOpen?.list, // Use the full list otherwise
            ]}
          />
        </Drawer>
      )}
    </div>
  );
};

export default FulfillmentsDashboard;
