// /* eslint-disable react-hooks/rules-of-hooks */
// import "react-tabs/style/react-tabs.css";
// import Loader from "../Billing/Loader";
// import Select from "react-select";
// import { useForm, Controller } from "react-hook-form";
// import iamService from "../../services/iam.service";
// import masterApprovalService from "../../services/master-approvals.service";
// import {
//   BILL_TYPE,
//   PAYMENT_MODES,
//   PAYMENT_MODES_RESPONSE,
//   PREFERENCE_TYPES,
//   RECEIPT_TYPE,
// } from "../../constants";
// import { DatePicker, Button } from "antd";
// import moment from "moment";
// import "antd/dist/antd.css";
// import React, { useEffect, useState, useRef } from "react";
// import usersService from "../../services/users.service";
// import { useAppSelector } from "../../redux/hooks";
// import Pagination from "../Billing/Pagination";
// import Fuse from "fuse.js";
// import { saveAs } from "file-saver";
// import ordersService from "../../services/orders.service";
// import {
//   MedexOrdertransactionType,
//   OrderStatistics,
// } from "../../models/MedexOrder";
// import { dateNew } from "../Billing/ReUsableFunctions";
// const { RangePicker } = DatePicker;
// import "moment-timezone";
// import { disableFutureDates } from "../../utilities/commons";

// const ReportDashboards = (tableId: any) => {
//   const {
//     handleSubmit,
//     control,
//     getValues,
//     reset,
//     formState: { errors },
//   } = useForm();

//   const loggedInUser: any = useAppSelector(
//     (state: any) => state.loggedInUserInfo
//   );
//   const selectInputRef: any = useRef();

//   const [reportTypes, setReportType] = useState<any>([]);
//   const [selectedReportType, setSelectedReportType] = useState<any>();
//   const [allListOfReportCategory, setAllListOfReportCategory] = useState<any>(
//     []
//   );
//   const [resourceNameList, setResourceList] = useState<any>([]);
//   const [tempCat, setTempCat] = useState<any>();
//   const [totalPaymentAmount, setTotalPaymentAmount] = useState<any>();
//   const [
//     selectedReportTypeForTabledata,
//     setSelectedReportCategoryForTableData,
//   ] = useState<any>();
//   const [reportTemplateColumns, setReportTemplateColumns] = useState<any>([]);
//   const [modeOfPayment, setModeOfPayment] = useState<any>("");
//   let [totalAmountTotal, setTotalAmountTotal] = useState<any>();
//   const [userListForResourceName, setUserListForResourceName] = useState<any>();
//   const [tempFilterDataByPaymentMode, setTempFilterDataByPaymentMode] =
//     useState<any>();
//   const [tableDataForMapping, setTableDataForMapping] = useState<any>([]);
//   const [beforeTableData, setBeforeTableData] = useState([]);
//   const [loading, setLoading] = useState<any>(false);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [data, setData] = useState<any>([]);
//   const [exportButtonDisable, setExportButtonDisable] = useState(false);
//   const [paymentMethodWiseData, setPaymentMethodWiseData] = useState<any>();
//   const [tableDataHidden, setTableDataHidden] = useState<any>(false);
//   const [cancelledBill, setCancelledBill] = useState([]);
//   const [postPerPage, setPostPerPage] = useState(8);
//   const [myTransactions, setMyTransactions] = useState<boolean>(true);
//   // const [tableId, setTableId] = useState('billChargeId');
//   const DEFAULT_DATE_RANGE: any = [
//     moment.tz("Asia/Kolkata").startOf("day"),
//     moment.tz("Asia/Kolkata").endOf("day"),
//   ];
//   const [disablePrevious, setDisablePrevious] = useState(false);
//   const [disableNext, setDisableNext] = useState(false);
//   const [openCalendar, setOpenCalendar] = useState<boolean>(false);
//   const [selectedReport, setSelectedReport] = useState<any>("");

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
//   // console.log("dateFiltersdateFilters1", dateFilters)

//   const [patientName, setPatientName] = useState("");
//   const [selectedDateRanges, setSelectedDateRanges] =
//     useState<any>(DEFAULT_DATE_RANGE);

//   const [reportTypeSelectedValue, setReportTypeSelectedValue] =
//     useState<any>("");
//   const [selectedReportCategoryValue, setSelectedReportCategoryValue] =
//     useState<any>();
//   const [getPreferanceRole, setPreferanceRole] = useState<any>();
//   let indexOfLastPost = currentPage * postPerPage;
//   let indexOfFirstPost = indexOfLastPost - postPerPage;
//   let currentPostInPage = beforeTableData?.slice(
//     indexOfFirstPost,
//     indexOfLastPost
//   );
//   const userPreferences: any = useAppSelector(
//     (state: any) => state.preferences
//   );

//   const getPreferanceListForReport = async () => {
//     let preferanceExist: any = await iamService.getPreferences();
//     let preferneces = userPreferences?.find(
//       (AllScopes: any) =>
//         AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
//     );
//     // console.log("preferneces", preferneces)
//     setPreferanceRole(preferneces);
//     // console.log("preferanceExist", preferneces, preferneces?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole)

//     const objData = preferanceExist?.data?.preferences?.filter(
//       (report: any) =>
//         report?.preferenceType === PREFERENCE_TYPES?.REPORT_TEMPLATES
//     );
//     objData.filter((item: any) => {
//       setReportType(item?.preferenceInfo?.templates);
//     });

//     let allListOfReportCategory: any =
//       await masterApprovalService.getReportCategoryList();

//     const unique = Array.from(
//       new Set(
//         allListOfReportCategory?.data?.reportTemplateList?.map(
//           (item: any) => item.reportTemplateCategory
//         )
//       )
//     );

//     var modifiedCategories = unique.map((category: any) =>
//       category.replace(/_/g, " ")
//     );

//     var CategoryList: any = [];
//     modifiedCategories.forEach(function (element) {
//       CategoryList.push({ label: element, value: element });
//     });
//     // setAllListOfReportCategory(CategoryList)
//     // console.log("CategoryList", CategoryList)
//     setAllListOfReportCategory(CategoryList);
//     setTempCat(allListOfReportCategory?.data?.reportTemplateList);
//   };

//   const onDateChange = (dates: any, dateStrings: any) => {
//     setSelectedDateRanges(dates);
//     if (!dates) {
//       setOpenCalendar(false);
//       setDateFilters({});
//     }

//     setBeforeTableData([]);
//     setSelectedReportCategoryValue([]);
//     setReportTypeSelectedValue([]);
//     setModeOfPayment("");
//     setPatientName("");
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
//   // console.log("dateFilters", dateFilters)

//   const addDateFilter = () => {
//     const dates = selectedDateRanges;
//     if (dates && dates.length === 2) {
//       // console.log({from : dates[0].startOf("day"), to: dates[1].endOf("day")})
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
//       // console.log("dateFilters", dateFilters)
//     } else {
//       setDateFilters({});
//     }
//     setOpenCalendar(false);
//     setTableDataHidden(true);
//   };

//   const clearFilter = () => {
//     setPatientName("");
//     setModeOfPayment("");
//     setBeforeTableData([]);
//     setSelectedReportCategoryValue("");
//     // setTableDataClear(true);
//     setReportTypeSelectedValue("");
//     setSelectedReportType(null);
//     setAllListOfReportCategory("");
//     setDateFilters({
//       from: moment
//         .tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata")
//         .startOf("day")
//         .unix(), //DEFAULT_DATE_RANGE[0].unix(),
//       to: moment
//         .tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata")
//         .endOf("day")
//         .unix(), //DEFAULT_DATE_RANGE[1].unix(),
//     });
//     setSelectedDateRanges(DEFAULT_DATE_RANGE);
//   };

//   const paginate = (pageNumber: number) => {
//     setCurrentPage(pageNumber),
//       setDisablePrevious(false),
//       setDisableNext(false),
//       pageNumber * postPerPage >= beforeTableData?.length
//         ? setDisableNext(true)
//         : setDisableNext(false),
//       pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
//   };

//   const paginationOrder = (e: any) => {
//     let val = e.target.value;
//     setPostPerPage(val);
//   };

//   const getListOfAllTypesOfTemplates = async (e: any) => {
//     setBeforeTableData([]);
//     setReportTypeSelectedValue([]);

//     setReportTemplateColumns("");
//     setSelectedReportCategoryForTableData("");
//     setSelectedReportCategoryValue(e?.target?.value);
//     let schema: any;
//     let testArr: any = [];
//     tempCat?.map((res: any) => {
//       schema = {
//         reportTemplateType: res?.reportTemplateType.replace(/_/g, " "),
//         reportTemplateId: res?.reportTemplateId,
//         reportTemplateColumns: res?.reportTemplateColumns,
//         reportTemplateName: res?.reportTemplateName,
//         reportTemplateCategory: res?.reportTemplateCategory.replace(/_/g, " "),
//       };
//       testArr.push(schema);
//     });
//     const report = testArr?.filter(
//       (res: any) => res?.reportTemplateCategory.replace(/_/g, " ") === e.value
//     );

//     setSelectedReportType(report);
//   };

//   const filterDataByResourceName = (e: any) => {
//     setUserListForResourceName(e.target.value);

//     if (Array.isArray(tableDataForMapping?.[0])) {
//       const filteredItems: any = tableDataForMapping?.[0].filter(
//         (item) => item.resourceName === e?.target?.value
//       );
//       setBeforeTableData(filteredItems);
//     } else if (Array.isArray(tableDataForMapping)) {
//       const filteredItems: any = tableDataForMapping?.filter(
//         (item) => item.resourceName === e?.target?.value
//       );
//       setBeforeTableData(filteredItems);
//     } else {
//       // alert("hhhhh")
//       const filteredItems: any = tableDataForMapping?.filter(
//         (item: any) =>
//           item?.metaInfo?.user_metadata?.fullName === e?.target?.value
//       );
//       setBeforeTableData(filteredItems);
//     }
//   };

//   // console.log("datahjbdvdhvhvbdvbvbvdbdvdvbdvhjdvbjdvh", data)

//   const generatePDFForDayBook = () => {
//     const table: any = document.getElementById(tableId);
//     const tableClone = table.cloneNode(true);
//     const dateFrom = dateNew(dateFilters?.from);
//     const dateTo = dateNew(dateFilters?.to);
//     const TotalCollectionPerUser = 0;
//     const paymentMethodSummary = calculatePaymentMethodSummary(data);

//     let html = `<html>
//     <head>
//     <title>Daybook Report</title>
//       <style>
//       .header {
//         border-bottom: 1px solid black;
//         padding-bottom: 10px;
//       }

//       table {
//         width: 100%;
//       }

//       th, td {
//         text-align: left;
//         padding: 8px;

//       }

//       th {
//         background-color: #f2f2f2;
//       }

//       tr:nth-child(even) {
//         background-color: #f2f2f2;
//       }

//       .grand-total-row {
//         font-weight: bold;

//       }

//       .heading-row {
//         background-color: #f1f1f1;
//         font-weight: bold;

//         padding: 5px;
//       }
//       .page-break {
//         page-break-before: always;
//       }
//       table {

//         width: 100%;
//       }

//       th, td {
//         text-align: left;
//         padding: 8px;
//       }

//       th {
//         background-color: #f2f2f2;
//       }

//       tfoot {
//         display: table-row-group;
//       }

//       thead {
//         display: table-header-group;
//       }

//       </style>

//     </head>

//     <body>
//     <div class="header">
//     <h2>
//       <center>${selectedReport?.includes("Pharmacy") ? `Pharmacy`: ''}Collection Report From <b>${moment
//         .unix(dateFilters?.from)
//         .format("DD-MM-YYYY, HH:mm:ss")}</b> to <b>${moment
//           .unix(dateFilters?.to)
//           .format("DD-MM-YYYY, HH:mm:ss")}</b> for ${loggedInUser?.decodedTokenInfo?.facility?.facilityName
//       } Billing Counters</center>
//     </h2>
//   </div>
//   <div>${createPaymentMethodSummaryTable(paymentMethodSummary)}</div>`;

//     const groupedPayments: any = new Map();

//     data?.forEach((payment: any) => {
//       const resourceName = payment.resourceName;
//       const userName = payment?.userName;
//       const paymentMethod = payment.paymentMethod;
//       // console.log("userNameuserNameuserNameuserNameuserNameuserName", payment, userName, paymentMethod)
//       const key = `${resourceName}-${paymentMethod}-${userName}`;

//       if (!groupedPayments.has(key)) {
//         groupedPayments.set(key, []);
//       }

//       groupedPayments.get(key).push(payment);
//     });
//     // console.log("groupedPayments", groupedPayments)
//     html += `

// <div style="page-break-inside: auto;" >
//   <h3 style="page-break-inside: auto;"><u>User Collection Details</u></h3>
// `;

//     let allResourncesArray: any = [];
//     let totalAmount = 0;

//     if (allResourncesArray?.length > 0) {
//       for (const objResources of allResourncesArray) {
//         // console.log(objResources, "allResourncesArray-2111");
//         for (const paymentMethod of objResources?.paymentMethod) {
//           if (paymentMethod != null) {
//             for (const payment of paymentMethod.payments) {
//               if (payment.type !== "debit" && payment.receiptAmount !== null) {
//                 totalAmount += payment.receiptAmount / 100;
//               } else if (
//                 payment.type === "debit" &&
//                 payment.receiptAmount !== null
//               ) {
//                 totalAmount -= payment.receiptAmount / 100;
//               }
//             }
//           }
//         }
//       }
//     }

//     // console.log("Total Amount:", totalAmount);

//     let grandTotalAmount = 0;
//     let billReceiptsHtml = "";
//     let billRefundsHtml = "";
//     let userWiseGrandTotalAmount = 0;
//     let userWiseDebitGrandTotalAmount = 0;
//     userWiseDebitGrandTotalAmount = 0;
//     userWiseGrandTotalAmount = 0;
//     let creditPaymentsForResource: any = [];
//     const distinctResourceNamesForCredit: any = []; // Create an array to store distinct resource names
//     groupedPayments?.forEach((payments: any, key: any) => {
//       const [resourceName, paymentMethod, userName] = key.split("-");

//       if (!distinctResourceNamesForCredit.includes(resourceName)) {
//         distinctResourceNamesForCredit.push(resourceName); // Add the distinct resourceName to the array
//       }
//     });

//     for (const resourceData of distinctResourceNamesForCredit) {
//       const creditPayments = Array.from(groupedPayments.values()).flatMap(
//         (payments: any) =>
//           payments
//             .filter(
//               (objData: any) =>
//                 objData.resourceName === resourceData &&
//                 objData.type !== "debit"
//             )
//             .map((payment: any) => {
//               return {
//                 ...payment,
//                 userName: payment.userName || undefined,
//               };
//             })
//       );
//       creditPaymentsForResource = creditPayments;

//       const distinctResourceNamesByPaymentMethodForCredit: any = [];

//       creditPayments?.forEach((payments) => {
//         if (
//           !distinctResourceNamesByPaymentMethodForCredit.includes(
//             payments?.paymentMethod
//           )
//         ) {
//           distinctResourceNamesByPaymentMethodForCredit.push(
//             payments?.paymentMethod
//           );
//         }
//       });

//       let paymentMethods = "";
//       let paymentsByMethod: any = "";
//       userWiseDebitGrandTotalAmount = 0;

//       distinctResourceNamesByPaymentMethodForCredit.forEach(
//         (paymentMethod: any) => {
//           paymentsByMethod = creditPayments?.filter(
//             (objData) => objData.paymentMethod === paymentMethod
//           );
//           if (paymentsByMethod.length > 0) {
//             billReceiptsHtml += createBillTableHtml(
//               paymentsByMethod,
//               resourceData,
//               paymentMethod,
//               paymentsByMethod[0].userName,
//               false
//             );
//           }
//         }
//       );
//       userWiseGrandTotalAmount = creditPayments?.reduce(
//         (sum: any, item: any) => sum + (item?.receiptAmount / 100 || 0),
//         0
//       );

//       if (userWiseGrandTotalAmount > 0) {
//         billReceiptsHtml += `
//         <div style="text-align: right; padding-right: 10px; font-weight: bold;margin-top: 20px;">
//            Credit Total Collection for user ${paymentsByMethod[0].userName === "undefined"
//             ? "Not Available"
//             : paymentsByMethod[0].userName
//           } (${resourceData})
//             ${isFloat(Number(userWiseGrandTotalAmount))
//             ? Number(userWiseGrandTotalAmount).toFixed(2)
//             : Number(userWiseGrandTotalAmount) + ".00"
//           }
//             <hr></hr>
//         </div>
//       `;
//       }
//     }

//     const distinctResourceNames: any = []; // Create an array to store distinct resource names
//     groupedPayments?.forEach((payments: any, key: any) => {
//       const [resourceName, paymentMethod, userName] = key.split("-");

//       if (!distinctResourceNames.includes(resourceName)) {
//         distinctResourceNames.push(resourceName); // Add the distinct resourceName to the array
//       }
//     });

//     for (const resourceData of distinctResourceNames) {
//       const debitPayments = Array.from(groupedPayments.values()).flatMap(
//         (payments: any) =>
//           payments?.filter(
//             (objData: any) =>
//               objData?.resourceName === resourceData &&
//               objData?.type === "debit"
//           )
//       );

//       const distinctResourceNamesByPaymentMethod: any = [];

//       debitPayments.forEach((payments) => {
//         if (
//           !distinctResourceNamesByPaymentMethod.includes(
//             payments?.paymentMethod
//           )
//         ) {
//           distinctResourceNamesByPaymentMethod.push(payments?.paymentMethod);
//         }
//       });

//       let paymentMethods = "";
//       let paymentsByMethod: any = "";
//       userWiseDebitGrandTotalAmount = 0;
//       distinctResourceNamesByPaymentMethod.forEach((paymentMethod: any) => {
//         paymentsByMethod = debitPayments.filter(
//           (objData) => objData.paymentMethod === paymentMethod
//         );

//         if (paymentsByMethod.length > 0) {
//           billRefundsHtml += createBillTableHtml(
//             paymentsByMethod,
//             resourceData,
//             paymentMethod,
//             paymentsByMethod[0].userName,
//             true
//           );
//         }
//       });
//       userWiseDebitGrandTotalAmount = debitPayments?.reduce(
//         (sum: any, item: any) => sum + (item.receiptAmount / 100 || 0),
//         0
//       );
//       let totalCollection;
//       if (userWiseDebitGrandTotalAmount > 0) {
//         billRefundsHtml += `
//       <div style="text-align: right; padding-right: 10px; font-weight: bold; margin-top: 20px;">

//           Debit Total Collection for user ${paymentsByMethod[0].userName === "undefined"
//             ? "Not Available"
//             : paymentsByMethod[0].userName
//           } (${resourceData})
//           -${isFloat(Number(userWiseDebitGrandTotalAmount))
//             ? Number(userWiseDebitGrandTotalAmount).toFixed(2)
//             : Number(userWiseDebitGrandTotalAmount) + ".00"
//           }
//           <hr></hr>

//       </div>
//     `;
//       }
//       let userWiseTotal: any = {};

//       // Iterate through all payments and calculate the total amount for each user
//       groupedPayments.forEach((payments: any) => {
//         payments.forEach((payment: any) => {
//           const { userName, receiptAmount, type } = payment;
//           if (!userWiseTotal[userName]) {
//             userWiseTotal[userName] = 0;
//           }
//           // If payment type is "debit," deduct the amount; otherwise, add it
//           if (type === "debit") {
//             userWiseTotal[userName] -= receiptAmount / 100 || 0;
//           } else {
//             userWiseTotal[userName] += receiptAmount / 100 || 0;
//           }
//         });
//       });
//       // for (const userName in userWiseTotal) {
//       if (userWiseTotal?.hasOwnProperty(paymentsByMethod[0]?.userName)) {
//         billRefundsHtml += `
//           <div style="text-align: right; padding-right: 10px">
//               <h3>
//                   Grand Total Collection for user ${paymentsByMethod[0]?.userName
//           }:
//                   <b>${userWiseTotal[paymentsByMethod[0]?.userName].toFixed(
//             2
//           )}</b>
//                   <hr>
//               </h3>
//           </div>
//       `;
//       }
//       // }
//     }

//     // Display bill receipts first, followed by bill refunds
//     html += billReceiptsHtml + billRefundsHtml;

//     function createBillTableHtml(
//       payments: any[],
//       resourceName: string,
//       paymentMethod: string,
//       userName: string,
//       isBillRefund: boolean
//     ): string {
//       let totalReceiptAmount = 0;
//       let totalReceiptAmountDebit = 0;
//       let html = `
//     <div>
//       <p style="page-break-inside: auto;">User Name: <b>${userName === "undefined" ? "Not Available" : userName
//         }(${resourceName})</b></p>
//     `;

//       html += `
//     <div style="page-break-inside: auto;">
//       <table>
//         <thead>
//           <tr>
//             <div>
//               <p>Payment Mode: <b>${getPaymentModeLabel(paymentMethod)}</b></p>
//             </div>
//             <div>
//               <p><b>${isBillRefund &&
//           paymentMethod !== PAYMENT_MODES_RESPONSE?.DEPOSITSERVICE
//           ? "Bill Refunds"
//           : isBillRefund &&
//             paymentMethod === PAYMENT_MODES_RESPONSE?.DEPOSITSERVICE
//             ? "Bill Adjust"
//             : "Bill Receipts"
//         }</b></p>
//             </div>
//           </tr>
//           <tr>
//             <th>Payment</th>
//             <th>Receipt No.</th>
//             <th>Type</th>
//             <th>MR No</th>
//             <th>Bill No.</th>
//             <th>Patient Name</th>
//             <th>Receipt Amount</th>
//           </tr>
//         </thead>
//         <tbody>
//   `;

//       payments?.map((payment: any) => {
//         html += `
//         <tr >
//         <td>${formatPaymentDate(payment.paymentDate)}</td>
//         <td>${payment.receiptNumber ? payment.receiptNumber : "--"}</td>
//         <td>${getReceiptTypeLabel(payment.type)}</td>
//         <td>${payment.uhid}</td>
//         <td><center>${payment.billNumber ? payment.billNumber : "--"
//           }</center></td>
//         <td>${payment.patientName}</td>
//         <td>${payment.type === "Debit" ? "-" : ""}${formatReceiptAmount(
//             payment.receiptAmount / 100
//           )}</td>
//         </tr>
//       `;
//         if (!isBillRefund) {
//           totalReceiptAmount += payment.receiptAmount / 100;
//         } else {
//           totalReceiptAmountDebit += payment.receiptAmount / 100;
//         }
//         // }
//       });

//       const resourceTotal = totalReceiptAmount - totalReceiptAmountDebit;
//       grandTotalAmount += resourceTotal;
//       userWiseGrandTotalAmount = userWiseGrandTotalAmount + totalReceiptAmount;
//       userWiseDebitGrandTotalAmount =
//         userWiseDebitGrandTotalAmount + totalReceiptAmountDebit;
//       html += `
//         </tbody>
//         <tfoot>
//         </tfoot>
//       </table>
//       <div style=" text-align: right; padding-right: 10px;">
//       <hr></hr>
//       Sub-total: (${userName === "undefined" ? "Not Available" : userName
//         } (${resourceName}), ${getPaymentModeLabel(paymentMethod)} Bill ${isBillRefund ? "Refund" : "Receipt"
//         })
//       <b>${formatReceiptAmount(
//           isBillRefund
//             ? -Number(totalReceiptAmountDebit)
//             : Number(totalReceiptAmount)
//         )}</b>
//       <hr></hr>
//       </div>

//     </div>
//   `;

//       return html;
//     }

//     function formatPaymentDate(date: any): string {
//       return date
//         ? /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(date)
//           ? new Date(date).toLocaleString()
//           : new Date(date * 1000).toLocaleString()
//         : "--";
//     }

//     function formatReceiptAmount(amount: number): string {
//       return isFloat(Number(amount))
//         ? Number(amount).toFixed(2)
//         : Number(amount) + ".00";
//     }

//     function getPaymentModeLabel(paymentMethod: any) {
//       switch (paymentMethod) {
//         case PAYMENT_MODES_RESPONSE.GPAY:
//           return PAYMENT_MODES.GPAY;
//         case PAYMENT_MODES_RESPONSE.PINELABS:
//           return PAYMENT_MODES.PINELABS;
//         case PAYMENT_MODES_RESPONSE.UPI:
//           return PAYMENT_MODES.UPI;
//         case PAYMENT_MODES_RESPONSE.PAYTM:
//           return PAYMENT_MODES.PAYTM;
//         case PAYMENT_MODES_RESPONSE.CREDIT_CARD:
//           return PAYMENT_MODES.CREDIT_CARD;
//         case PAYMENT_MODES_RESPONSE.DEBIT_CARD:
//           return PAYMENT_MODES.DEBIT_CARD;
//         case PAYMENT_MODES_RESPONSE.REFUND:
//           return PAYMENT_MODES.DEPOSIT;
//         case PAYMENT_MODES_RESPONSE.NEFT:
//           return PAYMENT_MODES.NEFT;
//         case PAYMENT_MODES_RESPONSE.PATIENTFINANCE:
//           return PAYMENT_MODES.PATIENTFINANCE;
//         case PAYMENT_MODES_RESPONSE.DEPOSIT:
//           return PAYMENT_MODES.DEPOSIT;
//         case PAYMENT_MODES_RESPONSE.NETBANKING:
//           return PAYMENT_MODES.NETBANKING;
//         case PAYMENT_MODES_RESPONSE.LOYALTYPOINT:
//           return PAYMENT_MODES.LOYALTYPOINT;
//         case PAYMENT_MODES_RESPONSE.CARD:
//           return PAYMENT_MODES.CARD;
//         case PAYMENT_MODES_RESPONSE.MEDEX_WALLET:
//           return PAYMENT_MODES.MEDEX_WALLET;
//         case PAYMENT_MODES_RESPONSE.DEPOSITSERVICE:
//           return PAYMENT_MODES.DEPOSITSERVICE;
//         case PAYMENT_MODES_RESPONSE.Bill_Credit:
//           return PAYMENT_MODES.Bill_Credit;
//         case PAYMENT_MODES_RESPONSE.DEPOSIT_Credit:
//           return PAYMENT_MODES.DEPOSIT_Credit;
//         case PAYMENT_MODES_RESPONSE.SELF_REFUND:
//           return PAYMENT_MODES.SELF_REFUND;
//         case PAYMENT_MODES_RESPONSE.RAZORPAY:
//           return PAYMENT_MODES.RAZORPAY;
//         case PAYMENT_MODES_RESPONSE.BAJAJFINANCE:
//           return PAYMENT_MODES.BAJAJFINANCE;
//         case PAYMENT_MODES_RESPONSE.EARLYFINANCE:
//           return PAYMENT_MODES.EARLYFINANCE;
//         case PAYMENT_MODES_RESPONSE.UPIPAYMENT:
//           return PAYMENT_MODES.UPIPAYMENT;
//         case PAYMENT_MODES_RESPONSE.PAYMENT_GATEWAY:
//           return PAYMENT_MODES.PAYMENT_GATEWAY;
//         default:
//           return paymentMethod;
//       }
//     }

//     function getReceiptTypeLabel(type: string): string {
//       switch (type) {
//         case BILL_TYPE?.CASH_PARTIAL_PAYMENT:
//           return RECEIPT_TYPE?.CASH_PARTIAL_PAYMENT;
//         case BILL_TYPE?.CASH_FULL_PAYMENT:
//           return RECEIPT_TYPE?.CASH_FULL_PAYMENT;
//         case BILL_TYPE?.SPONSOR_BILL_INVOICE:
//           return RECEIPT_TYPE?.SPONSOR_BILL_INVOICE;
//         case BILL_TYPE?.CREDIT:
//           return RECEIPT_TYPE?.DEPOSIT_CREDIT;
//         case BILL_TYPE?.DEBIT:
//           return RECEIPT_TYPE?.DEPOSIT_DEBIT;
//         case BILL_TYPE?.CREDITED:
//           return RECEIPT_TYPE?.CREDITED;
//         default:
//           return "--";
//       }
//     }

//     html += `
//     </body>
//   </html>
// `;

//     const win: any = window.open("", "_blank");
//     win.document.open();
//     win.document.write(html);
//     win.document.close();

//     win.onload = () => {
//       win.print();
//       win.onafterprint = () => {
//         win.close();
//       };
//     };
//   };

//   function calculatePaymentMethodSummary(data: any) {
//     const summary: any = {};

//     data.forEach((payment: any) => {
//       // console.log("payment`111111111", payment)
//       const paymentMethod = payment.paymentMethod;
//       const resourceName = payment.resourceName;
//       const type = payment.type === BILL_TYPE.DEBIT ? "Debit" : "Credit";
//       const userName = payment.userName; // Extract the userName from the payment object

//       if (!summary[type]) {
//         summary[type] = {};
//       }

//       if (!summary[type][resourceName]) {
//         summary[type][resourceName] = {};
//       }

//       if (!summary[type][resourceName][paymentMethod]) {
//         summary[type][resourceName][paymentMethod] = {
//           totalAmount: 0,
//           userName: userName, // Store the userName
//         };
//       }

//       summary[type][resourceName][paymentMethod].totalAmount += Number(
//         payment.receiptAmount
//       );
//     });

//     return summary;
//   }

//   function createPaymentMethodSummaryTable(summary: any) {
//     let html = `<div>
//     <h3><u>User Collection Summary</u></h3>
//     <table style="border: 1px solid black; border-collapse: collapse;">
//       <thead>
//         <tr>
//           <th style="border: 1px solid black; border-collapse: collapse;">UserName`;

//     const paymentMethodsSet: any = new Set(); // Store unique payment methods
//     const paymentMethodDifferences: any = {}; // Store payment method differences

//     const paymentModesMapping: any = {
//       [PAYMENT_MODES_RESPONSE?.LOYALTYPOINT]: PAYMENT_MODES?.LOYALTYPOINT,
//       [PAYMENT_MODES_RESPONSE?.NETBANKING]: PAYMENT_MODES?.NETBANKING,
//       [PAYMENT_MODES_RESPONSE?.PHONEPE]: PAYMENT_MODES?.PHONEPE,
//       [PAYMENT_MODES_RESPONSE?.GPAY]: PAYMENT_MODES?.GPAY,
//       [PAYMENT_MODES_RESPONSE?.PINELABS]: PAYMENT_MODES?.PINELABS,
//       [PAYMENT_MODES_RESPONSE?.UPI]: PAYMENT_MODES?.UPI,
//       [PAYMENT_MODES_RESPONSE?.MEDEX_WALLET]: PAYMENT_MODES?.MEDEX_WALLET,
//       [PAYMENT_MODES_RESPONSE?.CREDIT_CARD]: PAYMENT_MODES?.CREDIT_CARD,
//       [PAYMENT_MODES_RESPONSE?.DEBIT_CARD]: PAYMENT_MODES?.DEBIT_CARD,
//       [PAYMENT_MODES_RESPONSE?.REFUND]: PAYMENT_MODES?.DEPOSIT,
//       [PAYMENT_MODES_RESPONSE?.NEFT]: PAYMENT_MODES?.NEFT,
//       [PAYMENT_MODES_RESPONSE?.PAYTM]: PAYMENT_MODES?.PAYTM,
//       [PAYMENT_MODES_RESPONSE?.DEPOSIT]: PAYMENT_MODES?.DEPOSIT,
//       [PAYMENT_MODES_RESPONSE?.CARD]: PAYMENT_MODES?.CARD,
//       [PAYMENT_MODES_RESPONSE?.DEPOSITSERVICE]: PAYMENT_MODES?.DEPOSITSERVICE,
//       [PAYMENT_MODES_RESPONSE?.Bill_Credit]: PAYMENT_MODES?.Bill_Credit,
//       [PAYMENT_MODES_RESPONSE?.SELF_REFUND]: PAYMENT_MODES?.SELF_REFUND,
//       [PAYMENT_MODES_RESPONSE?.DEPOSIT_Credit]: PAYMENT_MODES?.DEPOSIT_Credit,
//       [PAYMENT_MODES_RESPONSE?.RAZORPAY]: PAYMENT_MODES?.RAZORPAY,
//       [PAYMENT_MODES_RESPONSE.BAJAJFINANCE]: PAYMENT_MODES?.BAJAJFINANCE,
//       [PAYMENT_MODES_RESPONSE.EARLYFINANCE]: PAYMENT_MODES?.EARLYFINANCE,
//       [PAYMENT_MODES_RESPONSE.UPIPAYMENT]: PAYMENT_MODES?.UPIPAYMENT,
//       [PAYMENT_MODES_RESPONSE.PAYMENT_GATEWAY]: PAYMENT_MODES?.PAYMENT_GATEWAY,
//     };

//     for (const type in summary) {
//       for (const resourceName in summary[type]) {
//         const resourceSummary = summary[type][resourceName];
//         const paymentMethods = Object.keys(resourceSummary);
//         paymentMethods.forEach((paymentMethod) => {
//           paymentMethodsSet.add(paymentMethod); // Store only paymentMethod as unique

//           if (!paymentMethodDifferences[paymentMethod]) {
//             paymentMethodDifferences[paymentMethod] = 0;
//           }

//           const totalAmount = resourceSummary[paymentMethod].totalAmount / 100;
//           const adjustedAmount =
//             type === "Debit" ? -Number(totalAmount) : Number(totalAmount);
//           paymentMethodDifferences[paymentMethod] += Number(adjustedAmount);
//         });
//       }
//     }
//     // console.log(paymentMethodDifferences, paymentMethodsSet,summary, "paymentMethodsSetpaymentMethodsSet");
//     paymentMethodsSet.forEach((paymentMethod: any) => {
//       const paymentMode = paymentModesMapping[paymentMethod] || paymentMethod;
//       html += `<th style="border: 1px solid black; border-collapse: collapse;">${paymentMode}</th>`;
//     });

//     html += `<th style="border: 1px solid black; border-collapse: collapse;">Total</th>`;
//     html += `<th style="border: 1px solid black; border-collapse: collapse;">Grand Total</th></tr>`;
//     html += `</thead>
//     <tbody>`;

//     let grandTotalMap: any = {};
//     let sumGrandTotal = 0;

//     //  for (const type in summary) {
//     for (const resourceName in summary["Credit"]) {
//       let typeTotal = 0; // Total amount for the current type
//       let resourceSummary = summary["Credit"]
//         ? summary["Credit"][resourceName]
//         : null;
//       let userName = resourceSummary
//         ? resourceSummary[Object.keys(resourceSummary)[0]].userName
//         : null; // Get userName for the current resourceName
//       let resourceSummary1 = summary["Debit"]
//         ? summary["Debit"][resourceName]
//         : null;

//       if (userName === null) {
//         userName = resourceSummary1
//           ? resourceSummary1[Object.keys(resourceSummary1)[0]].userName
//           : null;
//       }
//       if (resourceSummary1 !== null && resourceSummary1 !== undefined) {
//         html += `<tr><td rowspan="2" style=" border: 1px solid black; border-collapse: collapse;">${userName}(${resourceName})</td>`;
//       } else {
//         html += `<tr><td  style=" border: 1px solid black; border-collapse: collapse;">${userName}(${resourceName})</td>`;
//       }

//       let grandTotalValue = 0;
//       let resourceTotal = 0;

//       paymentMethodsSet.forEach((paymentMethod: any) => {
//         if (resourceSummary[paymentMethod]) {
//           const totalAmount = resourceSummary[paymentMethod].totalAmount / 100;
//           resourceTotal += totalAmount;
//           typeTotal += totalAmount;

//           const isDebit = false; //'Credit' === 'Debit';
//           const amountText = isFloat(Number(totalAmount))
//             ? Number(totalAmount).toFixed(2)
//             : `${Number(totalAmount)}.00`;

//           const cellValue = amountText;

//           html += `<td style="border: 1px solid black; border-collapse: collapse;">${isFloat(Number(cellValue))
//             ? Number(cellValue).toFixed(2)
//             : `${Number(cellValue)}.00`
//             }</td>`;
//         } else {
//           html += `<td style="border: 1px solid black; border-collapse: collapse;">0.00</td>`;
//         }
//       });

//       grandTotalMap[`${"Credit"}-${resourceName}`] = resourceTotal;

//       let totalTypeValue = isFloat(Number(resourceTotal))
//         ? Number(resourceTotal).toFixed(2)
//         : `${Number(resourceTotal)}.00`;
//       grandTotalValue = Number(totalTypeValue);
//       let totalCell = `<td style="  border: 1px solid black; border-collapse: collapse;">${isFloat(Number(totalTypeValue))
//         ? Number(totalTypeValue).toFixed(2)
//         : `${Number(totalTypeValue)}.00`
//         }</td>`;
//       html += totalCell;

//       if (resourceSummary1) {
//         let html1 = `<tr>`;
//         userName = resourceSummary1[Object.keys(resourceSummary)[0]]?.userName;
//         resourceTotal = 0;

//         paymentMethodsSet.forEach((paymentMethod: any) => {
//           if (resourceSummary1[paymentMethod]) {
//             const totalAmount =
//               resourceSummary1[paymentMethod].totalAmount / 100;
//             resourceTotal += totalAmount;
//             typeTotal += totalAmount;

//             const isDebit = false; //'Credit' === 'Debit';
//             const amountText = isFloat(Number(totalAmount))
//               ? Number(totalAmount).toFixed(2)
//               : `${Number(totalAmount)}.00`;

//             const cellValue = `-${amountText}`;

//             html1 += `<td style="border: 1px solid black; border-collapse: collapse;">${isFloat(Number(cellValue))
//               ? Number(cellValue).toFixed(2)
//               : `${Number(cellValue)}.00`
//               }</td>`;
//           } else {
//             html1 += `<td style="border: 1px solid black; border-collapse: collapse;">0.00</td>`;
//           }
//         });

//         grandTotalMap[`${"Debit"}-${resourceName}`] = isFloat(
//           Number(resourceTotal)
//         )
//           ? Number(resourceTotal).toFixed(2)
//           : `${Number(resourceTotal)}.00`;
//         totalTypeValue = isFloat(Number(resourceTotal))
//           ? Number(resourceTotal).toFixed(2)
//           : `${Number(resourceTotal)}.00`;

//         grandTotalValue = grandTotalValue - Number(totalTypeValue);
//         totalCell = `<td style=" border: 1px solid black; border-collapse: collapse;">-${isFloat(Number(totalTypeValue))
//           ? Number(totalTypeValue).toFixed(2)
//           : `${Number(totalTypeValue)}.00`
//           }</td>`;
//         html1 += totalCell;

//         html1 += `</tr>`;
//         let grandTotalCell: any;
//         if (resourceSummary1 !== null && resourceSummary1 !== undefined) {
//           grandTotalCell = `<td rowspan="2" style=" border: 1px solid black; border-collapse: collapse;">${isFloat(Number(grandTotalValue))
//             ? Number(grandTotalValue).toFixed(2)
//             : Number(grandTotalValue) + ".00"
//             }</td>`;
//         } else {
//           grandTotalCell = `<td style="border: 1px solid black; border-collapse: collapse;">${isFloat(Number(grandTotalValue))
//             ? Number(grandTotalValue).toFixed(2)
//             : Number(grandTotalValue) + ".00"
//             }</td>`;
//         }
//         sumGrandTotal = Number(sumGrandTotal) + Number(grandTotalValue);
//         html += grandTotalCell;
//         html += `</tr>` + html1;
//       } else {
//         let grandTotalCell: any;
//         if (resourceSummary1 !== null && resourceSummary1 !== undefined) {
//           grandTotalCell = `<td  rowspan="2" style="border: 1px solid black; border-collapse: collapse;">${isFloat(Number(grandTotalValue))
//             ? Number(grandTotalValue).toFixed(2)
//             : Number(grandTotalValue) + ".00"
//             }</td>`;
//         } else {
//           grandTotalCell = `<td style="border: 1px solid black; border-collapse: collapse;">${isFloat(Number(grandTotalValue))
//             ? Number(grandTotalValue).toFixed(2)
//             : Number(grandTotalValue) + ".00"
//             }</td>`;
//         }

//         sumGrandTotal = Number(sumGrandTotal) + Number(grandTotalValue);
//         html += grandTotalCell;
//         html += `</tr>`;
//       }
//     }
//     //  }

//     for (const resourceName in summary["Debit"]) {
//       let typeTotal = 0; // Total amount for the current type
//       let resourceSummary = summary["Credit"]
//         ? summary["Credit"][resourceName]
//         : null;
//       let userName = resourceSummary
//         ? resourceSummary[Object.keys(resourceSummary)[0]].userName
//         : null; // Get userName for the current resourceName
//       let resourceSummary1 = summary["Debit"]
//         ? summary["Debit"][resourceName]
//         : null;
//       if (!resourceSummary) {
//         if (userName === null) {
//           userName = resourceSummary1
//             ? resourceSummary1[Object.keys(resourceSummary1)[0]].userName
//             : null;
//         }
//         if (resourceSummary1 !== null && resourceSummary1 !== undefined) {
//           html += `<tr><td rowspan="2" style=" border: 1px solid black; border-collapse: collapse;">${userName}(${resourceName})</td>`;
//         } else {
//           html += `<tr><td  style=" border: 1px solid black; border-collapse: collapse;">${userName}(${resourceName})</td>`;
//         }

//         let grandTotalValue = 0;
//         let resourceTotal = 0;

//         paymentMethodsSet.forEach((paymentMethod: any) => {
//           if (resourceSummary) {
//             if (resourceSummary[paymentMethod]) {
//               const totalAmount =
//                 resourceSummary[paymentMethod].totalAmount / 100;
//               resourceTotal += totalAmount;
//               typeTotal += totalAmount;

//               const isDebit = false; //'Credit' === 'Debit';
//               const amountText = isFloat(Number(totalAmount))
//                 ? Number(totalAmount).toFixed(2)
//                 : `${Number(totalAmount)}.00`;

//               const cellValue = amountText;

//               html += `<td style="border: 1px solid black; border-collapse: collapse;">${isFloat(Number(cellValue))
//                 ? Number(cellValue).toFixed(2)
//                 : `${Number(cellValue)}.00`
//                 }</td>`;
//             } else {
//               html += `<td style="border: 1px solid black; border-collapse: collapse;">0.00</td>`;
//             }
//           } else {
//             html += `<td style="border: 1px solid black; border-collapse: collapse;">0.00</td>`;
//           }
//         });

//         grandTotalMap[`${"Credit"}-${resourceName}`] = resourceTotal;

//         let totalTypeValue = isFloat(Number(resourceTotal))
//           ? Number(resourceTotal).toFixed(2)
//           : `${Number(resourceTotal)}.00`;
//         grandTotalValue = Number(totalTypeValue);
//         let totalCell = `<td style="  border: 1px solid black; border-collapse: collapse;">${isFloat(Number(totalTypeValue))
//           ? Number(totalTypeValue).toFixed(2)
//           : `${Number(totalTypeValue)}.00`
//           }</td>`;
//         html += totalCell;

//         if (resourceSummary1) {
//           let html1 = `<tr>`;
//           userName =
//             resourceSummary1[
//               Object.keys(
//                 resourceSummary ? resourceSummary : resourceSummary1
//               )[0]
//             ]?.userName;
//           resourceTotal = 0;

//           paymentMethodsSet.forEach((paymentMethod: any) => {
//             if (resourceSummary1[paymentMethod]) {
//               const totalAmount =
//                 resourceSummary1[paymentMethod].totalAmount / 100;
//               resourceTotal += totalAmount;
//               typeTotal += totalAmount;

//               const isDebit = false; //'Credit' === 'Debit';
//               const amountText = isFloat(Number(totalAmount))
//                 ? Number(totalAmount).toFixed(2)
//                 : `${Number(totalAmount)}.00`;

//               const cellValue = `-${amountText}`;

//               html1 += `<td style="border: 1px solid black; border-collapse: collapse;">${isFloat(Number(cellValue))
//                 ? Number(cellValue).toFixed(2)
//                 : `${Number(cellValue)}.00`
//                 }</td>`;
//             } else {
//               html1 += `<td style="border: 1px solid black; border-collapse: collapse;">0.00</td>`;
//             }
//           });

//           grandTotalMap[`${"Debit"}-${resourceName}`] = isFloat(
//             Number(resourceTotal)
//           )
//             ? Number(resourceTotal).toFixed(2)
//             : `${Number(resourceTotal)}.00`;
//           totalTypeValue = isFloat(Number(resourceTotal))
//             ? Number(resourceTotal).toFixed(2)
//             : `${Number(resourceTotal)}.00`;

//           grandTotalValue = grandTotalValue - Number(totalTypeValue);
//           totalCell = `<td style=" border: 1px solid black; border-collapse: collapse;">-${isFloat(Number(totalTypeValue))
//             ? Number(totalTypeValue).toFixed(2)
//             : `${Number(totalTypeValue)}.00`
//             }</td>`;
//           html1 += totalCell;

//           html1 += `</tr>`;
//           let grandTotalCell: any;
//           if (resourceSummary1 !== null && resourceSummary1 !== undefined) {
//             grandTotalCell = `<td rowspan="2" style=" border: 1px solid black; border-collapse: collapse;">${isFloat(Number(grandTotalValue))
//               ? Number(grandTotalValue).toFixed(2)
//               : Number(grandTotalValue) + ".00"
//               }</td>`;
//           } else {
//             grandTotalCell = `<td style="border: 1px solid black; border-collapse: collapse;">${isFloat(Number(grandTotalValue))
//               ? Number(grandTotalValue).toFixed(2)
//               : Number(grandTotalValue) + ".00"
//               }</td>`;
//           }
//           sumGrandTotal = Number(sumGrandTotal) + Number(grandTotalValue);
//           html += grandTotalCell;
//           html += `</tr>` + html1;
//         } else {
//           let grandTotalCell: any;
//           if (resourceSummary1 !== null && resourceSummary1 !== undefined) {
//             grandTotalCell = `<td  rowspan="2" style="border: 1px solid black; border-collapse: collapse;">${isFloat(Number(grandTotalValue))
//               ? Number(grandTotalValue).toFixed(2)
//               : Number(grandTotalValue) + ".00"
//               }</td>`;
//           } else {
//             grandTotalCell = `<td style="border: 1px solid black; border-collapse: collapse;">${isFloat(Number(grandTotalValue))
//               ? Number(grandTotalValue).toFixed(2)
//               : Number(grandTotalValue) + ".00"
//               }</td>`;
//           }

//           sumGrandTotal = Number(sumGrandTotal) + Number(grandTotalValue);
//           html += grandTotalCell;
//           html += `</tr>`;
//         }
//       }
//     }

//     // Calculate and add the Difference row
//     html +=
//       '<tr><td style="border: 1px solid black; border-collapse: collapse;"><b>Total Username</b></td>';
//     paymentMethodsSet.forEach((paymentMethod: any) => {
//       const difference = paymentMethodDifferences[paymentMethod];
//       const formattedDifference = isFloat(Number(difference))
//         ? Number(difference).toFixed(2)
//         : Number(difference) + ".00";
//       html += `<td style="border: 1px solid black; border-collapse: collapse;">${formattedDifference}</td>`;
//     });

//     let totalCredit = 0;
//     let totalDebit = 0;

//     for (const key in grandTotalMap) {
//       if (key.startsWith("Credit-")) {
//         totalCredit += Number(grandTotalMap[key]);
//       } else if (key.startsWith("Debit-")) {
//         totalDebit += Number(grandTotalMap[key]);
//       }
//     }

//     // Calculate the difference between credit and debit
//     const sumTotal = Number(totalCredit) - Number(totalDebit);

//     const formattedSumTotal = isFloat(Number(sumTotal))
//       ? Number(sumTotal).toFixed(2)
//       : `${Number(sumTotal)}.00`;
//     html += `<td style="border: 1px solid black; border-collapse: collapse;">${formattedSumTotal}</td>`;
//     html += `<td style="border: 1px solid black; border-collapse: collapse;"><b>${isFloat(Number(sumGrandTotal))
//       ? Number(sumGrandTotal).toFixed(2)
//       : Number(sumGrandTotal) + ".00"
//       }</b></td></tr>`;

//     html += `</tbody>
//   </table>
//   </div>`;

//     return html;
//   }

//   const handleSelectReport = async (e: any) => {
//     setUserListForResourceName([]);
//     setReportTypeSelectedValue(e);
//     setLoading(true);
//     let selectedReport =
//     await masterApprovalService.getSelectedReportInputFields(
//       e.reportTemplateId
//     );
//     setReportTemplateColumns(
//       selectedReport?.data?.reportTemplate?.reportTemplateColumns
//     );
//     setSelectedReport(selectedReport?.data?.reportTemplate?.reportTemplateName);
//     let reportBody: any = {};
//     let reportTypeeeeee: any;
//     setSelectedReportCategoryForTableData(
//       selectedReport?.data?.reportTemplate?.reportTemplateType
//     );
//     //
//     // if (loggedInUser?.roles?.[0] === "facility_manager" || loggedInUser?.roles?.[0] === "fm" || loggedInUser?.roles?.[0] === "admin" ) {
//     if (
//       getPreferanceRole?.preferenceInfo?.ordersChart?.config
//         ?.isStatisticsForRole === OrderStatistics?.FACITITY_MANAGER_STATISTICS
//     ) {
//       if (
//         selectedReport?.data?.reportTemplate?.reportTemplateType ==
//         PREFERENCE_TYPES?.PATIENT_DETAILS
//       ) {
//         reportTypeeeeee = PREFERENCE_TYPES?.PATIENT_DETAILS;
//         reportBody = {
//           data: [
//             {
//               facilityIds: [
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               ],
//               //  resourceIds: [loggedInUser?.resourceId],
//               fields:
//                 selectedReport?.data?.reportTemplate?.reportTemplateColumns,
//               from: dateFilters?.from,
//               to: dateFilters?.to,
//             },
//           ],
//         };

//         let selectedReportColumns: any = await iamService.getUsersForReport(
//           loggedInUser?.decodedTokenInfo?.azp,
//           reportTypeeeeee,
//           reportBody
//         );
//         setTableDataForMapping(selectedReportColumns?.data?.users);
//         setBeforeTableData(selectedReportColumns?.data?.users);
//         setLoading(false);
//       }

//       if (
//         selectedReport?.data?.reportTemplate?.reportTemplateType ===
//         PREFERENCE_TYPES?.PAYMENT_DETAILS
//       ) {
//         reportTypeeeeee = PREFERENCE_TYPES?.PAYMENT_DETAILS;
//         reportBody = {
//           data: [
//             {
//               facilityIds: [
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               ],
//               // resourceIds: [loggedInUser?.resourceId],
//               fields:
//                 selectedReport?.data?.reportTemplate?.reportTemplateColumns,
//               from: dateFilters?.from,
//               to: dateFilters?.to,
//             },
//           ],
//         };

//         let selectedReportColumns: any = await ordersService.getReportList(
//           loggedInUser?.decodedTokenInfo?.azp,
//           selectedReport?.data?.reportTemplate?.reportTemplateName,
//           reportBody
//         );
//         let list: any = [];
//         selectedReportColumns?.data?.data?.filter((ele: any) => {
//           list.push(ele?.metaInfo?.user_metadata?.fullName);
//         });

//         const uniqueItems = Array.from(new Set(list));
//         setResourceList(uniqueItems);

//         const transformedData = selectedReportColumns?.data?.data?.flatMap(
//           (item: any) =>
//             item.payments.map((ele: any) => ({
//               status: item.status,
//               patientName: item.customerInfo?.fullName,
//               patientUHID: item.customerInfo?.appUserDisplayId,
//               paymentsAmount: ele?.paymentAmount,
//               paymentDate: ele?.paymentDate,
//               paymentGateway: ele?.paymentGateway,
//               invoiceInfo: item.invoiceInfo?.invoiceDisplayId,
//               resourceName: item?.metaInfo?.user_metadata?.fullName,
//             }))
//         );

//         const totalAmount = transformedData?.reduce(
//           (sum: any, entry: any) => sum + entry.paymentsAmount,
//           0
//         );

//         const pageSize = 8; // Set your pagination page size here
//         const currentPage = 1; // Set the current page number here
//         const startIndex = (currentPage - 1) * pageSize;
//         const endIndex = startIndex + pageSize;
//         const paginatedData = transformedData.slice(startIndex, endIndex);

//         const paginatedTotalAmount = paginatedData.reduce(
//           (sum: any, entry: any) => sum + entry.paymentsAmount,
//           0
//         );

//         setTotalAmountTotal(paginatedTotalAmount);
//         setTableDataForMapping(transformedData);
//         setBeforeTableData(transformedData);
//         setLoading(false);

//         // let list: any = []
//         // selectedReportColumns?.data?.data?.filter((ele: any) => {
//         //   list.push(ele?.metaInfo?.user_metadata?.fullName)
//         // })

//         // const uniqueItems = Array.from(new Set(list));
//         // setResourceList(uniqueItems)

//         // setBeforeTableData(selectedReportColumns?.data?.data)
//         // setTableDataForMapping(selectedReportColumns?.data?.data)
//         // setLoading(false);
//       }

//       if (
//         selectedReport?.data?.reportTemplate?.reportTemplateType ===
//         PREFERENCE_TYPES?.BILL_REPORT
//       ) {
//         reportTypeeeeee = PREFERENCE_TYPES?.BILL_REPORT;
//         reportBody = {
//           data: [
//             {
//               facilityIds: [
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               ],
//               // resourceIds: [loggedInUser?.resourceId],
//               fields:
//                 selectedReport?.data?.reportTemplate?.reportTemplateColumns,
//               from: dateFilters?.from,
//               to: dateFilters?.to,
//             },
//           ],
//         };

//         let selectedReportColumns: any = await ordersService.getReportList(
//           loggedInUser?.decodedTokenInfo?.azp,
//           selectedReport?.data?.reportTemplate?.reportTemplateName,
//           reportBody
//         );
//         selectedReportColumns.data.data.resourceName =
//           selectedReportColumns?.data?.data?.metaInfo?.user_metadata?.fullName;
//         let list: any = [];
//         selectedReportColumns?.data?.data?.filter((ele: any) => {
//           list.push(ele?.metaInfo?.user_metadata?.fullName);
//         });

//         const uniqueItems = Array.from(new Set(list));
//         setResourceList(uniqueItems);
//         setTableDataForMapping(selectedReportColumns?.data?.data);
//         setBeforeTableData(selectedReportColumns?.data?.data);
//         setLoading(false);
//       }

//       if (
//         selectedReport?.data?.reportTemplate?.reportTemplateType ===
//         PREFERENCE_TYPES?.TAX_REPORT
//       ) {
//         reportTypeeeeee = PREFERENCE_TYPES?.TAX_REPORT;
//         reportBody = {
//           data: [
//             {
//               facilityIds: [
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               ],
//               // resourceIds: [loggedInUser?.resourceId],
//               fields:
//                 selectedReport?.data?.reportTemplate?.reportTemplateColumns,
//               from: dateFilters?.from,
//               to: dateFilters?.to,
//             },
//           ],
//         };

//         let selectedReportColumns: any = await ordersService.getReportList(
//           loggedInUser?.decodedTokenInfo?.azp,
//           selectedReport?.data?.reportTemplate?.reportTemplateName,
//           reportBody
//         );
//         selectedReportColumns.data.data.resourceName =
//           selectedReportColumns?.data?.data?.metaInfo?.user_metadata?.fullName;
//         let list: any = [];
//         selectedReportColumns?.data?.data?.filter((ele: any) => {
//           list.push(ele?.metaInfo?.user_metadata?.fullName);
//         });

//         const uniqueItems = Array.from(new Set(list));
//         setResourceList(uniqueItems);

//         setTableDataForMapping(selectedReportColumns?.data?.data);
//         setBeforeTableData(selectedReportColumns?.data?.data);
//         setLoading(false);
//       }

//       if (
//         selectedReport?.data?.reportTemplate?.reportTemplateType ===
//         PREFERENCE_TYPES?.BILL_CHARGE_REPORT
//       ) {
//         reportTypeeeeee = PREFERENCE_TYPES?.BILL_CHARGE_REPORT;
//         reportBody = {
//           data: [
//             {
//               facilityIds: [
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               ],
//               // resourceIds: [loggedInUser?.resourceId],
//               fields:
//                 selectedReport?.data?.reportTemplate?.reportTemplateColumns,
//               from: dateFilters?.from,
//               to: dateFilters?.to,
//             },
//           ],
//         };

//         let selectedReportColumns: any = await ordersService.getReportList(
//           loggedInUser?.decodedTokenInfo?.azp,
//           selectedReport?.data?.reportTemplate?.reportTemplateName,
//           reportBody
//         );

//         let list: any = [];
//         selectedReportColumns?.data?.data?.filter((ele: any) => {
//           list.push(ele?.metaInfo?.user_metadata?.fullName);
//         });

//         const uniqueItems = Array.from(new Set(list));
//         setResourceList(uniqueItems);
//         const transformedData = selectedReportColumns?.data?.data?.flatMap(
//           (item: any) =>
//             item.lineItems.map((lineItem: any) => ({
//               itemName: lineItem?.itemName,
//               itemType: lineItem?.itemType,
//               serviceType: lineItem?.serviceType,
//               netValue: lineItem?.netValue,
//               unitPrice: lineItem?.unitPrice,
//               resourceName: item?.metaInfo?.user_metadata?.fullName,
//               postedDate: {
//                 createdAt: item?.metaInfo?.createdAt,
//               },
//               invoiceDisplayId: item?.invoiceInfo?.invoiceDisplayId,
//             }))
//         );

//         setTableDataForMapping([transformedData]);
//         setBeforeTableData(transformedData);
//         setLoading(false);
//       }
//       if (
//         selectedReport?.data?.reportTemplate?.reportTemplateType ===
//         PREFERENCE_TYPES?.DAY_BOOK
//       ) {

//         reportTypeeeeee = PREFERENCE_TYPES?.DAY_BOOK;
//         reportBody = {
//           data: [
//             {
//               facilityIds: [
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               ],
//               fields:
//                 selectedReport?.data?.reportTemplate?.reportTemplateColumns,
//               from: dateFilters?.from,
//               to: dateFilters?.to,
//             },
//           ],
//         };

//         // console.log("reqbody1111111", reportTypeeeeee)
//         let selectedReportColumns: any = await ordersService.getReportList(
//           loggedInUser?.decodedTokenInfo?.azp,
//           selectedReport?.data?.reportTemplate?.reportTemplateName,
//           reportBody
//         );

//         let list: any = [];
//         selectedReportColumns?.data?.data?.filter((ele: any) => {
//           list.push(ele?.metaInfo?.user_metadata?.fullName);
//         });
//         let cancelledBillZRecords: any = [];
//         const cancelledBill = selectedReportColumns?.data?.data?.filter(
//           (record: any) =>
//             cancelledBillZRecords.push(record.creditFor === "cancel")
//         );

//         const objSkipSelfWithdraw = selectedReportColumns?.data?.data?.filter(
//           (objItems: any) =>
//             objItems?.refundedInfo === null ||
//             !objItems?.paymentInfo?.filter((objPays: any) =>
//               objItems?.refundedInfo?.some(
//                 (objRefs: any) =>
//                   objRefs?.transactionReferenceNo ===
//                   objPays?.transactionReferenceNo
//               )
//             )
//         );
//         const objSelfWithdraw = selectedReportColumns?.data?.data?.filter(
//           (objItems: any) =>
//             objItems?.refundInfo === null ||
//             objItems?.paymentInfo?.filter((objPays: any) =>
//               objItems?.refundInfo?.some(
//                 (objRefs: any) =>
//                   objRefs?.paymentDisplayId === objPays?.paymentDisplayId
//               )
//             )
//         );
//         let combineResult: any
//         if (objSelfWithdraw?.length > 0) {
//           combineResult = objSkipSelfWithdraw.concat(objSelfWithdraw);
//         } else {
//           combineResult = objSkipSelfWithdraw;
//         }

//         const uniqueItems = Array.from(new Set(list));
//         // console.log(selectedReportColumns?.data?.data, objSelfWithdraw, "combineResultcombineResultcombineResult");
//         setResourceList(uniqueItems);

//         let transformedData: any = [];
//         let transformedDataBeforeDateFilter: any = [];
//         let depositData: any = [];
//         transformedDataBeforeDateFilter = combineResult?.flatMap(
//           (item: any) =>
//             item?.payments?.map((ele: any) => ({
//               paymentDate: ele?.paymentDate,
//               receiptNumber: ele?.paymentDisplayId,
//               type: item?.billType ? item?.billType : item?.transactionType,
//               uhid: item?.customerInfo?.appUserDisplayId,
//               patientName: item?.customerInfo?.fullName,
//               receiptAmount: ele?.paymentAmount,
//               billNumber: item?.orderBillId
//                 ? item?.orderBillId
//                 : item?.depositDisplayId,
//               resourceName: ele?.fullName,
//               paymentMethod: ele?.paymentGateway,
//               userName: ele?.userName,
//             })) ||
//             item?.paymentInfo?.map((pays: any) => ({
//               paymentDate: pays?.paymentDate,
//               receiptNumber: pays?.paymentDisplayId,
//               type: item?.transactionType,
//               uhid: item?.customerInfo?.appUserDisplayId
//                 ? item?.customerInfo?.appUserDisplayId
//                 : item?.customerInfo?.prismUHID,
//               patientName: item?.customerInfo?.fullName,
//               receiptAmount: pays?.paymentAmount,
//               billNumber: item?.depositDisplayId
//                 ? item?.depositDisplayId
//                 : item?.transactionTypeRefId,
//               resourceName: pays?.fullName,
//               paymentMethod: pays?.paymentGateway,
//               userName: pays?.userName,
//             })) ||
//             item?.refundedInfo?.map((pays: any) => ({
//               paymentDate: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(
//                 pays?.transactionDate
//               )
//                 ? Date.parse(pays?.transactionDate) / 1000
//                 : pays?.transactionDate,
//               receiptNumber: pays?.transactionDisplayId,
//               type: item?.transactionType ? item?.transactionType : "debit",
//               uhid: item?.customerInfo?.appUserDisplayId
//                 ? item?.customerInfo?.appUserDisplayId
//                 : pays?.customerInfo?.appUserDisplayId,
//               patientName: item?.customerInfo?.fullName,
//               receiptAmount: pays?.refundedAmount * 100,
//               billNumber: item?.refBillId,
//               resourceName: pays?.fullName,
//               paymentMethod: pays?.paymentGateway,
//               userName: pays?.userName,
//             }))
//         );
//         if (myTransactions) {
//           transformedData = transformedDataBeforeDateFilter?.filter(
//             (objPayment: any) =>
//               objPayment?.paymentDate >= dateFilters?.from &&
//               objPayment?.paymentDate <= dateFilters?.to && objPayment?.userName === loggedInUser?.username
//           );
//         }
//         else {
//           transformedData = transformedDataBeforeDateFilter?.filter(
//             (objPayment: any) =>
//               objPayment?.paymentDate >= dateFilters?.from &&
//               objPayment?.paymentDate <= dateFilters?.to
//           );
//         }
//         // console.log("transformdata", transformedData, depositData)
//         const totalReceiptAmount = currentPostInPage
//           .slice(indexOfFirstPost, indexOfLastPost)
//           .reduce((sum: any, item: any) => sum + (item.receiptAmount || 0), 0);
//         // console.log("transformedDatatransformedData", transformedData)

//         const nestedPaymentData: any = {};

//         transformedData?.forEach((payment: any) => {
//           const paymentMethod = payment.paymentMethod;

//           if (!nestedPaymentData[paymentMethod]) {
//             nestedPaymentData[paymentMethod] = [];
//           }

//           nestedPaymentData[paymentMethod].push(payment);
//         });

//         const arrayOfObjects = Object.keys(nestedPaymentData).map(
//           (paymentMethod) => ({
//             paymentMethod,
//             data: nestedPaymentData[paymentMethod],
//           })
//         );

//         // console.log(arrayOfObjects, transformedData, "arrayOfObjects");
//         setTotalAmountTotal(totalReceiptAmount / 100);
//         setTableDataForMapping(
//           transformedData?.sort(
//             (a: any, b: any) => b.paymentDate - a.paymentDate
//           )
//         );
//         setBeforeTableData(
//           transformedData?.sort(
//             (a: any, b: any) => b.paymentDate - a.paymentDate
//           )
//         );
//         setData(
//           transformedData?.sort(
//             (a: any, b: any) => b.paymentDate - a.paymentDate
//           )
//         );
//         setExportButtonDisable(() => true);
//         setLoading(false);
//       }
//     } else {
//       if (
//         selectedReport?.data?.reportTemplate?.reportTemplateType ==
//         PREFERENCE_TYPES?.PATIENT_DETAILS
//       ) {
//         reportTypeeeeee = PREFERENCE_TYPES?.PATIENT_DETAILS;
//         reportBody = {
//           data: [
//             {
//               facilityIds: [
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               ],
//               fields:
//                 selectedReport?.data?.reportTemplate?.reportTemplateColumns,
//               from: dateFilters?.from,
//               to: dateFilters?.to,
//             },
//           ],
//         };
//         if (myTransactions === true) {
//           reportBody.data[0].resourceIds = [loggedInUser?.resourceId];
//         }

//         let selectedReportColumns: any = await iamService.getUsersForReport(
//           loggedInUser?.decodedTokenInfo?.azp,
//           reportTypeeeeee,
//           reportBody
//         );
//         setTableDataForMapping(selectedReportColumns?.data?.users);
//         setBeforeTableData(selectedReportColumns?.data?.users);
//         setLoading(false);
//       }

//       if (
//         selectedReport?.data?.reportTemplate?.reportTemplateType ===
//         PREFERENCE_TYPES?.PAYMENT_DETAILS
//       ) {
//         reportTypeeeeee = PREFERENCE_TYPES?.PAYMENT_DETAILS;
//         reportBody = {
//           data: [
//             {
//               facilityIds: [
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               ],
//               // resourceIds: myTransactions === true ?? [loggedInUser?.resourceId],
//               fields:
//                 selectedReport?.data?.reportTemplate?.reportTemplateColumns,
//               from: dateFilters?.from,
//               to: dateFilters?.to,
//             },
//           ],
//         };
//         if (myTransactions === true) {
//           reportBody.data[0].resourceIds = [loggedInUser?.resourceId];
//         }
//         let selectedReportColumns: any = await ordersService.getReportList(
//           loggedInUser?.decodedTokenInfo?.azp,
//           selectedReport?.data?.reportTemplate?.reportTemplateName,
//           reportBody
//         );
//         const transformedData = selectedReportColumns?.data?.data?.flatMap(
//           (item: any) =>
//             item.payments.map((ele: any) => ({
//               status: item.status,
//               patientName: item.customerInfo?.fullName,
//               patientUHID: item.customerInfo?.appUserDisplayId,
//               paymentsAmount: ele?.paymentAmount,
//               paymentDate: ele?.paymentDate,
//               paymentGateway: ele?.paymentGateway,
//               invoiceInfo: item.invoiceInfo?.invoiceDisplayId,
//             }))
//         );
//         const totalAmount = transformedData.reduce(
//           (sum: any, entry: any) => sum + entry.paymentsAmount / 100,
//           0
//         );

//         setTotalAmountTotal(totalAmount);
//         setTableDataForMapping(transformedData);
//         setBeforeTableData(transformedData);
//         setLoading(false);
//       }

//       if (
//         selectedReport?.data?.reportTemplate?.reportTemplateType ===
//         PREFERENCE_TYPES?.BILL_REPORT
//       ) {
//         reportTypeeeeee = PREFERENCE_TYPES?.BILL_REPORT;
//         reportBody = {
//           data: [
//             {
//               facilityIds: [
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               ],
//               // resourceIds: myTransactions === true ?? [loggedInUser?.resourceId],
//               fields:
//                 selectedReport?.data?.reportTemplate?.reportTemplateColumns,
//               from: dateFilters?.from,
//               to: dateFilters?.to,
//             },
//           ],
//         };
//         if (myTransactions === true) {
//           reportBody.data[0].resourceIds = [loggedInUser?.resourceId];
//         }
//         let selectedReportColumns: any = await ordersService.getReportList(
//           loggedInUser?.decodedTokenInfo?.azp,
//           selectedReport?.data?.reportTemplate?.reportTemplateName,
//           reportBody
//         );
//         setTableDataForMapping(selectedReportColumns?.data?.data);
//         setBeforeTableData(selectedReportColumns?.data?.data);
//         setLoading(false);
//       }

//       if (
//         selectedReport?.data?.reportTemplate?.reportTemplateType ===
//         PREFERENCE_TYPES?.TAX_REPORT
//       ) {
//         reportTypeeeeee = PREFERENCE_TYPES?.TAX_REPORT;
//         reportBody = {
//           data: [
//             {
//               facilityIds: [
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               ],
//               // resourceIds: myTransactions === true ?? [loggedInUser?.resourceId],
//               fields:
//                 selectedReport?.data?.reportTemplate?.reportTemplateColumns,
//               from: dateFilters?.from,
//               to: dateFilters?.to,
//             },
//           ],
//         };
//         if (myTransactions === true) {
//           reportBody.data[0].resourceIds = [loggedInUser?.resourceId];
//         }
//         let selectedReportColumns: any = await ordersService.getReportList(
//           loggedInUser?.decodedTokenInfo?.azp,
//           selectedReport?.data?.reportTemplate?.reportTemplateName,
//           reportBody
//         );
//         setTableDataForMapping(selectedReportColumns?.data?.data);
//         setBeforeTableData(selectedReportColumns?.data?.data);
//         setLoading(false);
//       }

//       if (
//         selectedReport?.data?.reportTemplate?.reportTemplateType ===
//         PREFERENCE_TYPES?.BILL_CHARGE_REPORT
//       ) {
//         reportTypeeeeee = PREFERENCE_TYPES?.BILL_CHARGE_REPORT;
//         reportBody = {
//           data: [
//             {
//               facilityIds: [
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               ],
//               // resourceIds: myTransactions === true ?? [loggedInUser?.resourceId],
//               fields:
//                 selectedReport?.data?.reportTemplate?.reportTemplateColumns,
//               from: dateFilters?.from,
//               to: dateFilters?.to,
//             },
//           ],
//         };
//         if (myTransactions === true) {
//           reportBody.data[0].resourceIds = [loggedInUser?.resourceId];
//         }
//         let selectedReportColumns: any = await ordersService.getReportList(
//           loggedInUser?.decodedTokenInfo?.azp,
//           selectedReport?.data?.reportTemplate?.reportTemplateName,
//           reportBody
//         );

//         const transformedData = selectedReportColumns?.data?.data?.flatMap(
//           (item: any) =>
//             item?.lineItems?.map((lineItem: any) => ({
//               itemName: lineItem?.itemName,
//               itemType: lineItem?.itemType,
//               serviceType: lineItem?.serviceType,
//               netValue: lineItem?.netValue,
//               unitPrice: lineItem?.unitPrice,
//               postedDate: {
//                 createdAt: item?.metaInfo?.createdAt,
//               },
//               invoiceDisplayId: item?.invoiceInfo?.invoiceDisplayId,
//             }))
//         );

//         setTableDataForMapping([transformedData]);
//         setBeforeTableData(transformedData);
//         setLoading(false);
//       }
//       if (
//         selectedReport?.data?.reportTemplate?.reportTemplateType ===
//         PREFERENCE_TYPES?.DAY_BOOK
//       ) {

//         reportTypeeeeee = PREFERENCE_TYPES?.DAY_BOOK;

//         reportBody = {
//           data: [
//             {
//               facilityIds: [
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               ],
//               // resourceIds: myTransactions === true ?? [loggedInUser?.resourceId],
//               fields:
//                 selectedReport?.data?.reportTemplate?.reportTemplateColumns,
//               from: dateFilters?.from,
//               to: dateFilters?.to,
//             },
//           ],
//         };

//         if (myTransactions === true) {
//           reportBody.data[0].resourceIds = [loggedInUser?.resourceId];
//         }

//         let selectedReportColumns: any = await ordersService.getReportList(
//           loggedInUser?.decodedTokenInfo?.azp,
//           selectedReport?.data?.reportTemplate?.reportTemplateName,
//           reportBody
//         );
//         let list: any = [];
//         selectedReportColumns?.data?.data?.filter((ele: any) => {
//           list.push(ele?.fullName);
//         });

//         console.log("selectedReportColumns?.data?.data", selectedReportColumns?.data?.data);
//         //

//         let cancelledBillZRecords: any = [];
//         const cancelledBill = selectedReportColumns?.data?.data?.filter(
//           (record: any) =>
//             cancelledBillZRecords.push(record.creditFor === "cancel")
//         );

//         setCancelledBill(cancelledBillZRecords);

//         const objSkipSelfWithdraw = selectedReportColumns?.data?.data?.filter(
//           (objItems: any) =>
//             objItems?.refundedInfo === null ||
//             !objItems?.paymentInfo?.filter((objPays: any) =>
//               objItems?.refundedInfo?.some(
//                 (objRefs: any) =>
//                   objRefs?.transactionReferenceNo ===
//                   objPays?.transactionReferenceNo
//               )
//             )
//         );
//         const objSelfWithdraw = selectedReportColumns?.data?.data?.filter(
//           (objItems: any) =>
//             objItems?.refundInfo === null ||
//             objItems?.paymentInfo?.filter((objPays: any) =>
//               objItems?.refundInfo?.some(
//                 (objRefs: any) =>
//                   objRefs?.paymentDisplayId === objPays?.paymentDisplayId
//               )
//             )
//         );

//         //

//         let combineResult: any;
//         if (objSelfWithdraw?.length) {
//           combineResult = objSkipSelfWithdraw.concat(objSelfWithdraw);
//         } else {
//           combineResult = objSkipSelfWithdraw;
//         }
//         let userCombinations: any = [];
//         if (myTransactions === true) {
//           combineResult?.map((objCom: any) => {
//             if (objCom?.payments?.some((objPays: any) => objPays?.paymentReceivedBy === loggedInUser?.resourceId) ||objCom?.refundedInfo?.some((objPays: any) => objPays?.paymentReceivedBy === loggedInUser?.resourceId)||objCom?.paymentInfo?.some((objPays: any) => objPays?.paymentReceivedBy === loggedInUser?.resourceId) ) {
//               userCombinations.push(objCom);
//             }
//           });
//         } else {
//           userCombinations = combineResult;
//         }

//         console.log("selectedReportColumns?.data?.data?-123",combineResult, userCombinations);
//         const uniqueItems = Array.from(new Set(list));
//         setResourceList(uniqueItems);
//         let transformedData: any = [];
//         let transformedDataBeforeDateFilter: any = [];
//         let depositData: any = [];

//         transformedDataBeforeDateFilter = userCombinations?.flatMap(
//           (item: any) =>
//             item?.payments?.map((ele: any) => ({
//               paymentDate: ele?.paymentDate,
//               receiptNumber: ele?.paymentDisplayId,
//               type: item?.billType ? item?.billType : item?.transactionType,
//               uhid: item?.customerInfo?.appUserDisplayId,
//               patientName: item?.customerInfo?.fullName,
//               receiptAmount: ele?.paymentAmount,
//               billNumber: item?.orderBillId
//                 ? item?.orderBillId
//                 : item?.depositDisplayId,
//               resourceName: ele?.fullName,
//               paymentMethod: ele?.paymentGateway,
//               userName: ele?.userName,
//             })) ||
//             item?.paymentInfo?.map((pays: any) => ({
//               paymentDate: pays?.paymentDate,
//               receiptNumber: pays?.paymentDisplayId,
//               type: item?.transactionType,
//               uhid: item?.customerInfo?.appUserDisplayId
//                 ? item?.customerInfo?.appUserDisplayId
//                 : item?.customerInfo?.prismUHID,
//               patientName: item?.customerInfo?.fullName,
//               receiptAmount: pays?.paymentAmount,
//               billNumber: item?.depositDisplayId
//                 ? item?.depositDisplayId
//                 : item?.transactionTypeRefId,
//               resourceName: pays?.fullName,
//               paymentMethod: pays?.paymentGateway,
//               userName: pays?.userName,
//             })) ||
//             item?.refundedInfo?.map((pays: any) => ({
//               paymentDate: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(
//                 pays?.transactionDate
//               )
//                 ? Date.parse(pays?.transactionDate) / 1000
//                 : pays?.transactionDate,
//               receiptNumber: pays?.transactionDisplayId,
//               type: item?.transactionType ? item?.transactionType : "debit",
//               uhid: item?.customerInfo?.appUserDisplayId
//                 ? item?.customerInfo?.appUserDisplayId
//                 : item?.customerInfo?.appUserDisplayId,
//               patientName: item?.customerInfo?.fullName,
//               receiptAmount: pays?.refundedAmount * 100,
//               billNumber: item?.refBillId,
//               resourceName: pays?.fullName,
//               paymentMethod: pays?.paymentGateway,
//               userName: pays?.userName,
//             }))
//         );
//         //
//         // console.log(loggedInUser,"loggedInUserloggedInUserloggedInUser")
//         if (myTransactions === true) {
//           transformedData = transformedDataBeforeDateFilter?.filter(
//             (objPayment: any) =>
//               objPayment?.paymentDate >= dateFilters?.from &&
//               objPayment?.paymentDate <= dateFilters?.to && objPayment?.userName === loggedInUser?.username
//           );
//         } else {
//           transformedData = transformedDataBeforeDateFilter?.filter(
//             (objPayment: any) =>
//               objPayment?.paymentDate >= dateFilters?.from &&
//               objPayment?.paymentDate <= dateFilters?.to
//           );
//         }

//         //
//         const totalAmount = transformedData?.reduce(
//           (sum: any, entry: any) => sum + entry?.receiptAmount / 100,
//           0
//         );

//         // console.log("")
//         const nestedPaymentData: any = {};

//         transformedData
//           ?.sort((a: any, b: any) => b?.paymentDate - a?.paymentDate)
//           ?.forEach((payment: any) => {
//             const paymentMethod = payment?.paymentMethod;

//             if (!nestedPaymentData[paymentMethod]) {
//               nestedPaymentData[paymentMethod] = [];
//             }

//             nestedPaymentData[paymentMethod].push(payment);
//           });

//         const arrayOfObjects = Object.keys(nestedPaymentData).map(
//           (paymentMethod) => ({
//             paymentMethod,
//             data: nestedPaymentData[paymentMethod],
//           })
//         );

//         console.log(arrayOfObjects, transformedData, "arrayOfObjects");
//         setTotalAmountTotal(totalAmount);
//         setTableDataForMapping(
//           transformedData?.sort(
//             (a: any, b: any) => b.paymentDate - a.paymentDate
//           )
//         );
//         setBeforeTableData(
//           transformedData?.sort(
//             (a: any, b: any) => b.paymentDate - a.paymentDate
//           )
//         );
//         setData(
//           transformedData?.sort(
//             (a: any, b: any) => b.paymentDate - a.paymentDate
//           )
//         );
//         setExportButtonDisable(() => true);
//         setLoading(false);
//       }
//     }
//   };

//   useEffect(() => {
//     getPreferanceListForReport();
//   }, [
//     userPreferences,
//     reportTemplateColumns,
//     tableDataForMapping,
//     selectedReportType,
//     beforeTableData,
//   ]);

//   // const generateExcelReport = () => {
//   //   const table: any = document.getElementById(tableId);
//   //   const rows = [];

//   //   for (let i = 0; i < table.rows.length; i++) {
//   //     const row = [];
//   //     const cells = table.rows[i].cells;

//   //     for (let j = 0; j < cells.length; j++) {
//   //       row.push(cells[j].innerText);
//   //     }

//   //     rows.push(row);
//   //   }

//   //   let csvContent = '';
//   //   rows.forEach(row => {
//   //     csvContent += row.join(',') + '\n';
//   //   });

//   //   const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
//   //   const currentDate = new Date();
//   //   const dateString = currentDate.toISOString().slice(0, 10);

//   //   saveAs(blob, `report_${dateString}.csv`);

//   // }

//   // const updateDataFromStatus = (e: any) => {
//   //   setModeOfPayment(e.target.value)
//   //   let tempOrdersArray: any
//   //   if (e.target.value === "none") {
//   //     setBeforeTableData(tableDataForMapping)
//   //   }
//   //   else if (e.target.value.length || patientName.length) {
//   //     if (patientName.length) {
//   //       tempOrdersArray = tableDataForMapping
//   //       setBeforeTableData(tempOrdersArray)
//   //     }
//   //   }

//   //   let tempData = tableDataForMapping?.filter((mode: any) => mode.paymentMethod === e.target.value)
//   //   setBeforeTableData(tempData)
//   //   setTempFilterDataByPaymentMode(tempData)
//   //   // setTableDataForMapping(tempData)
//   //   if (patientName && e.target.value) {
//   //     let tempData = tableDataForMapping?.filter(
//   //       (order: any) => ((order?.patientName === patientName ||
//   //         order?.uhid === patientName) && order?.paymentMethod === e.target.value)
//   //     )
//   //     setBeforeTableData(tempData);
//   //   }

//   // }
//   // const filterOrderByName = (e: any) => {
//   //   const getSerach = e.target.value;

//   //   let tempOrdersArray: any = tableDataForMapping

//   //   setPatientName(getSerach)

//   //   // if (patientName.length || patientName == 'Select All') {
//   //   //   tempOrdersArray = tempFilterDataByPaymentMode
//   //   // }

//   //   if (getSerach.length > 0) {
//   //     const usingFuse = new Fuse(tempOrdersArray, {
//   //       keys: [
//   //         "appUserInfo.fullName",
//   //         "appUserInfo.mobileNumber",
//   //         "appUserInfo.permanentAddress.city",
//   //         "appUserInfo.gender",
//   //         "invoiceInfo.invoiceDisplayId",
//   //         "customerInfo.appUserDisplayId",
//   //         "customerInfo.fullName",
//   //         "appUserInfo.altMobileNumber",
//   //         "employerInfo.employerName",
//   //         "appUserInfo.temporaryAddress.city",
//   //         "invoiceDisplayId",
//   //         "orderInfo?.orderDisplayId"
//   //       ]
//   //     });
//   //     let result: any = usingFuse
//   //       .search(`^${e.target.value}`)
//   //       .map((search) => search.item);
//   //     setBeforeTableData(result);
//   //   } else {
//   //     setBeforeTableData(tableDataForMapping)
//   //   }
//   // };

//   function handleCheckboxforTransactions(val: boolean) {
//     setMyTransactions(val);
//     setPatientName("");
//     setModeOfPayment("");
//     setBeforeTableData([]);
//     setSelectedReportCategoryValue("");
//     // setTableDataClear(true);
//     setReportTypeSelectedValue("");
//     setSelectedReportType(null);
//     setAllListOfReportCategory("");
//   }

//   return (
//     <div className="-mt-6 h-screen">
//       <div className="col-span-8 sm:col-span-8 lg:col-span-8">
//         <div className="text-left" style={{ minHeight: "350px" }}>
//           <h1 className="py-4 pb-4 pt-3 text-xl bg-surface mt-5 text-center font-sm text-mt-50">
//             Reports Dashboard
//           </h1>
//           <div className="p-2 bg-surface">
//             <div className="flex ml-2 mb-2">
//               <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">
//                   Filter By Date
//                 </label>
//                 <RangePicker
//                  disabledDate={disableFutureDates}
//                   className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
//                   ranges={{
//                     Today: [
//                       moment()
//                         .startOf("day")
//                         .set({ hour: 0, minute: 0, second: 0 }),
//                       moment()
//                         .endOf("day")
//                         .set({ hour: 23, minute: 59, second: 59 }),
//                     ],
//                     "Last Week": [
//                       moment()
//                         .subtract(6, "days")
//                         .startOf("day")
//                         .set({ hour: 0, minute: 0, second: 0 }),
//                       moment()
//                         .endOf("day")
//                         .set({ hour: 23, minute: 59, second: 59 }),
//                     ],
//                     "This Month": [
//                       moment()
//                         .startOf("month")
//                         .set({ hour: 0, minute: 0, second: 0 }),
//                       moment()
//                         .endOf("month")
//                         .set({ hour: 23, minute: 59, second: 59 }),
//                     ],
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
//               <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
//                 <label
//                   htmlFor="myTransactions"
//                   className="block text-gray-700 text-sm font-bold mb-2"
//                 >
//                   My Transactions
//                 </label>
//                 <input
//                   checked={myTransactions}
//                   onChange={(e: any) => {
//                     handleCheckboxforTransactions(e.target.checked);
//                   }}
//                   id="myTransactions"
//                   type="checkbox"
//                   className="rounded-sm"
//                 />
//               </div>
//               {/* {
//                 selectedReportTypeForTabledata === PREFERENCE_TYPES?.PAYMENT_DETAILS || selectedReportTypeForTabledata === PREFERENCE_TYPES?.DAY_BOOK ?
//                   <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
//                     <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
//                       Filter By Status
//                     </label>
//                     <select
//                       onChange={(e) => updateDataFromStatus(e)}
//                       className="max-w-md h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                       value={modeOfPayment}
//                     >
//                       {" "}
//                       <option value="none">Select All</option>
//                       <option value={MedexOrdertransactionType.CASH}>Cash</option>
//                       <option value={MedexOrdertransactionType.DEPOSIT}>Deposit</option>
//                       <option value={MedexOrdertransactionType.PHONEPAY}>Phone Pe</option>
//                       <option value={MedexOrdertransactionType.GPAY}>G pay</option>
//                       <option value={MedexOrdertransactionType.PINELABS}>Pine Labs</option>
//                       <option value={MedexOrdertransactionType.DEBETCARD}>Debit Card </option>
//                       <option value={MedexOrdertransactionType.CREDITCARD}>Credit Card</option>
//                       <option value={MedexOrdertransactionType.RAZORPAY}>razorpay</option>
//                     </select>
//                   </div> : null
//               } */}
//               {/* {(loggedInUser.roles[0] === "facility_manager" || loggedInUser.roles[0] === "fm") && currentPostInPage?.length ?
//                 <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
//                   <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
//                     <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
//                       Filter By User
//                     </label>
//                     <select
//                       onChange={(e) => filterDataByResourceName(e)}
//                       value={userListForResourceName}
//                       className="max-w-md h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                     >
//                       <option value="none">Select</option>
//                       {resourceNameList.map((option: any, index: number) => (
//                         <option key={index} value={option}>{`${option}`}</option>
//                       ))}
//                     </select>
//                   </div>
//                 </div> : null} */}
//               {/* <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
//                   <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
//                     Filter By
//                   </label>
//                   <input
//                     placeholder="UHID/Patient Name"
//                     value={patientName}
//                     className="max-w-sm w-60 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                     onChange={(e) => filterOrderByName(e)}
//                     type="text"
//                   />
//                 </div> */}

//               <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
//                 {exportButtonDisable && beforeTableData?.length > 0 ? (
//                   <button
//                     onClick={generatePDFForDayBook}
//                     className="bg-transparent hover:bg-primary-500 mr-5 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
//                   >
//                     Export PDF
//                   </button>
//                 ) : null}
//                 {/* <button
//                   onClick={generateExcelReport}
//                   className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
//                 >
//                   Export Excel
//                 </button> */}
//               </div>
//               <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
//                 {/* <label className="block text-gray-700 text-sm font-bold mb-2">Reset Filters</label> */}
//                 <button
//                   onClick={clearFilter}
//                   className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
//                 >
//                   Reset Filters
//                 </button>
//               </div>
//             </div>
//           </div>

//           <div className="grid grid-cols-3">
//             <div className="md:flex md:items-center">
//               <div className="display: inline-block">
//                 <label className="block text-gray-500 font-bold md:text-right pr-2  ">
//                   Report Category
//                 </label>
//               </div>
//               <Controller
//                 render={({ field }) => (
//                   <Select
//                     // {...field}
//                     options={allListOfReportCategory}
//                     onChange={(e: any) => getListOfAllTypesOfTemplates(e)}
//                     getOptionLabel={(option: any) => option.label}
//                     getOptionValue={(option: any) => option.value}
//                     value={selectedReportCategoryValue}
//                     // hideSelectedOptions={true}
//                     // closeMenuOnSelect={false}
//                     required
//                     isMulti={false}
//                     isSearchable={false}
//                     name="reportTemplateCategory"
//                     placeholder="Category "
//                     className="w-64"
//                   />
//                 )}
//                 name="reportTemplateCategory"
//                 control={control}
//                 rules={{ required: false }}
//               />
//               {errors.reportTemplateCategory &&
//                 errors.reportTemplateCategory.type === "required" && (
//                   <p role="alert" className="text-red-500 text-xs italic">
//                     Rport Template Category is required
//                   </p>
//                 )}
//             </div>

//             <div className="md:flex md:items-center mb-6 mt-5">
//               <div className="md:w-1/3">
//                 <label className="block text-gray-500 font-bold md:text-right pr-4">
//                   Report Type
//                 </label>
//               </div>
//               <Controller
//                 render={({ field }) => (
//                   <Select
//                     // {...field}
//                     options={selectedReportType}
//                     onChange={(e: any) => handleSelectReport(e)}
//                     getOptionLabel={(option: any) =>
//                       option.reportTemplateName || ""
//                     }
//                     getOptionValue={(option: any) =>
//                       option.reportTemplateName || ""
//                     }
//                     value={reportTypeSelectedValue}
//                     // hideSelectedOptions={true}
//                     isMulti={false}
//                     ref={selectInputRef}
//                     isSearchable={false}
//                     defaultValue="select"
//                     required
//                     // closeMenuOnSelect={false}
//                     name="reportType"
//                     placeholder="Type "
//                     className="w-64"
//                     id="reportType"
//                   />
//                 )}
//                 name="reportType"
//                 control={control}
//                 rules={{ required: false }}
//               />
//               {errors.reportType && errors.reportType.type === "required" && (
//                 <p role="alert" className="text-red-500 text-xs italic">
//                   Report Type is required
//                 </p>
//               )}
//             </div>
//           </div>
//           <hr />
//           <hr />
//           <div className="mt-3 relative">
//             {beforeTableData?.length > 0 ? (
//               <div className="items-end ">
//                 <Pagination
//                   postPerPage={postPerPage}
//                   totalPosts={beforeTableData?.length}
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
//           <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
//             <div className="py-2 align-middle sm:px-6 lg:px-8">
//               <div className="overflow-x-auto h[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
//                 <table id={tableId} className="w-full p-2 m-1 divide-gray-200">
//                   {/* <table id={tableId} className="w-full p-5  divide-gray-200"> */}
//                   <thead className="w-full mr-16 bg-gray-100">
//                     {currentPostInPage.length > 0 ? (
//                       <>
//                         {selectedReportTypeForTabledata ===
//                           PREFERENCE_TYPES?.PATIENT_DETAILS ? (
//                           <tr>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Sno
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Patient Name
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Mobile No
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Alternate Mobile No
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               DoB
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Nationality
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Email
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Gender
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Age
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Area
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Country
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Pincode
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Address
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               City
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               State
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Deactivate Date and Time
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Deactivation Reason
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Employer Name
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Employee Id
//                             </th>
//                           </tr>
//                         ) : null}

//                         {selectedReportTypeForTabledata ===
//                           PREFERENCE_TYPES?.PAYMENT_DETAILS ? (
//                           <tr>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Sno
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Receipt No.
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs  font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Patient Name
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Patient UHID
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Payment Date
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Bill Status
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Receipt Amount
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Payment Type
//                             </th>
//                           </tr>
//                         ) : null}

//                         {selectedReportTypeForTabledata ===
//                           PREFERENCE_TYPES?.BILL_REPORT ? (
//                           <tr>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Sno
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Visit ID
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Bill No.
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Patient Name
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Gender
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Patiemnt to Pay Amount
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Employer to Pay Amount
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Payment Status
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Payment Mode
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Payment Referance Id
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Referal Name
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Source Of Awareness
//                             </th>
//                             {/* <th
//                                   scope="col"
//                                   className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                                 >
//                                   Due Amount
//                                 </th> */}

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Sponsor Amount
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Open Date
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Age
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               DOB
//                             </th>
//                           </tr>
//                         ) : null}
//                         {selectedReportTypeForTabledata ===
//                           PREFERENCE_TYPES?.TAX_REPORT ? (
//                           <tr>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Sno
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Visit Id
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Bill No
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Posted Date
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Center Name
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Sponsor Amount
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Final Date
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Patient to Pay
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Employer to Pay Amount
//                             </th>
//                           </tr>
//                         ) : null}
//                         {selectedReportTypeForTabledata ===
//                           PREFERENCE_TYPES?.BILL_CHARGE_REPORT ? (
//                           <tr>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Sno
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Bill No.
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Posted Date
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Item Name
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Item Amount
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Net Amount
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Service type
//                             </th>
//                           </tr>
//                         ) : null}
//                         {selectedReportTypeForTabledata ===
//                           PREFERENCE_TYPES?.DAY_BOOK ? (
//                           <tr>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Sno
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Payment Date and Time
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Receipt No
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider "
//                             >
//                               Type
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Patient UHID
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Bill No
//                             </th>

//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Patient Name
//                             </th>
//                             <th
//                               scope="col"
//                               className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                             >
//                               Receipt Amount
//                             </th>
//                           </tr>
//                         ) : null}
//                       </>
//                     ) : null}
//                   </thead>
//                   <tbody className="divide-y divide-gray-200 bg-white">
//                     {loading && (
//                       <tr>
//                         <td>
//                           <Loader />
//                         </td>
//                       </tr>
//                     )}
//                     {currentPostInPage?.map((res: any, index: number) => (
//                       <>
//                         {selectedReportTypeForTabledata ===
//                           PREFERENCE_TYPES?.PATIENT_DETAILS ? (
//                           <tr key={index}>
//                             <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {(currentPage - 1) * postPerPage + (index + 1)}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.appUserInfo?.fullName
//                                 ? res?.appUserInfo?.fullName
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.appUserInfo?.mobileNumber
//                                 ? res?.appUserInfo?.mobileNumber
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.appUserInfo?.altMobileNumber
//                                 ? res?.appUserInfo?.altMobileNumber
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.appUserInfo?.dob
//                                 ? moment(res?.appUserInfo?.dob).format(
//                                   "DD-MMM-YYYY"
//                                 )
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.appUserInfo?.citizenship
//                                 ? res?.appUserInfo?.citizenship
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.appUserInfo?.email
//                                 ? res?.appUserInfo?.email
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.appUserInfo?.gender
//                                 ? res?.appUserInfo?.gender
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.appUserInfo?.age
//                                 ? res?.appUserInfo?.age
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.appUserInfo?.permanentAddress?.area
//                                 ? res?.appUserInfo?.permanentAddress?.area
//                                 : "Not available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.appUserInfo?.permanentAddress?.country
//                                 ? res?.appUserInfo?.permanentAddress?.country
//                                 : "Not available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.appUserInfo?.permanentAddress?.pincode
//                                 ? res?.appUserInfo?.permanentAddress?.pincode
//                                 : "Not available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.appUserInfo?.temporaryAddress?.address
//                                 ? res?.appUserInfo?.temporaryAddress?.address
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.appUserInfo?.temporaryAddress?.city
//                                 ? res?.appUserInfo?.temporaryAddress?.city
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.appUserInfo?.temporaryAddress?.state
//                                 ? res?.appUserInfo?.temporaryAddress?.state
//                                 : "Not available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.deactivatedInfo?.deactivatedAt
//                                 ? res?.deactivatedInfo?.deactivatedAt
//                                 : "Not available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.deactivatedInfo?.reason
//                                 ? res?.deactivatedInfo?.reason
//                                 : "Not available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.employerInfo?.employerName
//                                 ? res?.employerInfo?.employerName
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.employerInfo?.employeeId
//                                 ? res?.employerInfo?.employeeId
//                                 : "Not Available"}
//                             </td>
//                           </tr>
//                         ) : null}
//                         {selectedReportTypeForTabledata ===
//                           PREFERENCE_TYPES?.PAYMENT_DETAILS ? (
//                           <tr key={index}>
//                             <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {(currentPage - 1) * postPerPage + (index + 1)}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.invoiceInfo
//                                 ? res?.invoiceInfo
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.patientName
//                                 ? res?.patientName
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.patientUHID
//                                 ? res?.patientUHID
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.paymentDate
//                                 ? dateNew(res?.paymentDate)
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.status ? res?.status : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.paymentsAmount
//                                 ? res?.paymentsAmount / 100
//                                 : 0}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.paymentGateway
//                                 ? res?.paymentGateway
//                                 : "Not Available"}
//                             </td>
//                           </tr>
//                         ) : null}
//                         {selectedReportTypeForTabledata ===
//                           PREFERENCE_TYPES?.BILL_REPORT ? (
//                           <tr key={index}>
//                             <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {(currentPage - 1) * postPerPage + (index + 1)}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.visitDisplayId
//                                 ? res?.visitDisplayId
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.invoiceInfo?.invoiceDisplayId
//                                 ? res?.invoiceInfo?.invoiceDisplayId
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.customerInfo?.fullName}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.customerInfo?.gender
//                                 ? res?.customerInfo?.gender
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.customerToPay ? res?.customerToPay : 0}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.employerToPay ? res?.employerToPay : 0}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.payments?.[0]?.paymentStatus
//                                 ? res?.payments?.[0]?.paymentStatus
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.payments?.[0]?.paymentGateway
//                                 ? res?.payments?.[0]?.paymentGateway
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.payments?.[0]?.gatewayReferenceNo
//                                 ? res?.payments?.[0]?.gatewayReferenceNo
//                                 : "Not Available"}
//                             </td>

//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.referralInfo?.referralName
//                                 ? res?.referralInfo?.referralName
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.sourceOfAwareness?.awarenessSourceName
//                                 ? res?.sourceOfAwareness?.awarenessSourceName
//                                 : "Not Available"}
//                             </td>
//                             {/* <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                                   {res?.dueAmount ? res?.dueAmount : 0}
//                                 </td> */}
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.sponsorInfo?.sponsorAmount
//                                 ? res?.sponsorInfo?.sponsorAmount
//                                 : 0}
//                             </td>

//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.openInfo?.openedAt
//                                 ? dateNew(res?.openInfo?.openedAt)
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.customerInfo?.appUserInfo?.age
//                                 ? res?.customerInfo?.appUserInfo?.age
//                                 : "Not Available"}
//                             </td>

//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.customerInfo?.appUserInfo?.dob
//                                 ? moment(res?.appUserInfo?.dob).format(
//                                   "DD-MMM-YYYY"
//                                 )
//                                 : "Not Available"}
//                             </td>
//                           </tr>
//                         ) : null}
//                         {selectedReportTypeForTabledata ===
//                           PREFERENCE_TYPES?.TAX_REPORT ? (
//                           <tr key={index}>
//                             <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {(currentPage - 1) * postPerPage + (index + 1)}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.visitDisplayId
//                                 ? res?.visitDisplayId
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.invoiceInfo?.invoiceDisplayId
//                                 ? res?.invoiceInfo?.invoiceDisplayId
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.openInfo?.openedAt
//                                 ? dateNew(res?.openInfo?.openedAt)
//                                 : "not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.facilityInfo?.facilityName
//                                 ? res?.facilityInfo?.facilityName
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.sponsorInfo?.sponsorAmount
//                                 ? res?.sponsorInfo?.sponsorAmount
//                                 : 0}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.closedInfo?.closedAt
//                                 ? dateNew(res?.closedInfo?.closedAt)
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.customerToPay ? res?.customerToPay : 0}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.employerToPay ? res?.employerToPay : 0}
//                             </td>
//                           </tr>
//                         ) : null}

//                         {selectedReportTypeForTabledata ===
//                           PREFERENCE_TYPES?.BILL_CHARGE_REPORT ? (
//                           <tr key={index}>
//                             <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {(currentPage - 1) * postPerPage + (index + 1)}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.invoiceDisplayId
//                                 ? res?.invoiceDisplayId
//                                 : "Not Available"}
//                             </td>

//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.postedDate?.createdAt
//                                 ? dateNew(res?.postedDate?.createdAt)
//                                 : "Not Available"}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.itemName ? res?.itemName : "Not Available"}
//                             </td>

//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.unitPrice ? res?.unitPrice : 0}
//                             </td>

//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.netValue ? res?.netValue : 0}
//                             </td>
//                             <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.serviceType
//                                 ? res?.serviceType
//                                 : "Not Available"}
//                             </td>
//                           </tr>
//                         ) : null}

//                         {selectedReportTypeForTabledata ===
//                           PREFERENCE_TYPES?.DAY_BOOK ? (
//                           <tr key={index}>
//                             <td className="text-center px-4 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {(currentPage - 1) * postPerPage + (index + 1)}
//                             </td>
//                             <td className="text-center px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.paymentDate
//                                 ? /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(
//                                   res?.paymentDate
//                                 )
//                                   ? new Date(res?.paymentDate).toLocaleString()
//                                   : new Date(
//                                     res?.paymentDate * 1000
//                                   ).toLocaleString()
//                                 : "--"}
//                             </td>
//                             <td className="text-center px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.receiptNumber ? res?.receiptNumber : "--"}
//                             </td>
//                             <td className="text-center px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.type === BILL_TYPE?.CASH_PARTIAL_PAYMENT
//                                 ? RECEIPT_TYPE?.CASH_PARTIAL_PAYMENT
//                                 : res?.type === BILL_TYPE?.CASH_FULL_PAYMENT
//                                   ? RECEIPT_TYPE?.CASH_FULL_PAYMENT
//                                   : res?.type === BILL_TYPE?.SPONSOR_BILL_INVOICE
//                                     ? RECEIPT_TYPE?.SPONSOR_BILL_INVOICE
//                                     : res?.type === BILL_TYPE?.CREDIT
//                                       ? RECEIPT_TYPE?.DEPOSIT_CREDIT
//                                       : res?.type === BILL_TYPE?.DEBIT
//                                         ? RECEIPT_TYPE?.DEPOSIT_DEBIT
//                                         : res?.type === BILL_TYPE?.CREDITED
//                                           ? RECEIPT_TYPE?.CREDITED
//                                           : "--"}
//                             </td>
//                             <td className="text-center px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.uhid ? res?.uhid : "--"}
//                             </td>

//                             <td className="text-center px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.billNumber ? res?.billNumber : "--"}
//                             </td>
//                             <td className="text-center px-3 py-4 break-word text-sm text-gray-500">
//                               {res?.patientName ? res?.patientName : "--"}
//                             </td>
//                             <td className="text-center px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                               {res?.receiptAmount
//                                 ? isFloat(Number(res?.receiptAmount / 100))
//                                   ? Number(res?.receiptAmount / 100).toFixed(2)
//                                   : Number(res?.receiptAmount / 100) + ".00" ||
//                                   "-"
//                                 : "0.00"}
//                             </td>
//                           </tr>
//                         ) : null}
//                       </>
//                     ))}
//                   </tbody>
//                   <tfoot></tfoot>
//                 </table>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ReportDashboards;

// function isFloat(num: number) {
//   return typeof num === "number" && !Number.isInteger(num);
// }

import { useEffect, useReducer, useState } from "react";
import {
  Button,
  Card,
  Checkbox,
  DatePicker,
  message,
  Select,
  Statistic,
  TableProps,
} from "antd";
import moment from "moment";
import { FilePdfOutlined } from "@ant-design/icons";
import { CheckboxChangeEvent } from "antd/lib/checkbox";

import masterApprovalService from "../../services/master-approvals.service";
import DataTable from "../../common/DataTable/DataTableComponent";
import {
  disableFutureDates,
  formatUnixToDDMMYYYYWithTime,
} from "../../utilities/commons";
import { useFormatLabel } from "../../hooks/useFormatLabel";
import ordersService from "../../services/orders.service";
import { OrderStatistics } from "../../models/MedexOrder";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import generatePDFForDayBook from "./GeneratePdf";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

const filters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  reportType: null,
  myTransactions: true,
};

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "reportType":
      return { ...state, reportType: action.value };
    case "dateRange":
      return { ...state, dateRange: action.value };
    case "myTransactions":
      return { ...state, myTransactions: action.value };
    default:
      return { ...state, ...filters };
  }
};

const { RangePicker } = DatePicker;

const ReportDashboard = (props: any) => {
  const { templates, loggedInUser } = props;
  const { titleToSnake } = useFormatLabel();
  // state variables
  const scopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [showMyList, setShowMyList] = useState<boolean>(true);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [reportTempList, setReportTempList] = useState<any[]>([]);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [dataList, setDataList] = useState<any>([]);

  const columns: TableProps<any>["columns"] = [
    {
      key: "key",
      dataIndex: "key",
      title: "S.No",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-12">{index + 1}</div>;
      },
    },
    {
      key: "paymentInfo",
      dataIndex: "paymentInfo",
      title: "Receipt No",
      fixed: "left",
      render(value, record, index) {
        return (
          <div className="min-w-36">
            {value?.paymentDisplayId ||
              value?.transactionDisplayId ||
              record?.transactionTypeReceiptNo}
          </div>
        );
      },
    },
    {
      key: "paymentInfo",
      dataIndex: "paymentInfo",
      title: "Payment Date",
      render(value, record, index) {
        return (
          <div className="min-w-44">
            {formatUnixToDDMMYYYYWithTime(
              value?.paymentDate || value?.transactionDate || record?.createdAt
            )}
          </div>
        );
      },
    },
    {
      key: "transactionType",
      dataIndex: "transactionType",
      title: "Type",
      render(value, record, index) {
        if (record?.refundedInfo) {
          return <div className="min-w-24">{"Debit"}</div>;
        }
        if (record?.transactionType) {
          return (
            <div className="min-w-24">
              {record?.transactionType === "debit" ? "Debit" : "Credit"}
            </div>
          );
        }
        if (record?.orderType) {
          return (
            <div className="min-w-24">
              {record?.orderType === "corporate_agreement"
                ? "Sponsor"
                : "Retail"}
            </div>
          );
        }
      },
    },
    {
      key: "customerInfo",
      dataIndex: "customerInfo",
      title: "Patient UHID",
      render(value, record, index) {
        return <div className="min-w-32">{value.appUserDisplayId}</div>;
      },
    },
    {
      key: "customerInfo",
      dataIndex: "customerInfo",
      title: "Patient Name",
      render(value, record, index) {
        return <div className="min-w-36">{value.fullName}</div>;
      },
    },
    {
      key: "orderBillId",
      dataIndex: "orderBillId",
      title: "Bill No.",
      render(value, record, index) {
        if (value) {
          return <div className="min-w-32">{value || "--"}</div>;
        }
        if (record?.refBillId) {
          return <div className="min-w-32">{record?.refBillId}</div>;
        }
        if (record?.depositDisplayId) {
          return <div className="min-w-32">{record?.depositDisplayId}</div>;
        }
        if (record?.transactionTypeRefId) {
          return <div className="min-w-32">{record?.transactionTypeRefId}</div>;
        }
        return <div className="min-w-32">{"--"}</div>;
      },
    },
    {
      key: "paymentInfo",
      dataIndex: "paymentInfo",
      title: "Receipt Amount",
      fixed: "right",
      render(value, record, index) {
        let val =
          (value?.paymentAmount && value?.paymentAmount / 100) ||
          value?.refundedAmount ||
          (record?.transactionAmount &&
            Number(record?.transactionAmount) / 100);
        return (
          <div className="min-w-32">
            <Statistic
              prefix={"₹"}
              valueStyle={{ fontSize: "14px" }}
              precision={2}
              value={val}
            />
          </div>
        );
      },
    },
  ];

  // side-effects
  useEffect(() => {
    if (scopes && templates && templates.length > 0) {
      getList();
      const prefInfo: any = scopes.find((item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS);
      const chartsPref: any = prefInfo.preferenceInfo.ordersChart.config;
      setShowMyList(chartsPref.isStatisticsForRole === OrderStatistics.FACITITY_MANAGER_STATISTICS);
    }
  }, [templates, scopes]);

  async function getList() {
    try {
      setLoading(true);
      const result: any = await masterApprovalService.getReportCategoryList();
      setReportTempList(result.data.reportTemplateList);
    } catch (error: any) {
      console.error(error);
      message.error(`Something went wrong. Try again.`, 2);
    } finally {
      setLoading(false);
    }
  }

  async function generateReport() {
    try {
      setLoading(true);
      const reportInfo: any = reportTempList.find(
        (item: any) => item.reportTemplateId === filterState.reportType
      );
      const reportName: string = titleToSnake(
        reportInfo.reportTemplateName
      ).toUpperCase();
      let payload: any = {
        data: [
          {
            facilityIds: [loggedInUser?.decodedTokenInfo?.facility?.facilityId],
            fields: reportInfo.reportTemplateColumns,
            from: moment(filterState.dateRange[0]).startOf("day").unix(),
            to: moment(filterState.dateRange[1]).endOf("day").unix(),
          },
        ],
      };
      if (filterState.myTransactions) {
        payload = {
          ...payload,
          data: [
            {
              ...payload.data[0],
              resourceIds: [loggedInUser?.resourceId],
            },
          ],
        };
      }
      const result: any = await ordersService.getReportList(
        loggedInUser?.decodedTokenInfo?.azp,
        reportName,
        payload
      );
      if (result?.data?.data) {
        let list =
          result?.data?.data?.flatMap((item: any) => {
            const paymentsArray = item.payments || [];
            const refundedArray = item.refundedInfo || [];
            const paymentsInfoArray = item.paymentInfo || [];
            // Combine both arrays
            const combined = [
              ...paymentsArray,
              ...refundedArray,
              ...paymentsInfoArray,
            ];
            if (combined.length) {
              return combined.map((entry: any) => ({
                ...item,
                paymentInfo: entry,
              }));
            } else {
              // If neither exists, keep the item with null
              return [{ ...item, paymentInfo: null }];
            }
          }) || [];
        let sortedList = list.sort((a: any, b: any) => {
          const getDate = (item: any) =>
            item.paymentInfo?.paymentDate ||
            item.paymentInfo?.transactionDate ||
            item.createdAt ||
            0; // fallback if all missing

          return getDate(b) - getDate(a); // descending: latest first
        });
        setDataList(sortedList);
      }
    } catch (error: any) {
      console.error(error);
      message.error(`Error while fetching report. Try again.`, 2);
    } finally {
      setLoading(false);
    }
  }

  function resetFilters() {
    filterDispatch({});
    setDataList([]);
  }

  function renderTitle() {
    return (
      <div className="w-full flex justify-between items-center">
        <div className="text-md">Total Record(s): <strong>{dataList.length}</strong></div>
        <Button
          disabled={dataList.length === 0}
          onClick={() => downloadAsPDF()}
          icon={<FilePdfOutlined />}
          className="flex items-center rounded-md bg-red-500 text-white bg-red-700 border-red-700"
        >
          Download PDF
        </Button>
      </div>
    );
  }

  function downloadAsPDF() {
    const reportInfo: any = reportTempList.find(
      (item: any) => item.reportTemplateId === filterState.reportType
    );
    generatePDFForDayBook(
      dataList,
      filterState.dateRange,
      reportInfo,
      loggedInUser
    );
  }

  return (
    <>
      <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-2 items-center text-[#0081a0] sticky top-0 z-10">
        <img
          src="/icons/book-svgrepo.svg"
          alt="Empty Icon"
          width={20}
          height={20}
        />
        Day Book Report(s) Dashboard
      </div>
      <div className="content p-2">
        <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
          <div className="flex justify-between">
            <div className="flex items-center gap-4" id="billingHeader">
              <div className="flex flex-col gap-1">
                <label htmlFor="rangePicker" className="text-md font-normal">
                  Filter by Date
                </label>
                <RangePicker
                  id="rangePicker"
                  className="rounded-md hover:border-blue-500 w-60"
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
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="reportType" className="text-md font-normal">
                  Report Type
                </label>
                <Select
                  id="reportType"
                  value={filterState.reportType}
                  placeholder="Select Report Type"
                  loading={loading}
                  className="w-60"
                  options={templates?.map((item: any) => ({
                    label: item.reportTemplateName,
                    value: item.reportTemplateId,
                  }))}
                  onChange={(e: any) =>
                    filterDispatch({ type: "reportType", value: e })
                  }
                />
              </div>
              {showMyList && <div className="flex flex-col gap-1">
                <label htmlFor="checkbox" className="text-md font-normal">
                  &nbsp;
                </label>
                <Checkbox
                  checked={filterState.myTransactions}
                  id="checkbox"
                  onChange={(e: CheckboxChangeEvent) =>
                    filterDispatch({
                      type: "myTransactions",
                      value: e.target.checked,
                    })
                  }
                >
                  My Transactions
                </Checkbox>
              </div>}
            </div>
            <div className="flex gap-2 items-end">
              <Button
                onClick={() => generateReport()}
                disabled={filterState.reportType === null}
                loading={loading}
                className="rounded-md text-white font-semibold bg-[#007a9e] border-[#007a9e]"
              >
                Generate Report
              </Button>
              <Button
                onClick={() => resetFilters()}
                loading={loading}
                className="rounded-md text-[#007a9e] border-[#007a9e] font-semibold"
              >
                Reset Filters
              </Button>
            </div>
          </div>
          <div className="mt-4">
            <DataTable
              columns={columns}
              title={renderTitle}
              dataSource={dataList}
              loading={loading}
              rowKey={"id"}
              emptyText="No Records Found"
              scrollY={500}
            />
          </div>
        </Card>
      </div>
    </>
  );
};

export default ReportDashboard;
