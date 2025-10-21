import React from "react";
import { useEffect, useState, useRef } from "react";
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
import { DatePicker, Button, Checkbox } from "antd";
import AlertMesseages from "../Billing/AlertMesseages";
import { Printer } from "heroicons-react";
import { MedexOrderType, OrderType, RefundMode, CreditNoteStatus } from "../../models/MedexOrder";
import RefundModel from "./RefundModel";
const { RangePicker } = DatePicker;
const moment = require("moment");
import 'moment-timezone';
import iamService from "../../services/iam.service";
import { debounceTime, filter, retry, Subject } from "rxjs";
import InfiniteScroll from "react-infinite-scroll-component";
import OrderStatus from "../Billing/OrdersStatus";
import { RootState } from "../../redux/store";
import { PREFERENCE_TYPES } from "../../constants";

const RefundDashboard = () => {

    const exchangeToken = localStorage.getItem("exchangeToken");
    const router = useRouter();
    // Default date range - Last week
    const DEFAULT_DATE_RANGE: any = [
        moment.tz("Asia/Kolkata").startOf('day'),
        moment.tz("Asia/Kolkata").endOf('day')
    ];
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [postPerPage, setPostPerPage] = useState(10);
    const [orderDataByFilter, setOrderDataByFilter] = useState([]);
    const [orderStatus, setOrderStatus] = useState("");
    const [patientName, setPatientName] = useState("");
    const [filterByStatus, setFilterByStatus] = useState('none');
    const [allDataFromStatus, setAllDataFromStatus] = useState([]);
    const [storeAllData, setStoreAllData] = useState([]);
    const [disablePrevious, setDisablePrevious] = useState(false);
    const [disableNext, setDisableNext] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [user, setUser] = useState(true);
    const [open, setOpen] = useState(false);
    const [searchKey, setSearchKey] = useState("");
    const [cursor, setCursor] = useState<number>(0);
    let divRef: any = useRef(null);
    let listRef: any = useRef(null);
    const [subFilterData, setSubFilterData] = useState<any>([]);
    const [limit, setLimit] = useState(8);
    const [lastId, setLastId] = useState({ lastIndex: 0 });
    const [tempId, setTempId] = useState({ tempIndex: 0 });
    const [pharmacyscopes, setPharmacyscopes] = useState<boolean>(false);
    const [searchedValue, setSearchedValue] = useState("");
    const [orderType, setOrderType] = useState('');
    const [dateFilters, setDateFilters] = useState<any>({
        from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
        to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
    });
    const [allFacilities, setAllFacilities] = useState([]);
    const [selectAllFacilities, setSelectAllFacilities] = useState(false);
    // console.log("dateFiltersdateFilters1", dateFilters)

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
    const preferences = useAppSelector((state: RootState) => state.preferences);

    useEffect(() => {
        let oneHubPreferences = preferences.find((item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS);
        setPharmacyscopes(oneHubPreferences?.preferenceInfo?.pharmacy?.isEnabled || false);
    },[preferences]);

    let filters: any = {};
    const getFacilities = async () => {
        const objFacilities = await iamService.getFacilities();
        // console.log(objFacilities?.data?.facilities, "objFacilities");
        setAllFacilities(() => objFacilities?.data?.facilities.sort((a: any, b: any) => {
            const nameA = a?.facilityName?.toUpperCase();
            const nameB = b?.facilityName?.toUpperCase();

            if (nameA < nameB) {
                return -1;
            }
            if (nameA > nameB) {
                return 1;
            }
            return 0;
        }));
    }
    const getData = async (fromDateFilter: any, toDateFilter: any, facilityId?: string) => {
        setLoading(true);
        setOrderDataByFilter(() => []);
        setStoreAllData(() => []);
        setCurrentPage(() => 1);
        setOrderType(() => '');
        setFilterByStatus(() => 'none');
        setPatientName(() => '');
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
        if (facilityId !== "All") {
            filters['facilityId'] = facilityId?.length && facilityId !== "" && facilityId !== undefined ? facilityId : loggedInUser?.decodedTokenInfo?.facility?.facilityId;
        }
        filters['from'] = dateFilters?.from;
        filters['to'] = dateFilters?.to;
        const orderStatus = await creditNoteService.creditNoteList(filters);
        setOrderDataByFilter(() => orderStatus?.data?.CreditNote);
        // console.log(orderStatus?.data?.CreditNote, filters, "orderStatus?.data?.CreditNote")
        setStoreAllData(() => orderStatus?.data?.CreditNote);

        try {
            setLoading(true);
            setLoading(false);
        } catch (error: any) {
            // console.log(error.message);
        }
        setLoading(false);
    };
    // console.log("storeAllData", storeAllData)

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
            getData(dateFilters?.from, dateFilters?.to, selectAllFacilities === true ? 'All' : searchedValue);
            getFacilities();
        }
    }, [
        loggedInUser?.facilites?.facilityId
            ? loggedInUser?.facilites?.facilityId
            : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        dateFilters
    ]);

    const currentPost = paginateIndex(
        currentPage,
        postPerPage,
        storeAllData
    );
    const paginate = (pageNumber: number) => {
        setCurrentPage(pageNumber),
            setDisablePrevious(false),
            setDisableNext(false),
            pageNumber * postPerPage >= storeAllData?.length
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
        setPatientName("");
        setDateFilters("")
        setFilterByStatus('none')
        // setPhoneNumber("");
        setUser(false)
        // getData(fromDateFilter, toDateFilter);
        setAllDataFromStatus([]);
        setCurrentPage(1);
        setSearchKey('');
        setSearchedValue('');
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
        setFilterByStatus('none')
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


    const addDateFilter = () => {
        setFilterByStatus('none')
        setPatientName("")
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

    const BillingKeys = [
        "customerInfo.fullName",
        "customerInfo.phone",
        "customerInfo.email",
        "customerInfo.appUserDisplayId",
        "creditNoteDisplayId",
        "refBillId",
        "status"
    ];

    const filterOrderByName = (e: any) => {
        let searchTerm = e.target.value.trim();
        // let filteredOrders = [...storeAllData];
        // console.log("filterOrderByNamefilterOrderByName", e.target.value, filterByStatus);
        // if (searchTerm?.length > 0 && (filterByStatus === 'none' || filterByStatus === 'default' || filterByStatus === null || filterByStatus === undefined || filterByStatus?.length === 0)) {
        //     const regex = new RegExp(searchTerm.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
        //     filteredOrders = filteredOrders.filter((mode: any) => (
        //         regex.test(mode.customerInfo.fullName) ||
        //         regex.test(mode.customerInfo?.appUserDisplayId) ||
        //         (typeof mode.customerInfo.phone === 'string' && regex.test(mode.customerInfo.phone)) ||
        //         regex.test(mode.refBillId) ||
        //         regex.test(mode.creditNoteDisplayId)
        //     ));
        //     console.log(searchTerm, filterByStatus, filteredOrders, "filteredOrdersfilteredOrdersfilteredOrdersfilteredOrders")
        // } else if (searchTerm?.length > 0 && filterByStatus?.length > 0) {
        //     const regex = new RegExp(searchTerm.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
        //     filteredOrders = filteredOrders.filter((mode: any) => (
        //         mode?.status === filterByStatus &&
        //         (
        //             regex.test(mode.customerInfo.fullName) ||
        //             regex.test(mode.customerInfo?.appUserDisplayId) ||
        //             (typeof mode.customerInfo.phone === 'string' && regex.test(mode.customerInfo.phone)) ||
        //             regex.test(mode.refBillId) ||
        //             regex.test(mode.creditNoteDisplayId)
        //         )
        //     ));
        // }

        setPatientName(() => searchTerm);
        AllFilters(searchedValue, orderType, filterByStatus, searchTerm);
    };

    const filterOrderByStatus = (e: any) => {
        const selectedStatus = e.target.value;
        // let filteredOrders = [...storeAllData];
        // console.log(e.target.value, storeAllData, "orderDataByFilterorderDataByFilterorderDataByFilter");

        // if (selectedStatus?.length > 0 && selectedStatus !== "default" && patientName.length === 0) {
        //     filteredOrders = filteredOrders.filter((mode: any) => mode?.status === selectedStatus);
        //     console.log("filteredOrdersfilteredOrders", filteredOrders);
        // } else if (patientName.length > 0 && (selectedStatus === "default" || selectedStatus === "none")) {
        //     const regex = new RegExp(patientName.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
        //     filteredOrders = filteredOrders.filter((creditNotes: any) => (
        //         regex.test(creditNotes?.customerInfo?.appUserDisplayId) ||
        //         regex.test(creditNotes?.refBillId) ||
        //         regex.test(creditNotes?.creditNoteDisplayId) ||
        //         regex.test(creditNotes?.customerInfo?.fullName) ||
        //         (typeof creditNotes?.customerInfo?.phone === 'string' && regex.test(creditNotes?.customerInfo?.phone))
        //     ));
        // } else if (selectedStatus?.length > 0 && selectedStatus !== "default" && patientName.length > 0) {
        //     const regex = new RegExp(patientName.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
        //     filteredOrders = filteredOrders.filter((creditNotes: any) => (
        //         regex.test(creditNotes?.customerInfo?.appUserDisplayId) ||
        //         regex.test(creditNotes?.refBillId) ||
        //         regex.test(creditNotes?.creditNoteDisplayId) ||
        //         regex.test(creditNotes?.customerInfo?.fullName) ||
        //         (typeof creditNotes?.customerInfo?.phone === 'string' && regex.test(creditNotes?.customerInfo?.phone))
        //     ) && creditNotes?.status === selectedStatus);
        //     console.log(filteredOrders, "filteredOrdersfilteredOrders");
        // }

        setFilterByStatus(() => selectedStatus);
        AllFilters(searchedValue, orderType, selectedStatus, patientName);
    };


    const filterByOrderType = (e: any) => {
        setOrderType(() => e.target.value);
        AllFilters(searchedValue, e.target?.value, filterByStatus, patientName);
    }

    const AllFilters = (facilityId: any, orderType: any, filterStatus: any, filterByCommon: any) => {
        let tempOrdersArray = [...storeAllData]
        let result: any = tempOrdersArray;
        if (searchedValue?.length > 1 && searchedValue !== '') {
            tempOrdersArray = tempOrdersArray?.filter((objItem: any) => objItem?.facilityInfo?.facilityId === searchedValue);
            result = tempOrdersArray;
            // console.log("tempOrdersArraytempOrdersArray", tempOrdersArray)
        }
        if ((orderType !== "none" && orderType !== '')) {
            if (orderType === "UHIDDeposit") {
                tempOrdersArray = tempOrdersArray?.filter((objItem: any) => objItem?.patientDepositId && objItem?.patientDepositId !== null);
            }
            else if (orderType === "DepositService") {
                tempOrdersArray = tempOrdersArray?.filter((objItem: any) => objItem?.depositId && objItem?.depositId !== null);
            } else {
                tempOrdersArray = tempOrdersArray?.filter((objItem: any) => objItem?.orderType === orderType);
            }
            result = tempOrdersArray;
            // console.log("tempOrdersArraytempOrdersArray22222---", filterStatus, tempOrdersArray)
        }
        if ((filterStatus !== "default" && filterStatus !== 'none' && filterStatus !== '')) {
            tempOrdersArray = tempOrdersArray?.filter((objItem: any) => objItem?.status === filterStatus);
            result = tempOrdersArray;
            // console.log("tempOrdersArraytempOrdersArray22222", tempOrdersArray)
        }
        // console.log(tempOrdersArray, "filterByCommon")
        if (filterByCommon && filterByCommon !== '') {
            var regex = /^[0-9]*$/;
            let isValid = regex.test(filterByCommon);
            if (isValid) {
                tempOrdersArray = tempOrdersArray?.filter((objItem: any) => Number(objItem?.customerInfo?.phone) === Number(filterByCommon));
                result = tempOrdersArray;
            }
            else {
                regex = /^[a-zA-Z ]*$/;
                isValid = regex.test(filterByCommon);
                // alert(filterByCommon)
                if (isValid) {
                    if (tempOrdersArray?.length > 0) {
                        result = tempOrdersArray?.filter((objItem: any) => {
                            return objItem?.customerInfo?.fullName?.toLowerCase().includes(filterByCommon.toLowerCase())
                        });
                    }
                }
                else {
                    tempOrdersArray = tempOrdersArray?.filter((objItem: any) => objItem?.orderInfo?.visitDisplayId?.toLowerCase() === filterByCommon?.toLowerCase() || objItem?.orderInfo?.orderDisplayId === filterByCommon || objItem?.refBillId?.toLowerCase() === filterByCommon?.toLowerCase() || objItem?.customerInfo?.appUserDisplayId?.toLowerCase() === filterByCommon?.toLowerCase() || objItem?.creditNoteDisplayId?.toLowerCase() === filterByCommon?.toLowerCase());
                    result = tempOrdersArray;
                }
            }
        }
        // console.log(result, facilityId, orderType, filterByStatus, filterByCommon, tempOrdersArray, "AllFilters123");
        setCursor(() => 0);
        setOrderDataByFilter(
            () => result);
        paginate(1);

    }

    const CreditNotePrintFun = (contest: any) => {

        if (contest?.orderId) {
            window.open(`${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/refundedReceiptPDF?orderId=${contest?.orderId}&creditNoteId=${contest?.creditNoteId}&authToken=${exchangeToken}&creditNoteDownload=true`);
        }
        if (contest?.depositId) {
            window.open(`${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/refundedReceiptPDF?depositId=${contest?.depositId}&creditNoteId=${contest?.creditNoteId}&authToken=${exchangeToken}&creditNoteDownload=true`);
        }
        if (contest?.patientDepositId) {
            window.open(`${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/refundedReceiptPDF?patientDepositId=${contest?.patientDepositId}&creditNoteId=${contest?.creditNoteId}&authToken=${exchangeToken}&creditNoteDownload=true`);
        }

    };
    const routeHandler = (contest: any) => {
        if (contest?.creditNoteId) {            
            router.push({
                pathname: "../refundDashboard/refundModel",
                query: { creditNoteId: contest?.creditNoteId },
            });
        }
    }

    const SelectAllHandler = (e: any) => {
        setSearchKey(() => "");
        setSearchedValue(() => "");
        setSelectAllFacilities(() => e.target.checked);

        if (e.target.checked) {
            getData(dateFilters?.from, dateFilters?.to, "All")
        } else {
            getData(dateFilters?.from, dateFilters?.to);
        }
    }
    const facilityResulthandler = (context: any) => {
        setSubFilterData(() => []);
        setSearchedValue(context?.facilityId);
        setSearchKey(() => context?.facilityName);
        setCursor(0);
        setSelectAllFacilities(() => false);
        getData(dateFilters?.from, dateFilters?.to, context?.facilityId);
    };

    const onSearchItemKeyDownFunction = (event: any) => {
        const listItems = listRef?.current?.querySelectorAll(`tr`);
        const list = [...listItems || []];
        const currentItem = list?.find((row: any) => {
            return row.id == cursor
        });
        const previousItem = list?.find((row: any) => {
            return row.id == cursor - 1;
        });
        if (!currentItem || !divRef.current) {
            return;
        }
        if (event.keyCode === 38 && cursor > 0) {
            divRef.current.scrollTop = currentItem.offsetTop - previousItem?.offsetHeight;
            setCursor(cursor - 1)
        } else if (event.keyCode === 40 && cursor < subFilterData?.length - 1) {
            divRef.current.scrollTop = currentItem.offsetTop + currentItem?.offsetHeight;;
            setCursor(cursor + 1)
        }
        if (event.keyCode === 13) {
            facilityResulthandler(subFilterData[cursor]);
            setSubFilterData(() => []);
        }
        else {
            getData(dateFilters?.from, dateFilters?.to);
        }
    }

    const searchTextSubject = new Subject<string>();
    searchTextSubject.pipe(debounceTime(500)).subscribe((text: string) => {
        if (text.length > 0) {
            searchItems(text);
        }
    });

    const searchItems = async (e: any) => {
        setSubFilterData(() => []);
        setCursor(0);
        let result = allFacilities?.filter((objItems: any) => objItems?.facilityName?.toLowerCase()?.includes(e?.toLowerCase()) || objItems?.facilityCode?.toLowerCase()?.includes(e?.toLowerCase()));
        setSubFilterData(() => result?.slice(0, (limit ? limit : 20)));
    };

    const callingRateCardsAndSkuList = async (e: any, facName: any) => {
        setLoading(true);
        setSubFilterData(() => []);
        setCursor(0)
        e.preventDefault();
        facName?.length >= 2 ?
            await searchTextSubject.next(facName) : null;
        setLoading(false);
    };
    const searchingDoctorFromSearchBar = (e: any) => {
        var regex = /^[a-zA-Z. ]*$/;
        let isValid = regex.test(e.target.value);
        if (isValid) {
            if (e.target.value) {
                callingRateCardsAndSkuList(e, e.target.value);
            }
            setSearchKey(() => e.target.value);
        } else {

        }
    }
    const fetchMore = () => {
        setLastId({ ...lastId, lastIndex: tempId?.tempIndex + (limit ? limit : 20) });

        setTimeout(() => {
            setSubFilterData(
                subFilterData.concat(
                    allFacilities?.slice(tempId?.tempIndex, tempId?.tempIndex + (limit ? limit : 20))
                )
            );
        }, 300);

        setTempId({ ...tempId, tempIndex: tempId?.tempIndex + (limit ? limit : 20) });
    };
    return (
        <>
            <div className="-mt-6 h-screen overflow-y-scroll ">
                <div className="p-4 pt-8 bg-surface pb-4">
                    <div className="flex">
                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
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
                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                                Filter By Facility
                            </label>
                            <div className="relative col-span-3 w-full items-center flex justify-between sm:grid-cols-3">
                                <input
                                    type="text" id="txtFacilityName" placeholder="Search by facility Name/Code..."
                                    className="border pl-4 w-96 rounded-md mt-1 mr-2 border-gray-300 bg-white py-2  pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                                    onChange={(e: any) => searchingDoctorFromSearchBar(e)}
                                    onKeyDown={(e: any) => onSearchItemKeyDownFunction(e)}
                                    value={searchKey}
                                    autoComplete="off"
                                />
                                {subFilterData?.length && searchKey?.length > 0 ?
                                    <div id="divScroller" ref={divRef} style={{ height: 150, wordWrap: 'break-word' }} className="absolute break-words z-10 mt-40 inset-30 m-auto overflow-y-scroll w-96" >
                                        <InfiniteScroll
                                            dataLength={subFilterData?.length}
                                            next={fetchMore}
                                            hasMore={true}
                                            endMessage={subFilterData?.length <= 8 ? <p style={{ textAlign: "center" }}>
                                                <b>Yay! You have seen it all</b>
                                            </p> : null}
                                            loader={
                                                <h4 className="text-black bg-slate-50">
                                                    {subFilterData?.length <= 8 ? <p style={{ textAlign: "center" }}>
                                                        <b>Yay! You have seen it all</b>
                                                    </p> : <p className="color: #9b2c2c;">Loading... more</p>}
                                                </h4>
                                            }
                                            scrollableTarget="divScroller"
                                        >
                                            <table className="table  is-striped is-bordered is-full rounded-md  w-96 mt-2 " >
                                                <thead>
                                                </thead>
                                                <tbody ref={listRef} className="border-gray-300 bg-slate-50 rounded-md shadow-2xl">
                                                    {subFilterData?.map((objFac: any, index: any) => (
                                                        <tr id={index} key={index} onClick={() => facilityResulthandler(objFac)}
                                                            className={cursor === index ? "py-8 p-4 w-full sm:text-sm font-semibold hover:bg-indigo-500 cursor-pointer text-gray-900 hover:text-white hover:border-indigo-500  active bg-indigo-500 border-indigo-50 text-white" : "py-8 p-4 w-full sm:text-sm font-semibold hover:bg-indigo-500 cursor-pointer text-gray-900 hover:text-white hover:border-indigo-500 "}
                                                        >
                                                            <td className="pb-2 ml-4 pl-4 " >
                                                                <div >
                                                                    <p >
                                                                        {objFac?.facilityName}
                                                                    </p>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </InfiniteScroll>
                                    </div>
                                    : null}
                                <input type="checkbox" checked={selectAllFacilities} onClick={(e: any) => SelectAllHandler(e)}
                                />
                                <span className="ml-1 block text-secondary-700 text-sm font-bold mb-1">
                                    Select All
                                </span>
                            </div>

                        </div>

                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                                Filter By Order Type
                            </label>
                            <select
                                onChange={(e) => filterByOrderType(e)}
                                className="max-w-md h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                value={orderType}
                            >
                                {" "}
                                <option value="none">Select All</option>
                                <option value={MedexOrderType?.RETAIL}>Retail</option>
                                { pharmacyscopes && <option value={MedexOrderType?.PHARMACY}>Pharmacy</option> }
                                <option value={MedexOrderType.CORPORATE_AGREEMENT}>Corporate</option>
                                <option value="UHIDDeposit">UHID Deposit</option>
                                <option value="DepositService">Deposit Service</option>

                            </select>
                        </div>
                    </div>
                    <div className="flex">
                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                                Filter By Status
                            </label>
                            <select
                                onChange={(e) => filterOrderByStatus(e)}
                                className="max-w-md h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                value={filterByStatus}
                            >
                                {" "}
                                <option value={CreditNoteStatus?.DEFAULT}>Select All</option>
                                <option value={CreditNoteStatus.INITIATED}>Initiated</option>
                                <option value={CreditNoteStatus.PARTIALLY_REFUND}>Partially Refunded</option>
                                <option value={CreditNoteStatus.REFUNDED}>Refunded</option>
                                <option value={CreditNoteStatus.CORPORATE_WITH_ZERO_REFUND}>Corporate With Zero Refund</option>
                                <option value={CreditNoteStatus.CANCEL_WITHOUT_REFUND}>Cancel Without Refund</option>
                            </select>
                        </div>


                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
                            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                                Filter By Customer
                            </label>
                            <input
                                placeholder="Name/PhoneNo/CreditNoteNo/Bill No"
                                value={patientName}
                                className="border pl-4 w-96 rounded-md mt-1 mr-2 border-gray-300 bg-white py-2  pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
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

                <div className=" p-4  mt-89 pb-4">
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
                <div className="px-2 py-5 sm:px-3 -mt-4">
                    <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
                        <div className="py-2 align-middle sm:px-6 lg:px-8">
                            <div className="overflow-x-auto h[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
                                <table className="w-full p-2 m-1 divide-gray-200">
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
                                                Facility Name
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
                                        {currentPostInPage?.length > 0
                                            ? currentPostInPage?.map((contest: any, idx: any) => (
                                                <tr key={idx}>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                        {(currentPage - 1) * postPerPage + (idx + 1)}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                        {contest?.creditNoteDisplayId ? contest?.creditNoteDisplayId : "--"}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                        {contest?.refBillId ? contest?.refBillId : "--"}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                        {contest?.facilityInfo ? contest?.facilityInfo?.facilityName : "--"}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                        {contest?.createdAt ? contest?.createdAt
                                                            ? mapOrderDate(contest?.createdAt)
                                                            : "" : "--"}
                                                    </td>

                                                    <td className="text-left px-6 py-4 break-word text-left text-sm text-secondary-500">
                                                        {contest?.customerInfo?.fullName ? contest?.customerInfo?.fullName : "--"}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-secondary-500">
                                                        {contest?.customerInfo?.phone ? contest?.customerInfo?.phone : "--"}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-secondary-500">
                                                        {contest?.creditAmount ? isFloat(contest?.creditAmount)
                                                            ? Number(contest?.creditAmount).toFixed(2)
                                                            : Number(contest?.creditAmount) + '.00' : "--"}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-secondary-500">
                                                        {contest?.orderId ? contest?.orderType === "corporate_agreement" ? OrderType?.CORPORATE_AGREEMENT : (contest?.orderType.includes(OrderType?.PHARMACY) ? OrderType?.PHARMACY : OrderType?.RETAIL) : contest?.depositId ? 'Deposit Service' : contest?.patientDepositId ? 'UHID Deposit' : "--"}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-center text-sm text-secondary-500">
                                                        {contest?.status ? ( contest?.transactionRequestedMode === "Pharmacy-Credit-Bill" ? (contest.status === "success" ? "initiated" : contest.status.replace("refunded", "credited")) : contest?.status) : "--"}
                                                    </td>
                                                    <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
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
                                                            <div>
                                                                <div className="space-x-3 space-y-3">
                                                                    <div
                                                                        className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                                                        data-tip="Credit Note"
                                                                    >
                                                                        <Printer type="submit"
                                                                            onClick={() =>
                                                                                CreditNotePrintFun(contest)
                                                                            }
                                                                        ></Printer>
                                                                    </div>
                                                                </div>
                                                            </div>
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