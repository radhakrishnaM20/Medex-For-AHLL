// import ReactEcharts  from "echarts-for-react";
// import "react-date-range/dist/styles.css"; // main style file
// import "react-date-range/dist/theme/default.css"; // theme css file
// import ordersService from "../../services/orders.service";
// import { addDays } from "date-fns";
// import { useAppSelector } from "../../redux/hooks";
// import { useEffect, useState } from "react";
// import {
//   DepositStatus,
//   MedexOrderStatus,
//   MedexOrdertransactionType,
//   MedexOrderType,
//   OrderStatistics
// } from "../../models/MedexOrder";
// import ahllCashAcknowledgmentService from "../../services/cashAknowledgement.service";
// import AlertMesseages from "./AlertMesseages";
// import { DatePicker, Button, Row, Col, Card, Statistic } from "antd";
// import { PAYMENT_MODES, PREFERENCE_TYPES } from "../../constants";
// import depositservice from "../../services/deposit.service";
// import patientDepositService from "../../services/patientDeposit.service";
// import DailogBox from "./DailogBox";
// import "antd/dist/antd.css";
// const moment = require("moment");
// import 'moment-timezone';
// import dynamic from "next/dynamic";
// import { disableFutureDates } from "../../utilities/commons";

// const { RangePicker } = DatePicker;
// class TabNames {
//   static ORDERS_STATISTICS = "Orders Statistics";
//   static CASH_ACKNOWLEDGE = "Cash Acknowledge";
// }
// const DEFAULT_DATE_RANGE: any = [
//   moment.tz("Asia/Kolkata").startOf('day'),
//   moment.tz("Asia/Kolkata").endOf('day')
// ];
// const NoSSRChart = dynamic(() => import("echarts-for-react"), { ssr: false });
// const OrderStatus = () => {
//   const [orderTypeCount, setOrderTypeCount] = useState({
//     retail: 0,
//     custom: 0,
//     corporate: 0,
//     depositService: 0,
//     depositHistory: 0,
//     depositAdjust: 0,
//     cancelledAdjust: 0,
//   });
//   const [orderTypeCountTotalAmount, setOrderTypeCountTotalAmount] = useState({
//     retail: 0,
//     custom: 0,
//     corporate: 0,
//     depositService: 0,
//     depositHistory: 0,
//     depositAdjust: 0,
//     cancelledAdjust: 0,
//   });
//   const [ordersTransationMode, setOrdersTransationMode] = useState({
//     phonepe: 0,
//     gpay: 0,
//     cash: 0,
//     razorpay: 0,
//     pinelabs: 0,
//     loyaltypoints: 0,
//     deposit: 0,
//     creditcard: 0,
//     debitcard: 0,
//     neft: 0,
//     depositdebit: 0,
//     depositservice: 0,
//     paytm: 0,
//     upipayment: 0,
//     patientfinance: 0,
//     bajajfinance: 0,
//     earlyfinance: 0,
//     paymentgateway: 0,
//   });
//   const [orderStatusCount, setOrderStatusCount] = useState<any>({
//     newOrders: 0,
//     openOrders: 0,
//     closedOrders: 0,
//     partially_cancelledOrders: 0,
//     cancelledOrders: 0,
//     pendingOrders: 0,
//     cancellation_in_progressOrders: 0,
//     custom_approval_in_progressOrders: 0,
//     emi_approval_in_progressOrders: 0,
//     rejectedOrders: 0,
//   });
//   const [fmDenominationCount, setFmDenominationCount] = useState<any>(0);
//   const [denominationCount, setDenominationCount] = useState<any>(0);
//   const [totalOrderList, setTotalOrderList] = useState<any>();
//   const [depositHistoryList, setDepositHistoryList] = useState<any>();
//   const [depositServiceList, setDepositServiceList] = useState<any>();
//   const [displayDatePicker, setDisplayDatePicker] = useState(false);
//   const [totalDepositServiceCount, setTotalDepositServiceCount] = useState(0);
//   const [totalOrdersAmount, setTotalOrdersAmount] = useState<any>(0);
//   const [exeededAmount, setExceededAmount] = useState<Number>();
//   let [orderCashPerDay, setOrderCashPerDay] = useState<any>(0);
//   let [todayOrderCashPerDay, setTodayOrderCashPerDay] = useState<any>(0)
//   const [cashIsLoding, setCashIsLoding] = useState(true);
//   const [openCalendar, setOpenCalendar] = useState<boolean>(false);

//   function classNames(...classes: any) {
//     return classes.filter(Boolean).join(" ");
//   }

//   const [dateFilters, setDateFilters] = useState<any>({
//     from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
//     to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
//   });
//   // console.log("dateFiltersdateFilters", dateFilters)
//   const [selectedDateRanges, setSelectedDateRanges] =
//     useState<any>(DEFAULT_DATE_RANGE);

//   function onTabSelected(tab: any) {
//     setTabs(
//       tabs.map((t: any) => {
//         t.current = t.name === tab.name;
//         return t;
//       })
//     );
//   }
//   const people = [
//     {
//       name: "Lindsay Walton",
//       title: "Front-end Developer",
//       email: "lindsay.walton@example.com",
//       role: "Member",
//     },
//     // More people...
//   ];
//   const [tabs, setTabs] = useState([
//     { name: TabNames.ORDERS_STATISTICS, href: "#", current: true, value: "isOrderStatisticsEnable" },
//     { name: TabNames.CASH_ACKNOWLEDGE, href: "#", current: false, value: "isCashAcknowledgeEnable" },
//   ]);

//   const intialDenominations = [
//     { varient: 2000, count: 0 },
//     { varient: 500, count: 0 },
//     { varient: 200, count: 0 },
//     { varient: 100, count: 0 },
//     { varient: 50, count: 0 },
//     { varient: 20, count: 0 },
//     { varient: 10, count: 0 },
//     { varient: 1, count: 0 },
//   ];

//   const intialDenominations1 = [
//     { varient: 2000, count: 0 },
//     { varient: 500, count: 0 },
//     { varient: 200, count: 0 },
//     { varient: 100, count: 0 },
//     { varient: 50, count: 0 },
//     { varient: 20, count: 0 },
//     { varient: 10, count: 0 },
//     { varient: 1, count: 0 },
//   ];
//   const [fmAcknowledgedCash, setFmAcknowledgedCash] = useState<any>([0]);
//   const [denominations, setDenominations] = useState(intialDenominations1);
//   const [message, setMessage] = useState("");
//   const [availableCash, setAvailableCash] = useState(0);
//   const [flag, setFlag] = useState(false);
//   const [tableFalg, setTableFlag] = useState(false);
//   const [reamrks, setRemarks] = useState("");
//   const [creditNotesCount, setCreditNotesCount] = useState(0);
//   const [getAcknowledgementsState, setgetAcknowledgementsState] = useState<any>(
//     []
//   );
//   const [getAcknowledgementsStateForToday, setgetAcknowledgementsStateForToday] = useState<any>(
//     []
//   );
//   const [fmFlag, setFmFlag] = useState(false);
//   const [fmCollectedCash, setFmCollectedCash] = useState<any>();
//   const [roleCount, setRoleCount] = useState<any>(0);
//   const [roleCountForToday, setRoleCountForToday] = useState<any>(0);
//   const [open, setOpen] = useState(false);
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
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
//       let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
//       // console.log(preferneces, "preferneces")
//       setOneHubUserPreferences(preferneces)
//       let navPreferences: any = preferneces && preferneces.preferenceInfo ?
//         Object.keys(preferneces.preferenceInfo?.ordersChart?.config).map((key: any) => ({
//           key: key,
//           value: preferneces.preferenceInfo.ordersChart.config[key]
//         })) :
//         [];
//       let objTabs = tabs?.filter((defaultTabs) => navPreferences?.some((scopes: any) => defaultTabs?.value === scopes.key && scopes?.value === true))
//       setTabs(() => objTabs);
//     }
//   };

//   const getAllTheRecordsForCash = async () => {
//     let orderStatus;
//     let depositPatientHistory;
//     let depositService;
//     let allPayments: any = [];
//     let allPaymentsByDate: any = [];
//     let orderCashPerDayForCash;
//     let acknowledgedAmount = 0; // Initialize acknowledged amount
//     let creditNoteStatus;
//     let paramsForToday = {
//       facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//       resourceId: loggedInUser?.resourceId,
//       fromDate: dateFilters?.from,
//       toDate: dateFilters?.to
//     }
//     let totalCash = 0;
//     if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics?.FACITITY_MANAGER_STATISTICS) {
//       delete paramsForToday.resourceId;

//       // Get order status for facility manager
//       orderStatus = await ordersService.getOrderChartsList(
//         loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//         moment().startOf("day").unix(),
//         moment().endOf("day").unix()
//       );

//       // Get patient deposit history for facility manager
//       depositPatientHistory = await patientDepositService.getPatientDepositHistories(
//         loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//         moment().startOf("day").unix(),
//         moment().endOf("day").unix()
//       );

//       // Get deposit history for facility manager
//       depositService = await depositservice.getDepositHistories(
//         loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//         moment().startOf("day").unix(),
//         moment().endOf("day").unix()
//       );

//       // Get cash acknowledgement filters for facility manager
//       const res = await ahllCashAcknowledgmentService.getCashAcknowledgeFilters(paramsForToday);
//       // console.log(res, "resresresresresresresresresresresresresres");
//       if (res.status === 200) {
//         // console.log("rwwrwrwwrwrwrwr", res);
//         orderCashPerDayForCash = res?.data?.cashReport
//           ?.reduce((accumulator: any, items: any) => {
//             return (
//               Number(accumulator) +
//               Number(items?.receivedAmount ? items?.receivedAmount : 0)
//             );
//           }, 0);
//         // Filter and calculate total cash for acknowledged reports
//         let fdeTableDataForAcknowledged = res?.data?.cashReport
//           ?.filter((report: any) => report?.acknowledgeStatus === "transfered" && report.acknowledgedBy?.resourceId === loggedInUser?.resourceId)
//           ?.sort((a: any, b: any) => b.cashAcknowledgeTimeStamp - a.cashAcknowledgeTimeStamp);

//         let objCashPerDayAcknowledged = fdeTableDataForAcknowledged?.reduce((accumulator: any, items: any) => {
//           return accumulator + (Number(items?.availableCash ? items?.availableCash : 0));
//         }, 0);

//         // Filter and calculate total cash for collected reports
//         let fdeTableDataForCollected = res?.data?.cashReport
//           ?.filter((report: any) => report?.acknowledgeStatus === "Collected")
//           ?.sort((a: any, b: any) => b.cashAcknowledgeTimeStamp - a.cashAcknowledgeTimeStamp);

//         let objCashPerDayCollected = fdeTableDataForCollected?.reduce((accumulator: any, items: any) => {
//           return accumulator + (Number(items?.receivedAmount ? items?.receivedAmount : 0));
//         }, 0);

//         // Combine the totals
//         let totalAcknowledgedAmount = objCashPerDayAcknowledged ? objCashPerDayAcknowledged : 0;
//         let totalCollectedAmount = objCashPerDayCollected ? objCashPerDayCollected : 0;
//         totalCash = Number(totalCollectedAmount) - Number(totalAcknowledgedAmount);

//       }

//     } else if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics?.FDE_STATISTICS) {
//       // Get order status for FDE
//       orderStatus = await ahllCashAcknowledgmentService.getOrdersByResourceId({
//         facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//         resourceId: loggedInUser?.resourceId,
//         fromDate: moment().startOf("day").unix(),
//         toDate: moment().endOf("day").unix()
//       });

//       // Get patient deposit history for FDE
//       depositPatientHistory = await patientDepositService.getPatientDepositHistories(
//         loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//         moment().startOf("day").unix(),
//         moment().endOf("day").unix(),
//         loggedInUser?.resourceId
//       );

//       // Get deposit history for FDE
//       depositService = await depositservice.getDepositHistories(
//         loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//         moment().startOf("day").unix(),
//         moment().endOf("day").unix(),
//         loggedInUser?.resourceId
//       );

//       // Get cash acknowledgement filters for FDE
//       const res = await ahllCashAcknowledgmentService.getCashAcknowledgeFilters(paramsForToday);
//       // console.log(res, "resresresresresresresresresresresresresres");
//       if (res.status === 200) {
//         // console.log("rwwrwrwwrwrwrwr", res);
//         orderCashPerDayForCash = res?.data?.cashReport
//           ?.reduce((accumulator: any, items: any) => {
//             return (
//               Number(accumulator) +
//               Number(items?.receivedAmount ? items?.receivedAmount : 0)
//             );
//           }, 0);
//         let fdeTableDataForToday: any = res?.data?.cashReport
//           ?.filter((report: any) => report?.acknowledgeStatus === "acknowledged" || report?.acknowledgeStatus === "Collected")
//           ?.sort((a: any, b: any) => b.cashAcknowledgeTimeStamp - a.cashAcknowledgeTimeStamp);

//         let objCashPerDay = fdeTableDataForToday?.reduce((accumulator: any, items: any) => {
//           if (items?.paymentDate >= dateFilters?.from && items?.paymentDate <= dateFilters?.to) {
//             return accumulator + (Number(items?.availableCash ? items?.availableCash : 0));
//           }
//         }, 0);
//         totalCash = objCashPerDay;
//         // console.log("fdeTableDataForTodayfdeTableDataForToday", fdeTableDataForToday, objCashPerDay)

//       }
//     }

//     // Combine payment lists
//     const paymentOrderList = orderStatus?.data?.orders?.flatMap((order: any) => order?.payments) || [];
//     // console.log(orderStatus?.data?.orders, paymentOrderList, "orderStatus?.data?.orders");
//     const paymentDepositList = depositPatientHistory?.data?.depositHistoryData?.flatMap((deposit: any) => deposit?.paymentInfo) || [];
//     const paymentDepositHistoryList = depositService?.data?.depositData?.flatMap((deposit: any) => deposit?.payments) || [];
//     allPayments = paymentOrderList.concat(paymentDepositList, paymentDepositHistoryList);

//     allPaymentsByDate = allPayments?.filter((objPays: any) => objPays?.paymentDate >= dateFilters?.from && objPays?.paymentDate <= dateFilters?.to);
//     // Calculate total cash payment amount
//     let totalCashPaymentAmount = allPayments
//       .filter((payment: any) => payment?.paymentGateway === PAYMENT_MODES?.CASH && payment?.paymentDate >= dateFilters?.from && payment?.paymentDate <= dateFilters?.to && payment?.paymentReceivedBy === loggedInUser?.resourceId)
//       .reduce((total: any, payment: any) => total + payment.paymentAmount / 100, 0);

//     // // If user is Facility Manager, subtract acknowledged amount
//     // if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics?.FACITITY_MANAGER_STATISTICS) {
//     //   totalCashPaymentAmount -= acknowledgedAmount;
//     // }

//     // Set the total cash payment amount

//     if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics?.FACITITY_MANAGER_STATISTICS) {
//       setTodayOrderCashPerDay(totalCashPaymentAmount + totalCash);
//       setRoleCountForToday(() => totalCashPaymentAmount + totalCash)
//     }
//     else if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics?.FDE_STATISTICS) {
//       setTodayOrderCashPerDay(totalCashPaymentAmount);
//       setRoleCountForToday(() => totalCashPaymentAmount - totalCash)

//     }
//     // console.log("Total Cash Payment Amount:", totalCash, totalCashPaymentAmount);
//   };

//   let orderStatus: any;
//   let depositPatientHistory: any;
//   let depositService: any;
//   let depositServiceCount: any;
//   let OrderCash = 0;
//   let pinelabsAmount = 0;
//   let loyaltyPointsAmount = 0;
//   let paidOrdersAmount = 0;
//   let phonePayAmount = 0;
//   let gPayAmount = 0;
//   let emiAmount = 0;
//   let depositAmount = 0;
//   let creditCardAmount = 0;
//   let debitCardAmount = 0;
//   let neftAmount = 0;
//   let cardAmount = 0;
//   let depositServiceAmount = 0;
//   let billCreditAmount = 0;
//   let depositCreditAmount = 0;
//   let paytmAmount = 0;
//   let upiPaymentAmount = 0;
//   let patientFinanceAmount = 0;
//   let bajajFinAmount = 0;
//   let earlyFinAmount = 0;
//   let roleWise: any;
//   let razoPayAmount = 0;
//   let retailOrdersAllAmountTotal = 0;
//   let customOrdersAllAmountTotal = 0;
//   let corporateOrdersAllAmountTotal = 0;
//   let depositServiceAllAmountTotal = 0;
//   let depositPatientHistoryAllAmountTotal = 0;
//   let depositAdjustAllAmountTotal = 0;
//   let cancelledRefundedAmountTotal = 0;
//   let allPayments: any = [];
//   let creditNoteStatus: any;
//   let RefundedAmount = 0;
//   let paymentGateWay = 0;
//   const [date, setDate] = useState([
//     {
//       startDate: new Date(),
//       endDate: addDays(new Date(), 0),
//       key: "selection",
//     },
//   ]);

//   const [fromDateFilter, setFromDateFilter] = useState(
//     date?.[0]?.startDate.toLocaleDateString()
//   );
//   const [toDateFilter, setToDateFilter] = useState(
//     addDays(date?.[0]?.endDate, 0).toLocaleDateString()
//   );

//   const loggedInUser: any = useAppSelector(
//     (state: any) => state.loggedInUserInfo
//   );
//   // console.log("loggedInUserloggedInUser", oneHubUserPreferences, loggedInUser)
//   const getData = async (

//     fromDateFilter: any,
//     toDateFilter: any,
//     date = new Date()
//   ) => {

//     try {
//       depositServiceAmount = 0;
//       if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics?.FACITITY_MANAGER_STATISTICS) {
//         orderStatus = //await ordersService.getOrderList(
//           await ahllCashAcknowledgmentService.getOrdersByResourceId(
//             {
//               facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               fromDate: fromDateFilter,
//               toDate: toDateFilter, //toDateFilter?.e ndOf("day").unix(),
//             }
//           );

//         setFmFlag(true);
//         // console.log("orderStatusorderStatusorderStatus", orderStatus?.data?.orders)
//         setTotalOrderList(() => orderStatus);

//         let from = dateFilters.from;
//         let to = dateFilters.to;

//         depositPatientHistory = await patientDepositService.getPatientDepositHistories(loggedInUser?.decodedTokenInfo?.facility?.facilityId, from, to);
//         // console.log(depositPatientHistory, "deposittatus")

//         depositService = await depositservice.getDepositHistories(loggedInUser?.decodedTokenInfo?.facility?.facilityId, from, to);
//         // console.log(depositPatientHistory?.data?.depositHistoryData, depositService?.data?.depositData, orderStatus?.data?.orders, "depositServiceListdepositServiceList")
//         setDepositServiceList(depositService?.data?.depositData)

//         setDepositHistoryList(depositPatientHistory?.data?.depositHistoryData)

//         //get Credit Notes For Facility Manager

//         creditNoteStatus = await ahllCashAcknowledgmentService.getCreditNotesByResourceId({
//           facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//           fromDate: dateFilters?.from,
//           toDate: dateFilters?.to
//         });
//         const paymentOrderList = orderStatus?.data?.orders?.flatMap((order: any) => order?.payments);
//         // console.log(paymentOrderList, "paymentOrderList11111")
//         const paymentDepositList = depositPatientHistory?.data?.depositHistoryData?.flatMap((deposit: any) => {
//           if (deposit?.paymentInfo && deposit?.transactionType === 'credit') {
//             return deposit?.paymentInfo;
//           }
//           return [];
//         });
//         // console.log(paymentDepositList, depositPatientHistory?.data?.depositHistoryData, "paymentDepositList11111");
//         const paymentDepositHistoryList = depositService?.data?.depositData?.flatMap((deposit: any) => deposit?.payments);
//         // console.log(paymentDepositHistoryList, paymentOrderList, paymentDepositList, "paymentDepositHistorylist1111");

//         allPayments = paymentOrderList.concat(paymentDepositList, paymentDepositHistoryList);

//         // Create a Set from the combined payment lists to automatically remove duplicates
//         const uniquePaymentsSet = new Set(allPayments);

//         // Convert the Set back to an array
//         const uniquePayments = Array.from(uniquePaymentsSet);

//         // console.log(uniquePayments, creditNoteStatus, "uniquePayments");

//         const totalCashPaymentAmount = allPayments
//           .filter((payment: any) => payment?.paymentGateway === PAYMENT_MODES?.CASH && payment?.paymentDate >= dateFilters?.from && payment?.paymentDate <= dateFilters?.to)
//           .reduce((total: any, payment: any) => total + payment.paymentAmount / 100, 0);
//         setOrderCashPerDay(() => totalCashPaymentAmount)
//         // console.log(totalCashPaymentAmount, "totalCashPaymentAmount")
//       }
//       else if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics?.FDE_STATISTICS) {

//         orderStatus =
//           await ahllCashAcknowledgmentService.getOrdersByResourceId({
//             facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//             resourceId: loggedInUser?.resourceId,
//             fromDate: fromDateFilter,
//             toDate: toDateFilter, //toDateFilter?.e ndOf("day").unix(),
//           });

//         setTotalOrderList(() => orderStatus);
//         // console.log("orderStatus?.data?.orders", orderStatus?.data?.orders)
//         let params = {
//           facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//           resourceId: loggedInUser?.resourceId,
//           fromDate: fromDateFilter,
//           toDate: toDateFilter,
//         };

//         //get Credit Notes For Facility Manager

//         creditNoteStatus = await ahllCashAcknowledgmentService.getCreditNotesByResourceId({
//           facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//           resourceId: loggedInUser?.resourceId,
//           fromDate: dateFilters?.from,
//           toDate: dateFilters?.to
//         });

//         let from = dateFilters.from;
//         let to = dateFilters.to;

//         depositPatientHistory = await patientDepositService.getPatientDepositHistories(loggedInUser?.decodedTokenInfo?.facility?.facilityId, from, to, loggedInUser?.resourceId);
//         // console.log(depositPatientHistory, "deposittatus")

//         depositService = await depositservice.getDepositHistories(loggedInUser?.decodedTokenInfo?.facility?.facilityId, from, to, loggedInUser?.resourceId);
//         // console.log(depositPatientHistory?.data?.depositHistoryData, depositService?.data?.depositData, orderStatus?.data?.orders, "depositServiceListdepositServiceList")
//         setDepositServiceList(depositService?.data?.depositData)

//         setDepositHistoryList(depositPatientHistory?.data?.depositHistoryData)

//         const paymentOrderList = orderStatus?.data?.orders?.flatMap((order: any) => order?.payments);
//         // console.log(paymentOrderList, "paymentOrderList11111")
//         const paymentDepositList = depositPatientHistory?.data?.depositHistoryData?.flatMap((deposit: any) => {
//           if (deposit?.paymentInfo && deposit?.transactionType === 'credit') {
//             return deposit?.paymentInfo;
//           }
//           return [];
//         });
//         // console.log(paymentDepositList, depositPatientHistory?.data?.depositHistoryData, "paymentDepositList11111");
//         const paymentDepositHistoryList = depositService?.data?.depositData?.flatMap((deposit: any) => deposit?.payments);
//         // console.log(paymentDepositHistoryList, paymentOrderList, paymentDepositList, "paymentDepositHistorylist1111");

//         let allPaymentsForCombinePayments = paymentOrderList.concat(paymentDepositList, paymentDepositHistoryList);

//         const uniquePaymentDisplayIds: any = [];

//         allPaymentsForCombinePayments?.forEach((payment: any) => {

//           if (!uniquePaymentDisplayIds[payment.paymentDisplayId]) {

//             uniquePaymentDisplayIds[payment.paymentDisplayId] = payment;
//           }
//         });
//         const uniquePaymentObjects = Object.values(uniquePaymentDisplayIds);
//         allPayments = uniquePaymentObjects;
//         // console.log(uniquePaymentObjects, "uniquePaymentObjects");

//         const totalCashPaymentAmount = allPayments
//           .filter((payment: any) => payment?.paymentGateway === PAYMENT_MODES?.CASH && payment?.paymentDate >= dateFilters?.from && payment?.paymentDate <= dateFilters?.to)
//           .reduce((total: any, payment: any) => total + payment.paymentAmount / 100, 0);

//         setOrderCashPerDay(() => totalCashPaymentAmount)
//         // console.log("Total Cash Payment Amount:", totalCashPaymentAmount);
//       }

//       paidOrdersAmount = 0;
//       // console.log(depositPatientHistory, allPayments?.filter((objfil: any) => objfil?.paymentGateway === PAYMENT_MODES?.DEPOSITSERVICE), "thisDepositeArr")

//       allPayments?.map((payMode: any) => {
//         if (payMode?.paymentDate >= dateFilters?.from && payMode?.paymentDate <= dateFilters?.to) {
//           if (payMode?.paymentGateway === PAYMENT_MODES?.PHONEPE) {
//             phonePayAmount =
//               Number(phonePayAmount) + Number(payMode.paymentAmount / 100);
//           }

//           if (payMode?.paymentGateway === PAYMENT_MODES?.GPAY) {
//             gPayAmount =
//               Number(gPayAmount) + Number(payMode.paymentAmount / 100);
//           }

//           if (payMode?.paymentGateway === PAYMENT_MODES?.RAZORPAY) {
//             razoPayAmount =
//               Number(razoPayAmount) + Number(payMode.paymentAmount / 100);
//           }

//           if (payMode?.paymentGateway === PAYMENT_MODES?.PINELABS) {
//             pinelabsAmount =
//               Number(pinelabsAmount) + Number(payMode.paymentAmount / 100);
//           }

//           if (payMode?.paymentGateway === PAYMENT_MODES?.LOYALTYPOINT) {
//             loyaltyPointsAmount =
//               Number(loyaltyPointsAmount) + Number(payMode.paymentAmount / 100);
//           }

//           if (payMode?.paymentGateway === PAYMENT_MODES?.EMI) {
//             emiAmount =
//               Number(emiAmount) + Number(payMode.paymentAmount / 100);
//           }
//           if (payMode?.paymentGateway === PAYMENT_MODES?.PINELABS) {
//             pinelabsAmount =
//               Number(pinelabsAmount) + Number(payMode.paymentAmount / 100);
//           }

//           if (payMode?.paymentGateway === PAYMENT_MODES?.MEDEX_PATIENTDEPOSIT) {
//             depositAmount =
//               Number(depositAmount) + Number(payMode.paymentAmount / 100);
//           }
//           // alert(depositServiceAmount);
//           if (payMode?.paymentGateway === PAYMENT_MODES?.DEPOSITSERVICE) {
//             depositServiceAmount =
//               Number(depositServiceAmount) + Number(payMode.paymentAmount / 100);
//           }
//           // console.log(depositServiceAmount, "depositServiceAmount11111")

//           if (payMode?.paymentGateway === PAYMENT_MODES?.CREDIT_CARD) {
//             creditCardAmount =
//               Number(creditCardAmount) + Number(payMode.paymentAmount / 100);
//           }

//           if (payMode?.paymentGateway === PAYMENT_MODES?.DEBIT_CARD) {
//             debitCardAmount =
//               Number(debitCardAmount) + Number(payMode.paymentAmount / 100);
//           }

//           if (payMode?.paymentGateway === PAYMENT_MODES?.NEFT) {
//             neftAmount =
//               Number(neftAmount) + Number(payMode.paymentAmount / 100);
//           }
//           if (payMode?.paymentGateway === PAYMENT_MODES?.Bill_Credit) {
//             billCreditAmount =
//               Number(billCreditAmount) + Number(payMode.paymentAmount / 100);
//           }

//           if (payMode?.paymentGateway === PAYMENT_MODES?.DEPOSIT_Credit) {
//             depositCreditAmount =
//               Number(depositCreditAmount) + Number(payMode.paymentAmount / 100);
//           }

//           if (payMode?.paymentGateway === PAYMENT_MODES?.PAYTM) {
//             paytmAmount =
//               Number(paytmAmount) + Number(payMode.paymentAmount / 100);
//           }

//           if (payMode?.paymentGateway === PAYMENT_MODES?.UPIPAYMENT) {
//             upiPaymentAmount =
//               Number(upiPaymentAmount) + Number(payMode.paymentAmount / 100);
//           }

//           if (payMode?.paymentGateway === PAYMENT_MODES?.PATIENTFINANCE) {
//             patientFinanceAmount =
//               Number(patientFinanceAmount) + Number(payMode.paymentAmount / 100);
//           }

//           if (payMode?.paymentGateway === PAYMENT_MODES?.BAJAJFINANCE) {
//             bajajFinAmount =
//               Number(bajajFinAmount) + Number(payMode.paymentAmount / 100);
//           }
//           if (payMode?.paymentGateway === PAYMENT_MODES?.EARLYFINANCE) {
//             earlyFinAmount =
//               Number(earlyFinAmount) + Number(payMode.paymentAmount / 100);
//           }
//           if (payMode?.paymentGateway === PAYMENT_MODES?.PAYMENT_GATEWAY) {
//             paymentGateWay =
//               Number(paymentGateWay) + Number(payMode.paymentAmount / 100);
//           }
//         }
//       });

//       if (allPayments?.length > 0) {
//         // console.log(allPayments, "allPaymentsallPayments")
//         let objCash = allPayments?.reduce(
//           (accumulator: any, items: any) => {
//             if (items?.paymentGateway !== PAYMENT_MODES?.DEPOSITSERVICE && items?.paymentDate >= dateFilters?.from && items?.paymentDate <= dateFilters?.to) {
//               return Number(accumulator) + Number(items?.paymentAmount / 100);
//             } else {
//               return Number(accumulator) + 0;
//             }
//           },
//           0
//         );
//         paidOrdersAmount = Number(paidOrdersAmount) + Number(objCash);
//         // console.log(objCash, paidOrdersAmount, "paidOrdersAmountpaidOrdersAmountpaidOrdersAmount")
//       } else {
//         paidOrdersAmount = 0;
//         // setTotalOrdersAmount(0);
//       }
//       const objCredits = creditNoteStatus?.data?.creditNotes.reduce((accumulator: any, currentValue: any) => {
//         return accumulator.concat(currentValue?.refundedInfo);
//       }, []);
//       RefundedAmount = creditNoteStatus?.data?.creditNotes?.length > 0 ?
//         objCredits?.reduce((accumulator: any, items: any) => {
//           if (items?.transactionDate >= dateFilters?.from && items?.transactionDate <= dateFilters?.to) {
//             // console.log(items, accumulator, "objCreditNotesobjCreditNotes");
//             return Number(accumulator) + Number(items?.refundedAmount);
//           } else {
//             return Number(accumulator) + 0;
//           }
//         },
//           0) : 0;

//       paidOrdersAmount = Number(paidOrdersAmount) - Number(RefundedAmount);
//       cancelledRefundedAmountTotal = Number(RefundedAmount);
//       setTotalOrdersAmount(() => paidOrdersAmount);
//       setCreditNotesCount(() => creditNoteStatus?.data?.creditNotes?.length);
//       // console.log("totalAMountPaid", objCredits, paidOrdersAmount, RefundedAmount);
//       // setOrderTypeCount({
//       //   ...orderTypeCount, cancelledAdjust: RefundedAmount
//       // });

//       // setOrderTypeCountTotalAmount({
//       //   ...orderTypeCountTotalAmount, cancelledAdjust: RefundedAmount
//       // });

//       ordersTransationMode.cash = orderCashPerDay;
//       ordersTransationMode.gpay = gPayAmount;
//       ordersTransationMode.phonepe = phonePayAmount;
//       ordersTransationMode.razorpay = razoPayAmount;
//       ordersTransationMode.pinelabs = pinelabsAmount;
//       ordersTransationMode.loyaltypoints = loyaltyPointsAmount;
//       ordersTransationMode.deposit = depositAmount;
//       ordersTransationMode.creditcard = creditCardAmount;
//       ordersTransationMode.debitcard = debitCardAmount;
//       ordersTransationMode.neft = neftAmount;
//       ordersTransationMode.depositservice = depositServiceAmount;
//       ordersTransationMode.paytm = paytmAmount;
//       ordersTransationMode.upipayment = upiPaymentAmount;
//       ordersTransationMode.patientfinance = patientFinanceAmount;
//       ordersTransationMode.bajajfinance = bajajFinAmount;
//       ordersTransationMode.earlyfinance = earlyFinAmount;
//       ordersTransationMode.paymentgateway = paymentGateWay;
//       setOrdersTransationMode({ ...ordersTransationMode });
//       // console.log("ordersTransationMode", ordersTransationMode)
//       //=============Orders Payment Modes  StarEndsts=============//

//       //==============This variables  Returns every Orders Data ===============//
//       const retailOrderTypeCount = orderStatus?.data?.orders?.filter(
//         (retailsOrders: any) =>
//           retailsOrders.orderType === MedexOrderType.RETAIL
//       );
//       const customOrderTypeCount = orderStatus?.data?.orders?.filter(
//         (customOrders: any) =>
//           customOrders.orderType === MedexOrderType.CUSTOM
//       );
//       const corporateOrderTypeCount = orderStatus?.data?.orders?.filter(
//         (corporateOrders: any) =>
//           corporateOrders.orderType === MedexOrderType.CORPORATE_AGREEMENT
//       );
//       const depositPatientHistoryCount = depositPatientHistory?.data?.depositHistoryData?.filter((depositService: any) => depositService?.patientDepsoitHistoryId);
//       // console.log("depositPatientHistoryCount", depositPatientHistory?.data?.depositHistoryData)
//       if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics?.FACITITY_MANAGER_STATISTICS) {
//         setTotalDepositServiceCount(0)
//         let params = {
//           facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//           from: dateFilters.from,
//           to: dateFilters.to,
//         }
//         depositServiceCount = await depositservice.getDepositListForFDE(params)
//         setTotalDepositServiceCount(() => depositServiceCount?.data?.depositData.filter((deposit: any) => deposit.depositStatus !== DepositStatus?.NEW)?.length)
//         // console.log(depositServiceCount?.data?.depositData, depositServiceCount?.data?.depositData.filter((deposit: any) => deposit.depositStatus !== DepositStatus?.NEW).length, "depositServiceCountdepositServiceCount11111")
//       } else if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics?.FDE_STATISTICS) {
//         setTotalDepositServiceCount(0)
//         let params = {
//           facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//           userBy: loggedInUser?.resourceId,
//           from: dateFilters.from,
//           to: dateFilters.to,
//         }
//         depositServiceCount = await depositservice.getDepositListForFDE(params)
//         // console.log("paramsparamsparams", params)
//         setTotalDepositServiceCount(() => depositServiceCount?.data?.depositData.filter((deposit: any) => deposit.depositStatus !== DepositStatus?.NEW)?.length)
//         // console.log(depositServiceCount, "depositServiceCountdepositServiceCount")
//       }

//       // depositService?.data?.depositData?.filter((depositService: any) => depositService.depositId);

//       // console.log(depositPatientHistoryCount, "depositPatientHistoryCount");
//       const newOrdersCount = orderStatus?.data?.orders?.filter(
//         (newOrders: any) => newOrders?.status === MedexOrderStatus?.NEW
//       );
//       const openOrdersCount = orderStatus?.data?.orders?.filter(
//         (openOrders: any) => openOrders?.status === MedexOrderStatus?.OPEN
//       );
//       const closedOrdersCount = orderStatus?.data?.orders?.filter(
//         (closedOrders: any) =>
//           closedOrders?.status === MedexOrderStatus?.CLOSED
//       );
//       const partially_cancelledOrdersCount =
//         orderStatus?.data?.orders?.filter(
//           (partiallyCancelledOrders: any) =>
//             partiallyCancelledOrders?.status ===
//             MedexOrderStatus?.PARTIALLY_CANCELLED
//         );
//       const cancelledOrdersCount = orderStatus?.data?.orders?.filter(
//         (cancelledOrders: any) =>
//           cancelledOrders?.status === MedexOrderStatus?.CANCELLED
//       );
//       const pendingdOrdersCount = orderStatus?.data?.orders?.filter(
//         (pendingOrders: any) =>
//           pendingOrders?.status === MedexOrderStatus?.PENDING
//       );
//       const cancellation_in_progressOrdersCount =
//         orderStatus?.data?.orders?.filter(
//           (cancellation_in_progress: any) =>
//             cancellation_in_progress?.status ===
//             MedexOrderStatus?.CANCELLATION_IN_PROGRESS
//         );
//       const custom_approval_in_progressOrdersCount =
//         orderStatus?.data?.orders?.filter(
//           (custom_approval_in_progress: any) =>
//             custom_approval_in_progress?.status ===
//             MedexOrderStatus?.CUSTOM_APPROVAL_IN_PROGRESS
//         );
//       const emi_approval_in_progressOrdersCount =
//         orderStatus?.data?.orders?.filter(
//           (emi_approval_in_progress: any) =>
//             emi_approval_in_progress?.status ===
//             MedexOrderStatus?.EMI_APPROVAL_IN_PROGRESS
//         );
//       const rejectedOrdersCount = orderStatus?.data?.orders?.filter(
//         (rejectedOrders: any) =>
//           rejectedOrders?.status === MedexOrderStatus?.REJECTED
//       );

//       // let cas: any;
//       // if (getAcknowledgementsState?.length > 0) {
//       //   let objCash = getAcknowledgementsState?.reduce(
//       //     (accumulator: any, items: any) => {
//       //       return accumulator?.totalCash
//       //     },
//       //     0
//       //   );
//       // }
//       //This State Returns The Every Type Of Orders Count like ex: Retail:200 , custome : 199 , corporate : 23
//       setOrderTypeCount({
//         ...orderTypeCount,
//         retail: retailOrderTypeCount?.length,
//         custom: customOrderTypeCount?.length,
//         corporate: corporateOrderTypeCount?.length,
//         depositHistory: depositPatientHistory?.data?.depositHistoryData?.filter((depositService: any) => depositService?.transactionType === "credit")?.length,
//         depositService: depositServiceCount?.data?.depositData.filter((deposit: any) => deposit.depositStatus !== DepositStatus?.NEW)?.length,
//         depositAdjust: depositPatientHistory?.data?.depositHistoryData?.filter((depositService: any) => depositService?.transactionType === "debit")?.length,
//         cancelledAdjust: RefundedAmount > 0 ? 1 : 0,//RefundedAmount
//       });
//       //This State Returns The Every statusType  Of Orders Count like ex: Retail:200 , custome : 199 , corporate : 23
//       setOrderStatusCount({
//         ...orderStatusCount,
//         newOrders: newOrdersCount?.length,
//         openOrders: openOrdersCount?.length,
//         closedOrders: closedOrdersCount?.length,
//         partially_cancelledOrders: partially_cancelledOrdersCount?.length,
//         cancelledOrders: cancelledOrdersCount?.length,
//         pendingOrders: pendingdOrdersCount?.length,
//         cancellation_in_progressOrders:
//           cancellation_in_progressOrdersCount?.length,
//         custom_approval_in_progressOrders:
//           custom_approval_in_progressOrdersCount?.length,
//         emi_approval_in_progressOrders:
//           emi_approval_in_progressOrdersCount?.length,
//         rejectedOrders: rejectedOrdersCount?.length,
//       });

//       //=============Toatl Retail Orders Paid Amount Starts=============//
//       if (retailOrderTypeCount.length > 0) {
//         retailOrderTypeCount?.map((orders: any) => {
//           if (orders?.payments?.length > 0) {
//             let orderAmount = orders?.payments?.reduce(
//               (accumulator: any, items: any) => {
//                 if (items?.paymentGateway !== PAYMENT_MODES?.DEPOSITSERVICE && items?.paymentDate >= dateFilters?.from && items?.paymentDate <= dateFilters?.to) {
//                   return Number(accumulator) + Number(items?.paymentAmount / 100);
//                 } else {
//                   return Number(accumulator) + 0;
//                 }
//               },
//               0
//             );

//             retailOrdersAllAmountTotal =
//               Number(retailOrdersAllAmountTotal) + Number(orderAmount);
//           }
//         });
//       }

//       if (corporateOrderTypeCount.length > 0) {
//         corporateOrderTypeCount?.map((orders: any) => {
//           if (orders?.payments?.length > 0) {
//             let orderAmount = orders?.payments?.reduce(
//               (accumulator: any, items: any) => {
//                 if (items?.paymentGateway !== PAYMENT_MODES?.DEPOSITSERVICE && items?.paymentDate >= dateFilters?.from && items?.paymentDate <= dateFilters?.to) {
//                   return Number(accumulator) + Number(items?.paymentAmount / 100);
//                 } else {
//                   return Number(accumulator) + 0;
//                 }
//               },
//               0
//             );

//             corporateOrdersAllAmountTotal =
//               Number(corporateOrdersAllAmountTotal) + Number(orderAmount);
//           }
//         });
//       }

//       //=============Toatl Retail Orders Paid Amount Ends=============//

//       //=============Toatl Custom Orders Paid Amount Starts=============//
//       if (customOrderTypeCount.length > 0) {
//         customOrderTypeCount?.map((orders: any) => {
//           if (orders?.payments?.length > 0) {
//             let orderAmount = orders?.payments?.reduce(
//               (accumulator: any, items: any) => {
//                 if (items?.paymentDate >= dateFilters?.from && items?.paymentDate <= dateFilters?.to) {
//                   return Number(accumulator) + Number(items?.paymentAmount / 100)
//                 } else {
//                   return Number(accumulator)
//                 }
//               },
//               0
//             );
//             customOrdersAllAmountTotal =
//               Number(customOrdersAllAmountTotal) + Number(orderAmount);
//           }
//         });
//       }
//       //=============Toatl Custom Orders Paid Amount Ends=============//

//       //=============Toatl Corporate Orders Paid Amount Starts=============//
//       if (depositPatientHistoryCount.length > 0) {
//         depositPatientHistoryCount?.map((depositHistory: any) => {
//           if (depositHistory?.paymentInfo?.length > 0) {
//             let depositHistoryAmount = depositHistory?.paymentInfo?.reduce(
//               (accumulator: any, items: any) => {
//                 if (depositHistory?.transactionType === "credit" && items?.paymentDate >= dateFilters?.from && items?.paymentDate <= dateFilters?.to) {
//                   return Number(accumulator) + Number(items?.paymentAmount / 100)
//                 } else {
//                   return Number(accumulator)
//                 }
//               },
//               0
//             );

//             depositPatientHistoryAllAmountTotal =
//               Number(depositPatientHistoryAllAmountTotal) + Number(depositHistoryAmount);
//           }
//         });
//       }

//       if (depositPatientHistoryCount.length > 0) {
//         depositPatientHistoryCount?.map((depositHistory: any) => {
//           if (depositHistory?.paymentInfo?.length > 0) {
//             let depositHistoryAmount = depositHistory?.paymentInfo?.reduce(
//               (accumulator: any, items: any) => {
//                 if (depositHistory?.transactionType === "debit" && items?.paymentDate >= dateFilters?.from && items?.paymentDate <= dateFilters?.to) {
//                   return Number(accumulator) + Number(items?.paymentAmount / 100)
//                 } else {
//                   return Number(accumulator)
//                 }
//               },
//               0
//             );

//             depositAdjustAllAmountTotal =
//               Number(depositAdjustAllAmountTotal) + Number(depositHistoryAmount);
//           }
//         });
//       }

//       if (depositServiceCount.data?.depositData?.length > 0) {
//         // depositServiceCount?.data?.depositData?.map((depositService: any) => {
//         //   if (depositService?.payments?.length > 0) {
//         //     let depositServiceAmount = depositService?.payments?.reduce(
//         //       (accumulator: any, items: any) => {
//         //         if (items?.paymentGateway !== 'Deposit Service') {
//         //           return Number(accumulator) + Number(items?.paymentAmount / 100);
//         //         } else {
//         //           return Number(accumulator) + 0;
//         //         }
//         //       },
//         //       0
//         //     );

//         //     depositServiceAllAmountTotal =
//         //       Number(depositServiceAllAmountTotal) + Number(depositServiceAmount);
//         //   }
//         // });
//         let totalPaidAmount = 0;

//         // Iterate over each deposit object and sum up the paidAmount
//         depositServiceCount.data?.depositData?.forEach((deposit: any) => {
//           totalPaidAmount += deposit.paidAmount;
//         });
//         depositServiceAllAmountTotal = totalPaidAmount;
//         // console.log("Total paid amount:", totalPaidAmount);
//       }

//       //=============Toatl Corporate  Orders Paid Amount Ends=============//
//       setOrderTypeCountTotalAmount({
//         ...orderTypeCountTotalAmount,
//         retail: retailOrdersAllAmountTotal,
//         custom: customOrdersAllAmountTotal,
//         corporate: corporateOrdersAllAmountTotal,
//         depositService: depositServiceAllAmountTotal,
//         depositHistory: depositPatientHistoryAllAmountTotal,
//         depositAdjust: depositAdjustAllAmountTotal,
//         cancelledAdjust: cancelledRefundedAmountTotal
//       });

//     } catch (error: any) {
//       // console.log(error.message);
//     }
//   };
//   // console.log("orderTypeCountTotalAmountorderTypeCountTotalAmount", orderTypeCountTotalAmount)
//   const ordersStatusChart = {
//     tooltip: {
//       trigger: "axis",
//       axisPointer: {
//         type: "shadow",
//       },
//     },
//     xAxis: {
//       data: [
//         `${MedexOrderStatus?.NEW}`,
//         `${MedexOrderStatus?.OPEN}`,
//         `${MedexOrderStatus?.CLOSED}`,
//         `${MedexOrderStatus?.CANCELLED}`,
//         `${MedexOrderStatus?.PENDING}`,
//         // `PCO`

//       ],
//     },
//     yAxis: {},
//     series: [
//       {
//         type: "bar",
//         data: [
//           {
//             value: orderStatusCount?.newOrders,
//             itemStyle: {
//               color: "#91cc75",
//               borderType: "none",
//               opacity: 0.5,
//               barBorderRadius: 5,
//               borderWidth: 1,
//               borderColor: "#91cc75",
//               shadowColor: "#91cc75",
//               shadowBlur: 1,
//             },
//           },

//           {
//             value: orderStatusCount?.openOrders,
//             itemStyle: {
//               color: "#3498db",
//               borderType: "none",
//               opacity: 0.5,
//               barBorderRadius: 5,
//               borderWidth: 1,
//               borderColor: "#3498db",
//               shadowColor: "#3498db",
//               shadowBlur: 1,
//             },
//           },
//           {
//             value: orderStatusCount?.closedOrders,
//             itemStyle: {
//               color: "#07bc0c",
//               borderType: "none",
//               opacity: 0.5,
//               barBorderRadius: 5,
//               borderWidth: 1,
//               borderColor: "#07bc0c",
//               shadowColor: "#07bc0c",
//               shadowBlur: 1,
//             },
//           },
//           {
//             value: orderStatusCount?.cancelledOrders,
//             itemStyle: {
//               color: "#e74c3c",
//               borderType: "none",
//               opacity: 0.5,
//               barBorderRadius: 5,
//               borderWidth: 1,
//               borderColor: "#e74c3c",
//               shadowColor: "#e74c3c",
//               shadowBlur: 1,
//             },
//           },

//           {
//             value: orderStatusCount?.pendingOrders,
//             itemStyle: {
//               color: "#f1c40f",
//               borderType: "none",
//               opacity: 0.5,
//               barBorderRadius: 5,
//               borderWidth: 1,
//               borderColor: "#f1c40f",
//               shadowColor: "#f1c40f",
//               shadowBlur: 1,
//             },
//           },

//           // {
//           //   value: orderStatusCount?.partially_cancelledOrders,
//           //   itemStyle: {
//           //     color: "#f1c40f",
//           //     borderType: "none",
//           //     opacity: 0.5,
//           //     barBorderRadius: 5,
//           //     borderWidth: 1,
//           //     borderColor: "#f1c40f",
//           //     shadowColor: "#f1c40f",
//           //     shadowBlur: 1,
//           //   },
//           // },
//         ],
//       },
//     ],
//   };
//   const orderStatusByCash:any = {
//     tooltip: {
//       trigger: "axis",
//       axisPointer: {
//         type: "shadow",
//       },
//     },
//     xAxis: {
//       data: [
//         `${MedexOrdertransactionType?.CASH}`,
//         `${MedexOrdertransactionType?.GPAY}`,
//         `${MedexOrdertransactionType?.PHONEPE}`,
//         `${MedexOrdertransactionType?.RAZORPAY}`,
//         `${MedexOrdertransactionType?.PINELABS}`,
//         `${MedexOrdertransactionType?.LOYALTYPOINTS ? "Loyalty Points" : ""}`,
//         `${MedexOrdertransactionType?.DEPOSIT}`,
//         `${MedexOrdertransactionType?.CREDITCARD}`,
//         `${MedexOrdertransactionType?.DEBITCARD}`,
//         `${MedexOrdertransactionType?.NEFT}`,
//         `${MedexOrdertransactionType?.DEPOSITSERVICE}`,
//         `${MedexOrdertransactionType?.PAYTM}`,
//         `${MedexOrdertransactionType?.UPIPAYMENT}`,
//         `${MedexOrdertransactionType?.PATIENTFINANCE}`,
//         `${MedexOrdertransactionType?.BAJAJFINANCE}`,
//         `${MedexOrdertransactionType?.EARLYFINANCE}`
//       ],
//       axisLabel: {
//         rotate: -30, // Rotate the labels for better readability if needed
//         interval: 0
//       },
//     },

//     yAxis: {},
//     textStyle: {
//       fontSize: 6,
//     },
//     series: [
//       {
//         type: "bar",
//         barWidth: 25,
//         data: [
//           {
//             value: isFloat(orderCashPerDay)
//               ? Number(Number(orderCashPerDay).toFixed(2))
//               : Number(orderCashPerDay + ".00"),
//             itemStyle: {
//               color: "#91cc75",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 0.5,
//               borderColor: "#91cc75",
//               shadowColor: "#91cc75",
//               shadowBlur: 1,
//               borderRadius: [2, 2, 0, 0]

//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.gpay)
//               ? Number(Number(ordersTransationMode?.gpay).toFixed(2))
//               : Number(ordersTransationMode?.gpay + ".00"),
//             itemStyle: {
//               color: "#3498db",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#3498db",
//               shadowColor: "#3498db",
//               shadowBlur: 1,
//               overflow: "hidden",
//               borderRadius: [2, 2, 0, 0]

//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.phonepe)
//               ? Number(Number(ordersTransationMode?.phonepe).toFixed(2))
//               : Number(ordersTransationMode?.phonepe + ".00"),
//             itemStyle: {
//               color: "#ffff00",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#ffff00",
//               shadowColor: "#ffff00",
//               shadowBlur: 1,
//               borderRadius: [2, 2, 0, 0]

//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.razorpay)
//               ? Number(Number(ordersTransationMode?.razorpay).toFixed(2))
//               : Number(ordersTransationMode?.razorpay + ".00"),
//             itemStyle: {
//               color: "#e74c3c",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#e74c3c",
//               shadowColor: "#e74c3c",
//               shadowBlur: 1,
//               borderRadius: [2, 2, 0, 0]

//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.pinelabs)
//               ? Number(Number(ordersTransationMode?.pinelabs).toFixed(2))
//               : Number(ordersTransationMode?.pinelabs + ".00"),
//             itemStyle: {
//               color: "#f0e68c",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#f0e68c",
//               shadowColor: "#f0e68c",
//               borderRadius: [2, 2, 0, 0],
//               shadowBlur: 1,
//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.loyaltypoints)
//               ? Number(Number(ordersTransationMode?.loyaltypoints).toFixed(2))
//               : Number(ordersTransationMode?.loyaltypoints + ".00"),
//             itemStyle: {
//               color: "#e74c9c",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#e74c9c",
//               shadowColor: "#e74c9c",
//               shadowBlur: 1,
//               borderRadius: [2, 2, 0, 0],
//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.deposit)
//               ? Number(Number(ordersTransationMode?.deposit).toFixed(2))
//               : Number(ordersTransationMode?.deposit + ".00"),
//             itemStyle: {
//               color: "#2ecc71",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#2ecc71",
//               shadowColor: "#2ecc71",
//               shadowBlur: 1,
//               borderRadius: [2, 2, 0, 0],
//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.creditcard)
//               ? Number(Number(ordersTransationMode?.creditcard).toFixed(2))
//               : Number(ordersTransationMode?.creditcard + ".00"),
//             itemStyle: {
//               color: "#000080",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#000080",
//               shadowColor: "#000080",
//               shadowBlur: 1,
//               borderRadius: [2, 2, 0, 0],
//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.debitcard)
//               ? Number(Number(ordersTransationMode?.debitcard).toFixed(2))
//               : Number(ordersTransationMode?.debitcard + ".00"),
//             itemStyle: {
//               color: "#3558db",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#3558db",
//               shadowColor: "#3558db",
//               shadowBlur: 1,
//               borderRadius: [2, 2, 0, 0],
//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.neft)
//               ? Number(Number(ordersTransationMode?.neft).toFixed(2))
//               : Number(ordersTransationMode?.neft + ".00"),
//             itemStyle: {
//               color: "#c0392b",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#c0392b",
//               shadowColor: "#c0392b",
//               shadowBlur: 1,
//               borderRadius: [2, 2, 0, 0],
//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.depositservice)
//               ? Number(Number(ordersTransationMode?.depositservice).toFixed(2))
//               : Number(ordersTransationMode?.depositservice + ".00"),
//             itemStyle: {
//               color: "#8b008b",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#8b008b",
//               shadowColor: "#8b008b",
//               shadowBlur: 1,
//               borderRadius: [2, 2, 0, 0],
//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.paytm)
//               ? Number(Number(ordersTransationMode?.paytm).toFixed(2))
//               : Number(ordersTransationMode?.paytm + ".00"),
//             itemStyle: {
//               color: "#afeeee",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#afeeee",
//               shadowColor: "#afeeee",
//               shadowBlur: 1,
//               borderRadius: [2, 2, 0, 0],
//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.upipayment)
//               ? Number(Number(ordersTransationMode?.upipayment).toFixed(2))
//               : Number(ordersTransationMode?.upipayment + ".00"),
//             itemStyle: {
//               color: "#7fffd4",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#7fffd4",
//               shadowColor: "#7fffd4",
//               shadowBlur: 1,
//               borderRadius: [2, 2, 0, 0],
//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.patientfinance)
//               ? Number(Number(ordersTransationMode?.patientfinance).toFixed(2))
//               : Number(ordersTransationMode?.patientfinance + ".00"),
//             itemStyle: {
//               color: "#a52a2a",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#a52a2a",
//               shadowColor: "#a52a2a",
//               shadowBlur: 1,
//               borderRadius: [2, 2, 0, 0],
//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.bajajfinance)
//               ? Number(Number(ordersTransationMode?.bajajfinance).toFixed(2))
//               : Number(ordersTransationMode?.bajajfinance + ".00"),
//             itemStyle: {
//               color: "#ffc0cb",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#ffc0cb",
//               shadowColor: "#ffc0cb",
//               shadowBlur: 1,
//               borderRadius: [2, 2, 0, 0],
//             },
//           },
//           {
//             value: isFloat(ordersTransationMode?.earlyfinance)
//               ? Number(Number(ordersTransationMode?.earlyfinance).toFixed(2))
//               : Number(ordersTransationMode?.earlyfinance + ".00"),
//             itemStyle: {
//               color: "#7f8c8d",
//               borderType: "none",
//               opacity: 0.5,
//               borderWidth: 1,
//               borderColor: "#7f8c8d",
//               shadowColor: "#7f8c8d",
//               shadowBlur: 1,
//               borderRadius: [2, 2, 0, 0],
//             },
//           },
//         ],
//       },
//     ]
//   };
//   const names: any = {
//     // New: `new visit ${orderStatusCount?.newOrders}`,
//     Open: `open orders ${orderStatusCount?.openOrders}`,
//     Closed: `closed orders ${orderStatusCount?.closedOrders}`,
//     Cancelled: `cancelled orders ${orderStatusCount?.cancelledOrders}`,
//     Pending: `pending orders ${orderStatusCount?.pendingOrders}`,
//     Pco: `partially cancelled(PCO) ${orderStatusCount?.partially_cancelledOrders}`,
//     Cip: `cancellation in progress(CIP) ${orderStatusCount?.cancellation_in_progressOrders}`,
//     Caip: `custom approval in progress(CAIP) ${orderStatusCount?.custom_approval_in_progressOrders}`,
//     Emi: `emi approval in progress(EAIP) ${orderStatusCount?.emi_approval_in_progressOrders}`,
//   };

//   const ordersStatusChart1:any = {
//     tooltip: {
//       trigger: "axis",
//       axisPointer: {
//         type: "shadow",
//       },
//       formatter: (params: any) => {
//         return `${names[params[0].axisValue]} <br/>`;
//       },
//     },
//     xAxis: {
//       data: [`Open`, `Closed`, `Cancelled`, `Pending`, `Pco`, `Cip`, `Caip`, `Emi`],
//     },
//     yAxis: {},
//     series: [
//       {
//         type: "bar",
//         barWidth: 70,
//         data: [
//           {
//             value: orderStatusCount?.openOrders,
//             itemStyle: {
//               color: "#ABEBC6 ",
//               shadowColor: "#ABEBC6 ",
//               borderColor: "#ABEBC6 ",
//               borderType: "none",
//               opacity: 0.7,
//               shadowBlur: 3,
//               borderRadius: [5, 5, 0, 0]

//             },
//           },
//           {
//             value: orderStatusCount?.closedOrders,
//             itemStyle: {
//               color: "#91cc75",
//               shadowColor: "#91cc75",
//               borderType: "none",
//               borderColor: "#91cc75",
//               opacity: 0.7,
//               shadowBlur: 3,
//               borderRadius: [5, 5, 0, 0]
//             },
//           },
//           {
//             value: orderStatusCount?.cancelledOrders,
//             itemStyle: {
//               color: "#CB4335 ",
//               shadowColor: "#CB4335 ",
//               borderType: "none",
//               borderColor: "#CB4335",
//               opacity: 0.7,
//               shadowBlur: 3,
//               borderRadius: [5, 5, 0, 0]

//             },
//           },
//           {
//             value: orderStatusCount?.pendingOrders,
//             itemStyle: {
//               color: "#F39C12",
//               shadowColor: "#F39C12",
//               borderType: "none",
//               borderColor: "#F39C12",
//               opacity: 0.7,
//               shadowBlur: 3,
//               borderRadius: [5, 5, 0, 0]

//             },
//           },
//           {
//             value: orderStatusCount?.partially_cancelledOrders,
//             itemStyle: {
//               color: "#6C3483 ",
//               shadowColor: "#6C3483 ",
//               borderType: "none",
//               borderColor: "#6C3483",
//               opacity: 0.7,
//               shadowBlur: 3,
//               borderRadius: [5, 5, 0, 0]

//             },
//           },
//           {
//             value: orderStatusCount?.cancellation_in_progressOrders,
//             itemStyle: {
//               color: "#C0392B",
//               shadowColor: "#C0392B ",
//               borderType: "none",
//               borderColor: "#C0392B ",
//               opacity: 0.7,
//               shadowBlur: 3,
//               borderRadius: [5, 5, 0, 0]

//             },
//           },
//           {
//             value: orderStatusCount?.custom_approval_in_progressOrders,
//             itemStyle: {
//               color: "#C0392B",
//               shadowColor: "#C0392B",
//               borderType: "none",
//               borderColor: "#C0392B ",
//               opacity: 0.7,
//               shadowBlur: 3,
//               borderRadius: [5, 5, 0, 0]

//             },
//           },
//           {
//             value: orderStatusCount?.emi_approval_in_progressOrders,
//             itemStyle: {
//               color: "#C0392B",
//               shadowColor: "#C0392B",
//               borderColor: "#C0392B ",
//               borderType: "none",
//               opacity: 0.7,
//               shadowBlur: 3,
//               borderRadius: [5, 5, 0, 0]

//             },
//           },
//         ],
//       },
//     ],
//   };

//   const totalOrdersType:any = {
//     tooltip: {
//       trigger: "item",
//       position: 'top',
//       confine: true
//     },
//     legend: {
//       top: "-2%",
//       left: "center",
//     },
//     series: [
//       {
//         name: "Orders Count",
//         type: "pie",
//         top: "50",
//         radius: ["30%", "70%"],
//         avoidLabelOverlap: false,
//         label: {
//           show: false,
//           position: "center",
//         },
//         emphasis: {
//           label: {
//             show: true,
//             fontSize: "20",
//             fontWeight: "bold",
//           },
//         },
//         labelLine: {
//           show: false,
//         },
//         data: [
//           {
//             value: `${orderTypeCount?.retail} `,
//             itemStyle: {
//               color: "green",
//               shadowBlur: 3,
//               shadowColor: "green",
//             },
//             name: `${MedexOrderType?.RETAIL} Rs.${isFloat(orderTypeCountTotalAmount?.retail)
//               ? Number(orderTypeCountTotalAmount?.retail).toFixed(2)
//               : orderTypeCountTotalAmount?.retail + '.00'}`,
//           },
//           {
//             value: `${orderTypeCount?.corporate}`,
//             itemStyle: {
//               color: "#3498DB",
//               shadowBlur: 3,
//               shadowColor: "#3498DB"
//             },
//             name: `${MedexOrderType.CORPORATE_AGREEMENT} Rs.${isFloat(orderTypeCountTotalAmount?.corporate)
//               ? Number(orderTypeCountTotalAmount?.corporate).toFixed(2)
//               : orderTypeCountTotalAmount?.corporate + '.00'}`,
//           },
//           // {
//           //   value: `${orderTypeCount?.corporate}`,
//           //   itemStyle: {
//           //     color: "#3498DB",
//           //     shadowBlur: 3,
//           //     shadowColor: "#3498DB"
//           //   },
//           //   name: `${MedexOrderType.PHARMACY_RETAIL} Rs.${isFloat(orderTypeCountTotalAmount?.corporate)
//           //     ? Number(orderTypeCountTotalAmount?.corporate).toFixed(2)
//           //     : orderTypeCountTotalAmount?.corporate + '.00'}`,
//           // },
//           // {
//           //   value: `${orderTypeCount?.corporate}`,
//           //   itemStyle: {
//           //     color: "#3498DB",
//           //     shadowBlur: 3,
//           //     shadowColor: "#3498DB"
//           //   },
//           //   name: `${MedexOrderType.PHARMACY_CORPORATE} Rs.${isFloat(orderTypeCountTotalAmount?.corporate)
//           //     ? Number(orderTypeCountTotalAmount?.corporate).toFixed(2)
//           //     : orderTypeCountTotalAmount?.corporate + '.00'}`,
//           // },
//           // {
//           //   value: `${orderTypeCount?.corporate}`,
//           //   itemStyle: {
//           //     color: "#3498DB",
//           //     shadowBlur: 3,
//           //     shadowColor: "#3498DB"
//           //   },
//           //   name: `${MedexOrderType.PHARMACY_SELF_CREDIT} Rs.${isFloat(orderTypeCountTotalAmount?.corporate)
//           //     ? Number(orderTypeCountTotalAmount?.corporate).toFixed(2)
//           //     : orderTypeCountTotalAmount?.corporate + '.00'}`,
//           // },
//           {
//             value: `${orderTypeCount?.depositHistory}`,
//             itemStyle: {
//               color: "orange",
//               shadowBlur: 3,
//               shadowColor: "orange"
//             },
//             name: `${MedexOrderType.DEPOSIT_PATIENT_HISTORY} Rs.${isFloat(orderTypeCountTotalAmount?.depositHistory)
//               ? Number(orderTypeCountTotalAmount?.depositHistory).toFixed(2)
//               : orderTypeCountTotalAmount?.depositHistory + '.00'}`,
//           },
//           {
//             value: `${orderTypeCount?.depositService}`,
//             itemStyle: {
//               color: "purple",
//               shadowBlur: 3,
//               shadowColor: "purple"
//             },
//             name: `${MedexOrderType.DEPOSITS_SERVICE} Rs.${isFloat(orderTypeCountTotalAmount?.depositService)
//               ? Number(orderTypeCountTotalAmount?.depositService).toFixed(2)
//               : orderTypeCountTotalAmount?.depositService + '.00'}`,
//           },
//           {
//             value: `${orderTypeCount?.depositAdjust}`,
//             itemStyle: {
//               color: "red",
//               shadowBlur: 3,
//               shadowColor: "red"
//             },
//             name: `${MedexOrderType.DEPOSIT_ADJUSTED} Rs.${isFloat(orderTypeCountTotalAmount?.depositAdjust)
//               ? Number(orderTypeCountTotalAmount?.depositAdjust).toFixed(2)
//               : orderTypeCountTotalAmount?.depositAdjust + '.00'}`,
//           },
//           {
//             value: `${orderTypeCount?.cancelledAdjust}`,
//             itemStyle: {
//               color: "grey",
//               shadowBlur: 3,
//               shadowColor: "grey"
//             },
//             name: `${MedexOrderType.CANCELLED_REFUNDED} Rs.${isFloat(orderTypeCountTotalAmount?.cancelledAdjust)
//               ? Number(orderTypeCountTotalAmount?.cancelledAdjust).toFixed(2)
//               : orderTypeCountTotalAmount?.cancelledAdjust + '.00'}`,
//           },
//         ],
//       },
//     ],
//   };
//   const totalOrdersTypePayMode:any = {
//     // tooltip: {
//     //   trigger: "item",
//     // },
//     legend: {
//       top: "1%",
//       left: "center",
//       bottom: "1%",
//     },
//     series: [
//       {
//         // name: "Transaction Amount ",
//         type: "pie",
//         top: "70",
//         radius: ["30%", "70%"],
//         avoidLabelOverlap: true,
//         label: {
//           show: false,
//           position: "center",
//         },

//         emphasis: {
//           label: {
//             show: true,
//             fontSize: "20",
//             fontWeight: "bold",
//           },
//         },
//         labelLine: {
//           show: false,
//         },
//         data: [

//           {
//             value: `${isFloat(orderCashPerDay)
//               ? Number(orderCashPerDay).toFixed(2)
//               : orderCashPerDay + ".00"} `,
//             itemStyle: {
//               color: "#91cc75",
//               borderType: "none",
//               shadowColor: "#91cc75",
//               shadowBlur: 3,
//               label: "#CCD1D1 ",

//             },
//             // color: "#ffff",
//             name: `${MedexOrdertransactionType?.CASH} Rs.${isFloat(orderCashPerDay)
//               ? Number(orderCashPerDay).toFixed(2)
//               : orderCashPerDay + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.gpay)
//               ? Number(ordersTransationMode?.gpay).toFixed(2)
//               : ordersTransationMode?.gpay + ".00"}`,
//             itemStyle: {
//               color: "#3498db",
//               borderType: "none",
//               shadowColor: "#3498db",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.GPAY} Rs.${isFloat(ordersTransationMode?.gpay)
//               ? Number(ordersTransationMode?.gpay).toFixed(2)
//               : ordersTransationMode?.gpay + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.phonepe)
//               ? Number(ordersTransationMode?.phonepe).toFixed(2)
//               : ordersTransationMode?.phonepe + ".00"}`,
//             itemStyle: {
//               color: "#ffff00",
//               borderType: "none",
//               shadowColor: "#ffff00",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.PHONEPE} Rs.${isFloat(ordersTransationMode?.phonepe)
//               ? Number(ordersTransationMode?.phonepe).toFixed(2)
//               : ordersTransationMode?.phonepe + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.razorpay)
//               ? Number(ordersTransationMode?.razorpay).toFixed(2)
//               : ordersTransationMode?.razorpay + ".00"}`,
//             itemStyle: {
//               color: "#e74c3c",
//               borderType: "none",
//               shadowColor: "#e74c3c",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.RAZORPAY} Rs.${isFloat(ordersTransationMode?.razorpay)
//               ? Number(ordersTransationMode?.razorpay).toFixed(2)
//               : ordersTransationMode?.razorpay + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.pinelabs)
//               ? Number(ordersTransationMode?.pinelabs).toFixed(2)
//               : ordersTransationMode?.pinelabs + ".00"}`,
//             itemStyle: {
//               color: "#f0e68c",
//               borderType: "none",
//               shadowColor: "#f0e68c",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.PINELABS} Rs.${isFloat(ordersTransationMode?.pinelabs)
//               ? Number(ordersTransationMode?.pinelabs).toFixed(2)
//               : ordersTransationMode?.pinelabs + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.loyaltypoints)
//               ? Number(ordersTransationMode?.loyaltypoints).toFixed(2)
//               : ordersTransationMode?.loyaltypoints + ".00"}`,
//             itemStyle: {
//               color: "#e74c9c",
//               borderType: "none",
//               shadowColor: "#e74c9c",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.LOYALTYPOINTS ? "Loyalty Point" : null} Rs.${isFloat(ordersTransationMode?.loyaltypoints)
//               ? Number(ordersTransationMode?.loyaltypoints).toFixed(2)
//               : ordersTransationMode?.loyaltypoints + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.deposit)
//               ? Number(ordersTransationMode?.deposit).toFixed(2)
//               : ordersTransationMode?.deposit + ".00"}`,
//             itemStyle: {
//               color: "#2ecc71",
//               borderType: "none",
//               shadowColor: "#2ecc71",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.DEPOSIT} Rs.${isFloat(ordersTransationMode?.deposit)
//               ? Number(ordersTransationMode?.deposit).toFixed(2)
//               : ordersTransationMode?.deposit + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.creditcard)
//               ? Number(ordersTransationMode?.creditcard).toFixed(2)
//               : ordersTransationMode?.creditcard + ".00"}`,
//             itemStyle: {
//               color: "#000080",
//               borderType: "none",
//               shadowColor: "#000080",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.CREDITCARD} Rs.${isFloat(ordersTransationMode?.creditcard)
//               ? Number(ordersTransationMode?.creditcard).toFixed(2)
//               : ordersTransationMode?.creditcard + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.debitcard)
//               ? Number(ordersTransationMode?.debitcard).toFixed(2)
//               : ordersTransationMode?.debitcard + ".00"}`,
//             itemStyle: {
//               color: "#3558db",
//               borderType: "none",
//               shadowColor: "#3558db",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.DEBITCARD} Rs.${isFloat(ordersTransationMode?.debitcard)
//               ? Number(ordersTransationMode?.debitcard).toFixed(2)
//               : ordersTransationMode?.debitcard + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.neft)
//               ? Number(ordersTransationMode?.neft).toFixed(2)
//               : ordersTransationMode?.neft + ".00"}`,
//             itemStyle: {
//               color: "#c0392b",
//               borderType: "none",
//               shadowColor: "#c0392b",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.NEFT} Rs.${isFloat(ordersTransationMode?.neft)
//               ? Number(ordersTransationMode?.neft).toFixed(2)
//               : ordersTransationMode?.neft + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.depositservice)
//               ? Number(ordersTransationMode?.depositservice).toFixed(2)
//               : ordersTransationMode?.depositservice + ".00"}`,
//             itemStyle: {
//               color: "#8b008b",
//               borderType: "none",
//               shadowColor: "#8b008b",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.DEPOSITSERVICE} Rs.${isFloat(ordersTransationMode?.depositservice)
//               ? Number(ordersTransationMode?.depositservice).toFixed(2)
//               : ordersTransationMode?.depositservice + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.paytm)
//               ? Number(ordersTransationMode?.paytm).toFixed(2)
//               : ordersTransationMode?.paytm + ".00"}`,
//             itemStyle: {
//               color: "#afeeee",
//               borderType: "none",
//               shadowColor: "#afeeee",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.PAYTM} Rs.${isFloat(ordersTransationMode?.paytm)
//               ? Number(ordersTransationMode?.paytm).toFixed(2)
//               : ordersTransationMode?.paytm + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.upipayment)
//               ? Number(ordersTransationMode?.upipayment).toFixed(2)
//               : ordersTransationMode?.upipayment + ".00"}`,
//             itemStyle: {
//               color: "#7fffd4",
//               borderType: "none",
//               shadowColor: "#7fffd4",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.UPIPAYMENT} Rs.${isFloat(ordersTransationMode?.upipayment)
//               ? Number(ordersTransationMode?.upipayment).toFixed(2)
//               : ordersTransationMode?.upipayment + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.patientfinance)
//               ? Number(ordersTransationMode?.patientfinance).toFixed(2)
//               : ordersTransationMode?.patientfinance + ".00"}`,
//             itemStyle: {
//               color: "#a52a2a",
//               borderType: "none",
//               shadowColor: "#a52a2a",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.PATIENTFINANCE} Rs.${isFloat(ordersTransationMode?.patientfinance)
//               ? Number(ordersTransationMode?.patientfinance).toFixed(2)
//               : ordersTransationMode?.patientfinance + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.bajajfinance)
//               ? Number(ordersTransationMode?.bajajfinance).toFixed(2)
//               : ordersTransationMode?.bajajfinance + ".00"}`,
//             itemStyle: {
//               color: "#ffc0cb",
//               borderType: "none",
//               shadowColor: "#ffc0cb",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.BAJAJFINANCE} Rs.${isFloat(ordersTransationMode?.bajajfinance)
//               ? Number(ordersTransationMode?.bajajfinance).toFixed(2)
//               : ordersTransationMode?.bajajfinance + ".00"}`,
//           },
//           {
//             value: `${isFloat(ordersTransationMode?.earlyfinance)
//               ? Number(ordersTransationMode?.earlyfinance).toFixed(2)
//               : ordersTransationMode?.earlyfinance + ".00"}`,
//             itemStyle: {
//               color: "#7f8c8d",
//               borderType: "none",
//               shadowColor: "#7f8c8d",
//               shadowBlur: 3,
//             },
//             name: `${MedexOrdertransactionType?.EARLYFINANCE} Rs.${isFloat(ordersTransationMode?.earlyfinance)
//               ? Number(ordersTransationMode?.earlyfinance).toFixed(2)
//               : ordersTransationMode?.earlyfinance + ".00"}`,
//           },
//         ],
//       },
//     ],
//   };
//   const amountByOrdersType = {
//     title: {
//       // text: 'Referer of a Website',
//       left: "top",
//     },
//     tooltip: {
//       trigger: "item",
//     },
//     legend: {
//       top: 0,
//       left: "center",
//     },
//     series: [
//       {
//         name: "Orders Amount",
//         type: "pie",
//         radius: "76%",
//         top: "20",
//         data: [
//           {
//             value: orderTypeCountTotalAmount?.retail,
//             name: `${MedexOrderType?.RETAIL}`,
//           },
//           {
//             value: orderTypeCountTotalAmount?.corporate,
//             name: `${MedexOrderType?.CORPORATE_AGREEMENT}`,
//           },
//           {
//             value: orderTypeCountTotalAmount?.depositHistory,
//             name: `${MedexOrderType?.DEPOSIT_PATIENT_HISTORY}`,
//           },
//           {
//             value: orderTypeCountTotalAmount?.depositService,
//             name: `${MedexOrderType?.DEPOSITS_SERVICE}`,
//           },
//           {
//             value: orderTypeCountTotalAmount?.custom,
//             name: `${MedexOrderType?.CUSTOM}`,
//           },
//         ],
//         emphasis: {
//           itemStyle: {
//             shadowBlur: 10,
//             shadowOffsetX: 0,
//             shadowColor: "rgba(0, 0, 0, 0.5)",
//           },
//         },
//       },
//     ],
//   };

//   function handleSelect(ranges: any) {
//     setDate([ranges?.selection]);
//     let fromDate = ranges?.selection?.startDate.toLocaleDateString();
//     let toDate = ranges?.selection?.endDate.toLocaleDateString();
//     setFromDateFilter(fromDate);
//     setToDateFilter(toDate);
//     setDisplayDatePicker(false);
//   }
//   const [dinm, setDinm] = useState<any>([]);

//   const gettingTodayAknowledgementHandler = async () => {
//     let currentfmDenominationCount = [...intialDenominations];
//     let params = {
//       facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//       resourceId: loggedInUser?.resourceId,
//       fromDate: dateFilters?.from,
//       toDate: dateFilters?.to
//     };

//     if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics.FACITITY_MANAGER_STATISTICS) {
//       // If statistics for Facility Manager, remove resourceId from params
//       delete params.resourceId;

//       await ahllCashAcknowledgmentService
//         .getCashAcknowledgeFilters(params)
//         .then((res: any) => {
//           // console.log(res, "resresresresresresresresresresresresresres");
//           if (res.status === 200) {
//             // console.log("rwwrwrwwrwrwrwr", res);
//             orderCashPerDay = res?.data?.cashReport
//               ?.reduce((accumulator: any, items: any) => {
//                 return (
//                   Number(accumulator) +
//                   Number(items?.receivedAmount ? items?.receivedAmount : 0)
//                 );
//               }, 0);
//             let fdeTableData: any = res?.data?.cashReport?.sort((a: any, b: any) => b.cashAcknowledgeTimeStamp - a.cashAcknowledgeTimeStamp)
//               ?.filter((report: any) => report.metaInfo.role !== "fm");

//             // console.log("fdeTableData", fdeTableData);
//             fdeTableData?.forEach((report: any) => {
//               dinm.push(report?.denominations);
//               report?.denominations?.map((denominationC: any, idx: any) => {
//                 currentfmDenominationCount?.[idx]?.varient ===
//                   denominationC.varient
//                   ? (currentfmDenominationCount[idx].count =
//                     currentfmDenominationCount[idx].count + denominationC.count)
//                   : currentfmDenominationCount[idx].count;
//               });
//             });

//             setgetAcknowledgementsState([...fdeTableData]);

//             // console.log("setgetAcknowledgementsStatesetgetAcknowledgementsState", orderCashPerDay, fdeTableData);
//             setTableFlag(() => true);
//             setOrderCashPerDay(() => orderCashPerDay);
//             setFmDenominationCount(() => currentfmDenominationCount);
//             setDinm([...dinm]);
//           }
//         });
//       setFmFlag(true);
//     } else if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics.FDE_STATISTICS) {
//       // console.log("params-else", params, dateFilters)
//       await ahllCashAcknowledgmentService
//         .getCashAcknowledgeFilters(params)
//         .then((res: any) => {
//           // console.log(res, "resresresresresresresresresresresresresres");
//           if (res.status === 200) {
//             // console.log("rwwrwrwwrwrwrwr", res);
//             orderCashPerDay = res?.data?.cashReport
//               ?.reduce((accumulator: any, items: any) => {
//                 return (
//                   Number(accumulator) +
//                   Number(items?.receivedAmount ? items?.receivedAmount : 0)
//                 );
//               }, 0);
//             let fdeTableData: any = res?.data?.cashReport?.sort((a: any, b: any) => b.cashAcknowledgeTimeStamp - a.cashAcknowledgeTimeStamp)
//               ?.filter((report: any) => report.metaInfo.role !== "fm");

//             // console.log("fdeTableData", fdeTableData);
//             fdeTableData?.forEach((report: any) => {
//               dinm.push(report?.denominations);
//               report?.denominations?.map((denominationC: any, idx: any) => {
//                 currentfmDenominationCount?.[idx]?.varient ===
//                   denominationC.varient
//                   ? (currentfmDenominationCount[idx].count =
//                     currentfmDenominationCount[idx].count + denominationC.count)
//                   : currentfmDenominationCount[idx].count;
//               });
//             });

//             setgetAcknowledgementsState([...fdeTableData]);
//             // console.log("setgetAcknowledgementsStatesetgetAcknowledgementsState", orderCashPerDay, fdeTableData);
//             setTableFlag(() => true);
//             setOrderCashPerDay(() => orderCashPerDay);
//             setFmDenominationCount(() => currentfmDenominationCount);
//             setDinm([...dinm]);
//           }
//         });
//     }
//   };

//   // const gettingTodayAknowledgementHandler = async () => {
//   //   let currentfmDenominationCount = [...intialDenominations];
//   //   let params = {};
//   //   if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics.FDE_STATISTICS) {
//   //     params = {
//   //       facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//   //       resourceId: loggedInUser?.resourceId,
//   //       fromDate: dateFilters.fromDate,
//   //       toDate: dateFilters.toDate,
//   //     };
//   //   }
//   //   if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole !== OrderStatistics.FDE_STATISTICS) {
//   //     params = {
//   //       facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//   //       resourceId: loggedInUser?.resourceId,
//   //       fromDate: dateFilters.fromDate,
//   //       toDate: dateFilters.toDate,
//   //     };
//   //   }
//   //   if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole !== OrderStatistics.FACITITY_MANAGER_STATISTICS) {
//   //     params = {
//   //       facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//   //       resourceId: loggedInUser?.resourceId,
//   //       fromDate: dateFilters.fromDate,
//   //       toDate: dateFilters.toDate,
//   //     };
//   //   }

//   //   if (oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics.FACITITY_MANAGER_STATISTICS) {
//   //     params = {
//   //       facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//   //       fromDate: dateFilters.fromDate,
//   //       toDate: dateFilters.toDate,
//   //     };
//   //     setFmFlag(true);
//   //   }

//   //   await ahllCashAcknowledgmentService
//   //     .getCashAcknowledgeFilters(params)
//   //     .then((res: any) => {
//   //       console.log(res, "resresresresresresresresresresresresresres");
//   //       if (res.status === 200) {
//   //         console.log("rwwrwrwwrwrwrwr", res)
//   //         // setgetAcknowledgementsState(()=>res?.data?.cashReport);
//   //         orderCashPerDay =
//   //           res?.data?.cashReport
//   //             ?.reduce((accumulator: any, items: any) => {
//   //               return (
//   //                 Number(accumulator) +
//   //                 Number(items?.receivedAmount ? items?.receivedAmount : 0)
//   //               );
//   //             }, 0);
//   //         let fdeTableData: any = res?.data?.cashReport?.sort((a: any, b: any) => b.cashAcknowledgeTimeStamp - a.cashAcknowledgeTimeStamp)?.filter(
//   //           (res: any) => res.metaInfo.role !== "fm"
//   //         );

//   //         console.log("fdeTableData", fdeTableData)
//   //         fdeTableData?.forEach((report: any) => {
//   //           dinm.push(report?.denominations);
//   //           report?.denominations?.map((denominationC: any, idx: any) => {
//   //             currentfmDenominationCount?.[idx]?.varient ===
//   //               denominationC.varient
//   //               ? (currentfmDenominationCount[idx].count =
//   //                 currentfmDenominationCount[idx].count + denominationC.count)
//   //               : currentfmDenominationCount[idx].count;
//   //           });
//   //         });

//   //         setgetAcknowledgementsState([...fdeTableData]);
//   //         console.log("setgetAcknowledgementsStatesetgetAcknowledgementsState", orderCashPerDay, fdeTableData)
//   //         setTableFlag(() => true);
//   //         setOrderCashPerDay(() => orderCashPerDay);
//   //         setFmDenominationCount(() => currentfmDenominationCount);
//   //         setDinm([...dinm]);
//   //       }
//   //     });
//   // };

//   const convertTimeStampToDate = (unix: any) => {
//     return moment.unix(unix).format("lll");
//   };

//   const onChangeDenomination = (count: string, varient: number) => {
//     var regex = /^[0-9]*$/;
//     let isValid = regex.test(count);
//     if (isValid === true) {
//       let currentDenominations = [...denominations];
//       let index = currentDenominations.findIndex(
//         (denomination) => denomination.varient === varient
//       );
//       currentDenominations[index].count = Number(count);
//       setDenominations(currentDenominations);
//       calculateDenominations(varient);
//     }

//   };
//   const calculateDenominations = (varient: any) => {
//     let totalCount = denominations.reduce(
//       (accumulator: number, denomination: any) => {
//         return accumulator + denomination.varient * denomination.count;
//       },
//       0
//     );
//     if (Number(totalCount) <= Number(orderCashPerDay - roleCount)) {
//       setDenominationCount(() => Number(totalCount));
//       setAvailableCash(Number(totalCount))
//     } else {
//       // setOpen(true);
//       // setMessage("Amount Exceeded");
//       let currentDenominations = [...denominations];
//       let index = currentDenominations.findIndex(
//         (denomination) => denomination.varient === varient
//       );
//       currentDenominations[index].count = Number(0);
//       setDenominations(currentDenominations);
//     }
//     // console.log(totalCount, "totalCounttotalCounttotalCount")
//   };

//   const fdeAcknowledgeHandler = async (content: any, idx: any) => {
//     // console.log("content1111", content)
//     fmAcknowledgedCash.push(content?.availableCash);
//     setFmAcknowledgedCash(fmAcknowledgedCash);
//     let acknowledgeDateAndTime = moment().unix();
//     const fmAcknowledgedSchema = {
//       clientId: loggedInUser?.clientId,
//       facilityInfo: {
//         facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//         facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
//         facilityType: loggedInUser?.decodedTokenInfo?.facility?.facilityType,
//       },
//       expectedCash: content?.expectedCash,
//       receivedAt: Number(acknowledgeDateAndTime),
//       acknowledgeStatus: "Collected",
//       receivedAmount: Number(getAcknowledgementsState?.[idx]?.receivedAmount),
//       diffrenceAmount: Number(content?.expectedCash) - Number(getAcknowledgementsState?.[idx]?.receivedAmount),
//       receivedRemarks: "Nope",
//       denominations: denominations ? denominations : "",
//       received: true,
//       acknowledgedBy: {
//         resourceId: loggedInUser?.decodedTokenInfo?.sub,
//         name: `${loggedInUser?.user_metadata?.fullName}`,
//         email: `${loggedInUser?.user_metadata?.emailId}`,
//       },
//     };

//     await ahllCashAcknowledgmentService
//       .updateCashAcknowledgement(
//         content?.acknowledgmentId,
//         fmAcknowledgedSchema
//       )
//       .then(async (res: any) => {
//         if (res?.data?.status === "Success") {
//           setFlag(false);
//           setMessage("Submited Success !");
//           setOpen(true);
//           const filterData = fmAcknowledgedCash.reduce(
//             (accumulator: any, item: any) => Number(accumulator) + Number(item)
//           );
//           // console.log("filterData", filterData)
//           orderCashPerDay = filterData;
//           setCashIsLoding(false)
//           setOrderCashPerDay(() => orderCashPerDay);
//           setDenominationCount(() => 0);
//           setAvailableCash(() => 0);
//           setDenominations([...intialDenominations1]);
//           gettingTodayAknowledgementHandler();
//         }
//       });

//   };
//   const [resetCash, setResetCash] = useState(false);

//   const acknowledgeHandler = async () => {

//     let acknowledgeDateAndTime = moment().unix();
//     // if (Number(availableCash) && denominationCount > 0) {
//     // } else {
//     //   setOpen(true);
//     //   setMessage("Please select at least one denomination type");
//     //   return;
//     // }
//     if (Number(availableCash)) {
//       if (
//         orderCashPerDay - roleCount === 0
//           ? (Number(availableCash) !==
//             orderCashPerDay ||
//             Number(availableCash) >
//             orderCashPerDay ||
//             Number(availableCash) <
//             orderCashPerDay) &&
//           reamrks === ""
//           : (Number(availableCash) !==
//             orderCashPerDay - roleCount ||
//             Number(availableCash) >
//             orderCashPerDay - roleCount ||
//             Number(availableCash) <
//             orderCashPerDay - roleCount) &&
//           reamrks === ""
//       ) {
//         setOpen(true);
//         setMessage("Please Enter Remarks");
//         return;
//       } else {
//         const acknowledgementSchema: any = {
//           acknowledge: {
//             clientId: loggedInUser?.clientId,
//             facilityInfo: {
//               facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               facilityName:
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityName,
//               facilityType:
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityType,
//             },
//             expectedCash: orderCashPerDay,
//             availableCash: Number(availableCash),
//             totalCash: orderCashPerDay,
//             cashAcknowledgeTimeStamp: Number(acknowledgeDateAndTime),
//             acknowledgeStatus: oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics.FDE_STATISTICS ? "acknowledged" : "transfered",
//             remarks: reamrks,
//             totalCashReset: 0,
//             receivedAmount: Number(availableCash),
//             receivedAt: moment(new Date()).unix(),
//             acknowledgedBy: {
//               resourceId: loggedInUser?.decodedTokenInfo?.sub,
//               name: `${loggedInUser?.user_metadata?.fullName}`,
//               email: `${loggedInUser?.decodedTokenInfo?.email}`,
//             },
//             denominations: denominations ? denominations : [],
//             denominationCount: denominationCount ? denominationCount : 0,
//           },
//         };

//         await ahllCashAcknowledgmentService
//           .createCashAknowledgeDetails(acknowledgementSchema)
//           .then(async (res: any) => {
//             if (res?.data?.status === "Success") {
//               setFlag(false);
//               setMessage(() => "Submited Success !");
//               setDenominationCount(() => 0);
//               setAvailableCash(() => 0);
//               setDenominations([...intialDenominations1]);
//               setOpen(true);
//               gettingTodayAknowledgementHandler();
//             }
//           });
//       }
//     } else {
//       setOpen(true);
//       setMessage("Available Cash Filed cant't be Empty");
//       return;
//     }
//     setExceededAmount(orderCashPerDay - roleCount);

//   };

//   // console.log(orderCashPerDay, roleCount, "orderCashPerDay - roleCount")

//   useEffect(() => {
//     window.addEventListener(
//       "resize", getSizes, false);
//     // let out = document.querySelector(".output");

//     function getSizes() {
//       let zoom = ((window.outerWidth - 10)
//         / window.innerWidth) * 100;
//       // out.textContent = zoom;
//     }
//     (async () => {
//       // setTotalOrderList([]);
//       if (dateFilters?.from === undefined || dateFilters?.to === undefined) {
//       } else {
//         getData(dateFilters?.from, dateFilters?.to);
//         gettingTodayAknowledgementHandler();
//         getAllTheRecordsForCash();
//       }
//     })();

//   }, [
//     loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//     dateFilters, oneHubUserPreferences

//     // availableCash,
//     // denominationCount
//   ]);

//   useEffect(() => {
//     // if (getAcknowledgementsState?.length > 0) {
//     const roleWisetotalCash = getAcknowledgementsState
//       ?.map((res: any) => res?.availableCash)
//       .reduce(
//         (accumulator: any, item: any) =>
//           Number(accumulator) + Number(item),
//         0
//       );
//     // console.log("roleWisetotalCashroleWisetotalCash", roleWisetotalCash)
//     setRoleCount(() => roleWisetotalCash);
//     // }
//   }, [getAcknowledgementsState, totalOrdersAmount, orderCashPerDay, tableFalg, flag, totalDepositServiceCount, depositHistoryList, todayOrderCashPerDay, roleCountForToday])

//   // dates -> [Moment, Moment],  dateStrings: [string, string]
//   const addDateFilter = () => {
//     const dates = selectedDateRanges;
//     if (dates && dates.length === 2) {
//       // console.log({from : dates[0].startOf("day"), to: dates[1].endOf("day")})
//       const dateFilters = {
//         from: moment?.unix(dates[0] / 1000).tz('Asia/Kolkata').startOf('day').unix(),
//         to: moment?.unix(dates[1] / 1000).tz('Asia/Kolkata').endOf('day').unix(),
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

//   const onDateChange = (dates: any, dateStrings: any) => {
//     setSelectedDateRanges(dates);
//     // remove filter and close calendar if there were no dates selected
//     if (!dates) {
//       setOpenCalendar(false);
//       setDateFilters({});
//     }
//   };
//   const renderSelectedTab = () => {
//     const selectedTab = tabs?.find((t: any) => t?.current);
//     switch (selectedTab?.name) {
//       case TabNames.ORDERS_STATISTICS:
//         return (
//           <div className="h-screen overflow-y-scroll">
//             <div className="w-full">
//               <div className="flex mt-2 py-5 w-96 ">
//                 <h5 className="self-center text-gray-900 text-base text-gray-600 leading-tight font-medium mb-2 ml-3">
//                   Select Date :
//                 </h5>
//                 <RangePicker
//                   className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
//                   disabledDate={disableFutureDates}
//                   ranges={{
//                     Today: [moment().startOf("day"), moment().endOf("day")],
//                     "Last Week": [
//                       moment().subtract(6, "d").startOf("day"),
//                       moment().endOf("day"),
//                     ],
//                     "This Month": [
//                       moment().startOf("month"),
//                       moment().endOf("month"),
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
//             </div>

//             <Row className="w-full mx-0 px-4" gutter={[20, 24]}>
//               <Col span={4} className="pl-0 pr-4">
//                   <Card className="w-full h-max rounded-md" bordered title="Orders">
//                     <Statistic value={totalOrderList?.data?.orders?.length > 0 ? totalOrderList?.data?.orders?.length : "0"} />
//                   </Card>
//               </Col>
//               {/* <Col span={4} className="pl-0 pr-4">
//                   <Card className="w-full h-max h-20 rounded-md" bordered title="Pharmacy Orders">
//                   <Statistic value={0} />
//                   </Card>
//               </Col> */}
//               <Col span={5} className="px-0 pr-4">
//                   <Card className="w-full h-max h-20 rounded-md" bordered title="Deposit Service">
//                   <Statistic value={totalDepositServiceCount > 0 ? totalDepositServiceCount : "0"} />
//                   </Card>
//               </Col>
//               <Col span={5} className="px-0 pr-4">
//                   <Card className="w-full h-max h-20 rounded-md" bordered title="Deposit Service History">
//                   <Statistic value={depositHistoryList?.length > 0 ? depositHistoryList?.length : "0"} />
//                   </Card>
//               </Col>
//               <Col span={6} className="px-0">
//                   <Card className="w-full h-max h-20 rounded-md" bordered title="Total Price">
//                   <Statistic precision={2} value={isFloat(totalOrdersAmount)
//                     ? Number(totalOrdersAmount).toFixed(2)
//                     : totalOrdersAmount + '.00'} />
//                   </Card>
//               </Col>
//             </Row>

//             <div className="grid grid-cols-1 gap-5 mt-5">
//               <div className="border shadow-md rounded-xl bg-white p-4 mx-4">
//                 <div className="flex justify-between">
//                   <div className="flex flex-col">
//                     <span className="text-gray-400">Statistics</span>
//                     <span className="text-center pt-2 mb-2">
//                       ORDERS BY COUNT{" "}
//                     </span>
//                   </div>
//                   {/* <div className="text-gray-800 text-md">color calculate</div> */}
//                 </div>
//                 <hr />
//                 <div className="flex w-full">
//                   <div className="md:w-4/5 overflow-y-auto mt-4">
//                     <ReactEcharts
//                       option={totalOrdersType}
//                       className=""
//                     />
//                   </div>
//                   {/* <div className="md:w-4/5 overflow-y-auto">
//                     <div className="grid grid-cols-6 gap-1 mt-20 pb-2">
//                       <div className="text-gray-700 text-xs font-normal -mt-9 w-20">
//                         <span className="text-6xl font-extrabold" style={{ color: "#3498DB" }}>
//                           .
//                         </span>
//                         Corporate
//                       </div>
//                       <div className="text-gray-400 text-xs pl-10 ml-5 pt-1">
//                         Count
//                       </div>
//                       <div className="text-xs font-normal pt-1 ml-5 ">
//                         {orderTypeCount?.corporate}
//                       </div>
//                       <div className="text-gray-400 text-xs pl-1 pt-1 -ml-5">
//                         Amount
//                       </div>
//                       <div className="text-xs font-normal pl-0 pt-1 -ml-5" style={{ color: "#3498DB" }}>
//                         Rs.{isFloat(orderTypeCountTotalAmount?.corporate)
//                           ? Number(orderTypeCountTotalAmount?.corporate).toFixed(2)
//                           : orderTypeCountTotalAmount?.corporate + '.00'}
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-6 gap-1 pb-2">
//                       <div className="text-xs text-gray-700 font-normal -mt-9">
//                         <span className="text-6xl font-extrabold text-green-500">
//                           .
//                         </span>
//                         Retail
//                       </div>
//                       <div className="text-gray-400 text-xs pl-10 ml-5 pt-1">
//                         Count
//                       </div>
//                       <div className="text-xs font-normal pt-1 ml-5">
//                         {" "}
//                         {orderTypeCount?.retail}
//                       </div>
//                       <div className="text-gray-400 text-xs pl-1 pt-1 -ml-5">
//                         Amount
//                       </div>
//                       <div className="text-xs font-normal pl-0 pt-1 -ml-5" style={{ color: "green" }}>
//                         {" "}
//                         Rs.{isFloat(orderTypeCountTotalAmount?.retail)
//                           ? Number(orderTypeCountTotalAmount?.retail).toFixed(2)
//                           : orderTypeCountTotalAmount?.retail + '.00'}
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-6 gap-1 pb-2">
//                       <div className="text-xs text-gray-700 font-normal -mt-9">
//                         <span className="text-6xl font-extrabold text-green-500">
//                           .
//                         </span>
//                         Pharmacy Corporate
//                       </div>
//                       <div className="text-gray-400 text-xs pl-10 ml-5 pt-1">
//                         Count
//                       </div>
//                       <div className="text-xs font-normal pt-1 ml-5">
//                         {" "}
//                         {orderTypeCount?.retail}
//                       </div>
//                       <div className="text-gray-400 text-xs pl-1 pt-1 -ml-5">
//                         Amount
//                       </div>
//                       <div className="text-xs font-normal pl-0 pt-1 -ml-5" style={{ color: "green" }}>
//                         {" "}
//                         Rs.{isFloat(orderTypeCountTotalAmount?.retail)
//                           ? Number(orderTypeCountTotalAmount?.retail).toFixed(2)
//                           : orderTypeCountTotalAmount?.retail + '.00'}
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-6 gap-1 pb-2">
//                       <div className="text-xs text-gray-700 font-normal -mt-9">
//                         <span className="text-6xl font-extrabold text-green-500">
//                           .
//                         </span>
//                         Pharmacy Retail
//                       </div>
//                       <div className="text-gray-400 text-xs pl-10 ml-5 pt-1">
//                         Count
//                       </div>
//                       <div className="text-xs font-normal pt-1 ml-5">
//                         {" "}
//                         {orderTypeCount?.retail}
//                       </div>
//                       <div className="text-gray-400 text-xs pl-1 pt-1 -ml-5">
//                         Amount
//                       </div>
//                       <div className="text-xs font-normal pl-0 pt-1 -ml-5" style={{ color: "green" }}>
//                         {" "}
//                         Rs.{isFloat(orderTypeCountTotalAmount?.retail)
//                           ? Number(orderTypeCountTotalAmount?.retail).toFixed(2)
//                           : orderTypeCountTotalAmount?.retail + '.00'}
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-6 gap-1 pb-2">
//                       <div className="text-xs text-gray-700 font-normal -mt-9">
//                         <span className="text-6xl font-extrabold text-green-500">
//                           .
//                         </span>
//                         Pharmacy Self Credit
//                       </div>
//                       <div className="text-gray-400 text-xs pl-10 ml-5 pt-1">
//                         Count
//                       </div>
//                       <div className="text-xs font-normal pt-1 ml-5">
//                         {" "}
//                         {orderTypeCount?.retail}
//                       </div>
//                       <div className="text-gray-400 text-xs pl-1 pt-1 -ml-5">
//                         Amount
//                       </div>
//                       <div className="text-xs font-normal pl-0 pt-1 -ml-5" style={{ color: "green" }}>
//                         {" "}
//                         Rs.{isFloat(orderTypeCountTotalAmount?.retail)
//                           ? Number(orderTypeCountTotalAmount?.retail).toFixed(2)
//                           : orderTypeCountTotalAmount?.retail + '.00'}
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-6 gap-1 pb-2">
//                       <div className="text-xs text-gray-700 font-normal -mt-9">
//                         <span className="text-6xl font-extrabold text-purple-500">
//                           .
//                         </span>
//                         DepositService
//                       </div>
//                       <div className="text-gray-400 text-xs pl-10 ml-5 pt-1">
//                         Count
//                       </div>
//                       <div className="text-xs font-normal ml-5  pt-1">
//                         {" "}
//                         {orderTypeCount?.depositService}
//                       </div>
//                       <div className="text-gray-400 text-xs pl-1 pt-1 -ml-5">
//                         Amount
//                       </div>
//                       <div className="text-xs font-normal pl-0 pt-1 -ml-5" style={{ color: "purple" }}>
//                         {" "}
//                         Rs.{isFloat(orderTypeCountTotalAmount?.depositService)
//                           ? Number(orderTypeCountTotalAmount?.depositService).toFixed(2)
//                           : orderTypeCountTotalAmount?.depositService + '.00'}
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-6 gap-1 pb-2">
//                       <div className="text-xs text-gray-700 font-normal -mt-9">
//                         <span className="text-6xl word-break font-extrabold text-orange-500">
//                           .
//                         </span>
//                         PatientDeposit (UHID)
//                       </div>
//                       <div className="text-gray-400 text-xs pl-10 ml-5 pt-1">
//                         Count
//                       </div>
//                       <div className="text-xs font-normal ml-5 pt-1">
//                         {" "}
//                         {orderTypeCount?.depositHistory}
//                       </div>
//                       <div className="text-gray-400 text-xs pl-1 pt-1 -ml-5">
//                         Amount
//                       </div>
//                       <div className="text-xs font-normal pl-0 pt-1 -ml-5" style={{ color: "orange" }}>
//                         {" "}
//                         Rs.{isFloat(orderTypeCountTotalAmount?.depositHistory)
//                           ? Number(orderTypeCountTotalAmount?.depositHistory).toFixed(2)
//                           : orderTypeCountTotalAmount?.depositHistory + '.00'}
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-6 gap-1 pb-2">
//                       <div className="text-xs text-gray-700 font-bold -mt-9">
//                         <span className="text-6xl font-bold text-red-500">
//                           .
//                         </span>
//                         DepositAdjust
//                       </div>
//                       <div className="text-gray-400 text-sm font-bold text-xs pl-10 ml-5 pt-1">
//                         Count
//                       </div>
//                       <div className="text-xs font-bold pt-1 ml-5 ">
//                         {" "}
//                         {orderTypeCount?.depositAdjust}
//                       </div>

//                       <div className="text-gray-400 text-sm font-bold pl-1 pt-1 -ml-5">
//                         Amount
//                       </div>
//                       <div className="relative before:z-6 before:absolute text-xs before:left-[-12rem] before:top-full before:w-max before:max-w-xs before:-translate-x-4/5 before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:top-4 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                         data-tip="This Amount should be subtracted from the total Price"
//                       >
//                         <div className="text-xs font-bold pl-0 pt-1 -ml-5" style={{ color: "red" }}>
//                           {" "}
//                           Rs.{isFloat(orderTypeCountTotalAmount?.depositAdjust)
//                             ? Number(orderTypeCountTotalAmount?.depositAdjust).toFixed(2)
//                             : orderTypeCountTotalAmount?.depositAdjust + '.00'}
//                         </div>
//                       </div>
//                     </div>

//                     <div className="grid grid-cols-6 gap-1 pb-2">
//                       <div className="text-xs text-gray-700 font-bold -mt-9">
//                         <span className="text-6xl font-bold text-grey-500">
//                           .
//                         </span>
//                         Cancelled/Refunded
//                       </div>
//                       <div className="text-gray-400 text-sm font-bold text-xs pl-10 ml-5 pt-1">
//                         Count
//                       </div>
//                       <div className="text-xs font-bold pt-1 ml-5 ">

//                         {creditNotesCount > 0 ? creditNotesCount : '--'}
//                       </div>

//                       <div className="text-gray-400 text-sm font-bold pl-1 pt-1 -ml-5">
//                         Amount
//                       </div>

//                       <div className="text-xs font-bold pl-0 pt-1 -ml-5" style={{ color: "grey" }}>
//                         {" "}
//                         Rs.{orderTypeCountTotalAmount?.cancelledAdjust !== null && orderTypeCountTotalAmount?.cancelledAdjust != undefined ? isFloat(orderTypeCountTotalAmount?.cancelledAdjust)
//                           ? Number(orderTypeCountTotalAmount?.cancelledAdjust).toFixed(2)
//                           : orderTypeCountTotalAmount?.cancelledAdjust + '.00' : '0.00'}
//                       </div>

//                     </div>

//                   </div> */}
//                   <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 p-4">
//                     {/* {data.map((item) => ( */}
//                       {/* <div key={item.id} className="bg-white shadow-lg rounded-2xl p-4">
//                         <h2 className="text-xl font-bold">{item.title}</h2>
//                         <p className="text-gray-600">{item.description}</p>
//                       </div> */}
//                     {/* ))} */}
//                   </div>
//                 </div>
//               </div>
//             </div>
//             <div className="grid grid-cols-1 gap-2 mt-6">
//               <div className="border shadow-md rounded-xl bg-white p-4 mx-4">
//                 <div className="flex justify-between">
//                   <div className="flex flex-col">
//                     <span className="text-gray-400">Statistics</span>
//                     <span className="text-center pt-2 mb-2">
//                       ORDERS BY PROGRESS
//                     </span>
//                   </div>
//                 </div>
//                 <hr />
//                 <ReactEcharts option={ordersStatusChart1} />
//               </div>
//             </div>

//             <div className="grid grid-cols-1 mt-6">
//               <div className="border col-span-2 shadow-md rounded-xl bg-white p-4 mx-4">
//                 <div className="flex justify-between overflow-x-auto">
//                   <div className="flex flex-col ">
//                     <span className="text-gray-400">Statistics</span>
//                     <span className="text-center pt-2 mb-2">
//                       ORDERS BY PAYMENT MODE
//                     </span>
//                   </div>
//                 </div>
//                 <hr />
//                 <ReactEcharts option={orderStatusByCash} />
//               </div>
//             </div>
//             <div className="grid grid-cols-1 my-6">
//               <div>
//                 <div className="border col-span-2 shadow-md rounded-xl bg-white p-4 mx-4">
//                   <div className="flex ">
//                     <span className="text-gray-400">Chart Transactions</span>
//                   </div>
//                   <ReactEcharts
//                     option={totalOrdersTypePayMode}
//                   />
//                 </div>
//               </div>
//             </div>
//             {/* <div className="text-center -mt-16 border shadow-md rounded-xl bg-white p-4 mx-10 h-[21rem] mb-4">
//               <div className="font-bold text-lg text-gray-900 mb-2">
//                 PAYMENT MODE COLLECTION
//               </div>
//               <hr />
//               <ReactEcharts option={paymentModes} className="-mt-6" />
//             </div> */}
//           </div>
//         );
//       case TabNames.CASH_ACKNOWLEDGE:
//         return (
//           <div className="h-screen overflow-y-auto scrollbar-hide">
//             <div className="w-full">
//               <div className="flex mt-2 py-5 w-96 ">
//                 <h5 className="self-center text-gray-900 text-base text-gray-600 leading-tight font-medium mb-2 ml-3">
//                   Select Date :
//                 </h5>
//                 <RangePicker
//                   className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
//                   ranges={{
//                     Today: [moment().startOf("day"), moment().endOf("day")],
//                     "Last Week": [
//                       moment().subtract(6, "d").startOf("day"),
//                       moment().endOf("day"),
//                     ],
//                     "This Month": [
//                       moment().startOf("month"),
//                       moment().endOf("month"),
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
//             </div>
//             <div className="grid grid-cols-2 gap-4">
//               <div className="bg-white border shadow-md rounded m-2 p-4">
//                 <div className="font-semibold text-md text-gray-600 ml-2 ">Cash Denominations </div>
//                 <div className="">
//                   {denominations?.map((denomination, idx: any) => (
//                     <div className="" key={idx}>
//                       <div className="grid grid-cols-2 gap-4 mt-2 ml-2">
//                         <div className="mr-1">
//                           <label
//                             htmlFor="last-name"
//                             className="block text-sm font-medium text-gray-700"
//                           >
//                             <span className="font-semibold text-gray-600" >
//                               {" "}
//                               {`${denomination.varient > 1
//                                 ? denomination.varient
//                                 : ""
//                                 } ${denomination.varient === 1 ? "Coins" : "Notes"
//                                 } `}{" "}
//                             </span>
//                           </label>
//                         </div>
//                         <div className="flex items-start">
//                           <input
//                             type="text"
//                             name={denomination.varient.toString()}
//                             id="last-name"

//                             autoComplete="family-name"
//                             value={
//                               denomination.count !== 0 ? denomination.count : ""
//                             }
//                             onChange={(event) => {
//                               onChangeDenomination(
//                                 event?.target.value,
//                                 denomination.varient
//                               );
//                             }}
//                             className="block w-28 h-8 mt-1 lg:-ml-32 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                           />
//                           {denomination?.count !== 0 && (
//                             <span className="ml-4 text-gray-600">
//                               {" "}
//                               X {denomination?.varient} ={" "}
//                               {denomination?.count * denomination?.varient}
//                             </span>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>

//                 <div className="text-gray-600 m-2">
//                   Total Denominations Count : {denominationCount > 0 ? isFloat(denominationCount)
//                     ? Number(denominationCount).toFixed(2)
//                     : denominationCount + '.00' : "0.00"}
//                 </div>
//                 {flag && (
//                   <div
//                     className={`${denominationCount ===
//                       orderCashPerDay
//                       ? "bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative"
//                       : "bg-red-100 border border-red-400 text-red-800 px-4 py-3 rounded relative"
//                       } `}
//                     role="alert"
//                   >
//                     <h1 className="font-bold">
//                       Denominations Total :{" "}
//                       <span className="text-xl"> ₹ {isFloat(denominationCount)
//                         ? Number(denominationCount).toFixed(2)
//                         : denominationCount + '.00'} </span>
//                     </h1>
//                     {denominationCount !==
//                       orderCashPerDay && (
//                         <h1 className="block sm:inline ">
//                           <span>Note :</span> Denominations Count Not Matched to the
//                           Collected Total Cash{" "}
//                         </h1>
//                       )}
//                     <span className="absolute top-0 bottom-0 right-0 px-4 py-3"></span>
//                   </div>
//                 )}
//               </div>
//               <div className="bg-white border shadow-md rounded mx-1 m-2">
//                 <div className="text-center mb-5">
//                   <div>
//                     <h1 className=" text-gray-600 text-base leading-tight font-medium mb-2 mt-4">
//                       Collected Cash
//                     </h1>
//                     {/* <p className="text-gray-700 text-4xl mb-4 pt-2 font-bold">{`₹  ${ orderCashPerDay.perDayOrdersAmountInCash } `}</p> */}
//                     <p className="text-gray-700 text-4xl mb-4 pt-2 font-bold">{`₹  ${isFloat(todayOrderCashPerDay)
//                       ? Number(todayOrderCashPerDay).toFixed(2)
//                       : todayOrderCashPerDay + '.00'} `}</p>
//                   </div>

//                   <div>
//                     <button
//                       type="button"
//                       onClick={() => setFlag(true)}
//                       className={`${flag
//                         ? "pointer-events-none w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-200 text-base font-medium text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm"
//                         : " w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-500 text-base font-medium text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm"
//                         } `}
//                     >
//                       Acknowledge
//                     </button>
//                   </div>
//                   <div className="my-2">
//                     {/* {console.log(roleCount, "orderCashPerDay - roleCount")} */}
//                     <p className="text-gray-600 text-base leading-tight font-medium mb-2">

//                       {/* Acknowledgeble Amount :{" "} */}

//                       {roleCountForToday >= 0 ? "Acknowledgeble Amount : " : "Exceeded Amount : "}
//                       <span className="text-gray-700 font-bold text-2xl" >
//                         ₹ {
//                           isFloat(roleCountForToday)
//                             ? (roleCountForToday).toFixed(2)
//                             : (roleCountForToday) + '.00'}{" "}
//                       </span>
//                       {/* </> : null} */}

//                       {/* {oneHubUserPreferences?.preferenceInfo?.ordersChart?.config?.isStatisticsForRole === OrderStatistics.FDE_STATISTICS ?
//                         <>
//                           {roleCountForToday <= todayOrderCashPerDay ? "Acknowledgeble Amount : " : "Exceeded Amount : "}
//                           <span className="text-gray-700 font-bold text-2xl" >
//                             ₹ {
//                               isFloat(roleCountForToday)
//                                 ? (roleCountForToday).toFixed(2)
//                                 : (roleCountForToday) + '.00'}{" "}
//                           </span>
//                         </> : null} */}
//                     </p>
//                   </div>
//                 </div>
//                 {flag && (
//                   <div className=" border h-56  p-5 shadow-md rounded lg:m-10">
//                     <div className="text-center pt-5">
//                       <h1 className=" text-gray-600 text-base leading-tight font-medium ">
//                         Please Enter Available Cash In Desk
//                       </h1>
//                     </div>
//                     <div>
//                       <textarea
//                         onChange={(e: any) => setRemarks(e.target.value)}
//                         id="message"
//                         rows={2}
//                         className="resize-none block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
//                         placeholder="Remarks..."
//                       />
//                     </div>
//                     <div className="flex  items-center justify-center pt-5 pb-5">
//                       <input
//                         onChange={(e: any) => setAvailableCash(e.target.value)}
//                         // value={availableCash}
//                         type="text"
//                         className="form-control self-center block ml-2 px-3 py-2 w-52 text-xs font-normal text-gray-500 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-primary-600 focus:outline-none"
//                       />
//                       <button
//                         type="button"
//                         onClick={acknowledgeHandler}
//                         className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-500 text-base font-medium text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm"
//                       >
//                         Submit{" "}
//                       </button>
//                       <button
//                         type="button"
//                         onClick={() => setFlag(false)}
//                         className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm"
//                       >
//                         Cancle{" "}
//                       </button>
//                     </div>

//                   </div>
//                 )}
//                 {/* <AlertMesseages message={message} open={open} setOpen={setOpen} /> */}
//                 <DailogBox
//                   open={open}
//                   setOpen={setOpen}
//                   titleDataValue={message}
//                 />
//               </div>
//             </div>
//             {/* "bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative" */}
//             {/*================== Cash Denomination Ends===============*/}
//             {tableFalg && fmFlag ? (
//               <div className="mx-2 shadow-md rounded">
//                 <div className="ml-2">
//                   Total  Acknowledged Amount :
//                   <span className="font-semibold">₹ {isFloat(roleCount)
//                     ? Number(roleCount).toFixed(2)
//                     : roleCount + '.00'} </span>
//                 </div>
//                 <div className="mb-4 mt-2 ml-2">
//                   Cash Denominations Count By All Resources
//                 </div>
//                 <div className="grid grid-cols-8 mb-2  ">
//                   {fmDenominationCount?.map((res: any, idx: any) => (
//                     <div className="flex" key={idx}>
//                       <div className="w-21 mr-1 ml-2">
//                         <label
//                           htmlFor="last-name"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           <span className="font-semibold">
//                             {`${res.varient > 1 ? res.varient : ""} ${res.varient === 1 ? "Coins" : "Notes"
//                               } `}
//                           </span>
//                           :
//                         </label>
//                       </div>
//                       <div>
//                         <p className="block text-sm font-medium text-gray-700">
//                           {res?.count}
//                         </p>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             ) : (
//               ""
//             )}
//             {/* {tableFalg && fmFlag ? (
//               <div className=" mx-2 shadow-md rounded p-6">
//                 <div className="mb-4">Cash Denominations Count By All Resources</div>
//                 <div className="grid grid-cols-8 mb-2  ">
//                   {dinm?.map((res: any, idx: any) => {
//                     return (
//                       <div className="flex" key={idx}>
//                         <div className="w-21 mr-1 ">
//                           <label
//                             htmlFor="last-name"
//                             className="block text-sm font-medium text-gray-700"
//                           >
//                             <span className="font-semibold">
//                               {" "}
//                               {`${ res.varient > 1 ? res.varient : "" } ${
//           res.varient === 1 ? "Coins" : "Notes"
//         } `}{" "}
//                             </span>{" "}
//                             :
//                           </label>
//                         </div>
//                         <div>
//                           <p className="block text-sm font-medium text-gray-700">
//                             {res?.count}
//                           </p>
//                         </div>
//                       </div>
//                     )
//                   })}
//                 </div>
//               </div>

//             ) : (
//               ""
//             )} */}

//             {fmFlag && getAcknowledgementsState?.length > 0 ? (
//               <div className=" sm:px-1 mb-4">
//                 <div className="mt-8 flex flex-col">
//                   <div className="-my-6 -mt-6 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
//                     <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
//                       <div className="m-2">
//                         <p className="text-xl font-bold font-bold text-gray-600">
//                           Denominations Count table :
//                         </p>
//                       </div>
//                       <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
//                         <table className="min-w-full divide-y divide-gray-300">
//                           <thead className="bg-gray-50">
//                             <tr>
//                               <th
//                                 scope="col"
//                                 className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
//                               >
//                                 S.NO
//                               </th>
//                               <th
//                                 scope="col"
//                                 className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
//                               >
//                                 Name
//                               </th>
//                               {intialDenominations?.map(
//                                 (context: any, idx: number) => (
//                                   <th
//                                     key={idx}
//                                     scope="col"
//                                     className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
//                                   >
//                                     {context?.varient}
//                                   </th>
//                                 )
//                               )}
//                             </tr>
//                           </thead>
//                           <tbody className="divide-y divide-gray-200 bg-white">
//                             {getAcknowledgementsState?.map(
//                               (context: any, idx: number) => (
//                                 <tr key={idx}>
//                                   <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
//                                     {idx + 1}
//                                   </td>
//                                   <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
//                                     {context?.acknowledgedBy?.name}
//                                   </td>
//                                   {context?.denominations?.map(
//                                     (den: any, idx: any) => (
//                                       <td
//                                         key={idx}
//                                         className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6"
//                                       >
//                                         {den?.count}
//                                       </td>
//                                     )
//                                   )}
//                                 </tr>
//                               )
//                             )}
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ) : (
//               ""
//             )}

//             {tableFalg && getAcknowledgementsState?.length > 0 ? (
//               <div className="col-span-2 min-h-full lg:mb-20">
//                 <div className="my-0 mx-4">
//                   <div className="flex flex-col">
//                     <div className="overflow-x-auto sm:-mx-6 lg:-mx-11 mb-6">
//                       <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
//                         <div className="m-2">
//                           <p className="text-xl font-bold text-gray-600">
//                             Acknowledgement table :
//                           </p>
//                         </div>
//                         <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-md">
//                           <table className="min-w-full divide-y divide-gray-300">
//                             <thead className="bg-gray-50">
//                               <tr>
//                                 <th
//                                   scope="col"
//                                   className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
//                                 >
//                                   Name
//                                 </th>
//                                 <th
//                                   scope="col"
//                                   className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                                 >
//                                   Total
//                                 </th>
//                                 <th
//                                   scope="col"
//                                   className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                                 >
//                                   Time
//                                 </th>
//                                 <th
//                                   scope="col"
//                                   className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                                 >
//                                   Email
//                                 </th>
//                                 <th
//                                   scope="col"
//                                   className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                                 >
//                                   AvailableCash
//                                 </th>
//                                 <th
//                                   scope="col"
//                                   className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                                 >
//                                   Remarks
//                                 </th>
//                                 {/* <th
//                                   scope="col"
//                                   className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                                 >
//                                   Status
//                                 </th> */}
//                                 {fmFlag ? (
//                                   <>
//                                     {" "}
//                                     <th
//                                       scope="col"
//                                       className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                                     >
//                                       CollectedCash
//                                     </th>
//                                     <th
//                                       scope="col"
//                                       className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                                     >
//                                       Received
//                                     </th>
//                                   </>
//                                 ) : (
//                                   ""
//                                 )}
//                               </tr>
//                             </thead>
//                             <tbody className="divide-y divide-gray-200 bg-white">
//                               {getAcknowledgementsState?.map(
//                                 (content: any, idx: any) => (

//                                   <tr key={content.acknowledgedBy?.name}>
//                                     {/* {console.log("content", content)} */}
//                                     <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
//                                       {content.acknowledgedBy?.name}
//                                     </td>
//                                     <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                       {isFloat(content?.totalCash)
//                                         ? Number(content?.totalCash).toFixed(2)
//                                         : content?.totalCash + '.00'}
//                                     </td>
//                                     <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                       {convertTimeStampToDate(
//                                         content?.cashAcknowledgeTimeStamp
//                                       )}
//                                     </td>
//                                     <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                       {content?.acknowledgedBy?.email}
//                                     </td>
//                                     <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                       {isFloat(content?.availableCash)
//                                         ? Number(content?.availableCash).toFixed(2)
//                                         : content?.availableCash + '.00'}
//                                     </td>
//                                     <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                       {content?.remarks}
//                                     </td>
//                                     {/* <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                       {content?.acknowledgeStatus}
//                                     </td> */}
//                                     {fmFlag ? (
//                                       <>
//                                         <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                           <input
//                                             defaultValue={content?.receivedAmount}
//                                             value={content?.receivedAmount}
//                                             onChange={(e: any) => receivedAmountHandler(e, idx)}
//                                             type="text"
//                                             className={`${content?.acknowledgeStatus ===
//                                               "Collected" || content?.acknowledgeStatus ===
//                                               "transfered"
//                                               ? "pointer-events-none form-control self-center block ml-2 px-3 py-2 w-20 text-xs font-normal text-gray-500 bg-white bg-clip-padding border-none border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-primary-600 focus:outline-none"
//                                               : "form-control self-center block ml-2 px-3 py-2 w-20 text-xs font-normal text-gray-500 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-primary-600 focus:outline-none"
//                                               } `}
//                                           />
//                                         </td>
//                                         <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                           <button
//                                             className={`${content?.acknowledgeStatus ===
//                                               "Collected" || content?.acknowledgeStatus ===
//                                               "transfered"
//                                               ? "pointer-events-none"
//                                               : "w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-500 text-base font-medium text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm"
//                                               } `}
//                                             onClick={() =>
//                                               fdeAcknowledgeHandler(
//                                                 content,
//                                                 idx
//                                               )
//                                             }
//                                           >{`${content?.acknowledgeStatus === "transfered" ? "Transfered" : content?.acknowledgeStatus ===
//                                             "Collected"
//                                             ? "Received"
//                                             : "Collect"
//                                             } `}</button>
//                                         </td>
//                                       </>
//                                     ) : (
//                                       ""
//                                     )}
//                                   </tr>
//                                 )
//                               )}
//                               {/* "w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-500 text-base font-medium text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm" */}
//                             </tbody>
//                           </table>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ) : (
//               ""
//             )}
//           </div>
//         );
//     }
//   };

//   const receivedAmountHandler = (e: any, index: any) => {
//     getAcknowledgementsState?.map((content: any, idx: any) => {
//       if (idx === index) {
//         content.receivedAmount = e.target.value;
//       }
//     })
//     setgetAcknowledgementsState([...getAcknowledgementsState])
//     // setFmCollectedCash(e.target.value)
//     // content?.receivedAmount = e.target.value
//   }
//   return (
//     <div>
//       <div className="mx-auto h-full bg-background overflow-hidden grid grid-cols-8 gap-6 mb-4">
//         <div className="col-span-8 sm:col-span-8 lg:col-span-8">
//           <div className="text-left" style={{ minHeight: "350px" }}>
//             <div>
//               <div className="sm:hidden">
//                 <label htmlFor="tabs" className="sr-only">
//                   Select a tab
//                 </label>
//                 {/* Use an "onChange" listener to redirect the user to the selected tab URL. */}
//                 <select
//                   id="tabs"
//                   name="tabs"
//                   className="block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500"
//                 // defaultValue={tabs.find((tab: any) => tab.current).name}
//                 >
//                   {tabs.map((tab: any) => (
//                     <option key={tab.name}>{tab.name}</option>
//                   ))}
//                 </select>
//               </div>
//               <div className="hidden sm:block">
//                 <nav
//                   className="relative z-0 flex divide-x divide-gray-200 shadow"
//                   aria-label="Tabs"
//                 >
//                   {tabs.map((tab: any, tabIdx: any) => (
//                     <a
//                       key={tab.name}
//                       onClick={() => onTabSelected(tab)}
//                       className={classNames(
//                         tab.current
//                           ? "text-gray-900"
//                           : "text-gray-500 hover:text-gray-700",
//                         "group relative min-w-0 flex-1 overflow-hidden bg-white py-4 px-4 text-sm font-medium text-center hover:bg-gray-50 focus:z-10"
//                       )}
//                       aria-current={tab.current ? "page" : undefined}
//                     >
//                       <span>{tab.name}</span>
//                       <span
//                         aria-hidden="true"
//                         className={classNames(
//                           tab.current ? "bg-primary-500" : "bg-transparent",
//                           "absolute inset-x-0 bottom-0 h-0.5"
//                         )}
//                       />
//                     </a>
//                   ))}
//                 </nav>
//               </div>
//             </div>
//             <div className="h-full">{renderSelectedTab()}</div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };
// export default OrderStatus;

// function isFloat(num: number) {
//   return typeof num === "number" && !Number.isInteger(num)
// }
// {
//   /* <div className='col-span-2 border h-56 p-5 shadow-md rounded'>2</div> */
//   // 1. 2000 2.500 3.200 4.100 5.50 5.20 7.10
// }

import { useCallback, useEffect, useState } from "react";

import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import { Card, Segmented } from "antd";
import NotAuthorized from "../NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import Statistics from "./Order-Charts/Statistics";
import CashAcknowledge from "./Order-Charts/Acknowledge";

enum TabNames {
  ORDERS_STATISTICS = "Orders Statistics",
  CASH_ACKNOWLEDGE = "Cash Acknowledge",
}
const tabs: any[] = [
  {
    key: 1,
    label: TabNames.ORDERS_STATISTICS,
    value: TabNames.ORDERS_STATISTICS,
    isEnabled: "isOrderStatisticsEnable",
  },
  {
    key: 2,
    label: "Cash Acknowledgement",
    value: TabNames.CASH_ACKNOWLEDGE,
    isEnabled: "isCashAcknowledgeEnable",
  },
];

const OrdersStatus = () => {
  // state variables
  const scopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [tabsList, setTabsList] = useState<any[]>(tabs);
  const [roleStatistics, setRoleStatistics] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<any>(null);

  useEffect(() => {
    if (scopes) {
      const preferences: any = scopes.find((item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS);
      const chartsPref: any = preferences.preferenceInfo.ordersChart.config;
      setRoleStatistics(chartsPref.isStatisticsForRole);
      let list: any = tabs.filter((item: any) => chartsPref[item.isEnabled]);
      setTabsList(list);
      setActiveTab(list[0].value);
    }
  }, [scopes]);

  const renderActiveTab = useCallback(() => {
    switch (activeTab) {
      case TabNames.ORDERS_STATISTICS:
        return <Statistics role={roleStatistics} />;
      case TabNames.CASH_ACKNOWLEDGE:
        return <CashAcknowledge role={roleStatistics} />;
      default:
        return <NotAuthorized />
    }
  }, [activeTab]);

  return (
    <div className="p-2 grid grid-cols-1 gap-2">
      <Segmented
        value={activeTab}
        options={tabsList}
        block
        onChange={(value) => setActiveTab(value as TabNames)}
      />
      <Card bodyStyle={{ padding: "8px" }} className="rounded-md" bordered>
        {renderActiveTab()}
      </Card>
    </div>
  );
};

export default OrdersStatus;
