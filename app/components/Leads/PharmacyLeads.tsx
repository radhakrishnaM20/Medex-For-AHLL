import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import _ from "lodash";
import {
  Badge,
  Button,
  DatePicker,
  Pagination,
  Select,
  TableProps,
  Tooltip,
} from "antd";
import { ArrowCircleRightIcon, SearchIcon, XIcon } from "@heroicons/react/outline";
import moment from "moment";

import { formatUnixToDDMMYYYYWithTime, getDirtyValues } from "../../utilities/commons";
import DataTableComponent from "../../common/DataTable/DataTableComponent";
import PharmacyOrdersService from "../../services/pharmacyOrders.service";
import useDebounce from "../../hooks/useDebounce";

import "antd/dist/antd.css";

type FiltersType = {
  dateRanges: any[];
  status: string | null;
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

const defaultFilters: FiltersType = {
  dateRanges: [moment().startOf("day"), moment().endOf("day")],
  status: null,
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

const PharmacyLeads = () => {
  const { RangePicker } = DatePicker;
  const router: NextRouter = useRouter();
  const pharmacyOrdersService = new PharmacyOrdersService();
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  const [filters, setFilters] = useState<any>(defaultFilters);
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );
  const [tableData, setTableData] = useState<any[]>([]);
  const columns: TableProps<any>["columns"] = [
    {
      key: "key",
      dataIndex: "key",
      title: "S.No",
      fixed: "left",
      width: 80,
      render(value, record, index) {
        return <div>{index + 1}</div>;
      },
    },
    { key: "customerName", dataIndex: "customerName", title: "Customer Name", width: 180, render(value, record, index) {
      return <div>{record?.customerInfo?.fullName || "--"}</div>
    }, },
    // { key: "patientUHID", dataIndex: "patientUHID", title: "Patient UHID" },
    { key: "mobileNumber", dataIndex: "mobileNumber", title: "Mobile Number", width: 160, render(value, record, index) {
      return <div>{record?.customerInfo?.mobileNumber || "--"}</div>
    }, },
    { key: "emailId", dataIndex: "emailId", title: "Email Id", width: 140, render(value, record, index) {
      return <div>{record?.customerInfo?.email || "--"}</div>
    }, },
    { key: "leadDoctor", dataIndex: "leadDoctor", title: "Lead Doctor", width: 180, render(value, record, index) {
      return <div>{record?.doctorInfo?.fullName || "--"}</div>
    }, },
    { key: "createdAt", dataIndex: "createdAt", title: "Lead Date Time", width: 220, render(value, record, index) {
      return<div>{formatUnixToDDMMYYYYWithTime(record?.metaInfo?.createdAt)}</div>
    }, },
    { key: "leadStatus", dataIndex: "leadStatus", title: "Status", width:140, render(value, record, index) {
      if (value === "CREATED") {
        return <Badge color="blue" text="Created" className="bg-blue-50 border-blue-500 border-2 px-2 rounded-md" />
      }
      return <Badge color="green" text="Converted" className="bg-green-50 border-green-500 border-2 px-2 rounded-md" />
    }, },
    { key: "", dataIndex: "", title: "Actions", width: 90, fixed: "right", render(value, record, index) {
      function handleRouting() {
        if (record.leadStatus === "CREATED") {
          router.push(`/pharmacy/orders/create?lead=${record.leadId}`);
        } else {
          router.push(`/pharmacy/orders/view/${record?.pharmacyOrderInfo?.orderId}`);
        }
      };

      return <Tooltip title="Go To Pharmacy"><Button type="text" onClick={() => handleRouting()} className="flex justify-center items-center" icon={<ArrowCircleRightIcon width={24} height={24} />} /></Tooltip>
    }, },
  ];

  async function getLeadsList(payload: any): Promise<void> {
    let result: any = await pharmacyOrdersService.getEMRLeads(payload);
    setTableData(result.list);
    paginationDispatch({ type: "totalItems", value: result.count });
    _.delay(() => setLoading(false), 500);
  }

  const debouncedFetchProducts = useDebounce<any>(getLeadsList, 300);

  useEffect(() => {
    setLoading(true);
    debouncedFetchProducts({ dates: filters.dateRanges });
  }, []);

  function searchFilter(): void {
    const { dateRanges, status } = filters;
    let payload: any = {};
    if (getDirtyValues(filters, defaultFilters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
        dates: dateRanges,
        orderType: status,
      };
    } else {
      payload = {
        dates: filters.dateRanges,
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
  }

  function clearFilters(): void {
    setFilters(defaultFilters);
    paginationDispatch({});
    setLoading(true);
    debouncedFetchProducts({ dates: defaultFilters.dateRanges });
  }

  function renderHeader() {
    const statusOptions: any[] = [
      { key: "1", label: "Created", value: "created", color: "blue" },
      { key: "2", label: "Converted", value: "converted", color: "green" },
    ];

    return (
      <div className="flex items-center gap-4">
        <RangePicker
          className="rounded-md"
          allowClear={false}
          open={openCalendar}
          value={filters.dateRanges}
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
          disabledDate={(current) => current?.isAfter(moment())}
          onChange={(e: any) =>
            setFilters((prev: any) => ({ ...prev, dateRanges: e }))
          }
          format={"DD/MM/YYYY"}
          onOpenChange={(value: any) => value && setOpenCalendar(true)}
          renderExtraFooter={() => {
            return (
              <>
                <Button
                  type="primary"
                  size={"small"}
                  className="float-right mt-2"
                  onClick={() => setOpenCalendar(false)}
                >
                  Ok
                </Button>
                <Button
                  type="default"
                  size={"small"}
                  className="float-right mt-2 mr-2"
                  onClick={() => {
                    setFilters((prev: any) => ({
                      ...prev,
                      dateRanges: [
                        moment().startOf("day"),
                        moment().endOf("day"),
                      ],
                    }));
                    setOpenCalendar(false);
                  }}
                >
                  Cancel
                </Button>
              </>
            );
          }}
        />
        <Select
          allowClear
          placeholder="Select Status"
          value={filters.status}
          onChange={(e: any) =>
            setFilters((prev: any) => ({
              ...prev,
              status: e === undefined ? null : e,
            }))
          }
          className="w-40"
        >
          {statusOptions.map((item: any) => (
            <Select.Option key={item.label} value={item.value}>
              <Badge color={item.color} text={item.label} />
            </Select.Option>
          ))}
        </Select>
        <Tooltip title="Search">
          <Button
            type="text"
            onClick={() => searchFilter()}
            className="flex items-center border-1 border-gray-300 rounded-md justify-center"
            icon={<SearchIcon width={20} height={20} />}
          />
        </Tooltip>
        {!_.isEqual(filters, defaultFilters) && (
          <Tooltip title="Reset Filters">
            <Button
              type="text"
              onClick={() =>
                clearFilters()
              }
              className="flex items-center border-1 border-gray-300 rounded-md justify-center"
              icon={<XIcon width={20} height={20} />}
            />
          </Tooltip>
        )}
      </div>
    );
  }

  function renderFooter() {
    return (
      <Pagination
        className="flex justify-center p-2 bg-gray-200"
        defaultCurrent={1}
        defaultPageSize={20}
      />
    );
  }

  return (
    <div className="bg-background">
      <div className="bg-white m-4 rounded-md shodow-md p-2">
        <DataTableComponent
          rowKey={"id"}
          scrollY={500}
          emptyText="No Leads Found"
          title={renderHeader}
          footer={renderFooter}
          loading={loading}
          columns={columns}
          dataSource={tableData}
          styles={{ height: "calc(100vh - 156px)" }}
          className="rounded-md h-inherit"
        />
      </div>
    </div>
  );
};

export default PharmacyLeads;
