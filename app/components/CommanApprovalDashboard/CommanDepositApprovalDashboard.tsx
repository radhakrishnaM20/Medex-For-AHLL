
/* eslint-disable @next/next/no-img-element */
//@ts-nocheck
import React from "react";
import Router from "next/router";
import { useEffect, useState } from "react";
import Pagination from "../Billing/Pagination";
import { useAppSelector } from "../../redux/hooks";
import { paginateIndex } from "../Billing/ReUsableFunctions";
import { useRouter } from "next/router";
import { addDays } from "date-fns";
import { DateRangePicker } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import Fuse from "fuse.js";
import { dateNew } from "../Billing/ReUsableFunctions";
import {
    MedexOrderStatus,
    medexOrderStatusDisplayName,
    MedexOrderType,
    medexOrderTypeDisplayName,
    ApprovalType
} from "../../models/MedexOrder";
import Loader from "../Billing/Loader";
import ordersService from "../../services/orders.service";
import "antd/dist/antd.css";
import { DatePicker, Button } from "antd";
import AlertMesseages from "../Billing/AlertMesseages";
import { PREFERENCE_TYPES } from "../../constants";
import NotAuthorized from "../NotAuthorized/notAuthorized";
// import { content } from "pdfkit/js/page";

const { RangePicker } = DatePicker;

const moment = require("moment");

function CommanDepositApprovalDashboard() {
    const router = useRouter();
    let billStatus: any;
    if (router?.route == "/billing/openBill") {
        billStatus = MedexOrderStatus.OPEN;
    }

    // Default date range - Last week
    const DEFAULT_DATE_RANGE: any = [
        moment().subtract(6, "d").startOf("day"),
        moment().endOf("day")
    ];
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [postPerPage, setPostPerPage] = useState(10);
    const [gettingData, setGettingData] = useState<any>([]);
    const [facilityID, setFacilityID] = useState("");
    const [orderDataByFilter, setOrderDataByFilter] = useState([]);
    const [orderDate, setOrderDate] = useState("");
    const [orderStatus, setOrderStatus] = useState("");
    const [patientName, setPatientName] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [allDataFromStatus, setAllDataFromStatus] = useState([]);
    const [updatedFilterByUser, setUpdatedFilterByUser] = useState([]);
    const [getDataFromDates, setGetDataFromDates] = useState([]);
    const [storeAllData, setStoreAllData] = useState([]);
    const [displayDatePicker, setDisplayDatePicker] = useState(false);
    const [disablePrevious, setDisablePrevious] = useState(false);
    const [disableNext, setDisableNext] = useState(false);
    const [showApprovalsSlider, setShowApprovalsSlider] = useState(false);
    const [updatedFilterDataFromStatus, setUpdatedFilterDataFromStatus] = useState([])
    const [approvalListOrders, setApprovalListOrders] = useState<any>();
    const [statusByNameEnable, setStatusByName] = useState(false);
    const [filertDataByUserAndStatus, setFilterDataByUserAndStatus] = useState(false)
    const [alertMessage, setAlertMessage] = useState("");
    const [user, setUser] = useState(true);
    const [open, setOpen] = useState(false)
    const [dateFilters, setDateFilters] = useState<any>({
        from: DEFAULT_DATE_RANGE[0].unix(),
        to: DEFAULT_DATE_RANGE[1].unix(),
    });
    let facilityName = "";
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
    const [fromDateFilter, setFromDateFilter] = useState(
        state?.[0]?.startDate.toLocaleDateString()
    );
    const [toDateFilter, setToDateFilter] = useState(
        addDays(state?.[0]?.endDate, 0).toLocaleDateString()
    );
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

    const [userCreatedBy, setUserCreatedBy] = useState("")

    const selectionRange = {
        startDate: new Date(),
        endDate: new Date(),
        key: "selection",
    };
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );


    //==================================converting ist to yyyy-mm-dd===========================

    const getData = async (fromDateFilter: any, toDateFilter: any) => {
        setLoading(true);
        setOrderDataByFilter([]);
        setStoreAllData([])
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
        //    let  approvalType : "deposit_approval"
        // let schemaData = `from=${dateFilters?.from}&&to=${dateFilters?.to}&&approvalType=${ApprovalType.DEPOSIT_APPROVAL}`
        //    console.log("schemaDataschemaDataschemaDataschemaData",schemaData)
        const orderStatus = await ordersService.getCommanApprovalsList(dateFilters?.from, dateFilters?.to, ApprovalType?.DEPOSIT_APPROVAL);
        console.log("orderStatusorderStatusorderStatusorderStatusorderStatus11111", orderStatus)
        setOrderDataByFilter(orderStatus?.data?.approvalList);
        setGetDataFromDates(orderStatus?.data?.approvalList);
        setStoreAllData(orderStatus?.data?.approvalList);
        try {
            setLoading(true);
            setLoading(false);
        } catch (error: any) {
            console.log(error.message);
        }
        setLoading(false);
    };



    const paginationOrder = (e: any) => {
        let val = e.target.value;
        setPostPerPage(val);
    };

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
            getData(dateFilters);
        }
    }, [
        loggedInUser?.facilites?.facilityId
            ? loggedInUser?.facilites?.facilityId
            : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        dateFilters,
    ]);

    /*====================== Pagination Number Logic method Starts   ====================== */
    // Re usable Pagination code in ServiceByStatus Component this paginateIndex Function coming from ServieByStatus Component
    const currentPost = 0
    paginateIndex(
        currentPage,
        postPerPage,
        orderDataByFilter
    );
    const paginate = (pageNumber: number) => {
        setCurrentPage(pageNumber),
            setDisablePrevious(false),
            setDisableNext(false),
            pageNumber * postPerPage >= orderDataByFilter?.length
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

    /*====================== Pagination Number Logic method Ends   ====================== */

    //==============================filtering order by date ==================================
    const getFromDate = (item) => {
        setState([item.selection]);
        let fromDate = item?.selection?.startDate.toLocaleDateString();
        let toDate = item?.selection?.endDate.toLocaleDateString();

        setFromDateFilter(fromDate);
        setToDateFilter(toDate);
        setDisplayDatePicker(false);
    };

    const filterOrderByStatus = (e: any) => {
        setOrderStatus(e.target.value);

        const createdBy = user ? loggedInUser?.resourceId : null;
        let tempOrderData = storeAllData;

        if (!patientName && e.target.value !== 'none') {
            tempOrderData = storeAllData.filter(order =>
                order.status === e.target.value &&
                (createdBy === null || order.metaInfo.createdBy === createdBy)
            );
        }



        if (patientName) {
            const usingFuse = new Fuse(tempOrderData, {
                // useExtendedSearch: true,
                keys: BillingKeys,
            });
            let result = usingFuse.search(`^${patientName}`).map(search => search.item);
            if (createdBy !== null) {
                result = result.filter(order => order.metaInfo.createdBy === createdBy);
            }
            tempOrderData = result;
        }

        if (e.target.value !== 'none' && tempOrderData !== storeAllData) {
            tempOrderData = tempOrderData.filter(order => order.status === e.target.value);
        }
        setOrderDataByFilter(tempOrderData);
    };




    const BillingKeys = [
        "customerInfo.fullName",
        "customerInfo.phone",
        "customerInfo.email",
        "customerInfo.appUserDisplayId",
        "orderDisplayId",
        "orderBillId"
    ];

    const filterOrderByName = (e: any) => {
        let filterSearchKeys = BillingKeys;

        let tempOrdersArray = storeAllData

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
        }


        else if (user && !orderStatus && e.target.value.length) {

            let dddd = tempOrdersArray.filter(
                (order: any) => order?.metaInfo?.createdBy !== loggedInUser?.resourceId
            );
        }
        else if (!user && !orderStatus && e.target.value.length) {

            let dddd = tempOrdersArray.filter(
                (order: any) => order?.metaInfo?.createdBy
            );
        }


        if (BillingKeys?.length) {
            filterSearchKeys = BillingKeys;
        }
        setPatientName(e.target.value);

        const usingFuse = new Fuse(tempOrdersArray, {
            keys: filterSearchKeys,
            includeMatches: true,
            shouldSort: true,
            includeScore: true,
            threshold: 0.6,
            location: 0,
            distance: 100,
            minMatchCharLength: 4,
        });

        let result: any = usingFuse.search(`^${e.target.value}`).map((search) => search.item);
        paginate(1);
        setOrderDataByFilter(
            result.length ? result : storeAllData.length ? storeAllData : null
        );
    };







    useEffect(() => {
        filterByUser(user)
    }, [storeAllData.length, allDataFromStatus.length])

    const filterByUser = (e: any) => {
        let dataFilter = storeAllData;
        let filteredData = [];

        if (e) {
            setUser(e);

            if (orderStatus.length && patientName == '') {

                filteredData = dataFilter.filter(
                    (order: any) =>
                        order.metaInfo.createdBy === loggedInUser?.resourceId &&
                        order.status === orderStatus
                );
            }

            else if (orderStatus.length && patientName.length) {

                filteredData = dataFilter.filter(
                    (order: any) => order.status === orderStatus
                        && order.metaInfo.createdBy === loggedInUser?.resourceId

                );
                const usingFuse = new Fuse(filteredData, {
                    // useExtendedSearch: true,
                    keys: BillingKeys,
                });

                const result = usingFuse.search(patientName).map((search) => search.item);
                paginate(1);
                filteredData = result;
                setUser(e)
                setOrderDataByFilter(result);
            }
            else if (patientName && !orderStatus) {

                filteredData = dataFilter.filter(
                    (order: any) =>
                        order.metaInfo.createdBy === loggedInUser?.resourceId &&
                        order.patientName === patientName
                );
            }

            else {

                filteredData = dataFilter?.filter(
                    (order: any) => order?.metaInfo?.createdBy === loggedInUser?.resourceId
                );
                setUpdatedFilterDataFromStatus(filteredData)
            }
        } else {

            if (orderStatus?.length && patientName == '') {

                filteredData = dataFilter?.filter(
                    (order: any) => order?.status === orderStatus
                );
            }
            else if (orderStatus?.length && patientName) {

                filteredData = dataFilter.filter(
                    (order: any) => order?.status === orderStatus && order?.metaInfo?.createdBy
                );
                const usingFuse = new Fuse(filteredData, {
                    // useExtendedSearch: true,
                    keys: BillingKeys,
                });

                const result = usingFuse.search(patientName).map((search) => search?.item);
                paginate(1);
                filteredData = result;
                setUser(e)
                setOrderDataByFilter(result);
            }
            else {
                filteredData = dataFilter;
            }
            setUser(false);
        }

        setOrderDataByFilter(filteredData);
    };


    //====================================clearing the filter ===============================
    const clearFilter = () => {
        setOrderDataByFilter([]);
        setOrderStatus("none");
        setPatientName("");
        setPhoneNumber("");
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

    const routeHandler = (deposit) => {

        Router.push({
            pathname: "../Deposits/depositCancelProgress/",
            query: { depositId: deposit?.depositId ,commanApproval: true},
        });

        // else 
        // {
        //     Router.push({
        //         pathname: "../billing/BillCancelProgressPage/",
        //         query: { orderId: contest?.orderId },
        //     });
        // }

    };

    const onDateChange = (dates: any, dateStrings: any) => {
        setOrderStatus("")
        setPatientName("")
        setSelectedDateRanges(dates);
        // remove filter and close calendar if there were no dates selected
        if (!dates) {
            setOpenCalendar(false);
            setDateFilters({});
        }
    };
    const onDaterangeCancel = () => {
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

    // dates -> [Moment, Moment],  dateStrings: [string, string]
    const addDateFilter = () => {
        const dates = selectedDateRanges;
        if (dates && dates.length === 2) {
            const dateFilters = {
                from: dates[0].startOf("day").unix(),
                to: dates[1].endOf("day").unix(),
            };
            setDateFilters(dateFilters);
        } else {
            setDateFilters({});
        }
        setOpenCalendar(false);
    };

    const showTrackApprovalsSlider = async (event: any) => {
        const getApprovalsList = await ordersService
            .getApprovalLog(event?.orderId)
            .then((res) => {
                setApprovalListOrders(res?.data?.approvalList?.changeLog);
            });
        setShowApprovalsSlider(true);
    };
    console.log("check date", moment().subtract(1, "day"))

    return (
        <>
            <div className="-mt-6 h-screen">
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
                                disabledDate={(current) => current?.isAfter(moment())}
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

                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                                Filter By Status
                            </label>
                            <select
                                onChange={(e) => filterOrderByStatus(e)}
                                className="max-w-sm h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                value={orderStatus}
                            >
                                {" "}
                                <option value="none">Select All</option>
                                <option value={MedexOrderStatus.OPEN}>Open</option>
                                <option value={MedexOrderStatus.PENDING}>Pending</option>
                                <option value={MedexOrderStatus.CANCELLATION_IN_PROGRESS}>
                                    Cancellation In Progress
                                </option>
                                <option value={MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS}>EMI Approval</option>
                                <option value={MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER}>
                                    Cancelled With ValueTransfer
                                </option>
                                <option value={MedexOrderStatus.DISCOUNT_PENDING}>
                                    Discount In Progress
                                </option>
                                <option value={MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING}>
                                    Value Transfer In Progress
                                </option>
                                {/* <option value="Cancellation_Request_Rejected">
                  Cancellation Rejected
                </option> */}
                                <option value={MedexOrderStatus.CANCELLED}>Cancelled</option>
                                <option value={MedexOrderStatus.CLOSED}>Closed</option>
                            </select>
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
                                totalPosts={orderDataByFilter?.length}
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
                {oneHubUserPreferences?.preferenceInfo?.billing?.billingDashboard?.isBillingDashboardEnable ?

                    <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
                        <div className="py-2 align-middle sm:px-6 lg:px-8">
                            <div className="overflow-x-auto h[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                S.No
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Deposit No
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Customer Name
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Mobile Number
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Service Amount
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Balance Deposit Amount
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Deposit Status
                                            </th>

                                            <th
                                                colSpan={3}
                                                className="px-6 py-3 text-left text-xs font-large text-gray-500 uppercase tracking-wider"
                                            >
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {loading && (
                                            <tr>
                                                <h1 className="m-4"> Loading...</h1>
                                                <td>
                                                    <Loader />
                                                </td>
                                            </tr>
                                        )}
                                        {/* {depositsToBeCancelled?.data?.getOrders?.map((deposists : any, idx : any)) => ( */}
                                        {currentPostInPage.length ? (
                                            currentPostInPage.map((deposit: any, idx: any) => (
                                                <tr key={idx}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {(currentPage - 1) * postPerPage + (idx + 1)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {deposit?.depositDisplayId}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {deposit?.customerInfo?.fullName}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {deposit?.customerInfo?.phone}
                                                    </td>

                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {deposit?.convertToOrder?.[0]?.netValue ?
                                                            isFloat(deposit?.convertToOrder?.[0]?.netValue)
                                                                ? deposit?.convertToOrder?.[0]?.netValue
                                                                : deposit?.convertToOrder?.[0]?.netValue + '.00' : isFloat(deposit?.totalAmount)
                                                                ? deposit?.totalAmount
                                                                : deposit?.totalAmount + '.00'}

                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {isFloat(deposit?.availableAmount)
                                                            ? deposit?.availableAmount
                                                            : deposit?.availableAmount + '.00'}
                                                    </td>

                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        <p
                                                            className={
                                                                deposit?.depositStatus ===
                                                                    MedexOrderStatus.CANCELLATION_IN_PROGRESS
                                                                    ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                                                    : "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
                                                            }
                                                        >
                                                            {medexOrderStatusDisplayName(deposit?.depositStatus)}
                                                        </p>{" "}
                                                    </td>
                                                    <td
                                                        className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                                                        onClick={() => {
                                                            routeHandler(deposit);
                                                        }}
                                                    >
                                                        <div
                                                            className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                                            data-tip="Deposits"
                                                        >
                                                            <a
                                                                href="#"
                                                                className="text-indigo-600 hover:text-indigo-900"
                                                            >
                                                                <svg
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                    className="h-6 w-6"
                                                                    fill="none"
                                                                    viewBox="0 0 24 24"
                                                                    stroke="currentColor"
                                                                >
                                                                    <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                </svg>
                                                            </a>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <div className="items-center justify-between">
                                                <h2 className="px-6 py-4 text-sm font-medium text-500 text-center">
                                                    No Data Found
                                                </h2>
                                            </div>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                    : <NotAuthorized />}
                <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />

            </div>
        </>
    );
}

export default CommanDepositApprovalDashboard;
function isFloat(num: number) {
    return typeof num === "number" && !Number.isInteger(num)
}
