import { useEffect, useReducer, useState } from "react";
import {
  Button,
  DatePicker,
  Input,
  message,
  Modal,
  Pagination,
  PaginationProps,
  Select,
  TableProps,
  Tooltip,
} from "antd";
import moment from "moment";
import {
  CheckIcon,
  DownloadIcon,
  SearchIcon,
  XIcon,
} from "@heroicons/react/outline";

import {
  disableFutureDates,
  formatUnixToDDMMYYYY,
  getDirtyValues,
} from "../../utilities/commons";
import rateCardApprovalService from "../../services/rateCardApprovals.service";
import masterApprovalService from "../../services/master-approvals.service";
import { ApprovalStatus, ApprovalType } from "../../models/MedexOrder";
import DataTable from "../../common/DataTable/DataTableComponent";
import StatusBadge from "../../common/Status/StatusBadge";
import { useAppSelector } from "../../redux/hooks";
import useDebounce from "../../hooks/useDebounce";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

type PaginationData = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
};

const filters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  selectType: ApprovalStatus.PENDING,
};

const selectOptions = [
  {
    label: "Approved",
    value: ApprovalStatus.APPROVED,
    color: "oklch(72.3% 0.219 149.579)",
  },
  {
    label: "Pending",
    value: ApprovalStatus.PENDING,
    color: "oklch(79.5% 0.184 86.047)",
  },
  {
    label: "Rejected",
    value: ApprovalStatus.REJECTED,
    color: "oklch(63.7% 0.237 25.331)",
  },
];

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "dateRange":
      return { ...state, dateRange: action.value };
    case "selectType":
      return { ...state, selectType: action.value };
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

const { RangePicker } = DatePicker;
const { Option } = Select;

const RateCardApprovalDashboard = () => {
  const [openModal, setOpenModal] = useState<{
    open: boolean;
    message: string;
    type: string;
    record: any;
  }>({ open: false, message: "", type: "", record: null });
  const [remarks, setRemarks] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );
  const debouncedFetchProcedures = useDebounce<any>(fetchProcedures, 300);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const [datePanel, setDatePanel] = useState<boolean>(false);

  function convertRepsonseToTableObj(data: any) {
    let arr: any[] = [];
    data.forEach((item: any) => {
      let obj: any = {
        id: item?.approvalHierarchyId,
        rateCardId: item?.sourceId || "",
        rateCardName: item?.additionalInfo?.rateCardName || "",
        effectiveFrom: item?.additionalInfo?.effectiveFrom,
        effectiveTo: item?.additionalInfo?.effectiveTo,
        status: item.status,
        requestType: item?.additionalInfo?.action || "",
      };
      arr.push(obj);
    });
    return arr;
  }

  useEffect(() => {
    debouncedFetchProcedures({
      skip: 1,
      limit: 10,
      status: filters.selectType,
      from: filters.dateRange[0],
      to: filters.dateRange[1],
    });
  }, []);

  async function fetchProcedures(payload: any): Promise<void> {
    const result: any = await masterApprovalService.getApprovalListAll({
      ...payload,
      email: loggedInUser.email,
      approvalType: ApprovalType.RATECARD_APPROVAL,
    });
    let response: any = convertRepsonseToTableObj(
      result?.data?.approvalList?.data || []
    );
    paginationDispatch({
      type: "totalItems",
      value: result?.data?.approvalList?.totalCount || 0,
    });
    setTableData(response);
    setLoading(false);
  }

  function searchFilter() {
    const { dateRange, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage,
        status: selectType,
        from: dateRange?.[0],
        to: dateRange?.[1],
      };
    } else {
      payload = {
        limit: paginationState.pageSize,
        status: ApprovalStatus.PENDING,
        from: filters.dateRange[0],
        to: filters.dateRange[1],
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
      limit: paginationState.pageSize,
      status: ApprovalStatus.PENDING,
      from: filters.dateRange[0],
      to: filters.dateRange[1],
      skip: paginationState.currentPage,
    });
  }

  async function downloadCSVFile(record: any) {
    try {
      const res: any = await rateCardApprovalService.getModifiedSkusRateCard(
        record.id
      );
      const result = res?.data?.modifiedRateCardSkus || [];
      if (!result || result.length === 0) {
        message.warn("No data to export", 2);
        return;
      }
      // Extract headers from object keys
      const headers = Object.keys(result[0]);
      // Convert to CSV rows
      const rows = result.map((row: any) =>
        headers
          .map((h) => `"${(row[h] ?? "").toString().replace(/"/g, '""')}"`)
          .join(",")
      );
      // Build CSV string
      const csvContent = [headers.join(","), ...rows].join("\n");
      // Create Blob for CSV file
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      // Trigger download
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `modified_skus_${record.id}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      // Release memory
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading CSV:", error);
      message.error("Error while downloading...", 2);
    }
  }

  const columnsList: TableProps<any>["columns"] = [
    {
      key: "id",
      title: "S.No",
      dataIndex: "id",
      render(value, record, index) {
        return <div className="w-8">{index + 1}</div>;
      },
      fixed: "left",
    },
    {
      key: "rateCardName",
      title: "Ratecard Name",
      dataIndex: "rateCardName",
      render(value, record, index) {
        return <div className="w-28">{value || "--"}</div>;
      },
      fixed: "left",
    },
    {
      key: "effectiveFrom",
      title: "Effective From",
      dataIndex: "effectiveFrom",
      render(value, record, index) {
        return (
          <div className="w-24">{formatUnixToDDMMYYYY(value) || "--"}</div>
        );
      },
    },
    {
      key: "effectiveTo",
      title: "Effective To",
      dataIndex: "effectiveTo",
      render(value, record, index) {
        return (
          <div className="w-24">{formatUnixToDDMMYYYY(value) || "--"}</div>
        );
      },
    },
    {
      key: "status",
      title: "Status",
      dataIndex: "status",
      render(value, record, index) {
        return <StatusBadge status={value} />;
      },
    },
    {
      key: "requestType",
      title: "Request Type",
      dataIndex: "requestType",
      render(value, record, index) {
        return (
          <div className="w-24">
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
        switch (record.status) {
          case ApprovalStatus.REJECTED:
          case ApprovalStatus.APPROVED:
            return <StatusBadge status={record.status} />;
          case ApprovalStatus.PENDING:
            return (
              <div className="flex w-80 gap-2">
                <Button
                  icon={<CheckIcon width={20} height={20} />}
                  onClick={() =>
                    setOpenModal({
                      open: true,
                      message: "Are you sure you want to Approve?",
                      type: ApprovalStatus.APPROVED,
                      record: record,
                    })
                  }
                  className="flex items-center gap-1 rounded-full text-white bg-blue-500 border-none"
                >
                  Approve
                </Button>
                <Button
                  icon={<XIcon width={20} height={20} />}
                  onClick={() =>
                    setOpenModal({
                      open: true,
                      message: "Are you sure you want to Reject?",
                      type: ApprovalStatus.REJECTED,
                      record: record,
                    })
                  }
                  className="flex items-center gap-1 rounded-full text-white bg-red-500 border-none"
                >
                  Reject
                </Button>
                <Button
                  icon={<DownloadIcon width={20} height={20} />}
                  onClick={() => downloadCSVFile(record)}
                  className="flex items-center gap-1 rounded-full text-white bg-green-500 border-none"
                >
                  Download CSV
                </Button>
              </div>
            );
          default:
            return <div></div>;
        }
      },
    },
  ];

  const title = () => (
    <div className="flex md:flex-row sm:flex-col gap-2 flex-col md:justify-between md:items-center w-full">
      <div className="flex md:flex-row sm:flex-col flex-col items-center gap-2">
        <RangePicker
          id="rangePicker"
          className="rounded-md hover:border-blue-500 w-60"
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
          id="orderStatus"
          size="middle"
          value={filterState.selectType}
          allowClear
          popupClassName="overflow-x-auto"
          placeholder="Select Approval Status"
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
    const { dateRange, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page,
        from: dateRange ? dateRange[0] : null,
        to: dateRange ? dateRange[1] : null,
        status: selectType,
      };
    } else {
      payload = {
        skip: page,
        limit: pageSize,
      };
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

  async function handleSubmit() {
    let payload: any = {
      approvalHierarchyId: openModal.record?.id,
      status: openModal.type,
      remarks: remarks,
    };
    const result = await rateCardApprovalService.rateCardApproveUpdate(payload);
    if (result) {
      message.success(`Rate Card updated successfully`, 2);
    }
    setRemarks(null);
    setOpenModal({ open: false, message: "", type: "", record: null });
    message.error(`Something went wrong`, 2);
    debouncedFetchProcedures({
      skip: 1,
      limit: 10,
      status: filters.selectType,
      from: filters.dateRange[0],
      to: filters.dateRange[1],
    });
  }

  return (
    <>
      <div className="flex-1 overflow-auto">
        <DataTable
          title={title}
          footer={null}
          loading={loading}
          rowKey={(item: any) => `${item.id}`}
          columns={columnsList}
          dataSource={tableData}
          emptyText="No Data Found"
          scrollY={window.innerHeight - 400}
          styles={{ height: "calc(100vh - 256px)" }}
        />
        {footer()}
      </div>
      <Modal
        footer={[
          <Button
            className="rounded-md shadow-md font-semibold"
            key="back"
            onClick={() => {
              setOpenModal({
                open: false,
                message: "",
                type: "",
                record: null,
              });
              setRemarks(null);
            }}
          >
            Cancel
          </Button>,
          <Button
            disabled={
              !remarks || remarks.trim() === "" || remarks.trim().length < 3
            }
            className="rounded-md font-semibold"
            key="submit"
            type="primary"
            onClick={() => handleSubmit()}
          >
            Submit
          </Button>,
        ]}
        title={openModal.message}
        open={openModal.open}
      >
        <div className="flex flex-col gap-1">
          <label
            className="text-md font-semibold text-gray-700"
            htmlFor="remarks"
          >
            Enter Remarks
          </label>
          <Input
            id="remarks"
            value={remarks}
            className="rounded-md"
            placeholder="Enter Remarks"
            onChange={(e: any) => setRemarks(e.target.value)}
          />
        </div>
      </Modal>
    </>
  );
};

export default RateCardApprovalDashboard;
