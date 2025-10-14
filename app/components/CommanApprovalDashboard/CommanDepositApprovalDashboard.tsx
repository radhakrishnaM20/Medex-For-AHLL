
// /* eslint-disable @next/next/no-img-element */
// //@ts-nocheck
// import React from "react";
// import Router from "next/router";
// import { useEffect, useState } from "react";
// import Pagination from "../Billing/Pagination";
// import { useAppSelector } from "../../redux/hooks";
// import { paginateIndex } from "../Billing/ReUsableFunctions";
// import { useRouter } from "next/router";
// import { addDays } from "date-fns";
// import { DateRangePicker } from "react-date-range";
// import "react-date-range/dist/styles.css";
// import "react-date-range/dist/theme/default.css";
// import Fuse from "fuse.js";
// import { dateNew } from "../Billing/ReUsableFunctions";
// import {
//     MedexOrderStatus,
//     medexOrderStatusDisplayName,
//     MedexOrderType,
//     medexOrderTypeDisplayName,
//     ApprovalType
// } from "../../models/MedexOrder";
// import Loader from "../Billing/Loader";
// import ordersService from "../../services/orders.service";
// import "antd/dist/antd.css";
// import { DatePicker, Button } from "antd";
// import AlertMesseages from "../Billing/AlertMesseages";
// import { PREFERENCE_TYPES } from "../../constants";
// import NotAuthorized from "../NotAuthorized/notAuthorized";

// import 'moment-timezone';

// const { RangePicker } = DatePicker;

// const moment = require("moment");

// function CommanDepositApprovalDashboard() {
//     const router = useRouter();
//     let billStatus: any;
//     if (router?.route == "/billing/openBill") {
//         billStatus = MedexOrderStatus.OPEN;
//     }

//     // Default date range - Last week
//     const DEFAULT_DATE_RANGE: any = [
//         moment.tz("Asia/Kolkata").startOf('day'),
//         moment.tz("Asia/Kolkata").endOf('day')
//     ];
//     const [loading, setLoading] = useState(false);
//     const [currentPage, setCurrentPage] = useState(1);
//     const [postPerPage, setPostPerPage] = useState(10);
//     const [gettingData, setGettingData] = useState<any>([]);
//     const [facilityID, setFacilityID] = useState("");
//     const [orderDataByFilter, setOrderDataByFilter] = useState([]);
//     const [orderDate, setOrderDate] = useState("");
//     const [orderStatus, setOrderStatus] = useState("");
//     const [patientName, setPatientName] = useState("");
//     const [phoneNumber, setPhoneNumber] = useState("");
//     const [allDataFromStatus, setAllDataFromStatus] = useState([]);
//     const [updatedFilterByUser, setUpdatedFilterByUser] = useState([]);
//     const [getDataFromDates, setGetDataFromDates] = useState([]);
//     const [storeAllData, setStoreAllData] = useState([]);
//     const [displayDatePicker, setDisplayDatePicker] = useState(false);
//     const [disablePrevious, setDisablePrevious] = useState(false);
//     const [disableNext, setDisableNext] = useState(false);
//     const [showApprovalsSlider, setShowApprovalsSlider] = useState(false);
//     const [updatedFilterDataFromStatus, setUpdatedFilterDataFromStatus] = useState([])
//     const [approvalListOrders, setApprovalListOrders] = useState<any>();
//     const [statusByNameEnable, setStatusByName] = useState(false);
//     const [filertDataByUserAndStatus, setFilterDataByUserAndStatus] = useState(false)
//     const [alertMessage, setAlertMessage] = useState("");
//     const [user, setUser] = useState(true);
//     const [open, setOpen] = useState(false)
//     const [dateFilters, setDateFilters] = useState<any>({
//         from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
//         to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix()
//     });
//     // console.log("dateFiltersdateFilters1", dateFilters)

//     let facilityName = "";
//     const [selectedDateRanges, setSelectedDateRanges] =
//         useState<any>(DEFAULT_DATE_RANGE);
//     const [openCalendar, setOpenCalendar] = useState<boolean>(false);

//     const [state, setState] = useState([
//         {
//             startDate: new Date(),
//             endDate: addDays(new Date(), 0),
//             key: "selection",
//         },
//     ]);
//     const [fromDateFilter, setFromDateFilter] = useState(
//         state?.[0]?.startDate.toLocaleDateString()
//     );
//     const [toDateFilter, setToDateFilter] = useState(
//         addDays(state?.[0]?.endDate, 0).toLocaleDateString()
//     );
//     const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
//     const userPreferences: any = useAppSelector(
//         (state: any) => state.preferences
//     );

//     useEffect(() => {
//         if (userPreferences) {
//             getAhllAppScopes();
//         }

//     }, [userPreferences]);

//     const getAhllAppScopes = async () => {

//         if (userPreferences?.length > 0) {
//             let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
//             setOneHubUserPreferences(preferneces)
//         }

//     };

//     const [userCreatedBy, setUserCreatedBy] = useState("")

//     const selectionRange = {
//         startDate: new Date(),
//         endDate: new Date(),
//         key: "selection",
//     };
//     const loggedInUser: any = useAppSelector(
//         (state: any) => state.loggedInUserInfo
//     );


//     //==================================converting ist to yyyy-mm-dd===========================

//     const getData = async (fromDateFilter: any, toDateFilter: any) => {
//         setLoading(true);
//         setOrderDataByFilter([]);
//         setStoreAllData([])
//         let fromUnix;
//         let passingToDate;
//         let toUnix;
//         fromUnix = moment(fromDateFilter).unix();
//         if (!fromUnix) {
//             passingToDate = moment(toDateFilter, "DD/MM/YYYY").unix();
//             toUnix = passingToDate + 86399;
//             fromUnix = moment(fromDateFilter).unix();
//         } else {
//             passingToDate = moment(toDateFilter, "DD/MM/YYYY").unix();
//             toUnix = passingToDate + 86399;
//         }
//         //    let  approvalType : "deposit_approval"
//         // let schemaData = `from=${dateFilters?.from}&&to=${dateFilters?.to}&&approvalType=${ApprovalType.DEPOSIT_APPROVAL}`
//         //    console.log("schemaDataschemaDataschemaDataschemaData",schemaData)
//         const orderStatus = await ordersService.getCommanApprovalsList(dateFilters?.from, dateFilters?.to, ApprovalType?.DEPOSIT_APPROVAL);
//         // console.log("orderStatusorderStatusorderStatusorderStatusorderStatus11111", orderStatus)
//         setOrderDataByFilter(orderStatus?.data?.approvalList);
//         setGetDataFromDates(orderStatus?.data?.approvalList);
//         setStoreAllData(orderStatus?.data?.approvalList);
//         try {
//             setLoading(true);
//             setLoading(false);
//         } catch (error: any) {
//             // console.log(error.message);
//         }
//         setLoading(false);
//     };



//     const paginationOrder = (e: any) => {
//         let val = e.target.value;
//         setPostPerPage(val);
//     };

//     const mapOrderDate = (orderDate: any) => {
//         let ts: any = orderDate;

//         let ts_ms = ts * 1000;

//         let date_ob = new Date(ts_ms);

//         let year = date_ob.getFullYear();

//         let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

//         let date = ("0" + date_ob.getDate()).slice(-2);

//         let dateg = year + "-" + month + "-" + date;
//         return dateg;
//     };

//     useEffect(() => {
//         if (
//             dateFilters && loggedInUser?.facilites?.facilityId
//                 ? loggedInUser?.facilites?.facilityId
//                 : loggedInUser?.decodedTokenInfo?.facility?.facilityId
//         ) {
//             getData(dateFilters);
//         }
//     }, [
//         loggedInUser?.facilites?.facilityId
//             ? loggedInUser?.facilites?.facilityId
//             : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//         dateFilters,
//     ]);

//     /*====================== Pagination Number Logic method Starts   ====================== */
//     // Re usable Pagination code in ServiceByStatus Component this paginateIndex Function coming from ServieByStatus Component
//     const currentPost = 0
//     paginateIndex(
//         currentPage,
//         postPerPage,
//         orderDataByFilter
//     );
//     const paginate = (pageNumber: number) => {
//         setCurrentPage(pageNumber),
//             setDisablePrevious(false),
//             setDisableNext(false),
//             pageNumber * postPerPage >= orderDataByFilter?.length
//                 ? setDisableNext(true)
//                 : setDisableNext(false),
//             pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
//     };

//     let indexOfLastPost = currentPage * postPerPage;
//     let indexOfFirstPost = indexOfLastPost - postPerPage;
//     let currentPostInPage = orderDataByFilter?.slice(
//         indexOfFirstPost,
//         indexOfLastPost
//     );

//     /*====================== Pagination Number Logic method Ends   ====================== */

//     //==============================filtering order by date ==================================
//     const getFromDate = (item) => {
//         setState([item.selection]);
//         let fromDate = item?.selection?.startDate.toLocaleDateString();
//         let toDate = item?.selection?.endDate.toLocaleDateString();

//         setFromDateFilter(fromDate);
//         setToDateFilter(toDate);
//         setDisplayDatePicker(false);
//     };



//     const BillingKeys = [
//         "customerInfo.fullName",
//         "customerInfo.phone",
//         "customerInfo.email",
//         "customerInfo.appUserDisplayId",
//         "depositDisplayId",
//         "orderBillId"
//     ];

//     const filterOrderByName = (e: any) => {
//         let SerchValue = e.target.value
//         setPatientName(() => SerchValue);
//         let tempOrderData = [...storeAllData];
//         // debugger;
//         // console.log(storeAllData, "storeAllData");
//         if (SerchValue?.length > 0) {
//             tempOrderData = tempOrderData?.filter(order => (order?.customerInfo?.fullName?.toLowerCase().includes(SerchValue?.toLowerCase())
//                 || order?.customerInfo?.phone?.toLowerCase().includes(SerchValue?.toLowerCase())
//                 || order?.customerInfo?.email?.toLowerCase().includes(SerchValue?.toLowerCase())
//                 || order?.customerInfo?.appUserDisplayId?.toLowerCase().includes(SerchValue?.toLowerCase())
//                 || order?.depositDisplayId?.toLowerCase().includes(SerchValue?.toLowerCase()))
//             );
//             setOrderDataByFilter(tempOrderData);
//         }
//         else {
//             setOrderDataByFilter(storeAllData);
//         }
//         // let filterSearchKeys = BillingKeys;
//         // let tempOrdersArray = storeAllData;


//         // if (e.target.value.length > 0) {
//         //     const usingFuse = new Fuse(tempOrdersArray, {
//         //         keys: filterSearchKeys,
//         //         includeMatches: true,
//         //         shouldSort: true,
//         //         includeScore: true,
//         //         threshold: 0.4,
//         //         location: 0,
//         //         distance: 100,
//         //         minMatchCharLength: 1,
//         //     });

//         //     const filteredData = usingFuse.search(`^${SerchValue}`).map((search) => search?.item);
//         //     setOrderDataByFilter(filteredData)
//         // }

//     };






//     useEffect(() => {
//         filterByUser(user)
//     }, [storeAllData.length, allDataFromStatus.length])

//     const filterByUser = (e: any) => {
//         let dataFilter = storeAllData;
//         let filteredData = [];

//         if (e) {
//             setUser(e);

//             if (orderStatus.length && patientName == '') {

//                 filteredData = dataFilter.filter(
//                     (order: any) =>
//                         order.metaInfo.createdBy === loggedInUser?.resourceId &&
//                         order.status === orderStatus
//                 );
//             }

//             else if (orderStatus.length && patientName.length) {

//                 filteredData = dataFilter.filter(
//                     (order: any) => order.status === orderStatus
//                         && order.metaInfo.createdBy === loggedInUser?.resourceId

//                 );
//                 const usingFuse = new Fuse(filteredData, {
//                     // useExtendedSearch: true,
//                     keys: BillingKeys,
//                 });

//                 const result = usingFuse.search(patientName).map((search) => search.item);
//                 paginate(1);
//                 filteredData = result;
//                 setUser(e)
//                 setOrderDataByFilter(result);
//             }
//             else if (patientName && !orderStatus) {

//                 filteredData = dataFilter.filter(
//                     (order: any) =>
//                         order.metaInfo.createdBy === loggedInUser?.resourceId &&
//                         order.patientName === patientName
//                 );
//             }

//             else {

//                 filteredData = dataFilter?.filter(
//                     (order: any) => order?.metaInfo?.createdBy === loggedInUser?.resourceId
//                 );
//                 setUpdatedFilterDataFromStatus(filteredData)
//             }
//         } else {

//             if (orderStatus?.length && patientName == '') {

//                 filteredData = dataFilter?.filter(
//                     (order: any) => order?.status === orderStatus
//                 );
//             }
//             else if (orderStatus?.length && patientName) {

//                 filteredData = dataFilter.filter(
//                     (order: any) => order?.status === orderStatus && order?.metaInfo?.createdBy
//                 );
//                 const usingFuse = new Fuse(filteredData, {
//                     // useExtendedSearch: true,
//                     keys: BillingKeys,
//                 });

//                 const result = usingFuse.search(patientName).map((search) => search?.item);
//                 paginate(1);
//                 filteredData = result;
//                 setUser(e)
//                 setOrderDataByFilter(result);
//             }
//             else {
//                 filteredData = dataFilter;
//             }
//             setUser(false);
//         }

//         setOrderDataByFilter(filteredData);
//     };


//     //====================================clearing the filter ===============================
//     const clearFilter = () => {
//         setOrderDataByFilter([]);
//         setOrderStatus("none");
//         setPatientName("");
//         setPhoneNumber("");
//         setUser(false)
//         // getData(fromDateFilter, toDateFilter);
//         setAllDataFromStatus([]);
//         setCurrentPage(1);
//         setDateFilters(
//             {
//                 from: DEFAULT_DATE_RANGE[0].unix(),
//                 to: DEFAULT_DATE_RANGE[1].unix(),
//             }
//         )
//         setSelectedDateRanges(
//             DEFAULT_DATE_RANGE
//         );
//     };

//     const routeHandler = (deposit) => {
//         Router.push({
//             pathname: "../Deposits/depositCancelProgress/",
//             query: { depositId: deposit?.depositId, commanApproval: true },
//         });
//     };

//     const onDateChange = (dates: any, dateStrings: any) => {
//         setOrderStatus("")
//         setPatientName("")
//         setSelectedDateRanges(dates);
//         // remove filter and close calendar if there were no dates selected
//         if (!dates) {
//             setOpenCalendar(false);
//             setDateFilters({});
//         }
//     };
//     const onDaterangeCancel = () => {
//         setOpenCalendar(false);
//         // setting api last used date ranges in calendar UI accordingly
//         if (!dateFilters.from || !dateFilters.to) {
//             setSelectedDateRanges(null);
//         } else {
//             setSelectedDateRanges([
//                 moment(dateFilters.from * 1000),
//                 moment(dateFilters.to * 1000),
//             ]);
//         }
//     };

//     // dates -> [Moment, Moment],  dateStrings: [string, string]
//     const addDateFilter = () => {
//         const dates = selectedDateRanges;
//         if (dates && dates.length === 2) {
//             const dateFilters = {
//                 from: moment.unix(dates[0] / 1000).tz('Asia/Kolkata').startOf('day').unix(),
//                 to: moment.unix(dates[1] / 1000).tz('Asia/Kolkata').endOf('day').unix(),
//             };
//             setDateFilters(dateFilters);
//         } else {
//             setDateFilters({});
//         }
//         setOpenCalendar(false);
//     };

//     const showTrackApprovalsSlider = async (event: any) => {
//         const getApprovalsList = await ordersService
//             .getApprovalLog(event?.orderId)
//             .then((res) => {
//                 setApprovalListOrders(res?.data?.approvalList);//changeLog
//             });
//         setShowApprovalsSlider(true);
//     };
//     // console.log("check date", moment().subtract(1, "day"))

//     return (
//         <div className="overflow-hidden">
//             <div className="py-5 -mt-[19px]">
//                 <div className="-my-2 overflow-x-auto" style={{ maxHeight: "800px" }}>
//                     <div className="-mt-6 h-screen">
//                         <div className="p-4 pt-8 bg-surface pb-4">
//                             <div className="flex">
//                                 <div className="sm:mt-10 sm:col-span-1 sm:pr-5">
//                                     <label className="block text-gray-700 text-sm font-bold mb-2">
//                                         Filter By Date
//                                     </label>

//                                     <RangePicker
//                                         className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
//                                         ranges={{
//                                             Today: [
//                                                 moment().startOf("day").set({ hour: 0, minute: 0, second: 0 }),
//                                                 moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
//                                             ],
//                                             "Last Week": [
//                                                 moment().subtract(6, "days").startOf("day").set({ hour: 0, minute: 0, second: 0 }),
//                                                 moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
//                                             ],
//                                             "This Month": [
//                                                 moment().startOf("month").set({ hour: 0, minute: 0, second: 0 }),
//                                                 moment().endOf("month").set({ hour: 23, minute: 59, second: 59 })
//                                             ]
//                                         }}
//                                         open={openCalendar}
//                                         onChange={onDateChange}
//                                         disabledDate={(current) => current?.isAfter(moment())}
//                                         onOpenChange={(value: boolean) => {
//                                             // console.log({ value });
//                                             value && setOpenCalendar(true);
//                                         }}
//                                         value={selectedDateRanges}
//                                         renderExtraFooter={() => {
//                                             return (
//                                                 <>
//                                                     <Button
//                                                         type="primary"
//                                                         size={"small"}
//                                                         className="float-right mt-2"
//                                                         onClick={addDateFilter}
//                                                     >
//                                                         Ok
//                                                     </Button>
//                                                     <Button
//                                                         type="default"
//                                                         size={"small"}
//                                                         className="float-right mt-2 mr-2"
//                                                         onClick={onDaterangeCancel}
//                                                     >
//                                                         Cancel
//                                                     </Button>
//                                                 </>
//                                             );
//                                         }}
//                                     />
//                                 </div>
//                                 <div className="sm:mt-10 sm:col-span-1 sm:pr-5 ml-4">
//                                     <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
//                                         Filter By Customer
//                                     </label>
//                                     <input
//                                         placeholder="Name/PhoneNo/DepositId"
//                                         value={patientName}
//                                         className="max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                                         onChange={(e) => filterOrderByName(e)}
//                                         type="text"
//                                     />
//                                 </div>
//                                 <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
//                                     {/* <label className="block text-gray-700 text-sm font-bold mb-2">Reset Filters</label> */}
//                                     <button
//                                         onClick={clearFilter}
//                                         className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
//                                     >
//                                         Reset Filters
//                                     </button>

//                                 </div>
//                             </div>
//                         </div>

//                         <div className="p-4  mt-89 pb-4">
//                             {orderDataByFilter?.length >= 10 ? (
//                                 <div className="items-end ">
//                                     <Pagination
//                                         postPerPage={postPerPage}
//                                         totalPosts={orderDataByFilter?.length}
//                                         paginate={paginate}
//                                         currentPage={currentPage}
//                                         setCurrentPage={setCurrentPage}
//                                         disablePrevious={disablePrevious}
//                                         setDisablePrevious={setDisablePrevious}
//                                         disableNext={disableNext}
//                                         setDisableNext={setDisableNext}
//                                     />
//                                 </div>
//                             ) : (
//                                 ""
//                             )}
//                         </div>
//                         {oneHubUserPreferences?.preferenceInfo?.billing?.billingDashboard?.isBillingDashboardEnable ?

//                             <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
//                                 <div className="py-2 align-middle sm:px-6 lg:px-8">
//                                     <div className="overflow-x-auto h[42rem] mb-10 border-b border-gray-200 sm:rounded-lg shadow-lg">
//                                         <table className="min-w-full divide-y divide-gray-200">
//                                             <thead className="bg-gray-50">
//                                                 <tr>
//                                                     <th
//                                                         scope="col"
//                                                         className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                                     >
//                                                         S.No
//                                                     </th>
//                                                     <th
//                                                         scope="col"
//                                                         className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                                     >
//                                                         Deposit No
//                                                     </th>
//                                                     <th
//                                                         scope="col"
//                                                         className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                                     >
//                                                         Customer Name
//                                                     </th>
//                                                     <th
//                                                         scope="col"
//                                                         className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                                     >
//                                                         Mobile Number
//                                                     </th>

//                                                     <th
//                                                         scope="col"
//                                                         className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                                     >
//                                                         Service Amount
//                                                     </th>
//                                                     <th
//                                                         scope="col"
//                                                         className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                                     >
//                                                         Balance Deposit Amount
//                                                     </th>
//                                                     <th
//                                                         scope="col"
//                                                         className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                                     >
//                                                         Deposit Status
//                                                     </th>

//                                                     <th
//                                                         colSpan={3}
//                                                         className="px-6 py-3 text-center text-xs font-large text-gray-500 uppercase tracking-wider"
//                                                     >
//                                                         Actions
//                                                     </th>
//                                                 </tr>
//                                             </thead>

//                                             <tbody className="bg-white divide-y divide-gray-200">
//                                                 {loading && (
//                                                     <tr>
//                                                         <h1 className="m-4"> Loading...</h1>
//                                                         <td>
//                                                             <Loader />
//                                                         </td>
//                                                     </tr>
//                                                 )}
//                                                 {/* {depositsToBeCancelled?.data?.getOrders?.map((deposists : any, idx : any)) => ( */}
//                                                 {currentPostInPage?.length ? (
//                                                     currentPostInPage?.map((deposit: any, idx: any) => (
//                                                         <tr key={idx}>
//                                                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                                 {(currentPage - 1) * postPerPage + (idx + 1)}
//                                                             </td>
//                                                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                                 {deposit?.depositDisplayId}
//                                                             </td>
//                                                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                                 {deposit?.customerInfo?.fullName}
//                                                             </td>
//                                                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                                 {deposit?.customerInfo?.phone}
//                                                             </td>

//                                                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                                 {deposit?.convertToOrder?.[0]?.netValue ?
//                                                                     isFloat(deposit?.convertToOrder?.[0]?.netValue)
//                                                                         ? deposit?.convertToOrder?.[0]?.netValue
//                                                                         : deposit?.convertToOrder?.[0]?.netValue + '.00' : isFloat(deposit?.totalAmount)
//                                                                         ? deposit?.totalAmount
//                                                                         : deposit?.totalAmount + '.00'}

//                                                             </td>
//                                                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                                 {isFloat(deposit?.availableAmount)
//                                                                     ? deposit?.availableAmount
//                                                                     : deposit?.availableAmount + '.00'}
//                                                             </td>

//                                                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                                 <p
//                                                                     className={
//                                                                         deposit?.depositStatus ===
//                                                                             MedexOrderStatus.CANCELLATION_IN_PROGRESS
//                                                                             ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
//                                                                             : "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
//                                                                     }
//                                                                 >
//                                                                     {medexOrderStatusDisplayName(deposit?.depositStatus)}
//                                                                 </p>{" "}
//                                                             </td>
//                                                             <td
//                                                                 className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
//                                                                 onClick={() => {
//                                                                     routeHandler(deposit);
//                                                                 }}
//                                                             >
//                                                                 <div
//                                                                     className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                                                                     data-tip="Deposits"
//                                                                 >
//                                                                     <a
//                                                                         href="#"
//                                                                         className="text-indigo-600 hover:text-indigo-900"
//                                                                     >
//                                                                         <svg
//                                                                             xmlns="http://www.w3.org/2000/svg"
//                                                                             className="h-6 w-6"
//                                                                             fill="none"
//                                                                             viewBox="0 0 24 24"
//                                                                             stroke="currentColor"
//                                                                         >
//                                                                             <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
//                                                                         </svg>
//                                                                     </a>
//                                                                 </div>
//                                                             </td>
//                                                         </tr>
//                                                     ))
//                                                 ) : (
//                                                     <div className="items-center justify-between">
//                                                         <h2 className="px-6 py-4 text-sm font-medium text-500 text-center">
//                                                             No Data Found
//                                                         </h2>
//                                                     </div>
//                                                 )}
//                                             </tbody>
//                                         </table>
//                                     </div>
//                                 </div>
//                             </div>
//                             : <NotAuthorized />}
//                         <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />

//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// }

// export default CommanDepositApprovalDashboard;
// function isFloat(num: number) {
//     return typeof num === "number" && !Number.isInteger(num)
// }

import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Button,
  DatePicker,
  Input,
  message,
  Pagination,
  PaginationProps,
  Statistic,
  TableProps,
  Tooltip,
} from "antd";
import {
  ArrowCircleRightIcon,
  SearchIcon,
  XIcon,
} from "@heroicons/react/outline";
import moment from "moment";

import { disableFutureDates, formatUnixToDDMMYYYY, getDirtyValues } from "../../utilities/commons";
import { ApprovalType, MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import DataTable from "../../common/DataTable/DataTableComponent";
import StatusBadge from "../../common/Status/StatusBadge";
import ordersService from "../../services/orders.service";
import useDebounce from "../../hooks/useDebounce";

import "antd/dist/antd.css";

type PaginationData = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
};

const filters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  inputSearch: null,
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

const CommanDepositApprovalDashboard = () => {
  const { RangePicker } = DatePicker;
  const router: NextRouter = useRouter();
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [filterState, filterDispatch] = useReducer(FilterModeForDataReducer, filters);
  const [paginationState, paginationDispatch] = useReducer(paginationReducerFn, paginationData);
  const debouncedFetchProcedures = useDebounce<any>(fetchProcedures, 300);
  const [datePanel, setDatePanel] = useState<boolean>(false);

  function convertRepsonseToTableObj(data: any) {
    let arr: any[] = [];
    data.forEach((item: any) => {
      let obj: any = {
        id: item.depositId,
        depositNo: item.depositDisplayId,
        patientName: item.customerInfo.fullName,
        billNo: item.orderBillId,
        mobileNumber: item.customerInfo.appUserInfo.mobileNumber,
        serviceAmount: item?.convertToOrder?.[0]?.netValue ? item?.convertToOrder?.[0]?.netValue : item?.totalAmount,
        balanceAmount: item?.availableAmount,
        status: item.depositStatus,
      };
      arr.push(obj);
    });
    return arr;
  }

  useEffect(() => {
    debouncedFetchProcedures({ from: filterState?.dateRange?.[0], to: filterState?.dateRange?.[1], skip: 1, limit: 10 });
  }, []);

  async function fetchProcedures(payload: any): Promise<void> {
    const result: any = await ordersService.pendingApprovalsList({...payload, status: MedexOrderStatus.CANCELLATION_IN_PROGRESS, approvalType: ApprovalType.DEPOSIT_APPROVAL});
    let response: any = convertRepsonseToTableObj(result.approvalList.data);
    paginationDispatch({
      type: "totalItems",
      value: result.approvalList.totalCount,
    });
    setTableData(response);
    setLoading(false);
  }

  function routerHandler(record: any) {
    switch (record.status) {
        case MedexOrderStatus.CANCELLATION_IN_PROGRESS:
            router.push(`/billing/BillCancelProgressPage?orderId=${record.id}&commanApproval=true`);
            break;
        case MedexOrderStatus.DISCOUNT_PENDING:
            router.push(`/billing/discountApprovalPage?orderId=${record.id}&commanApproval=true`);
            break;
        case MedexOrderStatus.POSTBILL_DISCOUNT:
            if (record.orderType === MedexOrderType.RETAIL) {
                router.push(`/billing/postBillDiscountApprovalPage?orderId=${record.id}&commanApproval=true`);
            }
            break;
        case MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING:
            router.push(`/billing/valueTransferApprovalPage?orderId=${record.id}&commanApproval=true`);
            break;
        default:
            message.error("Invalid Operation.", 2);
            break;
    }
  }

  function searchFilter() {
    const { dateRange, inputSearch } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage,
        search: inputSearch,
        from: dateRange ? dateRange[0]: null,
        to:dateRange ? dateRange[1] : null,
      };
    } else {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage,
        from: filterState.dateRange[0],
        to: filterState.dateRange[1],
      };
    }
    setLoading(true);
    debouncedFetchProcedures(payload);
  }

  function clearFilters() {
    filterDispatch({});
    paginationDispatch({});
    setLoading(true);
    debouncedFetchProcedures({
      limit: paginationState.pageSize,
      skip: paginationState.currentPage,
      from: filterState.dateRange[0],
      to: filterState.dateRange[1],
    });
  }

  const columnsList: TableProps<any>["columns"] = [
    {
      key: "id",
      title: "S.No",
      dataIndex: "id",
      render(value, record, index) {
        return <div className="w-8">{(paginationState.pageSize * (paginationState.currentPage - 1)) + index + 1}</div>;
      },
      fixed: "left",
    },
    {
      key: "depositNo",
      title: "Deposit No",
      dataIndex: "depositNo",
      render(value, record, index) {
        return <div className="w-28">{value || "--"}</div>;
      },
      fixed: "left",
    },
    {
      key: "patientName",
      title: "Patient Name",
      dataIndex: "patientName",
      render(value, record, index) {
        return <div className="w-40">{value || "--"}</div>;
      },
    },
    {
      key: "mobileNumber",
      title: "Mobile Number",
      dataIndex: "mobileNumber",
      render(value, record, index) {
        return <div className="w-28">{value || "--"}</div>;
      },
    },
    {
      key: "serviceAmount",
      title: "Service Amount",
      dataIndex: "serviceAmount",
      render(value, record, index) {
        return <div className="w-28"><Statistic
            prefix={"₹"}
            valueStyle={{ fontSize: "14px" }}
            value={value || 0}
            precision={2}
          /></div>;
      },
    },
    {
      key: "balanceAmount",
      title: "Balance Amount",
      dataIndex: "balanceAmount",
      render(value, record, index) {
        return <div className="w-28"><Statistic
            prefix={"₹"}
            valueStyle={{ fontSize: "14px" }}
            value={value || 0}
            precision={2}
          /></div>;
      },
    },
    {
      key: "status",
      title: "Status",
      dataIndex: "status",
      fixed: "right",
      render(value, record, index) {
        return (
          <div className="w-48">
            <StatusBadge status={value} />
          </div>
        );
      },
    },
    {
      key: "actions",
      title: "Actions",
      dataIndex: "actions",
      fixed: "right",
      render(value, record, index) {
        return (
          <Tooltip title="View Deposit Info">
            <Button
              className="flex items-center justify-center w-16"
              type="text"
              icon={<ArrowCircleRightIcon width={24} height={24} />}
              onClick={() =>
                router.push(
                  `/Deposits/depositCancelProgress?depositId=${record.id}&commanApproval=true`
                )
              }
            ></Button>
          </Tooltip>
        );
      },
    },
  ];

  const title = () => (
    <div className="flex md:flex-row sm:flex-col gap-2 flex-col md:justify-between md:items-center w-full">
      <div className="flex md:flex-row sm:flex-col flex-col items-center gap-2">
        <RangePicker
            id="rangePicker"
            className="rounded-md hover:border-green-200 w-60"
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
        <Input
          placeholder="Search by Deposit Id, Patient Name, Mobile No"
          value={filterState.inputSearch}
          className="lg:w-96 rounded-md h-8 mb-0 border-gray-200"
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

  const showTotal: PaginationProps["showTotal"] = (total: number) => `Total ${total} items`;

  const handleChange = (page: any, pageSize: any): void => {
    const { dateRange, inputSearch } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page,
        search: inputSearch,
        from: dateRange ? dateRange[0]: null,
        to:dateRange ? dateRange[1] : null,
      };
    } else {
      payload = {
        skip: page,
        limit: pageSize,
        from: filterState.dateRange[0],
        to: filterState.dateRange[1],
      };
    }
    setLoading(true);
    debouncedFetchProcedures(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  };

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
    <div className="flex-1 overflow-auto">
      <DataTable
        title={title}
        footer={null}
        loading={loading}
        rowKey={(item: any) => `${item.id}`}
        columns={columnsList}
        dataSource={tableData}
        emptyText="No Data Found"
        scrollY={window.innerHeight - 400}
        styles={{ height: "calc(100vh - 236px)" }}
      />
      {footer()}
    </div>
  );
};

export default CommanDepositApprovalDashboard;


