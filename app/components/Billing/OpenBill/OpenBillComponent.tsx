import { SearchIcon } from "@heroicons/react/outline";
import {
  Badge,
  Button,
  Checkbox,
  ConfigProvider,
  DatePicker,
  Input,
  Pagination,
  Select,
  Table,
  TableColumnsType,
  TimeRangePickerProps,
  Tooltip,
} from "antd";
import dayjs from "dayjs";
import { useEffect, useState } from "react";

type PaginationDataType = {
  pageSize: number;
  total: number;
  currentPage: number;
};

type FitlerDataType = {
    dateRanges: any[];
    orderType: string;
    status: string;
    searchString: string;
    myOrders: boolean;

}

const paginationData: PaginationDataType = {
  pageSize: 20,
  total: 0,
  currentPage: 1,
};

const OpenBillComponent = () => {
  const { RangePicker } = DatePicker;
  const [pagination, setPagination] =
    useState<PaginationDataType>(paginationData);
  const columns: TableColumnsType<any[]> = [
    { key: "key", dataIndex: "key", title: "S.NO" },
    { key: "visitId", dataIndex: "visitId", title: "Visit Id" },
    { key: "billNo", dataIndex: "billNo", title: "Bill No" },
    { key: "billDate", dataIndex: "billDate", title: "Bill Date" },
    { key: "uhid", dataIndex: "uhid", title: "UHID" },
    { key: "customerName", dataIndex: "customerName", title: "Customer Name" },
    { key: "mobileNo", dataIndex: "mobileNo", title: "Mobile No" },
    { key: "amount", dataIndex: "amount", title: "Amount" },
    { key: "orderType", dataIndex: "orderType", title: "Order Type" },
    { key: "sponsorName", dataIndex: "sponsorName", title: "Sponsor Name" },
    { key: "status", dataIndex: "status", title: "Status" },
    { key: "", dataIndex: "", title: "Actions" },
  ];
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

    return (
      <div className="flex items-center gap-4">
        <RangePicker
          className="datepicker xl:w-64 flex"
          presets={rangePresets}
          placeholder={["Select Start Date", "Select End Date"]}
          open={false}
          onChange={(e: any) => console.log(e)}
          disabledDate={(current: any) => {
            // Disable dates after today (future dates)
            return current && current.isAfter(dayjs(), "day");
          }}
          onOpenChange={(value: boolean) => {
            // console.log({ value });
            value;
          }}
          // value={""}
          renderExtraFooter={() => {
            return (
              <>
                <Button
                  type="primary"
                  size={"small"}
                  className="float-right my-2"
                  onClick={(e: any) => console.log(e)}
                >
                  Ok
                </Button>
                <Button
                  type="default"
                  size={"small"}
                  className="float-right my-2 mr-2"
                  onClick={(e: any) => console.log(e)}
                >
                  Cancel
                </Button>
              </>
            );
          }}
        />
        <Select placeholder="Select Order Type" className="w-40">
          <Select.Option>
            <Badge text="Retail" color="#0A91B1" />
          </Select.Option>
          <Select.Option>
            <Badge text="Corporate" color="#FBBF24" />
          </Select.Option>
        </Select>
        <Select placeholder="Select Status" className="w-36" />
        <Input
          id="search-input"
          className="h-8 rounded-md border-gray-200 w-60"
          placeholder="Search by Name, Phone No, Visit Id, Bill No"
        />
        <Checkbox>My Orders</Checkbox>
        <Tooltip title="Search">
          <Button icon={<SearchIcon width={20} height={20} />}></Button>
        </Tooltip>
      </div>
    );
  }

  function paginationContent() {
    return (
      <Pagination
        align="center"
        total={pagination.total}
        className="bg-gray-200 p-2"
        showTotal={(total) => `Total ${total} items`}
        defaultPageSize={10}
        defaultCurrent={1}
        current={pagination.currentPage}
        pageSizeOptions={[10, 20, 50]}
        pageSize={pagination.pageSize}
      />
    );
  }

  useEffect(() => {}, []);

  return (
    <div className="shadow-md m-4 rounded-md p-2 bg-white">
      <ConfigProvider>
        <Table
          bordered
          columns={columns}
          className="tableClass"
          pagination={false}
          footer={paginationContent}
          title={tableHeader}
        ></Table>
      </ConfigProvider>
    </div>
  );
};

export default OpenBillComponent;
