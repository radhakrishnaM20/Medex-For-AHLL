// //@ts-nocheck
// import { ApolloClient, gql, InMemoryCache } from "@apollo/client";
// import { useEffect, useRef, useState } from "react";
// import Router from "next/router";
// import moment from "moment";
// import NProgress from "nprogress";
// import Modal from "../Billing/Modal";
// import { DatePicker, Button } from "antd";
// import { useAppSelector } from "../../redux/hooks";
// import { LeadStatus } from "../../models/Lead";
// import iamService from "../../services/iam.service";
// import { PREFERENCE_TYPES } from "../../constants";
// const { RangePicker } = DatePicker;
// import "antd/dist/antd.css";
// import { ahllServiceTypes } from "../../models/MedexOrder";
// import { dateNewr } from "../Billing/ReUsableFunctions";
// import configService from "../../config";


// class Constants {
//     static FIRSTPAGE = "firstPage";
//     static NEXTPAGE = "nextPage";
//     static PREVIOUSPAGE = "previousPage";
//     static LASTPAGE = "lastPage";
//     static ITEMS_PER_PAGE = 10;
// }

// const AhllServiceTypeReports = () => {
//     const DEFAULT_DATE_RANGE: any = [
//         moment().startOf("day"),
//         moment().endOf("day"),
//     ];
//     const exchangeToken = localStorage.getItem("exchangeToken");

//     const [openCalendar, setOpenCalendar] = useState<boolean>(false);
//     const [leadList, setLeadList] = useState([]);
//     const [showModal, setShowModal] = useState(false);
//     const [viewLead, setViewLead] = useState("");
//     const [sourceView, setSourceView] = useState(false);
//     const [leads, setLeads] = useState<number>(0);
//     const [statusFilter, setStatusFilter] = useState<any>("AHLL-OP_GO_CONSULTATION");
//     const [selectedDateRanges, setSelectedDateRanges] =
//         useState<any>(DEFAULT_DATE_RANGE);
//     const [dateFilters, setDateFilters] = useState<any>({
//         from: DEFAULT_DATE_RANGE[0].unix(),
//         to: DEFAULT_DATE_RANGE[1].unix(),
//     });
//     const count = useRef(1);
//     const loggedInUser: any = useAppSelector(
//         (state: any) => state.loggedInUserInfo
//     );



//     const onDateChange = (dates: any, dateStrings: any) => {
//         setSelectedDateRanges(dates);
//         // remove filter and close calendar if there were no dates selected
//         if (!dates) {
//             setOpenCalendar(false);
//             setDateFilters({});
//         }
//     };

//     //============getting selected Dates============//

//     const addDateFilter = () => {
//         const dates = selectedDateRanges;
//         if (dates && dates.length === 2) {
//             const dateFilters = {
//                 from: dates[0].startOf("day").unix(),
//                 to: dates[1].endOf("day").unix(),
//             };
//             setDateFilters(dateFilters);
//         } else {
//             setDateFilters({});
//         }
//         setOpenCalendar(false);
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


//     const addStatusFilter = (e: any) => {
//         let status = e.target.value;
//         if (status != ahllServiceTypes.DEFAULT) {
//             setStatusFilter(status);
//         } else {
//             setStatusFilter(null);
//         }
//     };
//     const client = new ApolloClient({
//         uri: configService?.graphQl().url,
//         cache: new InMemoryCache(),
//         headers: {
//             Authorization: `Bearer ${exchangeToken}`
//         }
//     });
//     const [filterData, setFilterData] = useState<any>([]);

//     const graphqlReportsHandler = async () => {

//         const getDataFromEmrGraphQl = await client.query({
//             query: gql`
//        query getCasesheetDetails { getCasesheetsData(serviceType: "AHLL_OP_GP_CONSULTATION"){
//           metaInfo {
//             createdAt
//             updatedAt
//           }
//           encounterInfo {
//             serviceType
//           }
//           data {
//             reports {
//               reportUrl
//               reportType
//               reportId
//             }
//           }
//         }}`
//         });
//         const grapgQlData = getDataFromEmrGraphQl?.data?.getCasesheetsData?.filter((res: any) => res?.data?.reports !== null);
//         let reportSchema = {
//             reportId: "",
//             reportType: "",
//             reportUrl: "",
//             createdAt: Number
//         }
//         let resData: any = []
//         grapgQlData?.map((reportData: any) => {
//             reportData?.data?.reports?.map((report: any) => {

//                 reportSchema = {
//                     reportId: report?.reportId,
//                     reportType: report?.reportType,
//                     reportUrl: report?.reportUrl,
//                     createdAt: reportData?.metaInfo?.createdAt
//                 }
//                 resData.push(reportSchema);
//             });
//         })
//         setFilterData(resData);
//     }

//     const list = async (action: any) => {
//         let filters: any = {};
//         if (statusFilter) filters["reportFilter"] = statusFilter;
//         filters["skip"] = (count.current - 1) * Constants.ITEMS_PER_PAGE;
//         filters["limit"] = Constants.ITEMS_PER_PAGE;
//         const statusCountFilters: any = { ...filters };
//         ["status", "skip", "limit"].forEach(
//             (param) => delete statusCountFilters[param]
//         );

//     };
//     useEffect(() => {
//         // list(Constants.FIRSTPAGE);
//         graphqlReportsHandler();
//     }, [statusFilter, , dateFilters, loggedInUser?.decodedTokenInfo?.facility?.facilityId]);
//     // useEffect(() => {
//     //     // list();
//     // }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId, filterData]);

//     return (
//         <>
//             <div className="overflow-hidden">
//                 <div className="p-2 bg-surface">
//                     <div className="flex ml-2 mb-2">
//                         <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
//                             <label className="block text-gray-700 text-sm font-bold mb-2">
//                                 Filter By Date
//                             </label>
//                             <RangePicker
//                                 className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
//                                 ranges={{
//                                     Today: [moment().startOf("day"), moment().endOf("day")],
//                                     "Last Week": [
//                                         moment().subtract(6, "d").startOf("day"),
//                                         moment().endOf("day"),
//                                     ],
//                                     "This Month": [
//                                         moment().startOf("month"),
//                                         moment().endOf("month"),
//                                     ],
//                                 }}
//                                 open={openCalendar}
//                                 onChange={onDateChange}
//                                 onOpenChange={(value: boolean) => {
//                                     console.log({ value });
//                                     value && setOpenCalendar(true);
//                                 }}
//                                 value={selectedDateRanges}
//                                 renderExtraFooter={() => {
//                                     return (
//                                         <>
//                                             <Button
//                                                 type="primary"
//                                                 size={"small"}
//                                                 className="float-right mt-2"
//                                                 onClick={addDateFilter}
//                                             >
//                                                 Ok
//                                             </Button>
//                                             <Button
//                                                 type="default"
//                                                 size={"small"}
//                                                 className="float-right mt-2 mr-2"
//                                                 onClick={onDaterangeCancel}
//                                             >
//                                                 Cancel
//                                             </Button>
//                                         </>
//                                     );
//                                 }}
//                             />
//                         </div>
//                         <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-5">
//                             <label className="block text-gray-700 text-sm font-bold mb-2 pl-2">
//                                 Filter By Status
//                             </label>
//                             <select
//                                 onChange={(event: any) => addStatusFilter(event)}
//                                 className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                             >
//                                 {" "}
//                                 <option value={ahllServiceTypes.DEFAULT}>Filter By Status</option>
//                                 <option value={ahllServiceTypes?.AHLL_OP_GP_CONSULTATION}>GP REPORTS</option>
//                                 <option value={ahllServiceTypes.AHLL_RADIOLOGY_CONSULTATION}>RADIOLOGY REPORTS</option>
//                                 <option value={ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION}>CARDIOLOGY REPORTS</option>
//                                 <option value={ahllServiceTypes.AHLL_LAB_TEST_SAMPLE_COLLECTION}>LAB REPORTS</option>
//                                 <option value={ahllServiceTypes.AHLL_MER_CONSULTATION}>MER REPORTS</option>
//                                 <option value={ahllServiceTypes.AHLL_OP_DENTAL_CONSULTATION}>DENTAL REPORTS</option>
//                                 <option value={ahllServiceTypes.AHLL_OP_SUGAR_CONSULTATION}>SUGAR REPORTS</option>
//                             </select>
//                         </div>
//                         <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto flex items-center">
//                             <button className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-7">
//                                 Reset Filters
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//                 <div className="flex justify-between">
//                     <p className="text-md text-gray-700 lg:ml-4 mr-3 pt-2 pl-2">
//                         Showing{" "}
//                         <span className="font-medium">
//                             {leads == 0
//                                 ? 0
//                                 : (count.current - 1) * Constants.ITEMS_PER_PAGE + 1}
//                         </span>{" "}
//                         to{" "}
//                         <span className="font-medium">
//                             {count.current * Constants.ITEMS_PER_PAGE > leads
//                                 ? leads
//                                 : count.current * Constants.ITEMS_PER_PAGE}
//                         </span>{" "}
//                         of <span className="font-medium">{leads}</span> results
//                     </p>
//                     <div className="flex items-center" aria-label="Pagination">
//                         <div className="flex-1 flex justify-between sm:justify-end lg:mr-2">
//                             <button
//                                 disabled={count.current == 1 ? true : false}
//                                 className={`mr-2 inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${count.current == 1
//                                     ? "text-gray-400"
//                                     : "hover:bg-gray-100 text-gray-700"
//                                     }`}
//                                 onClick={() => listOrders(Constants.FIRSTPAGE)}
//                             >
//                                 First Page
//                             </button>
//                             <button
//                                 disabled={count.current == 1 ? true : false}
//                                 className={`mr-2 inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${count.current == 1
//                                     ? "text-gray-400"
//                                     : "hover:bg-gray-100 text-gray-700"
//                                     }`}
//                                 onClick={() => listOrders(Constants.PREVIOUSPAGE)}
//                                 title="Previous"
//                             >
//                                 <svg
//                                     xmlns="http://www.w3.org/2000/svg"
//                                     className="h-5 w-5"
//                                     viewBox="0 0 20 20"
//                                     fill="currentColor"
//                                 >
//                                     <path
//                                         fillRule="evenodd"
//                                         d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
//                                         clipRule="evenodd"
//                                     />
//                                 </svg>
//                             </button>
//                             <button
//                                 disabled={
//                                     leads == 0 ||
//                                         count.current ==
//                                         (leads % Constants.ITEMS_PER_PAGE == 0
//                                             ? Math.floor(leads / Constants.ITEMS_PER_PAGE)
//                                             : Math.floor(leads / Constants.ITEMS_PER_PAGE) + 1)
//                                         ? true
//                                         : false
//                                 }
//                                 className={`mr-2 inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${leads == 0 ||
//                                     count.current ==
//                                     (leads % Constants.ITEMS_PER_PAGE == 0
//                                         ? Math.floor(leads / Constants.ITEMS_PER_PAGE)
//                                         : Math.floor(leads / Constants.ITEMS_PER_PAGE) + 1)
//                                     ? "text-gray-400"
//                                     : "hover:bg-gray-100 text-gray-700"
//                                     }`}
//                                 onClick={() => listOrders(Constants.NEXTPAGE)}
//                                 title="Next"
//                             >
//                                 <svg
//                                     xmlns="http://www.w3.org/2000/svg"
//                                     className="h-5 w-5"
//                                     viewBox="0 0 20 20"
//                                     fill="currentColor"
//                                 >
//                                     <path
//                                         fillRule="evenodd"
//                                         d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
//                                         clipRule="evenodd"
//                                     />
//                                 </svg>
//                             </button>
//                             <button
//                                 disabled={
//                                     leads == 0 ||
//                                         count.current ==
//                                         (leads % Constants.ITEMS_PER_PAGE == 0
//                                             ? Math.floor(leads / Constants.ITEMS_PER_PAGE)
//                                             : Math.floor(leads / Constants.ITEMS_PER_PAGE) + 1)
//                                         ? true
//                                         : false
//                                 }
//                                 className={`inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${leads == 0 ||
//                                     count.current ==
//                                     (leads % Constants.ITEMS_PER_PAGE == 0
//                                         ? Math.floor(leads / Constants.ITEMS_PER_PAGE)
//                                         : Math.floor(leads / Constants.ITEMS_PER_PAGE) + 1)
//                                     ? "text-gray-400"
//                                     : "hover:bg-gray-100 text-gray-700"
//                                     }`}
//                                 onClick={() => listOrders(Constants.LASTPAGE)}
//                             >
//                                 Last Page
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//                 <div className="px-2 py-5 sm:px-3 -mt-4">
//                     <div
//                         className="-my-2 -mx-3 overflow-x-auto"
//                         style={{ maxHeight: "800px" }}
//                     >
//                         <div className="inline-block min-w-full py-2 align-middle md:px-1">
//                             <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
//                                 <table className="min-w-full divide-y divide-gray-200">
//                                     <thead className="bg-background">
//                                         <tr>
//                                             <th
//                                                 scope="col"
//                                                 className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                             >
//                                                 Sno
//                                             </th>

//                                             <th
//                                                 scope="col"
//                                                 className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                                             >
//                                                 Report Id
//                                             </th>

//                                             <th
//                                                 scope="col"
//                                                 className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                             >
//                                                 Report Type
//                                             </th>

//                                             {/* <th
//                                                 scope="col"
//                                                 className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                             >
//                                                 Report URL
//                                             </th> */}
//                                             <th
//                                                 scope="col"
//                                                 className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                             >
//                                                 CreatedAt
//                                             </th>
//                                             {/* 
//                                             <th
//                                                 scope="col"
//                                                 className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                             >
//                                                 Status
//                                             </th> */}

//                                             {/* <th
//                                                 scope="col"
//                                                 className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                             >
//                                                 view
//                                             </th> */}
//                                             {/* {!sourceView ? (
//                                                 <th
//                                                     scope="col"
//                                                     className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                                 >
//                                                     Convert
//                                                 </th>
//                                             ) : (
//                                                 <th
//                                                     scope="col"
//                                                     className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                                 >
//                                                     Edit
//                                                 </th>
//                                             )} */}
//                                         </tr>
//                                     </thead>
//                                     <tbody className="divide-y divide-gray-200 bg-white">
//                                         {filterData?.length > 0 ? (
//                                             filterData?.map((res: any, idx: any) => (
//                                                 <tr key={idx}>
//                                                     <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                         {idx + 1}
//                                                     </td>
//                                                     <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                         {res?.reportId}
//                                                     </td>
//                                                     <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                         {res?.reportType}
//                                                     </td>
//                                                     {/* <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                         {res?.reportUrl}
//                                                     </td> */}
//                                                     <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                         {/* {res?.createdAt} */}
//                                                         {dateNewr(res?.createdAt)}
//                                                     </td>
//                                                     <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                         <div
//                                                             className="relative before:z-10 before:absolute before:-left-[2rem] before:-top-3 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/5 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                                                             data-tip="Download"
//                                                         >
//                                                             <a
//                                                                 rel="noreferrer"
//                                                                 href={res?.reportUrl}
//                                                                 target="_blank"
//                                                                 className="cursor-pointer"
//                                                             >
//                                                                 <svg
//                                                                     xmlns="http://www.w3.org/2000/svg"
//                                                                     fill="none"
//                                                                     viewBox="0 0 24 24"
//                                                                     strokeWidth="1.5"
//                                                                     stroke="currentColor"
//                                                                     className="w-6 h-6"
//                                                                 >
//                                                                     <path
//                                                                         strokeLinecap="round"
//                                                                         strokeLinejoin="round"
//                                                                         d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
//                                                                     />
//                                                                 </svg>
//                                                             </a>
//                                                         </div>

//                                                     </td>
//                                                     {/* <td className="text-center px-3 py-4 whitespace-nowrap text-sm font-medium">
//                               <button
//                                 onClick={() => {
//                                   setViewLead(res);
//                                   setShowModal(true);
//                                 }}
//                                 // className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-4 border border-blue-400 rounded w-20"
//                               >
//                                 <div className="px-3 py-1 flex-nowrap ">
//                                   <svg
//                                     xmlns="http://www.w3.org/2000/svg"
//                                     className="h-6 w-6"
//                                     fill="none"
//                                     viewBox="0 0 24 24"
//                                     stroke="currentColor"
//                                     strokeWidth="1"
//                                   >
//                                     <path
//                                       strokeLinecap="round"
//                                       strokeLinejoin="round"
//                                       d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
//                                     />
//                                     <path
//                                       strokeLinecap="round"
//                                       strokeLinejoin="round"
//                                       d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
//                                     />
//                                   </svg>
//                                 </div>
//                               </button>
//                             </td> */}
//                                                     {/* <td className="px-6 py-4 flex-nowrap text-center text-sm font-medium">
//                                                         <button
//                                                             onClick={() => {
//                                                                 setViewLead(res);
//                                                                 setShowModal(true);
//                                                             }}
//                                                             className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-4 border border-blue-400 rounded w-16"
//                                                         >
//                                                             View
//                                                         </button>
//                                                     </td> */}
//                                                     {/* {!sourceView ? (
//                                                         <td className="text-center px-6 py-4 whitespace-nowrap text-sm font-medium">
//                                                             <div
//                                                                 className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                                                                 data-tip="Retail Bill"
//                                                             >
//                                                                 <button
//                                                                     disabled={
//                                                                         res?.leadStatus === LeadStatus.CONVERTED
//                                                                     }
//                                                                     onClick={() => {
//                                                                         Router.push({
//                                                                             pathname: "../billing/retailBill",
//                                                                             query: { leadId: res?.leadId },
//                                                                         });
//                                                                     }}
//                                                                     className="text-primary-600 hover:text-primary-900"
//                                                                 >
//                                                                     <svg
//                                                                         xmlns="http://www.w3.org/2000/svg"
//                                                                         className="h-6 w-6 hover:fill-slate-300 "
//                                                                         fill="none"
//                                                                         viewBox="0 0 24 24"
//                                                                         stroke="currentColor"
//                                                                     >
//                                                                         <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
//                                                                     </svg>
//                                                                 </button>
//                                                             </div>
//                                                         </td>
//                                                     ) : (
//                                                         <td className="text-center px-6 py-4 whitespace-nowrap text-sm font-medium">
//                                                             <div
//                                                                 className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                                                                 data-tip="Create Lead"
//                                                             >
//                                                                 <button
//                                                                     disabled={
//                                                                         res?.leadStatus === LeadStatus.CONVERTED
//                                                                     }
//                                                                     onClick={() => {
//                                                                         Router.push({
//                                                                             pathname: "./createLead",
//                                                                             query: { leadId: res?.leadId },
//                                                                         });
//                                                                     }}
//                                                                     className="text-primary-600 hover:text-primary-900"
//                                                                 >
//                                                                     <svg
//                                                                         xmlns="http://www.w3.org/2000/svg"
//                                                                         className="h-6 w-6 hover:fill-slate-300 "
//                                                                         fill="none"
//                                                                         viewBox="0 0 24 24"
//                                                                         stroke="currentColor"
//                                                                     >
//                                                                         <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
//                                                                     </svg>
//                                                                 </button>
//                                                             </div>
//                                                         </td>
//                                                     )} */}
//                                                 </tr>
//                                             ))
//                                         ) : (
//                                             <td className="text-center py-4 ">No Data Found</td>
//                                         )}
//                                     </tbody>
//                                 </table>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//                 <Modal
//                     title="Leads"
//                     onClose={() => setShowModal(false)}
//                     show={showModal}
//                 >
//                     <div>
//                         <div className="flex text-start text-lg font-semibold text-gray-800 bg-surface -mt-11 -ml-6 -mr-6 h-12 pl-6 pt-2 -mb-2">
//                             Leads
//                         </div>
//                         {/* <PatientInfo patientDetails={viewLead} /> */}
//                         <div>
//                             <div
//                             >
//                                 <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4 -mt-4">
//                                     <div className="text-start text-sm font-medium text-gray-500">
//                                         Facility Name:
//                                     </div>
//                                     <div className="text-sm text-gray-900">
//                                         {viewLead?.facilityInfo?.facilityName}
//                                     </div>
//                                     <div className="text-start text-sm font-medium text-gray-500">
//                                         Time:
//                                     </div>
//                                     <div className="text-sm text-gray-900">
//                                         {viewLead?.preferedTime
//                                             ? moment(viewLead?.preferedTime * 1000).format(
//                                                 "h:mm A MMMM Do, YYYY "
//                                             )
//                                             : ""}
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                         {/* <ItemsList tableItemData={viewLead?.lineItems} /> */}
//                     </div>
//                 </Modal>
//             </div>
//         </>
//     )
// }
// export default AhllServiceTypeReports;