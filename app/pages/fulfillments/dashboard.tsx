/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
// import React, { useEffect, useRef, useState } from "react";
// import { SearchIcon } from "@heroicons/react/solid";
// import { Combobox, Dialog, Transition } from "@headlessui/react";
// import Router from "next/router";
// import moment from "moment";
// import NProgress from "nprogress";
// import fulfillmentService from "../../services/fulfillment.service";
// import { toast } from "react-toastify";
// import { Status } from "../../constants/orders.constants";
// import "antd/dist/antd.css";
// import { DatePicker, Button } from "antd";
// import FullfillmentSlider from "../../components/fullfillments/fullFillmentsSlider";
// import {
//   medexFulfillmentDisplayName,
//   MedexFulfillmentStatus,
// } from "../../models/MedexOrder";
// import Fuse from "fuse.js";
// import { paginateIndex } from "../../components/Billing/ReUsableFunctions";
// import Pagination from "../../components/Billing/Pagination";
// import Loader from "../../components/Billing/Loader";
// import { PREFERENCE_TYPES } from "../../constants";
// import { useAppSelector } from "../../redux/hooks";
// import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
// import "moment-timezone";

import FulfillmentsDashboard from "../../components/fullfillments/DashBoard";

// import department from "../../services/department.service";
// import { CheckIcon } from "@heroicons/react/outline";

// const { RangePicker } = DatePicker;

// function classNames(...classes: any) {
//   return classes.filter(Boolean).join(" ");
// }

// class Constants {
//   static FIRSTPAGE = "firstPage";
//   static NEXTPAGE = "nextPage";
//   static PREVIOUSPAGE = "previousPage";
//   static LASTPAGE = "lastPage";
//   static ITEMS_PER_PAGE = 10;
// }

const Mainbody = () => {
  // const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  // // Default date range - Last week
  // const DEFAULT_DATE_RANGE: any = [
  //   moment.tz("Asia/Kolkata").startOf("day"),
  //   moment.tz("Asia/Kolkata").endOf("day"),
  // ];
  // const [open, setOpen] = useState<boolean>(false);
  // const [dailogData, setDailogData] = useState<any>();
  // const [selectedValue, setSelectedValue] = useState<any>("");
  // const [subStatus, setSubStatus] = useState<any>("");
  // const [fulfillments, setFulfillments] = useState<Array<any>>([]);
  // const [totalFulfillments, setTotalFulfillments] = useState<any>(0);
  // const [allDataFromStatus, setAllDataFromStatus] = useState([]);
  // const [statusesArray, setStatusesArray] = useState<any>();
  // const [patientName, setPatientName] = useState("");
  // const [storeAllData, setStoreAllData] = useState([]);
  // const [statusByNameEnable, setStatusByNameEnable] = useState(false);
  // const [orderDataByFilter, setOrderDataByFilter] = useState<any>();
  // const [statusCounts, setStatusCounts] = useState<any>({
  //   created: 0,
  //   confirmed: 0,
  //   "in progress": 0,
  //   fulfilled: 0,
  // });
  // const [serachResultArray, setSearchResultArray] = useState<any>([]);

  // const [dateFilters, setDateFilters] = useState<any>({
  //   from: moment
  //     .tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata")
  //     .startOf("day")
  //     .unix(), //DEFAULT_DATE_RANGE[0].unix(),
  //   to: moment
  //     .tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata")
  //     .endOf("day")
  //     .unix(), //DEFAULT_DATE_RANGE[1].unix(),
  // });
  // // console.log("dateFiltersdateFilters1", dateFilters)

  // const [selectedDateRanges, setSelectedDateRanges] =
  //   useState<any>(DEFAULT_DATE_RANGE);
  // const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  // const [statusFilter, setStatusFilter] = useState<any>(null);
  // const [content, setContent] = useState<any>(false);
  // const [selectedTrackingItem, setSelectedTrackingItem] = useState<any>();
  // const [showTrackingModal, setShowTrackingModal] = useState(false);
  // const [status, setStatus] = useState("");
  // const [loading, setLoading] = useState(false);

  // const [uhid, setUhid] = useState("");
  // const [currentPage, setCurrentPage] = useState(1);
  // const postPerPage = 10;
  // const [disablePrevious, setDisablePrevious] = useState(false);
  // const [disableNext, setDisableNext] = useState(false);
  // const count = useRef(1);
  // const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  // const userPreferences: any = useAppSelector(
  //   (state: any) => state.preferences
  // );
  // const [departmentList, setDepartmentList] = useState<any>([]);
  // const [subDepartmentList, setSubDepartmentList] = useState<any>([]);
  // const [query, setQuery] = useState("");
  // const [selectDepartment, setSelectDepartment] = useState("");
  // useEffect(() => {
  //   if (userPreferences) {
  //     getAhllAppScopes();
  //   }
  // }, [userPreferences]);
  // useEffect(() => {
  //   departmentsList();
  // }, []);
  // const getAhllAppScopes = async () => {
  //   if (userPreferences?.length > 0) {
  //     let preferneces = userPreferences?.find(
  //       (AllScopes: any) =>
  //         AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
  //     );
  //     setOneHubUserPreferences(preferneces);
  //   }
  // };
  // let indexOfLastPost = currentPage * postPerPage;
  // let indexOfFirstPost = indexOfLastPost - postPerPage;
  // let currentPostInPage = fulfillments?.slice(
  //   indexOfFirstPost,
  //   indexOfLastPost
  // );
  // let filters: any = {};

  // const [show, setShow] = useState(false);

  // const showSlider = (e: any) => {
  //   setShow(true);
  // };

  // const onDateChange = (dates: any, dateStrings: any) => {
  //   setSelectedDateRanges(dates);
  //   setStatusFilter("");
  //   setPatientName("");
  //   if (!dates) {
  //     setOpenCalendar(false);
  //     setDateFilters({});
  //   }
  // };
  // const onDaterangeCancel = () => {
  //   setOpenCalendar(false);
  //   // setting api last used date ranges in calendar UI accordingly
  //   if (!dateFilters.from || !dateFilters.to) {
  //     setSelectedDateRanges(null);
  //   } else {
  //     setSelectedDateRanges([
  //       moment(dateFilters.from * 1000),
  //       moment(dateFilters.to * 1000),
  //     ]);
  //   }
  // };

  // // dates -> [Moment, Moment],  dateStrings: [string, string]
  // const addDateFilter = () => {
  //   const dates = selectedDateRanges;
  //   if (dates && dates.length === 2) {
  //     const dateFilters = {
  //       from: moment
  //         .unix(dates[0] / 1000)
  //         .tz("Asia/Kolkata")
  //         .startOf("day")
  //         .unix(),
  //       to: moment
  //         .unix(dates[1] / 1000)
  //         .tz("Asia/Kolkata")
  //         .endOf("day")
  //         .unix(),
  //     };
  //     setDateFilters(dateFilters);
  //   } else {
  //     setDateFilters({});
  //   }
  //   setOpenCalendar(false);
  // };

  // // useEffect(() => {
  // //   listOrders(Constants.FIRSTPAGE);
  // // }, [dateFilters]);

  // const handleKeyDown = (event: any) => {
  //   if (event.key === "Enter") {
  //     listOrders(Constants.FIRSTPAGE);
  //   }
  // };
  // const listOrders = async (action: any) => {
  //   setLoading(true);

  //   let filters: any = {
  //     from: dateFilters?.from * 1,
  //     to: dateFilters?.to * 1,
  //   };

  //   let fulfilments = await fulfillmentService.getFulfillments(filters);
  //   setFulfillments(fulfilments?.data?.fulfillments);
  //   setStoreAllData(fulfilments?.data?.fulfillments);

  //   setAllDataFromStatus(fulfilments?.data?.fulfillments);
  //   setTotalFulfillments(fulfilments?.data?.fulfillments.totalDocs);
  //   setStatusCounts(fulfilments?.data?.fulfillments?.statusCounts);
  //   setOrderDataByFilter(fulfilments?.data?.fulfillments?.fulfillments);
  //   setSearchResultArray(fulfilments?.data?.fulfillments?.fulfillments);
  //   // console.log(fulfilments?.data?.fulfillments, "fulfilmentsfulfilmentsfulfilmentsfulfilmentsfulfilments")
  //   if (
  //     fulfilments?.data?.fulfillments?.length > 0 &&
  //     ((statusFilter !== "" &&
  //       statusFilter !== null &&
  //       statusFilter !== undefined) ||
  //       selectDepartment !== "" ||
  //       patientName !== "")
  //   ) {
  //     getFilteredDataForAll(statusFilter, selectDepartment, patientName);
  //   }
  //   setLoading(false);
  // };

  // const departmentsList = async () => {
  //   setLoading(true);
  //   let objDepartments = await department.getDepartmentsByClinetId(
  //     loggedInUser?.clientId
  //   );
  //   setDepartmentList(() =>
  //     objDepartments?.data?.departments?.sort((a: any, b: any) =>
  //       a?.departmentName?.localeCompare(b?.departmentName)
  //     )
  //   );
  //   setSubDepartmentList(() =>
  //     objDepartments?.data?.departments?.sort((a: any, b: any) =>
  //       a?.departmentName?.localeCompare(b?.departmentName)
  //     )
  //   );
  //   setLoading(false);
  // };

  // const clearDataAfterFirstPage = () => {
  //   setStatus("");
  //   setUhid("");
  // };

  // const UpdateOrder = () => {
  //   const body = {
  //     status: selectedValue,
  //     subStatus,
  //   };
  //   NProgress.start();
  //   fulfillmentService
  //     .updateFulfillmentStatus(dailogData?.fulfillmentId, body)
  //     .then((response: any) => {
  //       NProgress.done();
  //       toast.success(response?.data?.message);
  //     })
  //     .catch((err: any) => {
  //       NProgress.done();
  //       const message = `Error Updating Fulfillment status`;
  //       toast.error(message);
  //     });
  //   setOpen(false);
  //   setLoading(false);
  // };

  // const TrackOrder = (data: any) => {
  //   // Router.push(`/ordertarcking/`)
  //   Router.push({
  //     pathname: "./tarcking",
  //     query: { fulfillmentId: data?.fulfillmentId },
  //   });
  // };
  // const openItemTrackDailog = (item: any) => {
  //   let statusesObj: any = {
  //     created: [],
  //     confirmed: [],
  //     inProgress: [],
  //     fulfilled: [],
  //     cancelled: [],
  //   };

  //   item?.statusLog?.forEach((logObj: any) => {
  //     if (logObj?.status === Status.CREATED) {
  //       statusesObj.created.push(logObj);
  //     } else if (logObj?.status === Status.CONFIRMED) {
  //       statusesObj.confirmed.push(logObj);
  //     } else if (logObj?.status === Status.IN_PROGRESS) {
  //       statusesObj.inProgress.push(logObj);
  //     } else if (logObj?.status === Status.FULFILLED) {
  //       statusesObj.fulfilled.push(logObj);
  //     } else if (logObj?.status === Status.CANCELLED) {
  //       statusesObj.cancelled.push(logObj);
  //     }
  //   });
  //   setStatusesArray(statusesObj);
  // };

  // const ViewOrder = (data: any) => {
  //   Router.push({
  //     pathname: "./fulfillmentDetails",
  //     query: { fulfillmentId: data?.fulfillmentId },
  //   });
  // };

  // const paginate = (pageNumber: number) => {
  //   setCurrentPage(pageNumber),
  //     setDisablePrevious(false),
  //     setDisableNext(false),
  //     pageNumber * postPerPage >= fulfillments.length
  //       ? setDisableNext(true)
  //       : setDisableNext(false),
  //     pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
  // };

  // const getFilteredDataForAll = (
  //   objStatus: any,
  //   objDepartment: any,
  //   objCustomer: any
  // ) => {
  //   let tempOrdersArray = [...storeAllData];

  //   tempOrdersArray = tempOrdersArray?.filter((mode: any) => {
  //     const customerFullName = mode?.customerInfo?.fullName
  //       ?.toLowerCase()
  //       .trim();
  //     const appUserDisplayId =
  //       mode?.customerInfo?.appUserDisplayId?.toLowerCase();
  //     const phone = mode?.customerInfo?.phone?.toLowerCase();
  //     const orderBillId = mode?.orderInfo?.orderBillId?.toLowerCase();
  //     const visitDisplayId = mode?.orderInfo?.visitDisplayId?.toLowerCase();
  //     const status = mode?.status?.toLowerCase();
  //     const departmentInfo =
  //       mode?.itemInfo?.departmentInfo?.departmentName?.toLowerCase();

  //     let matchesSearch = true;
  //     let isCancelled = true;
  //     let objDepartmentCheck = true;

  //     if (
  //       objCustomer !== "" &&
  //       objCustomer !== " " &&
  //       objCustomer !== undefined &&
  //       objCustomer !== null
  //     ) {
  //       matchesSearch =
  //         customerFullName?.includes(objCustomer?.toLowerCase()) ||
  //         appUserDisplayId?.includes(objCustomer?.toLowerCase()) ||
  //         phone?.includes(objCustomer?.toLowerCase()) ||
  //         orderBillId?.includes(objCustomer?.toLowerCase()) ||
  //         visitDisplayId?.includes(objCustomer?.toLowerCase());
  //     }

  //     if (
  //       objStatus !== "" &&
  //       objStatus !== " " &&
  //       objStatus !== undefined &&
  //       objStatus !== null &&
  //       objStatus !== "default"
  //     ) {
  //       isCancelled = status?.includes(objStatus.toLowerCase());
  //     }

  //     if (
  //       objDepartment !== "" &&
  //       objDepartment !== " " &&
  //       objDepartment !== undefined &&
  //       objDepartment !== null
  //     ) {
  //       objDepartmentCheck = departmentInfo?.includes(
  //         objDepartment?.toLowerCase()
  //       );
  //     }
  //     // console.log(matchesSearch, isCancelled, objDepartmentCheck, objCustomer, objDepartment, objStatus, "FilterOrderByAppointmentId")
  //     return matchesSearch && isCancelled && objDepartmentCheck;
  //   });

  //   setFulfillments(() => tempOrdersArray);
  //   paginate(1);
  // };

  // const FilterOrderByAppointmentId = (e: any) => {
  //   let SerchValue = e.target.value
  //     .split(" ")
  //     .map((word: any) => word.trim())
  //     .join(" ");
  //   setPatientName(() => SerchValue);
  //   // getFilteredDataForAll(statusFilter, selectDepartment, SerchValue);
  // };

  // const UpdateDataFromStatus = (e: any) => {
  //   // console.log('e.target.value', e.target.value);
  //   let objStatus = e.target.value;
  //   setStatusFilter(() => e.target.value);
  //   // getFilteredDataForAll(objStatus, selectDepartment, patientName);
  // };

  // const clearFilter = () => {
  //   setStatusFilter(null);
  //   setStatus("");
  //   setUhid("");
  //   setPatientName("");
  //   setDateFilters({
  //     from: DEFAULT_DATE_RANGE[0].unix(),
  //     to: DEFAULT_DATE_RANGE[1].unix(),
  //   });
  //   setSelectedDateRanges(DEFAULT_DATE_RANGE);
  //   setFulfillments(() => []);
  // };
  // const selectDepartmentHandler = (item: any) => {
  //   setSelectDepartment(() => item?.departmentName);
  //   setQuery(() => item?.departmentName);
  //   // let objDept = item?.departmentName;
  //   // getFilteredDataForAll(statusFilter, objDept, patientName);
  // };

  // const filterDepartment = async (e: any) => {
  //   e.preventDefault();
  //   const objDeptData = departmentList?.filter((objDept: any) =>
  //     objDept?.departmentName
  //       ?.toLowerCase()
  //       ?.includes(e.target?.value?.toLowerCase())
  //   );
  //   setSelectDepartment(() => e.target.value);
  //   setSubDepartmentList(() => objDeptData);
  //   // if (e.target.value?.length === 0) {
  //   //   getFilteredDataForAll(statusFilter, e.target.value, patientName);
  //   // }
  // };

  return (
    // <div className="h-screen ">
    //   <div className="p-4 pt-8 bg-surface">
    //     <div className="flex">
    //       <div className="sm:mt-0 sm:col-span-1 sm:pr-6">
    //         <label className="block text-gray-700 text-sm font-bold mb-2">
    //           Filter By Date
    //         </label>
    //         <RangePicker
    //           className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
    //           ranges={{
    //             Today: [moment().startOf("day"), moment().endOf("day")],
    //             "Last Week": [
    //               moment().subtract(6, "d").startOf("day"),
    //               moment().endOf("day"),
    //             ],
    //             "This Month": [
    //               moment().startOf("month"),
    //               moment().endOf("month"),
    //             ],
    //           }}
    //           open={openCalendar}
    //           disabledDate={(current) => current.isAfter(moment())}
    //           onChange={onDateChange}
    //           onOpenChange={(value: boolean) => {
    //             // console.log({ value });
    //             value && setOpenCalendar(true);
    //           }}
    //           value={selectedDateRanges}
    //           renderExtraFooter={() => {
    //             return (
    //               <>
    //                 <Button
    //                   type="primary"
    //                   size={"small"}
    //                   className="float-right mt-2"
    //                   onClick={addDateFilter}
    //                 >
    //                   Ok
    //                 </Button>
    //                 <Button
    //                   type="default"
    //                   size={"small"}
    //                   className="float-right mt-2 mr-2"
    //                   onClick={onDaterangeCancel}
    //                 >
    //                   Cancel
    //                 </Button>
    //               </>
    //             );
    //           }}
    //         />
    //       </div>
    //       <div className="sm:mt-0 sm:col-span-1 sm:pr-6 ml-1">
    //         <label className="block text-gray-700 text-sm font-bold mb-2 pl-2">
    //           Filter By Status
    //         </label>
    //         <select
    //           onChange={(e) => UpdateDataFromStatus(e)}
    //           className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
    //           value={statusFilter}
    //         >
    //           {" "}
    //           <option value={Status.DEFAULT}>Filter By Status</option>
    //           <option value={Status.CREATED}>Created</option>
    //           <option value={Status.IN_PROGRESS}>In Progress</option>
    //           <option value={Status.FULFILLED}>Fulfilled</option>
    //           <option value={Status.CANCELLED}>Cancelled</option>
    //         </select>
    //       </div>

    //       <div className="sm:mt-0 sm:col-span-1 sm:pr-6 ml-1">
    //         <label className="max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md">
    //           Filter By Department
    //         </label>
    //         <Combobox
    //           className="w-50"
    //           as="div"
    //           value={query}
    //           onChange={(item: any) => {
    //             selectDepartmentHandler(item);
    //           }}
    //         >
    //           <div className="w-100 relative mt-1 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm border-gray-300 rounded-md">
    //             <Combobox.Input
    //               placeholder="Search by doctor or speciality..."
    //               className="max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
    //               onChange={(e) => {
    //                 setQuery(e.target.value);
    //                 filterDepartment(e);
    //               }}
    //               autoComplete="off"
    //               defaultValue={selectDepartment}
    //               onKeyDown={handleKeyDown}
    //             />
    //             <ul>
    //               {subDepartmentList?.length > 0 && selectDepartment?.length > 0
    //                 ? subDepartmentList && (
    //                     <Combobox.Options className=" absolute z-10 mt-1 max-h-60 w-full overflow-auto h-44 rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
    //                       {subDepartmentList?.map((items: any, idx: any) => (
    //                         <Combobox.Option
    //                           key={idx}
    //                           value={items}
    //                           className={({ active }) =>
    //                             classNames(
    //                               "relative cursor-default select-none py-2 pl-3 pr-9",
    //                               active
    //                                 ? "bg-indigo-600 text-white"
    //                                 : "text-gray-900"
    //                             )
    //                           }
    //                         >
    //                           {({ active, selected }) => (
    //                             <>
    //                               <li>
    //                                 <div className="flex overflow-auto">
    //                                   <span
    //                                     className={classNames(
    //                                       "hyphens-auto",
    //                                       selected && "font-semibold"
    //                                     )}
    //                                   >
    //                                     <div className="text-sm">
    //                                       {items?.departmentName}
    //                                     </div>
    //                                   </span>
    //                                 </div>
    //                               </li>
    //                               {selected && (
    //                                 <span
    //                                   className={classNames(
    //                                     "absolute inset-y-0 right-0 flex items-center pr-4",
    //                                     active
    //                                       ? "text-white"
    //                                       : "text-indigo-600"
    //                                   )}
    //                                 >
    //                                   <CheckIcon
    //                                     className="h-5 w-5"
    //                                     aria-hidden="true"
    //                                   />
    //                                 </span>
    //                               )}
    //                             </>
    //                           )}
    //                         </Combobox.Option>
    //                       ))}
    //                     </Combobox.Options>
    //                   )
    //                 : null}
    //             </ul>
    //           </div>
    //         </Combobox>
    //       </div>

    //       <div className="sm:mt-0 sm:col-span-1 sm:pr-6 ml-1">
    //         <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
    //           Filter By Customer
    //         </label>
    //         <input
    //           placeholder="Name/UHID/visitId/BillNo"
    //           value={patientName}
    //           className="max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
    //           onChange={(e) => FilterOrderByAppointmentId(e)}
    //           onKeyDown={handleKeyDown}
    //           type="text"
    //         />
    //       </div>
    //       <div className="sm:mt-0 sm:col-span-1 sm:pr-6 ml-1">
    //         {loading === false ? (
    //           <button
    //             className="bg-transparent hover:bg-indigo-500 text-indigo-700 font-semibold hover:text-white py-2 px-4 border border-indigo-500 hover:border-transparent rounded mt-3"
    //             onClick={() => listOrders(Constants.FIRSTPAGE)}
    //             aria-label="Search"
    //           >
    //             <SearchIcon className="h-5 w-5" aria-hidden="true" />
    //           </button>
    //         ) : // <button
    //         //   onClick={() => listOrders(Constants.FIRSTPAGE)}
    //         //   className="bg-transparent hover:bg-orange-500 text-orange-700 font-semibold hover:text-white py-2 px-4 border border-orange-500 hover:border-transparent rounded mt-3"
    //         // >
    //         //   Get Data
    //         // </button>
    //         null}
    //       </div>
    //       <div className="sm:mt-0 sm:col-span-1 sm:pr-6 ml-1">
    //         <button
    //           onClick={clearFilter}
    //           className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-2"
    //         >
    //           Reset Filters
    //         </button>
    //       </div>
    //     </div>
    //   </div>
    //   <div className="p-4 mt-89 pb-4">
    //     {fulfillments?.length >= 10 ? (
    //       <div className="items-end ">
    //         <Pagination
    //           postPerPage={postPerPage}
    //           totalPosts={fulfillments?.length}
    //           paginate={paginate}
    //           currentPage={currentPage}
    //           setCurrentPage={setCurrentPage}
    //           disablePrevious={disablePrevious}
    //           setDisablePrevious={setDisablePrevious}
    //           disableNext={disableNext}
    //           setDisableNext={setDisableNext}
    //         />
    //       </div>
    //     ) : (
    //       ""
    //     )}
    //   </div>

    //   <>
    //     {/* {loading && <Loader />} */}

    //     {oneHubUserPreferences?.preferenceInfo.fullfillment.fulfillmentDashBoard
    //       .isFulfillmentDashBoardEnable ? (
    //       <div className="flex flex-col overflow-y-scroll overflow-x-scroll">
    //         <div className="overflow-x-scroll h[38rem] mb-10 border-b border-gray-200 sm:rounded-lg shadow-lg">
    //           <table className="w-full p-2 border-gray-200 divide-slate-200 flex-row overflow-x-scroll">
    //             <thead className="w-full bg-gray-100">
    //               <tr className="">
    //                 <th
    //                   scope="col"
    //                   className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
    //                 >
    //                   S.No
    //                 </th>
    //                 <th
    //                   scope="col"
    //                   className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
    //                 >
    //                   BILL No
    //                 </th>
    //                 <th
    //                   scope="col"
    //                   className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
    //                 >
    //                   VISIT Id
    //                 </th>
    //                 <th
    //                   scope="col"
    //                   className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
    //                 >
    //                   CUSTOMER NAME
    //                 </th>
    //                 <th
    //                   scope="col"
    //                   className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
    //                 >
    //                   UHID
    //                 </th>
    //                 <th
    //                   scope="col"
    //                   className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
    //                 >
    //                   ITEM NAME
    //                 </th>
    //                 <th
    //                   scope="col"
    //                   className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
    //                 >
    //                   ITEM TYPE
    //                 </th>
    //                 <th
    //                   scope="col"
    //                   className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
    //                 >
    //                   GROUP
    //                 </th>
    //                 <th
    //                   scope="col"
    //                   className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
    //                 >
    //                   DEPARTMENT
    //                 </th>
    //                 <th
    //                   scope="col"
    //                   className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
    //                 >
    //                   STATUS
    //                 </th>
    //                 <th
    //                   scope="col"
    //                   className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
    //                 >
    //                   TRACK
    //                 </th>
    //                 <th
    //                   scope="col"
    //                   className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
    //                 >
    //                   VIEW
    //                 </th>
    //               </tr>
    //             </thead>

    //             <tbody className="divide-y divide-gray-200 bg-white">
    //               {loading ? (
    //                 <Loader />
    //               ) : (
    //                 <>
    //                   {currentPostInPage?.length ? (
    //                     currentPostInPage?.map((item: any, index: any) => (
    //                       <tr key={index}>
    //                         <td className="px-6 py-2 whitespace-nowrap text-left text-sm text-gray-500">
    //                           {index +
    //                             (count.current - 1) * Constants.ITEMS_PER_PAGE +
    //                             1}
    //                         </td>
    //                         <td className="px-6 py-4 shrink whitespace-nowrap text-left text-sm text-gray-500">
    //                           {item?.orderInfo?.orderBillId}{" "}
    //                           {/* {item?.fulfillmentDisplayId} */}
    //                         </td>
    //                         <td className="px-6 py-4 shrink whitespace-nowrap text-left text-sm text-gray-500">
    //                           {item?.orderInfo?.visitDisplayId}{" "}
    //                           {/* {item?.orderInfo?.orderDisplayId} */}
    //                         </td>
    //                         <td className="px-6 py-4 shrink whitespace-nowrap text-left text-sm text-gray-500">
    //                           {item?.customerInfo?.appUserInfo?.title +
    //                             " " +
    //                             item?.customerInfo?.appUserInfo?.firstName +
    //                             (item?.customerInfo?.appUserInfo?.middleName
    //                               ? " " +
    //                                 item?.customerInfo?.appUserInfo
    //                                   ?.middleName +
    //                                 " "
    //                               : "") +
    //                             " " +
    //                             item?.customerInfo?.appUserInfo?.lastName}
    //                         </td>
    //                         <td className="px-6 py-4 shrink whitespace-nowrap text-left text-sm text-gray-500">
    //                           {item?.customerInfo?.appUserDisplayId}
    //                         </td>
    //                         <td className="px-6  break-words w-96 py-4 text-left text-sm text-gray-500">
    //                           {item?.itemInfo?.itemName}
    //                         </td>
    //                         <td className="px-6 py-4  text-left text-sm text-gray-500 capitalize">
    //                           {item?.lineItemInfo?.lineItemType
    //                             ? item?.lineItemInfo?.lineItemType
    //                             : "--"}
    //                         </td>
    //                         <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500 capitalize">
    //                           {item?.itemInfo?.group?.groupName
    //                             ? item?.itemInfo?.group?.groupName
    //                             : "--"}
    //                         </td>
    //                         <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500 capitalize">
    //                           {item?.itemInfo?.departmentInfo?.departmentName
    //                             ? item?.itemInfo?.departmentInfo?.departmentName
    //                             : "--"}
    //                         </td>
    //                         <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500 capitalize">
    //                           <span
    //                             className={
    //                               item?.status ===
    //                               MedexFulfillmentStatus.CREATED
    //                                 ? "bg-green-100 text-green-800 text-sm font-small mr-2 px-2.5 py-1.5 rounded-full   capitalize"
    //                                 : item?.status ===
    //                                   MedexFulfillmentStatus.INPROGRESS
    //                                 ? "bg-yellow-100 text-yellow-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
    //                                 : item?.status ===
    //                                   MedexFulfillmentStatus.FULFILLED
    //                                 ? "bg-blue-100 text-blue-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
    //                                 : item?.status ===
    //                                   MedexFulfillmentStatus.CANCELLED
    //                                 ? "bg-red-100 text-red-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
    //                                 : "bg-purple-100 text-purple-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
    //                             }
    //                           >
    //                             {medexFulfillmentDisplayName(item?.status)}
    //                           </span>
    //                         </td>
    //                         <td className="px-6 py-4 flex-nowrap text-left text-sm font-medium">
    //                           {oneHubUserPreferences?.preferenceInfo
    //                             .fullfillment.fulfillmentDashBoard.config
    //                             .isTrackFulfillmentEnable ? (
    //                             <button
    //                               onClick={() => {
    //                                 setShow(true);
    //                                 setSelectedTrackingItem(item);
    //                                 openItemTrackDailog(item);
    //                               }}
    //                               className="mt-1 cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow"
    //                             >
    //                               Track
    //                             </button>
    //                           ) : null}
    //                         </td>

    //                         <td className="px-6 py-4 flex-nowrap text-left text-sm font-medium">
    //                           {oneHubUserPreferences?.preferenceInfo
    //                             .fullfillment.fulfillmentDashBoard.config
    //                             .isViewFulfillmentEnable ? (
    //                             <button
    //                               onClick={() => {
    //                                 ViewOrder(item);
    //                               }}
    //                               className="mt-1 cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow"
    //                             >
    //                               View
    //                             </button>
    //                           ) : null}
    //                         </td>
    //                       </tr>
    //                     ))
    //                   ) : (
    //                     <tr>
    //                       <td
    //                         colSpan={100} // Ensures it spans the full table width
    //                         className="px-5 h-20 py-5 text-center text-md font-semibold text-gray-800"
    //                       >
    //                         <div className="flex flex-col items-center justify-center my-4">
    //                           <img
    //                             src="/icons/emptystate.svg"
    //                             alt="Empty Icon"
    //                             width={100}
    //                             height={100}
    //                           />
    //                           <span className="font-semibold mt-2 text-gray-900">
    //                             No Records Available
    //                           </span>
    //                         </div>
    //                       </td>
    //                     </tr>
    //                   )}
    //                 </>
    //               )}
    //             </tbody>
    //           </table>
    //         </div>
    //       </div>
    //     ) : (
    //       <NotAuthorized />
    //     )}
    //     <FullfillmentSlider
    //       show={show}
    //       setShow={setShow}
    //       selectedTrackingItem={selectedTrackingItem}
    //       statusesArray={statusesArray}
    //     />
    //   </>
    // </div>
    <div className="m-2"><FulfillmentsDashboard /></div>
  );
};

export default Mainbody;
