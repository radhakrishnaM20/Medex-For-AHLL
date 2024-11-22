import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import { Badge, Button, ConfigProvider, DatePicker, Empty, Input, Pagination, PaginationProps, Statistic, Table, TableProps, Tooltip } from "antd";
import { SearchIcon, XIcon } from "@heroicons/react/outline";
import moment from "moment";

import { disableFutureDates, formatUnixToDDMMYYYY, getDirtyValues } from "../../utilities/commons";
import PharmacyOrdersService from "../../services/pharmacyOrders.service";
import Envelope from "../../public/images/envelope.svg";
import useDebounce from "../../hooks/useDebounce";
import { SampleDataType } from "../../types";

import "antd/dist/antd.css";

type PaginationData = {
    currentPage: number;
    pageSize: number;
    totalItems: number;
};

const filters = { dateRange: "", inputSearch: "" };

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
      break;
  }
};

const CommonPharmacyApprovalDashboard = () => {
    const router: NextRouter = useRouter();
    const { RangePicker } = DatePicker;
    const pharmacyOrdersService = new PharmacyOrdersService();
    // component variables
    const [paginationState, paginationDispatch] = useReducer(paginationReducerFn, paginationData);
    const [filterState, filterDispatch] = useReducer(FilterModeForDataReducer, filters);
    const [datePanel, setDatePanel] = useState<boolean>(false);
    const [tableData, setTableData] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    const showTotal: PaginationProps["showTotal"] = (total: number) => `Total ${total} items`;

    // side-effects
    useEffect(() => {
        (async () => {
        setLoading(true);
        debouncedFetchProducts({ orderType: ["Cancellation_In_Progress", "Discount_Pending"] });
        })();
    }, []);

    const columns: TableProps<SampleDataType>["columns"] = [
        {
        title: "S.NO",
        dataIndex: "key",
        key: "key",
        render: (value: any, record: any, index: number) => (
            <div className="min-w-12 w-12 max-w-12">{index + 1}</div>
        ),
        fixed: "left",
        },
        {
        title: "Order ID",
        dataIndex: "orderDisplayId",
        key: "orderDisplayId",
        render: (value: any, record: any) => (
            <div className="min-w-32 w-32">{record.orderDisplayId}</div>
        ),
        fixed: "left",
        },
        {
        title: "Mobile Number",
        dataIndex: "mobileNumber",
        key: "mobileNumber",
        render: (text: any) => <div className="min-w-32 w-32">{text}</div>,
        },
        {
        title: "Date",
        dataIndex: "date",
        key: "date",
        render: (text: any) => (
            <div className="min-w-24 w-24">{formatUnixToDDMMYYYY(text)}</div>
        ),
        },
        {
        title: "Customer",
        dataIndex: "customer",
        key: "customer",
        render: (text: string) => (
            <div
            className="min-w-40 w-42 capitalise max-w-60 overflow-hidden text-ellipsis whitespace-nowrap"
            title={text}
            >
            {text}
            </div>
        ),
        },
        {
        title: "Payment",
        dataIndex: "payment",
        className: "w-40",
        key: "payment",
        render(value) {
            switch (value) {
            case "Discount_Pending":
            case "Cancellation_In_Progress":
                return (
                <Badge
                    status="warning"
                    text={ value === "Discount_Pending" ? "Discount Approval Pending" : "Cancellation In Progress"}
                    className={`border-2 w-36 px-2 rounded-md ${value === "Discount_Pending" ? "border-yellow-500 bg-yellow-50 text-yellow-500" : "border-orange-500 bg-orange-50 text-orange-500"}`}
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
        title: "Action",
        key: "action",
        render(value: any, record: any, index: number) {
            function handleRouteChange() {
                if (record.payment === "Discount_Pending") {
                    router.push(`/pharmacy/orders/discount/approve?orderId=${record.orderId}`);
                } else {
                    router.push(`/pharmacy/orders/cancel/pharmacycancelprogresspage?orderId=${record.orderId}`);
                }
            }

            return (
            <div className="w-16 flex justify-start gap-2 items-center">
                <Tooltip placement="bottom" title="View Order Info">
                    <Button
                        className="flex justify-center items-center"
                        onClick={() => handleRouteChange()}
                        type="text"
                        icon={<Envelope width={20} height={20} />}
                    ></Button>
                </Tooltip>
            </div>
            );
        },
        },
    ];

    function convertResponseToTableObj(data: any[]): any {
        let tableData: any[] = data?.map((item: any) => {
        let obj = {
            customer: item.customerInfo.name,
            mobileNumber: item.customerInfo.phoneNumber,
            date: item.metaInfo.createdAt,
            items: item.lineItems.length,
            orderId: item.orderId,
            orderDisplayId: item.orderDisplayId,
            payment: item.status,
            total: item.totalAmount,
        };
        return obj;
        });
        return tableData;
    }

    const handleChange = (page: any, pageSize: any): void => {
        const { dateRange, inputSearch } = filterState;
        let payload: any = {};
        if (getDirtyValues(filterState, filters)) {
        payload = {
            limit: pageSize,
            skip: page - 1,
            dates: dateRange,
            search: inputSearch,
            orderType: ["Cancellation_In_Progress", "Discount_Pending"],
        };
        } else {
        payload = { skip: page - 1, limit: pageSize, orderType: ["Cancellation_In_Progress", "Discount_Pending"] };
        }
        setLoading(true);
        debouncedFetchProducts(payload);
        paginationDispatch({ type: "currentPage", value: page });
        paginationDispatch({ type: "pageSize", value: pageSize });
    };

    async function fetchProducts(payload: any): Promise<void> {
        const result = await pharmacyOrdersService.getOrders(payload);
        let response: any = convertResponseToTableObj(result.list);
        paginationDispatch({ type: "totalItems", value: result.count });
        setLoading(false);
        setTableData(response);
    }

    const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

    function searchFilter(): void {
        const { dateRange, inputSearch } = filterState;
        let payload: any = { orderType: ["Cancellation_In_Progress", "Discount_Pending"] };
        if (getDirtyValues(filterState, filters)) {
        payload = {
            limit: 10,
            skip: 0,
            dates: dateRange,
            search: inputSearch,
            orderType: ["Cancellation_In_Progress", "Discount_Pending"],
        };
        }
        setLoading(true);
        debouncedFetchProducts(payload);
    }

    function clearFilters(): void {
        filterDispatch({});
        setLoading(true);
        debouncedFetchProducts({ orderType: ["Cancellation_In_Progress", "Discount_Pending"] });
    }

    const renderEmpty = (componentName: any) => {
        if (componentName === "Table.filter") {
        return (
            <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No Filter(Custom)"
            />
        );
        }
    };

    const title = () => (
        <div className="flex md:flex-row sm:flex-col gap-2 flex-col md:justify-between md:items-center w-full">
        <div className="flex md:flex-row sm:flex-col flex-col items-center gap-2">
            <RangePicker
            className="rounded-md border-gray-200"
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
            placeholder={["Select Start Date", "End Date"]}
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
            <Input
            placeholder="Search by Order ID, Mobile and Customer Name"
            value={filterState.inputSearch}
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
        <div className="bg-background p-2 rounded-md">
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
        <div className="m-4 p-2 bg-white rounded-md">
            <ConfigProvider renderEmpty={renderEmpty}>
            <Table
                columns={columns}
                loading={loading}
                rowKey={(record) => record.orderId}
                showHeader={true}
                title={title}
                footer={footer}
                bordered
                scroll={{ x: "max-content", y: 500 }}
                pagination={false}
                dataSource={tableData}
                rowClassName={""}
                style={{ height: "calc(100vh - 156px)" }}
                className="rounded-md h-inherit"
                locale={{
                emptyText: (
                    <Empty
                    className="flex flex-col justify-center items-center"
                    description="No Data Found"
                    ></Empty>
                ),
                }}
            />
            </ConfigProvider>
        </div>
    );
};

export default CommonPharmacyApprovalDashboard;
