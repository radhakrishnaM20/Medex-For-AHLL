// import React, { useEffect, useState } from "react";
// import depositservice from "../../services/deposit.service";
// import { useRouter } from "next/router";
// import { DepositStatus } from "../../models/MedexOrder";
// import Loader from "../Billing/Loader";
// import PaginationAndFilter from "../Billing/PaginationAndFilter";
// import { useAppSelector } from "../../redux/hooks";
// import { medexDepositStatusDisplayName } from "../../models/MedexOrder";
// import SearchFilters from "./SearchFilters";
// import SearchFilter from "./SearchFilters";
// import { dateNew } from "../Billing/ReUsableFunctions";
// import { DatePicker, Button } from "antd";
// import moment from "moment";
// import { Combobox, Dialog, Transition } from "@headlessui/react";
// const { RangePicker } = DatePicker;
// import Pagination from "../Billing/Pagination";
// import Fuse from "fuse.js";
// import { addDays, isToday } from "date-fns";
// import "antd/dist/antd.css";
// import { Sku_Category, Sku_Type } from "../../models/MedexSku";

// import 'moment-timezone';

// function DepositDashboard() {
//   const DEFAULT_DATE_RANGE: any = [
//     moment.tz("Asia/Kolkata").startOf('day'),
//     moment.tz("Asia/Kolkata").endOf('day')
//   ];
//   const [depositeFilter, setDepositeFilter] = useState('')
//   const [depositStatus, setDepositStatus] = useState('')
//   const [currentPage, setCurrentPage] = useState(1);

//   const [allDataFromStatus, setAllDataFromStatus] = useState([]);
//   const [getDataFromDates, setGetDataFromDates] = useState([]);
//   const [storeAllData, setStoreAllData] = useState([]);
//   const [statusByNameEnable, setStatusByNameEnable] = useState(false);
//   const [getOrders, setGetOrders] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [patientName, setPatientName] = useState("");
//   const [disablePrevious, setDisablePrevious] = useState(false);
//   const [disableNext, setDisableNext] = useState(false);
//   const [filterOrdersByStatus, setFilterOrderyByStatus] = useState([])
//   const postPerPage = 10;
//   const [dateFilters, setDateFilters] = useState<any>({
//     from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
//     to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
//   });
//   const [selectedDateRanges, setSelectedDateRanges] =
//     useState<any>(DEFAULT_DATE_RANGE);
//   const [openCalendar, setOpenCalendar] = useState<boolean>(false);

//   const [state, setState] = useState([
//     {
//       startDate: new Date(),
//       endDate: addDays(new Date(), 0),
//       key: "selection",
//     },
//   ]);
//   const [fromDateFilter, setFromDateFilter] = useState(
//     state?.[0]?.startDate.toLocaleDateString()
//   );
//   const [toDateFilter, setToDateFilter] = useState(
//     addDays(state?.[0]?.endDate, 0).toLocaleDateString()
//   );
//   const [orderDataByFilter, setOrderDataByFilter] = useState([]);
//   const loggedInUser: any = useAppSelector(
//     (state: any) => state.loggedInUserInfo
//   );
//   const AllDeposits = async () => {
//     setLoading(true);
//     const getAllDeposits: any = await depositservice.getAllDeposits(
//       loggedInUser?.decodedTokenInfo?.facility?.facilityId
//     );
//     // setGetOrders(getAllDeposits?.data?.depositData);
//     // setOrderDataByFilter(getAllDeposits?.data?.depositData);
//     setLoading(false);
//   };

//   const router = useRouter();

//   const indexOfLastPost = currentPage * postPerPage;
//   const indexOfFirstPost = indexOfLastPost - postPerPage;
//   const currentPostInPage = orderDataByFilter?.slice(
//     indexOfFirstPost,
//     indexOfLastPost
//   );
//   // const servicesUsed = () => {
//   //   currentPostInPage.map((items: any) => {
//   //     console.log(items, "helloo");
//   //     // items?.convertedInfo?.ConvertedOrder.map((services:any)=>{
//   //     //   console.log(services?.length, "used services");
//   //     // })
//   //   });
//   // };

//   const searchKeyForDeposit = [
//     "customerInfo.fullName",
//     "customerInfo.phone",
//     "customerInfo.email",
//     "customerInfo.appUserDisplayId",
//     "depositDisplayId",
//   ];

//   const getFromDate = (item: any) => {
//     setState([item.selection]);
//     let fromDate = item?.selection?.startDate.toLocaleDateString();
//     let toDate = item?.selection?.endDate.toLocaleDateString();

//     setFromDateFilter(fromDate);
//     setToDateFilter(toDate);
//   };

//   useEffect(() => {
//     if (
//       dateFilters && loggedInUser?.facilites?.facilityId
//         ? loggedInUser?.facilites?.facilityId
//         : loggedInUser?.decodedTokenInfo?.facility?.facilityId
//     ) {
//       getData(dateFilters);
//     }
//   }, [
//     loggedInUser?.facilites?.facilityId
//       ? loggedInUser?.facilites?.facilityId
//       : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//     dateFilters,
//   ]);

//   const filterOrderByName = (e: any) => {
//     let SerchValue = e.target.value.split(' ').map((word:any) => word.trim()).join(' ');
//     let tempOrdersArray = getOrders
//     if (depositStatus.length || depositStatus === 'Select All') {
//       tempOrdersArray = filterOrdersByStatus
//     }
//     let filterSearchKeys = searchKeyForDeposit;
//     if (searchKeyForDeposit?.length) {
//       filterSearchKeys = searchKeyForDeposit;
//     }

//     setPatientName(() => SerchValue);

//     const usingFuse = new Fuse(tempOrdersArray, {
//       // useExtendedSearch: true,
//       keys: filterSearchKeys,
//     });

//     let result: any = usingFuse.search(`^${SerchValue}`).map((search) => search.item);
//     paginate(1);
//     setOrderDataByFilter(
//       result.length ? result : getOrders.length ? getOrders : null
//     );
//   };

//   const getData = async (dateFilters: any) => {
//     setLoading(true);
//     setOrderDataByFilter([]);
//     let from =moment.unix(dateFilters?.from).unix(); //.add(5, 'hours').add(30, 'minutes').unix(); //dateFilters.from;
//     let to = moment.unix(dateFilters?.to).unix(); //.add(5, 'hours').add(30, 'minutes').unix();//dateFilters.to;

//     const filterData = {
//       "facilityId": loggedInUser.decodedTokenInfo.facility.facilityId,
//       from,
//       to
//     }
//     const orderStatus = await depositservice.getDepositList(
//       // loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//       filterData
//     );
//     // console.log(orderStatus, "orderStatus")
//     setOrderDataByFilter(orderStatus?.data?.depositData);
//     setGetDataFromDates(orderStatus?.data?.depositData);
//     setStoreAllData(orderStatus?.data?.depositData);
//     setGetOrders(orderStatus?.data?.depositData)
//     try {
//       setLoading(true);
//       setLoading(false);
//     } catch (error: any) {
//       // console.log(error.message);
//     }
//     setLoading(false);
//   };

//   const clearFilter = () => {
//     // setOrderDataByFilter(getOrders);
//     setDepositeFilter("")
//     setPatientName("");
//     setDateFilters(null);
//     setSelectedDateRanges(null)
//     setDateFilters(
//       {
//         from: DEFAULT_DATE_RANGE[0].unix(),
//         to: DEFAULT_DATE_RANGE[1].unix(),
//       }
//     )
//     setSelectedDateRanges(
//       isToday
//     );
//   };

//   const paginate = (pageNumber: number) => {
//     setCurrentPage(pageNumber),
//       setDisablePrevious(false),
//       setDisableNext(false),
//       pageNumber * postPerPage >= getOrders.length
//         ? setDisableNext(true)
//         : setDisableNext(false),
//       pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
//   };

//   const updateDataFromStatus = (status: any) => {
//     setDepositeFilter(status)
//     if (status == 'Select All') {
//       setOrderDataByFilter(getOrders)
//     }
//     let tempOrdersArray = getOrders
//     if (status || patientName) {
//       if (patientName.length) {
//         tempOrdersArray = orderDataByFilter
//       }
//       setDepositStatus(status)
//       let tempData = getOrders?.filter((order: any) => order.depositStatus == status)

//       setOrderDataByFilter(tempData)
//       setFilterOrderyByStatus(tempData)
//       setStatusByNameEnable(true)
//     }
//     if (patientName && status) {
//       let tempData = getOrders?.filter(
//         (order: any) => ((order?.customerInfo?.fullName === patientName ||
//           order?.customerInfo?.phone === patientName || order?.customerInfo?.appUserDisplayId === patientName) && order?.depositStatus === status)
//       )
//       setOrderDataByFilter(tempData);
//     }

//   }
//   const onDateChange = (dates: any, dateStrings: any) => {
//     setSelectedDateRanges(dates);
//     // remove filter and close calendar if there were no dates selected
//     if (!dates) {
//       setOpenCalendar(false);
//       setDateFilters({});
//     }
//   };
//   const onDaterangeCancel = () => {
//     setOpenCalendar(false);
//     // setting api last used date ranges in calendar UI accordingly
//     if (!dateFilters.from || !dateFilters.to) {
//       setSelectedDateRanges(null);
//     } else {
//       setSelectedDateRanges([
//         moment(dateFilters.from * 1000),
//         moment(dateFilters.to * 1000),
//       ]);
//     }
//   };

//   const addDateFilter = () => {
//     const dates = selectedDateRanges;
//     if (dates && dates.length === 2) {
//       const dateFilters = {
//         from: moment.unix(dates[0] / 1000).tz('Asia/Kolkata').startOf('day').unix(),
//         to: moment.unix(dates[1] / 1000).tz('Asia/Kolkata').endOf('day').unix(),
//       };
//       setDateFilters(dateFilters);
//     } else {
//       setDateFilters({});
//     }
//     setOpenCalendar(false);
//   };

//   useEffect(() => {
//     AllDeposits();
//     // servicesUsed();
//   }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

//   const filterOrderByStatus = (e: any) => {
//     setDepositStatus(e.target.value);
//     if (e.target.value === "none") {
//       getData(dateFilters);
//     }
//     let tempData = getDataFromDates.filter(
//       (orders: any) => orders?.status === e.target.value
//     );
//     setOrderDataByFilter(tempData);
//     setAllDataFromStatus(tempData);
//   };
//   return (
//     <>
//       <div className="-mt-6 h-screen">
//         <div className="p-4 pt-8 bg-surface pb-4">
//           <div className="flex">
//             <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
//               <label className="block text-gray-700 text-sm font-bold mb-2">
//                 Filter By Date
//               </label>
//               <RangePicker
//                 className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
//                 ranges={{
//                   Today: [
//                     moment().startOf("day").set({ hour: 0, minute: 0, second: 0 }),
//                     moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
//                   ],
//                   "Last Week": [
//                     moment().subtract(6, "days").startOf("day").set({ hour: 0, minute: 0, second: 0 }),
//                     moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
//                   ],
//                   "This Month": [
//                     moment().startOf("month").set({ hour: 0, minute: 0, second: 0 }),
//                     moment().endOf("month").set({ hour: 23, minute: 59, second: 59 })
//                   ]
//                 }}
//                 open={openCalendar}
//                 onChange={onDateChange}
//                 disabledDate={(current) => current.isAfter(moment())}
//                 onOpenChange={(value: boolean) => {
//                   // console.log({ value });
//                   value && setOpenCalendar(true);
//                 }}
//                 value={selectedDateRanges}
//                 renderExtraFooter={() => {
//                   return (
//                     <>
//                       <Button
//                         type="primary"
//                         size={"small"}
//                         className="float-right mt-2"
//                         onClick={addDateFilter}
//                       >
//                         Ok
//                       </Button>
//                       <Button
//                         type="default"
//                         size={"small"}
//                         className="float-right mt-2 mr-2"
//                         onClick={onDaterangeCancel}
//                       >
//                         Cancel
//                       </Button>
//                     </>
//                   );
//                 }}
//               />
//             </div>
//             <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-5">
//               <label className="block text-gray-700 text-sm font-bold mb-2 pl-2">
//                 Filter By Status
//               </label>
//               <select
//                 className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                 value={depositeFilter}
//                 onChange={(e) => updateDataFromStatus(e.target.value)}  >
//                 {" "}
//                 <option>Select All</option>
//                 <option>{DepositStatus?.NEW}</option>
//                 <option>{DepositStatus?.DEPOSITED}</option>
//                 <option>{DepositStatus?.CONVERTED}</option>
//                 <option>{DepositStatus?.CLOSED}</option>
//                 <option>{DepositStatus?.CANCELLED}</option>
//                 <option>{DepositStatus?.CANCELLATION_IN_PROGRESS}</option>
//               </select>
//             </div>

//             <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-5">
//               <label className="block text-gray-700 text-sm font-bold mb-2 pl-5">
//                 Filter By Customer
//               </label>
//               <Combobox>
//                 <Combobox.Input
//                   className="max-w-sm ml-5 w-56 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                   placeholder="Name/UHID/DepositID"
//                   value={patientName}
//                   onChange={(e) => filterOrderByName(e)}
//                 />
//               </Combobox>
//             </div>

//             <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto flex items-center">
//               <button
//                 onClick={clearFilter}
//                 className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-2">
//                 Reset Filters
//               </button>
//             </div>
//           </div>
//         </div>
//         <div className="mt-3">
//           <Pagination
//             postPerPage={postPerPage}
//             totalPosts={orderDataByFilter?.length}
//             paginate={paginate}
//             currentPage={currentPage}
//             setCurrentPage={setCurrentPage}
//             disablePrevious={disablePrevious}
//             setDisablePrevious={setDisablePrevious}
//             disableNext={disableNext}
//             setDisableNext={setDisableNext}
//           />
//           <br />
//         </div>

//         {loading && <Loader />}
//         {/* <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12"> */}
//         {/* <div className="py-2 align-middle sm:px-6 lg:px-8"> */}
//         <div className="flex flex-col overflow-y-scroll overflow-x-scroll">
//           <div className="lg:h-[27rem]">
//             <table className="w-full p-2 m-1 divide-gray-200">

//               <thead className="bg-gray-100">
//                 <tr>
//                   <th
//                     scope="col"
//                     className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                   >
//                     Sno
//                   </th>
//                   <th
//                     scope="col"
//                     className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                   >
//                     Deposit Id
//                   </th>
//                   <th
//                     scope="col"
//                     className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                   >
//                     Date
//                   </th>
//                   <th
//                     scope="col"
//                     className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                   >
//                     Service Item
//                   </th>
//                   <th
//                     scope="col"
//                     className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider "
//                   >
//                     Customer Name
//                   </th>
//                   <th
//                     scope="col"
//                     className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider "
//                   >
//                     Customer UHID
//                   </th>
//                   <th
//                     scope="col"
//                     className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                   >
//                     Amount
//                   </th>
//                   <th
//                     scope="col"
//                     className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                   >
//                     Deposited Amount
//                   </th>
//                   <th
//                     scope="col"
//                     className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                   >
//                     Quantity
//                   </th>
//                   <th
//                     scope="col"
//                     className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                   >
//                     Services Used
//                   </th>
//                   <th
//                     scope="col"
//                     className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                   >
//                     Deposit Status
//                   </th>
//                   <th
//                     scope="col"
//                     className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                   >
//                     Deposit
//                   </th>
//                   {/* <th
//                             scope="col"
//                             className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                           >
//                             Create Order
//                           </th> */}
//                 </tr>
//               </thead>
//               <tbody className="bg-onPrimary divide-y divide-gray-200">
//                 {currentPostInPage?.length
//                   ? currentPostInPage.map((contest: any, idx: any) => (
//                     <tr key={idx}>
//                       <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
//                         {(currentPage - 1) * postPerPage + (idx + 1)}
//                       </td>
//                       <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
//                         {contest?.depositDisplayId}
//                       </td>
//                       <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">

//                         {contest?.createdAt
//                           ? dateNew(contest?.createdAt)
//                           : ""}
//                       </td>
//                       <td className="text-left px-3 py-4 text-sm text-gray-500">
//                         {contest?.skus?.[0]?.itemName}
//                       </td>
//                       <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
//                         {contest?.customerInfo?.fullName}
//                       </td>
//                       <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
//                         {contest?.customerInfo?.appUserDisplayId}
//                       </td>
//                       {/* <td className="whitespace-nowrap  text- px-3 py-4 text-sm text-gray-500">
//                               {contest?.customerInfo?.phone}
//                             </td> */}
//                       <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
//                         {isFloat(contest?.totalAmount)
//                           ? Number(contest?.totalAmount).toFixed(2)
//                           : contest?.totalAmount + '.00'}
//                       </td>
//                       <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
//                         {isFloat(contest?.paidAmount)
//                           ? Number(contest?.paidAmount).toFixed(2)
//                           : contest?.paidAmount + '.00'}
//                       </td>
//                       <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
//                         {contest?.skus?.[0]?.quantity}
//                       </td>
//                       <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
//                         {(contest?.skus[0]?.itemType === Sku_Type?.SERVICE) ? contest?.convertedInfo?.length
//                           : contest?.skus[0]?.itemType === Sku_Type?.PACKAGE && contest?.skus[0]?.packageCategory !== Sku_Category?.MULTI_VISIT_PACKAGE ? contest?.convertedInfo?.length
//                             : contest?.skus[0]?.packageCategory === Sku_Category?.MULTI_VISIT_PACKAGE && contest?.depositStatus === DepositStatus?.PARTIALLY_CONVERTED ? 0 : 1}
//                       </td>
//                       <td className="whitespace-nowrap  text-  px-3 py-4 text-sm text-gray-500">
//                         <span
//                           className={
//                             contest?.depositStatus === DepositStatus.CONVERTED
//                               ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
//                               : contest?.depositStatus ===
//                                 DepositStatus.DEPOSITED
//                                 ? "bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
//                                 : contest?.depositStatus ===
//                                   DepositStatus.CLOSED
//                                   ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
//                                   : contest?.depositStatus ===
//                                     DepositStatus.CANCELLED
//                                     ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
//                                     : contest?.depositStatus ===
//                                       DepositStatus.CANCELLATION_IN_PROGRESS
//                                       ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
//                                       : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
//                           }
//                         >
//                           {medexDepositStatusDisplayName(
//                             contest?.depositStatus
//                           )}
//                         </span>
//                       </td>

//                       <td className="whitespace-nowrap  text-  px-3 py-4 text-sm text-gray-500">
//                         <div className="space-x-3 space-y-3">
//                           <div
//                             className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                             data-tip="Deposits"
//                           >
//                             <a
//                               href="#"
//                               className="inline-flex items-center text-indigo-600 hover:text-indigo-900"
//                               onClick={() =>
//                                 router.push({
//                                   pathname: "/Deposits/createDeposit",
//                                   query: {
//                                     depositId: contest?.depositId,
//                                   },
//                                 })
//                               }
//                             >
//                               <svg
//                                 xmlns="http://www.w3.org/2000/svg"
//                                 className="h-6 w-6 hover:fill-slate-300 "
//                                 fill="none"
//                                 viewBox="0 0 24 24"
//                                 stroke="currentColor"
//                               >
//                                 <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
//                               </svg>
//                             </a>
//                           </div>
//                         </div>
//                       </td>

//                       {/* <td className="whitespace-nowrap  text-  px-3 py-4 text-sm text-gray-500">
//                                   <button
//                                     className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-violet-500 hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//                                     type="button"
//                                     // disabled={contest?.skus?.[0]?.quantity <= contest?.convertedInfo?.length ||

//                                     //   (contest?.depositStatus === DepositStatus.CANCELLATION_IN_PROGRESS ||
//                                     //   contest?.depositStatus === DepositStatus.CANCELLED
//                                     // //   ||
//                                     // // contest?.skus?.itemType!=="package" && contest?.depositStatus === DepositStatus.CLOSED)
//                                     //   )
//                                     // }
//                                     disabled={
//                                       //   contest?.skus?.[0]?.quantity <=
//                                       //     contest?.convertedInfo?.length ||
//                                       contest?.depositStatus ===
//                                         DepositStatus.CANCELLATION_IN_PROGRESS ||
//                                       contest?.depositStatus ===
//                                         DepositStatus.CANCELLED
//                                       //     //||
//                                       //   // contest?.depositStatus ===
//                                       //   //   DepositStatus.CLOSED
//                                     }
//                                     onClick={() =>
//                                       router.push({
//                                         pathname: "/Deposits/depositToOrder",
//                                         query: {
//                                           depositId: contest?.depositId,
//                                         },
//                                       })
//                                     }
//                                   >
//                                     Create Order
//                                   </button>
//                                 </td> */}
//                     </tr>
//                   ))
//                   : ""}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }
// export default DepositDashboard;

// function isFloat(num: number) {
//   return typeof num === "number" && !Number.isInteger(num)
// }

import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Button,
  DatePicker,
  Input,
  Pagination,
  PaginationProps,
  Select,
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

import {
  disableFutureDates,
  formatUnixToDDMMYYYY,
  getDirtyValues,
} from "../../utilities/commons";
import { DepositStatus } from "../../models/MedexOrder";
import DataTable from "../../common/DataTable/DataTableComponent";
import { Sku_Category, Sku_Type } from "../../models/MedexSku";
import depositservice from "../../services/deposit.service";
import StatusBadge from "../../common/Status/StatusBadge";
import useDebounce from "../../hooks/useDebounce";

import "antd/dist/antd.css";

type PaginationData = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
};

const filters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  selectType: null,
  inputSearch: null,
};

const selectOptions = [
  {
    label: "New",
    value: DepositStatus.NEW,
    color: "oklch(72.3% 0.219 149.579)",
  },
  {
    label: "Deposited",
    value: DepositStatus.DEPOSITED,
    color: "oklch(76.8% 0.233 130.85)",
  },
  {
    label: "Partially Converted",
    value: DepositStatus.PARTIALLY_CONVERTED,
    color: "oklch(79.5% 0.184 86.047)",
  },
  {
    label: "Converted",
    value: DepositStatus.CONVERTED,
    color: "oklch(62.7% 0.265 303.9)",
  },
  {
    label: "Closed",
    value: DepositStatus.CLOSED,
    color: "oklch(62.3% 0.214 259.815)",
  },
  {
    label: "Cancellation In Progress",
    value: DepositStatus.CANCELLATION_IN_PROGRESS,
    color: "oklch(70.5% 0.213 47.604)",
  },
  {
    label: "Cancelled",
    value: DepositStatus.CANCELLED,
    color: "oklch(63.7% 0.237 25.331)",
  },
];

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "inputSearch":
      return { ...state, inputSearch: action.value };
    case "dateRange":
      return { ...state, dateRange: action.value };
    case "selectType":
      return { ...state, selectType: action.value };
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

const { RangePicker } = DatePicker;
const { Option } = Select;

const DepositDashboard = () => {
  const router: NextRouter = useRouter();
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );
  const debouncedFetchProcedures = useDebounce<any>(fetchProcedures, 300);

  function convertRepsonseToTableObj(data: any) {
    let arr: any[] = [];
    data.forEach((item: any) => {
      let obj: any = {
        id: item.depositId,
        depositNo: item.depositDisplayId,
        depositDate: item.createdAt,
        serviceItem: item.skus[0]?.itemName,
        patientName: item.customerInfo.fullName,
        uhid: item.customerInfo.appUserDisplayId,
        amount: item.totalAmount,
        depositedAmount: item.paidAmount,
        quantity: item.skus[0]?.quantity,
        servicesUsed:
          item?.skus[0]?.itemType === Sku_Type?.SERVICE
            ? item?.convertedInfo?.length
            : item?.skus[0]?.itemType === Sku_Type?.PACKAGE &&
              item?.skus[0]?.packageCategory !==
                Sku_Category?.MULTI_VISIT_PACKAGE
            ? item?.convertedInfo?.length
            : item?.skus[0]?.packageCategory ===
                Sku_Category?.MULTI_VISIT_PACKAGE &&
              item?.depositStatus === DepositStatus?.PARTIALLY_CONVERTED
            ? 0
            : 1,
        status: item.depositStatus,
      };
      arr.push(obj);
    });
    return arr;
  }

  useEffect(() => {
    debouncedFetchProcedures({
      skip: 1,
      limit: 10,
      from: filters.dateRange[0],
      to: filters.dateRange[1],
    });
  }, []);

  async function fetchProcedures(payload: any): Promise<void> {
    const result: any = await depositservice.getAllDepositsList({
      ...payload,
    });
    let response: any = convertRepsonseToTableObj(result.depositData.data);
    paginationDispatch({
      type: "totalItems",
      value: result.depositData.totalCount,
    });
    setTableData(response);
    setLoading(false);
  }

  function searchFilter() {
    const { dateRange, inputSearch, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage,
        search: inputSearch,
        from: dateRange ? dateRange[0] : null,
        to: dateRange ? dateRange[1] : null,
        status: selectType,
      };
    } else {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage,
        from: filters.dateRange[0],
        to: filters.dateRange[1],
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
      from: filters.dateRange[0],
      to: filters.dateRange[1],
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
      key: "depositDate",
      title: "Date",
      dataIndex: "depositDate",
      render(value, record, index) {
        return (
          <div className="w-20">{formatUnixToDDMMYYYY(value) || "--"}</div>
        );
      },
    },
    {
      key: "serviceItem",
      title: "Service Item",
      dataIndex: "serviceItem",
      render(value, record, index) {
        return <div className="w-40">{value || "--"}</div>;
      },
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
      key: "uhid",
      title: "Customer UHID",
      dataIndex: "uhid",
      render(value, record, index) {
        return <div className="w-32">{value || "--"}</div>;
      },
    },
    {
      key: "amount",
      title: "Amount",
      dataIndex: "amount",
      render(value, record, index) {
        return (
          <div className="w-28">
            <Statistic
              prefix={"₹"}
              valueStyle={{ fontSize: "14px" }}
              value={value || 0}
              precision={2}
            />
          </div>
        );
      },
    },
    {
      key: "depositedAmount",
      title: "Deposited Amount",
      dataIndex: "depositedAmount",
      render(value, record, index) {
        return (
          <div className="w-32">
            <Statistic
              prefix={"₹"}
              valueStyle={{ fontSize: "14px" }}
              value={value || 0}
              precision={2}
            />
          </div>
        );
      },
    },
    {
      key: "quantity",
      title: "Quantity",
      dataIndex: "quantity",
      render(value, record, index) {
        return <div className="w-16">{value}</div>;
      },
    },
    {
      key: "servicesUsed",
      title: "Services Used",
      dataIndex: "servicesUsed",
      render(value, record, index) {
        return <div className="w-24">{value || 0}</div>;
      },
    },
    {
      key: "status",
      title: "Status",
      dataIndex: "status",
      fixed: "right",
      render(value, record, index) {
        return (
          <div className="w-40">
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
        function handleRouteInfo() {
          router.push(`/Deposits/createDeposit?depositId=${record.id}`);
        }

        return (
          <Tooltip title="View Deposit Info">
            <Button
              className="flex items-center justify-center w-16"
              type="text"
              icon={<ArrowCircleRightIcon width={24} height={24} />}
              onClick={() => handleRouteInfo()}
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
          id="orderStatus"
          size="middle"
          value={filterState.selectType}
          allowClear
          popupClassName="overflow-x-auto"
          placeholder="Select Deposit Status"
          onChange={(e: any) =>
            filterDispatch({
              type: "selectType",
              value: e === undefined ? null : e,
            })
          }
          onSelect={(e) => filterDispatch({ type: "selectType", value: e })}
          style={{ width: "200px" }}
          className="rounded-md shadow-sm text-sm"
        >
          {selectOptions.map((item) => (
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
        <Input
          placeholder="Search by Deposit No, Patient Name, Mobile No"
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

  const showTotal: PaginationProps["showTotal"] = (total: number) =>
    `Total ${total} items`;

  const handleChange = (page: any, pageSize: any): void => {
    const { inputSearch, dateRange, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page,
        search: inputSearch,
        from: dateRange ? dateRange[0] : null,
        to: dateRange ? dateRange[1] : null,
        status: selectType,
      };
    } else {
      payload = {
        skip: page,
        limit: pageSize,
        from: filters.dateRange[0],
        to: filters.dateRange[1],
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
        emptyText="No Deposits Found"
        scrollY={window.innerHeight - 320}
        styles={{ height: "calc(100vh - 198px)" }}
      />
      {footer()}
    </div>
  );
};

export default DepositDashboard;
