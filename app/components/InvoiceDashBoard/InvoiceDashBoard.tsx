import { useEffect, useReducer, useState } from "react";
import {
  Button,
  DatePicker,
  Input,
  Pagination,
  PaginationProps,
  Statistic,
  TableProps,
  Tooltip,
} from "antd";
import { PrinterIcon, SearchIcon, XIcon } from "@heroicons/react/outline";
import moment from "moment";

import { disableFutureDates, getDirtyValues } from "../../utilities/commons";
import DataTable from "../../common/DataTable/DataTableComponent";
import invoicesService from "../../services/invoice.service";
import NotAuthorized from "../NotAuthorized/notAuthorized";
import StatusBadge from "../../common/Status/StatusBadge";
import { PREFERENCE_TYPES } from "../../constants";
import useDebounce from "../../hooks/useDebounce";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import Envelope from "../../public/images/envelope.svg";
import { MedexOrderType } from "../../models/MedexOrder";

import "antd/dist/antd.css";
import ordersService from "../../services/orders.service";
import { dateNew } from "../Billing/ReUsableFunctions";
import blobService from "../../services/blob.service";
import configService from "../../config";

const filters: any = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  inputSearch: "",
};

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "inputSearch":
      return { ...state, inputSearch: action.value };
    case "dateRange":
      return { ...state, dateRange: action.value };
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
function InvoiceDashBoard() {
  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  const loggedInUserInfo = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const blobUrl: any = configService.blob().url;
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [orderScopes, setOrderScopes] = useState<any>(false);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [showButtons, setShowButtons] = useState<any>({
    view: false,
    print: false,
  });
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );

  const columns: TableProps<any>["columns"] = [
    {
      title: "S.No",
      key: "key",
      dataIndex: "key",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-12">{(paginationState.pageSize * (paginationState.currentPage - 1)) + index + 1}</div>;
      },
    },
    {
      title: "Invoice Id",
      key: "invoiceDisplayId",
      dataIndex: "invoiceDisplayId",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-32">{value}</div>;
      },
    },
    {
      title: "Invoice Date",
      key: "createdAt",
      dataIndex: "createdAt",
      render(value, record, index) {
        return <div className="w-40">{dateNew(value)}</div>;
      },
    },
    {
      title: "Customer Name",
      key: "customerName",
      dataIndex: "customerName",
      render(value, record, index) {
        return <div className="w-40">{value}</div>;
      },
    },
    {
      title: "Customer Mobile",
      key: "customerMobile",
      dataIndex: "customerMobile",
      render(value, record, index) {
        return <div className="w-36">{value}</div>;
      },
    },
    {
      title: "Amount",
      key: "amount",
      dataIndex: "amount",
      render(value, record, index) {
        return (
          <div className="w-24">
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
      title: "Order Type",
      key: "orderType",
      dataIndex: "orderType",
      render(value, record, index) {
        return (
          <div className="w-20">
            <StatusBadge status={value} />
          </div>
        );
      },
    },
    {
      title: "Status",
      key: "status",
      dataIndex: "status",
      fixed: "right",
      render(value, record, index) {
        return (
          <div className="w-32">
            <StatusBadge status={value} />
          </div>
        );
      },
    },
    {
      title: "Actions",
      key: "invoiceId",
      dataIndex: "invoiceId",
      fixed: "right",
      render(value, record, index) {
        function routeToOrder() {
          if (record.orderType === MedexOrderType.RETAIL) {
            window.location.href = `/billing/retailBill?orderId=${record?.orderId}`;
          } else {
            window.location.href = `/billing/corporatebill?orderId=${record?.orderId}`;
          }
        }

        async function printInvoice() {
          let orderInfo: any = await ordersService.getOrderByOrderId(
            record.orderId,
            loggedInUserInfo?.decodedTokenInfo?.facility?.facilityId
          );
          let url: string = orderInfo?.data?.order?.invoiceBlobUrl;
          const blobName = url.split(`${blobUrl}/blob/`);
          const result: any = await blobService.getShortLivedUrl(blobName[1]);
          window.open(result.url, "_blank");
        }

        return (
          <div className="flex items-center gap-1 w-20">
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
            {showButtons.print && (
              <Tooltip placement="bottom" title="Print Invoice">
                <Button
                  className="flex justify-center items-center"
                  onClick={() => printInvoice()}
                  type="text"
                  icon={<PrinterIcon width={20} height={20} />}
                ></Button>
              </Tooltip>
            )}
          </div>
        );
      },
    },
  ];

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
        orderScopes[0]?.preferenceInfo?.invoiceDashboard?.isEnabled
      );
      let ordersEnabled = orderScopes[0]?.preferenceInfo?.fullfillment;
      if (ordersEnabled) {
        setShowButtons((prevState: any) => ({
          ...prevState,
          view: orderScopes[0]?.preferenceInfo?.billing?.billingDashboard
            ?.config?.isOpenBillEnable,
          print:
            orderScopes[0]?.preferenceInfo?.billing?.billingPage?.config
              ?.isPrintInvoiceEnable,
        }));
      }
    }
  }, [getScopes]);

  async function fetchProducts(payload: any): Promise<void> {
    const result: any = await invoicesService.getInvocesList(
      payload,
      localStorage.getItem("exchangeToken")
    );
    paginationDispatch({ type: "totalItems", value: result.invoice.count });
    setLoading(false);
    setTableData([...result.invoice.list]);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  function searchFilter(): void {
    const { dateRange, inputSearch } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
        dates: dateRange,
        search: inputSearch,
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
    const { dateRange, inputSearch } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page - 1,
        dates: dateRange,
        search: inputSearch,
      };
    } else {
      payload = { dates: filters.dateRange, skip: page - 1, limit: pageSize };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  }

  const showTotal: PaginationProps["showTotal"] = (total: number) =>
    `Total ${total} items`;

  function renderHeader() {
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
              className="rounded-md hover:border-blue-500 w-60"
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
              id="searchInput"
              className="text-xs text-semibold text-gray-900"
            >
              Search by Invoice Id, Customer Name, Mobile
            </label>
            <Input
              placeholder="Search by Invoice Id, Customer Name, Mobile"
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

          <Tooltip title="Search" placement="bottom">
            <Button
              onClick={() => searchFilter()}
              className="flex justify-center items-center rounded-md mt-5"
              icon={<SearchIcon width={20} height={20} />}
            ></Button>
          </Tooltip>
          {getDirtyValues(filters, filterState) && (
            <Tooltip title="Clear Filters" placement="bottom">
              <Button
                onClick={() => clearFilters()}
                className="flex justify-center items-center rounded-md mt-5"
                icon={<XIcon width={20} height={20} />}
              ></Button>
            </Tooltip>
          )}
        </div>
      </div>
    );
  }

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
      {orderScopes ? (
        <>
          <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-1 items-center text-[#0081a0]">
            <img
              src="/icons/invoice-bill-svgrepo.svg"
              alt="Empty Icon"
              width={25}
              height={25}
            />
            Invoice Dashboard
          </div>
          <div className="h-full m-2">
            <div className="flex-1 overflow-auto">
              <DataTable
                title={renderHeader}
                footer={null}
                loading={loading}
                columns={columns}
                dataSource={tableData}
                rowKey={"invoiceId"}
                scrollY={window.innerHeight - 340}
                emptyText="No Invoices Found."
                styles={{ height: "calc(100vh - 196px)" }}
                className="rounded-md h-inherit"
              />
              {renderFooter()}
            </div>
          </div>
        </>
      ) : (
        <NotAuthorized />
      )}
    </>
  );
}
export default InvoiceDashBoard;
