// import React, { useEffect, useRef, useState } from "react";
// import { DatePicker, Button } from "antd";
// import moment from "moment";
// import { useAppSelector } from "../../redux/hooks";
// import { CapStatus } from "../../models/Lead";
// import ordersService from "../../services/orders.service";
// import { dateNew } from "../Billing/ReUsableFunctions";
// import { ArrowCircleRightIcon } from "@heroicons/react/outline";
// import Pagination from "../Billing/Pagination";
// import Fuse from "fuse.js";
// import { capOrdersSchema, ordersSchema } from "../../schemaFiles/orders";
// import iamService from "../../services/iam.service";
// import usersService from "../../services/users.service";
// import sponsorsService from "../../services/sponsors.service";
// import CapViewPopup from "./CapViewPopup";
// import { SearchCommandPalette } from "../Home/SearchCommandPalette";
// import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
// import AlertMesseages from "../Billing/AlertMesseages";
// import {
//   LineItemStatus,
//   MedexOrderStatus,
//   MedexOrderType,
//   OrderType,
// } from "../../models/MedexOrder";
// import { useRouter } from "next/router";
// import Loader from "../Billing/Loader";
// import { PREFERENCE_TYPES } from "../../constants";
// import utilService from "../Utility/util_service";
// import 'moment-timezone';
// import { Sku_Type } from "../../models/MedexSku";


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

// const CapDashboard = () => {
//   const DEFAULT_DATE_RANGE: any = [
//     moment.tz("Asia/Kolkata").startOf('day'),
//     moment.tz("Asia/Kolkata").endOf('day')
//   ];
//   const router = useRouter();
//   const [openCalendar, setOpenCalendar] = useState<boolean>(false);
//   const [statusFilter, setStatusFilter] = useState<any>(null);
//   const [capAppointmentList, setCapAppointmentList] = useState([]);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [viewAppointments, setViewAppointments] = useState<any>();
//   const [totalAppointmentCount, setTotalAppointmentCount] = useState<any>(0);
//   const [patientName, setPatientName] = useState("");
//   const [orderDataByFilter, setOrderDataByFilter] = useState<any>();
//   const [disablePrevious, setDisablePrevious] = useState(false);
//   const [disableNext, setDisableNext] = useState(false);
//   const [storeAllData, setStoreAllData] = useState([]);
//   const [orderStatus, setOrderStatus] = useState("");
//   const [viewPopupState, setViewPopupState] = useState(false);
//   const [viewIndex, setViewIndex] = useState();
//   const [show, setShow] = useState(false);
//   const [phoneNumber, setPhoneNumber] = useState();
//   const [userUhid, setUserUhid] = useState();
//   const [loading, setLoading] = useState(false);
//   const [noUserFound, setNoUserFound] = useState(false);
//   const [capAppointmentData, setCapAppointmentData] = useState("");
//   const [capID, setCapID] = useState();
//   const [registrationType, setRegistrationType] = useState("");
//   const [alertMessageStatus, setAlertMessageStatus] = useState(false);
//   const [alertMessage, setAlertMessage] = useState("");

//   const paginate = (pageNumber: number) => {
//     setCurrentPage(pageNumber),
//       setDisablePrevious(false),
//       setDisableNext(false),
//       pageNumber * postPerPage >= orderDataByFilter?.length
//         ? setDisableNext(true)
//         : setDisableNext(false),
//       pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
//   };
//   let getScopes: any = [];
//   getScopes = useAppSelector((state: any) => state?.preferences);


//   const postPerPage = 10;
//   let indexOfLastPost = currentPage * postPerPage;
//   let indexOfFirstPost = indexOfLastPost - postPerPage;
//   let currentPostInPage = capAppointmentList?.slice(
//     indexOfFirstPost,
//     indexOfLastPost
//   );

//   const loggedInUser: any = useAppSelector(
//     (state: any) => state.loggedInUserInfo
//   );
//   const [dateFilters, setDateFilters] = useState<any>({
//     from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
//     to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
//   });
//   // console.log("dateFiltersdateFilters1", dateFilters)

//   const [selectedDateRanges, setSelectedDateRanges] =
//     useState<any>(DEFAULT_DATE_RANGE);

//   const count = useRef(1);
//   function getRequiredPageNumber(action: string) {
//     if (action === Constants.FIRSTPAGE) {
//       count.current = 1;
//     } else if (action === Constants.LASTPAGE) {
//       count.current =
//         totalAppointmentCount % Constants.ITEMS_PER_PAGE == 0
//           ? Math.floor(totalAppointmentCount / Constants.ITEMS_PER_PAGE)
//           : Math.floor(totalAppointmentCount / Constants.ITEMS_PER_PAGE) + 1;
//     } else if (action === Constants.NEXTPAGE) {
//       const endPage = Math.floor(
//         totalAppointmentCount / Constants.ITEMS_PER_PAGE
//       );

//       count.current ==
//         (totalAppointmentCount % Constants.ITEMS_PER_PAGE == 0
//           ? endPage
//           : endPage + 1)
//         ? totalAppointmentCount % Constants.ITEMS_PER_PAGE == 0
//           ? endPage
//           : endPage + 1
//         : (count.current = count.current + 1);
//     } else {
//       count.current == 1 ? 1 : (count.current = count.current - 1);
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
//       // console.log(dateFilters, "DateFilter Calling");

//       setDateFilters(dateFilters);
//     } else {
//       setDateFilters({});
//     }
//     setOpenCalendar(false);
//   };


//   const clearFilter = () => {
//     setStatusFilter(null);
//     // setLeadStatus("")
//     setPatientName("");

//     // setDateFilters({});
//     setDateFilters({
//       from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
//       to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
//     });
//     setSelectedDateRanges(DEFAULT_DATE_RANGE);
//   };

//   useEffect(() => {
//     list(Constants.FIRSTPAGE);
//   }, [dateFilters]);

//   const list = async (action: any) => {
//     getRequiredPageNumber(action);
//     let filters: any = {
//       from: dateFilters?.from * 1,
//       to: dateFilters?.to * 1,
//     };

//     const appointmentsData = await ordersService.appointmentsList(filters);
//     setCapAppointmentList(() => appointmentsData?.data?.capOrders);
//     setStoreAllData(() => appointmentsData?.data?.capOrders);
//     setTotalAppointmentCount(appointmentsData?.data?.capOrders);
//   };

//   // console.log(storeAllData, "TheActionsData");

//   const BillingKeys = [
//     "customerInfo.fullName",
//     "customerInfo.phone",
//     "capOrderDisplayId",
//     "billedInfo?.customerInfo?.uhid",
//   ];

//   const FilterOrderByCustomer = (e: any) => {
//     // Normalize the search value by trimming whitespace and joining words
//     const searchValue = e.target.value.split(' ').map((word: any) => word.trim()).join(' ');
//     // console.log("FilterOrderByCustomer", statusFilter, searchValue, capAppointmentList);

//     // Create a copy of the original data to filter
//     let filteredAppointments: any = [];

//     // Determine filtering logic based on status and patient name
//     if (statusFilter !== null && statusFilter !== "default" && searchValue?.length === 0) {
//       // Filter by status only
//       filteredAppointments = storeAllData?.filter((appointment: any) => appointment.status === statusFilter);
//       // console.log("Filtered by status only:", filteredAppointments);
//     } else if ((!statusFilter || statusFilter === "default") && searchValue?.length > 0) {
//       // Filter by patient name only
//       filteredAppointments = storeAllData?.filter((appointment: any) =>
//         appointment?.customerInfo?.uhid?.toLowerCase().includes(searchValue.toLowerCase()) ||
//         appointment?.capAppointmentDisplayId?.toLowerCase().includes(searchValue.toLowerCase()) ||
//         appointment?.customerInfo?.fullName?.toLowerCase().trim().includes(searchValue.toLowerCase().trim()) ||
//         appointment?.customerInfo?.phone?.toLowerCase().includes(searchValue.toLowerCase()) ||
//         appointment?.billedInfo?.orderBillId?.toLowerCase().trim().includes(searchValue.toLowerCase().trim()) ||
//         appointment?.billedInfo?.visitDisplayId?.toLowerCase().includes(searchValue.toLowerCase())||
//         appointment?.hbOrderId?.toLowerCase().includes(searchValue.toLowerCase())
//       );
//       // console.log("Filtered by patient name only:", filteredAppointments);
//     } else if (statusFilter && statusFilter !== "default" && searchValue?.length > 0) {
//       // Filter by both status and patient name
//       filteredAppointments = storeAllData?.filter((appointment: any) =>
//         appointment?.status === statusFilter &&
//         (
//           appointment?.customerInfo?.uhid?.toLowerCase().includes(searchValue.toLowerCase()) ||
//           appointment?.capAppointmentDisplayId?.toLowerCase().includes(searchValue.toLowerCase()) ||
//           appointment?.customerInfo?.fullName.toLowerCase().trim().includes(searchValue.toLowerCase().trim()) ||
//           appointment?.customerInfo?.phone.toLowerCase().includes(searchValue.toLowerCase()) ||
//           appointment?.billedInfo?.orderBillId?.toLowerCase().trim().includes(searchValue.toLowerCase().trim()) ||
//           appointment?.billedInfo?.visitDisplayId?.toLowerCase().includes(searchValue.toLowerCase()) ||
//           appointment?.hbOrderId?.toLowerCase().includes(searchValue.toLowerCase())
//         )
//       );
//       // console.log("Filtered by both status and patient name:",statusFilter,searchValue, filteredAppointments);
//     } else {
//       // No filters applied, show all data
//       filteredAppointments = [...storeAllData];
//       // console.log("No filters applied, showing all data:", filteredAppointments);
//     }

//     // console.log(filteredAppointments, searchValue, statusFilter, "FilterOrderByCustomer")
//     // Update the state with the filtered appointments and reset pagination to page 1
//     setPatientName(()=>searchValue);
//     setCapAppointmentList(() => filteredAppointments);
//     paginate(1);
//   };



//   const UpdateDataFromStatus = (e: any) => {
//     const statusValue = e.target.value;
//     // console.log("Status filter value:", statusValue);
//     // console.log("Initial capAppointmentList:", capAppointmentList);
//     // console.log("Stored patient name:", patientName);
//     // console.log("Original storeAllData:", storeAllData);

//     // Update the status filter state
//     setStatusFilter(statusValue);

//     // Initialize the filtered data array
//     let tempFilteredData = [];

//     // Determine filtering logic based on status and patient name
//     if (statusValue && statusValue !== "default" && !patientName) {
//       // Filter by status only
//       tempFilteredData = storeAllData.filter((appointment: any) => appointment.status === statusValue);
//       // console.log("Filtered by status only:", tempFilteredData);
//     } else if ((!statusValue || statusValue === "default") && patientName) {
//       // Filter by patient name only
//       tempFilteredData = storeAllData.filter((appointment: any) =>
//         appointment?.customerInfo?.uhid.toLowerCase().includes(patientName.toLowerCase()) ||
//         appointment?.capAppointmentDisplayId.toLowerCase().includes(patientName.toLowerCase()) ||
//         appointment?.hbOrderId?.toLowerCase().includes(patientName.toLowerCase()) ||
//         appointment?.customerInfo?.fullName.toLowerCase().trim().includes(patientName.toLowerCase().trim()) ||
//         appointment?.customerInfo?.phone.toLowerCase().includes(patientName.toLowerCase()) ||
//         appointment?.billedInfo?.orderBillId?.toLowerCase().trim().includes(patientName.toLowerCase().trim()) ||
//         appointment?.billedInfo?.visitDisplayId?.toLowerCase().includes(patientName.toLowerCase())
//       );
//       // console.log("Filtered by patient name only:", tempFilteredData);
//     } else if (statusValue && statusValue !== "default" && patientName) {
//       // Filter by both status and patient name
//       tempFilteredData = storeAllData.filter((appointment: any) =>
//         appointment.status === statusValue &&
//         (
//           appointment?.customerInfo?.uhid.toLowerCase().includes(patientName.toLowerCase()) ||
//           appointment?.capAppointmentDisplayId.toLowerCase().includes(patientName.toLowerCase()) ||
//           appointment?.hbOrderId?.toLowerCase().includes(patientName.toLowerCase()) ||
//           appointment?.customerInfo.fullName.toLowerCase().trim().includes(patientName.toLowerCase().trim()) ||
//           appointment?.customerInfo.phone.toLowerCase().includes(patientName.toLowerCase()) ||
//           appointment?.billedInfo?.orderBillId?.toLowerCase().trim().includes(patientName.toLowerCase().trim()) ||
//           appointment?.billedInfo?.visitDisplayId?.toLowerCase().includes(patientName.toLowerCase())
//         )
//       );
//       // console.log("Filtered by both status and patient name:", tempFilteredData);
//     } else {
//       // No filters applied, show all data
//       tempFilteredData = [...storeAllData];
//       // console.log("No filters applied, showing all data:", tempFilteredData);
//     }

//     paginate(1);
//     // Update the state with the filtered appointments and reset pagination to page 1
//     setCapAppointmentList([...tempFilteredData]);

//     // Update pagination state
//     setCurrentPage(1);
//     setDisablePrevious(true);
//     setDisableNext(tempFilteredData.length <= postPerPage);
//   };

//   // console.log(capAppointmentList, "UpdateDataFromStatus")

//   useEffect(() => {
//     // list();
//   }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

//   const packageToLineItems = async (appointmentPackages: any) => {
//     // lineItemsSchema.
//   };
//   const getTaxAmount = async (contest: any, taxGroups: any, taxTypes: any) => {
//     let taxAmounts: any = []
//     const taxGroup = taxGroups.find(
//       (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
//     );
//     // console.log("taxGroup", taxGroup, taxTypes)
//     for (const taxType of taxTypes) {
//       let taxAmountSchema = {
//         taxType: "",
//         amount: 0
//       }
//       // console.log("taxType00000", taxType)
//       taxGroup?.taxes?.forEach(
//         (tax: any) => {
//           if (taxType === tax?.taxType) {
//             taxAmountSchema.taxType = taxType,
//               taxAmountSchema.amount = Number(tax.taxPercentage) * Number(contest?.priceAfterDiscount) / 100
//             taxAmounts?.push(taxAmountSchema)
//           }
//         }
//       );
//     }
//     // contest.taxAmounts = taxAmounts
//     let totalTaxPer = 0;
//     taxGroup?.taxes?.forEach(
//       (tax: any) => (totalTaxPer = totalTaxPer + tax.taxPercentage)
//     );
//     // console.log("contest", contest, taxAmounts)
//     return {
//       taxAfterDiscount:
//         (contest?.priceAfterDiscount >= 0
//           ? contest?.priceAfterDiscount
//           : contest?.price) *
//         (totalTaxPer / 100),
//       taxAmount: contest?.price * (totalTaxPer / 100),

//       taxGroup,
//       taxAmounts
//     };
//   };

//   const convertToOrder = async (capAppointment: any, customerDetails: any, capAppointmentId: any) => {
//     setCapID(capAppointmentId);
//     setViewPopupState(false)
//     const OrderSchema = JSON.parse(JSON.stringify(capOrdersSchema));

//     // console.log(`OrderSchema-1111`, customerDetails?.uhid)
//     setCapAppointmentData(() => capAppointment);
//     try {
//       setLoading(true);
//       //Patient Info
//       if (!customerDetails?.uhid) {
//         localStorage.setItem("userPhoneNumber", customerDetails?.phone);
//         setShow(true);
//         setPhoneNumber(customerDetails?.phone);
//         setUserUhid(customerDetails?.phone);
//         setRegistrationType("capAppointment");
//         setLoading(false);
//         return;
//       } else {
//         // const userUhidDetails = await usersService?.searchUserByUhid(
//         //   customerDetails?.uhid
//         // );
//         // console.log(`userUhidDetails`, userUhidDetails);

//         // if (userUhidDetails?.length > 0) {
//         //   setShow(false);
//         const userDetails = await usersService?.getUserByUHID(
//           customerDetails?.uhid
//         );
//         // console.log(`userDetails`, userDetails);

//         if (userDetails) {
//           let years = 0; let months = 0; let days = 0
//           if (userDetails?.appUserInfo?.dobInEpoch < 0) {
//             const timestamp1 = userDetails?.appUserInfo?.dobInEpoch;
//             const timestamp2 = moment().unix();
//             const date2 = moment.unix(timestamp2);
//             const duration = moment.duration(date2.diff(timestamp1));
//             years = duration.years();
//             months = duration?.months();
//             days = duration?.days();
//           } else {
//             const timestamp1 = userDetails?.appUserInfo?.dobInEpoch;
//             const timestamp2 = moment().unix();

//             const date2 = moment.unix(timestamp2);

//             // Calculate the difference in milliseconds
//             const duration = moment.duration(date2.diff(timestamp1));
//             years = duration.years();
//             months = duration?.months();
//             days = duration?.days();
//           }

//           if (years > 125 || (years === 125 && (months > 0 || days > 0))) {
//             setAlertMessage('Age should not be more then 125 years.Please check it once again ...!');
//             setAlertMessageStatus(() => true);
//             return;
//           }

//           // ||userDetails?.employerInfo?.employeeId===null||userDetails?.employerInfo?.employeeId===undefined ||userDetails?.employerInfo?.employeeId==="undefined"||userDetails?.employerInfo?.employeeId===""
//           // ||userDetails?.employerInfo?.employerName===null||userDetails?.employerInfo?.employerName===undefined ||userDetails?.employerInfo?.employerName==="undefined"||userDetails?.employerInfo?.employerName===""||!userDetails?.employerInfo

//           if (userDetails?.appUserInfo?.temporaryAddress?.address === undefined || userDetails?.appUserInfo?.temporaryAddress?.address === null || userDetails?.appUserInfo?.temporaryAddress?.address === "undefined"
//             || userDetails?.appUserInfo?.temporaryAddress?.address === "" || userDetails?.appUserInfo?.gender === "" || userDetails?.appUserInfo?.gender === "undefined"
//             || userDetails?.appUserInfo?.gender === undefined || userDetails?.appUserInfo?.gender === null
//             || userDetails?.appUserInfo?.title === null || userDetails?.appUserInfo?.title === undefined || userDetails?.appUserInfo?.title === "undefined"
//             || userDetails?.appUserInfo?.title === "" || userDetails?.appUserInfo?.title === "undefined." || userDetails?.appUserInfo?.title === "null."
//             || capAppointment?.employerInfo?.employerId === null || capAppointment?.employerInfo?.employerId === undefined || capAppointment?.employerInfo?.employerId === "" || capAppointment?.employerInfo?.employerId === "undefined"
//             || capAppointment?.employerInfo?.employerName === null || capAppointment?.employerInfo?.employerName === undefined || capAppointment?.employerInfo?.employerName === "" || capAppointment?.employerInfo?.employerName === "undefined"
//           ) {
//             setAlertMessage('Please update mandatory fields in registration page and try again...!');
//             setAlertMessageStatus(() => true);
//             if (userDetails?.appUserDisplayId) {
//               router.push({
//                 pathname: `/Registrations/registrationDashboard`,
//                 query: {
//                   prismUHId: userDetails?.appUserDisplayId,
//                   editStatus: true,
//                 },
//               })
//               // router.push({
//               //   pathname: `/Registrations/registrationDashboard`,
//               //   query: {
//               //     prismUHId: userDetails?.appUserDisplayId,
//               //     editStatus: true,
//               //     registrationType: 'capAppointment',
//               //     capID: capAppointment?.capAppointmentId
//               //   },
//               // })
//             }
//             return;
//           }

//           OrderSchema.customerInfo.appUserInfo = userDetails?.appUserInfo;
//           OrderSchema.customerInfo.address =
//             userDetails?.appUserInfo?.temporaryAddress?.address;
//           OrderSchema.customerInfo.appUserDisplayId =
//             userDetails?.appUserDisplayId;
//           OrderSchema.customerInfo.appUserId = userDetails?.appUserId;
//           OrderSchema.customerInfo.dobInEpoch =
//             userDetails?.appUserInfo?.dobInEpoch;
//           OrderSchema.customerInfo.email =
//             userDetails?.appUserInfo?.communication?.emailId;
//           OrderSchema.customerInfo.fullName = utilService.getDisplayName(
//             userDetails?.appUserInfo?.title,
//             userDetails?.appUserInfo?.fullName,
//             userDetails?.appUserInfo?.firstName,
//             userDetails?.appUserInfo?.middleName,
//             userDetails?.appUserInfo?.lastName,
//             userDetails?.appUserInfo.babyOf
//           )

//           OrderSchema.customerInfo.gender = userDetails?.appUserInfo?.gender;
//           OrderSchema.customerInfo.medexUID = userDetails?.medexUID;
//           OrderSchema.customerInfo.phone =
//             userDetails?.appUserInfo?.mobileNumber;
//           OrderSchema.facilityInfo.facilityId =
//             userDetails?.facilityInfo?.facilityId;
//           OrderSchema.facilityInfo.facilityName =
//             userDetails?.facilityInfo?.facilityName;
//         } else {
//           localStorage.setItem("userUhid", customerDetails?.uhid);
//           setUserUhid(customerDetails?.uhid);
//           setRegistrationType("capAppointment");
//           setShow(true);
//           setLoading(false);
//           return;
//         }
//         // } else {
//         //   localStorage.setItem("userUhid", customerDetails?.uhid);
//         //   setUserUhid(customerDetails?.uhid);
//         //   setRegistrationType("capAppointment");
//         //   setShow(true);
//         //   setLoading(false);
//         //   return;
//         // }
//       }

//       OrderSchema.orderId = null;
//       OrderSchema.orderBillId = null;
//       OrderSchema.orderDisplayId = "";
//       OrderSchema.visitDisplayId = null;
//       OrderSchema.visitId = "";
//       OrderSchema.capAppointmentId = capAppointment?.capAppointmentId
//       //Employer Details
//       OrderSchema.employerInfo.employeeId =
//         capAppointment?.employerInfo?.employeeId;
//       OrderSchema.employerInfo.employerId =
//         capAppointment?.employerInfo?.employerId;
//       OrderSchema.employerInfo.employerName =
//         capAppointment?.employerInfo?.employerName;
//       let billingObject = {
//         patientId: OrderSchema.customerInfo?.appUserId,
//         patientDetails: [
//           OrderSchema?.customerInfo
//         ],
//         orderType: OrderType?.CORPORATE_AGREEMENT,
//         employerInfo: OrderSchema.employerInfo,
//         facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//       };

//       //Aggrement Data
//       let allAgreements: any = [];
//       allAgreements = await sponsorsService.getAgreementBEmployerIdAndAgreementId(
//         capAppointment?.employerInfo?.employerId,
//         capAppointment?.agreementInfo?.agreementId,
//         capAppointment?.agreementInfo?.agreementName
//       );
//       // console.log(`allAgreements`, allAgreements?.data?.agreements?.length, capAppointment?.agreementInfo?.agreementId);

//       if (allAgreements?.data?.agreements?.length > 0) {
//         OrderSchema.agreementInfo.agreementId = allAgreements?.data?.agreements?.[0]?.agreementId;
//         OrderSchema.agreementInfo.agreementName = allAgreements?.data?.agreements?.[0].agreementName;
//         OrderSchema.agreementInfo.effectiveFrom = allAgreements?.data?.agreements?.[0].effectiveFrom;
//         OrderSchema.agreementInfo.effectiveTo = allAgreements?.data?.agreements?.[0].effectiveTo;
//         OrderSchema.agreementInfo.instructionsForBilling =
//           allAgreements?.data?.agreements?.[0].instructionsForBilling;
//         OrderSchema.agreementInfo.isActive = allAgreements?.data?.agreements?.[0].isActive;
//         OrderSchema.agreementInfo.sponsorshipPercent =
//           allAgreements?.data?.agreements?.[0].sponsershipPercentage;
//         OrderSchema.agreementInfo.supportingDocuments =
//           allAgreements?.data?.agreements?.[0].supportingDocuments;
//         OrderSchema.facilityInfo.facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
//         OrderSchema.facilityInfo.facilityName = loggedInUser?.decodedTokenInfo?.facility?.facilityName;

//         let objCapPackages: any = [];
//         capAppointment?.packages?.map((e: any) => {
//           if (e?.packageId) {
//             objCapPackages.push(e?.packageId);
//           }
//         });
//         let objAgreementPackages: any;
//         if (objCapPackages?.length > 0) {
//           objAgreementPackages = await sponsorsService.getPackagesByAgreementIdAndPackageIds(
//             allAgreements?.data?.agreements?.[0]?.agreementId, objCapPackages
//           );

//         } else {
//           setAlertMessage('Packages are not available in agreement.Please try again once...!');
//           setAlertMessageStatus(true);
//           setLoading(false);
//           return;
//         }
//         // console.log(objAgreementPackages?.data?.agreementPackages, "objAgreementPackages?.agreement")
//         if (objAgreementPackages?.data?.agreementPackages?.length) {
//           let caplineItems: any = [];
//           // console.log(`appointmentPackages`, objAgreementPackages?.data?.agreementPackages);
//           let targetFacilityInfo = {
//             facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//             facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
//           };
//           let totalAmount = 0;
//           let customerToPay = 0;
//           let agreementInfo = {
//             aggrementId: OrderSchema?.agreementInfo?.agreementId,
//             aggrementName: OrderSchema?.agreementInfo?.agreementName,
//           };

//           let inclusions: any = [];
//           const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
//           let localSponshipAmount = 0;

//           objAgreementPackages?.data?.agreementPackages?.forEach((skuInclusion: any) => {
//             inclusions = [];
//             for (let j = 0; j < skuInclusion?.package?.inclusions?.length; j++) {
//               let objInclusionsSchema: any = {};
//               objInclusionsSchema.itemId =
//                 skuInclusion?.package?.inclusions?.[j]?.skuId;
//               objInclusionsSchema.itemName =
//                 skuInclusion?.package?.inclusions?.[j]?.skuName;
//               objInclusionsSchema.itemCode =
//                 skuInclusion?.package?.inclusions?.[j]?.skuCode;
//               (objInclusionsSchema.departmentInfo =
//                 skuInclusion?.package?.inclusions?.[j]?.departmentInfo),
//                 (objInclusionsSchema.sampleTypeInfo =
//                   skuInclusion?.package?.inclusions?.[j]?.sampleTypeInfo);
//               objInclusionsSchema.itemDescription =
//                 skuInclusion?.package?.inclusions?.[j]?.skuDescription;
//               objInclusionsSchema.itemType =
//                 skuInclusion?.package?.inclusions?.[j]?.skuType;
//               objInclusionsSchema.isCombinedTest =
//                 skuInclusion?.package?.inclusions?.[j]?.isCombinedTest;
//               objInclusionsSchema.isConsentRequired =
//                 skuInclusion?.package?.inclusions?.[j]?.isConsentRequired;
//               objInclusionsSchema.serviceType =
//                 skuInclusion?.package?.inclusions?.[j]?.serviceType;
//               objInclusionsSchema.status = LineItemStatus.CREATED;
//               (objInclusionsSchema.cancelRequestRaised = false),
//                 (objInclusionsSchema.statusLog = []);
//               objInclusionsSchema.unitPrice = Number(
//                 skuInclusion?.package?.inclusions?.[j]?.skuPrice
//               );
//               objInclusionsSchema.quantity = skuInclusion?.package?.inclusions?.[
//                 j
//               ]?.quantity
//                 ? skuInclusion?.package?.inclusions?.[j]?.quantity
//                 : 1;
//               objInclusionsSchema.price =
//                 skuInclusion?.package?.inclusions?.[j]?.skuPrice * 1;
//               objInclusionsSchema.group = {
//                 groupId:
//                   skuInclusion?.package?.inclusions?.[j]?.skuGroup?.skuGroupId,
//                 groupName:
//                   skuInclusion?.package?.inclusions?.[j]?.skuGroup?.skuGroupName,
//               };
//               objInclusionsSchema.subGroup = {
//                 subGroupId:
//                   skuInclusion?.package?.inclusions?.[j]?.skuSubGroup
//                     ?.skuSubGroupId,
//                 subGroupName:
//                   skuInclusion?.package?.inclusions?.[j]?.skuSubGroup
//                     ?.skuSubGroupName,
//               };

//               (objInclusionsSchema.contrast =
//                 skuInclusion?.package?.inclusions?.[j]?.contrast),
//                 (objInclusionsSchema.filmsRequired =
//                   skuInclusion?.package?.inclusions?.[j]?.filmsRequired),
//                 (objInclusionsSchema.filmsUsed =
//                   skuInclusion?.package?.inclusions?.[j]?.filmsUsed),
//                 (objInclusionsSchema.taxGroupInfo = skuInclusion?.package
//                   ?.inclusions?.[j].taxGroup
//                   ? skuInclusion?.package?.inclusions?.[j].taxGroup
//                   : "");
//               inclusions.push({ ...objInclusionsSchema });
//             }
//             totalAmount = Number(totalAmount) + Number(skuInclusion?.package?.skuPrice);
//             // console.log(skuInclusion, "agreementData-123456")
//             let lineItemsSchema = {
//               agreementInfo: agreementInfo,
//               itemId: skuInclusion?.package?.skuId,
//               itemName: skuInclusion?.package?.skuName,
//               itemCode: skuInclusion?.package?.skuCode,
//               itemDescription: skuInclusion?.package?.skuDescription,
//               itemType: skuInclusion?.package?.skuType,
//               serviceType: skuInclusion?.package?.serviceType,
//               sponsorshipInfo: {
//                 sponsorship: OrderSchema?.agreementInfo?.sponsorshipPercent,
//               },
//               chargeHeadInfo: {
//                 chargeHeadId: skuInclusion?.package?.chargeHeadInfo?.chargeHeadId,
//                 chargeHeadName:
//                   skuInclusion?.package?.chargeHeadInfo?.chargeHeadName,
//               },
//               departmentInfo: skuInclusion?.package?.departmentInfo,
//               inclusions: inclusions,
//               status: LineItemStatus.CREATED,
//               cancelRequestRaised: false,
//               statusLog: [],
//               unitPrice: Number(skuInclusion?.package?.skuPrice),
//               quantity: skuInclusion?.package?.quantity
//                 ? skuInclusion?.package?.quantity
//                 : 1,
//               price: skuInclusion?.package?.skuPrice * 1,
//               group: {
//                 groupId: skuInclusion?.package?.skuGroup?.skuGroupId,
//                 groupName: skuInclusion?.package?.skuGroup?.skuGroupName,
//                 sacNumber: skuInclusion?.package?.skuGroup?.sacNumber,
//               },
//               subGroup: {
//                 subGroupId: skuInclusion?.package?.skuSubGroup?.skuSubGroupId,
//                 subGroupName: skuInclusion?.package?.skuSubGroup?.skuSubGroupName,
//               },
//               netValue:
//                 skuInclusion?.package?.skuPrice *
//                 (skuInclusion?.package?.quantity
//                   ? skuInclusion?.package?.quantity
//                   : 1),
//               targetFacilityInfo: targetFacilityInfo,
//               taxGroupInfo: skuInclusion?.package?.taxGroup,
//               totalAfterDiscount: (Number(100 - OrderSchema?.agreementInfo?.sponsorshipPercent) / 100) * (skuInclusion?.package?.skuPrice *
//                 (skuInclusion?.package?.quantity
//                   ? skuInclusion?.package?.quantity
//                   : 1)),
//               taxAmounts: [],
//               taxGroup: taxGroups,
//               taxAfterDiscount: 0,
//               taxAmount: 0,
//               sponsorshipAmount: 0,
//             };
//             customerToPay = Number(customerToPay) + Number(lineItemsSchema?.totalAfterDiscount);
//             caplineItems.push({ ...lineItemsSchema });
//           });
//           OrderSchema.lineItems = caplineItems;
//           OrderSchema.orderType = MedexOrderType.CORPORATE_AGREEMENT;
//           OrderSchema.employerToPay = Number(totalAmount) - Number(customerToPay);
//           OrderSchema.customerToPay = customerToPay;
//           OrderSchema.totalAmount = OrderSchema.totalAfterDiscount = Number(OrderSchema.employerToPay) + Number(OrderSchema.customerToPay);
//           OrderSchema.taxAfterDiscount = 0;
//           OrderSchema.dueAmount = customerToPay;
//           // console.log(`appointmentPackagesOrderSchema`, caplineItems, OrderSchema);
//           OrderSchema.status = MedexOrderStatus.OPEN;

//           try {
//             if (caplineItems?.some((objitems: any) => (objitems?.group?.groupId === null || objitems?.group?.groupId === undefined || objitems?.group?.groupId === "" || objitems?.subGroup?.subGroupId === "" || objitems?.subGroup?.subGroupId === null || objitems?.subGroup?.subGroupId === undefined || objitems?.chargeHeadInfo?.chargeHeadId === "" || objitems?.chargeHeadInfo?.chargeHeadId === null || objitems?.chargeHeadInfo?.chargeHeadId === undefined) || (objitems?.itemType === Sku_Type?.PACKAGE && objitems?.inclusions?.length === 0))) {
//               setAlertMessage('Please update mandatory fields in sku and try again...!');
//               setAlertMessageStatus(() => true);
//               setLoading(false);
//               return;
//             }
//             const visitdetails = await ordersService.PatientNewVisit(billingObject);
//             OrderSchema.visitId = visitdetails.data.ahllVisitId
//             await ordersService
//               .createOrdersData({ ...OrderSchema })
//               .then((res: any) => {
//                 // console.log(res?.data, "cap Appointment conversion");
//                 if (res?.data?.orderId) {
//                   // console.log(`capordersService`, res);
//                   router.push(
//                     `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/corporatebill?orderId=${res?.data?.orderId}`
//                   );
//                 } else {
//                   setAlertMessage(res?.data?.result);
//                   setAlertMessageStatus(true);
//                   setLoading(false);
//                   return;
//                 }
//               });
//           } catch (e: any) {
//             setAlertMessage(`something went wrong-${e?.message}`);
//             setAlertMessageStatus(true);
//             setLoading(false);
//             return;
//           }
//         }
//         else {
//           setAlertMessage('Agreement and Package details are not matched.Please try again once...!');
//           setAlertMessageStatus(true);
//           setLoading(false);
//           return;
//         }
//         // console.log(`appointmentPackagesa`, objAgreementPackages?.data?.agreement);

//       } else {
//         setAlertMessage('Agreement is not available.Please try again once...!');
//         setAlertMessageStatus(true);
//         setLoading(false);
//         return;
//       }


//       // let appointmentPackages: any = [];
//       // listPackages?.data?.agreement?.map((res: any) => {

//       //   capAppointment?.packages?.map((e: any) => {
//       //     if (e?.packageId === res?.package?.skuId) {
//       //       appointmentPackages.push(res);
//       //     }
//       //   });
//       // });


//     } catch (e: any) {
//       setAlertMessage(`something went wrong-${e?.message}`);
//       setAlertMessageStatus(true);
//       setLoading(false);
//       return;

//     }
//     setLoading(false);

//   };

//   // console.log(capID, "thisCapId")

//   const openViewPopup = (res: any) => {
//     setViewPopupState(true);
//     setCapAppointmentData(() => res)
//   };


//   return (
//     <>
//       <AlertMesseages
//         open={alertMessageStatus}
//         setOpen={setAlertMessageStatus}
//         message={alertMessage}
//       />
//       <div className="flex flex-col h-screen pb-16">
//         <div className="p-2 bg-surface">
//           <div className="flex ml-2 mb-2">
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
//                 onChange={(e: any) => UpdateDataFromStatus(e)}
//                 value={statusFilter}
//                 className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//               >
//                 {" "}
//                 <option value={CapStatus.DEFAULT}>default</option>
//                 <option value={CapStatus.CREATED}>CREATED</option>
//                 <option value={CapStatus.CONVERTED}>CONVERTED</option>
//               </select>
//             </div>

//             <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
//               <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
//                 Filter By Customer
//               </label>
//               <input
//                 placeholder="Appointment Id, Name, UHID, Phone No."
//                 value={patientName}
//                 className="max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                 onChange={(e) => FilterOrderByCustomer(e)}
//                 type="text"
//               />
//             </div>

//             <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
//               <button
//                 onClick={clearFilter}
//                 className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
//               >
//                 Reset Filters
//               </button>
//             </div>
//           </div>
//         </div>
//         <div className="flex justify-between mt-1 mb-1">
//           <p className="text-md text-gray-700 lg:ml-4 mr-3 pt-2 pl-2">
//             Showing{" "}
//             <span className="font-medium">
//               {totalAppointmentCount == 0
//                 ? 0
//                 : (count.current - 1) * Constants.ITEMS_PER_PAGE + 1}
//             </span>{" "}
//             to{" "}
//             <span className="font-medium">{totalAppointmentCount?.length}</span>{" "}
//             of{" "}
//             <span className="font-medium">{totalAppointmentCount?.length}</span>{" "}
//             results
//           </p>
//           <div className="flex items-center" aria-label="Pagination">
//             <div className="flex-1 flex justify-between sm:justify-end lg:mr-2">
//               <div className="p-4 mt-89 pb-4">
//                 {capAppointmentList?.length > postPerPage ? (
//                   <div className="items-end">
//                     <Pagination
//                       postPerPage={postPerPage}
//                       totalPosts={capAppointmentList?.length}
//                       paginate={paginate}
//                       currentPage={currentPage}
//                       setCurrentPage={setCurrentPage}
//                       disablePrevious={disablePrevious}
//                       setDisablePrevious={setDisablePrevious}
//                       disableNext={disableNext}
//                       setDisableNext={setDisableNext}
//                     />
//                   </div>
//                 ) : null}
//               </div>
//             </div>
//           </div>
//         </div>
//         <div className="px-2 py-5 sm:px-3 -mt-4">
//           <div
//             className="-my-2 -mx-3"
//             style={{ maxHeight: "800px" }}
//           >
//             <div className="inline-block min-w-full py-2 align-middle md:px-1">
//               <div className="overflow-x-auto h-[42rem] mb-10 border-b border-gray-200 sm:rounded-lg shadow-lg">
//                 <table className="min-w-full divide-y divide-gray-200">
//                   <thead className="bg-background">
//                     <tr>
//                       <th
//                         scope="col"
//                         className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Sno
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                       >
//                         Appointment Id
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                       >
//                         Customer Name
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                       >
//                         Patient UHID
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                       >
//                         Bill No
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                       >
//                         Visit Id
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
//                       >
//                         H.B Order Id
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Mobile Number
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Sponsor
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Agreement Name
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Status
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Actions
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-gray-200 bg-white">
//                     {loading ? (
//                       <Loader />
//                     ) : (
//                       currentPostInPage?.map((res: any, index: number) => (
//                         <tr key={index}>
//                           {/* {console.log(res, "capResponse")} */}
//                           <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
//                             {(currentPage - 1) * postPerPage + (index + 1)}
//                           </td>
//                           <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                           <div>
//                               <div
//                                 className="relative before:z-10 before:absolute before:left-1 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                                 data-tip="Bill Details"
//                               >
//                                 <button
//                                   onClick={() => openViewPopup(res)}
//                                   className="cursor:alias bg-transparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-400 rounded w-full"
//                                 >
//                                    {res?.capAppointmentDisplayId}
//                                 </button>
//                               </div>
//                             </div>

//                           </td>
//                           <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                             {res?.customerInfo?.fullName}
//                           </td>
//                           <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                             {res?.billedInfo?.customerInfo?.appUserDisplayId ? res?.billedInfo?.customerInfo?.appUserDisplayId : '--'}
//                           </td>
//                           <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                             {res?.billedInfo?.orderBillId || '--'}
//                           </td>
//                           <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                             {res?.billedInfo?.visitDisplayId || '--'}
//                           </td>
//                           <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                             {res?.hbOrderId || '--'}
//                           </td>
//                           <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
//                             {res?.customerInfo?.phone}
//                           </td>
//                           <td className="text-left px-3 py-4 text-sm text-gray-500">
//                             {res?.employerInfo?.employerName}
//                           </td>
//                           <td className="text-left px-3 py-4 text-sm text-gray-500">
//                             {res?.agreementInfo?.agreementName}
//                           </td>
//                           <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500 items-center">
//                             <span
//                               className={
//                                 res?.status === CapStatus.CREATED
//                                   ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
//                                   : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
//                               }
//                             >
//                               {res?.status}
//                             </span>
//                           </td>
//                           <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
//                             <div className="flex">
//                               <div
//                                 className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                                 data-tip="Bill Details"
//                               >
//                                 <button
//                                   onClick={() => openViewPopup(res)}
//                                   className="cursor:alias bg-transparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-400 rounded w-12"
//                                 >
//                                   View
//                                 </button>
//                               </div>
//                             </div>
//                           </td>
//                         </tr>
//                       ))
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </div>

//           </div>
//         </div>
//       </div>
//       <div>
//         <CapViewPopup
//           open={viewPopupState}
//           setOpen={setViewPopupState}
//           capAppointmentData={capAppointmentData}
//         // setCapAppointmentData={setCapAppointmentData}
//         // convertToOrder={convertToOrder}
//         />
//       </div>
//       {/* {phoneNumber || userUhid ? (
//         <div>
//           <SearchCommandPalette
//             show={show}
//             setShow={setShow}
//             capPhoneNumber={phoneNumber}
//             userUhid={userUhid}
//             registrationType={registrationType}
//             capAppointmentData={capAppointmentData}
//             // convertToOrder={convertToOrder}
//             noUserFound={noUserFound}
//             setNoUserFound={setNoUserFound}
//             capID={capID}
//           />

//         </div>
//       ) : null} */}
//     </>
//   );
// };

// export default CapDashboard;

import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Button,
  DatePicker,
  Input,
  Pagination,
  PaginationProps,
  Select,
  TableColumnsType,
  Tooltip,
} from "antd";
import moment from "moment";
import { ArrowCircleRightIcon, SearchIcon, XIcon } from "@heroicons/react/outline";

import {
  disableFutureDates,
  formatUnixToDDMMYYYY,
  getDirtyValues,
} from "../../utilities/commons";
import DataTable from "../../common/DataTable/DataTableComponent";
import NotAuthorized from "../NotAuthorized/notAuthorized";
import iamService from "../../services/iam.service";
import usersService from "../../services/users.service";
import sponsorsService from "../../services/sponsors.service";
import CapViewPopup from "./CapViewPopup";
import { SearchCommandPalette } from "../Home/SearchCommandPalette";
import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import useDebounce from "../../hooks/useDebounce";
import { RootState } from "../../redux/store";
import ordersService from "../../services/orders.service";

import "antd/dist/antd.css";
import StatusBadge from "../../common/Status/StatusBadge";



const filters: any = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  inputSearch: "",
  status: null,
  skip: 0,
  limit: 10
};

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "inputSearch":
      return { ...state, inputSearch: action.value };
    case "dateRange":
      return { ...state, dateRange: action.value };
    case "status":
      return { ...state, status: action.value };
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
const filterStatus = [{
  key: "key",
  Id: "default",
  value: "DEFAULT",
},
{
  key: "key",
  Id: "CREATED",
  value: "CREATED",
},
{
  key: "key",
  Id: "CONVERTED",
  value: "CONVERTED",
}]

const { RangePicker } = DatePicker;
const CapDashboard = () => {
  const router: NextRouter = useRouter();
  const columns: TableColumnsType<any> = [
    {
      key: "key",
      title: "S.No",
      dataIndex: "key",
      fixed: "left",
      render(value: any, record: any, index: number) {
        return <div className="w-8">{((paginationState.currentPage - 1) * paginationState.pageSize) + (index + 1)}</div>;
      },
    },
    {
      key: "capAppointmentDisplayId",
      title: "Appointment Id",
      dataIndex: "capAppointmentDisplayId",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-28">{value}</div>;
      },
    },
    {
      key: "customerInfo",
      title: "Customer Name",
      dataIndex: "customerInfo",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-40">{value?.fullName}</div>;
      },
    },
    {
      key: "customerInfo",
      title: "Patient UHID",
      dataIndex: "customerInfo",
      render(value, record, index) {
        return <div className="w-36">{value?.appUserDisplayId || '--'}</div>;
      },
    },
    {
      key: "billedInfo",
      title: "Bill No",
      dataIndex: "billedInfo",
      render(value, record, index) {
        return <div className="w-40">{value?.orderBillId || '--'}</div>;
      },
    },
    {
      key: "billedInfo",
      title: "Visit Id",
      dataIndex: "billedInfo",
      render(value, record, index) {
        return <div className="w-32">{value?.visitDisplayId || '--'}</div>;
      },
    },
    {
      key: "hbOrderId",
      title: "H.B Order Id",
      dataIndex: "hbOrderId",
      render(value, record, index) {
        return <div className="w-24">{value}</div>;
      },
    },
    {
      key: "customerInfo",
      title: "MobileNumber",
      dataIndex: "customerInfo",
      render(value, record, index) {
        return <div className="w-28">{value?.phone}</div>;
      },
    },
    {
      key: "employerInfo",
      title: "Sponsor",
      dataIndex: "employerInfo",
      render(value, record, index) {
        return <div className="w-36">{value?.employerName}</div>;
      },
    },
    {
      key: "agreementInfo",
      title: "Agreement Name",
      dataIndex: "agreementInfo",
      render(value, record, index) {
        return <div className="w-48">{value?.agreementName}</div>;
      },
    },
    {
      key: "status",
      title: "Status",
      dataIndex: "status",
      render(value, record, index) {
        return <div className="w-32"><StatusBadge status={value} /></div>;
      },
    },
    {
      key: "actions",
      title: "Actions",
      dataIndex: "actions",
      fixed: "right",
      render(value, record, index) {
        return <div className="w-16"><Tooltip placement="right" title="View Lead Info"><Button onClick={() => openViewPopup(record)} className="w-max" type="text" icon={<ArrowCircleRightIcon width={24} height={24} />}></Button></Tooltip></div>;
      },
    },
  ];
  // state variables
  const userPreferences = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [tableData, setTableData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);
  const [filterState, filterDispatch] = useReducer(FilterModeForDataReducer, filters);
  const [paginationState, paginationDispatch] = useReducer(paginationReducerFn, paginationData);

  // side-effects
  useEffect(() => {
    (async () => {
      setLoading(true);
      debouncedFetchProducts({ dates: filters.dateRange, status: null, skip: filters?.skip, limit: filters?.limit, inputSearch: filters?.inputSearch });
    })();

    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  async function getAhllAppScopes() {
    if (userPreferences?.length > 0) {
      const preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS);
      setOneHubUserPreferences(preferneces);
    }
  }
  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);
  async function fetchProducts(payload: any): Promise<void> {
    // const result: any = await phleboservice.labSampleCollectionwithTestsAndDepts(payload);
    const result: any = await ordersService.appointmentsList(payload);
    // debugger;
    paginationDispatch({ type: "totalItems", value: result?.count || 0 });
    setLoading(false);
    if (result?.capOrders?.length) {
      setTableData([...result?.capOrders]);
    } else {
      setTableData(() => []);
    }
  }
  const showTotal: PaginationProps["showTotal"] = (total: number) => `Total ${total} items`;
  function handleChange(page: any, pageSize: any): any {
    const { dateRange, inputSearch, status } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page - 1,
        dates: dateRange,
        search: inputSearch,
        status: status
      };
    } else {
      payload = { dates: filters.dateRange, status: status, skip: page - 1, limit: pageSize };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  }

  function searchFilter(): void {
    const { dateRange, inputSearch, department, status } = filterState;
    let payload: any = {};
    // debugger;
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
        dates: dateRange,
        search: inputSearch,
        department: department,
        status: status,
      };
    } else {
      payload = {
        status: status,
        dates: filters.dateRange,
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
  }

  function clearFilters(): void {
    filterDispatch({});
    paginationDispatch({});
    setLoading(true);
    debouncedFetchProducts({ dates: filters.dateRange, status: null });
  }
  // const disableFutureDates = (current: any) => {
  //   // Disable dates greater than today
  //   return current && current > moment().endOf("day");
  // };

  function headerComponent() {
    return (
      <div className="flex md:flex-row sm:flex-col gap-2 bg-[#B8CFB5] flex-col md:justify-between md:items-center w-full">
        <div
          id="billingHeader"
          className="flex md:flex-row sm:flex-col flex-col items-center gap-2"
        >
          <div className="flex flex-col gap-1">
            <label
              htmlFor="rangePicker"
              className="text-xs text-semibold text-gray-900"
            >
              Filter by Date
            </label>
            <RangePicker
              id="rangePicker"
              className="rounded-md hover:border-green-200 w-60"
              // disabledDate={disableFutureDates}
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
            <label
              htmlFor="department"
              className="text-xs text-semibold text-gray-900"
            >
              Filter by Status
            </label>
            <Select
              id="status"
              size="middle"
              value={filterState.status}
              allowClear
              popupClassName="overflow-x-auto"
              placeholder="Select Status"
              onChange={(e: any) =>
                filterDispatch({
                  type: "status",
                  value: e === undefined ? null : e,
                })
              }
              options={filterStatus}
              onSelect={(e) => filterDispatch({ type: "status", value: e })}
              style={{ width: "180px" }}
              className="rounded-md shadow-sm text-sm hover:border-green-200"
            ></Select>
          </div>
          <div className="flex flex-col gap-1">
            <label
              id="searchInput"
              className="text-xs text-semibold text-gray-900"
            >
              Search by App.Id, Visit Id, Bill Id, Customer Name, Mobile
            </label>
            <Input
              placeholder="Search by Order Visit Id, Bill Id, Customer Name, Mobile"
              value={filterState.inputSearch}
              id="searchInput"
              className="lg:w-80 rounded-md h-8 mb-0 border-gray-200"
              onChange={(e) => {
                filterDispatch({ type: "inputSearch", value: e.target.value });
                if (e.target.value === "") {
                  setTimeout(() => searchFilter(), 500);
                }
              }}
              onPressEnter={() => searchFilter()}
              style={{ marginBottom: 16 }}
            />
          </div>
          <Tooltip title="Search" placement="bottom">
            <Button
              onClick={() => searchFilter()}
              className="flex justify-center items-center rounded-md mt-4"
              icon={<SearchIcon width={20} height={20} />}
            ></Button>
          </Tooltip>
          {getDirtyValues(filters, filterState) && (
            <Button
              onClick={() => clearFilters()}
              className="flex justify-center items-center rounded-md mt-4"
              icon={<XIcon width={20} height={20} />}
            ></Button>
          )}
        </div>
      </div>
    );
  }

  function footer() {
    return (
      <div className="bg-[#B8CFB5] p-2">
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
  const [viewPopupState, setViewPopupState] = useState(false);
  const [capAppointmentData, setCapAppointmentData] = useState("");
  const openViewPopup = (res: any) => {
    setViewPopupState(true);
    setCapAppointmentData(() => res)
  };


  return <>
    <div className="h-max p-1">
      {
        <DataTable
          columns={columns}
          id="billingTable"
          dataSource={tableData}
          title={headerComponent}
          footer={footer}
          loading={loading}
          rowKey={"orderDisplayId"}
          scrollY={window.innerHeight - 300}
          styles={{ height: "calc(100vh - 106px)" }}
          emptyText="No Records Found."
        />
      }
    </div>
    <div>
      {
        viewPopupState === true ?
          <CapViewPopup
            open={viewPopupState}
            setOpen={setViewPopupState}
            capAppointmentData={capAppointmentData}
          // setCapAppointmentData={setCapAppointmentData}
          // convertToOrder={convertToOrder}
          /> : null
      }
    </div>
  </>
}
export default CapDashboard;
