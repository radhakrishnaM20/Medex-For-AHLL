// //@ts-nocheck

// import React from "react";
// import { useState, useEffect } from "react";
// import { ahllServiceTypes } from "../../models/MedexOrder";
// import skuservice from "../../services/sku.service";
// import ordersService from "../../services/orders.service";
// import moment from "moment";
// import EditTemplateModal from "./EditTemplateModal";
// import { DatePicker, Button } from "antd";
// import "antd/dist/antd.css";
// import NProgress from "nprogress";
// import { dateNew } from "../Billing/ReUsableFunctions";
// import { useAppSelector } from "../../redux/hooks";
// import iamService from "../../services/iam.service";
// import Pagination from "../Billing/Pagination";
// import { paginateIndex } from "../Billing/ReUsableFunctions";
// import { PREFERENCE_TYPES } from "../../constants";
// import TemplatePopup from "./TemplatePopup";
// import Fuse from "fuse.js";
// import 'moment-timezone';

// const { RangePicker } = DatePicker;

// let totalOrderscount = 0;

// const ViewMappedTemplates = () => {
//   class Constants {
//     static FIRSTPAGE = "firstPage";
//     static NEXTPAGE = "nextPage";
//     static PREVIOUSPAGE = "previousPage";
//     static LASTPAGE = "lastPage";
//     static ITEMS_PER_PAGE = 10;
//   }
//   const DEFAULT_DATE_RANGE: any = [
//     moment.tz("Asia/Kolkata").startOf('day'),
//     moment.tz("Asia/Kolkata").endOf('day')
//   ];
//   const [openCalendar, setOpenCalendar] = useState<boolean>(false);

//   const [templateList, setTemplateList] = useState<any>();
//   const [templateListByDept, setTemplateListByDeptId] = useState([]);
//   const [templateInfo, setTemplateInfo] = useState<any>();
//   const [showModal, setShowModal] = useState<any>(false);
//   const [filteredList, setFilteredList] = useState([]);
//   const [deptVal, setDeptVal] = useState("");
//   const [departmentsList, setDepartmentsList] = useState([]);
//   const [displayOrderDetails, setDisplayOrderDetails] = useState([]);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [disablePrevious, setDisablePrevious] = useState(false);
//   const [disableNext, setDisableNext] = useState(false);
//   const [postPerPage, setPostPerPage] = useState(10);
//   const [templatePopUpState, setTemplatePopUpState] = useState(false);
//   const [selectedTest, setSelectedTest] = useState();
//   const [allMappedTemplates, setAllMappedTemplates] = useState<any>();
//   const [searchByTestName, setSearchByTestName] = useState("");
//   const [dateFilters, setDateFilters] = useState<any>({
//     from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
//     to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
//   });
//   // console.log("dateFiltersdateFilters1",dateFilters)

//   const [selectedDateRanges, setSelectedDateRanges] =
//     useState<any>(DEFAULT_DATE_RANGE);

//   const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
//   const userPreferences: any = useAppSelector(
//     (state: any) => state.preferences
//   );

//   useEffect(() => {
//     if (userPreferences) {
//       getAhllAppScopes();
//     }
//   }, [userPreferences]);
//   const getAhllAppScopes = async () => {
//     if (userPreferences?.length > 0) {
//       let preferneces = userPreferences?.find(
//         (AllScopes: any) =>
//           AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
//       );
//       setOneHubUserPreferences(preferneces);
//     }
//   };
//   const editTemplateHandler = (template: any) => {
//     setShowModal(true);
//     setTemplateInfo(template);
//   };
//   const onDateChange = (dates: any, dateStrings: any) => {
//     setSelectedDateRanges(dates);
//     if (!dates) {
//       setOpenCalendar(false);
//       setDateFilters({});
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

//   const filterDepartmentHandler = (e: any) => {
//     setDeptVal(e.target.value);
//     if (e.target.value != "") {
//       const tempByDept = templateList?.filter(
//         (template: any) =>
//           e.target.value === template?.departmentInfo?.departmentId
//       );
//       setTemplateListByDeptId(tempByDept);
//       setDisplayOrderDetails(tempByDept);
//     } else {
//       setTemplateListByDeptId(templateList);
//       setDisplayOrderDetails(templateList);
//     }
//   };

//   const filterOrderByName = (event) => {
//     const searchTestName = event?.target?.value;
//     setSearchByTestName(searchTestName);

//     if (templateListByDept?.length > 0 && searchTestName.length !== '') {
//       const fuseOptions = {
//         useExtendedSearch: true,
//         keys: ["testName"],
//       };
//       const usingFuse = new Fuse(templateListByDept, fuseOptions);
//       const result = usingFuse.search(`^${searchTestName}`).map((search) => search.item);
//       setDisplayOrderDetails(result.length ? result : templateListByDept.length ? templateListByDept : null);
//     } else {
//       setDisplayOrderDetails(templateListByDept);
//     }
//     paginate(1)
//   };


//   const currentPost = paginateIndex(
//     currentPage,
//     postPerPage,
//     displayOrderDetails
//   );

//   const paginate = (pageNumber: number) => {
//     setCurrentPage(pageNumber),
//       setDisablePrevious(false),
//       setDisableNext(false),
//       pageNumber * postPerPage >= totalOrderscount
//         ? setDisableNext(true)
//         : setDisableNext(false),
//       pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
//     //orderDataByFilter.length
//   };

//   let indexOfLastPost = currentPage * postPerPage;
//   let indexOfFirstPost = indexOfLastPost - postPerPage;
//   let currentPostInPage = displayOrderDetails?.slice(
//     indexOfFirstPost,
//     indexOfLastPost
//   );

//   const getTemplate = async () => {
//     let filters: any = {};

//     filters["startepoch"] = dateFilters?.from;
//     filters["endepoch"] = dateFilters?.to;

//     Promise.all([await ordersService.getAllTestsTemplates(filters)])
//       .then(([res]: any) => {
//         NProgress.done();
//         setTemplateList(res?.data?.templateAssign);
//         setTemplateListByDeptId(res?.data?.templateAssign);
//         setDisplayOrderDetails(res?.data?.templateAssign);
//         setAllMappedTemplates(res?.data?.templateAssign);
//         // console.log("allMappedTemplates", res?.data?.templateAssign)
//       })
//       .catch((err) => {
//         NProgress.done();
//         const message = `Error Fetching mapped templates`;
//         // console.log(message, err);
//         // toast.error(message);
//       });
//   };
//   const deleteTemplatesinTest = async (templateForTestMap: any) => {
//     // console.log(
//     //   templateForTestMap?.departmentInfo?.departmentId,
//     //   templateForTestMap?.testId,
//     //   "templateForTestMap"
//     // );
//     ordersService
//       .assignTemplatesToTest({
//         departmentInfo: templateForTestMap?.departmentInfo,
//         testId: templateForTestMap?.testId,
//         isDeleted: true
//       })
//       .then((res) => {
//         getTemplate();
//       });
//   };

//   const getDepartmentsList = async () => {
//     let deptList = [];
//     await iamService.getDepartmentsList().then((res: any) => {
//       // setAllDepartmentsList(res?.departments)
//       res?.data?.departments?.map((department: any) => {
//         // console.log("department names", department?.departmentName);
//         // if (
//         //   department?.departmentName?.toLowerCase().includes("radiology") ||
//         //   department?.departmentName?.toLowerCase().includes("cardiology")
//         // ) {
//         deptList.push(department);
//         // console.log("deptName", departmentsList);
//         // }
//       });
//       // setDepartmentsList(deptList);
//       setDepartmentsList(
//         deptList.sort((a: any, b: any) =>
//           a?.departmentName.localeCompare(b?.departmentName)
//         )
//       );
//     });
//     totalOrderscount = departmentsList?.length;
//   };
//   useEffect(() => {
//     getTemplate();
//     // filterDepartmentHandler()
//   }, [dateFilters, loggedInUser, templatePopUpState]);
//   useEffect(() => {
//     getDepartmentsList();
//   }, [loggedInUser]);

//   const resetFiltersHandler = () => {
//     setTemplateListByDeptId(templateList);
//     setDeptVal("");
//     location.reload();
//   };

//   const TemplatePopUpFunction = (e, idx) => {
//     // console.log("templateList indexxxx", idx);
//     setSelectedTest(templateList[idx]);
//     setTemplatePopUpState(true);
//   };

//   return (
//     <div>
//       <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12 ">
//         <div className="py-2 align-middle sm:px-6 lg:px-8">
//           <div className="p-2 bg-surface">
//             <div className="flex ml-2 mb-2">
//               <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
//                 <label className="block text-gray-700 text-sm font-bold mb-2 ml-2">
//                   Filter By Date
//                 </label>
//                 <RangePicker
//                   className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
//                   ranges={{
//                     Today: [
//                       moment().startOf("day").set({ hour: 0, minute: 0, second: 0 }),
//                       moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
//                     ],
//                     "Last Week": [
//                       moment().subtract(6, "days").startOf("day").set({ hour: 0, minute: 0, second: 0 }),
//                       moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
//                     ],
//                     "This Month": [
//                       moment().startOf("month").set({ hour: 0, minute: 0, second: 0 }),
//                       moment().endOf("month").set({ hour: 23, minute: 59, second: 59 })
//                     ]
//                   }}
//                   open={openCalendar}
//                   onChange={onDateChange}
//                   onOpenChange={(value: boolean) => {
//                     // console.log({ value });
//                     value && setOpenCalendar(true);
//                   }}
//                   value={selectedDateRanges}
//                   renderExtraFooter={() => {
//                     return (
//                       <>
//                         <Button
//                           type="primary"
//                           size={"small"}
//                           className="float-right mt-2"
//                           onClick={addDateFilter}
//                         >
//                           Ok
//                         </Button>
//                         <Button
//                           type="default"
//                           size={"small"}
//                           className="float-right mt-2 mr-2"
//                           onClick={onDaterangeCancel}
//                         >
//                           Cancel
//                         </Button>
//                       </>
//                     );
//                   }}
//                 />
//               </div>
//               <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-5">
//                 <label className="block text-gray-700 text-sm font-bold mb-2 pl-2 ml-2">
//                   Filter By Department
//                 </label>
//                 <select
//                   onChange={(e: any) => filterDepartmentHandler(e)}
//                   className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer 
//                 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                   value={deptVal}
//                 >
//                   <option value="">Select Department</option>
//                   {departmentsList?.map((department: any) => (
//                     <option value={department?.departmentId}>
//                       {" "}
//                       {department?.departmentName}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//               <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
//                 <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
//                   Search by Test Name
//                 </label>
//                 <input
//                   value={searchByTestName}
//                   className="max-w-sm w-60 focus:ring-primary-500  h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                   onChange={(e) => filterOrderByName(e)}
//                   type="text"
//                 />
//               </div>
//               <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto flex items-center">
//                 <button
//                   className="mx-1 bg-transparent hover:bg-primary-500 text-primary-700 
//               font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-7"
//                   onClick={resetFiltersHandler}
//                 >
//                   Reset Filters
//                 </button>
//                 <a
//                   className="mx-1 bg-primary-500 text-primary-700 font-semibold text-white hover:text-white 
//               py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-7"
//                   href="/specialityTemplates/templatesDashboard"
//                 >
//                   Go Back to Dashboard
//                 </a>
//               </div>
//             </div>
//           </div>
//           <div className="mt-3 relative">
//             {displayOrderDetails?.length >= 10 ? (
//               <div className="items-end ">
//                 <Pagination
//                   postPerPage={postPerPage}
//                   totalPosts={displayOrderDetails?.length}
//                   paginate={paginate}
//                   currentPage={currentPage}
//                   setCurrentPage={setCurrentPage}
//                   disablePrevious={disablePrevious}
//                   setDisablePrevious={setDisablePrevious}
//                   disableNext={disableNext}
//                   setDisableNext={setDisableNext}
//                 />
//               </div>
//             ) : (
//               ""
//             )}
//           </div>
//           <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
//             <table className="w-full p-2 m-1 divide-gray-200">
//               <thead className="w-full bg-gray-100">
//                 <tr className="">
//                   <th
//                     scope="col"
//                     className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                   >
//                     S.No
//                   </th>
//                   <th
//                     scope="col"
//                     className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                   >
//                     Test Name
//                   </th>

//                   <th
//                     scope="col"
//                     className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                   >
//                     Number of Templates
//                   </th>
//                   <th
//                     scope="col"
//                     className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                   >
//                     Department Name
//                   </th>
//                   <th
//                     scope="col"
//                     className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                   >
//                     Created At
//                   </th>

//                   <th
//                     colSpan={3}
//                     className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                   >
//                     Actions
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-onPrimary divide-y divide-gray-200">
//                 {currentPostInPage?.length > 0 ? (
//                   currentPostInPage?.map((temp: any, idx: any) => (
//                     <tr key={idx}>
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         {(currentPage - 1) * postPerPage + (idx + 1)}
//                       </td>
//                       <td className="text-left px-6 py-4 break-words w-96 text-sm text-gray-500">
//                         {temp?.testName}
//                       </td>
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         <div
//                           onClick={(e) =>
//                             TemplatePopUpFunction(temp?.templateAssignId, idx)
//                           }
//                           className="relative cursor-pointer before:z-10 before:absolute before:left-6 before:-top-3 before:w-max before:max-w-xs before:-translate-x-10 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-6 after:-top-3 after:h-0 after:w-0 after:-translate-x-4 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                           data-tip="open Template Info"
//                         >
//                           {temp?.templateIds?.length}
//                         </div>
//                       </td>
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         {temp?.departmentInfo?.departmentName}
//                       </td>
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
//                         {temp?.metaInfo?.createdAt
//                           ? dateNew(temp?.metaInfo?.createdAt)
//                           : ""}
//                       </td>
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
//                         <div
//                           className="space-x-3 space-y-3 flex justify-center"
//                           onClick={() => deleteTemplatesinTest(temp)}
//                         >
//                           <div
//                             className="relative before:z-10 before:absolute before:left-6 before:-top-3 before:w-max before:max-w-xs before:-translate-x-10 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-6 after:-top-3 after:h-0 after:w-0 after:-translate-x-4 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                             data-tip="Delete Item"
//                           >
//                             <a
//                               href="#"
//                               className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
//                               title="Delete"
//                             >
//                               <svg
//                                 xmlns="http://www.w3.org/2000/svg"
//                                 fill="none"
//                                 viewBox="0 0 24 24"
//                                 strokeWidth="1.5"
//                                 stroke="#000000"
//                                 class="w-6 h-6"
//                               >
//                                 <path
//                                   strokeLinecap="round"
//                                   strokeLinejoin="round"
//                                   d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
//                                 />
//                               </svg>
//                             </a>
//                           </div>
//                         </div>
//                       </td>
//                     </tr>
//                   ))
//                 ) : currentPost ? (
//                   currentPost?.map((temp: any, idx: any) => (
//                     <tr key={idx}>
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         {(currentPage - 1) * postPerPage + (idx + 1)}
//                       </td>
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         {temp?.testName}
//                       </td>
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         {temp?.templateInfo.map((item, idx) => (
//                           <div className="py-1">
//                             {idx + 1}
//                             <span>. </span>
//                             {item?.templateName}
//                           </div>
//                         ))}
//                       </td>
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         {temp?.departmentInfo?.departmentName}
//                       </td>
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
//                         {temp?.metaInfo?.createdAt
//                           ? dateNew(temp?.metaInfo?.createdAt)
//                           : ""}
//                       </td>
//                       <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
//                         delete button
//                       </td>
//                     </tr>
//                   ))
//                 ) : (
//                   <div className="ml-5 pt-2">
//                     <p>No data</p>
//                   </div>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </div>
//       <EditTemplateModal
//         open={showModal}
//         setOpen={setShowModal}
//         templateInfo={templateInfo}
//         setTemplateInfo={setTemplateInfo}
//         getTemplate={getTemplate}
//       />
//       <TemplatePopup
//         open={templatePopUpState}
//         setOpen={setTemplatePopUpState}
//         templateList={templateList}
//         selectedMapTestId={selectedTest?.testId}
//         selectedMapDepartmentId={selectedTest?.departmentInfo?.departmentId}
//       />
//     </div>
//   );
// };

// export default ViewMappedTemplates;

//@ts-nocheck

import React, { useCallback, useEffect, useMemo, useState } from "react";
import ordersService from "../../services/orders.service";
import moment from "moment";
import EditTemplateModal from "./EditTemplateModal";
import { DatePicker, Button } from "antd";
import "antd/dist/antd.css";
import NProgress from "nprogress";
import { dateNew } from "../Billing/ReUsableFunctions";
import { useAppSelector } from "../../redux/hooks";
import iamService from "../../services/iam.service";
import Pagination from "../Billing/Pagination";
import { PREFERENCE_TYPES } from "../../constants";
import TemplatePopup from "./TemplatePopup";
import Fuse from "fuse.js";
import 'moment-timezone';

const { RangePicker } = DatePicker;

const ViewMappedTemplates = () => {
  const DEFAULT_DATE_RANGE: any = [
    moment.tz("Asia/Kolkata").startOf('day'),
    moment.tz("Asia/Kolkata").endOf('day')
  ];
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);

  const [templateList, setTemplateList] = useState<any[]>([]);
  const [templateInfo, setTemplateInfo] = useState<any>();
  const [showModal, setShowModal] = useState<any>(false);
  const [deptVal, setDeptVal] = useState("");
  const [departmentsList, setDepartmentsList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [postPerPage, setPostPerPage] = useState(10);
  const [templatePopUpState, setTemplatePopUpState] = useState(false);
  const [selectedTest, setSelectedTest] = useState();
  const [searchByTestName, setSearchByTestName] = useState("");
  const [dateFilters, setDateFilters] = useState<any>({
    from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
    to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
  });
  // console.log("dateFiltersdateFilters1",dateFilters)

  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);

  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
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
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };
  const editTemplateHandler = (template: any) => {
    setShowModal(true);
    setTemplateInfo(template);
  };
  const onDateChange = (dates: any, dateStrings: any) => {
    setSelectedDateRanges(dates);
    if (!dates) {
      setOpenCalendar(false);
      setDateFilters({});
    }
  };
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

  const templates = templateList ?? [];

  // Performance: derive list filtering + pagination using memoization instead of keeping multiple redundant arrays in state.
  const filteredByDept = useMemo(() => {
    if (!deptVal) return templates;
    return templates.filter(
      (template: any) => deptVal === template?.departmentInfo?.departmentId
    );
  }, [templates, deptVal]);

  const fuse = useMemo(() => {
    return new Fuse(filteredByDept, {
      useExtendedSearch: true,
      keys: ["testName"],
    });
  }, [filteredByDept]);

  const searchedTemplates = useMemo(() => {
    const q = (searchByTestName ?? "").trim();
    if (!q) return filteredByDept;
    const result = fuse.search(`^${q}`).map((search: any) => search.item);
    return result?.length ? result : filteredByDept;
  }, [fuse, filteredByDept, searchByTestName]);

  const totalPosts = searchedTemplates?.length ?? 0;

  const currentPostInPage = useMemo(() => {
    const indexOfLastPost = currentPage * postPerPage;
    const indexOfFirstPost = indexOfLastPost - postPerPage;
    return searchedTemplates?.slice(indexOfFirstPost, indexOfLastPost) ?? [];
  }, [currentPage, postPerPage, searchedTemplates]);

  const paginate = useCallback(
    (pageNumber: number) => {
      setCurrentPage(pageNumber);
    },
    [setCurrentPage]
  );

  useEffect(() => {
    setDisablePrevious(currentPage <= 1);
    setDisableNext(currentPage * postPerPage >= totalPosts);
  }, [currentPage, postPerPage, totalPosts]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [deptVal, searchByTestName, dateFilters?.from, dateFilters?.to]);

  const getTemplate = async () => {
    let filters: any = {};

    filters["startepoch"] = dateFilters?.from;
    filters["endepoch"] = dateFilters?.to;

    try {
      NProgress.start();
      const res: any = await ordersService.getAllTestsTemplates(filters);
      setTemplateList(res?.data?.templateAssign ?? []);
    } finally {
      NProgress.done();
    }
  };
  const deleteTemplatesinTest = async (templateForTestMap: any) => {
    // console.log(
    //   templateForTestMap?.departmentInfo?.departmentId,
    //   templateForTestMap?.testId,
    //   "templateForTestMap"
    // );
    ordersService
      .assignTemplatesToTest({
        departmentInfo: templateForTestMap?.departmentInfo,
        testId: templateForTestMap?.testId,
        isDeleted: true
      })
      .then((res) => {
        getTemplate();
      });
  };

  const getDepartmentsList = async () => {
    let deptList = [];
    await iamService.getDepartmentsList().then((res: any) => {
      // setAllDepartmentsList(res?.departments)
      res?.data?.departments?.map((department: any) => {
        // console.log("department names", department?.departmentName);
        // if (
        //   department?.departmentName?.toLowerCase().includes("radiology") ||
        //   department?.departmentName?.toLowerCase().includes("cardiology")
        // ) {
        deptList.push(department);
        // console.log("deptName", departmentsList);
        // }
      });
      // setDepartmentsList(deptList);
      setDepartmentsList(
        deptList.sort((a: any, b: any) =>
          a?.departmentName.localeCompare(b?.departmentName)
        )
      );
    });
  };
  useEffect(() => {
    getTemplate();
    // filterDepartmentHandler()
  }, [dateFilters, loggedInUser]);
  useEffect(() => {
    getDepartmentsList();
  }, [loggedInUser]);

  const resetFiltersHandler = () => {
    setDeptVal("");
    setSearchByTestName("");
    setOpenCalendar(false);
    setSelectedDateRanges(DEFAULT_DATE_RANGE);
    setDateFilters({
      from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf("day").unix(),
      to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf("day").unix(),
    });
  };

  const TemplatePopUpFunction = useCallback((temp: any) => {
    // Correctly set the selected test based on the row clicked (not by index).
    setSelectedTest(temp);
    setTemplatePopUpState(true);
  }, []);

  return (
    <div>
      <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12 ">
        <div className="py-2 align-middle sm:px-6 lg:px-8">
          <div className="p-2 bg-surface">
            <div className="flex ml-2 mb-2">
              <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                <label className="block text-gray-700 text-sm font-bold mb-2 ml-2">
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
              <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-5">
                <label className="block text-gray-700 text-sm font-bold mb-2 pl-2 ml-2">
                  Filter By Department
                </label>
                <select
                  onChange={(e: any) => setDeptVal(e.target.value)}
                  className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer 
                focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  value={deptVal}
                >
                  <option value="">Select Department</option>
                  {departmentsList?.map((department: any) => (
                    <option value={department?.departmentId}>
                      {" "}
                      {department?.departmentName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
                <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                  Search by Test Name
                </label>
                <input
                  value={searchByTestName}
                  className="max-w-sm w-60 focus:ring-primary-500  h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  onChange={(e) => setSearchByTestName(e?.target?.value)}
                  type="text"
                />
              </div>
              <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto flex items-center">
                <button
                  className="mx-1 bg-transparent hover:bg-primary-500 text-primary-700 
              font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-7"
                  onClick={resetFiltersHandler}
                >
                  Reset Filters
                </button>
                <a
                  className="mx-1 bg-primary-500 text-primary-700 font-semibold text-white hover:text-white 
              py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-7"
                  href="/specialityTemplates/templatesDashboard"
                >
                  Go Back to Dashboard
                </a>
              </div>
            </div>
          </div>
          <div className="mt-3 relative">
            {totalPosts >= 10 ? (
              <div className="items-end ">
                <Pagination
                  postPerPage={postPerPage}
                  totalPosts={totalPosts}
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
          <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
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
                    Test Name
                  </th>

                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Number of Templates
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Department Name
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Created At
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
                {currentPostInPage?.length > 0 ? (
                  currentPostInPage?.map((temp: any, idx: any) => (
                    <tr key={temp?.templateAssignId ?? idx}>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="text-left px-6 py-4 break-words w-96 text-sm text-gray-500">
                        {temp?.testName}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div
                          onClick={() => TemplatePopUpFunction(temp)}
                          className="relative cursor-pointer before:z-10 before:absolute before:left-6 before:-top-3 before:w-max before:max-w-xs before:-translate-x-10 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-6 after:-top-3 after:h-0 after:w-0 after:-translate-x-4 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                          data-tip="open Template Info"
                        >
                          {temp?.templateIds?.length}
                        </div>
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {temp?.departmentInfo?.departmentName}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                        {temp?.metaInfo?.createdAt
                          ? dateNew(temp?.metaInfo?.createdAt)
                          : ""}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
                        <div
                          className="space-x-3 space-y-3 flex justify-center"
                          onClick={() => deleteTemplatesinTest(temp)}
                        >
                          <div
                            className="relative before:z-10 before:absolute before:left-6 before:-top-3 before:w-max before:max-w-xs before:-translate-x-10 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-6 after:-top-3 after:h-0 after:w-0 after:-translate-x-4 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip="Delete Item"
                          >
                            <a
                              href="#"
                              className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                              title="Delete"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth="1.5"
                                stroke="#000000"
                                className="w-6 h-6"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                                />
                              </svg>
                            </a>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <div className="ml-5 pt-2">
                    <p>No data</p>
                  </div>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <EditTemplateModal
        open={showModal}
        setOpen={setShowModal}
        templateInfo={templateInfo}
        setTemplateInfo={setTemplateInfo}
        getTemplate={getTemplate}
      />
      <TemplatePopup
        open={templatePopUpState}
        setOpen={setTemplatePopUpState}
        templateList={templateList}
        selectedMapTestId={selectedTest?.testId}
        selectedMapDepartmentId={selectedTest?.departmentInfo?.departmentId}
      />
    </div>
  );
};

export default ViewMappedTemplates;
