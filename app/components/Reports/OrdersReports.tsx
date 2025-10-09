// import React, { useEffect, useState } from "react";
// import router, { useRouter } from "next/router";
// import axios from "axios";
// import Loader from "../Billing/Loader";
// import reportCongif from "../../services/reportConfig.service";
// import AlertMesseages from "../Billing/AlertMesseages";
// import { useAppSelector } from "../../redux/hooks";
// import { PREFERENCE_TYPES } from "../../constants";
// import Model from "../Billing/model";
// import { DatePicker, Button, Select } from "antd";
// import "antd/dist/antd.css";
// import GenerateReportPopup from "./GenerateReportPopup";
// import hasuraService from "../../services/hasura.service";
// import DailogBox from "../Billing/DailogBox";
// import scmService from "../../services/scm.service";
// import "moment-timezone";
// import loggedInUser from "../../redux/slices/loggedInUser";
// import ordersService from "../../services/orders.service";
// import * as XLSX from "xlsx";
// import GenerateSummaryReportPopup from "./GenerateSummaryReportPopup";
// import MISReportsService from "../../services/mis-reports.service";
// import configService from "../../config";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";
// import { registerTitilliumFont } from "../../public/fonts/TitilliumWeb";
// import { registerTitilliumSemiBoldFont } from "../../public/fonts/TitilliumWeb-Bold";

// import * as moment from "moment";
// import { report } from "process";
// import { formatDateIST } from "../../utilities/commons";
// import { set } from "lodash";
// const { RangePicker } = DatePicker;

// function classNames(...classes: (string | boolean)[]) {
//   return classes.filter(Boolean).join(" ");
// }
// registerTitilliumFont();
// registerTitilliumSemiBoldFont();

// function OrdersReports() {
//   const DEFAULT_DATE_RANGE: any = [
//     moment.tz("Asia/Kolkata").startOf("day"),
//     moment.tz("Asia/Kolkata").endOf("day"),
//   ];
//   const [currentPage, setCurrentPage] = useState(1);
//   const [postPerPage, setPostPerPage] = useState(10);
//   const [reportsData, setReportsData] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [selectedFields, setSelectedFields] = useState<any>([]);
//   const [availableFields, setAvailableFields] = useState<any>([]);
//   const [favouriteListArr, setFavouriteListArr] = useState<any>([]);
//   const [selectedFavList, setSelectedFavList] = useState();
//   const [reportSelected, setReportSelected] = useState(false);
//   const [reports, setReports] = useState([]);
//   const [FavrouitName, setFavouriteName] = useState();
//   const [alertMessageStatus, setAlertMessageStatus] = useState(false);
//   const [openDialogBox, setOpenDialogBox] = useState(false);
//   const [openDialogBoxForSummary, setOpenDialogBoxForSummary] = useState(false);
//   const [alertMessage, setAlertMessage] = useState("");
//   const [categories, setCategories] = useState([]);
//   const [reportInfo, setReportInfo] = useState([]);
//   const [orderDataByFilter, setOrderDataByFilter] = useState([]);
//   const [dateParams, setDateParams] = useState([]);
//   const [dateParamField, setDateParamField] = useState("");
//   const [selectedCategory, setSelectedCategory] = useState();
//   const [reportName, setReportName] = useState();
//   const [selectAllClicked, setSelectAllClicked] = useState(false);
//   const [open, setOpen] = useState(false);
//   const [assignedFacilityNameToUser, setAssignedFacilityNameToUser] =
//     useState<any>([]);
//   const [asignedFacilityIDsToUser, setAssignedFacilityIDsToUser] =
//     useState<any>([]);
//   const [titleDataValue, setTitleDatavalue] = useState("");

//   const [facilityIDsForSummaryData, setFacilityIDsForSummaryData] =
//     useState<any>([]);
//   const DailySUmmaryReport = "Daily Summary";
//   const ResourcesReport = "Resources Report";
//   const customReports = [
//     { key: 1, label: "Doctor Wise Report" },
//     { key: 2, label: "Service Wise Report" },
//   ];
//   const [selectedFacilityName, setSelectedFacilityName] = useState<any>();
//   const [selectedFacilityId, setSelectedFacilityId] = useState<any>();
//   const [summaryFacilityName, setSummaryFacilityName] = useState<any>();
//   const [dateFilters, setDateFilters] = useState<any>({
//     from: moment
//       .tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata")
//       .startOf("day")
//       .unix(), //DEFAULT_DATE_RANGE[0].unix(),
//     to: moment
//       .tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata")
//       .endOf("day")
//       .unix(), //DEFAULT_DATE_RANGE[1].unix(),
//   });

//   const [query, setQuery] = useState("");
//   const misReportsService = new MISReportsService();

//   const loggedInUser: any = useAppSelector(
//     (state: any) => state.loggedInUserInfo
//   );
//   const schemaName = configService.getReportsSchema();

//   const [selectedDateRanges, setSelectedDateRanges] =
//     useState<any>(DEFAULT_DATE_RANGE);
//   const [openCalendar, setOpenCalendar] = useState<boolean>(false);

//   useEffect(() => {
//     getReports();
//   }, [dateParams, summaryFacilityName, dateParamField]);

//   const { authToken }: any = useRouter().query;

//   const convertToObjects = (fields) => {
//     return fields.map((field) => {
//       return { name: field };
//     });
//   };

//   const parseDateFilter = (filterString) => {
//     // Remove escaped quotes and split by commas to return an array
//     return filterString
//       .replace(/"/g, "") // Remove all quotes (escaped quotes)
//       .split(", ") // Split by comma and space
//       .map((date) => date.trim()); // Trim whitespace around each item
//   };

//   // const getDateFilters = (reportName, filterKey = "datefilter1") => {
//   //   // Find the report by name
//   //   const report = reportsfilterData.find((item) => item.reportname === reportName);

//   //   if (!report) {
//   //     console.warn(`Report name "${reportName}" not found.`);
//   //     return [];
//   //   }

//   //   // Access the specified filter (this will be a string)
//   //   const filterValue = report[filterKey];

//   //   if (!filterValue) {
//   //     console.warn(`Filter "${filterKey}" not found.`);
//   //     return [];
//   //   }

//   //   // Parse the filter string into an array
//   //   return parseDateFilter(filterValue);
//   // };

//   // const getTableColumns = (view_name) => {
//   //   console.log(`reportName`, view_name, reportsData)
//   //   // Find the report by name
//   //   const report = reportsfilterData.find((item) => item.view_name == view_name);

//   //   if (!report) {
//   //     console.warn(`Report name "${view_name}" not found.`);
//   //     return [];
//   //   }

//   //   // Parse the datefilter field into an array
//   //   return report?.coloumns
//   // };
//   interface QueryData {
//     reporttype: string;
//     reportname: string;
//     view_name: string;
//   }

//   const fetchReportsData = async (queryData: QueryData) => {
//     try {
//       setReportInfo(queryData);
//       setFavouriteName("");
//       setLoading(true);

//       const processDateFilters = (filters: string[]) =>
//         filters.map((date) => date.replace(/1$/, "").replace(/"/g, ""));

//       let dateArray: string[] = [];
//       let availableFields: { name: string }[] = [];

//       if (queryData?.reporttype === "Financial") {
//         //&& queryData?.reportname !== "Daily Summary"
//         let datefilters = await misReportsService.getDateFilters(
//           queryData.reportname
//         );
//         datefilters = parseDateFilter(datefilters[0]);
//         dateArray = processDateFilters(datefilters);

//         setDateParams(dateArray);

//         if (queryData?.reportname !== "Daily Summary") {
//           const response = await misReportsService.getTableColumns(
//             queryData.view_name
//           );
//           const toRemove = [];

//           availableFields = response
//             .filter(
//               (field) =>
//                 !Array.from(toRemove).some((date) =>
//                   field.column_name
//                     .replace(/ /g, "_")
//                     .toLowerCase()
//                     .includes(date)
//                 )
//             )
//             .map((item) => ({ name: item.column_name }));
//         }
//       } else if (queryData?.reporttype === "scm") {
//         const dateQuery = {
//           query: `query MyQuery {
//               ahll_reports_ahll_reports {
//                 datefilter
//                 reportname
//               }
//             }`,
//         };
//         let datefilters = await hasuraService.reports(dateQuery);

//         // const datefilters = await axios.post('http://localhost:8080/v1/graphql', dateQuery, { headers });
//         // console.log("datefiltersdatefiltersdatefilters", queryData?.view_name)
//         const dateFields =
//           datefilters?.data?.data?.ahll_reports_ahll_reports?.find(
//             (res) => res?.reportname === queryData?.view_name
//           );
//         // console.log(`dateFields`, dateFields)
//         dateArray = dateFields?.datefilter?.trim().split(",");
//         dateArray = dateArray?.map((date) =>
//           date.replace(/1$/, "").replace(/"/g, "")
//         );
//         setDateParams(dateArray?.length ? dateArray : []);

//         const response = await scmService.scmReports({
//           view_name: queryData.view_name,
//         });
//         availableFields = response?.data?.map((field: string) => ({
//           name: field,
//         }));
//       }

//       setAvailableFields(availableFields);
//       if (queryData.reportname === ResourcesReport) {
//         let fieldsVal: any = availableFields.map((item: any) => item.name);
//         setSelectedFields(fieldsVal);
//       }
//     } catch (error) {
//       console.error("Error fetching report data:", error);
//     } finally {
//       setLoading(false);
//     }
//   };
//   // console.log(loading, "loading-123");
//   const [selectedFacilityNameEnabled, setSelectedFacilityNameEnabled] =
//     useState(false);
//   console.log(`dateParams`, dateParams);

//   const [facilitySelected, setFacilitySelected] = useState<any[]>([]);
//   const [subStoreSelected, setSubStoreSelected] = useState<any[]>([]);
//   const [subStores, setSubStores] = useState<any>([]);

//   const handleReportChange = async (event: any) => {
//     // console.log("event.target.value", event.target.value)
//     setSelectedFacilityNameEnabled(false);
//     setDateParams([]);
//     setDateParamField("");
//     // setDateFilters({})
//     setAvailableFields(() => []);
//     setSelectedFields(() => []);
//     setReportName(() => event.target.value);
//     setReportSelected(true);
//     const selectedOption = reports?.find(
//       (report: any) => report?.reportname === event?.target.value
//     );
//     setSelectAllClicked(false);
//     fetchReportsData(selectedOption);
//     facilityNameForUser(selectedOption);
//     getFavListOnSelection(event.target.value);
//     setFacilitySelected([]);
//     setSubStoreSelected([]);
//     setSelectedFavList();
//   };

//   const handleCategoryChange = async (event: any) => {
//     // clearFilter()
//     setAssignedFacilityNameToUser(() => null);
//     setSelectedFacilityName(() => "");
//     setFavouriteListArr(() => []);
//     setAvailableFields(() => []);
//     setSelectedFields(() => []);
//     // setDateFilters({})
//     setDateParams([]);
//     setDateParamField("");
//     setSelectedCategory(event?.target?.value);
//     setReports(
//       getScopes.filter((res) => res?.category === event?.target?.value)
//     );
//     document.getElementById("reportName").value = "";
//     setFacilitySelected([]);
//     setSubStoreSelected([]);
//   };
//   const handleHandleParams = async (event: any) => {
//     setSelectedDateRanges(DEFAULT_DATE_RANGE);

//     if (!event?.target?.value) {
//       setDateParamField("");
//     } else {
//       setDateParamField(event?.target?.value);
//     }
//   };
//   // console.log("datefiltereeeeeeee", dateFilters)

//   const handleFaciltySelection = (event: any) => {
//     const selectedValue = event.target.value;
//     if (selectedValue === "all") {
//       setSummaryFacilityName(() => assignedFacilityNameToUser);
//       setSelectedFacilityName(() => assignedFacilityNameToUser);
//       // console.log("allFacilityNamesallFacilityNamesallFacilityNames", assignedFacilityNameToUser)
//     } else {
//       setSelectedFacilityName(() => selectedValue);

//       const selectedFacility = loggedInUser?.facilities?.find(
//         (facility) => facility.facilityName === selectedValue
//       );
//       if (selectedFacility) {
//         setSelectedFacilityId(() => selectedFacility?.facilityId);
//         setSummaryFacilityName(() => selectedFacility?.facilityName);
//       }
//     }
//   };

//   const handleRemoveField = (fieldToRemove: any) => {
//     setSelectedFields(
//       selectedFields?.filter((field) => field !== fieldToRemove)
//     );
//     setAvailableFields([...availableFields, { name: fieldToRemove }]);
//   };

//   const retryRequest = async (fn, retries = 3, delay = 1000) => {
//     for (let i = 0; i < retries; i++) {
//       try {
//         return await fn();
//       } catch (err) {
//         if (i === retries - 1) throw err; // If last retry fails, throw the error
//         await new Promise((resolve) => setTimeout(resolve, delay)); // Exponential backoff
//       }
//     }
//   };

//   async function downloadFile(response: any) {
//     let fileName: any = response.url.split("medeblobcontainer/")[1];
//     const link = document.createElement("a");
//     link.href = response.url;
//     link.download = fileName; // The name of the downloaded file
//     link.click(); // T
//   }

//   const generateReport = async () => {
//     setLoading(() => true);
//     try {
//       setReportsData(() => []);
//       if (!dateFilters?.from || !dateFilters?.to) {
//         setAlertMessage("Please select both 'From' and 'To' dates.");
//         setAlertMessageStatus(true); // Assuming this shows the alert
//         setLoading(() => false);
//         return; // Stop execution if dates are missing
//       }
//       const fieldName = `${schemaName}_${reportInfo?.view_name}`;
//       let condition = "";
//       let filters: any = {};
//       if (selectedFacilityName) {
//         if (Array.isArray(selectedFacilityName)) {
//           // If selectedFacilityName is an array (multiple values selected)
//           if (reportInfo?.reporttype === "Financial") {
//             // condition += `Center_Name: { _in: ${JSON.stringify(
//             //   selectedFacilityName
//             // )} }`;
//             filters = {
//               filters: {
//                 [`${
//                   reportInfo?.view_name === "patientDetailsReport"
//                     ? "Current Patient Category"
//                     : "Center Name"
//                 }`]: [
//                   {
//                     operator: "_in",
//                     value: JSON.stringify(selectedFacilityName),
//                   },
//                 ],
//               },
//             };
//           }
//           if (reportInfo?.reporttype === "scm") {
//             condition += `"Store": { "=": "${selectedFacilityName
//               .map((name) => `${name}`)
//               .join(",")}" }`;

//             // selectedFacilityName.forEach((res) => {
//             //     condition += `"=": ${JSON.stringify(res)} ,`;
//             // });
//             // condition += '}';
//           }
//         } else {
//           // If selectedFacilityName is a single value
//           if (reportInfo?.reporttype === "Financial") {
//             // condition += `Center_Name: { _eq: "${selectedFacilityName}" }`;
//             filters = {
//               filters: {
//                 "Center Name": [
//                   { operator: "_eq", value: selectedFacilityName },
//                 ],
//               },
//             };
//           }
//           if (reportInfo?.reporttype === "scm") {
//             condition += `"Store": { "=": "${selectedFacilityName
//               .map((name) => `${name}`)
//               .join(",")}" }`;
//           }
//         }
//       }

//       if (dateParamField) {
//         console.log(`dateParamField`, dateParamField);
//         const dateCondition =
//           reportInfo?.reporttype === "Financial"
//             ? (() => {
//                 const fromDate = epochToStartDate(dateFilters?.from);
//                 const toDate = epochToDate(dateFilters?.to);
//                 const fieldName = dateParamField.trim().replace(/\s+/g, " ");
//                 filters = {
//                   ...filters,
//                   rangeFilters: [
//                     {
//                       field: `${fieldName}1`,
//                       start: fromDate,
//                       end: toDate,
//                     },
//                   ],
//                 };
//                 return ``;
//               })()
//             : (() => {
//                 const fromDate = epochFromScmDate(dateFilters?.from);
//                 const toDate = epochToScmDate(dateFilters?.to);
//                 return `"${dateParamField.trim()}": { ">=" : "${fromDate}", "<=": "${toDate}" }`;
//               })();

//         if (condition) {
//           condition += ", ";
//         }
//         condition += dateCondition;
//       }
//       // console.log(reportInfo, "dateParamFielddateParamField");
//       let response;
//       let newData;
//       if (reportInfo?.reporttype === "Financial") {
//         const whereClause = condition ? `(where: { ${condition} })` : "";
//         const query = `query MyQuery {
//                     ${fieldName}${whereClause} {
//                         ${selectedFields.join("\n    ")}
//                     }
//                 }`;

//         const data = { query };
//         let payload = {
//           table: `${schemaName}.${reportInfo?.view_name}`,
//           fields: selectedFields,
//           ...filters,
//         };

//         try {
//           response = await retryRequest(() =>
//             misReportsService.generateReport(payload)
//           );
//           if (response) {
//             // Check if response is a string (for text-based responses like errors)
//             if (typeof response === "string") {
//               console.log("Response size (characters):", response.length);
//               console.log("Response preview:", response.substring(0, 100)); // First 100 characters
//               setAlertMessage("Failed to generate report. Please try again.");
//               setAlertMessageStatus(true);
//               return;
//             }
//             if (response.url.length > 0) {
//               await downloadFile(response);
//             } else {
//               setAlertMessage("No Data found to generate report.");
//               setAlertMessageStatus(true);
//             }
//           }
//         } catch (error) {
//           console.error("Error during report generation:", error);
//           setAlertMessage("Failed to generate report. Please try again.");
//           setAlertMessageStatus(true);
//         }
//       }
//       if (reportInfo?.reporttype === "scm") {
//         let whereClause = condition ? condition : "";
//         whereClause = `{${whereClause}}`;

//         // console.log(`whereClause====1`, whereClause)
//         let body = {
//           view_name: reportInfo?.view_name,
//           columns: JSON.stringify(selectedFields),
//           where: {},
//         };
//         try {
//           body.where = JSON.parse(whereClause);
//         } catch (error) {
//           body.where = whereClause;
//         }

//         response = await scmService.scmReportsData(body);
//         newData = response?.data?.data;
//         if (newData?.length > 0) {
//           setOpenDialogBox(true);
//           setReportsData((prevData) => [...prevData, ...newData]);
//         } else {
//           setAlertMessage("No Data to Generate Report");
//           setAlertMessageStatus(true);
//         }
//       }
//     } catch (error) {
//       console.error("Error generating report:", error);
//       // Handle error, show error message, etc.
//     } finally {
//       setLoading(() => false); // Always set loading to false in finally
//     }
//     // setTimeout(() => {
//     //   setLoading(() => false);
//     // }, 50000);
//   };

//   const handleDragStart = (e, field) => {
//     e.dataTransfer.setData("text/plain", field);
//   };

//   const handleDragOver = (e) => {
//     e.preventDefault();
//   };

//   const onDateChange = (dates: any, dateStrings: any) => {
//     setSelectedDateRanges(dates);
//     if (!dates) {
//       setOpenCalendar(false);
//       setDateFilters({});
//     }
//   };
//   const onDaterangeCancel = () => {
//     setOpenCalendar(false);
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
//         from: moment
//           .unix(dates[0] / 1000)
//           .tz("Asia/Kolkata")
//           .startOf("day")
//           .unix(),
//         to: moment
//           .unix(dates[1] / 1000)
//           .tz("Asia/Kolkata")
//           .endOf("day")
//           .unix(),
//       };
//       setDateFilters(dateFilters);
//     } else {
//       setDateFilters({});
//     }
//     setOpenCalendar(false);
//   };
//   const handleSelectAll = () => {
//     setSelectAllClicked(!selectAllClicked);

//     if (!selectAllClicked) {
//       const newSelectedFields =
//         availableFields?.map((field) => field?.name) || [];
//       setSelectedFields([...selectedFields, ...newSelectedFields]);
//       setAvailableFields([]);
//     } else {
//       const newSelectedFields =
//         availableFields?.map((field) => field?.name) || [];
//       setSelectedFields([...selectedFields, ...newSelectedFields]);
//       setAvailableFields([]);
//     }
//   };

//   const handleDropAvailable = (e) => {
//     const field = e.dataTransfer.getData("text/plain");
//     setSelectedFields([...selectedFields, field]);
//     if (availableFields?.length === 1 && availableFields?.[0] === field) {
//       setAvailableFields([...availableFields, ""]);
//     } else {
//       setAvailableFields(availableFields?.filter((f) => f !== field));
//     }
//   };
//   function epochToScmDate(epochTimestamp) {
//     return moment.unix(epochTimestamp).format("DD-MM-YYYY");
//   }
//   function epochFromScmDate(epochTimestamp) {
//     return moment
//       .unix(epochTimestamp)
//       .utc()
//       .add(7, "hours")
//       .format("DD-MM-YYYY");
//   }
//   function epochToDate(epochTimestamp) {
//     const date = moment.unix(epochTimestamp);
//     date.set({ hour: 12, minute: 59, second: 0, millisecond: 0 });
//     return date.format("YYYY-MM-DD h:mm A");
//   }
//   function epochToStartDate(epochTimestamp) {
//     const date = new Date(epochTimestamp * 1000);
//     const day = String(date.getDate()).padStart(2, "0");
//     const month = String(date.getMonth() + 1).padStart(2, "0");
//     const year = date.getFullYear();

//     const minutes = "00";
//     const ampm = "AM";
//     const strHours = "00";

//     return `${year}-${month}-${day} ${strHours}:${minutes} ${ampm}`;
//   }

//   let indexOfLastPost = currentPage * postPerPage;
//   let indexOfFirstPost = indexOfLastPost - postPerPage;
//   let currentPostInPage = orderDataByFilter?.slice(
//     indexOfFirstPost,
//     indexOfLastPost
//   );

//   const handleDropSelected = (e) => {
//     e.preventDefault();
//     const field = e.dataTransfer.getData("text/plain");
//     setSelectedFields([...selectedFields, field]);
//     if (!selectedFields.includes(field)) {
//       setSelectedFields([...selectedFields, field]);
//       setAvailableFields(availableFields?.filter((item) => item !== field));
//     }
//   };

//   const handleFieldClick = (field) => {
//     setSelectedFields([...selectedFields, field]);
//     if (!selectedFields.includes(field)) {
//       setSelectedFields([...selectedFields, field]);
//       setAvailableFields(
//         availableFields?.filter((item) => item?.name !== field)
//       );
//     } else {
//       setSelectedFields(selectedFields?.filter((f) => f !== field));
//     }
//   };

//   const getFavListOnSelection = async (objReportName) => {
//     const FavList = await reportCongif?.getFavoriteList(
//       objReportName,
//       authToken
//     );
//     setFavouriteListArr(() => FavList?.data?.reportTemplate);
//   };

//   const onSelectFavList = (e: any) => {
//     const selectedValue = e.target.value;
//     setSelectedFavList(selectedValue);

//     // Find the selected list from the available favorite lists
//     const selectedList = favouriteListArr?.find(
//       (list: { favReportName: string; favReportColumns: string[] }) =>
//         list?.favReportName === selectedValue
//     );

//     const selectedColumns = selectedList?.favReportColumns || [];

//     // Update `selectedFields` with only the selected columns
//     setSelectedFields(selectedColumns);

//     // Move unselected columns back to `availableFields`
//     const updatedAvailableFields = [
//       ...(availableFields || []),
//       ...selectedFields.filter(
//         (field: { name: string }) => !selectedColumns.includes(field?.name)
//       ),
//     ];

//     // Filter out fields already in `selectedColumns` to avoid duplication
//     const filteredFields = updatedAvailableFields.filter(
//       (field: { name: string }) => !selectedColumns.includes(field?.name)
//     );

//     setAvailableFields(filteredFields);
//   };
//   let getScopes = useAppSelector((state: any) => state?.preferences)?.find(
//     (AllScopes: any) =>
//       AllScopes?.preferenceType === PREFERENCE_TYPES?.REPORTS_TEMPLATE_CONFIG
//   )?.preferenceInfo?.reportTemplates;

//   const getReports = async () => {
//     const uniqueCategories = [
//       ...new Set(getScopes?.map((item) => item?.category)),
//     ];
//     setCategories(uniqueCategories);
//   };

//   const facilityNameForUser = async (selectedOption) => {
//     if (selectedOption?.reporttype === "Financial") {
//       let availableFacilities = loggedInUser?.facilities?.filter(
//         (facility) => facility.facilityName !== ""
//       );

//       const facilityNames = availableFacilities
//         ?.map((facility) => facility?.facilityName?.trim())
//         .filter(Boolean) // Remove any null or undefined values
//         .sort((a, b) => a.localeCompare(b)); // S

//       // for select all option adding in dropdown purpose
//       const isSelectAllExist = facilityNames.includes("Select All");
//       if (!isSelectAllExist) {
//         facilityNames.unshift("Select All");
//       }
//       setAssignedFacilityNameToUser(facilityNames);

//       let availableFacilitiesIds = loggedInUser?.facilities?.filter(
//         (facility) => facility.facilityId !== ""
//       );
//       const facilityIDS = availableFacilitiesIds?.map((facility) =>
//         facility?.facilityId?.trim()
//       );
//       setAssignedFacilityIDsToUser(facilityIDS);

//       if (facilityNames.length === 1) {
//         setSelectedFacilityName(facilityNames?.[facilityNames?.length - 1]);
//       }
//     }
//     if (selectedOption?.reporttype === "scm") {
//       let emp_email = loggedInUser?.email;
//       const data = await scmService.scmEmpCareCenterData({ emp_email });
//       const isSelectAllExist = data.data.includes("Select All");
//       if (!isSelectAllExist) {
//         data.data.unshift("Select All");
//       }
//       setAssignedFacilityNameToUser(data?.data);
//       if (data?.data?.length === 1) {
//         setSelectedFacilityName(data?.[data?.length - 1]);
//       }
//     }
//   };

//   function modifyName(str) {
//     if (str.length === 0) {
//       return str;
//     }
//     let modifiedStr = str.replace(/_/g, " ");
//     if (modifiedStr.endsWith("1")) {
//       modifiedStr = modifiedStr.slice(0, -1);
//     }
//     return modifiedStr;
//   }

//   const generateReportSummary = async () => {
//     if (reportName === DailySUmmaryReport) {
//       setLoading(() => true);
//       let body = {
//         from: dateFilters?.from,
//         to: dateFilters?.to,
//       };
//       if (selectedFacilityId) {
//         body["facilityId"] = selectedFacilityId?.join(",");
//       }
//       if (dateParamField) {
//         body["dateField"] = dateParamField.trim();
//       }

//       // Fetch data from API
//       let finalData = await ordersService.getDailySummaryReport(body);
//       setFacilityIDsForSummaryData(() => finalData?.data?.data || []);
//       setOpenDialogBoxForSummary(true);
//       setLoading(() => false);
//     } else if (reportName === ResourcesReport) {
//       let fieldsList = availableFields.map((item: any) => item.name);
//       setSelectedFields(fieldsList);
//       await generateReport();
//     }
//   };

//   const favouriteName = (e) => {
//     if (e?.target?.value) {
//       setFavouriteName(e?.target?.value);
//     }
//   };

//   const createFavrouitList = async () => {
//     if (!selectedFavList && !FavrouitName) {
//       setAlertMessage("Please add required details before proceeding");
//       setAlertMessageStatus(true);
//       return;
//     }

//     const FavouriteListSchema = {
//       reportCategory: selectedCategory,
//       reportName: reportName,
//       favReportName: FavrouitName ? FavrouitName : selectedFavList,
//       favReportColumns: selectedFields,
//     };
//     let list = await reportCongif.addFavoriteList(FavouriteListSchema);
//     setTitleDatavalue("Favorite List Created");
//     setOpen(true);
//     setFavouriteName("");
//   };

//   function generateDocReport(
//     doctorData: any,
//     filters: any,
//     facilityNames: any[],
//     reportName: string
//   ) {
//     const doc = new jsPDF({
//       orientation: "portrait",
//       unit: "mm",
//       format: "a4",
//       floatPrecision: 16,
//     });

//     const pageWidth = doc.internal.pageSize.getWidth();
//     const paddingX = 8;
//     const usableWidth = pageWidth - 2 * paddingX;
//     doc.setFontSize(12);
//     doc.setFont("TitilliumWeb-SemiBold", "bold");
//     doc.text(reportName, usableWidth / 2 - 10, 8);
//     doc.line(10, 10, pageWidth - 10, 10);
//     doc.setFontSize(8);
//     doc.setFont("TitilliumWeb-Regular", "normal");
//     let y = 13;
//     const maxWidth = 190;
//     const labelFacility = "Facilities: ";
//     const valueFacility = facilityNames.join(", ").replace("Select All", "");

//     const labelDate = "Dates: ";
//     const valueDate = `${formatDateIST(filters.fromDate)} to ${formatDateIST(
//       filters.toDate
//     )}`;

//     // 1. Split the full facility text into lines
//     const facilityLines = doc.splitTextToSize(
//       valueFacility,
//       maxWidth - doc.getTextWidth(labelFacility)
//     );

//     // 2. Render each line with bold + normal styles
//     doc.setFontSize(8);
//     facilityLines.forEach((line, idx) => {
//       const isFirst = idx === 0;
//       const lineY = y + idx * 3;

//       if (isFirst) {
//         doc.setFont("TitilliumWeb-SemiBold", "bold");
//         doc.text(labelFacility, paddingX + 2, lineY);

//         doc.setFont("TitilliumWeb-Regular", "normal");
//         doc.text(line, paddingX + 2 + doc.getTextWidth(labelFacility), lineY);
//       } else {
//         doc.setFont("TitilliumWeb-Regular", "normal");
//         doc.text(line, paddingX + 2, lineY);
//       }
//     });

//     y += facilityLines.length * 3;

//     // 3. Render Dates (always on one line, so easier)
//     doc.setFont("TitilliumWeb-SemiBold", "bold");
//     doc.text(labelDate, paddingX + 2, y + 1);

//     doc.setFont("TitilliumWeb-Regular", "normal");
//     doc.text(valueDate, paddingX + 2 + doc.getTextWidth(labelDate), y + 1);

//     doc.line(10, y + 3, pageWidth - 10, y + 3);

//     let currentY = y + 6;

//     const allRows = [];
//     const doctorRowStarts: number[] = [];
//     if (reportName === "Doctor Wise Report") {
//       let finalUniqueVisits = 0;
//       let finalGrossTotal = 0;
//       let finalDiscountTotal = 0;
//       let finalNetTotal = 0;
//       let finalCountTotal = 0;
//       doctorData.forEach((doctor) => {
//         const chargeHeads = doctor.chargeHeads || [];

//         let uniqueVisits = 0;
//         let grossTotal = 0;
//         let discountTotal = 0;
//         let netTotal = 0;
//         let countTotal = 0;

//         const startIndex = allRows.length;

//         chargeHeads.forEach((ch, index) => {
//           allRows.push([
//             index === 0 ? doctor.doctorName : "", // only once
//             ch.chargeHead ? ch.chargeHead : "--",
//             ch.uniqueVisits ?? "-",
//             ch.grossAmount.toFixed(2),
//             ch.discountAmount.toFixed(2),
//             ch.netAmount.toFixed(2),
//             ch.count,
//           ]);
//           grossTotal += ch.grossAmount;
//           discountTotal += ch.discountAmount;
//           netTotal += ch.netAmount;
//           countTotal += ch.count;
//           uniqueVisits += ch.uniqueVisits || 0;
//         });

//         allRows.push([
//           "",
//           "Total",
//           uniqueVisits,
//           grossTotal.toFixed(2),
//           discountTotal.toFixed(2),
//           netTotal.toFixed(2),
//           countTotal,
//         ]);

//         finalUniqueVisits += uniqueVisits;
//         finalGrossTotal += grossTotal;
//         finalDiscountTotal += discountTotal;
//         finalNetTotal += netTotal;
//         finalCountTotal += countTotal;
//         doctorRowStarts.push(startIndex);
//       });

//       allRows.push([
//         "", // empty doctor name column
//         "Grand Total", // label
//         finalUniqueVisits,
//         finalGrossTotal.toFixed(2),
//         finalDiscountTotal.toFixed(2),
//         finalNetTotal.toFixed(2),
//         finalCountTotal,
//       ]);

//       autoTable(doc, {
//         startY: currentY,
//         margin: { left: 8, right: 8 },
//         tableWidth: usableWidth,
//         head: [
//           [
//             "Doctor Name",
//             "Charge Head",
//             "Unique Visits",
//             "Gross Amount",
//             "Discount Amount",
//             "Net Amount",
//             "Count",
//           ],
//         ],
//         body: allRows,
//         theme: "grid",
//         styles: {
//           fontSize: 8,
//           cellPadding: 1,
//           font: "TitilliumWeb-Regular",
//           lineColor: 0.1,
//           lineWidth: 0.1,
//           textColor: [0, 0, 0],
//         },
//         headStyles: {
//           font: "TitilliumWeb-SemiBold",
//           fontStyle: "bold",
//           fillColor: [255, 255, 255],
//           textColor: [0, 0, 0],
//           halign: "left",
//         },
//         columnStyles: {
//           0: { halign: "left", fontStyle: "bold" },
//           1: {
//             halign: "left",
//             fontStyle: "bold",
//             font: "TitilliumWeb-SemiBold",
//             textColor: [0, 0, 0],
//           },
//           2: { halign: "center" },
//           3: { halign: "right" },
//           4: { halign: "right" },
//           5: { halign: "right" },
//           6: { halign: "center" },
//         },
//         showHead: "everyPage",
//         didParseCell: function (data) {
//           const colIndex = data.column.index;
//           const rowIndex = data.row.index;

//           const isDoctorStartRow = doctorRowStarts.includes(rowIndex);
//           const isTotalRow = data.row.raw[1] === "Total";
//           const isGrandTotalRow = data.row.raw[1] === "Grand Total";
//           const isDoctorTotalRow =
//             isTotalRow && doctorRowStarts.includes(rowIndex - 1);

//           if (data.section === "body") {
//             if (colIndex === 0) {
//               if (isDoctorTotalRow || isGrandTotalRow) {
//                 // Draw line under doctor totals & grand total
//                 data.cell.styles.lineWidth = {
//                   top: 0,
//                   right: 0,
//                   bottom: 0.2,
//                   left: 0.1,
//                 };
//               } else if (!isDoctorStartRow) {
//                 // Blank doctor name for intermediate rows
//                 data.cell.styles.lineWidth = {
//                   top: 0,
//                   right: 0,
//                   bottom: 0.1,
//                   left: 0.1,
//                 };
//                 data.cell.text = "";
//               }
//             }

//             // Bold totals
//             if (isTotalRow || isGrandTotalRow) {
//               data.cell.styles.fontStyle = "bold";
//             }

//             // Extra styling for grand total
//             if (isGrandTotalRow) {
//               data.cell.styles.fillColor = [230, 230, 230]; // light gray background
//               data.cell.styles.textColor = [0, 0, 0];
//             }
//           }
//         },
//       });
//     } else {
//       let finalUniqueVisits = 0;
//       let finalGrossTotal = 0;
//       let finalDiscountTotal = 0;
//       let finalNetTotal = 0;
//       let finalCountTotal = 0;
//       doctorData.forEach((doctor) => {
//         const chargeHeads = doctor.subGroups || [];

//         let uniqueVisits = 0;
//         let grossTotal = 0;
//         let discountTotal = 0;
//         let netTotal = 0;
//         let countTotal = 0;

//         const startIndex = allRows.length;

//         chargeHeads.forEach((ch, index) => {
//           allRows.push([
//             index === 0 ? doctor.groupName.length > 0 ? doctor.groupName : "--" : "", // only once
//             ch.subGroupName.length > 0 ? ch.subGroupName : "--",
//             ch.uniqueVisits ?? "-",
//             ch.netValue.toFixed(2),
//             ch.discountAmount.toFixed(2),
//             ch.totalAfterDiscount.toFixed(2),
//             ch.itemCount,
//           ]);
//           grossTotal += ch.netValue;
//           discountTotal += ch.discountAmount;
//           netTotal += ch.totalAfterDiscount;
//           countTotal += ch.itemCount;
//           uniqueVisits += ch.uniqueVisits || 0;
//         });

//         allRows.push([
//           "",
//           "Total",
//           uniqueVisits,
//           grossTotal.toFixed(2),
//           discountTotal.toFixed(2),
//           netTotal.toFixed(2),
//           countTotal,
//         ]);
//         finalUniqueVisits += uniqueVisits;
//         finalGrossTotal += grossTotal;
//         finalDiscountTotal += discountTotal;
//         finalNetTotal += netTotal;
//         finalCountTotal += countTotal;
//         doctorRowStarts.push(startIndex);
//       });

//       allRows.push([
//         "", // empty doctor name column
//         "Grand Total", // label
//         finalUniqueVisits,
//         finalGrossTotal.toFixed(2),
//         finalDiscountTotal.toFixed(2),
//         finalNetTotal.toFixed(2),
//         finalCountTotal,
//       ]);

//       autoTable(doc, {
//         startY: currentY,
//         margin: { left: 8, right: 8 },
//         tableWidth: usableWidth,
//         head: [
//           [
//             "Service Group",
//             "Service Sub Group",
//             "Unique Visits",
//             "Gross Amount",
//             "Discount Amount",
//             "Net Amount",
//             "Count",
//           ],
//         ],
//         body: allRows,
//         theme: "grid",
//         styles: {
//           fontSize: 8,
//           cellPadding: 1,
//           font: "TitilliumWeb-Regular",
//           lineColor: 0.1,
//           textColor: [0, 0, 0],
//           lineWidth: 0.1,
//         },
//         headStyles: {
//           font: "TitilliumWeb-SemiBold",
//           fontStyle: "bold",
//           fillColor: [255, 255, 255],
//           textColor: [0, 0, 0],
//           halign: "left",
//         },
//         columnStyles: {
//           0: { halign: "left", fontStyle: "bold" },
//           1: {
//             halign: "left",
//             fontStyle: "bold",
//             font: "TitilliumWeb-SemiBold",
//             textColor: [0, 0, 0],
//           },
//           2: { halign: "center" },
//           3: { halign: "right" },
//           4: { halign: "right" },
//           5: { halign: "right" },
//           6: { halign: "center" },
//         },
//         showHead: "everyPage",
//         didParseCell: function (data) {
//           const colIndex = data.column.index;
//           const rowIndex = data.row.index;

//           const isDoctorStartRow = doctorRowStarts.includes(rowIndex);
//           const isTotalRow = data.row.raw[1] === "Total";
//           const isGrandTotalRow = data.row.raw[1] === "Grand Total";
//           const isDoctorTotalRow =
//             isTotalRow && doctorRowStarts.includes(rowIndex - 1);

//           if (data.section === "body") {
//             if (colIndex === 0) {
//               if (isDoctorTotalRow || isGrandTotalRow) {
//                 // Draw line under doctor totals & grand total
//                 data.cell.styles.lineWidth = {
//                   top: 0,
//                   right: 0,
//                   bottom: 0.2,
//                   left: 0.1,
//                 };
//               } else if (!isDoctorStartRow) {
//                 // Blank doctor name for intermediate rows
//                 data.cell.styles.lineWidth = {
//                   top: 0,
//                   right: 0,
//                   bottom: 0.1,
//                   left: 0.1,
//                 };
//                 data.cell.text = "";
//               }
//             }

//             // Bold totals
//             if (isTotalRow || isGrandTotalRow) {
//               data.cell.styles.fontStyle = "bold";
//             }

//             // Extra styling for grand total
//             if (isGrandTotalRow) {
//               data.cell.styles.fillColor = [230, 230, 230]; // light gray background
//               data.cell.styles.textColor = [0, 0, 0];
//             }
//           }
//         },
//       });
//     }

//     doc.save(`${reportName.replaceAll(" ", "_")}_${new Date()}.pdf`);
//   }

//   const clearFilter = () => {
//     setReportName("");
//     setReports([]);
//     setReportSelected(false);
//     setCategories([]);
//     setDateParams([]);
//     setSelectedFacilityName("");
//     setSelectedCategory("");
//     setDateParamField("");
//     setAvailableFields(null);
//     setSelectedFields(null);
//     setAssignedFacilityNameToUser(null);
//     setDateFilters({
//       from: moment
//         .tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata")
//         .startOf("day")
//         .unix(), //DEFAULT_DATE_RANGE[0].unix(),
//       to: moment
//         .tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata")
//         .endOf("day")
//         .unix(), //DEFA
//     });
//     setSelectedDateRanges(DEFAULT_DATE_RANGE);
//     setFacilitySelected([]);
//     setSubStoreSelected([]);
//   };

//   // Facility selection dropdown
//   const handleFacilityChange = async (value: string[]) => {
//     let facilityData;
//     if (value.length > assignedFacilityNameToUser.length || value.includes(1)) {
//       setFacilitySelected(assignedFacilityNameToUser);
//       setSelectedFacilityName(assignedFacilityNameToUser);
//       let assignedFacilityIDs = loggedInUser?.facilities?.map(
//         (item: any) => item.facilityId
//       );
//       setSelectedFacilityId(assignedFacilityIDs);
//       facilityData = assignedFacilityNameToUser;
//     } else if (value.length === assignedFacilityNameToUser.length) {
//       setFacilitySelected(value);
//       setSelectedFacilityName(assignedFacilityNameToUser);
//       setSelectedFacilityId(assignedFacilityIDsToUser);
//       facilityData = assignedFacilityNameToUser;
//     } else {
//       facilityData = assignedFacilityNameToUser?.filter(
//         (item: any, index: number) => value.includes(index + 1)
//       );
//       let facilityIds = loggedInUser?.facilities?.filter(
//         (item: any, index: number) => facilityData.includes(item.facilityName)
//       );
//       facilityIds = facilityIds?.map((item: any) => item?.facilityId);
//       setSelectedFacilityId(facilityIds);
//       if (facilityData && facilityData.length) {
//         setFacilitySelected(value);
//       } else {
//         setFacilitySelected([]);
//       }
//       setSelectedFacilityName(facilityData);
//     }

//     if (reportInfo?.reporttype === "scm") {
//       if (facilityData && facilityData.length > 0) {
//         let body = {
//           emp_email: loggedInUser?.email,
//           care_centername: facilityData,
//         };
//         let response = await scmService.scmEmpStoreData(body);
//         let scmSubStoreData = ["Select All"];
//         if (response && response?.data) {
//           for (let key in response?.data) {
//             scmSubStoreData.push(...response?.data[key]);
//           }
//         }
//         setSubStores(scmSubStoreData);
//       } else {
//         setSubStoreSelected([]);
//       }
//       // setSubStores(response?.data?.[selectedValue])
//     }
//   };

//   // Substores selection dropdown
//   const handleSubStoreChange = (value: string[]) => {
//     if (value.length > assignedFacilityNameToUser.length || value.includes(1)) {
//       setSubStoreSelected(assignedFacilityNameToUser);
//       setSelectedFacilityName(subStores);
//     } else if (value.length === subStores.length) {
//       setSubStoreSelected(value);
//       setSelectedFacilityName(subStores);
//     } else {
//       let data: any = subStores.filter((item: any, index: number) =>
//         value.includes(index + 1)
//       );
//       if (data && data.length) setSubStoreSelected(value);
//       else setSubStoreSelected([]);
//       setSelectedFacilityName(data);
//     }
//     console.log(`value`, value);
//   };

//   async function generateDoctorAndServiceReport() {
//     setLoading(true);
//     let filters = {};
//     if (selectedFacilityId) {
//       filters["facilityId"] = Array.isArray(selectedFacilityId)
//         ? selectedFacilityId
//         : selectedFacilityId
//         ? [selectedFacilityId]
//         : [];
//     }
//     if (dateParamField) {
//       filters["dateField"] =
//         dateParamField.trim() === "Bill Open Date"
//           ? "openInfo.openedAt"
//           : "closedInfo.closedAt";
//       filters["fromDate"] = dateFilters?.from;
//       filters["toDate"] = dateFilters?.to;
//     }
//     if (reportName === "Doctor Wise Report") {
//       let reportsData = await misReportsService.getDoctorWiseReports(filters);
//       if (reportsData?.data?.length === 0) {
//         setLoading(false);
//         setAlertMessage("No Data found to generate report.");
//         setAlertMessageStatus(true);
//       } else {
//         setLoading(false);
//         generateDocReport(
//           reportsData?.data || [],
//           filters,
//           selectedFacilityName,
//           reportName
//         );
//       }
//     } else if (reportName === "Service Wise Report") {
//       let reportsData = await misReportsService.getServiceWiseReports(filters);
//       if (reportsData?.data?.length === 0) {
//         setAlertMessage("No Data found to generate report.");
//         setAlertMessageStatus(true);
//       } else {
//         setLoading(false);
//         generateDocReport(
//           reportsData?.data || [],
//           filters,
//           selectedFacilityName,
//           reportName
//         );
//       }
//     } else {
//       setLoading(false);
//       setAlertMessage("Please select a valid report type.");
//       setAlertMessageStatus(true);
//     }
//   }

//   return (
//     <div>
//       <AlertMesseages
//         open={alertMessageStatus}
//         setOpen={setAlertMessageStatus}
//         message={alertMessage}
//       />
//       <DailogBox
//         open={open}
//         setOpen={setOpen}
//         titleDataValue={titleDataValue}
//       />
//       <Model onClose={() => setLoading(false)} show={loading} />
//       <div className="px-4 sm:px-6 lg:px-8">
//         <div className="sm:flex sm:items-center">
//           <div className="sm:flex-auto">
//             <h1 className="text-xl bg-surface text-center font-sm  mb-2 h-10 mt-5">
//               Reports
//             </h1>
//           </div>
//         </div>
//         <div className="p-4 pt-8 bg-surface pb-4">
//           <div className="flex justify-left">
//             <div className="sm:col-span-1 pr-4">
//               <legend className="text-left pt-2 text-sm font-lg text-gray-900  text-base font-bold leading-6">
//                 Select Category
//               </legend>
//               <select
//                 onChange={handleCategoryChange}
//                 defaultValue={""}
//                 className="cursor-pointer hover:bg-gray-100 text-sm divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700"
//               >
//                 <option className="" value="">
//                   Select a Category
//                 </option>
//                 {categories?.map((res, index) => (
//                   <option key={index} value={res}>
//                     {res}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div className="sm:col-span-1 pr-4">
//               <legend className="text-left pt-2 text-sm font-lg text-gray-900 text-base font-bold leading-6">
//                 Select Report
//               </legend>

//               <select
//                 id="reportName"
//                 onChange={handleReportChange}
//                 defaultValue={""}
//                 className="cursor-pointer hover:bg-gray-100 text-sm divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700"
//               >
//                 <option value="" selected>
//                   Select a report
//                 </option>
//                 {reports?.length > 0 &&
//                   reports?.map((report, index) => (
//                     <option key={index} value={report?.reportname}>
//                       {report?.reportname}
//                     </option>
//                   ))}
//               </select>
//             </div>
//             {/* {reportSelected ? (
//               <div className="sm:col-span-1 pr-4">
//                 <legend className="text-left pt-2 text-sm font-lg text-gray-900  text-base font-bold leading-6">
//                   Select Facility
//                 </legend>

//                 <select
//                   onChange={handleFaciltySelection}
//                   className="cursor-pointer hover:bg-gray-100 text-sm divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700"
//                 >
//                   <option className="" value="" selected>
//                     Select Facility
//                   </option>
//                   {reportInfo?.reporttype === "scm" ||
//                   loggedInUser?.facilities?.length === 1 ? null : (
//                     <option value="all">Select All</option>
//                   )} */}
//             {/* {console.log(`assignedFacilityNameToUser`, loggedInUser)} */}
//             {/* {assignedFacilityNameToUser?.map((res, index) => (
//                     <option key={index} value={res}>
//                       {res}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             ) : null} */}
//             {reportSelected && reportName !== ResourcesReport ? (
//               <div className="flex flex-col mt-2" id="reportFacilitySelect">
//                 <legend className="text-left text-sm font-lg text-gray-900 text-base font-bold">
//                   Select Facility
//                 </legend>
//                 <Select
//                   mode="multiple"
//                   showSearch
//                   optionFilterProp="children"
//                   filterOption={(input, option: any) =>
//                     (option?.label.toLowerCase() ?? "").includes(
//                       input.toLowerCase()
//                     )
//                   }
//                   placeholder="Please select facility"
//                   value={facilitySelected}
//                   className="rounded-md relative pt-1 w-60"
//                   onChange={handleFacilityChange}
//                   maxTagCount="responsive"
//                   options={assignedFacilityNameToUser?.map(
//                     (user: string, index: number) => {
//                       return { label: user, value: index + 1 };
//                     }
//                   )}
//                 />
//               </div>
//             ) : null}
//             {reportInfo?.reporttype === "scm" ? (
//               <div className="sm:col-span-1 mt-2 ml-4">
//                 <legend className="text-left text-sm font-lg text-gray-900  text-base font-bold">
//                   Select Stores
//                 </legend>
//                 <Select
//                   mode="multiple"
//                   placeholder="Please select sub stores"
//                   value={subStoreSelected}
//                   className="rounded-md pt-1 w-60"
//                   onChange={handleSubStoreChange}
//                   maxTagCount="responsive"
//                   options={subStores?.map((res: string, index: number) => {
//                     return { label: res, value: index + 1 };
//                   })}
//                   autoAdjustOverflow={true}
//                 />
//               </div>
//             ) : null}
//           </div>

//           <div className="flex justify-left">
//             {dateParams?.length > 0 ? (
//               <div className="sm:col-span-1 pr-4 ml-5">
//                 <legend className="text-left pt-2 text-sm font-lg text-gray-900 text-base font-bold leading-6">
//                   Select Date Field
//                 </legend>
//                 <select
//                   value={dateParamField} // Bind the selected value
//                   onChange={handleHandleParams}
//                   defaultValue={""}
//                   className="cursor-pointer hover:bg-gray-100 text-sm divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700"
//                 >
//                   <option value="">Select a Date Field</option>
//                   {dateParams.map((res, index) => (
//                     <option key={index} value={res}>
//                       {modifyName(res)}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             ) : null}

//             {dateParamField?.length > 0 ? (
//               <>
//                 <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
//                   <legend className="text-left pt-2 text-sm font-lg text-gray-900  text-base font-bold leading-6">
//                     Filter By Date
//                   </legend>

//                   <RangePicker
//                     className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
//                     ranges={{
//                       Today: [
//                         moment()
//                           .startOf("day")
//                           .set({ hour: 0, minute: 0, second: 0 }),
//                         moment()
//                           .endOf("day")
//                           .set({ hour: 23, minute: 59, second: 59 }),
//                       ],
//                       "Last Week": [
//                         moment()
//                           .subtract(6, "days")
//                           .startOf("day")
//                           .set({ hour: 0, minute: 0, second: 0 }),
//                         moment()
//                           .endOf("day")
//                           .set({ hour: 23, minute: 59, second: 59 }),
//                       ],
//                       "This Month": [
//                         moment()
//                           .startOf("month")
//                           .set({ hour: 0, minute: 0, second: 0 }),
//                         moment()
//                           .endOf("month")
//                           .set({ hour: 23, minute: 59, second: 59 }),
//                       ],
//                     }}
//                     open={openCalendar}
//                     onChange={onDateChange}
//                     disabledDate={(current) => current?.isAfter(moment())}
//                     onOpenChange={(value: boolean) => {
//                       // console.log({ value });
//                       value && setOpenCalendar(true);
//                     }}
//                     value={selectedDateRanges}
//                     renderExtraFooter={() => {
//                       return (
//                         <>
//                           <Button
//                             type="primary"
//                             size={"small"}
//                             className="float-right mt-2"
//                             onClick={addDateFilter}
//                           >
//                             Ok
//                           </Button>
//                           <Button
//                             type="default"
//                             size={"small"}
//                             className="float-right mt-2 mr-2"
//                             onClick={onDaterangeCancel}
//                           >
//                             Cancel
//                           </Button>
//                         </>
//                       );
//                     }}
//                   />
//                 </div>
//               </>
//             ) : null}

//             {reportSelected ? (
//               <div>
//                 <legend className="text-left pt-2 text-sm font-md text-gray-700 text-base font-bold leading-6">
//                   Favorite List
//                 </legend>
//                 <div className="relative w-64">
//                   <select
//                     value={selectedFavList}
//                     onChange={(e) => onSelectFavList(e)}
//                     defaultValue={""}
//                     className="block w-full mt-2 rounded-md h-10 border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 sm:text-sm"
//                   >
//                     <option value="" selected>
//                       {" "}
//                       Select your favs...
//                     </option>
//                     {favouriteListArr?.length > 0 ? (
//                       favouriteListArr?.map((item, idx) => (
//                         <option key={idx} value={item.favReportName}>
//                           {item.favReportName}
//                         </option>
//                       ))
//                     ) : (
//                       <option disabled>No results found</option>
//                     )}
//                   </select>
//                 </div>
//               </div>
//             ) : null}

//             <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
//               <button
//                 onClick={clearFilter}
//                 className="ml-3 bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-2 border border-primary-500 hover:border-transparent rounded mt-3"
//               >
//                 Reset Filters
//               </button>
//               {selectedFields?.length > 0 &&
//               facilitySelected?.length > 0 &&
//               dateParamField ? (
//                 loading ? (
//                   <Loader loading={loading} />
//                 ) : (
//                   <>
//                     <div className="ml-auto">
//                       <button
//                         onClick={generateReport}
//                         className="ml-10 bg-transparent hover:bg-primary-500 mr-1 text-primary-700 font-semibold hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
//                       >
//                         Generate Report
//                       </button>
//                     </div>
//                   </>
//                 )
//               ) : null}
//               {customReports?.some((item: any) => item.label === reportName) &&
//               facilitySelected?.length > 0 &&
//               dateParamField ? (
//                 loading ? (
//                   <Loader loading={loading} />
//                 ) : (
//                   <>
//                     <div className="ml-auto">
//                       <button
//                         onClick={generateDoctorAndServiceReport}
//                         className="ml-10 bg-transparent hover:bg-primary-500 mr-1 text-primary-700 font-semibold hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
//                       >
//                         Generate{" "}
//                         {
//                           customReports?.find(
//                             (item: any) => item?.label === reportName
//                           )?.label
//                         }
//                       </button>
//                     </div>
//                   </>
//                 )
//               ) : null}
//               {(reportName === DailySUmmaryReport &&
//                 selectedFacilityName?.length > 0) ||
//               reportName === ResourcesReport ? (
//                 loading ? (
//                   <Loader loading={loading} />
//                 ) : (
//                   <>
//                     <div className="ml-auto">
//                       <button
//                         onClick={generateReportSummary}
//                         className="h-10 ml-10 bg-transparent hover:bg-primary-500 mr-1 text-primary-700 font-semibold hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
//                       >
//                         Generate{" "}
//                         {reportName === DailySUmmaryReport
//                           ? "Summary"
//                           : "Resources"}{" "}
//                         Report
//                         {/* Generate{" "}
//                         {
//                           customReports?.find(
//                             (item: any) => item?.label === reportName
//                           )?.label
//                         } */}
//                       </button>
//                     </div>
//                   </>
//                 )
//               ) : null}
//             </div>
//           </div>
//         </div>
//         {availableFields?.length >= 0 && reportName !== ResourcesReport && (
//           <>
//             <div className="mt-2 h-96 flex ">
//               <div
//                 multiple
//                 className="max-w-3xl rounded-lg w-96 mr-24 border-2 overflow-scroll"
//                 onDragOver={handleDragOver}
//                 onDrop={handleDropAvailable}
//               >
//                 <legend className="text-center pt-2 text-md font-lg text-gray-900 text-base font-bold leading-6 w-40 mx-auto">
//                   Available Items
//                 </legend>
//                 <hr />
//                 {availableFields?.length > 0 ? (
//                   <span>
//                     <option
//                       className="divide-y capitalize text-sm hover:bg-gray-200 p-2 divide-gray-200 border-b border-t border-gray-200"
//                       onClick={handleSelectAll}
//                     >
//                       Select All
//                     </option>
//                   </span>
//                 ) : null}
//                 {availableFields?.map((field, index) => (
//                   <>
//                     <option
//                       className="divide-y capitalize text-sm  hover:bg-gray-200 p-2 divide-gray-200 border-b border-t border-gray-200"
//                       onClick={() =>
//                         handleFieldClick(field?.name ? field?.name : field)
//                       }
//                       key={index}
//                       draggable
//                       onDragStart={(e) => handleDragStart(e, field?.name)}
//                     >
//                       {" "}
//                       {index + 1}.{" "}
//                       {field?.name ? modifyName(field?.name) : field}
//                     </option>
//                   </>
//                 ))}
//               </div>

//               <div
//                 className="max-w-3xl rounded-lg w-96 mr-24 border-2 overflow-scroll"
//                 onDragOver={(e) => handleDragOver(e)}
//                 onDrop={(e) => handleDropSelected(e)}
//               >
//                 <legend className="text-center pt-2 text-md font-lg text-gray-900 text-base font-bold leading-6 w-40 mx-auto">
//                   Selected Items
//                 </legend>
//                 <hr />
//                 {selectedFields?.map((field, index) => (
//                   <div
//                     key={index}
//                     onDragStart={(e) => handleDragStart(e, field)}
//                   >
//                     <li className="divide-y capitalize text-sm hover:bg-gray-200 p-2 divide-gray-200 border-b border-t border-gray-200">
//                       {modifyName(field)}
//                       <button onClick={() => handleRemoveField(field)}>
//                         <a
//                           href="#"
//                           className=" text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
//                           title="Delete"
//                         >
//                           <svg
//                             xmlns="http://www.w3.org/2000/svg"
//                             fill="none"
//                             viewBox="0 0 24 24"
//                             strokeWidth="1.5"
//                             stroke="currentColor"
//                             className="w-4 h-4"
//                           >
//                             <path
//                               stroke-linecap="round"
//                               stroke-linejoin="round"
//                               d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
//                             />
//                           </svg>
//                         </a>
//                       </button>
//                     </li>
//                   </div>
//                 ))}
//               </div>
//             </div>
//             <div className="flex items-end justify-end pb-2 mb-12">
//               <div className="mr-1">
//                 <label
//                   htmlFor="email"
//                   className="block text-sm font-medium leading-6 text-gray-900 ml-1"
//                 >
//                   Enter Favrouite Name
//                 </label>
//                 <input
//                   onChange={(e) => favouriteName(e)}
//                   type="text"
//                   value={FavrouitName ? FavrouitName : selectedFavList}
//                   placeholder="Enter Favrouit Name"
//                   className="w-80 mr-4 rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm capitalize"
//                 />
//               </div>
//               <button
//                 type="button"
//                 onClick={() => createFavrouitList()}
//                 className="bg-transparent hover:bg-primary-500 mr-1 text-primary-700 font-semibold hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
//               >
//                 Save
//               </button>
//             </div>
//           </>
//         )}
//         <GenerateReportPopup
//           openPopup={openDialogBox}
//           setOpenPopup={setOpenDialogBox}
//           // setLoading={setLoading}
//           selectedFields={selectedFields}
//           dateFilters={dateFilters}
//           reportsData={reportsData}
//           reportInfo={reportInfo}
//           selectedFields={selectedFields}
//           setSelectedFields={setSelectedFields}
//           availableFields={availableFields}
//           setAvailableFields={setAvailableFields}
//           setReports={setReports}
//           setReportName={setReportName}
//           setReportSelected={setReportSelected}
//           setCategories={setCategories}
//           setDateParams={setDateParams}
//           setSelectedFacilityName={setSelectedFacilityName}
//           setSelectedCategory={setSelectedCategory}
//           setDateParamField={setDateParamField}
//           setAssignedFacilityNameToUser={setAssignedFacilityNameToUser}
//         />
//         <GenerateSummaryReportPopup
//           openDialogBoxForSummary={openDialogBoxForSummary}
//           dateFilters={dateFilters}
//           summaryFacilityName={selectedFacilityName}
//           setOpenDialogBoxForSummary={setOpenDialogBoxForSummary}
//           // loading={loading}
//           selectedFields={selectedFields}
//           facilityIDsForSummaryData={facilityIDsForSummaryData}
//           reportInfo={reportInfo}
//           selectedFields={selectedFields}
//           setSelectedFields={setSelectedFields}
//           availableFields={availableFields}
//           setAvailableFields={setAvailableFields}
//           setReports={setReports}
//           setReportName={setReportName}
//           setReportSelected={setReportSelected}
//           setCategories={setCategories}
//           setDateParams={setDateParams}
//           setSelectedFacilityName={setSelectedFacilityName}
//           setSelectedCategory={setSelectedCategory}
//           setDateParamField={setDateParamField}
//           setAssignedFacilityNameToUser={setAssignedFacilityNameToUser}
//         />
//       </div>
//     </div>
//   );
// }

// export default OrdersReports;

import { useEffect, useMemo, useState } from "react";
import { Button, Card, DatePicker, message, Select } from "antd";
import moment from "moment";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { registerTitilliumSemiBoldFont } from "../../public/fonts/TitilliumWeb-Bold";
import { disableFutureDates, formatDateIST } from "../../utilities/commons";
import { registerTitilliumFont } from "../../public/fonts/TitilliumWeb";
import GenerateSummaryReportPopup from "./GenerateSummaryReportPopup";
import MISReportsService from "../../services/mis-reports.service";
import ordersService from "../../services/orders.service";
import hasuraService from "../../services/hasura.service";
import scmService from "../../services/scm.service";
import SCMReportPopup from "./GenerateReportPopup";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import DragDropExample from "./DragAndDrop";
import configService from "../../config";

import "antd/dist/antd.css";
import reportCongif from "../../services/reportConfig.service";

registerTitilliumFont();
registerTitilliumSemiBoldFont();
const { Option } = Select;
const { RangePicker } = DatePicker;

const OrdersReports = () => {
  // state variables
  const scopes = useAppSelector((state: RootState) => state.preferences);
  const loggedInUserInfo = useAppSelector((state: RootState) => state.loggedInUserInfo);
  // component variables
  const [loading, setLoading] = useState<boolean>(false);
  const [favourites, setFavourites] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [facilitiesList, setFacilitesList] = useState<any[]>([]);
  const [subStoresList, setSubStoresList] = useState<any[]>([]);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [reportsList, setReportsList] = useState<any[]>([]);
  const [filters, setFilters] = useState<any>({
    columns: [],
    dateFilters: [],
    selectedDateFilter: null,
    selectedFacility: [],
    selectedSubStores: [],
    dateRange: [moment().startOf("day"), moment().endOf("day")],
    selectedColumns: [],
    selectedFavourite: null,
  });
  const [dailySummaryModal, setDailySummaryModal] = useState<any>({
    open: false,
    data: [],
  });
  const [scmReportModal, setScmReportModal] = useState<any>({
    open: false,
    data: [],
  });
  const [selectedFormat, setSelectedFormat] = useState<{
    category: any;
    report: any;
    reportInfo: any;
  }>({ category: null, report: null, reportInfo: null });
  const misReportsService = new MISReportsService();

  // side-effects
  useEffect(() => {
    if (scopes && loggedInUserInfo) {
      getAhllScopes();
    }
  }, [scopes, loggedInUserInfo]);

  function getAhllScopes() {
    let prefInfo = scopes?.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.REPORTS_TEMPLATE_CONFIG
    )?.preferenceInfo?.reportTemplates;
    let uniqueCategories = [
      ...new Set(prefInfo?.map((item: any) => item?.category)),
    ];
    uniqueCategories = uniqueCategories.filter((item: any) => item);
    setCategories(uniqueCategories);
    if (loggedInUserInfo) {
      setFacilitesList([
        "Select All",
        ...loggedInUserInfo?.facilities.map((item: any) => item.facilityName),
      ]);
    }
  }

  function handleCategorySelection(val: any) {
    setSelectedFormat((prev: any) => ({
      ...prev,
      category: val,
      report: null,
      reportInfo: null,
    }));

    if (val) {
      const prefInfo = scopes?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType ===
          PREFERENCE_TYPES?.REPORTS_TEMPLATE_CONFIG
      )?.preferenceInfo?.reportTemplates;
      let repList: any[] = prefInfo
        ?.filter((item: any) => item.category === val)
        ?.sort((a: any, b: any) => a.reportname.localeCompare(b.reportname));
      repList = repList.map((item: any) => {
        let testArr = ["Daily Summary", ""];
        if (item.reportname === "Daily Summary") {
          return { ...item, view_name: "Daily Summary" };
        }
        return { ...item };
      });
      setReportsList(repList);
    } else {
      setReportsList([]);
      setFacilitesList([]);
      setFavourites([]);
      setFilters({
        columns: [],
        dateFilters: [],
        selectedDateFilter: null,
        selectedFacility: [],
        selectedSubStores: [],
        dateRange: [moment().startOf("day"), moment().endOf("day")],
        selectedColumns: [],
        selectedFavourite: null,
      });
    }
  }

  const parseDateFilter = (filterString: string): string[] => {
    if (!filterString) return [];

    return filterString
      .replace(/"/g, "") // remove all quotes
      .split(",") // split by comma
      .map((date) => date.trim()) // trim whitespace
      .filter(Boolean); // remove empty strings
  };

  const processDateFilters = (filters: string[]) =>
    filters.map((date) => date.replace(/1$/, "").replace(/"/g, ""));

  async function handleReportSelection(val: any) {
    try {
      setLoading(true);
      let repName: any = null;
      if (val) {
        repName = reportsList.find((item: any) => item.view_name === val);
        if (repName?.reporttype === "scm") {
          const dateQuery = {
            query: `query MyQuery {
                ahll_reports_ahll_reports(where: { reportname: { _ilike: "%${repName?.reportname}%" } })  {
                  datefilter
                  reportname
                }
              }`,
          };
          let datefilters = await hasuraService.reports(dateQuery);
          const care_centers = await scmService.scmEmpCareCenterData({
            emp_email: loggedInUserInfo?.email,
          });
          let columnsFilters = await scmService.scmReports({ view_name: val });
          let dateFilters = parseDateFilter(
            datefilters?.data?.data?.ahll_reports_ahll_reports[0]?.datefilter
          );
          setFacilitesList(["Select All", ...care_centers.data]);
          setFilters((prev: any) => ({
            ...prev,
            columns: columnsFilters?.data.sort((a: any, b: any) => a.localeCompare(b)),
            dateFilters,
            selectedDateFilters: null,
            selectedColumns: [],
            dateRange: [moment().startOf("day"), moment().endOf("day")],
            selectedFacility: [],
            selectedSubStores: [],
            selectedFavourite: null,
          }));
        } else if (repName?.reporttype === "Financial") {
          const datefiltersItem: any = await misReportsService.getDateFilters(
            repName.reportname
          );
          let dateFiltersList: any = parseDateFilter(datefiltersItem[0]);
          dateFiltersList = processDateFilters(dateFiltersList);
          let availableFields: any = [];
          let excludedReports: any = [
            "Daily Summary",
            "Doctor Wise Report",
            "Service Wise Report",
          ];
          if (
            !excludedReports.some((item: any) => item === repName?.reportname)
          ) {
            const response = await misReportsService.getTableColumns(
              repName.view_name
            );
            const toRemove: any = [];
            availableFields = response
              .filter(
                (field: any) =>
                  !Array.from(toRemove).some((date) =>
                    field.column_name
                      .replace(/ /g, "_")
                      .toLowerCase()
                      .includes(date)
                  )
              )
              .map((item: any) => item.column_name);
          }
          setFilters((prev: any) => ({
            ...prev,
            columns: availableFields.sort((a: any, b: any) => a.localeCompare(b)),
            dateFilters: dateFiltersList,
            selectedDateFilter: null,
            dateRange: [moment().startOf("day"), moment().endOf("day")],
            selectedFacility: [],
            selectedSubStores: [],
            selectedColumns: [],
            selectedFavourite: null,
          }));
          setFacilitesList([
            "Select All",
            ...loggedInUserInfo?.facilities.map((item: any) => item.facilityName),
          ]);
        }
        const favouritesRes: any = await reportCongif.getFavoriteList(repName.reportname, localStorage.getItem('exchangeToken'));
        setFavourites(favouritesRes?.data?.reportTemplate || []);
      } else {
        setFilters({
          columns: [],
          dateFilters: [],
          selectedDateFilter: null,
          selectedFacility: [],
          selectedSubStores: [],
          dateRange: [moment().startOf("day"), moment().endOf("day")],
          selectedColumns: [],
          selectedFavourite: null,
        });
      }
      setSelectedFormat((prev: any) => ({
        ...prev,
        report: val,
        reportInfo: repName,
      }));
      setLoading(false);
    } catch (error: any) {
      console.error(error);
      setLoading(false);
      message.error('Something went wrong. Try again.', 2);
    }
  }

  async function handleFacilityChange(val: any) {
    let facilityData: any;
    if (val.length > facilitiesList.length || val.includes(1)) {
      setFilters((prev: any) => ({
        ...prev,
        selectedFacility: facilitiesList,
        selectedSubStores: [],
      }));
    } else if (val.length === facilitiesList.length) {
      setFilters((prev: any) => ({
        ...prev,
        selectedFacility: facilitiesList,
        selectedSubStores: [],
      }));
    } else {
      facilityData = facilitiesList?.filter((_: any, index: number) =>
        val.includes(index + 1)
      );
      let facilityIds = loggedInUserInfo?.facilities?.filter((item: any) =>
        facilityData.includes(item.facilityName)
      );
      facilityIds = facilityIds?.map((item: any) => item?.facilityId);
      if (facilityData && facilityData.length) {
        setFilters((prev: any) => ({
          ...prev,
          selectedFacility: facilityData,
          selectedSubStores: [],
        }));
      } else {
        setFilters((prev: any) => ({
          ...prev,
          selectedFacility: [],
          selectedSubStores: [],
        }));
      }
    }
    if (selectedFormat.reportInfo?.reporttype === "scm") {
      if (facilityData && facilityData.length > 0) {
        let body = {
          emp_email: loggedInUserInfo?.email,
          care_centername: facilityData,
        };
        let response = await scmService.scmEmpStoreData(body);
        let scmSubStoreData = ["Select All"];
        if (response && response?.data) {
          for (let key in response?.data) {
            scmSubStoreData.push(...response?.data[key]);
          }
        }
        setSubStoresList(scmSubStoreData);
      } else {
        setFilters((prev: any) => ({ ...prev, selectedSubStores: [] }));
      }
    }
  }

  function handleSubStoresChange(val: any) {
    let facilityData: any;
    if (val.length > subStoresList.length || val.includes(1)) {
      setFilters((prev: any) => ({
        ...prev,
        selectedSubStores: subStoresList,
      }));
    } else if (val.length === subStoresList.length) {
      setFilters((prev: any) => ({
        ...prev,
        selectedSubStores: subStoresList,
      }));
    } else {
      facilityData = subStoresList?.filter((_: any, index: number) =>
        val.includes(index + 1)
      );
      if (facilityData && facilityData.length) {
        setFilters((prev: any) => ({
          ...prev,
          selectedSubStores: facilityData,
        }));
      } else {
        setFilters((prev: any) => ({
          ...prev,
          selectedSubStores: [],
        }));
      }
    }
  }

  function handleShowColumns(): boolean {
    if (selectedFormat.report) {
      let excludedReports: any = [
        "Daily Summary",
        "Resources Report",
        "Doctor Wise Report",
        "Service Wise Report",
      ];
      if (
        excludedReports.some(
          (item: any) => item === selectedFormat?.reportInfo?.reportname
        )
      ) {
        return false;
      }
      return true;
    }
    return false;
  }

  const showButtons = useMemo(() => {
    if (
      selectedFormat?.report &&
      selectedFormat?.reportInfo?.reporttype === "scm"
    ) {
      return (
        filters?.selectedColumns?.length > 0 &&
        !!filters?.selectedDateFilter &&
        filters?.selectedFacility?.length > 0
      );
    } else if (
      selectedFormat?.report &&
      selectedFormat?.reportInfo?.reporttype === "Financial"
    ) {
      let excludedReports: any = [
        "Daily Summary",
        "Resources Report",
        "Doctor Wise Report",
        "Service Wise Report",
      ];
      if (
        excludedReports.some(
          (item: any) => item === selectedFormat?.reportInfo?.reportname
        )
      ) {
        if (selectedFormat?.reportInfo?.reportname === "Resources Report") {
          return filters?.selectedFacility?.length > 0;
        }
        return (
          !!filters?.selectedDateFilter && filters?.selectedFacility?.length > 0
        );
      }
      return (
        filters?.selectedColumns?.length > 0 &&
        !!filters?.selectedDateFilter &&
        filters?.selectedFacility?.length > 0
      );
    }
    return false;
  }, [
    selectedFormat?.report,
    selectedFormat?.reportInfo?.reporttype,
    filters?.selectedColumns,
    filters?.selectedDateFilter,
    filters?.selectedFacility,
  ]);

  function epochToDate(
    epochTimestamp: number,
    type: "start" | "end" = "start"
  ): string {
    const date = new Date(epochTimestamp);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    if (type === "start") {
      // Start of day → 00:00:00 AM
      return `${year}-${month}-${day} 00:00:00 AM`;
    } else {
      // End of day → 11:59:59 PM
      return `${year}-${month}-${day} 11:59:59 PM`;
    }
  }

  async function generateSummaryReport(selectedFacilityNames: any) {
    try {
      let facilityIds: any = loggedInUserInfo.facilities
        .filter((item: any) =>
          selectedFacilityNames.includes(item.facilityName)
        )
        .map((item: any) => item.facilityId)
        .join(",");
      let payload: any = {
        facilityId: facilityIds,
        from: moment(filters.dateRange[0]).startOf("day").unix(),
        to: moment(filters.dateRange[1]).endOf("day").unix(),
      };
      let result: any = await ordersService.getDailySummaryReport(payload);
      if (result) {
        setDailySummaryModal((prev: any) => ({
          ...prev,
          open: true,
          data: result?.data?.data,
        }));
      } else {
        message.error(`Something went wrong. Try again.`, 2);
      }
      setLoading(false);
    } catch (error) {
      console.error(error);
      throw new Error("Something went wrong. Try again.");
    }
  }

  async function generateWiseReport(
    selectedFacilityNames: any,
    doctorData: any
  ) {
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        floatPrecision: 16,
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const paddingX = 8;
      const usableWidth = pageWidth - 2 * paddingX;
      doc.setFontSize(12);
      doc.setFont("TitilliumWeb-SemiBold", "bold");
      doc.text(selectedFormat.reportInfo.reportname, usableWidth / 2 - 10, 8);
      doc.line(10, 10, pageWidth - 10, 10);
      doc.setFontSize(8);
      doc.setFont("TitilliumWeb-Regular", "normal");
      let y = 13;
      const maxWidth = 190;
      const labelFacility = "Facilities: ";
      const valueFacility = selectedFacilityNames
        .join(", ")
        .replace("Select All", "");

      const labelDate = "Dates: ";
      const valueDate = `${formatDateIST(
        moment(filters.dateRange[0]).unix()
      )} to ${formatDateIST(moment(filters.dateRange[1]).unix())}`;

      // 1. Split the full facility text into lines
      const facilityLines = doc.splitTextToSize(
        valueFacility,
        maxWidth - doc.getTextWidth(labelFacility)
      );

      // 2. Render each line with bold + normal styles
      doc.setFontSize(8);
      facilityLines.forEach((line: any, idx: number) => {
        const isFirst = idx === 0;
        const lineY = y + idx * 3;

        if (isFirst) {
          doc.setFont("TitilliumWeb-SemiBold", "bold");
          doc.text(labelFacility, paddingX + 2, lineY);

          doc.setFont("TitilliumWeb-Regular", "normal");
          doc.text(line, paddingX + 2 + doc.getTextWidth(labelFacility), lineY);
        } else {
          doc.setFont("TitilliumWeb-Regular", "normal");
          doc.text(line, paddingX + 2, lineY);
        }
      });

      y += facilityLines.length * 3;

      // 3. Render Dates (always on one line, so easier)
      doc.setFont("TitilliumWeb-SemiBold", "bold");
      doc.text(labelDate, paddingX + 2, y + 1);

      doc.setFont("TitilliumWeb-Regular", "normal");
      doc.text(valueDate, paddingX + 2 + doc.getTextWidth(labelDate), y + 1);

      doc.line(10, y + 3, pageWidth - 10, y + 3);

      let currentY = y + 6;

      const allRows = [];
      const doctorRowStarts: number[] = [];
      if (selectedFormat.reportInfo.reportname === "Doctor Wise Report") {
        let finalUniqueVisits = 0;
        let finalGrossTotal = 0;
        let finalDiscountTotal = 0;
        let finalNetTotal = 0;
        let finalCountTotal = 0;
        doctorData.forEach((doctor: any) => {
          const chargeHeads = doctor.chargeHeads || [];

          let uniqueVisits = 0;
          let grossTotal = 0;
          let discountTotal = 0;
          let netTotal = 0;
          let countTotal = 0;

          const startIndex = allRows.length;

          chargeHeads.forEach((ch: any, index: number) => {
            allRows.push([
              index === 0 ? doctor.doctorName : "", // only once
              ch.chargeHead ? ch.chargeHead : "--",
              ch.uniqueVisits ?? "-",
              ch.grossAmount.toFixed(2),
              ch.discountAmount.toFixed(2),
              ch.netAmount.toFixed(2),
              ch.count,
            ]);
            grossTotal += ch.grossAmount;
            discountTotal += ch.discountAmount;
            netTotal += ch.netAmount;
            countTotal += ch.count;
            uniqueVisits += ch.uniqueVisits || 0;
          });

          allRows.push([
            "",
            "Total",
            uniqueVisits,
            grossTotal.toFixed(2),
            discountTotal.toFixed(2),
            netTotal.toFixed(2),
            countTotal,
          ]);

          finalUniqueVisits += uniqueVisits;
          finalGrossTotal += grossTotal;
          finalDiscountTotal += discountTotal;
          finalNetTotal += netTotal;
          finalCountTotal += countTotal;
          doctorRowStarts.push(startIndex);
        });

        allRows.push([
          "", // empty doctor name column
          "Grand Total", // label
          finalUniqueVisits,
          finalGrossTotal.toFixed(2),
          finalDiscountTotal.toFixed(2),
          finalNetTotal.toFixed(2),
          finalCountTotal,
        ]);

        autoTable(doc, {
          startY: currentY,
          margin: { left: 8, right: 8 },
          tableWidth: usableWidth,
          head: [
            [
              "Doctor Name",
              "Charge Head",
              "Unique Visits",
              "Gross Amount",
              "Discount Amount",
              "Net Amount",
              "Count",
            ],
          ],
          body: allRows,
          theme: "grid",
          styles: {
            fontSize: 8,
            cellPadding: 1,
            font: "TitilliumWeb-Regular",
            lineColor: 0.1,
            lineWidth: 0.1,
            textColor: [0, 0, 0],
          },
          headStyles: {
            font: "TitilliumWeb-SemiBold",
            fontStyle: "bold",
            fillColor: [255, 255, 255],
            textColor: [0, 0, 0],
            halign: "left",
          },
          columnStyles: {
            0: { halign: "left", fontStyle: "bold" },
            1: {
              halign: "left",
              fontStyle: "bold",
              font: "TitilliumWeb-SemiBold",
              textColor: [0, 0, 0],
            },
            2: { halign: "center" },
            3: { halign: "right" },
            4: { halign: "right" },
            5: { halign: "right" },
            6: { halign: "center" },
          },
          showHead: "everyPage",
          didParseCell: function (data: any) {
            const colIndex = data.column.index;
            const rowIndex = data.row.index;

            const isDoctorStartRow = doctorRowStarts.includes(rowIndex);
            const isTotalRow = data.row.raw[1] === "Total";
            const isGrandTotalRow = data.row.raw[1] === "Grand Total";
            const isDoctorTotalRow =
              isTotalRow && doctorRowStarts.includes(rowIndex - 1);

            if (data.section === "body") {
              if (colIndex === 0) {
                if (isDoctorTotalRow || isGrandTotalRow) {
                  // Draw line under doctor totals & grand total
                  data.cell.styles.lineWidth = {
                    top: 0,
                    right: 0,
                    bottom: 0.2,
                    left: 0.1,
                  };
                } else if (!isDoctorStartRow) {
                  // Blank doctor name for intermediate rows
                  data.cell.styles.lineWidth = {
                    top: 0,
                    right: 0,
                    bottom: 0.1,
                    left: 0.1,
                  };
                  data.cell.text = "";
                }
              }

              // Bold totals
              if (isTotalRow || isGrandTotalRow) {
                data.cell.styles.fontStyle = "bold";
              }

              // Extra styling for grand total
              if (isGrandTotalRow) {
                data.cell.styles.fillColor = [230, 230, 230]; // light gray background
                data.cell.styles.textColor = [0, 0, 0];
              }
            }
          },
        });
      } else {
        let finalUniqueVisits = 0;
        let finalGrossTotal = 0;
        let finalDiscountTotal = 0;
        let finalNetTotal = 0;
        let finalCountTotal = 0;
        doctorData.forEach((doctor: any) => {
          const chargeHeads = doctor.subGroups || [];

          let uniqueVisits = 0;
          let grossTotal = 0;
          let discountTotal = 0;
          let netTotal = 0;
          let countTotal = 0;

          const startIndex = allRows.length;

          chargeHeads.forEach((ch: any, index: number) => {
            allRows.push([
              index === 0
                ? doctor.groupName.length > 0
                  ? doctor.groupName
                  : "--"
                : "", // only once
              ch.subGroupName.length > 0 ? ch.subGroupName : "--",
              ch.uniqueVisits ?? "-",
              ch.netValue.toFixed(2),
              ch.discountAmount.toFixed(2),
              ch.totalAfterDiscount.toFixed(2),
              ch.itemCount,
            ]);
            grossTotal += ch.netValue;
            discountTotal += ch.discountAmount;
            netTotal += ch.totalAfterDiscount;
            countTotal += ch.itemCount;
            uniqueVisits += ch.uniqueVisits || 0;
          });

          allRows.push([
            "",
            "Total",
            uniqueVisits,
            grossTotal.toFixed(2),
            discountTotal.toFixed(2),
            netTotal.toFixed(2),
            countTotal,
          ]);
          finalUniqueVisits += uniqueVisits;
          finalGrossTotal += grossTotal;
          finalDiscountTotal += discountTotal;
          finalNetTotal += netTotal;
          finalCountTotal += countTotal;
          doctorRowStarts.push(startIndex);
        });

        allRows.push([
          "", // empty doctor name column
          "Grand Total", // label
          finalUniqueVisits,
          finalGrossTotal.toFixed(2),
          finalDiscountTotal.toFixed(2),
          finalNetTotal.toFixed(2),
          finalCountTotal,
        ]);

        autoTable(doc, {
          startY: currentY,
          margin: { left: 8, right: 8 },
          tableWidth: usableWidth,
          head: [
            [
              "Service Group",
              "Service Sub Group",
              "Unique Visits",
              "Gross Amount",
              "Discount Amount",
              "Net Amount",
              "Count",
            ],
          ],
          body: allRows,
          theme: "grid",
          styles: {
            fontSize: 8,
            cellPadding: 1,
            font: "TitilliumWeb-Regular",
            lineColor: 0.1,
            textColor: [0, 0, 0],
            lineWidth: 0.1,
          },
          headStyles: {
            font: "TitilliumWeb-SemiBold",
            fontStyle: "bold",
            fillColor: [255, 255, 255],
            textColor: [0, 0, 0],
            halign: "left",
          },
          columnStyles: {
            0: { halign: "left", fontStyle: "bold" },
            1: {
              halign: "left",
              fontStyle: "bold",
              font: "TitilliumWeb-SemiBold",
              textColor: [0, 0, 0],
            },
            2: { halign: "center" },
            3: { halign: "right" },
            4: { halign: "right" },
            5: { halign: "right" },
            6: { halign: "center" },
          },
          showHead: "everyPage",
          didParseCell: function (data: any) {
            const colIndex = data.column.index;
            const rowIndex = data.row.index;

            const isDoctorStartRow = doctorRowStarts.includes(rowIndex);
            const isTotalRow = data.row.raw[1] === "Total";
            const isGrandTotalRow = data.row.raw[1] === "Grand Total";
            const isDoctorTotalRow =
              isTotalRow && doctorRowStarts.includes(rowIndex - 1);

            if (data.section === "body") {
              if (colIndex === 0) {
                if (isDoctorTotalRow || isGrandTotalRow) {
                  // Draw line under doctor totals & grand total
                  data.cell.styles.lineWidth = {
                    top: 0,
                    right: 0,
                    bottom: 0.2,
                    left: 0.1,
                  };
                } else if (!isDoctorStartRow) {
                  // Blank doctor name for intermediate rows
                  data.cell.styles.lineWidth = {
                    top: 0,
                    right: 0,
                    bottom: 0.1,
                    left: 0.1,
                  };
                  data.cell.text = "";
                }
              }

              // Bold totals
              if (isTotalRow || isGrandTotalRow) {
                data.cell.styles.fontStyle = "bold";
              }

              // Extra styling for grand total
              if (isGrandTotalRow) {
                data.cell.styles.fillColor = [230, 230, 230]; // light gray background
                data.cell.styles.textColor = [0, 0, 0];
              }
            }
          },
        });
      }
      doc.save(
        `${selectedFormat.reportInfo.reportname.replaceAll(
          " ",
          "_"
        )}_${new Date()}.pdf`
      );
      message.success(`Report fetched successfully.`, 2);
    } catch (error: any) {
      console.error(error);
      message.error(`Something went wrong. Try again.`, 2);
      throw new Error("Something went wrong. Try again.");
    }
  }

  async function handleGenerateReport() {
    try {
      setLoading(true);
      const reportsSchema = configService.getReportsSchema();
      if (selectedFormat?.reportInfo?.reporttype === "Financial") {
        const selectedFacilityNames = filters.selectedFacility
          .filter((val: string) => val !== "Select All") // remove "Select All"
          .filter((val: string) => facilitiesList.includes(val)); // keep only valid facility names
        switch (selectedFormat?.reportInfo.reportname) {
          case "Daily Summary":
            await generateSummaryReport(selectedFacilityNames);
            break;
          case "Doctor Wise Report":
          case "Service Wise Report":
            let facilityIds: any = loggedInUserInfo.facilities
              .filter((item: any) =>
                selectedFacilityNames.includes(item.facilityName)
              )
              .map((item: any) => item.facilityId);
            let payloadVal: any = {
              dateField:
                filters.selectedDateFilter === "Bill Open Date"
                  ? "openInfo.openedAt"
                  : "closedInfo.closedAt",
              facilityId: facilityIds,
              fromDate: moment(filters.dateRange[0]).unix(),
              toDate: moment(filters.dateRange[1]).unix(),
            };
            const response: any =
              selectedFormat.reportInfo.reportname === "Doctor Wise Report"
                ? await misReportsService.getDoctorWiseReports(payloadVal)
                : await misReportsService.getServiceWiseReports(payloadVal);
            await generateWiseReport(selectedFacilityNames, response.data);
            break;
          default:
            let payload: any = {
              fields: filters?.selectedColumns,
              filters: {
                "Center Name": [
                  {
                    operator: "_in",
                    value: [...selectedFacilityNames],
                  },
                ],
              },
              rangeFilters: [
                {
                  field: `${filters.selectedDateFilter}1`,
                  start: epochToDate(filters.dateRange[0], "start"),
                  end: epochToDate(filters.dateRange[1], "end"),
                },
              ],
              table: `${reportsSchema}.${selectedFormat?.reportInfo?.view_name}`,
            };
            if (selectedFormat?.reportInfo.reportname === "Resources Report") {
              payload = {
                fields: filters?.columns,
                table: `${reportsSchema}.${selectedFormat?.reportInfo?.view_name}`,
                filters: {
                  facility: [
                    {
                      operator: "_in",
                      value: [...selectedFacilityNames],
                    },
                  ],
                },
              };
            }
            const result: any = await misReportsService.generateReport(payload);
            if (result.message === "No Data Found.") {
              message.error(
                `No Data Found to generate report for the selected filters.`,
                2
              );
            } else if (result.url) {
              let fileName: any = result.url.split("medeblobcontainer/")[1];
              const link = document.createElement("a");
              link.href = result.url;
              link.download = fileName; // The name of the downloaded file
              link.click(); // T
              message.success(
                `${selectedFormat.reportInfo.reportname} downloaded successfully.`,
                2
              );
            }
            break;
        }
      } else if (selectedFormat?.reportInfo?.reporttype === "scm") {
        let payload: any = {
          view_name: selectedFormat.reportInfo.view_name,
          columns: filters.selectedColumns,
          where: {
            [filters.selectedDateFilter]: {
              ">=": epochFromScmDate(moment(filters.dateRange[0]).unix()),
              "<=": epochFromScmDate(moment(filters.dateRange[1]).unix()),
            },
            Store: {
              "=:":
                filters.selectedSubStores.length > 0
                  ? filters.selectedSubStores.join(",")
                  : filters.selectedFacility.join(","),
            },
          },
        };
        const scmResponse: any = await scmService.scmReportsData(payload);
        setScmReportModal({ open: true, data: scmResponse?.data?.data });
      }
      setLoading(false);
    } catch (error: any) {
      message.error(`Something went wrong. Try again.`, 2);
      console.error(error);
      setLoading(false);
    }
  }

  function resetFilters() {
    setFilters({
      columns: [],
      dateFilters: [],
      selectedDateFilter: null,
      selectedFacility: [],
      selectedSubStores: [],
      dateRange: [moment().startOf("day"), moment().endOf("day")],
      selectedColumns: [],
      selectedFavourite: null,
    });
    setSelectedFormat({ category: null, report: null, reportInfo: null });
  }

  function epochFromScmDate(epochTimestamp: any) {
    return moment.unix(epochTimestamp).utc().format("DD-MM-YYYY");
  }

  function handleFavouriteSelection(val: any) {
    const favInfo: any = favourites.find((item: any) => item.favReportId === val);
    let columnsFromFav = favInfo.favReportColumns.sort((a: any, b: any) => a.localeCompare(b));
    let columnsFromList = [...filters.columns];
    let columns = columnsFromList.filter((item: any) => !columnsFromFav.includes(item)).sort((a: any, b: any) => a.localeCompare(b));
    setFilters((prev: any) => ({ ...prev, selectedFavourite: val, columns: [ ...columns ], selectedColumns: [ ...columnsFromFav ] }));
  };

  return (
    <>
      <Card
        className="m-4 rounded-md"
        bodyStyle={{ padding: 0 }}
      >
        <div className="flex flex-col gap-2">
          <div className="flex gap-4 px-4 pt-4">
            <div className="flex flex-col gap-1">
              <label className="text-md font-normal" htmlFor="category">
                Reports Category
              </label>
              <Select
                value={selectedFormat.category}
                allowClear
                loading={loading}
                onChange={(e: any) => handleCategorySelection(e)}
                id="category"
                className="w-60"
                placeholder="Select Reports Category"
              >
                {categories.map((category: string) => (
                  <Option key={category} value={category}>
                    {category}
                  </Option>
                ))}
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-md font-normal" htmlFor="reports">
                Report Type
              </label>
              <Select
                showSearch
                loading={loading}
                value={selectedFormat.report}
                id="reports"
                filterOption={(input: any, option: any) =>
                  (option?.children as string)
                    ?.toLowerCase()
                    .includes(input.toLowerCase())
                }
                className="w-60"
                onChange={(e: any) => handleReportSelection(e)}
                placeholder="Select Report Type"
              >
                {reportsList.map((report: any) => (
                  <Option key={report.view_name} value={report.view_name}>
                    {report?.reportname}
                  </Option>
                ))}
              </Select>
            </div>
            {filters.dateFilters?.length > 0 && (
              <div className="flex flex-col gap-1">
                <label className="text-md font-normal" htmlFor="category">
                  Date Filters
                </label>
                <Select
                  value={filters.selectedDateFilter}
                  allowClear
                  loading={loading}
                  onChange={(e: any) =>
                    setFilters((prev: any) => ({
                      ...prev,
                      selectedDateFilter: e,
                    }))
                  }
                  id="category"
                  className="w-60"
                  placeholder="Select Date Filters"
                >
                  {filters.dateFilters.map((category: string) => (
                    <Option key={category} value={category}>
                      {category}
                    </Option>
                  ))}
                </Select>
              </div>
            )}
            {filters?.selectedDateFilter && (
              <div className="flex flex-col gap-1">
                <label className="text-md font-normal" htmlFor="category">
                  Date Range
                </label>
                <RangePicker
                  id="rangePicker"
                  className="rounded-md hover:border-green-200 w-60"
                  disabledDate={disableFutureDates}
                  allowClear={false}
                  ranges={{
                    Today: [
                      moment()
                        .startOf("day")
                        .set({ hour: 0, minute: 0, second: 0 }),
                      moment()
                        .endOf("day")
                        .set({ hour: 23, minute: 59, second: 59 }),
                    ],
                    "Last Week": [
                      moment()
                        .subtract(6, "days")
                        .startOf("day")
                        .set({ hour: 0, minute: 0, second: 0 }),
                      moment()
                        .endOf("day")
                        .set({ hour: 23, minute: 59, second: 59 }),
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
                  value={filters.dateRange}
                  onChange={(e: any) =>
                    setFilters((prev: any) => ({ ...prev, dateRange: e }))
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
              </div>
            )}
          </div>
          <div className="flex justify-between items-center px-4 mb-2">
            <div className="flex items-center gap-4">
              {selectedFormat?.report && (
                <div className="flex flex-col gap-1">
                  <label className="text-md font-normal" htmlFor="category">
                    Facility
                  </label>
                  <Select
                    mode="multiple"
                    loading={loading}
                    showSearch
                    optionFilterProp="children"
                    filterOption={(input, option: any) =>
                      (option?.label.toLowerCase() ?? "").includes(
                        input.toLowerCase()
                      )
                    }
                    placeholder="Select Facility"
                    value={filters.selectedFacility}
                    className="rounded-md relative pt-1 w-60"
                    onChange={handleFacilityChange}
                    maxTagCount="responsive"
                    options={facilitiesList?.map(
                      (user: string, index: number) => {
                        return { label: user, value: index + 1 };
                      }
                    )}
                  />
                </div>
              )}
              {subStoresList.length > 0 && (
                <div className="flex flex-col gap-1">
                  <label className="text-md font-normal" htmlFor="category">
                    Sub-Stores
                  </label>
                  <Select
                    mode="multiple"
                    loading={loading}
                    showSearch
                    optionFilterProp="children"
                    filterOption={(input, option: any) =>
                      (option?.label.toLowerCase() ?? "").includes(
                        input.toLowerCase()
                      )
                    }
                    placeholder="Select Sub-Stores"
                    value={filters.selectedSubStores}
                    className="rounded-md relative pt-1 w-60"
                    onChange={handleSubStoresChange}
                    maxTagCount="responsive"
                    options={subStoresList?.map(
                      (user: string, index: number) => {
                        return { label: user, value: index + 1 };
                      }
                    )}
                  />
                </div>
              )}
              {
                favourites.length > 0 && (
                  <div className="flex flex-col gap-1">
                    <label htmlFor="favouritesList" className="font-normal text-md">Favourites</label>
                    <Select value={filters.selectedFavourite} id="favouritesList" loading={loading} onChange={(e: any) => handleFavouriteSelection(e)} className="w-60" placeholder="Select Favourites">
                      {
                        favourites.map((favourite: any) => (
                          <Option key={favourite.favReportId} value={favourite.favReportId}>{favourite?.favReportName}</Option>
                        ))
                      }
                    </Select>
                  </div>
                )
              }
            </div>
            {showButtons && (
              <div className="flex justify-end gap-4">
                <div className="flex flex-col gap-1">
                  <label>&nbsp;</label>
                  <Button
                    onClick={() => handleGenerateReport()}
                    loading={loading}
                    className="rounded-md text-white font-semibold bg-[#0081a0] border-[#0081a0]"
                  >
                    Generate Report
                  </Button>
                </div>
                <div className="flex flex-col gap-1">
                  <label>&nbsp;</label>
                  <Button
                    className="rounded-md font-semibold"
                    loading={loading}
                    onClick={() => resetFilters()}
                  >
                    Reset Filters
                  </Button>
                </div>
              </div>
            )}
          </div>
          {handleShowColumns() && (
            <div className="border-t border-gray-200 p-4">
              <DragDropExample
                filters={filters}
                loading={loading}
                selectedFormat={selectedFormat}
                setFilters={setFilters}
                favourites={favourites}
                setFavourites={setFavourites}
              />
            </div>
          )}
        </div>
      </Card>
      <GenerateSummaryReportPopup
        loggedInUser={loggedInUserInfo}
        format={selectedFormat}
        filters={filters}
        openModal={dailySummaryModal}
        setOpenModal={setDailySummaryModal}
      />
      <SCMReportPopup
        loggedInUser={loggedInUserInfo}
        format={selectedFormat}
        filters={filters}
        openModal={scmReportModal}
        setOpenModal={setScmReportModal}
      />
    </>
  );
};

export default OrdersReports;
