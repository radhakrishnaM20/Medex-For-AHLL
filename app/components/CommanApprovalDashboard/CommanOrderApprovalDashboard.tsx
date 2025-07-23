
/* eslint-disable @next/next/no-img-element */
//@ts-nocheck
import React from "react";
import Router from "next/router";
import { useEffect, useState, useRef, useReducer } from "react";
import { useAppSelector } from "../../redux/hooks";
import { useRouter } from "next/router";
import { addDays } from "date-fns";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import useDebounce from "../../hooks/useDebounce";
import { Badge, Button, DatePicker, Input, Pagination, PaginationProps, Select, TableProps, Tooltip } from "antd";
import DataTable from "../../common/DataTable/DataTableComponent";
import { SearchIcon, XIcon } from "@heroicons/react/outline";
import { disableFutureDates, formatUnixToDDMMYYYYWithTime, getDirtyValues } from "../../utilities/commons";

import {
    ApprovalType,
    MedexOrderStatus,
    medexOrderStatusDisplayName,
    MedexOrderType,
    medexOrderTypeDisplayName,
} from "../../models/MedexOrder";
import Loader from "../Billing/Loader";
import ordersService from "../../services/orders.service";
import "antd/dist/antd.css";
import AlertMesseages from "../Billing/AlertMesseages";
import { PREFERENCE_TYPES } from "../../constants";
import NotAuthorized from "../NotAuthorized/notAuthorized";

import 'moment-timezone';

const { RangePicker } = DatePicker;

const moment = require("moment");
const filters = {
    dateRange: [moment().startOf("day"), moment().endOf("day")],
    selectType: null,
};
const approvalOptions = [
    { label: "Orders Approval", value: "Orders Approval", color: "#22c55e" },
    { label: "Discount Approval", value: "Discount Approval", color: "#3b82f6" },
    { label: "Value Transfer Approval", value: "Value Transfer Approval", color: "#3b82f1" }
];
const statusOptions = [
    { label: "Pending", value: "Pending", color: "#22c55e" },
    { label: "Approved", value: "Approved", color: "#3b82f6" },
    { label: "Rejected", value: "Rejected", color: "#3b82f1" }
];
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


function CommanOrderApprovalDashboard() {
    const router = useRouter();
    let billStatus: any;
    if (router?.route == "/billing/openBill") {
        billStatus = MedexOrderStatus.OPEN;
    }

    // Default date range - Last week
    const DEFAULT_DATE_RANGE: any = [
        moment.tz("Asia/Kolkata").startOf('day'),
        moment.tz("Asia/Kolkata").endOf('day')
    ];
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [postPerPage, setPostPerPage] = useState(10);
    const [approvalType, setApprovalType] = useState("");
    const [orderStatus, setOrderStatus] = useState("");
    const [patientName, setPatientName] = useState("");
    const [rawApprovals, setRawApprovals] = useState<any[]>([]);
    const [leadsList, setLeadsList] = useState<any[]>([]);
    const [approvalListOrders, setApprovalListOrders] = useState<any>();
    const [datePanel, setDatePanel] = useState<boolean>(false);
    const [filterState, filterDispatch] = useReducer(
        FilterModeForDataReducer,
        filters
    );
    const [paginationState, paginationDispatch] = useReducer(
        paginationReducerFn,
        paginationData
    );
    const [alertMessage, setAlertMessage] = useState("");
    const [user, setUser] = useState(true);
    const [open, setOpen] = useState(false)
    const [dateFilters, setDateFilters] = useState<any>({
        from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
        to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix()
    });

    const [selectedDateRanges, setSelectedDateRanges] =
        useState<any>(DEFAULT_DATE_RANGE);
    const [openCalendar, setOpenCalendar] = useState<boolean>(false);

    const [state, setState] = useState([
        {
            startDate: new Date(),
            endDate: addDays(new Date(), 0),
            key: "selection",
        },
    ]);

    const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
    const userPreferences: any = useAppSelector(
        (state: any) => state.preferences
    );

    useEffect(() => {
        if (userPreferences) {
            getAhllAppScopes();
        }

    }, [userPreferences]);


    const getAhllAppScopes = async () => {

        if (userPreferences?.length > 0) {
            let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
            setOneHubUserPreferences(preferneces)
        }
    };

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


    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );

    const getData = async (fromDateFilter: any, toDateFilter: any) => {

        try {
            setLoading(true);
            const objFilter: any = {};
            let fromUnix;
            let passingToDate;
            let toUnix;
            fromUnix = moment(fromDateFilter).unix();
            if (!fromUnix) {
                passingToDate = moment(toDateFilter, "DD/MM/YYYY").unix();
                toUnix = passingToDate + 86399;
                fromUnix = moment(fromDateFilter).unix();
            } else {
                passingToDate = moment(toDateFilter, "DD/MM/YYYY").unix();
                toUnix = passingToDate + 86399;
            }
            if (dateFilters?.from) {
                objFilter['from'] = dateFilters?.from;
            }
            if (dateFilters?.to) {
                objFilter['to'] = dateFilters?.to;
            }

            if (approvalType && approvalType !== "") {
                objFilter['approvalType'] = approvalType;
            }
            if (orderStatus && orderStatus !== "") {
                objFilter['status'] = orderStatus;
            }
            if (patientName && patientName !== "") {
                objFilter['patientName'] = patientName;
            }
            if (currentPage) {
                objFilter['skip'] = (currentPage - 1) * postPerPage;
            }
            if (postPerPage) {
                objFilter['limit'] = postPerPage;
            }

            const orderStatus = await ordersService.getAllApprovalList(objFilter);

            let response = convertResponseToTableObj(orderStatus?.data?.approvalList);
            setRawApprovals(orderStatus?.data?.approvalList || []);
            paginationDispatch({ type: "totalItems", value: orderStatus?.data?.count });
            setLoading(false);
            // setLeadsList(response);
            setApprovalListOrders([...response]);

        } catch (error: any) {
            // console.log(error.message);
        }
        setLoading(false);
    };


    const debouncedFetchProducts = useDebounce<any>(getData, 300);


    const statusChangeHandler = (e: any) => {
        setOrderStatus(e.target.value);
    }
    const approvalTypeChangeHandler = (e: any) => {
        setApprovalType(e.target.value);
    }
    const customerChangeHandler = (e: any) => {
        let SerchValue = e.target.value;
        setPatientName(() => SerchValue);
    }

    const getApprovalData = async () => {
        await getData();
    }

    const routeHandler = (contest) => {
        if (contest?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS) {
            Router.push({
                pathname: "../billing/BillCancelProgressPage/",
                query: { orderId: contest?.orderId, commanApproval: true },
            });
        } else if (contest?.status === MedexOrderStatus.DISCOUNT_PENDING) {
            Router.push({
                pathname: "/billing/discountApprovalPage",
                query: { orderId: contest?.orderId, commanApproval: true },
            });
        }
        else if (contest?.status === MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING) {
            Router.push({
                pathname: "../billing/valueTransferApprovalPage",
                query: { orderId: contest?.orderId, commanApproval: true },

            });
        }
        else if (contest?.status === MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS) {
            Router.push({
                pathname: "../billing/emiApproval",
                query: { orderId: contest?.orderId, commanApproval: true },
            });
        } else if (contest?.status === MedexOrderStatus.DEPOSITED) {
            Router.push({
                pathname: "../Deposits/depositCancelProgress/",
                query: { depositId: contest?.depositId },
            });
        }
        else if (contest?.status === MedexOrderStatus.POSTBILL_DISCOUNT) {
            if (MedexOrderType.RETAIL === contest?.orderType) {
                Router.push({
                    pathname: "/billing/postBillDiscountApprovalPage",
                    query: { orderId: contest?.orderId, commanApproval: true },
                });
            }
        }
        // else if (contest?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS) {
        //     Router.push({
        //         pathname: "../Deposits/depositCancelProgress/",
        //         query: { depositId: deposit?.depositId },
        //     });
        // }
        // else 
        // {
        //     Router.push({
        //         pathname: "../billing/BillCancelProgressPage/",
        //         query: { orderId: contest?.orderId },
        //     });
        // }

    };

    const showTrackApprovalsSlider = async (event: any) => {
        const getApprovalsList = await ordersService
            .getApprovalLog(event?.orderId)
            .then((res) => {
                setApprovalListOrders(res?.data?.approvalList);//changeLog
            });
        setShowApprovalsSlider(true);
    };

    function leadHeader() {
        return (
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
                        value={filterState.selectType}
                        allowClear
                        popupClassName="overflow-x-auto"
                        placeholder="Select Lead Status"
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
                        {statusOptions.map((item: any) => (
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
                    <Select
                        size="middle"
                        value={filterState.selectType}
                        allowClear
                        popupClassName="overflow-x-auto"
                        placeholder="Select Lead Status"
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
                        {approvalOptions.map((item: any) => (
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
        )
    }


    function handleChange(page: any, pageSize: any): void {
        const { dateRange, selectType } = filterState;
        let payload: any = {};
        if (getDirtyValues(filterState, filters)) {
            payload = {
                limit: pageSize,
                page: page,
                from: moment(dateRange[0]).startOf('day').unix(),
                to: moment(dateRange[1]).endOf('day').unix(),
                billType: selectType,
            };
        } else {
            payload = {
                from: moment(filters.dateRange[0]).startOf('day').unix(),
                to: moment(filters.dateRange[1]).endOf('day').unix(), page: page, limit: pageSize
            };
        }
        setLoading(true);
        debouncedFetchProducts(payload);
        paginationDispatch({ type: "currentPage", value: page });
        paginationDispatch({ type: "pageSize", value: pageSize });
    }

    const columns: TableProps<any>["columns"] = [
        {
            key: "key", title: "S. No", dataIndex: "key", fixed: "left", render(value, record, index) {
                return <div className="w-12">{value}</div>
            },
        },
        {
            key: "customerName", title: "Customer Name", dataIndex: "customerName", fixed: "left", render(value, record, index) {
                return <div className="w-40">{value}</div>
            },
        },
        {
            key: "patientUHID", title: "Patient UHID", dataIndex: "patientUHID", render(value, record, index) {
                return <div className="w-36">{value}</div>
            },
        },
        {
            key: "mobileNumber", title: "Mobile Number", dataIndex: "mobileNumber", render(value, record, index) {
                return <div className="w-32">{value}</div>
            },
        },
        {
            key: "emailId", title: "Email ID", dataIndex: "emailId", render(value, record, index) {
                return <div className="w-36">{value}</div>
            },
        },
        {
            key: "leadDoctor", title: "Lead Doctor", dataIndex: "leadDoctor", render(value, record, index) {
                return <div className="w-40">{value}</div>
            },
        },
        {
            key: "leadDate", title: "Lead Date and Time", dataIndex: "leadDate", render(value, record, index) {
                return <div className="w-44">{formatUnixToDDMMYYYYWithTime(value)}</div>
            },
        },
        {
            key: "leadSource", title: "Lead Source", dataIndex: "leadSource", render(value, record, index) {
                return <div className="w-44">{value}</div>
            },
        },
        {
            key: "status", title: "Status", dataIndex: "status", fixed: "right", render(value, record, index) {
                if (value === 'CREATED') {
                    return <Badge text={"Created"} color="green" className="bg-green-50 border-green-500 rounded-md px-2 border-2" />;
                }
                return <Badge text={"Converted"} color="blue" className="bg-blue-50 border-blue-500 rounded-md px-2 border-2" />;
            },
        },
        {
            key: "leadId", title: "Actions", dataIndex: "leadId", fixed: "right", render(value, record, index) {
                function showLeadInfo() {
                    setShowModal(true);
                    const leadInfo = rawLeads.find((item: any) => item.leadId === value);
                    setViewLead(leadInfo);
                }

                return <Button onClick={() => showLeadInfo()} className="bg-purple-50 border-purple-500 rounded-md text-purple-500 font-semibold">View</Button>
            },
        },
    ];

    // side-effects
    useEffect(() => {
        debouncedFetchProducts({ from: moment(filters.dateRange[0]).startOf('day').unix(), to: moment(filters.dateRange[1]).endOf('day').unix(), limit: paginationState.pageSize, page: paginationState.currentPage });
    }, []);


    const showTotal: PaginationProps["showTotal"] = (total: number) => `Total ${total} items`;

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
    return (
        <>
            <div className="m-2 p-2 bg-white shadow-md rounded-md">
                <DataTable title={leadHeader} footer={footer} dataSource={approvalListOrders} loading={loading} rowKey={"leadId"} scrollY={500} emptyText="No Approvals Data Found" columns={columns} />
            </div>
        </>
    );
}

export default CommanOrderApprovalDashboard;
function isFloat(num: number) {
    return typeof num === "number" && !Number.isInteger(num)
}
