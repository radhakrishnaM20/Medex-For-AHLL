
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
    ApprovalType,
    MedexOrderStatus,
    medexOrderStatusDisplayName,
    MedexOrderType,
    medexOrderTypeDisplayName,
} from "../../models/MedexOrder";
import Loader from "../Billing/Loader";
import ordersService from "../../services/orders.service";
import "antd/dist/antd.css";
import { DatePicker, Button } from "antd";
import AlertMesseages from "../Billing/AlertMesseages";
import { PREFERENCE_TYPES } from "../../constants";
import NotAuthorized from "../NotAuthorized/notAuthorized";
// import { content } from "pdfkit/js/page";
import 'moment-timezone';

const { RangePicker } = DatePicker;

const moment = require("moment");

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
        from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
        to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix()
    });
    // console.log("dateFiltersdateFilters1", dateFilters)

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

        const orderStatus = await ordersService.getCommanApprovalsList(dateFilters?.from, dateFilters?.to);
        // console.log("orderStatusorderStatusorderStatusorderStatusorderStatus", orderStatus)
        setOrderDataByFilter([...orderStatus?.data?.approvalList]);
        setGetDataFromDates([...orderStatus?.data?.approvalList]);
        setStoreAllData([...orderStatus?.data?.approvalList]);
        try {
            setLoading(true);
            setLoading(false);
        } catch (error: any) {
            // console.log(error.message);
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

    useEffect(() => {

    }, [storeAllData, orderDataByFilter?.length, filertDataByUserAndStatus?.length,])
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

    // console.log(currentPostInPage, indexOfFirstPost, indexOfLastPost, orderDataByFilter, "indexOfLastPostindexOfLastPostindexOfLastPost")
    /*====================== Pagination Number Logic method Ends   ====================== */

    //==============================filtering order by date ==================================


    const filterOrderByStatus = (e: any) => {
        setOrderStatus(e.target.value);
        let tempOrderData = storeAllData;

        if ((patientName !== "none" && patientName !== "" && patientName !== null && patientName !== undefined) && e.target.value!=="none" ) {
            let tempOrderData = storeAllData?.filter(order => order?.status === e.target.value && (order?.customerInfo?.fullName?.toLowerCase().includes(patientName?.toLowerCase())
                || order?.customerInfo?.phone?.toLowerCase().includes(patientName?.toLowerCase())
                || order?.customerInfo?.email?.toLowerCase().includes(patientName?.toLowerCase())
                || order?.customerInfo?.appUserDisplayId?.toLowerCase().includes(patientName?.toLowerCase())
                || order?.orderBillId?.toLowerCase().includes(patientName?.toLowerCase())
                || order?.orderDisplayId === Number(patientName)
                || order?.visitDisplayId?.toLowerCase().includes(patientName?.toLowerCase()))
            );
            setOrderDataByFilter(tempOrderData);
            setFilterDataByUserAndStatus(tempOrderData);
        }
        else if ((patientName === "none" || patientName === "" || patientName === null || patientName === undefined) && e.target.value!=="none") {
            let tempOrderData = storeAllData?.filter(order => order?.status === e.target.value);
            setOrderDataByFilter(tempOrderData);
            setFilterDataByUserAndStatus(tempOrderData);
        }
        else if ((patientName !== "none" && patientName !== "" && patientName !== null && patientName !== undefined) && (e.target.value==="none" ||e.target.value===''||e.target.value===null||e.target.value===undefined)) {
            let tempOrderData = storeAllData?.filter(order => (order?.customerInfo?.fullName?.toLowerCase().includes(patientName?.toLowerCase())
                || order?.customerInfo?.phone?.toLowerCase().includes(patientName?.toLowerCase())
                || order?.customerInfo?.email?.toLowerCase().includes(patientName?.toLowerCase())
                || order?.customerInfo?.appUserDisplayId?.toLowerCase().includes(patientName?.toLowerCase())
                || order?.orderBillId?.toLowerCase().includes(patientName?.toLowerCase())
                || order?.orderDisplayId === Number(patientName)
                || order?.visitDisplayId?.toLowerCase().includes(patientName?.toLowerCase())));
            setOrderDataByFilter(tempOrderData);
            setFilterDataByUserAndStatus(tempOrderData);

        }
        else {
            setOrderDataByFilter(storeAllData);
        }

    };

    const filterOrderByName = (e: any) => {
        let SerchValue = e.target.value;
        setPatientName(() => SerchValue);
        
        if ((orderStatus !== "none" && orderStatus !== "" && orderStatus !== null && orderStatus !== undefined) && e.target.value.length > 0) {
            let tempOrderData = storeAllData?.filter(order => order?.status === orderStatus && (order?.customerInfo?.fullName?.toLowerCase().includes(e.target.value.toLowerCase())
                || order?.customerInfo?.phone?.toLowerCase().includes(e.target.value.toLowerCase())
                || order?.customerInfo?.email?.toLowerCase().includes(e.target.value.toLowerCase())
                || order?.customerInfo?.appUserDisplayId?.toLowerCase().includes(e.target.value.toLowerCase())
                || order?.orderBillId?.toLowerCase().includes(e.target.value.toLowerCase())
                || order?.orderDisplayId === Number(e?.target?.value)
                || order?.visitDisplayId?.toLowerCase().includes(e.target.value.toLowerCase()))
            );
            setOrderDataByFilter(tempOrderData);
            setFilterDataByUserAndStatus(tempOrderData);
          
        }
        else if ((orderStatus === "none" || orderStatus !== "" || orderStatus !== null || orderStatus !== undefined) && e.target.value?.length > 0) {
            let tempOrderData = storeAllData?.filter(order => (order?.customerInfo?.fullName?.toLowerCase().includes(e.target.value.toLowerCase())
                || order?.customerInfo?.phone?.toLowerCase().includes(e.target.value.toLowerCase())
                || order?.customerInfo?.email?.toLowerCase().includes(e.target.value.toLowerCase())
                || order?.customerInfo?.appUserDisplayId?.toLowerCase().includes(e.target.value.toLowerCase())
                || order?.orderBillId?.toLowerCase().includes(e.target.value.toLowerCase())
                || order?.orderDisplayId === Number(e?.target?.value)
                || order?.visitDisplayId?.toLowerCase().includes(e.target.value.toLowerCase()))
            );
            setOrderDataByFilter(tempOrderData);
            setFilterDataByUserAndStatus(tempOrderData);
        }
        else if ((orderStatus !== "none" && orderStatus !== "" && orderStatus !== null && orderStatus !== undefined) && e.target.value?.length === 0) {
            let tempOrderData = storeAllData?.filter(order => order?.status === orderStatus);
            setOrderDataByFilter(tempOrderData);
            setFilterDataByUserAndStatus(tempOrderData);
           
        }
        else {
            setOrderDataByFilter(storeAllData);
        }

    };


    const getFromDate = (item) => {
        setState([item.selection]);
        let fromDate = item?.selection?.startDate.toLocaleDateString();
        let toDate = item?.selection?.endDate.toLocaleDateString();

        setFromDateFilter(fromDate);
        setToDateFilter(toDate);
        setDisplayDatePicker(false);
    };





    const BillingKeys = [
        "customerInfo.fullName",
        "customerInfo.phone",
        "customerInfo.email",
        "customerInfo.appUserDisplayId",
        "orderDisplayId",
        "orderBillId"
    ];

    const filterOrderByName1 = (e: any) => {
        setPatientName(e.target.value)
        let filterSearchKeys = BillingKeys;

        let tempOrdersArray = storeAllData
        if (e.target.value) {
            setOrderDataByFilter(storeAllData)
        }
        else if (e.target.value.length > 0) {
            const usingFuse = new Fuse(storeAllData, {
                keys: filterSearchKeys,
                includeMatches: true,
                shouldSort: true,
                includeScore: true,
                threshold: 0.4,
                location: 0,
                distance: 100,
                minMatchCharLength: 2,
            });



            tempOrdersArray = usingFuse.search(`^${e.target.value}`).map((search) => search.item);
            setOrderDataByFilter(tempOrdersArray)
            // setFilterDataByUserAndStatus(tempOrdersArray)
            // console.log("tempOrdersArraytempOrdersArraytempOrdersArray", tempOrdersArray)
        } else if (orderStatus?.length > 0 && e.target.value?.length > 0) {

            const usingFuse = new Fuse(filertDataByUserAndStatus, {
                keys: filterSearchKeys,
                includeMatches: true,
                shouldSort: true,
                includeScore: true,
                threshold: 0.4,
                location: 0,
                distance: 100,
                minMatchCharLength: 2,
            });

            tempOrdersArray = usingFuse.search(`^${e.target.value}`).map((search) => search.item);
            setOrderDataByFilter(tempOrdersArray)

        }

        // if (orderStatus?.length > 0) {
        //     const usingFuse = new Fuse(filertDataByUserAndStatus, {
        //         // useExtendedSearch: true,
        //         keys: filterSearchKeys,
        //         includeMatches: true,
        //         shouldSort: true,
        //         includeScore: true,
        //         threshold: 0.6,
        //         location: 0,
        //         distance: 100,
        //         //  maxPatternLength: 32,
        //         minMatchCharLength: 2,
        //     });
        //     if (e.target.value?.length === 0) {
        //         alert("1")
        //         tempOrdersArray = usingFuse.search(`^${e.target.value}`).map((search) => search.item);
        //         setOrderDataByFilter(tempOrdersArray)
        //     } else if (e.target.value.length > 0 ) {
        //         alert("2")
        //         tempOrdersArray = usingFuse.search(`^${e.target.value}`).map((search) => search.item);
        //         setOrderDataByFilter(tempOrdersArray)
        //     }
        // }else{
        //     const usingFuse = new Fuse(tempOrdersArray, {
        //         keys: filterSearchKeys,
        //         includeMatches: true,
        //         shouldSort: true,
        //         includeScore: true,
        //         threshold: 0.6,
        //         location: 0,
        //         distance: 100,
        //         minMatchCharLength: 2,
        //     });
        //     if (e.target.value  > 0 ) {
        //         alert("1")
        //         tempOrdersArray = usingFuse.search(`^${e.target.value}`).map((search) => search.item);
        //         setOrderDataByFilter(tempOrdersArray)
        //     } else if (e.target.value.length > 0 && orderStatus?.length > 0) {
        //         alert("2")
        //         tempOrdersArray = usingFuse.search(`^${e.target.value}`).map((search) => search.item);
        //         setOrderDataByFilter(tempOrdersArray)
        //     }
        // }

        // if (BillingKeys?.length) {
        //     filterSearchKeys = BillingKeys;
        // }
        // setPatientName(e.target.value);

        // const usingFuse = new Fuse(tempOrdersArray, {
        //     // useExtendedSearch: true,
        //     keys: filterSearchKeys,
        //     includeMatches: true,
        //     shouldSort: true,
        //     includeScore: true,
        //     threshold: 0.6,
        //     location: 0,
        //     distance: 100,
        //     //  maxPatternLength: 32,
        //     minMatchCharLength: 2,
        // });

        // let result: any = usingFuse.search(`^${e.target.value}`).map((search) => search.item);
        // paginate(1);
        // setOrderDataByFilter(
        //     result.length ? result : storeAllData.length ? storeAllData : null
        // );
    };

    const filterOrderByName2 = (e: any) => {
        setPatientName(e.target.value);

        let filterSearchKeys = BillingKeys;
        let tempOrdersArray = storeAllData;

        if (e.target.value.length > 0) {
            const usingFuse = new Fuse(tempOrdersArray, {
                keys: filterSearchKeys,
                includeMatches: true,
                shouldSort: true,
                includeScore: true,
                threshold: 0.4,
                location: 0,
                distance: 100,
                minMatchCharLength: 2,
            });

            tempOrdersArray = usingFuse.search(`^${e.target.value}`).map((search) => search.item);
            // console.log("tempOrdersArray", tempOrdersArray)
            setOrderDataByFilter(tempOrdersArray);
        } else if (e.target.value.length > 0 && orderStatus?.length > 0) {
            tempOrderData.filter(order => order.status === e.target.value);
            setOrderDataByFilter(tempOrderData)
        }
        else {
            setOrderDataByFilter(storeAllData);
        }
    }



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
                from: moment.unix(dates[0] / 1000).tz('Asia/Kolkata').startOf('day').unix(),
                to: moment.unix(dates[1] / 1000).tz('Asia/Kolkata').endOf('day').unix(),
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
                setApprovalListOrders(res?.data?.approvalList);//changeLog
            });
        setShowApprovalsSlider(true);
    };
    // console.log("check date", moment().subtract(1, "day"))

    return (
        <div className="overflow-hidden">
            <div className="py-5 -mt-[19px]">
                <div className="-my-2 overflow-x-auto" style={{ maxHeight: "800px" }}>
                    <div className="-mt-6 h-screen">
                        <div className="p-4 pt-8 bg-surface pb-4">
                            <div className="flex">
                                <div className="sm:mt-10 sm:col-span-1 sm:pr-5">
                                    <label className="block text-gray-700 text-sm font-bold mb-2">
                                        Filter By Date
                                    </label>

                                    <RangePicker
                                        className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
                                        ranges={{
                                            Today: [
                                                moment().startOf("day").set({ hour: 0, minute: 0, second: 0 }),
                                                moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
                                            ],
                                            "Last Week": [
                                                moment().subtract(6, "days").startOf("day").set({ hour: 0, minute: 0, second: 0 }),
                                                moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
                                            ],
                                            "This Month": [
                                                moment().startOf("month").set({ hour: 0, minute: 0, second: 0 }),
                                                moment().endOf("month").set({ hour: 23, minute: 59, second: 59 })
                                            ]
                                        }}
                                        open={openCalendar}
                                        onChange={onDateChange}
                                        disabledDate={(current) => current?.isAfter(moment())}
                                        onOpenChange={(value: boolean) => {
                                            // console.log({ value });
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

                                <div className="sm:mt-10 sm:col-span-1 sm:pr-5">
                                    <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                                        Filter By Approval Type
                                    </label>
                                    <select
                                        onChange={(e) => filterOrderByStatus(e)}
                                        className="max-w-sm h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                        value={orderStatus}
                                    >
                                        {" "}
                                        <option value="none">Select All</option>
                                        <option value={MedexOrderStatus.CANCELLATION_IN_PROGRESS}>
                                            Orders Approval
                                        </option>
                                        <option value={MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS}>EMI Approval</option>
                                        <option value={MedexOrderStatus.DISCOUNT_PENDING}>
                                            Discount Approval
                                        </option>
                                        <option value={MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING}>
                                            Value Transfer Approval
                                        </option>
                                        {/* <option value="Cancellation_Request_Rejected">
                  Cancellation Rejected
                </option> */}

                                    </select>
                                </div>
                                <div className="sm:mt-10 sm:col-span-1 sm:pr-5 ml-4">
                                    <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                                        Filter By Customer
                                    </label>
                                    <input
                                        placeholder="Name/PhoneNo/OrderId/BillNo"
                                        value={patientName}
                                        className="max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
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
                                    <div className="overflow-x-auto h[42rem] mb-10 border-b border-gray-200 sm:rounded-lg shadow-lg">
                                        <table className="w-full p-2 m-1 divide-gray-200">
                                            <thead className="w-full bg-gray-100">
                                                <tr className="">
                                                    <th
                                                        scope="col"
                                                        className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                                    >
                                                        S.No
                                                    </th>

                                                    <th
                                                        scope="col"
                                                        className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                                    >
                                                        Order Id
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                                    >
                                                        Bill No
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                                    >
                                                        Visit Id
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                                    >
                                                        OPEN DATE
                                                    </th>

                                                    <th
                                                        scope="col"
                                                        className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                                    >
                                                        Customer Name
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                                    >
                                                        Mobile NO
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                                    >
                                                        Amount
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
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
                                                        className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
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
                                                    ? currentPostInPage?.map((contest: any, idx: any) => (
                                                        <tr key={idx}>
                                                            <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                {(currentPage - 1) * postPerPage + (idx + 1)}
                                                            </td>
                                                            <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                {contest?.orderDisplayId ? contest?.orderDisplayId : "--"}
                                                            </td>
                                                            <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                {contest?.orderBillId ? contest?.orderBillId : "--"}
                                                            </td>
                                                            <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                {contest?.visitDisplayId ? contest?.visitDisplayId : "--"}
                                                            </td>
                                                            <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                {contest?.openInfo?.openedAt
                                                                    ? // mapOrderDate(contest?.openInfo?.openedAt)
                                                                    dateNew(contest?.openInfo?.openedAt)
                                                                    : ""}
                                                            </td>
                                                            <td className="text-center px-6 py-4 break-word text-sm text-gray-500">
                                                                {contest?.customerInfo?.fullName}
                                                            </td>
                                                            <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                {contest?.customerInfo?.phone}
                                                            </td>
                                                            <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                {isFloat(contest?.totalAfterDiscount)
                                                                    ? Number(contest?.totalAfterDiscount).toFixed(2)
                                                                    : contest?.totalAmount + '.00'}
                                                            </td>
                                                            <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                                                {contest?.orderType === "corporate_agreement"
                                                                    ? "Corporate Agreement"
                                                                    : contest?.orderType}
                                                            </td>

                                                            <td className="text-center px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 capitalize">
                                                                <span
                                                                    className={
                                                                        contest?.status === MedexOrderStatus.OPEN
                                                                            ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                                                            : contest?.status === MedexOrderStatus.PENDING
                                                                                ? "bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                                                                : contest?.status === MedexOrderStatus.CLOSED
                                                                                    ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                                                                    : contest?.status ===
                                                                                        MedexOrderStatus.CANCELLED
                                                                                        ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                                                                        : contest?.status ===
                                                                                            MedexOrderStatus.CANCELLATION_IN_PROGRESS
                                                                                            ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                                                                            : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                                                    }
                                                                >
                                                                    {medexOrderStatusDisplayName(contest?.status)}
                                                                </span>
                                                            </td>
                                                            <td className="text-center px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                                <td
                                                                    className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                                                                    onClick={() => {
                                                                        routeHandler(contest);
                                                                    }}
                                                                >
                                                                    <div
                                                                        className="relative before:z-10 before:absolute before:center-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:center-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                                                        data-tip="Bill Cancel"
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
                                                            </td>
                                                        </tr>
                                                    ))
                                                    : currentPost
                                                        ? currentPost?.map((contest: any, idx: any) => (
                                                            <tr key={idx}>
                                                                <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                    {(currentPage - 1) * postPerPage + (idx + 1)}
                                                                </td>
                                                                <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                    {contest?.orderDisplayId}
                                                                </td>
                                                                <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                    {contest?.openInfo?.openedAt
                                                                        ? mapOrderDate(contest?.openInfo?.openedAt)
                                                                        : ""}
                                                                </td>

                                                                <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                    {contest?.customerInfo?.fullName}
                                                                </td>
                                                                <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                    {contest?.customerInfo?.phone}
                                                                </td>
                                                                <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                    {contest?.totalAmount}
                                                                </td>
                                                                <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                    <p
                                                                        className={
                                                                            contest.Staus === MedexOrderStatus.OPEN
                                                                                ? "text-center flex-shrink-0 px-2 py-0.5 text-green-800 text-lg font-medium bg-green-100 rounded-full"
                                                                                : ""
                                                                        }
                                                                    >
                                                                        {contest?.status}
                                                                    </p>
                                                                </td>
                                                                {billStatus == MedexOrderStatus.CLOSED ? (
                                                                    <td
                                                                        onClick={() => {
                                                                            Router.push({
                                                                                pathname: "/billing/reOpen",
                                                                                query: { orderId: contest?.orderId },
                                                                            });
                                                                        }}
                                                                        className="text-center px-6 py-4 whitespace-nowrap text-sm font-medium"
                                                                    >
                                                                        <a
                                                                            href="#"
                                                                            className="text-primary-600 hover:text-primary-900"
                                                                        >
                                                                            ReOpen
                                                                        </a>
                                                                    </td>
                                                                ) : (
                                                                    <td
                                                                        className="text-center px-6 py-4 whitespace-nowrap text-sm font-medium"
                                                                        onClick={() => {
                                                                            Router.push({
                                                                                pathname: "/billing/AllComponentViewPage",
                                                                                query: { orderId: contest?.orderId },
                                                                            });
                                                                        }}
                                                                    >
                                                                        <a
                                                                            href="#"
                                                                            className="text-primary-600 hover:text-primary-900"
                                                                        >
                                                                            Edit
                                                                        </a>
                                                                    </td>
                                                                )}
                                                                {billStatus == MedexOrderStatus.CLOSED ? (
                                                                    <td className="text-center px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                                        <div
                                                                            onClick={() => {
                                                                                Router.push({
                                                                                    pathname: "/billing/billReciept",
                                                                                    query: { orderId: contest?.orderId },
                                                                                });
                                                                            }}
                                                                        >
                                                                            <a
                                                                                href="#"
                                                                                className="text-primary-600 hover:text-primary-900"
                                                                            >
                                                                                <svg
                                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                                    className="h-6 w-6"
                                                                                    fill="none"
                                                                                    viewBox="0 0 24 24"
                                                                                    stroke="currentColor"
                                                                                    strokeWidth="2"
                                                                                >
                                                                                    <path
                                                                                        strokeLinecap="round"
                                                                                        strokeLinejoin="round"
                                                                                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                                                                    />
                                                                                </svg>
                                                                            </a>
                                                                        </div>

                                                                        <button
                                                                            className="text-center"
                                                                            onClick={(e) =>
                                                                                showTrackApprovalsSlider(contest)
                                                                            }
                                                                        >
                                                                            <img
                                                                                className="h-6 w-auto mt-1"
                                                                                src="/customerType/arrogant.png"
                                                                                alt="AHLL"
                                                                            />fgfggfgfg
                                                                        </button>
                                                                    </td>
                                                                ) : null}
                                                            </tr>
                                                        ))
                                                        : null}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                            : <NotAuthorized />}
                        <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />

                    </div>
                </div>
            </div>
        </div>
    );
}

export default CommanOrderApprovalDashboard;
function isFloat(num: number) {
    return typeof num === "number" && !Number.isInteger(num)
}
