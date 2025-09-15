// /* eslint-disable @next/next/no-img-element */
// import React from "react";
// import { useEffect, useState } from "react";
// import Pagination from "../Billing/Pagination";
// import { useAppSelector } from "../../redux/hooks";
// import { paginateIndex } from "../Billing/ReUsableFunctions";
// import { useRouter } from "next/router";
// import { addDays, setDate } from "date-fns";
// import "react-date-range/dist/styles.css";
// import "react-date-range/dist/theme/default.css";
// import Fuse from "fuse.js";
// import { toast } from "react-toastify";
// import {
//   ApprovalStatus,
//   ApprovalType,
//   ExportModifiedRateCardTemplateFields,
//   MedexOrderStatus,
// } from "../../models/MedexOrder";
// import Loader from "../Billing/Loader";
// import "antd/dist/antd.css";
// import { DatePicker, Button } from "antd";
// import TrackApprovalsSlider from "../Billing/TrackApprovalsSlider";
// import rateCardApprovalService from "../../services/rateCardApprovals.service";
// import masterApprovalService from "../../services/master-approvals.service";
// import ApprovalDialogueBox from "../Billing/ApprovalDialoguebox";
// import { ExportRateCardTemplateFields } from "../../models/MedexOrder";
// import 'moment-timezone';

// const { RangePicker } = DatePicker;

// const moment = require("moment");

// let totalOrderscount = 0;

// export const exportRenameColumnsMap = {
//   "isDeleted": "active",
//   "previous_isActive": "previous_active"
// }

// function RateCardApprovalDashboard() {

//   const router = useRouter();
//   let billStatus: any;
//   if (router?.route == "/billing/openBill") {
//     billStatus = MedexOrderStatus.OPEN;
//   }

//   // Default date range - Last week
//   const DEFAULT_DATE_RANGE: any = [
//     moment.tz("Asia/Kolkata").startOf('day'),
//     moment.tz("Asia/Kolkata").endOf('day')
//   ];
//   const [loading, setLoading] = useState(false);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [postPerPage, setPostPerPage] = useState(10);
//   const [facilityID, setFacilityID] = useState("");
//   const [orderDataByFilter, setOrderDataByFilter] = useState([]);
//   const [orderStatus, setOrderStatus] = useState("none");
//   const [patientName, setPatientName] = useState("");
//   const [phoneNumber, setPhoneNumber] = useState("");
//   const [allDataFromStatus, setAllDataFromStatus] = useState([]);
//   const [getDataFromDates, setGetDataFromDates] = useState([]);
//   const [storeAllData, setStoreAllData] = useState([]);
//   const [displayDatePicker, setDisplayDatePicker] = useState(false);
//   const [disablePrevious, setDisablePrevious] = useState(false);
//   const [disableNext, setDisableNext] = useState(false);
//   const [showApprovalsSlider, setShowApprovalsSlider] = useState(false);
//   const [approvalListOrders, setApprovalListOrders] = useState<any>();

//   const [selectedIdx, setSelectedIdx] = useState();

//   const [approvalPayload, setApprovalPayload] = useState<any>();

//   const [displayOrderDetails, setDisplayOrderDetails] = useState<any>();
//   const [dateFilters, setDateFilters] = useState<any>({
//     from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
//     to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
//   });
//   // console.log("dateFiltersdateFilters1",dateFilters)

//   const [alertMessage, setAlertMessage] = useState("");
//   let testCSV: any = [];
//   var itemsFormatted: any = [];
//   const [alertMessageStatus, setAlertMessageStatus] = useState(false);
//   const [open, setOpen] = useState<boolean>(false)
//   const [selectedDateRanges, setSelectedDateRanges] =
//     useState<any>(DEFAULT_DATE_RANGE);
//   const [openCalendar, setOpenCalendar] = useState<boolean>(false);
//   // const [state, setState] = useState([
//   //   {
//   //     startDate: new Date(),
//   //     endDate: addDays(new Date(), 0),
//   //     key: "selection",
//   //   },
//   // ]);
//   // const [fromDateFilter, setFromDateFilter] = useState(
//   //   state?.[0]?.startDate.toLocaleDateString()
//   // );
//   // const [toDateFilter, setToDateFilter] = useState(
//   //   addDays(state?.[0]?.endDate, 0).toLocaleDateString()
//   // );
//   // const selectionRange = {
//   //   startDate: new Date(),
//   //   endDate: new Date(),
//   //   key: "selection",
//   // };
//   const loggedInUser: any = useAppSelector(
//     (state: any) => state.loggedInUserInfo
//   );

//   const [approvalList, setApprovalList] = useState<any>([]);
//   const [approvalStatus, setApprovalStatus] = useState<string>('Pending');

//   useEffect(() => {
//     (async () => {
//       await getApprovalList()
//     })()
//   }, [
//     loggedInUser?.decodedTokenInfo?.email,
//     dateFilters,
//     approvalStatus
//   ]);

//   const getApprovalList = async () => {
//     setDisplayOrderDetails([]);

//     const queryParams: any = {
//       approvalType: ApprovalType.RATECARD_APPROVAL
//     };
//     if (approvalStatus) {
//       queryParams.status = approvalStatus;
//     }
//     if (dateFilters.from && dateFilters.to) {
//       queryParams.from = dateFilters.from;
//       queryParams.to = dateFilters.to;
//     }
//     try {
//       const approvalListResponse = await masterApprovalService.getApprovalList(queryParams);
//       const approvalList = approvalListResponse?.data?.approvalList || [];
//       setApprovalList(approvalList);
//       totalOrderscount = approvalList?.length
//       paginate(1);
//     } catch (err) {
//       const message = 'Error while getting approval list';
//       toast.error(message);
//     }
//   }

//   // const applyFilters = async () => {
//   //   const queryParams: any = {
//   //     approvalType: ApprovalType.RATECARD_APPROVAL
//   //   };
//   //   if (approvalStatus) {
//   //     queryParams.status = approvalStatus;
//   //   }
//   //   await getApprovalList()
//   //   paginate(1);
//   // };

//   //==================================converting ist to yyyy-mm-dd===========================

//   // const getData = async (fromDateFilter: any, toDateFilter: any) => {
//   //   setLoading(true);
//   //   setOrderDataByFilter([]);
//   //   setDisplayOrderDetails([]);
//   //   let fromUnix;
//   //   let passingToDate;
//   //   let toUnix;
//   //   fromUnix = moment(fromDateFilter).unix();
//   //   if (!fromUnix) {
//   //     passingToDate = moment(toDateFilter, "DD/MM/YYYY").unix();
//   //     toUnix = passingToDate + 86399;
//   //     fromUnix = moment(fromDateFilter).unix();
//   //   } else {
//   //     passingToDate = moment(toDateFilter, "DD/MM/YYYY").unix();
//   //     toUnix = passingToDate + 86399;
//   //   }
//   //   const filters = {
//   //     "mailId": loggedInUser?.decodedTokenInfo?.email,
//   //     "status": "Pending",
//   //   }
//   //   const orderData = await rateCardApprovalService.getApprovlRateCardsList(filters);
//   //   setFacilityID(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
//   //   setOrderDataByFilter(orderData?.data?.approvalList);
//   //   setDisplayOrderDetails(orderData?.data?.approvalList);
//   //   totalOrderscount = orderData?.data?.approvalList?.length;
//   //   setGetDataFromDates(orderData?.data?.approvalList);
//   //   setStoreAllData(orderData?.data?.approvalList);
//   //   setAllDataFromStatus(orderData?.data?.approvalList);

//   //   // const rateCardModifiledData = await rateCardApprovalService?.getModifiedSkusRateCard(event?.rateCardId);

//   //   let tempOrderData = orderData?.data?.approvalList;

//   //   if (patientName.length) {
//   //     const usingFuse = new Fuse(orderData?.data?.approvalList, {
//   //       useExtendedSearch: true,
//   //       keys: [
//   //         "customerInfo.fullName",
//   //         "customerInfo.phone",
//   //         "customerInfo.email",
//   //         "orderDisplayId",
//   //         "invoiceInfo.invoiceDisplayId",
//   //         "customerInfo.appUserDisplayId",
//   //       ],
//   //     });

//   //     let result = usingFuse
//   //       .search(`^${patientName}`)
//   //       .map((search) => search.item);
//   //     //@ts-ignore
//   //     setOrderDataByFilter([...result]);
//   //     setDisplayOrderDetails([...result]);
//   //     tempOrderData = [...result];
//   //   }
//   //   if (orderStatus.length) {
//   //     if (orderStatus !== "none") {
//   //       let tempData = tempOrderData.filter(
//   //         (orders: any) => orders?.status === orderStatus
//   //       );
//   //       setDisplayOrderDetails(tempData);
//   //       setAllDataFromStatus(tempData);
//   //     }
//   //   }

//   //   try {
//   //     setLoading(true);
//   //     setLoading(false);
//   //   } catch (error: any) {
//   //   }
//   //   setLoading(false);
//   // };

//   // function convertToCSV(objArray: any) {
//   //   var array = typeof objArray != 'object' ? JSON.parse(objArray) : objArray;
//   //   var str = '';
//   //   for (var i = 0; i < array.length; i++) {
//   //     var line = '';
//   //     for (var index in array[i]) {
//   //       if (line != '') line += ','

//   //       line += array[i][index];
//   //     }
//   //     str += line + '\r\n';
//   //   }

//   //   return str;
//   // }
//   // function exportCSVFile(headers: any, items: any, fileTitle: any) {
//   //   if (headers) {
//   //     items.unshift(headers);
//   //   }

//   //   // Convert Object to JSON
//   //   var jsonObject = JSON.stringify(items);
//   //   var csv = convertToCSV(jsonObject);

//   //   var exportedFilenmae = fileTitle + '.csv' || 'export.csv';

//   //   var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
//   //   //@ts-ignore
//   //   if (navigator.msSaveBlob) { // IE 10+
//   //     //@ts-ignore
//   //     navigator.msSaveBlob(blob, exportedFilenmae);
//   //   } else {
//   //     var link = document.createElement("a");
//   //     if (link.download !== undefined) { // feature detection
//   //       // Browsers that support HTML5 download attribute
//   //       var url = URL.createObjectURL(blob);
//   //       link.setAttribute("href", url);
//   //       link.setAttribute("download", exportedFilenmae);
//   //       link.style.visibility = 'hidden';
//   //       document.body.appendChild(link);
//   //       link.click();
//   //       document.body.removeChild(link);
//   //     }
//   //   }
//   // }
//   // const downloadCsv = async (event: any) => {
//   //   itemsFormatted = [];
//   //   testCSV = [];
//   //   const rateCardModifiledData = await rateCardApprovalService?.getModifiedSkusRateCard(event?.rateCardId);
//   //   rateCardModifiledData?.data?.modifiedRateCardSkus?.map((res: any) => {
//   //     testCSV.push(res?.modifiedRateCard?.sku);
//   //   });
//   //   var headers = {
//   //     skuName: 'skuName'.replace(/,/g, ''), // remove commas to avoid errors
//   //     skuType: "skuType",
//   //     skuQuantity: "skuQuantity",
//   //     skuPrice: "skuPrice",
//   //     skuCode: "skuCode",
//   //     skuId: "skuId"
//   //   };
//   //   testCSV.forEach((item: any) => {
//   //     itemsFormatted.push({
//   //       skuName: item?.skuName.replace(/,/g, ''), // remove commas to avoid errors,
//   //       skuType: item?.skuType,
//   //       skuQuantity: item?.skuQuantity,
//   //       skuPrice: item?.skuPrice,
//   //       skuCode: item?.skuCode,
//   //       skuId: item?.skuId
//   //     });
//   //   });
//   //   var fileTitle = 'MidfiedSku'; // or 'my-unique-title'
//   //   exportCSVFile(headers, itemsFormatted, fileTitle); // call the exportCSVFile() function to process the JSON and trigger the download
//   // }
//   const getLoggedInUserApproverInfo = (approvalLog: any) => {
//     return approvalLog?.changeLog?.find((approverInfo: any) => (approverInfo.email === loggedInUser?.email && approverInfo.status !== ApprovalStatus.PENDING))
//   }

//   const approvalHandler = async (approvalLog: any) => {
//     try {
//       const approvalPayload = {
//         approvalHierarchyId: approvalLog?.approvalHierarchyId,
//         status: ApprovalStatus.APPROVED
//       }
//       setApprovalPayload(approvalPayload);
//       setAlertMessageStatus(true);
//       setAlertMessage("Do you Want To Approve..!");
//     } catch (error) {
//       setOpen(false);
//       setAlertMessageStatus(false);
//       setAlertMessage("Failed to Updated RateCard.");
//     }

//   }
//   const rejectHandler = async (approvalLog: any) => {
//     try {
//       const approvalPayload = {
//         approvalHierarchyId: approvalLog?.approvalHierarchyId,
//         status: ApprovalStatus.REJECTED
//       }
//       setApprovalPayload(approvalPayload);
//       setAlertMessageStatus(true);
//       setAlertMessage("Do you Want To Reject..!");

//     } catch (error) {
//       setOpen(false);
//       setAlertMessageStatus(false);
//       setAlertMessage("Failed to Updated RateCard.");
//     }

//   }

//   const mapSku = (sku: any = {}, sku2: any = {}) => {
//     const skuKeys = [
//       'skuId',
//       'skuName',
//       'skuCode',
//       'skuType',
//       "skuGroupName",
//       "skuSubGroupName",
//       // 'skuQuantity',
//       'skuEffectiveFrom',
//       'skuEffectiveTo',
//       'skuPrice',
//       'discountPercent',
//       'isDiscountApplicable',
//       'isDeleted'
//     ]

//     return {
//       skuId: sku?.skuId ?? sku2?.skuId,
//       skuName: sku?.skuName ?? sku2?.skuName,
//       skuCode: sku?.skuCode ?? sku2?.skuCode,
//       skuType: sku?.skuType ?? sku2?.skuType,
//       skuGroupName: sku?.skuGroup?.skuGroupName ?? sku2?.skuGroup?.skuGroupName,
//       skuSubGroupName: sku?.skuSubGroup?.skuSubGroupName ?? sku2?.skuSubGroup?.skuSubGroupName,
//       skuEffectiveFrom: sku?.skuEffectiveFrom,
//       skuEffectiveTo: sku?.skuEffectiveTo,
//       skuPrice: sku?.skuPrice,
//       discountPercent: sku?.discountPercent,
//       isDiscountApplicable: sku?.isDiscountApplicable ?? sku2?.isDiscountApplicable,
//       isDeleted: sku?.isDeleted
//     }
//   }

//   const exportCSVFileNew = (csvList: any, fileTitle = null) => {

//     var exportedFilenmae = fileTitle || 'ratecard.csv';

//     var blob = new Blob([csvList], { type: 'text/csv;charset=utf-8;' });

//     //@ts-ignore

//     if (navigator.msSaveBlob) { // IE 10+
//       setLoading(true);
//       //@ts-ignore
//       navigator.msSaveBlob(blob, exportedFilenmae);
//     } else {
//       var link = document.createElement("a");
//       if (link.download !== undefined) { // feature detection
//         // Browsers that support HTML5 download attribute
//         var url = URL.createObjectURL(blob);
//         link.setAttribute("href", url);
//         link.setAttribute("download", exportedFilenmae);
//         link.style.visibility = 'hidden';
//         document.body.appendChild(link);
//         let downld = true;
//         if (blob) {
//           setInterval(() => {
//             if (downld) {
//               link.click();
//               downld = false
//               setLoading(false)
//             }
//           }, 1000)

//         }
//         document.body.removeChild(link);
//       }
//     }
//   }

//   const mapModifiedRatecardSku = (modifiedRatecardSku: any) => {
//     return {
//       // rateCardId: modifiedRatecardSku?.rateCardId,
//       // rateCardName: modifiedRatecardSku?.modifiedRateCard?.rateCardName,
//       // effectiveFrom: moment(modifiedRatecardSku?.modifiedRateCard?.effectiveFrom * 1000).format("MM/DD/YYYY"),
//       // effectiveTo: moment(modifiedRatecardSku?.modifiedRateCard?.effectiveTo * 1000).format("MM/DD/YYYY"),
//       ...mapSku(modifiedRatecardSku?.modifiedRateCard?.sku, modifiedRatecardSku?.sku),
//       previous_skuEffectiveFrom: modifiedRatecardSku?.sku?.skuEffectiveFrom,
//       previous_skuEffectiveTo: modifiedRatecardSku?.sku?.skuEffectiveTo,
//       previous_skuPrice: modifiedRatecardSku?.sku?.skuPrice,
//       previous_discountPercent: modifiedRatecardSku?.sku?.discountPercent,
//       previous_isDiscountApplicable: modifiedRatecardSku?.sku?.isDiscountApplicable ?? null,
//       previous_isActive: modifiedRatecardSku?.isActive
//     }
//   }
//   const getRenamedColumnsList = (list: string[], mappingObj: any = {}) => {

//     list = [...list];
//     for (let renameKey in mappingObj) {
//       const index = list.indexOf(renameKey)
//       if (index !== -1) {
//         list.splice(index, 1, mappingObj[renameKey])
//       }
//     }
//     return list;
//   }

//   const getDisplayDate = (epoch: number) => {
//     epoch = epoch * 1000;
//     if (moment(epoch).utcOffset() !== 330) {
//       const date = moment(epoch).utcOffset(330);
//       return moment(date).format("MM/DD/YYYY");
//     } else {
//       return moment(epoch).format("MM/DD/YYYY");
//     }
//   }

//   const exportModifiedRatecardSkus = async (approvalLog: any, idx: any) => {
//     setSelectedIdx(idx)
//     try {
//       setLoading(true);

//       const res = await rateCardApprovalService?.getModifiedSkusRateCard(approvalLog?.sourceId);
//       const modifiedRateCardSkus = res?.data?.modifiedRateCardSkus || [];
//       let csvHeaderFields = [...ExportModifiedRateCardTemplateFields]

//       // ExportRateCardTemplateFields.concat(ExportSkuTemplateFields);
//       const mappedSkus: any = [];
//       // modifiedRateCardSkus?.forEach((element: any) => {
//       //   mappedSkus.push(mapModifiedRatecardSku(element));
//       // });
//       modifiedRateCardSkus?.forEach((element: any) => {
//         const mappedSkuObj: any = mapModifiedRatecardSku(element);
//         if (mappedSkuObj['skuEffectiveFrom']) mappedSkuObj['skuEffectiveFrom'] = getDisplayDate(mappedSkuObj['skuEffectiveFrom'])
//         if (mappedSkuObj['skuEffectiveTo']) mappedSkuObj['skuEffectiveTo'] = getDisplayDate(mappedSkuObj['skuEffectiveTo'])
//         if (mappedSkuObj['previous_skuEffectiveFrom']) mappedSkuObj['previous_skuEffectiveFrom'] = getDisplayDate(mappedSkuObj['previous_skuEffectiveFrom'])
//         if (mappedSkuObj['previous_skuEffectiveTo']) mappedSkuObj['previous_skuEffectiveTo'] = getDisplayDate(mappedSkuObj['previous_skuEffectiveTo'])
//         mappedSkus.push(mappedSkuObj);
//       });

//       const replacer = (key: string, value: any) => value === null ? '' : value; // specify how you want to handle null values here
//       let csv = mappedSkus?.map((row: any) => csvHeaderFields.map(fieldName => {
//         switch (fieldName) {
//           case 'isDeleted': return !row['isDeleted'] ? true : false;
//           case 'previous_isActive': return row['previous_isActive'] ? true : false;
//           case 'discountPercent': return (row['isDiscountApplicable'] ? JSON.stringify(row[fieldName], replacer) : 'NOT_APPLICABLE');
//           case 'previous_discountPercent':
//             return (row['previous_isDiscountApplicable'] === null ? null : (row['previous_isDiscountApplicable'] ? JSON.stringify(row[fieldName], replacer) : 'NOT_APPLICABLE'))
//           default: return JSON.stringify(row[fieldName], replacer)
//         }
//       }).join(','));
//       // rename column
//       csvHeaderFields = getRenamedColumnsList(ExportModifiedRateCardTemplateFields, exportRenameColumnsMap);
//       csv.unshift(csvHeaderFields.join(','));
//       let csvArray = csv.join('\r\n');
//       exportCSVFileNew(csvArray);
//     } catch (err) {
//       toast.error('Error in export ratecard')
//     }
//   }

//   // const paginationOrder = (e: any) => {
//   //   let val = e.target.value;
//   //   setPostPerPage(val);
//   // };

//   // const mapOrderDate = (orderDate: any) => {
//   //   let ts: any = orderDate;

//   //   let ts_ms = ts * 1000;

//   //   let date_ob = new Date(ts_ms);

//   //   let year = date_ob.getFullYear();

//   //   let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

//   //   let date = ("0" + date_ob.getDate()).slice(-2);

//   //   let dateg = year + "-" + month + "-" + date;
//   //   return dateg;
//   // };

//   // useEffect(() => {
//   //   if (orderStatus === "none" || !patientName.length) {
//   //     getData(fromDateFilter, toDateFilter);
//   //   }
//   // }, [orderStatus, patientName]);

//   /*====================== Pagination Number Logic method Starts   ====================== */
//   // Re usable Pagination code in ServiceByStatus Component this paginateIndex Function coming from ServieByStatus Component
//   // const currentPost = paginateIndex(
//   //   currentPage,
//   //   postPerPage,
//   //   displayOrderDetails
//   // );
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
//   // setApprovalList(displayOrderDetails?.slice(
//   //   indexOfFirstPost,
//   //   indexOfLastPost
//   // ))
//   let currentPostInPage = approvalList?.slice(
//     indexOfFirstPost,
//     indexOfLastPost
//   );

//   /*====================== Pagination Number Logic method Ends   ====================== */

//   //==============================filtering order by date ==================================
//   // const getFromDate = (item) => {
//   //   setState([item.selection]);
//   //   let fromDate = item?.selection?.startDate.toLocaleDateString();
//   //   let toDate = item?.selection?.endDate.toLocaleDateString();

//   //   setFromDateFilter(fromDate);
//   //   setToDateFilter(toDate);
//   //   setDisplayDatePicker(false);
//   // };

//   //============================filtering order by status============================

//   // const filterOrderByStatus = async (e: any) => {

//   //   setOrderStatus(e.target.value);
//   //   const params: any = {
//   //     "mailId": loggedInUser?.decodedTokenInfo?.email,
//   //     status: e.target.value,
//   //   }
//   //   await rateCardApprovalService?.getApprovlRateCardsList(params).then((orderData: any) => {
//   //     setDisplayOrderDetails(orderData?.data?.approvalList);

//   //   })
//   //   // let tempOrdersArray: any = [];

//   //   // if (patientName.length) {
//   //   //   tempOrdersArray = orderDataByFilter;
//   //   // } else {
//   //   //   tempOrdersArray = storeAllData;
//   //   // }

//   //   // if (e.target.value !== "none") {
//   //   //   let tempData = tempOrdersArray.filter(
//   //   //     (orders: any) => orders?.status === e.target.value
//   //   //   );
//   //   //   // setOrderDataByFilter(tempData);
//   //   //   setDisplayOrderDetails(tempData);
//   //   //   setAllDataFromStatus(tempData);
//   //   // }
//   //   paginate(1);
//   // };

//   //================================filtering order by name/number/email ===============================
//   // const filterOrderByName = (e: any) => {
//   //   setPatientName(e);
//   //   if (e.length > 0) {
//   //     const usingFuse = new Fuse(allDataFromStatus, {
//   //       useExtendedSearch: true,
//   //       keys: [
//   //         "customerInfo.fullName",
//   //         "customerInfo.phone",
//   //         "customerInfo.email",
//   //         "visitDisplayId",
//   //         "orderDisplayId",
//   //         "invoiceInfo.invoiceDisplayId",
//   //         "customerInfo.appUserDisplayId",
//   //       ],
//   //     });

//   //     let result = usingFuse.search(`^${e}`).map((search) => search.item);

//   //     setOrderDataByFilter([...result]);
//   //     setDisplayOrderDetails([...result]);
//   //   } else {
//   //     setOrderDataByFilter(
//   //       allDataFromStatus.length ? allDataFromStatus : storeAllData
//   //     );
//   //     setDisplayOrderDetails(
//   //       allDataFromStatus.length ? allDataFromStatus : storeAllData
//   //     );
//   //   }
//   //   paginate(1);
//   // };
//   //====================================clearing the filter ===============================
//   const clearFilter = () => {
//     setApprovalStatus(ApprovalStatus?.PENDING);
//     // setOrderDataByFilter([]);
//     // setDisplayOrderDetails([]);
//     // setOrderStatus("none");
//     // setPatientName("");
//     // setPhoneNumber("");
//     setDateFilters({
//       from: DEFAULT_DATE_RANGE[0].unix(),
//       to: DEFAULT_DATE_RANGE[1].unix(),
//     });
//     setSelectedDateRanges(DEFAULT_DATE_RANGE);

//     // getData(dateFilters?.from, fromDateFilter?.to);
//     setAllDataFromStatus([]);
//     setCurrentPage(1);
//   };

//   // const routeHandler = (contest) => {

//   //   if (MedexOrderType.CORPORATE_AGREEMENT === contest.orderType) {
//   //     Router.push({
//   //       pathname: "../billing/corporatebill",
//   //       query: { orderId: contest?.orderId },
//   //     });
//   //   }

//   //   if (MedexOrderType.RETAIL === contest.orderType) {
//   //     Router.push({
//   //       pathname: "/billing/retailBill",
//   //       query: { orderId: contest?.orderId },
//   //     });
//   //   }
//   //   if (MedexOrderType.CUSTOM === contest.orderType) {
//   //     Router.push({
//   //       pathname: "../billing/viewCustomPage",
//   //       query: { orderId: contest?.orderId },
//   //     });
//   //   }
//   // };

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

//   // dates -> [Moment, Moment],  dateStrings: [string, string]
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

//   // const showTrackApprovalsSlider = async (event: any) => {
//   //   const getApprovalsList = await rateCardApprovalService.getApprovlRateCardsList(event?.orderId)
//   //     .then((res) => {
//   //       setApprovalListOrders(res?.data?.approvalList?.changeLog);
//   //     });
//   //   setShowApprovalsSlider(true);
//   // };

//   return (
//     <>
//       <div className="w-full h-screen">
//         <div className="p-4 pt-8 bg-surface pb-4 flex flex-wrap items-center justify-between">
//           <div className="px-4 sm:px-6 lg:px-8 flex flex-wrap items-center space-x-4">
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
//                 disabledDate={(current) => current.isAfter(moment())}
//                 onChange={onDateChange}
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

//             <div className="sm:mt-0 sm:col-span-1 sm:pr-5 mt-10">
//               <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
//                 Filter By Status
//               </label>
//               <select
//                 onChange={(e) => setApprovalStatus(e.target.value)}
//                 className="max-w-sm mb-3 h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                 value={approvalStatus}
//               >
//                 <option value={ApprovalStatus.APPROVED}>Approved</option>
//                 <option value={ApprovalStatus.REJECTED}>Rejected</option>
//                 <option value={ApprovalStatus.PENDING}>Pending</option>
//               </select>
//             </div>
//           </div>

//           <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto">
//             <button
//               onClick={clearFilter}
//               className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
//             >
//               Reset Filters
//             </button>
//           </div>
//         </div>

//         <div className="mt-3 relative">
//           {currentPostInPage?.length >= 1 ? (
//             <div className="items-end ">
//               <Pagination
//                 postPerPage={postPerPage}
//                 totalPosts={approvalList?.length}
//                 paginate={paginate}
//                 currentPostInPage={currentPostInPage}
//                 currentPage={currentPage}
//                 setCurrentPage={setCurrentPage}
//                 disablePrevious={disablePrevious}
//                 setDisablePrevious={setDisablePrevious}
//                 disableNext={disableNext}
//                 setDisableNext={setDisableNext}
//               />
//             </div>
//           ) : (
//             ""
//           )}
//         </div>

//         <div className="px-4 sm:px-6 lg:px-8">
//           <div className="sm:flex sm:items-center my-5">
//             <div className="sm:flex-auto">
//               <h1 className="text-xl font-bold leading-6 text-gray-600">Rate Card Approval DashBoard</h1>
//             </div>
//           </div>
//         </div>
//         <div className="mt-8">
//           <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
//             <div className="py-2 align-middle sm:px-6 lg:px-8">
//               <div className="overflow-x-auto h[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
//                 <table className="min-w-full divide-y divide-gray-300">
//                   <thead className="bg-gray-50">
//                     <tr>
//                       <th scope="col" className="py-3.5 pl-4 pr-3 text-left  text-sm font-semibold text-gray-900 sm:pl-6">
//                         S.No
//                       </th>
//                       <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
//                         RateCard Name
//                       </th>
//                       <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
//                         EffectiveFrom
//                       </th>
//                       <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
//                         EffectiveTo
//                       </th>
//                       <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
//                         Active
//                       </th>
//                       <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
//                         Request
//                       </th>
//                       <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
//                         Actions
//                       </th>
//                       {/* <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
//                         asd
//                       </th> */}
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-gray-200 bg-white">
//                     {currentPostInPage?.length ? currentPostInPage.map((approvalLog: any, idx: number) => (
//                       <tr key={idx}>
//                         <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
//                           {(currentPage - 1) * postPerPage + (idx + 1)}
//                         </td>
//                         <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{approvalLog?.additionalInfo?.rateCardName}</td>
//                         <td className="whitespace-nowrap px-2 py-4 text-sm text-gray-500">{moment.unix(approvalLog?.additionalInfo?.effectiveFrom).format("DD-MM-YYYY")}</td>
//                         <td className="whitespace-nowrap px-2 py-4 text-sm text-gray-500">{moment.unix(approvalLog?.additionalInfo?.effectiveTo).format("DD-MM-YYYY")}</td>
//                         <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{approvalLog?.additionalInfo?.isRateCardActive ? 'True' : 'False'}</td>
//                         <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{approvalLog?.additionalInfo?.action}</td>
//                         {getLoggedInUserApproverInfo(approvalLog) ?
//                           <td>{getLoggedInUserApproverInfo(approvalLog)?.status}</td>
//                           :
//                           <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
//                             <div className="flex">
//                               <button className="text-md mr-4 rounded-full bg-sky-500 hover:bg-sky-700  px-6 py-2 text-white h" onClick={() => approvalHandler(approvalLog)}>Approve</button>
//                               <button className="text-md mr-4 rounded-full bg-red-500 hover:bg-red-700  px-6 py-2 text-white h " onClick={() => rejectHandler(approvalLog)}>Reject</button>
//                               <button className="  mr-4 text-md text-sky-500 flex items-center " onClick={() => exportModifiedRatecardSkus(approvalLog, idx)}>
//                                 <span>GenerateCSV </span>
//                               </button>
//                               {idx === selectedIdx && loading ?
//                                 <div style={{ width: "24px", height: '24px', marginTop: "-16px" }}>
//                                   <Loader open={loading} />
//                                 </div>
//                                 : <div style={{ width: "24px" }} />}
//                             </div>
//                           </td>
//                         }
//                       </tr>
//                     )) : <>
//                       <div className=' flex justify-center p-5'>
//                         <p className='text-center'>No Approval RateCards Found</p>
//                       </div>
//                     </>}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           </div>
//         </div>
//         <TrackApprovalsSlider
//           show={showApprovalsSlider}
//           setShow={setShowApprovalsSlider}
//           // approvalsList={approvalsList}
//           // setApprovalsList={setApprovalsList}
//           approvalListOrders={approvalListOrders}
//         />
//         {/* <AlertMesseages
//           open={alertMessageStatus} setOpen={setAlertMessageStatus} message={alertMessage}
//         /> */}
//         <ApprovalDialogueBox open={alertMessageStatus} approvalPayload={approvalPayload} setOpen={setAlertMessageStatus} message={alertMessage} setAlertMessage={setAlertMessage} loggedInUser={loggedInUser} />

//       </div>
//     </>
//   );
// }

// export default RateCardApprovalDashboard;

import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Button,
  DatePicker,
  Input,
  message,
  Pagination,
  PaginationProps,
  Popconfirm,
  Select,
  TableProps,
  Tooltip,
} from "antd";
import moment from "moment";
import {
  ArrowCircleRightIcon,
  CheckIcon,
  DownloadIcon,
  SearchIcon,
  XIcon,
} from "@heroicons/react/outline";

import {
  disableFutureDates,
  formatUnixToDDMMYYYY,
  getDirtyValues,
} from "../../utilities/commons";
import masterApprovalService from "../../services/master-approvals.service";
import { ApprovalStatus, ApprovalType } from "../../models/MedexOrder";
import DataTable from "../../common/DataTable/DataTableComponent";
import { useAppSelector } from "../../redux/hooks";
import useDebounce from "../../hooks/useDebounce";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";
import StatusBadge from "../../common/Status/StatusBadge";
import rateCardApprovalService from "../../services/rateCardApprovals.service";

type PaginationData = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
};

const filters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  selectType: ApprovalStatus.PENDING,
};

const selectOptions = [
  {
    label: "Approved",
    value: ApprovalStatus.APPROVED,
    color: "oklch(72.3% 0.219 149.579)",
  },
  {
    label: "Pending",
    value: ApprovalStatus.PENDING,
    color: "oklch(79.5% 0.184 86.047)",
  },
  {
    label: "Rejected",
    value: ApprovalStatus.REJECTED,
    color: "oklch(63.7% 0.237 25.331)",
  },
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

const RateCardApprovalDashboard = () => {
  const router: NextRouter = useRouter();
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );
  const debouncedFetchProcedures = useDebounce<any>(fetchProcedures, 300);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const [datePanel, setDatePanel] = useState<boolean>(false);

  function convertRepsonseToTableObj(data: any) {
    let arr: any[] = [];
    data.forEach((item: any) => {
      let obj: any = {
        id: item?.approvalHierarchyId,
        rateCardId: item?.sourceId || "",
        rateCardName: item?.additionalInfo?.rateCardName || "",
        effectiveFrom: item?.additionalInfo?.effectiveFrom,
        effectiveTo: item?.additionalInfo?.effectiveTo,
        status: item.status,
        requestType: item?.additionalInfo?.action || "",
      };
      arr.push(obj);
    });
    return arr;
  }

  useEffect(() => {
    debouncedFetchProcedures({
      skip: 1,
      limit: 10,
      status: filters.selectType,
      from: filters.dateRange[0],
      to: filters.dateRange[1],
    });
  }, []);

  async function fetchProcedures(payload: any): Promise<void> {
    const result: any = await masterApprovalService.getApprovalListAll({
      ...payload,
      email: loggedInUser.email,
      approvalType: ApprovalType.RATECARD_APPROVAL,
    });
    let response: any = convertRepsonseToTableObj(
      result?.data?.approvalList?.data || []
    );
    paginationDispatch({
      type: "totalItems",
      value: result?.data?.approvalList?.totalCount || 0,
    });
    setTableData(response);
    setLoading(false);
  }

  function searchFilter() {
    const { dateRange, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage,
        status: selectType,
        from: dateRange?.[0],
        to: dateRange?.[1],
      };
    } else {
      payload = {
        limit: paginationState.pageSize,
        status: ApprovalStatus.PENDING,
        from: filters.dateRange[0],
        to: filters.dateRange[1],
        skip: paginationState.currentPage,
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
      status: ApprovalStatus.PENDING,
      from: filters.dateRange[0],
      to: filters.dateRange[1],
      skip: paginationState.currentPage,
    });
  }

  async function actionHandler(type: string, record: any) {
    console.log(record);
    debugger
    // await rateCardApprovalService?.rateCardApproveUpdate(approvalPayload)
  }

  async function downloadCSVFile(record: any) {
    try {
      const res: any = await rateCardApprovalService.getModifiedSkusRateCard(
        record.id
      );
      const result = res?.data?.modifiedRateCardSkus || [];
      if (!result || result.length === 0) {
        message.warn("No data to export", 2);
        return;
      }
      // Extract headers from object keys
      const headers = Object.keys(result[0]);
      // Convert to CSV rows
      const rows = result.map((row: any) =>
        headers
          .map((h) => `"${(row[h] ?? "").toString().replace(/"/g, '""')}"`)
          .join(",")
      );
      // Build CSV string
      const csvContent = [headers.join(","), ...rows].join("\n");
      // Create Blob for CSV file
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      // Trigger download
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `modified_skus_${record.id}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      // Release memory
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading CSV:", error);
      message.error("Error while downloading...", 2);
    }
  }

  const columnsList: TableProps<any>["columns"] = [
    {
      key: "id",
      title: "S.No",
      dataIndex: "id",
      render(value, record, index) {
        return <div className="w-8">{index + 1}</div>;
      },
      fixed: "left",
    },
    {
      key: "rateCardName",
      title: "Ratecard Name",
      dataIndex: "rateCardName",
      render(value, record, index) {
        return <div className="w-28">{value || "--"}</div>;
      },
      fixed: "left",
    },
    {
      key: "effectiveFrom",
      title: "Effective From",
      dataIndex: "effectiveFrom",
      render(value, record, index) {
        return (
          <div className="w-24">{formatUnixToDDMMYYYY(value) || "--"}</div>
        );
      },
    },
    {
      key: "effectiveTo",
      title: "Effective To",
      dataIndex: "effectiveTo",
      render(value, record, index) {
        return (
          <div className="w-24">{formatUnixToDDMMYYYY(value) || "--"}</div>
        );
      },
    },
    {
      key: "status",
      title: "Status",
      dataIndex: "status",
      render(value, record, index) {
        return <StatusBadge status={value} />;
      },
    },
    {
      key: "requestType",
      title: "Request Type",
      dataIndex: "requestType",
      render(value, record, index) {
        return (
          <div className="w-24">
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
        switch (record.status) {
          case ApprovalStatus.REJECTED:
          case ApprovalStatus.APPROVED:
            return <StatusBadge status={record.status} />;
          case ApprovalStatus.PENDING:
            return (
              <div className="flex w-80 gap-2">
                <Popconfirm
                  title="Are you sure you want to Approve?"
                  icon={<CheckIcon width={20} height={20} color="#19b95eff" />}
                  onConfirm={() => actionHandler(ApprovalStatus.APPROVED, record)}
                  okText="Yes"
                  cancelText="No"
                >
                  <Button
                    icon={<CheckIcon width={20} height={20} />}
                    className="flex items-center gap-1 rounded-full text-white bg-blue-500 border-none"
                  >
                    Approve
                  </Button>
                </Popconfirm>
                <Popconfirm
                  title="Are you sure you want to Reject?"
                  onConfirm={() => actionHandler(ApprovalStatus.REJECTED, record)}
                  okText="Yes"
                  cancelText="No"
                >
                  <Button
                    icon={<XIcon width={20} height={20} />}
                    onClick={() => actionHandler(ApprovalStatus.APPROVED, record)}
                    className="flex items-center gap-1 rounded-full text-white bg-red-500 border-none"
                  >
                    Reject
                  </Button>
                </Popconfirm>
                <Button
                  icon={<DownloadIcon width={20} height={20} />}
                  onClick={() => downloadCSVFile(record)}
                  className="flex items-center gap-1 rounded-full text-white bg-green-500 border-none"
                >
                  Download CSV
                </Button>
              </div>
            );
          default:
            return <div></div>;
        }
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
          placeholder="Select Approval Status"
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
    const { dateRange, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page,
        from: dateRange[0],
        to: dateRange[1],
        status: selectType,
      };
    } else {
      payload = {
        skip: page,
        limit: pageSize,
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
    <DataTable
      title={title}
      footer={footer}
      loading={loading}
      rowKey={(item: any) => `${item.id}`}
      columns={columnsList}
      dataSource={tableData}
      emptyText="No Data Found"
      scrollY={window.innerHeight - 340}
      styles={{ height: "calc(100vh - 126px)" }}
    />
  );
};

export default RateCardApprovalDashboard;
