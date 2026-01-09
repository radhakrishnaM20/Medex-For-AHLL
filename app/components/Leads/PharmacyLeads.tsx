import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import _ from "lodash";
import {
  Button,
  DatePicker,
  Pagination,
  PaginationProps,
  Select,
  TableProps,
  Tooltip,
} from "antd";
import { SearchIcon, XIcon } from "@heroicons/react/outline";
import moment from "moment";

import {
  formatUnixToDDMMYYYYWithTime,
  getDirtyValues,
} from "../../utilities/commons";
import DataTableComponent from "../../common/DataTable/DataTableComponent";
import PharmacyOrdersService from "../../services/pharmacyOrders.service";
import PharmacyLeadConversion from "./PharmacyLeadConversion";
import StatusBadge from "../../common/Status/StatusBadge";
import { useAppSelector } from "../../redux/hooks";
import useDebounce from "../../hooks/useDebounce";
import { LeadStatus } from "../../models/Lead";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";
import { ArrowCircleRightOutline } from "heroicons-react";

type FiltersType = {
  dateRange: any[];
  selectType: string | null;
};

type PaginationData = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
};

const selectOptions = [
  { label: "Created", value: "CREATED", color: "#22c55e" },
  {
    label: "Converted",
    value: "CONVERTED",
    color: "oklch(79.5% 0.184 86.047)",
  },
  { label: "Completed", value: "COMPLETED", color: "#3b82f6" },
  {
    label: "Cancelled",
    value: "CANCELLED",
    color: "oklch(63.7% 0.237 25.331)",
  },
];

const paginationData: PaginationData = {
  currentPage: 1,
  pageSize: 10,
  totalItems: 10,
};

const defaultFilters: FiltersType = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  selectType: null,
};

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "dateRange":
      return { ...state, dateRange: action.value };
    case "selectType":
      return { ...state, selectType: action.value };
    default:
      return { ...state, ...defaultFilters };
  }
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

const PharmacyLeads = (props: any) => {
  const { prefInfo } = props;
  const { Option } = Select;
  const { RangePicker } = DatePicker;
  const router: NextRouter = useRouter();
  const pharmacyOrdersService = new PharmacyOrdersService();
  const { decodedTokenInfo } = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    defaultFilters
  );
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );
  const [tableData, setTableData] = useState<any[]>([]);
  const [showButtons, setShowButtons] = useState<any>({
    convert: false,
    print: false,
  });
  const [openModal, setOpenModal] = useState<{ open: boolean; lead: any }>({
    open: false,
    lead: null,
  });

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
    {
      key: "customerName",
      dataIndex: "customerName",
      title: "Patient Name",
      width: 180,
      render(value, record, index) {
        return <div>{record?.customerInfo?.name || "--"}</div>;
      },
    },
    {
      key: "patientUHID",
      dataIndex: "patientUHID",
      title: "Patient UHID",
      width: 160,
      render(value, record, index) {
        return <div>{record?.customerInfo?.UHID || "--"}</div>;
      },
    },
    {
      key: "leadDoctor",
      dataIndex: "leadDoctor",
      title: "Lead Doctor",
      width: 180,
      render(value, record, index) {
        return <div>{record?.doctorInfo?.doctorName || "--"}</div>;
      },
    },
    {
      key: "createdAt",
      dataIndex: "createdAt",
      title: "Lead Date Time",
      width: 220,
      render(value, record, index) {
        if (record) {
          return (
            <div>
              {formatUnixToDDMMYYYYWithTime(record?.metaInfo?.createdAt)}
            </div>
          );
        }
      },
    },
    {
      key: "leadStatus",
      dataIndex: "leadStatus",
      title: "Status",
      width: 140,
      render(value, record, index) {
        return <StatusBadge status={value} />;
      },
    },
    {
      key: "",
      dataIndex: "",
      title: "Actions",
      align: "center",
      width: 90,
      fixed: "right",
      render(value, record, index) {
        if (record.leadStatus === LeadStatus.CREATED) {
          function showLeadInfo() {
            setOpenModal((prev: any) => ({
              ...prev,
              open: true,
              lead: record,
            }));
          }

          return (
            <Button
              onClick={() => showLeadInfo()}
              disabled={!showButtons.convert}
              className="bg-purple-50 border-purple-500 rounded-md text-purple-500 font-semibold"
            >
              Convert
            </Button>
          );
        }

        function handleRoute() {
          if (record.leadStatus === LeadStatus.CONVERTED) {
            router.push(
              `/pharmacy/orders/create?orderId=${record.orderInfo.orderId}`
            );
          }
          if (record.leadStatus === LeadStatus.COMPLETED || record.leadStatus === LeadStatus.CANCELLED) {
            router.push(`/pharmacy/orders/view/${record.orderInfo.orderId}`);
          }
        }

        return (
          <Button
            onClick={() => handleRoute()}
            title="View Order"
            type="text"
            icon={<ArrowCircleRightOutline />}
          ></Button>
        );
      },
    },
  ];

  async function getLeadsList(payload: any): Promise<void> {
    let result: any = await pharmacyOrdersService.getEMRLeads(payload);
    setTableData(result.list);
    paginationDispatch({ type: "totalItems", value: result.count });
    _.delay(() => setLoading(false), 500);
  }

  const debouncedFetchProducts = useDebounce<any>(getLeadsList, 300);

  useEffect(() => {
    debouncedFetchProducts({ dates: filterState.dateRange });
    setShowButtons((prev: any) => ({
      ...prev,
      convert:
        prefInfo?.preferenceInfo?.leads?.config?.isConvertLeadEnable || false,
    }));
  }, []);

  function searchFilter(): void {
    const { dateRange, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, defaultFilters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
        dates: dateRange,
        status: selectType,
      };
    } else {
      payload = {
        dates: filterState.dateRange,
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
    debouncedFetchProducts({ dates: defaultFilters.dateRange });
  }

  function renderHeader() {
    return (
      <div className="flex items-center gap-4">
        <RangePicker
          className="rounded-md"
          allowClear={false}
          open={openCalendar}
          value={filterState.dateRange}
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
          onChange={(e: any) => filterDispatch({ type: "dateRange", value: e })}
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
                  onClick={() => setOpenCalendar(false)}
                >
                  Cancel
                </Button>
              </>
            );
          }}
        />
        <Select
          allowClear
          placeholder="Select Lead Status"
          value={filterState.selectType}
          style={{ width: "180px" }}
          onChange={(e: any) =>
            filterDispatch({
              type: "selectType",
              value: e === undefined ? null : e,
            })
          }
          onSelect={(e) => filterDispatch({ type: "selectType", value: e })}
        >
          {selectOptions.map((item: any) => (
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
        <Tooltip title="Search">
          <Button
            type="text"
            onClick={() => searchFilter()}
            className="flex items-center border-1 border-gray-300 rounded-md justify-center"
            icon={<SearchIcon width={20} height={20} />}
          />
        </Tooltip>
        {!_.isEqual(filterState, defaultFilters) && (
          <Tooltip title="Reset Filters">
            <Button
              type="text"
              onClick={() => clearFilters()}
              className="flex items-center border-1 border-gray-300 rounded-md justify-center"
              icon={<XIcon width={20} height={20} />}
            />
          </Tooltip>
        )}
      </div>
    );
  }

  function handleChange(page: any, pageSize: any): void {
    const { dateRange, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, defaultFilters)) {
      payload = {
        limit: pageSize,
        page: page,
        from: moment(dateRange[0]).startOf("day").unix(),
        to: moment(dateRange[1]).endOf("day").unix(),
        status: selectType,
      };
    } else {
      payload = {
        from: moment(defaultFilters.dateRange[0]).startOf("day").unix(),
        to: moment(defaultFilters.dateRange[1]).endOf("day").unix(),
        page: page,
        limit: pageSize,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  }

  const showTotal: PaginationProps["showTotal"] = (total: number) =>
    `Total ${total} items`;

  function renderFooter() {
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
      <DataTableComponent
        rowKey={"leadId"}
        scrollY={500}
        emptyText="No Leads Found"
        title={renderHeader}
        footer={renderFooter}
        loading={loading}
        columns={columns}
        dataSource={tableData}
      />
      <PharmacyLeadConversion
        router={router}
        decodedTokenInfo={decodedTokenInfo}
        open={openModal}
        setOpen={setOpenModal}
      />
    </>
  );
};

export default PharmacyLeads;
