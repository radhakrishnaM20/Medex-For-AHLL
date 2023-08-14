import React from "react";
import { useEffect, useState } from "react";
import Pagination from "../Billing/Pagination";
import { useAppSelector } from "../../redux/hooks";
import { paginateIndex } from "../Billing/ReUsableFunctions";
import { useRouter } from "next/router";
import { addDays } from "date-fns";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import Fuse from "fuse.js";
import { dateNew } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import creditNoteService from "../../services/creditNote.service";
import "antd/dist/antd.css";
import { DatePicker, Button } from "antd";
import AlertMesseages from "../Billing/AlertMesseages";
import { Printer } from "heroicons-react";
import { MedexOrderType, OrderType, RefundMode } from "../../models/MedexOrder";
import RefundModel from "./RefundModel";
const { RangePicker } = DatePicker;
const moment = require("moment");

const RefundDashboard = () => {

    const exchangeToken = localStorage.getItem("exchangeToken");
    const router = useRouter();
    // Default date range - Last week
    const DEFAULT_DATE_RANGE: any = [
        moment().subtract(0, "d").startOf("day"),
        moment().endOf("day"),
    ];
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [postPerPage, setPostPerPage] = useState(10);
    const [orderDataByFilter, setOrderDataByFilter] = useState([]);
    const [orderStatus, setOrderStatus] = useState("");
    const [patientName, setPatientName] = useState("");
    const [allDataFromStatus, setAllDataFromStatus] = useState([]);
    const [storeAllData, setStoreAllData] = useState([]);
    const [disablePrevious, setDisablePrevious] = useState(false);
    const [disableNext, setDisableNext] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [user, setUser] = useState(true);
    const [open, setOpen] = useState(false)
    const [dateFilters, setDateFilters] = useState<any>({
        from: DEFAULT_DATE_RANGE[0].unix(),
        to: DEFAULT_DATE_RANGE[1].unix(),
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

    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );

    console.log("loggedInUser", loggedInUser)


    let filters: any = {};
    const getData = async (fromDateFilter: any, toDateFilter: any) => {
        setLoading(true);
        setOrderDataByFilter(() => []);
        setStoreAllData(() => []);
        setCurrentPage(() => 1);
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

        filters['facilityId'] = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
        filters['from'] = dateFilters?.from;
        filters['to'] = dateFilters?.to;
        console.log(filters, "filtersfiltersfiltersfilters");
        const orderStatus = await creditNoteService.creditNoteList(filters);
        // console.log(orderStatus, `orderStatusorderStatus`);
        setOrderDataByFilter(() => orderStatus?.data?.CreditNote);
        console.log("creditNote Data", orderStatus?.data?.CreditNote);
        setStoreAllData(() => orderStatus?.data?.CreditNote);
        try {
            setLoading(true);
            setLoading(false);
        } catch (error: any) {
            console.log(error.message);
        }
        setLoading(false);
    };


    console.log("storeAllData", storeAllData)
    const mapOrderDate = (orderDate: any) => {
        let ts: any = orderDate;

        let ts_ms = ts * 1000;

        let date_ob = new Date(ts_ms);

        let year = date_ob.getFullYear();

        let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

        let date = ("0" + date_ob.getDate()).slice(-2);

        let dateg = year + "-" + month + "-" + date;
        return dateg;
    };

    useEffect(() => {
        if (
            dateFilters && loggedInUser?.facilites?.facilityId
                ? loggedInUser?.facilites?.facilityId
                : loggedInUser?.decodedTokenInfo?.facility?.facilityId
        ) {
            getData(dateFilters?.from, dateFilters?.to);
        }
    }, [
        loggedInUser?.facilites?.facilityId
            ? loggedInUser?.facilites?.facilityId
            : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        dateFilters,
    ]);
    const currentPost = paginateIndex(
        currentPage,
        postPerPage,
        orderDataByFilter
    );
    const paginate = (pageNumber: number) => {
        setCurrentPage(pageNumber),
            setDisablePrevious(false),
            setDisableNext(false),
            pageNumber * postPerPage >= orderDataByFilter.length
                ? setDisableNext(true)
                : setDisableNext(false),
            pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
    };

    let indexOfLastPost = currentPage * postPerPage;
    let indexOfFirstPost = indexOfLastPost - postPerPage;
    let currentPostInPage = orderDataByFilter?.slice(
        indexOfFirstPost,
        indexOfLastPost
    );
    const clearFilter = () => {
        setOrderDataByFilter([]);
        setOrderStatus("none");
        setPatientName("");
        // setPhoneNumber("");
        setUser(false)
        // getData(fromDateFilter, toDateFilter);
        setAllDataFromStatus([]);
        setCurrentPage(1);
        setDateFilters(
            {
                from: DEFAULT_DATE_RANGE[0].unix(),
                to: DEFAULT_DATE_RANGE[1].unix(),
            }
        )
        setSelectedDateRanges(
            DEFAULT_DATE_RANGE
        );
    };
    const onDateChange = (dates: any, dateStrings: any) => {
        setOrderStatus("")
        setPatientName("")
        console.log("onDatechange.........");
        console.log({ dates });
        setSelectedDateRanges(dates);
        // remove filter and close calendar if there were no dates selected
        if (!dates) {
            console.log("Daterange filter removed");
            setOpenCalendar(false);
            setDateFilters({});
        }
    };
    const onDaterangeCancel = () => {
        console.log("Api last used date ranges:", dateFilters);
        setOpenCalendar(false);
        // setting api last used date ranges in calendar UI accordingly
        if (!dateFilters.from || !dateFilters.to) {
            setSelectedDateRanges(null);
        } else {
            setSelectedDateRanges([
                moment(dateFilters.from * 1000),
                moment(dateFilters.to * 1000),
            ]);
        }
    };


    const addDateFilter = () => {
        const dates = selectedDateRanges;
        if (dates && dates.length === 2) {
            // console.log({from : dates[0].startOf("day"), to: dates[1].endOf("day")})
            const dateFilters = {
                from: dates[0].startOf("day").unix(),
                to: dates[1].endOf("day").unix(),
            };
            setDateFilters(dateFilters);
        } else {
            console.log("Daterange filter removed");
            setDateFilters({});
        }
        setOpenCalendar(false);
    };
    const BillingKeys = [
        "customerInfo.fullName",
        "customerInfo.phone",
        "customerInfo.email",
        "customerInfo.appUserDisplayId",
        "creditNoteDisplayId",
    ];

    const filterOrderByName = (e: any) => {
        let filterSearchKeys = BillingKeys;

        let tempOrdersArray = storeAllData
        console.log(orderStatus, 'orderStatus in oreder')

        if (orderStatus.length || orderStatus === 'Select All') {
            // alert('coming in 1')
            if (orderStatus !== 'Select All') {
                tempOrdersArray = storeAllData?.filter((item: any) => {
                    if (item.status == orderStatus) {
                        return item
                    }
                })
            } else {
                tempOrdersArray = storeAllData
            }

        }

        if ((orderStatus.length || orderStatus === 'Select All') && user) {

            let ordersWithStatus = tempOrdersArray
            tempOrdersArray = ordersWithStatus.filter(
                (order: any) => order?.metaInfo?.createdBy === loggedInUser?.resourceId
            );
            console.log("temporderarray", tempOrdersArray)
        }
        else if (user && !orderStatus && e.target.value.length) {

            let dddd = tempOrdersArray.filter(
                (order: any) => order?.metaInfo?.createdBy !== loggedInUser?.resourceId
            );
            console.log("dddddd", dddd)
        }
        else if (!user && !orderStatus && e.target.value.length) {

            let dddd = tempOrdersArray.filter(
                (order: any) => order?.metaInfo?.createdBy
            );
            console.log("dddddd", dddd)
        }


        if (BillingKeys?.length) {
            filterSearchKeys = BillingKeys;
        }
        setPatientName(e.target.value);

        const usingFuse = new Fuse(tempOrdersArray, {
            // useExtendedSearch: true,
            keys: filterSearchKeys,
            includeMatches: true,
            shouldSort: true,
            includeScore: true,
            threshold: 0.6,
            location: 0,
            distance: 100,
            //  maxPatternLength: 32,
            minMatchCharLength: 4,
        });

        let result: any = usingFuse.search(`^${e.target.value}`).map((search) => search.item);
        paginate(1);
        console.log(result, 'result from fuse')
        setOrderDataByFilter(
            result.length ? result : storeAllData.length ? storeAllData : null
        );
    };
    const CreditNotePrintFun = (orderid: any, creditNoteId: any) => {
        window.open(`${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/refundedReceiptPDF?creditNoteId=${creditNoteId}&authToken=${exchangeToken}&creditNoteDownload=true`);
    };
    const routeHandler = (contest: any) => {
        console.log("1111112323232323232332", contest)
        if (contest?.creditNoteId) {
            router.push({
                pathname: "../refundDashboard/refundModel",
                query: { creditNoteId: contest?.creditNoteId },
            });
        }

    }
    return (
        <>
            <div className="overflow-hidden">
                <div className="p-4 pt-8 bg-surface pb-4">
                    <div className="flex">
                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                            <label className="block text-gray-700 text-sm font-bold mb-2">
                                Filter By Date
                            </label>

                            <RangePicker
                                className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
                                ranges={{
                                    Today: [moment().startOf("day"), moment().endOf("day")],
                                    "Last Week": [
                                        moment().subtract(6, "d").startOf("day"),
                                        moment().endOf("day"),
                                    ],
                                    "This Month": [
                                        moment().startOf("month"),
                                        moment().endOf("month"),
                                    ],
                                }}
                                open={openCalendar}
                                onChange={onDateChange}
                                disabledDate={(current) => current?.isAfter(moment().subtract(1, "day"))}
                                onOpenChange={(value: boolean) => {
                                    console.log({ value });
                                    value && setOpenCalendar(true);
                                }}
                                value={selectedDateRanges}
                                renderExtraFooter={() => {
                                    return (
                                        <>
                                            <Button
                                                type="primary"
                                                size={"small"}
                                                className="float-right mt-2"
                                                onClick={addDateFilter}
                                            >
                                                Ok
                                            </Button>
                                            <Button
                                                type="default"
                                                size={"small"}
                                                className="float-right mt-2 mr-2"
                                                onClick={onDaterangeCancel}
                                            >
                                                Cancel
                                            </Button>
                                        </>
                                    );
                                }}
                            />

                        </div>

                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
                            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                                Filter By Customer
                            </label>
                            <input
                                placeholder="Name/PhoneNo/CreditNoteNo"
                                value={patientName}
                                className="max-w-sm w-56 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                onChange={(e) => filterOrderByName(e)}
                                type="text"
                            />
                        </div>

                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
                            {/* <label className="block text-gray-700 text-sm font-bold mb-2">Reset Filters</label> */}
                            <button
                                onClick={clearFilter}
                                className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                            >
                                Reset Filters
                            </button>

                        </div>
                    </div>
                </div>

                <div className="p-4  mt-89 pb-4">
                    {orderDataByFilter?.length >= 10 ? (
                        <div className="items-end ">
                            <Pagination
                                postPerPage={postPerPage}
                                totalPosts={orderDataByFilter.length}
                                paginate={paginate}
                                currentPage={currentPage}
                                setCurrentPage={setCurrentPage}
                                disablePrevious={disablePrevious}
                                setDisablePrevious={setDisablePrevious}
                                disableNext={disableNext}
                                setDisableNext={setDisableNext}
                            />
                        </div>
                    ) : (
                        ""
                    )}
                </div>
                <div className="px-2 py-5 sm:px-3 -mt-4">
                    <div
                        className="-my-2 -mx-3 overflow-x-auto"
                        style={{ maxHeight: "800px" }}
                    >
                        <div className="inline-block min-w-full py-2 align-middle md:px-1">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="w-full bg-gray-100">
                                        <tr className="">
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                S.No
                                            </th>

                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                CreditNote No
                                            </th>
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Bill No
                                            </th>
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                CreditNote Date
                                            </th>

                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Customer Name
                                            </th>
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Mobile NO
                                            </th>
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Amount
                                            </th>
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Order Type
                                            </th>
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Status
                                            </th>

                                            <th
                                                colSpan={3}
                                                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="bg-onPrimary divide-y divide-gray-200">
                                        {loading && (
                                            <tr>
                                                <td>
                                                    <Loader />
                                                </td>
                                            </tr>
                                        )}
                                        {currentPostInPage?.length
                                            ? currentPostInPage.map((contest: any, idx: any) => (
                                                <tr key={idx}>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {(currentPage - 1) * postPerPage + (idx + 1)}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {contest?.creditNoteDisplayId ? contest?.creditNoteDisplayId : "--"}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {contest?.refBillId ? contest?.refBillId : "--"}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {contest?.createdAt
                                                            ?
                                                            dateNew(contest?.createdAt)
                                                            : ""}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                                                        {contest?.customerInfo?.fullName}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                                                        {contest?.customerInfo?.phone}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                                                        {isFloat(contest?.creditAmount)
                                                            ? Number(contest?.creditAmount).toFixed(2)
                                                            : Number(contest?.creditAmount) + '.00'}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500 capitalize">
                                                        {contest?.orderId ? contest?.orderType === "corporate_agreement" ? OrderType?.CORPORATE_AGREEMENT : OrderType?.RETAIL : contest?.depositId ? 'Deposit Service' : contest?.patientDepositId ? 'UHID Deposit' : null}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 capitalize">
                                                        {contest?.status}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium"
                                                    >

                                                        <div className="flex">

                                                            <div
                                                                className="space-x-3 space-y-3"
                                                                onClick={() => {
                                                                    routeHandler(contest);
                                                                }}
                                                            >
                                                                <div
                                                                    className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                                                    data-tip="Bill Details"
                                                                >
                                                                    <a
                                                                        href="#"
                                                                        className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                                                                        title="Bill Details"
                                                                    >
                                                                        <svg
                                                                            xmlns="http://www.w3.org/2000/svg"
                                                                            className="h-6 w-6 hover:fill-slate-300 "
                                                                            fill="none"
                                                                            viewBox="0 0 24 24"
                                                                            stroke="currentColor"
                                                                        >
                                                                            <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                        </svg>
                                                                    </a>
                                                                </div>
                                                            </div>
                                                            {
                                                                contest?.refundedInfo?.length ?
                                                                    <div>
                                                                        <div className="space-x-3 space-y-3">
                                                                            <div
                                                                                className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                                                                data-tip="Print Receipt"
                                                                            >
                                                                                <Printer type="submit"
                                                                                    onClick={() =>
                                                                                        CreditNotePrintFun(contest?.orderId, contest?.creditNoteId)
                                                                                    }
                                                                                ></Printer>
                                                                            </div>
                                                                        </div>
                                                                    </div> : null
                                                            }
                                                        </div>

                                                    </td>
                                                </tr>
                                            ))
                                            : currentPost
                                                ? currentPost.map((contest: any, idx: any) => (
                                                    <tr key={idx}>
                                                        {console.log("open bill order list1", contest)}
                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                            {(currentPage - 1) * postPerPage + (idx + 1)}
                                                        </td>
                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                            {contest?.creditNoteDisplayId}
                                                        </td>
                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                            {contest?.createdAt
                                                                ? mapOrderDate(contest?.createdAt)
                                                                : ""}
                                                        </td>

                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-secondary-500">
                                                            {contest?.customerInfo?.fullName}
                                                        </td>
                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-secondary-500">
                                                            {contest?.customerInfo?.phone}
                                                        </td>
                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-secondary-500">
                                                            {isFloat(contest?.creditAmount)
                                                                ? Number(contest?.creditAmount).toFixed(2)
                                                                : Number(contest?.creditAmount) + '.00'}
                                                        </td>
                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-secondary-500">
                                                            {contest?.employerInfo?.employeeId ? OrderType?.CORPORATE_AGREEMENT : OrderType?.RETAIL}
                                                        </td>
                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-center text-sm text-secondary-500">
                                                            {contest?.status}
                                                        </td>
                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium"
                                                        >
                                                            <div className="flex">

                                                                <div
                                                                    className="space-x-3 space-y-3"
                                                                    onClick={() => {
                                                                        routeHandler(contest);
                                                                    }}
                                                                >
                                                                    <div
                                                                        className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                                                        data-tip="Bill Details"
                                                                    >
                                                                        <a
                                                                            href="#"
                                                                            className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                                                                            title="Bill Details"
                                                                        >
                                                                            <svg
                                                                                xmlns="http://www.w3.org/2000/svg"
                                                                                className="h-6 w-6 hover:fill-slate-300 "
                                                                                fill="none"
                                                                                viewBox="0 0 24 24"
                                                                                stroke="currentColor"
                                                                            >
                                                                                <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                            </svg>
                                                                        </a>
                                                                    </div>
                                                                </div>

                                                                {/* <div
                                                                className="space-x-3 space-y-3"
                                                            >
                                                                <div
                                                                    className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                                                    data-tip="Bill Details"
                                                                >
                                                                    
                                                                        <svg
                                                                            xmlns="http://www.w3.org/2000/svg"
                                                                            className="h-6 w-6 hover:fill-slate-300 "
                                                                            fill="none"
                                                                            viewBox="0 0 24 24"
                                                                            stroke="currentColor"
                                                                        >
                                                                            <RefundModel/>Refund
                                                                            <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                        </svg>
                                                                
                                                                </div>
                                                            </div> */}
                                                            </div>

                                                        </td>
                                                    </tr>
                                                ))
                                                : null}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
                <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />

            </div>
        </>
    );
}
export default RefundDashboard

function isFloat(num: number) {
    return typeof num === "number" && !Number.isInteger(num)
}