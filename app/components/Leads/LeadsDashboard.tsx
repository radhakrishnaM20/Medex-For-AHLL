import { useEffect, useState, useRef, useReducer } from "react";
import {
  Badge,
  Button,
  DatePicker,
  Input,
  Pagination,
  PaginationProps,
  Select,
  TableProps,
  Tooltip,
} from "antd";
import DataTable from "../../common/DataTable/DataTableComponent";
import { SearchIcon, XIcon } from "@heroicons/react/outline";
import {
  disableFutureDates,
  formatUnixToDDMMYYYYWithTime,
  getDirtyValues,
} from "../../utilities/commons";
import moment from "moment";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import leadsService from "../../services/lead.service";
import useDebounce from "../../hooks/useDebounce";
import LeadsModal from "../Billing/LeadsModal";
import PatientInfo from "./patientInfo";
import ItemsList from "./ItemList";

const filters: any = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  selectType: null,
};
const selectOptions = [
  { label: "Created", value: "CREATED", color: "#22c55e" },
  { label: "Converted", value: "CONVERTED", color: "#3b82f6" },
];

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

const { RangePicker } = DatePicker;
const { Option } = Select;

function LeadsDashboard(medexUid: any) {
  // const DEFAULT_DATE_RANGE: any = [
  //   moment.tz("Asia/Kolkata").startOf('day'),
  //   moment.tz("Asia/Kolkata").endOf('day')
  // ];
  // const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  // const [leadList, setLeadList] = useState([]);
  // const [showModal, setShowModal] = useState(false);
  // const [viewLead, setViewLead] = useState<any>();
  // const [sourceView, setSourceView] = useState(false);
  // const [leads, setLeads] = useState<number>(0);
  // const [patientName, setPatientName] = useState("");
  // const [currentPage, setCurrentPage] = useState(1);
  // const [orderDataByFilter, setOrderDataByFilter] = useState<any>()
  // const [totalLeadcount, setTotalLeadcount] = useState<any>(0);
  // const [disablePrevious, setDisablePrevious] = useState(false);
  // const [disableNext, setDisableNext] = useState(false);
  // const [allDataFromStatus, setAllDataFromStatus] = useState([]);
  // const [leadDataByFilter, setLeadDataByFilter] = useState([]);
  // const [displayLeadDetails, setdisplayLeadDetails] = useState([]);
  // const [storeAllData, setStoreAllData] = useState([]);
  // const [serachResultArray, setSearchResultArray] = useState<any>([])
  // const postPerPage = 10;
  // let indexOfLastPost = currentPage * postPerPage;
  // let indexOfFirstPost = indexOfLastPost - postPerPage;
  // let currentPostInPage = leadList?.slice(
  //   indexOfFirstPost,
  //   indexOfLastPost
  // );
  // // console.log(currentPostInPage, "DataInLeadDashBoard")
  // const [statusFilter, setStatusFilter] = useState<any>(null);
  // const loggedInUser: any = useAppSelector(
  //   (state: any) => state.loggedInUserInfo
  // );
  // const [dateFilters, setDateFilters] = useState<any>({
  //   from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
  //   to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
  // });
  // // console.log("dateFiltersdateFilters1",dateFilters)

  // const [selectedDateRanges, setSelectedDateRanges] =
  //   useState<any>(DEFAULT_DATE_RANGE);
  // const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
  // const userPreferences: any = useAppSelector(
  //   (state: any) => state.preferences
  // );

  // useEffect(() => {
  //   if (userPreferences) {
  //     getAhllAppScopes();
  //   }
  // }, [userPreferences]);
  // const getAhllAppScopes = async () => {

  //   if (userPreferences?.length > 0) {
  //     let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
  //     setOneHubUserPreferences(preferneces)
  //   }

  // };

  // // var leadItemSchema = {
  // //   CutomerInfo: "",
  // //   PatientUHID: "",
  // //   MobileNumber: "",
  // //   PrescribedDoctor: "",
  // //   Departmnet: "",
  // //   PrescibedDateAndTime: "",
  // //   Status : "",
  // // }

  // const count = useRef(1);
  // function getRequiredPageNumber(action: string) {
  //   if (action === Constants.FIRSTPAGE) {
  //     count.current = 1;
  //   } else if (action === Constants.LASTPAGE) {
  //     count.current =
  //       totalLeadcount % Constants.ITEMS_PER_PAGE == 0
  //         ? Math.floor(totalLeadcount / Constants.ITEMS_PER_PAGE)
  //         : Math.floor(totalLeadcount / Constants.ITEMS_PER_PAGE) + 1;
  //   } else if (action === Constants.NEXTPAGE) {
  //     const endPage = Math.floor(totalLeadcount / Constants.ITEMS_PER_PAGE);

  //     count.current ==
  //       (totalLeadcount % Constants.ITEMS_PER_PAGE == 0 ? endPage : endPage + 1)
  //       ? totalLeadcount % Constants.ITEMS_PER_PAGE == 0
  //         ? endPage
  //         : endPage + 1
  //       : (count.current = count.current + 1);
  //   } else {
  //     count.current == 1 ? 1 : (count.current = count.current - 1);
  //   }
  // }

  // // const addStatusFilter = (e: any) => {
  // //   let status = e.target.value;
  // //   if (status != LeadStatus.DEFAULT) {
  // //     setStatusFilter(status);
  // //   } else {
  // //     setStatusFilter(null);
  // //   }
  // // };
  // const onDateChange = (dates: any, dateStrings: any) => {
  //   setSelectedDateRanges(dates);
  //   // remove filter and close calendar if there were no dates selected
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

  // const addDateFilter = () => {
  //   const dates = selectedDateRanges;
  //   if (dates && dates.length === 2) {
  //     const dateFilters = {
  //       from: moment.unix(dates[0] / 1000).tz('Asia/Kolkata').startOf('day').unix(),
  //       to: moment.unix(dates[1] / 1000).tz('Asia/Kolkata').endOf('day').unix(),
  //     };
  //     // console.log(dateFilters, "DateFilter Calling")

  //     setDateFilters(dateFilters);
  //   } else {
  //     setDateFilters({});
  //   }
  //   setOpenCalendar(false);
  // };

  // const addStatusFilter = async (e: any) => {

  //   //=======Calling API for Status Filter Starts===========//
  //   let filters = {
  //     "leadStatus": e.target.value,
  //     "from": dateFilters?.from * 1,
  //     "to": dateFilters?.to * 1
  //   }
  //   if (e.target.value === 'default') filters = {
  //     "from": dateFilters?.from * 1,
  //     "to": dateFilters?.to * 1
  //   }
  //   const leadsCount = await leadsService.leadsList(filters);
  //   setLeadList(leadsCount?.data?.leads);
  //   setOrderDataByFilter(leadsCount?.data?.leads);

  //   //=======Calling API for Status Filter Ends===========//
  //   // setSearchResultArray(leadsCount?.data?.leads);
  //   // currentPostInPage = leads
  //   // setStatusFilter(e.target.value)
  //   // if (e.target.value == 'Select All') {
  //   //   console.log(leadList, "AllDatadList");

  //   //   setOrderDataByFilter(leadList)
  //   //   setSearchResultArray(leadList)
  //   // }
  //   // if (e.target.value === 'CONVERTED') {
  //   //   const convertedList = leadList?.filter(lead => lead?.leadStatus === 'CONVERTED');
  //   //   setOrderDataByFilter(convertedList)
  //   //   setLeadList(convertedList)
  //   // } else if (e.target.value === 'CREATED') {
  //   //   const createdList = leadList?.filter(lead => lead?.leadStatus === 'CREATED');
  //   //   console.log(createdList, "CreatedList")
  //   //   setOrderDataByFilter(createdList)
  //   //   setLeadList(createdList)
  //   // }
  //   // let tempOrdersArray = leadList
  //   // if (patientName.length) {
  //   //   tempOrdersArray = leadList
  //   // }
  //   // setStatus(e.target.value)
  //   // let tempData = leadList?.filter((order: any) => order.leadStatus == e.target.value)

  //   // setOrderDataByFilter(tempData)
  //   // setLeadList(tempData)
  //   // if (tempData) {
  //   //   setSearchResultArray(tempData)
  //   // }

  // };

  // // const filterOrderByName = (e: any) => {
  // //   setPatientName(e);
  // //   if (e.length > 0) {
  // //     const usingFuse = new Fuse(allDataFromStatus, {
  // //       useExtendedSearch: true,
  // //       keys: [
  // //         "customerInfo.fullName",
  // //         "customerInfo.phone",
  // //         "customerInfo.email",
  // //         "customerInfo.appUserDisplayId",
  // //       ],
  // //     });

  // //     let result = usingFuse.search(`^${e}`).map((search) => search.item);

  // //     setLeadDataByFilter([...result]);
  // //     setdisplayLeadDetails([...result]);
  // //   } else {
  // //     setLeadDataByFilter(
  // //       allDataFromStatus.length ? allDataFromStatus : storeAllData
  // //     );

  // //   }
  // //   // paginate(1);
  // //   console.log(e, `allDataFromStatus`);
  // // };

  // const filterOrderByName = async (e: any) => {
  //   let filters = {
  //     "from": dateFilters?.from * 1,
  //     "to": dateFilters?.to * 1
  //   }
  //   const leadsCount = await leadsService.leadsList(filters);
  //   setLeadList(leadsCount?.data?.leads);
  //   setOrderDataByFilter(leadsCount?.data?.leads);
  //   // console.log(leadsCount, "LeadsCounte")
  //   const filterSearchKeys = [
  //     "customerInfo.fullName",
  //     "customerInfo.phone",
  //     "customerInfo.email",
  //     "customerInfo.appUserDisplayId",

  //   ];
  //   const usingFuse = new Fuse(leadsCount?.data?.leads, {
  //     useExtendedSearch: true,
  //     keys: filterSearchKeys,
  //   });
  //   setPatientName(e.target.value);
  //   // console.log(leadsCount?.data?.leads, "usingFuse")

  //   let result: any = usingFuse.search(`^${e.target.value}`).map((search) => search.item);

  //   // setOrderDataByFilter(
  //   //   result.length ? result : null
  //   // );
  //   // setLeadList(
  //   //   result.length ? result : null
  //   // );
  // };

  // // const paginate = (pageNumber: number) => {
  // //   setCurrentPage(pageNumber),
  // //     setDisablePrevious(false),
  // //     setDisableNext(false),
  // //     pageNumber * postPerPage >= totalLeadcount
  // //       ? setDisableNext(true)
  // //       : setDisableNext(false),
  // //     pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
  // //   //leadDataByFilter.length
  // // };

  // const clearFilter = () => {
  //   setStatusFilter(null)
  //   // setLeadStatus("")
  //   setPatientName("")

  //   // setDateFilters({});
  //   setDateFilters(
  //     {
  //       from: DEFAULT_DATE_RANGE[0].unix(),
  //       to: DEFAULT_DATE_RANGE[1].unix(),
  //     }
  //   )
  //   setSelectedDateRanges(
  //     DEFAULT_DATE_RANGE
  //   );
  // }

  // useEffect(() => {
  //   list(Constants.FIRSTPAGE);
  // }, [statusFilter, , dateFilters]);

  // const list = async (action: any) => {
  //   // console.log(action, "TheActionsData")
  //   getRequiredPageNumber(action);
  //   let filters: any = {
  //     "from": dateFilters?.from * 1,
  //     "to": dateFilters?.to * 1,
  //   };

  //   const leadsData = await leadsService.leadsList(filters);
  //   // console.log(leadsData, filters, "ActionsData");
  //   setLeadList(leadsData?.data?.leads)
  //   setTotalLeadcount(leadsData?.data?.leads)

  //   // if (statusFilter) filters["leadStatus"] = statusFilter;
  //   // filters["skip"] = (count.current - 1) * Constants.ITEMS_PER_PAGE;
  //   // filters["limit"] = Constants.ITEMS_PER_PAGE;
  //   // filters["appUserDisplayId"] = "APJ1.Y0VCS2UHQ7HT";
  //   // if (dateFilters.from) Object.assign(filters, dateFilters);
  //   // if (statusFilter) filters["status"] = statusFilter;
  //   // const statusCountFilters: any = { ...filters };
  //   // ["status", "skip", "limit"].forEach(
  //   //   (param) => delete statusCountFilters[param]
  //   // );
  //   // const getAppScopes = await iamService.getPreferenceByPreferenceType(
  //   //   PREFERENCE_TYPES.AHLL_APP_SCOPES
  //   // );
  //   // console.log(getAppScopes, "AppScopesData")

  //   // let sourceFacilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
  //   // getAppScopes?.preferenceInfo?.appScopes.map((scopes: any) => {
  //   //   if (scopes === "create_leads") {
  //   //     filters["sourceFacilityId"] = sourceFacilityId;
  //   //     setSourceView(true);
  //   //   } else {
  //   //     filters["facilityId"] = sourceFacilityId;
  //   //     Object.assign(filters, dateFilters);
  //   //     setSourceView(false);
  //   //   }
  //   // });
  //   // console.log(filters, "filtersData")
  //   // var resultArray: any = [];
  //   // Promise.all([await leadsService.leadsList(filters)])
  //   //   .then(([leadsReponse]: any) => {
  //   //     NProgress.done();
  //   //     // setLeadList(leadsReponse?.data?.leads);
  //   //     var leadItemList = [];
  //   //     console.log(leadsReponse, "leadsReponseleadsReponse")
  //   //     for (let ele of leadsReponse?.data?.leads) {
  //   //       let len = ele?.lineItems.length;
  //   //       for (let i = 0; i < len; i++) {
  //   //         let count: any = 0;
  //   //         leadItemList.push(ele);
  //   //         if (ele?.lineItems[i]) {
  //   //           leadItemSchema.CutomerInfo = `${ele?.customerInfo?.fullName}`,
  //   //             leadItemSchema.PatientUHID = `${ele?.customerInfo?.uhid}`,
  //   //             leadItemSchema.MobileNumber = `${ele?.customerInfo?.phone}`,
  //   //             leadItemSchema.PrescribedDoctor = `${ele?.careProviderInfo?.fullName}`,
  //   //             leadItemSchema.Departmnet = `${ele?.lineItems[i]?.departmentInfo?.departmentName ? ele?.lineItems[i]?.departmentInfo?.departmentName : "Not Available"}`,
  //   //             leadItemSchema.PrescibedDateAndTime = `${moment(ele?.preferedTime * 1000).format("HH:MM DD MM YYYY")}`,
  //   //             leadItemSchema.Status = `${ele.leadStatus}`
  //   //         }
  //   //         resultArray.push(leadItemSchema)
  //   //         leadItemSchema = {
  //   //           CutomerInfo: "",
  //   //           PatientUHID: "",
  //   //           MobileNumber: "",
  //   //           PrescribedDoctor: "",
  //   //           Departmnet: "",
  //   //           PrescibedDateAndTime: "",
  //   //           Status: ""
  //   //         }
  //   //       }
  //   //     }
  //   //     setStoreAllData(leadsReponse?.data?.leads)
  //   //     setLeadList(leadsReponse?.data?.leads);
  //   //     setOrderDataByFilter(leadsReponse?.data?.leads)
  //   //     setAllDataFromStatus(leadsReponse?.data?.leads)
  //   //     setLeads(leadsReponse?.data?.leads.length);
  //   //     setTotalLeadcount(leadsReponse?.data?.totalDocs)
  //   //     console.log(leadsReponse?.data?.leads, "LengthList")
  //   //     setLeadList(res?.data?.leads)
  //   //   })
  //   //   .catch((err) => {
  //   //     NProgress.done();
  //   //     const message = `Error Fetching Fulfillmets`;
  //   //     // toast.error(message);
  //   //   });
  //   // setLeadList(res?.data?.leads)
  // };
  // const modalShow = (res: any) => {
  //   setViewLead(res);
  //   setShowModal(true);
  // };
  // useEffect(() => {
  //   list();
  // }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  // return (
  //   <>
  //     <div className="">
  //       <div className="p-2 bg-surface">
  //         <div className="flex ml-2 mb-2">
  //           <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
  //             <label className="block text-gray-700 text-sm font-bold mb-2">
  //               Filter By Date
  //             </label>
  //             <RangePicker
  //               className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
  //               ranges={{
  //                 Today: [
  //                   moment().startOf("day").set({ hour: 0, minute: 0, second: 0 }),
  //                   moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
  //                 ],
  //                 "Last Week": [
  //                   moment().subtract(6, "days").startOf("day").set({ hour: 0, minute: 0, second: 0 }),
  //                   moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
  //                 ],
  //                 "This Month": [
  //                   moment().startOf("month").set({ hour: 0, minute: 0, second: 0 }),
  //                   moment().endOf("month").set({ hour: 23, minute: 59, second: 59 })
  //                 ]
  //               }}
  //               open={openCalendar}
  //               onChange={onDateChange}
  //               onOpenChange={(value: boolean) => {
  //                 // console.log({ value });
  //                 value && setOpenCalendar(true);
  //               }}
  //               value={selectedDateRanges}
  //               renderExtraFooter={() => {
  //                 return (
  //                   <>
  //                     <Button
  //                       type="primary"
  //                       size={"small"}
  //                       className="float-right mt-2"
  //                       onClick={addDateFilter}
  //                     >
  //                       Ok
  //                     </Button>
  //                     <Button
  //                       type="default"
  //                       size={"small"}
  //                       className="float-right mt-2 mr-2"
  //                       onClick={onDaterangeCancel}
  //                     >
  //                       Cancel
  //                     </Button>
  //                   </>
  //                 );
  //               }}
  //             />
  //           </div>
  //           <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-5">
  //             <label className="block text-gray-700 text-sm font-bold mb-2 pl-2">
  //               Filter By Status
  //             </label>
  //             <select
  //               onChange={(e: any) => addStatusFilter(e)}
  //               value={statusFilter}
  //               className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
  //             >
  //               {" "}
  //               <option value={LeadStatus.DEFAULT}>Filter By Status</option>
  //               <option value={LeadStatus.CREATED}>Created</option>
  //               <option value={LeadStatus.CONVERTED}>Converted</option>
  //             </select>
  //           </div>

  //           {/* <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
  //             <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
  //               Filter By Customer
  //             </label>
  //             <input
  //               placeholder="UHID/Mobile No/Patient Name"
  //               value={patientName}
  //               className="max-w-sm w-60 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
  //               onChange={(e) => filterOrderByName(e)}
  //               type="text"
  //             />
  //           </div> */}

  //           <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
  //             {/* <label className="block text-gray-700 text-sm font-bold mb-2">Reset Filters</label> */}
  //             <button
  //               onClick={clearFilter}
  //               className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
  //             >
  //               Reset Filters
  //             </button>
  //           </div>
  //         </div>
  //       </div>
  //       {/* <div className="flex justify-between">
  //         <p className="text-md text-gray-700 lg:ml-4 mr-3 pt-2 pl-2">
  //           Showing{" "}
  //           <span className="font-medium">
  //             {leads == 0
  //               ? 0
  //               : (count.current - 1) * Constants.ITEMS_PER_PAGE + 1}
  //           </span>{" "}
  //           to{" "}
  //           <span className="font-medium">
  //             {count.current * Constants.ITEMS_PER_PAGE > leads
  //               ? leads
  //               : count.current * Constants.ITEMS_PER_PAGE}
  //           </span>{" "}
  //           of <span className="font-medium">{leads}</span> results
  //         </p>
  //         <div className="flex items-center" aria-label="Pagination">
  //           <div className="flex-1 flex justify-between sm:justify-end lg:mr-2">
  //             <button
  //               disabled={count.current == 1 ? true : false}
  //               className={`mr-2 inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
  //                 count.current == 1
  //                   ? "text-gray-400"
  //                   : "hover:bg-gray-100 text-gray-700"
  //               }`}
  //               onClick={() => list(Constants.FIRSTPAGE)}
  //             >
  //               First Page
  //             </button>
  //             <button
  //               disabled={count.current == 1 ? true : false}
  //               className={`mr-2 inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
  //                 count.current == 1
  //                   ? "text-gray-400"
  //                   : "hover:bg-gray-100 text-gray-700"
  //               }`}
  //               onClick={() => list(Constants.PREVIOUSPAGE)}
  //               title="Previous"
  //             >
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className="h-5 w-5"
  //                 viewBox="0 0 20 20"
  //                 fill="currentColor"
  //               >
  //                 <path
  //                   fillRule="evenodd"
  //                   d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
  //                   clipRule="evenodd"
  //                 />
  //               </svg>
  //             </button>
  //             <button
  //               disabled={
  //                 leads == 0 ||
  //                 count.current ==
  //                   (leads % Constants.ITEMS_PER_PAGE == 0
  //                     ? Math.floor(leads / Constants.ITEMS_PER_PAGE)
  //                     : Math.floor(leads / Constants.ITEMS_PER_PAGE) + 1)
  //                   ? true
  //                   : false
  //               }
  //               className={`mr-2 inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
  //                 leads == 0 ||
  //                 count.current ==
  //                   (leads % Constants.ITEMS_PER_PAGE == 0
  //                     ? Math.floor(leads / Constants.ITEMS_PER_PAGE)
  //                     : Math.floor(leads / Constants.ITEMS_PER_PAGE) + 1)
  //                   ? "text-gray-400"
  //                   : "hover:bg-gray-100 text-gray-700"
  //               }`}
  //               onClick={() => list(Constants.NEXTPAGE)}
  //               title="Next"
  //             >
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className="h-5 w-5"
  //                 viewBox="0 0 20 20"
  //                 fill="currentColor"
  //               >
  //                 <path
  //                   fillRule="evenodd"
  //                   d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
  //                   clipRule="evenodd"
  //                 />
  //               </svg>
  //             </button>
  //             <button
  //               disabled={
  //                 leads == 0 ||
  //                 count.current ==
  //                   (leads % Constants.ITEMS_PER_PAGE == 0
  //                     ? Math.floor(leads / Constants.ITEMS_PER_PAGE)
  //                     : Math.floor(leads / Constants.ITEMS_PER_PAGE) + 1)
  //                   ? true
  //                   : false
  //               }
  //               className={`inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
  //                 leads == 0 ||
  //                 count.current ==
  //                   (leads % Constants.ITEMS_PER_PAGE == 0
  //                     ? Math.floor(leads / Constants.ITEMS_PER_PAGE)
  //                     : Math.floor(leads / Constants.ITEMS_PER_PAGE) + 1)
  //                   ? "text-gray-400"
  //                   : "hover:bg-gray-100 text-gray-700"
  //               }`}
  //               onClick={() => list(Constants.LASTPAGE)}
  //             >
  //               Last Page
  //             </button>
  //           </div>
  //         </div>
  //       </div> */}
  //       <div className="flex justify-between mt-1 mb-1">
  //         <p className="text-md text-gray-700 lg:ml-4 mr-3 pt-2 pl-2">
  //           Showing{" "}
  //           <span className="font-medium">
  //             {totalLeadcount == 0
  //               ? 0
  //               : (count.current - 1) * Constants.ITEMS_PER_PAGE + 1}
  //           </span>{" "}
  //           to{" "}
  //           <span className="font-medium">
  //             {/* {count.current * Constants.ITEMS_PER_PAGE > totalLeadcount
  //               ? totalLeadcount
  //               : count.current * Constants.ITEMS_PER_PAGE} */}
  //             {totalLeadcount.length}
  //           </span>{" "}
  //           of <span className="font-medium">{totalLeadcount.length}</span> results
  //         </p>
  //         <div className="flex items-center" aria-label="Pagination">
  //           <div className="flex-1 flex justify-between sm:justify-end lg:mr-2">
  //             <button
  //               disabled={count.current == 1 ? true : false}
  //               className={` inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${count.current == 1
  //                 ? "text-gray-400"
  //                 : "hover:bg-gray-100 text-gray-700"
  //                 }`}
  //               onClick={() => list(Constants.FIRSTPAGE)}
  //             >
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className="h-5 w-5"
  //                 viewBox="0 0 20 20"
  //                 fill="currentColor"
  //               >
  //                 <path
  //                   fillRule="evenodd"
  //                   d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
  //                   clipRule="evenodd"
  //                 />
  //               </svg>
  //             </button>
  //             <button
  //               disabled={count.current == 1 ? true : false}
  //               className={`bg-primary-500 border-gray-300 text-white hover:bg-white-500 hidden md:inline-flex relative items-center px-4 py-2 border text-sm font-medium"
  //             ${count.current == 1
  //                   ? "text-gray-400"
  //                   : "hover:bg-gray-100 text-gray-700"
  //                 }`}
  //               onClick={() => list(Constants.PREVIOUSPAGE)}
  //               title="Previous"
  //             >
  //               {count.current}
  //             </button>
  //             <button
  //               disabled={
  //                 totalLeadcount == 0 ||
  //                   count.current ==
  //                   (totalLeadcount % Constants.ITEMS_PER_PAGE == 0
  //                     ? Math.floor(totalLeadcount / Constants.ITEMS_PER_PAGE)
  //                     : Math.floor(totalLeadcount / Constants.ITEMS_PER_PAGE) +
  //                     1)
  //                   ? true
  //                   : false
  //               }
  //               className={`bg-white border-gray-300 text-gray-500 hover:bg-gray-50 md:inline-flex relative items-center px-4 py-2 border text-sm font-medium"
  //              ${totalLeadcount == 0 ||
  //                 count.current ==
  //                 (totalLeadcount % Constants.ITEMS_PER_PAGE == 0
  //                   ? Math.floor(totalLeadcount / Constants.ITEMS_PER_PAGE)
  //                   : Math.floor(totalLeadcount / Constants.ITEMS_PER_PAGE) +
  //                   1)}
  //                 ? "text-gray-400"
  //                 : "hover:bg-gray-100 text-gray-700"
  //             }`}
  //               onClick={() => { list(Constants.NEXTPAGE) }}
  //               title="Next"
  //             >
  //               {count.current + 1}
  //             </button>
  //             <button
  //               disabled={
  //                 totalLeadcount == 0 ||
  //                   count.current ==
  //                   (totalLeadcount % Constants.ITEMS_PER_PAGE == 0
  //                     ? Math.floor(totalLeadcount / Constants.ITEMS_PER_PAGE)
  //                     : Math.floor(totalLeadcount / Constants.ITEMS_PER_PAGE) +
  //                     1)
  //                   ? true
  //                   : false
  //               }
  //               className={`inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${totalLeadcount == 0 ||
  //                 count.current ==
  //                 (totalLeadcount % Constants.ITEMS_PER_PAGE == 0
  //                   ? Math.floor(totalLeadcount / Constants.ITEMS_PER_PAGE)
  //                   : Math.floor(totalLeadcount / Constants.ITEMS_PER_PAGE) +
  //                   1)
  //                 ? "text-gray-400"
  //                 : "hover:bg-gray-100 text-gray-700"
  //                 }`}
  //               onClick={() => list(Constants.LASTPAGE)}
  //             >
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className="h-5 w-5"
  //                 viewBox="0 0 20 20"
  //                 fill="currentColor"
  //               >
  //                 <path
  //                   fillRule="evenodd"
  //                   d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
  //                   clipRule="evenodd"
  //                 />
  //               </svg>
  //             </button>
  //           </div>
  //         </div>
  //       </div>

  //       <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
  //         <div className="py-2 align-middle sm:px-6 lg:px-8">
  //           <div className="overflow-x-auto h[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
  //             <table className="min-w-full divide-y divide-gray-200">
  //               <thead className="bg-background">
  //                 <tr>
  //                   <th
  //                     scope="col"
  //                     className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
  //                   >
  //                     Sno
  //                   </th>

  //                   <th
  //                     scope="col"
  //                     className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
  //                   >
  //                     Customer Name
  //                   </th>

  //                   <th
  //                     scope="col"
  //                     className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
  //                   >
  //                     Patient UHID
  //                   </th>

  //                   <th
  //                     scope="col"
  //                     className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
  //                   >
  //                     Mobile Number
  //                   </th>

  //                   <th
  //                     scope="col"
  //                     className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
  //                   >
  //                     EmailId
  //                   </th>
  //                   <th
  //                     scope="col"
  //                     className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
  //                   >
  //                     Lead Doctor
  //                   </th>
  //                   {/* <th
  //                       scope="col"
  //                       className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
  //                     >
  //                       Department
  //                     </th> */}
  //                   <th
  //                     scope="col"
  //                     className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
  //                   >
  //                     Lead date and Time
  //                   </th>
  //                   {/* <th
  //                       scope="col"
  //                       className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
  //                     >
  //                       Preffered Facility
  //                     </th> */}

  //                   <th
  //                     scope="col"
  //                     className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
  //                   >
  //                     Status
  //                   </th>

  //                   <th
  //                     scope="col"
  //                     className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
  //                   >
  //                     view
  //                   </th>
  //                   {/* {!sourceView ? (
  //                       <th
  //                         scope="col"
  //                         className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
  //                       >
  //                         Convert
  //                       </th>
  //                     ) : (
  //                       <th
  //                         scope="col"
  //                         className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
  //                       >
  //                         Edit
  //                       </th>
  //                     )} */}
  //                 </tr>
  //               </thead>
  //               <tbody className="divide-y divide-gray-200 bg-white">
  //                 {
  //                   currentPostInPage?.map((res: any, index: number) => (
  //                     <tr key={index}>
  //                       {/* {console.log(res, "ResponseInJSX")} */}
  //                       <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
  //                         {index + (count.current - 1) * Constants.ITEMS_PER_PAGE + 1}
  //                       </td>
  //                       <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
  //                         {res?.customerInfo?.fullName}
  //                       </td>
  //                       <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
  //                         {res?.customerInfo?.uhid}
  //                       </td>
  //                       <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
  //                         {res?.customerInfo?.phone}
  //                       </td>
  //                       <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
  //                         {res?.customerInfo?.email}
  //                       </td>
  //                       <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
  //                         {res?.leadSource}
  //                       </td>
  //                       {/* <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
  //                           {res?.Departmnet}
  //                         </td> */}
  //                       <td className="text-center px-3 py-4 whitespace-nowrap text-sm text-gray-500">
  //                         {/* {moment(res?.preferedTime * 1000).format(
  //                             "HH:MM DD MM YYYY"
  //                           )} */}
  //                         {dateNew(res?.preferedTime)}{" "}
  //                         {moment(new Date(res?.preferedTime * 1000))
  //                           .utc(true)
  //                           .format("hh:mm:ss A")}
  //                       </td>
  //                       {/* <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
  //                           {res?.facilityInfo?.facilityName}
  //                         </td> */}
  //                       <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
  //                         <span
  //                           className={
  //                             res?.leadStatus === LeadStatus.CREATED
  //                               ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
  //                               : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
  //                             // res?.leadStatus ===
  //                             //   MedexOrderStatus.CONVERTED
  //                             // ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
  //                             // : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
  //                           }
  //                         >
  //                           {res?.leadStatus}
  //                         </span>
  //                       </td>
  //                       {/* <td className="text-center px-3 py-4 whitespace-nowrap text-sm font-medium">
  //                           <button
  //                             onClick={() => {
  //                               setViewLead(res);
  //                               setShowModal(true);
  //                             }}
  //                             // className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-4 border border-blue-400 rounded w-20"
  //                           >
  //                             <div className="px-3 py-1 flex-nowrap ">
  //                               <svg
  //                                 xmlns="http://www.w3.org/2000/svg"
  //                                 className="h-6 w-6"
  //                                 fill="none"
  //                                 viewBox="0 0 24 24"
  //                                 stroke="currentColor"
  //                                 strokeWidth="1"
  //                               >
  //                                 <path
  //                                   strokeLinecap="round"
  //                                   strokeLinejoin="round"
  //                                   d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
  //                                 />
  //                                 <path
  //                                   strokeLinecap="round"
  //                                   strokeLinejoin="round"
  //                                   d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
  //                                 />
  //                               </svg>
  //                             </div>
  //                           </button>
  //                         </td> */}
  //                       <td className="px-6 py-4 flex-nowrap text-center text-sm font-medium">
  //                         <button
  //                           onClick={() => modalShow(res)}
  //                           className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-4 border border-blue-400 rounded w-16"
  //                         >
  //                           View
  //                         </button>
  //                       </td>
  //                       {/* {!sourceView ? (
  //                           <td className="text-center px-6 py-4 whitespace-nowrap text-sm font-medium">
  //                             <div
  //                               className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
  //                               data-tip="Retail Bill"
  //                             >
  //                               <button
  //                                 disabled={
  //                                   res?.leadStatus === LeadStatus.CONVERTED
  //                                 }
  //                                 onClick={() => {
  //                                   Router.push({
  //                                     pathname: "../billing/retailBill",
  //                                     query: { leadId: res?.leadId },
  //                                   });
  //                                 }}
  //                                 className="text-primary-600 hover:text-primary-900"
  //                               >
  //                                 <svg
  //                                   xmlns="http://www.w3.org/2000/svg"
  //                                   className="h-6 w-6 hover:fill-slate-300 "
  //                                   fill="none"
  //                                   viewBox="0 0 24 24"
  //                                   stroke="currentColor"
  //                                 >
  //                                   <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
  //                                 </svg>
  //                               </button>
  //                             </div>
  //                           </td>
  //                         ) : (
  //                           <td className="text-center px-6 py-4 whitespace-nowrap text-sm font-medium">
  //                             <div
  //                               className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
  //                               data-tip="Create Lead"
  //                             >
  //                               <button
  //                                 disabled={
  //                                   res?.leadStatus === LeadStatus.CONVERTED
  //                                 }
  //                                 onClick={() => {
  //                                   Router.push({
  //                                     pathname: "./createLead",
  //                                     query: { leadId: res?.leadId },
  //                                   });
  //                                 }}
  //                                 className="text-primary-600 hover:text-primary-900"
  //                               >
  //                                 <svg
  //                                   xmlns="http://www.w3.org/2000/svg"
  //                                   className="h-6 w-6 hover:fill-slate-300 "
  //                                   fill="none"
  //                                   viewBox="0 0 24 24"
  //                                   stroke="currentColor"
  //                                 >
  //                                   <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
  //                                 </svg>
  //                               </button>
  //                             </div>
  //                           </td>
  //                         )} */}
  //                     </tr>
  //                   ))
  //                 }
  //               </tbody>
  //             </table>
  //           </div>
  //         </div>
  //       </div>

  //       {/* <Modal
  //         title="Leads"
  //         onClose={() => setShowModal(false)}
  //         show={showModal}
  //         data={viewLead}
  //       >

  //         <div>
  //           <div className="flex text-start text-lg font-semibold text-gray-800 bg-surface -mt-11 -ml-6 -mr-6 h-12 pl-6 pt-2 -mb-2">
  //             Leads
  //           </div>
  //           <PatientInfo patientDetails={viewLead} />
  //           <div>
  //             <div

  //             >

  //               <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4 -mt-4">
  //                 <div className="text-start text-sm font-medium text-gray-500">
  //                   Facility Name:
  //                 </div>
  //                 <div className="text-sm text-gray-900">
  //                   {viewLead?.facilityInfo?.facilityName}
  //                 </div>
  //                 <div className="text-start text-sm font-medium text-gray-500">
  //                   Time:
  //                 </div>
  //                 <div className="text-sm text-gray-900">
  //                   {viewLead?.preferedTime
  //                     ? moment(viewLead?.preferedTime * 1000).format(
  //                       "h:mm A MMMM Do, YYYY "
  //                     )
  //                     : ""}
  //                 </div>
  //               </div>
  //             </div>
  //           </div>
  //           {viewLead?.leadStatus === 'CONVERTED' ?
  //             <div className=" flex my-4 justify-between">
  //               <div>
  //                 VisitId: <span className="font-bold">{viewLead?.visitId}</span>
  //               </div>2
  //               <div>
  //                 Status : <span className="font-bold">{viewLead?.leadStatus}</span>
  //               </div>

  //             </div> : ""
  //           }
  //           <ItemsList tableItemData={viewLead?.lineItems} />
  //           {console.log(viewLead, "ViewDataLead")}
  //         </div>
  //       </Modal> */}
  //       <LeadsModal
  //         title="Leads"
  //         onClose={() => setShowModal(false)}
  //         show={showModal}
  //         data={viewLead}
  //       >

  //         <div>
  //           <div className="flex text-start text-lg font-semibold text-gray-800 bg-surface -mt-11 -ml-6 -mr-6 h-12 pl-6 pt-2 -mb-2">
  //             Leads
  //           </div>
  //           <PatientInfo patientDetails={viewLead} />
  //           <div>
  //             <div

  //             >

  //               <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4 -mt-4">
  //                 <div className="text-start text-sm font-medium text-gray-500">
  //                   Facility Name:
  //                 </div>
  //                 <div className="text-sm text-gray-900">
  //                   {viewLead?.facilityInfo?.facilityName}
  //                 </div>
  //                 <div className="text-start text-sm font-medium text-gray-500">
  //                   Time:
  //                 </div>
  //                 <div className="text-sm text-gray-900">
  //                   {viewLead?.preferedTime
  //                     ? moment(viewLead?.preferedTime * 1000).format(
  //                       "h:mm A MMMM Do, YYYY "
  //                     )
  //                     : ""}
  //                 </div>
  //               </div>
  //             </div>
  //           </div>
  //           {viewLead?.leadStatus === 'CONVERTED' ?
  //             <div className=" flex my-4 justify-between">
  //               <div>
  //                 VisitId: <span className="font-bold">{viewLead?.visitId}</span>
  //               </div>2
  //               <div>
  //                 Status : <span className="font-bold">{viewLead?.leadStatus}</span>
  //               </div>

  //             </div> : ""
  //           }
  //           <ItemsList tableItemData={viewLead?.lineItems} />
  //           {/* {console.log(viewLead, "ViewDataLead")} */}
  //         </div>
  //       </LeadsModal>
  //     </div>
  //   </>
  // );

  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [showModal, setShowModal] = useState<boolean>(false);
  const [rawLeads, setRawLeads] = useState<any[]>([]);
  const [leadsList, setLeadsList] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [viewLead, setViewLead] = useState<any>(null);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );
  const [showButtons, setShowButtons] = useState<any>({
    view: false,
    print: false,
  });

  const columns: TableProps<any>["columns"] = [
    {
      key: "key",
      title: "S. No",
      dataIndex: "key",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-12">{value}</div>;
      },
    },
    {
      key: "customerName",
      title: "Customer Name",
      dataIndex: "customerName",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-40">{value}</div>;
      },
    },
    {
      key: "patientUHID",
      title: "Patient UHID",
      dataIndex: "patientUHID",
      render(value, record, index) {
        return <div className="w-36">{value}</div>;
      },
    },
    {
      key: "mobileNumber",
      title: "Mobile Number",
      dataIndex: "mobileNumber",
      render(value, record, index) {
        return <div className="w-32">{value}</div>;
      },
    },
    {
      key: "emailId",
      title: "Email ID",
      dataIndex: "emailId",
      render(value, record, index) {
        return <div className="w-36">{value}</div>;
      },
    },
    {
      key: "leadDoctor",
      title: "Lead Doctor",
      dataIndex: "leadDoctor",
      render(value, record, index) {
        return <div className="w-40">{value}</div>;
      },
    },
    {
      key: "leadDate",
      title: "Lead Date and Time",
      dataIndex: "leadDate",
      render(value, record, index) {
        return (
          <div className="w-44">{formatUnixToDDMMYYYYWithTime(value)}</div>
        );
      },
    },
    {
      key: "leadSource",
      title: "Lead Source",
      dataIndex: "leadSource",
      render(value, record, index) {
        return <div className="w-44">{value}</div>;
      },
    },
    {
      key: "status",
      title: "Status",
      dataIndex: "status",
      fixed: "right",
      render(value, record, index) {
        if (value === "CREATED") {
          return (
            <Badge
              text={"Created"}
              color="green"
              className="bg-green-50 border-green-500 rounded-md px-2 border-2"
            />
          );
        }
        return (
          <Badge
            text={"Converted"}
            color="blue"
            className="bg-blue-50 border-blue-500 rounded-md px-2 border-2"
          />
        );
      },
    },
    {
      key: "leadId",
      title: "Actions",
      dataIndex: "leadId",
      fixed: "right",
      render(value, record, index) {
        function showLeadInfo() {
          setShowModal(true);
          const leadInfo = rawLeads.find((item: any) => item.leadId === value);
          setViewLead(leadInfo);
        }

        return (
          <Button
            onClick={() => showLeadInfo()}
            className="bg-purple-50 border-purple-500 rounded-md text-purple-500 font-semibold"
          >
            View
          </Button>
        );
      },
    },
  ];

  // side-effects
  useEffect(() => {
    getLeadsScopes();
    debouncedFetchProducts({
      from: moment(filters.dateRange[0]).startOf("day").unix(),
      to: moment(filters.dateRange[1]).endOf("day").unix(),
      limit: paginationState.pageSize,
      page: paginationState.currentPage,
    });
  }, []);

  function convertResponseToTableObj(data: any[]): any {
    let tableData: any[] = data?.map((item: any, index: number) => {
      let obj = {
        key: index + 1,
        leadId: item?.leadId,
        visitId: item?.visitId,
        customerName: item.customerInfo?.fullName || "--",
        patientUHID: item.customerInfo.appUserDisplayId || "--",
        mobileNumber: item.customerInfo?.phone || "--",
        emailId: item?.customerInfo?.email || "--",
        leadDoctor: item?.additionalInfo?.careProviderInfo?.fullName || "--",
        leadSource: item?.leadSource || "--",
        leadDate: item?.preferedTime || null,
        status: item?.leadStatus,
      };
      return obj;
    });
    return tableData;
  }

  async function fetchProducts(payload: any): Promise<void> {
    const result: any = await leadsService.leadsList(payload);
    let response = convertResponseToTableObj(result?.data?.leads?.list);
    setRawLeads(result?.data?.leads?.list || []);
    paginationDispatch({
      type: "totalItems",
      value: result?.data?.leads?.count,
    });
    setLoading(false);
    setLeadsList(response);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  async function getLeadsScopes() {
    // const result: any = await
  }

  function searchFilter(): void {
    const { dateRange, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        page: paginationState.currentPage,
        from: dateRange ? moment(dateRange[0]).startOf("day").unix() : null,
        to: dateRange ? moment(dateRange[1]).endOf("day").unix() : null,
        billType: selectType,
      };
    } else {
      payload = {
        from: moment(filters.dateRange[0]).startOf("day").unix(),
        to: moment(filters.dateRange[1]).endOf("day").unix(),
        limit: paginationState.pageSize,
        page: paginationState.currentPage,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
  }

  function clearFilters(): void {
    filterDispatch({});
    paginationDispatch({});
    setLoading(true);
    debouncedFetchProducts({
      from: moment(filters.dateRange[0]).startOf("day").unix(),
      to: moment(filters.dateRange[1]).endOf("day").unix(),
      limit: paginationState.pageSize,
      page: paginationState.currentPage,
    });
  }

  function leadHeader() {
    return (
      <div className="flex md:flex-row sm:flex-col gap-2 flex-col md:justify-between md:items-center w-full">
        <div className="flex md:flex-row sm:flex-col flex-col items-center gap-2">
          <RangePicker
            className="rounded-md border-gray-200"
            // disabledDate={disableFutureDates}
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
            {selectOptions.map((item: any) => (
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
    );
  }

  function handleChange(page: any, pageSize: any): void {
    const { dateRange, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        page: page,
        from: dateRange ? moment(dateRange[0]).startOf("day").unix() : null,
        to: dateRange ? moment(dateRange[1]).endOf("day").unix() : null,
        billType: selectType,
      };
    } else {
      payload = {
        from: moment(filters.dateRange[0]).startOf("day").unix(),
        to: moment(filters.dateRange[1]).endOf("day").unix(),
        page: page,
        limit: pageSize,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  }

  const showTotal: PaginationProps["showTotal"] = (total: number) =>
    `Total ${total} items`;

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
      <div className="h-full">
        <div className="flex-1 overflow-auto">
          <DataTable
            title={leadHeader}
            footer={null}
            dataSource={leadsList}
            loading={loading}
            rowKey={"leadId"}
            scrollY={window.innerHeight - 360}
            styles={{ height: "calc(100vh - 238px)" }}
            emptyText="No Leads Found"
            columns={columns}
          />
          {footer()}
        </div>
      </div>
      <LeadsModal
        title="Leads"
        onClose={() => setShowModal(false)}
        show={showModal}
        data={viewLead}
      >
        <div>
          <div className="flex text-start text-lg font-semibold text-gray-800 bg-surface -mt-11 -ml-6 -mr-6 h-12 pl-6 pt-2 -mb-2">
            Leads
          </div>
          <PatientInfo patientDetails={viewLead} />
          <div>
            <div>
              <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4 -mt-4">
                <div className="text-start text-sm font-medium text-gray-500">
                  Facility Name:
                </div>
                <div className="text-sm text-gray-900">
                  {viewLead?.facilityInfo?.facilityName}
                </div>
                <div className="text-start text-sm font-medium text-gray-500">
                  Time:
                </div>
                <div className="text-sm text-gray-900">
                  {viewLead?.preferedTime
                    ? moment(viewLead?.preferedTime * 1000).format(
                        "h:mm A MMMM Do, YYYY "
                      )
                    : ""}
                </div>
              </div>
            </div>
          </div>
          {viewLead?.leadStatus === "CONVERTED" ? (
            <div className=" flex my-4 justify-between">
              <div>
                VisitId: <span className="font-bold">{viewLead?.visitId}</span>
              </div>
              2
              <div>
                Status :{" "}
                <span className="font-bold">{viewLead?.leadStatus}</span>
              </div>
            </div>
          ) : (
            ""
          )}
          <ItemsList tableItemData={viewLead?.lineItems} />
          {/* {console.log(viewLead, "ViewDataLead")} */}
        </div>
      </LeadsModal>
    </>
  );
}

export default LeadsDashboard;
