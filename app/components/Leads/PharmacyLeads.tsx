import { useEffect, useState } from "react";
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
import { SearchIcon, XIcon } from "@heroicons/react/outline";
import moment from "moment";

import DataTableComponent from "../../common/DataTable/DataTableComponent";

import "antd/dist/antd.css";

type FiltersType = {
  dateRanges: any[];
  status: string | null;
};

const defaultFilters: FiltersType = {
  dateRanges: [moment().startOf("day"), moment().endOf("day")],
  status: null,
};

const PharmacyLeads = () => {
  const { RangePicker } = DatePicker;
  const [loading, setLoading] = useState<boolean>(true);
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  const [filters, setFilters] = useState<any>(defaultFilters);
  const [tableData, setTableData] = useState<any[]>([]);
  const columns: TableProps<any>["columns"] = [
    { key: "key", dataIndex: "key", title: "S.No" },
    { key: "customerName", dataIndex: "customerName", title: "Customer Name" },
    { key: "patientUHID", dataIndex: "patientUHID", title: "Patient UHID" },
    { key: "mobileNumber", dataIndex: "mobileNumber", title: "Mobile Number" },
    { key: "emailId", dataIndex: "emailId", title: "Email Id" },
    { key: "leadDoctor", dataIndex: "leadDoctor", title: "Lead Doctor" },
    { key: "createdAt", dataIndex: "createdAt", title: "Lead Date Time" },
    { key: "status", dataIndex: "status", title: "Status" },
    { key: "", dataIndex: "", title: "View" },
  ];

  useEffect(() => {
    _.delay(() => setLoading(false), 500);
  }, []);

  function renderHeader() {
    const statusOptions: any[] = [
      { key: "1", label: "Created", value: "created", color: "blue" },
      { key: "2", label: "Converted", value: "converted", color: "green" },
    ];

    return (
      <div className="flex items-center gap-4">
        <RangePicker
          className="rounded-md"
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
            className="flex items-center border-1 border-gray-300 rounded-md justify-center"
            icon={<SearchIcon width={20} height={20} />}
          />
        </Tooltip>
        {!_.isEqual(filters, defaultFilters) && (
          <Tooltip title="Reset Filters">
            <Button
              type="text"
              onClick={() =>
                setFilters((prev: any) => ({ ...prev, ...defaultFilters }))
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
