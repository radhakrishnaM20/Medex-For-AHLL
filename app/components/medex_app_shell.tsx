// /* eslint-disable react/no-unknown-property */
// //@ts-nocheck
// import { Fragment, useEffect, useState } from "react";
// import { CheckCircleIcon, OfficeBuildingIcon } from "@heroicons/react/outline";
// import PharmacyIcon from "../public/images/pharmacy.svg";
// import ProcedureIcon from "../public/icons/contract-svgrepo-com.svg";
// import packageInfo from "../package.json"
// import {
//   Dialog,
//   Disclosure,
//   Menu,
//   Popover,
//   Transition,
// } from "@headlessui/react";
// import {
//   HomeIcon,
//   MenuAlt1Icon,
//   ViewListIcon,
//   ShoppingBagIcon,
//   XIcon,
//   MenuIcon,
//   BellIcon,
//   ScaleIcon,
//   CreditCardIcon,
//   UserGroupIcon,
//   DocumentReportIcon,
//   CogIcon,
//   CubeIcon,
//   QuestionMarkCircleIcon,
//   ShoppingCartIcon,
//   AcademicCapIcon,
//   BadgeCheckIcon,
//   ReceiptRefundIcon,
//   ExclamationCircleIcon,
//   CalendarIcon,
//   CashIcon,
//   ShieldCheckIcon,
//   PlusIcon,
//   ClipboardListIcon,DocumentDuplicateIcon
// } from "@heroicons/react/outline";
// import { SearchIcon, SelectorIcon } from "@heroicons/react/solid";
// import { useRouter } from "next/router";
// import Image from "next/image";
// import Link from "next/link";
// import { useAuth0 } from "@auth0/auth0-react";
// import { useAppSelector } from "../redux/hooks";
// import withAuthHoc from "./hoc/authHoc";
// import { toast } from "react-toastify";
// import NProgress from "nprogress";
// import jwt_decode from "jwt-decode";
// import { SearchCommandPalette } from "./Home/SearchCommandPalette";
// import leadsService from "../services/lead.service";
// import moment from "moment";
// import 'moment-timezone';

// import {
//   CollectionOutline,
//   Exclamation,
//   ExclamationOutline,
// } from "heroicons-react";
// import config from "../config";
// import iamService from "../services/iam.service";
// import { PREFERENCE_TYPES } from "../constants";
// import {
//   NovuProvider,
//   PopoverNotificationCenter,
//   NotificationBell,
//   IMessage,
// } from "@novu/notification-center";
// import NotAuthorized from "./NotAuthorized/notAuthorized";
// import ordersService from "../services/orders.service";
// import AlertMesseages from "./Billing/AlertMesseages";
// import emrService from "../services/emr.service";

// const user = {
//   name: "Chelsea Hagon",
//   email: "chelsea.hagon@example.com",
//   imageUrl:
//     "https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
// };

// const userNavigation = [
//   { name: "Your Profile", href: "/resource/profile" },
//   { name: "Settings", href: "/resource/settings" },
// ];

// const navigation = [
//   { name: "Home", href: "/home", icon: HomeIcon, current: true, value: "home" },
//   {
//     name: "Admin",
//     href: config.getIamUrl(),
//     icon: AcademicCapIcon,
//     current: false,
//     value: "adminDashboard",
//   },
//   {
//     name: "Billing",
//     href: "/billing/openBill",
//     icon: ShoppingCartIcon,
//     current: false,
//     value: "billing",
//   },
//   {
//     name: "Fulfillment",
//     href: "/fulfillments/dashboard",
//     icon: CashIcon,
//     current: false,
//     value: "fullfillment",
//   },
//   {
//     name: "Pharmacy",
//     href: "/pharmacy",
//     icon: PharmacyIcon,
//     current: false,
//     value: "pharmacy"
//   },
//   {
//     name: "Emr Studio",
//     href: config.getEmrStudioUrl(),
//     icon: CalendarIcon,
//     current: false,
//     value: "emr",
//   },
//   {
//     name: "Emr Strapi",
//     href: config.getEmrStrapiUrl(),
//     icon: CalendarIcon,
//     current: false,
//     value: "emrStrapi",
//   },
//   {
//     name: "Scm",
//     href: config.getScmUrl(),
//     icon: ReceiptRefundIcon,
//     current: false,
//     value: "scmDashBoard",
//   },

//   {
//     name: "Approval Desk For User",
//     href: "/cancellation/cancellationDashboard",
//     icon: ExclamationCircleIcon,
//     current: false,
//     value: "approvals",
//   },

//   {
//     name: "Approval Desk For All",
//     href: "/commanApprovalDashboard/commanApproval",
//     icon: ExclamationCircleIcon,
//     current: false,
//     value: "approvals",
//   },
//   {
//     name: "Patient Reports",
//     href: "/patientReports/reportsDashboard",
//     icon: ClipboardListIcon,
//     current: false,
//     value: "reportsDashboard"
//   },

//   {
//     name: "Discount Plans",
//     href: "/discountPlan/getAllDiscountPlans",
//     icon: CollectionOutline,
//     current: false,
//     value: "discount_plans",
//   },

//   {
//     name: "Orders Charts",
//     href: "/billing/OrdersStatusPage",
//     icon: ReceiptRefundIcon,
//     current: false,
//     value: "ordersChart",
//   },
//   {
//     name: "Regenerate Invoice Dashboard",
//     href: "/regenerateBill/regenerateBill",
//     icon: DocumentReportIcon,
//     current: false,
//     value: "regenerateInvoice",
//   },
//   {
//     name: "Order Cancel days",
//     href: "/regenerateBill/updateCancelDay",
//     icon: DocumentReportIcon,
//     current: false,
//     value: "updateCancelDays",
//   },
//   {
//     name: "Regenerate Report(s) Dashboard",
//     href: "/patientReports/signOffReports",
//     icon: DocumentDuplicateIcon,
//     current: false,
//     value: "regenerateReports",
//   },

//   {
//     name: "Leads",
//     href: "/leads/dashboard",
//     icon: UserGroupIcon,
//     current: false,
//     value: "leads",
//   },

//   {
//     name: "Phlebo",
//     href: "/phlebo/phleboDashboard",
//     icon: ReceiptRefundIcon,
//     current: false,
//     value: "phlebo",
//   },
//   {
//     name: "Sample Transfer",
//     href: "/phlebo/sampleTransfer",
//     icon: ShoppingCartIcon,
//     current: false,
//     value: "phlebo",
//   },
//   {
//     name: "Radiology Dashboard",
//     href: "/Radiology/radiologyDashboard",
//     icon: ReceiptRefundIcon,
//     current: false,
//     value: "radiologyDashBoard",
//   },
//   {
//     name: "Quick Enquiry",
//     href: "/enquiry/quickEnquiry",
//     icon: ShoppingCartIcon,
//     current: false,
//     value: "quickEnquiry",
//   },
//   {
//     name: "Cardiology Dashboard",
//     href: "/cardiology/cardiologyDashboard",
//     icon: ReceiptRefundIcon,
//     current: false,
//     value: "cardiologyDashBoard",
//   },
//   {
//     name: "Procedure Dashboard",
//     href: "/procedure/dashboard",
//     icon: ProcedureIcon,
//     current: false,
//     value: "procedureDashBoard",
//   },
//   {
//     name: "Sub Group Configration",
//     href: "/sku/skuSubgroup",
//     icon: ReceiptRefundIcon,
//     current: false,
//     value: "skuGroupConfig",
//   },
//   {
//     name: "Reports Dashboard",
//     href: "/reportDashboard/reportDashboard",
//     icon: DocumentReportIcon,
//     current: false,
//     value: "reportsDashboard",
//   },
//   {
//     name: "MIS Reports",
//     href: "/reports/reportsExample",
//     icon: DocumentReportIcon,
//     current: false,
//     value: "misDashboard",
//   },

//   {
//     name: "Refund Dashboard",
//     href: "/refundDashboard/refundDashboard",
//     icon: ReceiptRefundIcon,
//     current: false,
//     value: "refundDashBoard",
//   },
//   {
//     name: "Deposits",
//     href: "/Deposits/depositDashboard",
//     icon: CollectionOutline,
//     current: false,
//     value: "deposits",
//   },
//   {
//     name: "Templates Dashboard",
//     href: "/specialityTemplates/templatesDashboard",
//     icon: ClipboardListIcon,
//     current: false,
//     value: "templates",
//   },
//   {
//     name: "Scm Dashboard",
//     href: "/scm/scmDashboard",
//     icon: CubeIcon,
//     current: false,
//     value: "scmTemplate",
//   },

//   {
//     name: "RateCard Approval",
//     href: "/rateCardApprovalDashBoard/approvalDashboard",
//     icon: CollectionOutline,
//     current: false,
//     value: "ratecard_approvals",
//   },
//   {
//     icon: ReceiptRefundIcon,
//     name: "Invoice DashBoard",
//     href: "/invoiceDashBoard/invoiceDashBoard",
//     iconForeground: "text-purple-700",
//     iconcolor: "bg-purple-50",
//     value: "invoiceDashboard",
//   },
//   {
//     icon: ReceiptRefundIcon,
//     name: "Credit Note DashBoard",
//     href: "/creditNoteDashBoard/creditNoteDashBoard",
//     iconForeground: "text-purple-700",
//     iconcolor: "bg-purple-50",
//     value: "creditNoteDashBoard",
//   },
//   {
//     name: "Temporal",
//     href: config.getTemporalInfo(),
//     icon: DocumentReportIcon,
//     current: false,
//     value: "temporal",
//   }

// ];

// const secondaryNavigation = [
//   { name: "Settings", href: "/resource/profile", icon: CogIcon },
//   // please donot remove the below lines of code as they might be required later.
//   // { name: "Help", href: "/resource/help", icon: QuestionMarkCircleIcon },
//   // { name: "Privacy", href: "/resource/privacy", icon: ShieldCheckIcon },
// ];

// function classNames(...classes: any) {
//   return classes.filter(Boolean).join(" ");
// }

// function MedeXAppShell({
//   children,
//   localLogin,
//   localLogout,
//   clearLocalStorage,
//   removeAppshellHtml,
// }: any) {
//   const DEFAULT_DATE_RANGE: any = [
//     moment.tz("Asia/Kolkata").startOf('day'),
//     moment.tz("Asia/Kolkata").endOf('day')
//     // moment().startOf("day"),
//     // moment().endOf("day"),
//   ];
//   const router = useRouter();
//   const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const { isAuthenticated, isLoading } = useAuth0();
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
//   const [searchField, setSearchField] = useState(false);
//   const [familyTag, setFamilyTag] = useState(false);
//   const [show, setShow] = useState(false);
//   const [sideNavBarFromScopes, setSideNavBarFromScopes] = useState([]);
//   const exchangeToken = localStorage.getItem("exchangeToken");
//   const [leads, setLeads] = useState(0);
//   const [dateFilters, setDateFilters] = useState<any>({
//     from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
//     to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
//   });
//   // console.log("dateFiltersdateFilters1", dateFilters)

//   const [open, setOpen] = useState(true);
//   const [alertMessageStatus, setAlertMessageStatus] = useState(false);
//   const [alertMessage, setAlertMessage] = useState("");
//   function SearchModalViewHandler() {
//     setSearchField(!searchField);
//     setShow(true);
//     setFamilyTag(true);
//   }
//   let getScopes: any = [];

//   getScopes = useAppSelector(
//     (state: any) => state?.preferences
//   );

//   const getAhllAppScopes = async () => {

//     if (getScopes?.length > 0) {
//       let userPreferences = getScopes?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
//       setOneHubUserPreferences(() => userPreferences)
//       const scopesToDisplay: any = [];
//       const navPreferences = userPreferences && userPreferences?.preferenceInfo ?
//         Object.keys(userPreferences.preferenceInfo).map((key) => ({
//           key: key,
//           value: userPreferences.preferenceInfo[key]
//         })) :
//         [];

//       navigation?.map((allScopes) => {
//         // console.log(allScopes, "allScopes")
//         navPreferences?.map((scopes: any) => {
//           if (scopes?.key === allScopes?.value && scopes?.value?.isEnabled) {
//             if (allScopes?.name === 'Scm') {
//               allScopes.href = allScopes?.href + `?access_token=${localStorage.getItem('auth0AccessToken')}`
//               // console.log(allScopes, loggedInUser, "console.log(allScopes,)")
//             }
//             scopesToDisplay.push(allScopes);
//           }
//         });
//       });
//       setSideNavBarFromScopes([...scopesToDisplay]);
//     }
//   };
//   // console.log(sideNavBarFromScopes, oneHubUserPreferences, "sideNavBarFromScopes");

//   const list = async () => {
//     let filters: any = {};

//     let sourceFacilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
//     filters["leadStatus"] = "CREATED";
//     filters["facilityId"] = sourceFacilityId;
//     filters["limit"] = 5;
//     const statusCountFilters: any = { ...filters };
//     // ["status", "skip", "limit"].forEach(
//     //   (param) => delete statusCountFilters[param]
//     // );
//     Object.assign(filters, dateFilters);
//     Promise.all([await leadsService.leadsList(filters)])
//       .then(([leadsReponse]: any) => {
//         NProgress.done();
//         // setLeadList(leadsReponse?.data?.leads);
//         setLeads(leadsReponse?.data?.leads.count);
//       })
//       .catch((err) => {
//         NProgress.done();
//         const message = `Error Fetching Fulfillmets`;
//         // toast.error(message);
//       });
//     // setLeadList(res?.data?.leads)
//   };

//   useEffect(() => {
//     if ((!isLoading && !isAuthenticated)) {
//       if (!router?.query?.authToken) {
//         return clearLocalStorage();
//       }
//     }
//     // Get exchange token and store user state
//     if (isAuthenticated) {
//       const obj: any = {};
//       if (exchangeToken) {
//         try {
//           const decodedTokenInfo: any = jwt_decode(exchangeToken);
//           obj.facilityId = decodedTokenInfo?.facility?.facilityId;
//           obj.role = decodedTokenInfo?.role;
//         } catch (err: any) {
//           toast.error("Invalid token. Logging out...");
//           return localLogout();
//         }
//       }
//       localLogin(obj).then(() => {
//         getAhllAppScopes();
//         list();

//       }).catch((err: any) => {
//         toast.error("Error getting exchange token");
//         localLogout();
//       });
//     }
//   }, [isAuthenticated, isLoading, getScopes?.length]);

//   const supportHandler = () => {
//     (function (d: any, t: any) {
//       var BASE_URL = "https://support.hng.one";
//       var g = d.createElement(t),
//         s = d.getElementsByTagName(t)[0];

//       g.src = BASE_URL + "/packs/js/sdk.js";
//       g.defer = true;
//       g.async = true;
//       s.parentNode.insertBefore(g, s);
//       g.onload = function () {
//         //@ts-ignore
//         window.chatwootSDK.run({
//           websiteToken: "2Ww88XZJwMm79T99oy2mhyq1",
//           baseUrl: BASE_URL,
//         });
//         //@ts-ignore
//         window.$chatwoot.toggle("open");
//       };
//     })(document, "script");
//   };
//   // alert("hi");
//   // window.addEventListener("chatwoot:ready", supportHandler);

//   const userdetails = {
//     name: `${loggedInUser?.firstName} ${loggedInUser?.lastName}`,
//     // email: 'chelsea.hagon@example.com',
//     role: `#${loggedInUser?.roles?.[0]}`,
//     facilityName: `${loggedInUser?.resourceId}`,
//   };
//   // console.log(loggedInUser, "loggedInUserloggedInUserloggedInUser");

//   const emrStudioHandler = async (href) => {
//     const checkResource = await emrService.getEmrResourceInfo(loggedInUser?.resourceId);
//     // console.log(checkResource?.data?.data, "checkResourcecheckResource");
//     if (checkResource?.data?.data?.some((objUser) => objUser?.attributes?.providerId === loggedInUser?.resourceId)) {
//       window.open(`${href}`);
//     }
//     else {
//       setAlertMessage("This user is not configured at EMR Strapi.Please check it once and try again...!")
//       setAlertMessageStatus(true);
//       // window.open(`${process.env.NEXT_PUBLIC_EMR_APP_URI}`);
//       return;
//     }
//   }
//   return (
//     <>
//       {alertMessageStatus ? (
//         <AlertMesseages
//           open={alertMessageStatus}
//           setOpen={setAlertMessageStatus}
//           message={alertMessage}
//         />
//       ) : null}
//       {
//         !removeAppshellHtml ? (
//           <div className="min-h-full bg-white overflow-hidden">
//             <div className="hidden lg:flex lg:items-center lg:justify-end xl:col-span-4  space-x-6 pt-2 mr-4 -mt-2 -mb-[11px]">
//               {/* {oneHubUserPreferences?.preferenceInfo?.home?.config?.isNotificationsEnable ?
//                 <NovuProvider
//                   subscriberId={loggedInUser?.resourceId}
//                   applicationIdentifier={
//                     process.env.NEXT_PUBLIC_NOVU_APPLICATION_IDENTIFIER || ""
//                   }
//                   backendUrl={process.env.NEXT_PUBLIC_NOVU_API_URI}
//                   socketUrl={process.env.NEXT_PUBLIC_NOVU_SOCKET_URI}
//                 >
//                   <PopoverWrapper />
//                 </NovuProvider> : null} */}

//               {oneHubUserPreferences?.preferenceInfo?.home?.config?.isGetSupportEnable
//                 ? <button
//                   onClick={supportHandler}
//                   className="text-sm font-medium text-gray-900 hover:underline"
//                 >
//                   Get Support
//                 </button> : null}

//               {/* Profile dropdown */}

//               <Menu as="div" className="flex-shrink-0 relative ml-1" style={{ zIndex: 8 }}>
//                 <div>
//                   <Menu.Button className="bg-white rounded-full flex focus:outline-none focus:ring-2 focus:ring-offset-2">
//                     <span className="sr-only">Open user menu</span>

//                     <svg
//                       viewBox="0 0 24 24"
//                       fill="none"
//                       xmlns="http://www.w3.org/2000/svg"
//                       strokeWidth="1.5"
//                       stroke="currentColor"
//                       className="w-9 h-9 text-white "
//                     >
//                       <g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <g id="User / User_Circle"> <path id="Vector" d="M17.2166 19.3323C15.9349 17.9008 14.0727 17 12 17C9.92734 17 8.06492 17.9008 6.7832 19.3323M12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21ZM12 14C10.3431 14 9 12.6569 9 11C9 9.34315 10.3431 8 12 8C13.6569 8 15 9.34315 15 11C15 12.6569 13.6569 14 12 14Z" stroke="#404040" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"></path> </g> </g>
//                     </svg>
//                   </Menu.Button>
//                 </div>
//                 <Transition
//                   as={Fragment}
//                   enter="transition ease-out duration-100"
//                   enterFrom="transform opacity-0 scale-95"
//                   enterTo="transform opacity-100 scale-100"
//                   leave="transition ease-in duration-75"
//                   leaveFrom="transform opacity-100 scale-100"
//                   leaveTo="transform opacity-0 scale-95"
//                 >

//                   <div className=" p-3 flex flex-col origin-top-right absolute z-10 right-0 mt-1 w-96 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 py-1 focus:outline-none">
//                     <div className="flex items-center justify-center mb-3">
//                       <svg
//                         viewBox="0 0 24 24"
//                         fill="none"
//                         xmlns="http://www.w3.org/2000/svg"
//                         strokeWidth="1.5"
//                         stroke="currentColor"
//                         className="w-14 h-14 text-white "
//                       >
//                         <g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <g id="User / User_Circle"> <path id="Vector" d="M17.2166 19.3323C15.9349 17.9008 14.0727 17 12 17C9.92734 17 8.06492 17.9008 6.7832 19.3323M12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21ZM12 14C10.3431 14 9 12.6569 9 11C9 9.34315 10.3431 8 12 8C13.6569 8 15 9.34315 15 11C15 12.6569 13.6569 14 12 14Z" stroke="#404040" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"></path> </g> </g>
//                       </svg>
//                       <div className="flex flex-col items-center justify-center p-2">
//                         <span className="text-sm text-gray-800 mb-2">{loggedInUser?.email}</span>
//                         <span className="text-xs text-gray-500 pr-[225px]">{loggedInUser?.decodedTokenInfo?.facility?.facilityName}</span>
//                       </div>
//                     </div>

//                     <div className="m-2 pb-5">
//                       <button
//                         type="button"
//                         onClick={localLogout}
//                         className="inline-flex w-full items-center gap-x-1.5 rounded-[4px] bg-red-500 px-2.5 text-center justify-center py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-red-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
//                       >
//                         <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" class="w-5 h-5">
//                           <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
//                         </svg>

//                         Logout
//                       </button>
//                     </div>
//                     <div className="border-t-[1.5px] border-gray-400 pt-6 pb-4 flex items-center justify-center text-[12px] text-gray-500">
//                       Version: <span className="text-gray-600 pl-1">{packageInfo?.version}</span>
//                     </div>
//                   </div>
//                 </Transition>
//               </Menu>
//             </div>
//             <SearchCommandPalette
//               show={show}
//               setShow={setShow}
//               setSearchField={setSearchField}
//               setFamilyTag={setFamilyTag}
//             />

//             <div className="min-h-full overflow-hidden">
//               <Transition.Root show={sidebarOpen} as={Fragment}>
//                 <Dialog
//                   as="div"
//                   className="relative z-40 lg:hidden"
//                   onClose={setSidebarOpen}
//                 >
//                   <Transition.Child
//                     as={Fragment}
//                     enter="transition-opacity ease-linear duration-300"
//                     enterFrom="opacity-0"
//                     enterTo="opacity-100"
//                     leave="transition-opacity ease-linear duration-300"
//                     leaveFrom="opacity-100"
//                     leaveTo="opacity-0"
//                   >
//                     <div className="fixed inset-0 bg-gray-600 bg-opacity-75" />
//                   </Transition.Child>

//                   <div className="fixed inset-0 flex z-40">
//                     <Transition.Child
//                       as={Fragment}
//                       enter="transition ease-in-out duration-300 transform"
//                       enterFrom="-translate-x-full"
//                       enterTo="translate-x-0"
//                       leave="transition ease-in-out duration-300 transform"
//                       leaveFrom="translate-x-0"
//                       leaveTo="-translate-x-full"
//                     >
//                       <Dialog.Panel className="relative flex-1 flex flex-col max-w-xs w-full pt-5 pb-4 bg-primary-700">
//                         <Transition.Child
//                           as={Fragment}
//                           enter="ease-in-out duration-300"
//                           enterFrom="opacity-0"
//                           enterTo="opacity-100"
//                           leave="ease-in-out duration-300"
//                           leaveFrom="opacity-100"
//                           leaveTo="opacity-0"
//                         >
//                           <div className="absolute top-0 right-0 -mr-12 pt-2">
//                             <button
//                               type="button"
//                               className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
//                               onClick={() => setSidebarOpen(false)}
//                             >
//                               <span className="sr-only">Close sidebar</span>
//                               <XIcon
//                                 className="h-6 w-6 text-white"
//                                 aria-hidden="true"
//                               />
//                             </button>
//                           </div>
//                         </Transition.Child>
//                         <div className="flex-shrink-0 flex items-center px-4">
//                           <img
//                             className="h-8 w-auto"
//                             src="/ahll_logo.png"
//                             alt="AHLL"
//                           />
//                         </div>
//                         <nav
//                           className="mt-5 flex-shrink-0 h-full divide-y divide-primary-800 overflow-y-auto"
//                           aria-label="Sidebar"
//                         >
//                           <div className="px-2 space-y-1">
//                             {sideNavBarFromScopes?.map((item: any) => (
//                               <Link href={item.href} key={item.name}>
//                                 <a
//                                   key={item.name}
//                                   className={classNames(
//                                     item.current
//                                       ? "bg-primary-600 text-onPrimary"
//                                       : "text-onSecondary hover:text-white hover:bg-primary-600",
//                                     "group flex items-center px-2 py-2 text-base font-medium rounded-md"
//                                   )}
//                                   aria-current={item.current ? "page" : undefined}
//                                 >
//                                   <item.icon
//                                     className="mr-4 flex-shrink-0 h-6 w-6 text-primary-200"
//                                     aria-hidden="true"
//                                   />
//                                   {item.name}{" "}
//                                   {item.name === "Leads"
//                                     ? leads > 0
//                                       ? `(${leads})`
//                                       : null
//                                     : null}
//                                 </a>
//                               </Link>
//                             ))}
//                           </div>
//                           <div className="mt-6 pt-6">
//                             <div className="px-2 space-y-1">

//                             </div>
//                           </div>
//                         </nav>
//                       </Dialog.Panel>
//                     </Transition.Child>
//                     <div className="flex-shrink-0 w-14" aria-hidden="true">
//                       {/* Dummy element to force sidebar to shrink to fit close icon */}
//                     </div>
//                   </div>
//                 </Dialog>
//               </Transition.Root>

//               {/* Static sidebar for desktop */}
//               <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r">
//                 {/* Sidebar component, swap this element with another sidebar if you like */}
//                 <div className="flex flex-col flex-grow bg-white pb-4 overflow-y-hidden divide-y divide-primary-800">
//                   <div className="flex justify-center items-center flex-shrink-0 p-3 bg-primary-600 border-b-white">
//                     <img
//                       onClick={() => (window.location.href = "/")}
//                       className="h-16 w-auto cursor-pointer"
//                       src="/ahll_logo_white.png"
//                       alt="AHLL"
//                     />
//                   </div>
//                   <div className="bg-card m-3  rounded-md border-white border-0 border-none shadow-sm shadow-stone-400">
//                     {/* <Link href="/resource/profile"> */}
//                     <Link href="">
//                       <div className="h-48 lg:h-auto lg:w-48 flex-none bg-cover rounded-t m-2 lg:rounded-t-none lg:rounded-l text-center overflow-hidden">
//                         <h4 className="text-xl font-bold leading-7 text-onSecondary sm:leading-9 sm:truncate">
//                           {loggedInUser?.firstName} {loggedInUser?.lastName}
//                         </h4>
//                         <dl className="mt-6 flex flex-col sm:ml-3 sm:mt-2 sm:flex-row sm:flex-wrap">
//                           <dt className="sr-only">Company</dt>
//                           <dd className="flex items-center text-sm text-onSecondary mb-1 font-light capitalize sm:mr-6">
//                             <OfficeBuildingIcon
//                               className=" mr-1.5 h-5 w-5 text-onSecondary"
//                               aria-hidden="true"
//                             />
//                             {loggedInUser?.decodedTokenInfo?.facility?.facilityName}
//                           </dd>
//                           <dd className="flex items-center text-sm text-onSecondary	font-light capitalize sm:mr-6">
//                             <ShieldCheckIcon
//                               className=" mr-1.5 h-5 w-5 text-onSecondary"
//                               aria-hidden="true"
//                               fill="none"
//                             />
//                             {loggedInUser?.decodedTokenInfo?.role}
//                           </dd>
//                         </dl>
//                       </div>
//                     </Link>
//                   </div>
//                   <nav
//                     className="pt-4 flex-1 flex flex-col divide-y border-0 divide-primary-800 overflow-y-auto"
//                     aria-label="Sidebar"
//                   >
//                     <div className="px-2 space-y-1">
//                       {sideNavBarFromScopes?.map((item: any, idx: any) => (
//                         item?.name === "Emr Studio" ? (
//                           <a key={idx} name={item?.name} target={"_blank"} onClick={() => emrStudioHandler(item?.href)}
//                             className={classNames(
//                               item?.current && router?.asPath == "/"
//                                 ? "bg-primary-600 text-onPrimary shadow"
//                                 : router?.asPath.includes(item?.href)
//                                   ? "bg-primary-600 text-onPrimary shadow"
//                                   : "text-onSecondary hover:text-primary-50 hover:bg-primary-600",
//                               "group cursor-pointer flex items-center px-2 py-2 text-sm leading-6 font-medium rounded-md"
//                             )}
//                             aria-current={item?.href.includes(router?.asPath) ? "page" : undefined}
//                           > <item.icon
//                               className="mr-4 flex-shrink-0 h-6 w-6"
//                               aria-hidden="true"
//                             />
//                             {item?.name}</a>

//                         ) : (<Link key={idx} href={item?.href}>
//                           <a
//                             key={item?.name}
//                             target={item?.name === "Admin" || item?.name === "Scm" || item?.name === "Emr Studio" || item?.name === "Emr Strapi" || item?.name === "Temporal" ? "_blank" : "_self"}
//                             className={classNames(
//                               item?.current && router?.asPath == "/"
//                                 ? "bg-primary-600 text-onPrimary shadow"
//                                 : router?.asPath.includes(item?.href)
//                                   ? "bg-primary-600 text-onPrimary shadow"
//                                   : "text-onSecondary hover:text-primary-50 hover:bg-primary-600",
//                               "group flex items-center px-2 py-2 text-sm leading-6 font-medium rounded-md"
//                             )}
//                             aria-current={router?.asPath === item?.href ? "page" : undefined}
//                           >
//                             {
//                               (item.name === "Pharmacy" || item.name === "Procedure Dashboard") && router?.asPath.includes(item?.href) ? <item.icon
//                               className="mr-4 flex-shrink-0 h-6 w-6"
//                               aria-hidden="true"
//                               fill="#fff"
//                             /> :
//                             <item.icon
//                               className="mr-4 flex-shrink-0 h-6 w-6"
//                               aria-hidden="true"
//                             />
//                             }
//                             {item?.name}{" "}
//                             {item?.name === "Leads" ? (leads > 0 ? `(${leads})` : null) : null}
//                           </a>
//                         </Link>)
//                       ))}
//                     </div>
//                     <div className="mt-2 pt-2">
//                       <div className="px-2 space-y-1">
//                         {oneHubUserPreferences?.preferenceInfo?.home?.config?.isSettingEnable ?
//                           secondaryNavigation?.map((item) => (
//                             <Link href={item?.href} key={item?.name}>
//                               <a className="group flex items-center px-2 py-2 text-sm leading-6 font-medium rounded-md text-onSecondary hover:text-primary-50 hover:bg-primary-600">
//                                 <item.icon
//                                   className="mr-4 h-6 w-6"
//                                   aria-hidden="true"
//                                 />
//                                 {item?.name}
//                               </a>
//                             </Link>
//                           ))
//                           : null}
//                         {/* <div className="flex flex-col flex-grow bg-white pb-4 overflow-y-auto divide-y divide-primary-800">
//                     <button
//                       onClick={localLogout}
//                       className={classNames(
//                         "group flex items-center px-2 py-2 text-sm leading-6 font-medium rounded-md text-onSecondary hover:text-primary-50 hover:bg-primary-600 pl-1"
//                       )}
//                     >
//                       {" "}
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         strokeWidth={1.5}
//                         stroke="currentColor"
//                         className="w-6 h-6 mr-4 ml-1 flex-row"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
//                         />
//                       </svg>
//                       Logout
//                     </button>
//                   </div> */}
//                       </div>
//                     </div>
//                   </nav>
//                 </div>
//               </div>
//               {oneHubUserPreferences?.preferenceInfo.home.isEnabled ?
//                 <div className="lg:pl-64 flex flex-col flex-1 h-screen overflow-hidden">
//                   {/* When the mobile menu is open, add `overflow-hidden` to the `body` element to prevent double scrollbars */}

//                   <Popover
//                     as="header"
//                     className={({ open }) =>
//                       classNames(
//                         open ? "fixed inset-0 z-40 overflow-y-hidden" : "",
//                         "bg-white shadow-sm lg:static lg:overflow-y-hidden"
//                       )
//                     }
//                   >

//                     <div className="w-full mx-auto sm:px-6 lg:px-8 border-b overflow-hidden -mt-2.5">
//                       <div className="relative flex justify-between xl:grid xl:grid-cols-12 lg:gap-8">
//                         <div
//                           className="min-w-0 flex-1 md:px-8 lg:px-0 xl:col-span-10"
//                           onClick={() => SearchModalViewHandler()}
//                         >
//                           <div className="flex-1 flex cursor-pointer">
//                             <div
//                               className="w-full flex md:ml-0"
//                             // action="#"
//                             // method="GET"
//                             >
//                               {/* <label htmlFor="search-field" className="sr-only">
//                         Search for Customer by Mobile Number Or UHID
//                       </label> */}
//                               <div className="relative lg:w-1/2 text-gray-400 focus-within:text-gray-600 lg:-ml-5">
//                                 <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none">
//                                   <SearchIcon className="h-5 w-5" aria-hidden="true" />
//                                 </div>
//                                 <button
//                                   id="search-field"
//                                   className="sticky top-0 block w-full h-full lg:pl-6 lg:pr-3 py-2 border-transparent text-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-0 focus:border-transparent sm:text-sm"
//                                   // placeholder="Search for Customer by Mobile Number or UHID"
//                                   // type="search"
//                                   name="search"
//                                 >
//                                   Search for Customer by Mobile Number or UHID
//                                 </button>
//                               </div>
//                             </div>
//                           </div>
//                         </div>
//                         {oneHubUserPreferences?.preferenceInfo?.home?.config?.isSearchEnable ?
//                           <div className="flex items-center md:absolute md:right-0 md:inset-y-0 lg:hidden">
//                             {/* Mobile menu button */}
//                             { }
//                             <Popover.Button className="-mx-2 rounded-md p-2 inline-flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-rose-500">
//                               <span className="sr-only">Open menu</span>
//                               {open ? (
//                                 <XIcon className="block h-6 w-6" aria-hidden="true" />
//                               ) : (
//                                 <MenuIcon className="block h-6 w-6" aria-hidden="true" />
//                               )}
//                             </Popover.Button>
//                           </div> : null

//                         }

//                       </div>
//                     </div>

//                     <main className="flex-1 w-full overflow-y-scroll scrollbar-hide h-screen">{children}</main>
//                   </Popover>
//                 </div>
//                 : null}

//             </div>
//           </div>
//         ) : (
//           <main className="flex-1 w-full overflow-y-scroll scrollbar-hide h-screen">{children}</main>
//         )
//       }
//     </>
//   )
// }

// export default withAuthHoc(MedeXAppShell);

// function PopoverWrapper() {
//   const router = useRouter();
//   function handlerOnNotificationClick(message: IMessage) {
//     if (message?.cta?.data?.url) {
//       router.push(message?.cta?.data?.url);
//     }
//   }
//   return (
//     <>
//       <PopoverNotificationCenter
//         colorScheme={"light"}
//         onNotificationClick={handlerOnNotificationClick}
//       >
//         {({ unseenCount }) => {
//           return <NotificationBell unseenCount={unseenCount} />;
//         }}
//       </PopoverNotificationCenter>
//     </>
//   );
// }

// // let intervalObject = setInterval(()=>{
// //   let logoElems =document.querySelectorAll('[href="https://novu.co?utm_source=in-app-widget"]'); // All with "property" set to "value" exactly.
// //   logoElems.forEach((ele)=>{
// //     let apolloImage = '<img src="https://delhi.apollohospitals.com/wp-content/themes/apollo/images/Indraprastha-Delhi_apollo-logo.jpg"/>'
// //     ele.innerHTML = apolloImage;
// //   })
// //   if(logoElems.length>0){
// //     clearInterval(intervalObject)
// //   }
// // },300)

import { useState, useEffect, useMemo, cloneElement } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Layout,
  Menu,
  Avatar,
  Badge,
  Button,
  Input,
  Space,
  Card,
  Popover,
  message,
  Tag,
} from "antd";
import {
  HomeOutlined,
  UserOutlined,
  BellOutlined,
  ShoppingCartOutlined,
  CalendarOutlined,
  FileTextOutlined,
  CopyOutlined,
  MailOutlined,
} from "@ant-design/icons";
import { useAuth0 } from "@auth0/auth0-react";
import jwt_decode from "jwt-decode";
import {
  ArrowCircleLeftIcon,
  OfficeBuildingIcon,
  UsersIcon,
} from "@heroicons/react/outline";
import { ArrowLeftRight, LayoutGrid } from "lucide-react";

import config from "../config";
import withAuthHoc from "./hoc/authHoc";
import packageInfo from "../package.json";
import { RootState } from "../redux/store";
import { useAppSelector } from "../redux/hooks";
import { PREFERENCE_TYPES } from "../constants";
import emrService from "../services/emr.service";
import { useFormatLabel } from "../hooks/useFormatLabel";
import SearchCommandPalette from "./Home/SearchCommandPalette";
import BillingIcon from "../public/icons/bill-list.svg";
import FulfillmentIcon from "../public/icons/fulfillment-order.svg";
import PharmacyIcon from "../public/icons/medicine-svgrepo.svg";
import ApporvalsIcon from "../public/icons/annual-assessment-svgrepo.svg";
import QuickEnquiryIcon from "../public/icons/performance-inquiry.svg";
import RadiologyIcon from "../public/icons/x-ray.svg";
import CardiologyIcon from "../public/icons/cardiology-svgrepo.svg";
import ProcedureIcon from "../public/icons/contract-sign.svg";
import RefundDashboardIcon from "../public/icons/refund-svgrepo.svg";
import TemplatesIcon from "../public/icons/template-svgrepo.svg";
import AdminIcon from "../public/icons/user-admin-svgrepo.svg";
import DepositIcon from "../public/icons/deposit-svgrepo.svg";
import InvoiceIcon from "../public/icons/invoice-bill-svgrepo.svg";
import PhleboIcon from "../public/icons/blood-test-svgrepo.svg";
import TemporalIcon from "../public/icons/temporal.svg";
import RegenerateInvoiceIcon from "../public/icons/invoice-circulation.svg";
import LeadsIcon from "../public/icons/man-succesing.svg";
import CancelInfoIcon from "../public/icons/cancel-file-request.svg";
import MISReportsIcon from "../public/icons/mis-report.svg";
import ChartsIcon from "../public/icons/line-chart.svg";
import DayBookIcon from "../public/icons/book-svgrepo.svg";
import SCMIcon from "../public/icons/logistics-svgrepo.svg";
import StrapiIcon from "../public/icons/strapi-svgrepo.svg";
import AuditLogsIcon from "../public/icons/audit-svgrepo.svg";

import "antd/dist/antd.css";

const { Header, Sider, Content } = Layout;
const { SubMenu } = Menu;

function MedeXAppShell({
  children,
  localLogin,
  localLogout,
  clearLocalStorage,
  removeAppshellHtml,
}: any) {
  const router: NextRouter = useRouter();
  const { isAuthenticated, isLoading } = useAuth0();
  // state variables
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const { titleToSnake } = useFormatLabel();
  const [show, setShow] = useState<boolean>(false);
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [searchField, setSearchField] = useState<boolean>(false);
  const [selectedKey, setSelectedKey] = useState<any>("home");
  const [sideNavBarFromScopes, setSideNavBarFromScopes] = useState<any>([]);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);

  const menuItems: any[] = [
    {
      key: "home",
      label: "Home",
      icon: <HomeOutlined />,
      href: "/home",
      iconClass: "color",
    },
    {
      key: "quickEnquiry",
      label: "Quick Enquiry",
      icon: <QuickEnquiryIcon width={20} height={20} />,
      href: "/enquiry/quickEnquiry",
      iconClass: "color",
    },
    {
      key: "billing",
      label: "Billing",
      icon: <BillingIcon width={20} height={20} />,
      href: "/billing/openBill",
      iconClass: "color",
    },
    {
      key: "fullfillment",
      label: "Fulfillment",
      icon: <FulfillmentIcon width={20} height={20} />,
      href: "/fulfillments/dashboard",
      iconClass: "fill",
    },
    {
      key: "pharmacy",
      label: "Pharmacy",
      icon: <PharmacyIcon width={20} height={20} fill={"#0081a0"} />,
      href: "/pharmacy",
      iconClass: "fill",
    },
    {
      key: "approvals",
      label: "Approval(s) Desk",
      icon: <ApporvalsIcon width={20} height={20} />,
      href: "/cancellation/cancellationDashboard",
      iconClass: "color",
      children: [
        {
          key: "approvals",
          label: "User Approval Desk",
          icon: <ApporvalsIcon width={20} height={20} />,
          href: "/cancellation/cancellationDashboard",
          iconClass: "color",
        },
        {
          key: "approvals",
          label: "Approval Desk For All",
          icon: <ApporvalsIcon width={20} height={20} />,
          href: "/commanApprovalDashboard/commanApproval",
          iconClass: "color",
        },
      ],
    },
    {
      key: "leads",
      label: "Leads",
      icon: <LeadsIcon width={20} height={20} />,
      href: "/leads/dashboard",
      iconClass: "color",
    },
    {
      key: "phlebo",
      label: "Phlebotomy",
      icon: <PhleboIcon width={20} height={20} />,
      href: "/phlebo/phleboDashboard",
      iconClass: "color",
    },
    {
      key: "phlebo",
      label: "Sample Transfer",
      icon: <ArrowLeftRight style={{ color: "#0081a0" }} />,
      href: "/phlebo/sampleTransfer",
      iconClass: "color",
    },
    {
      key: "temporal",
      label: "Dashboard(s)",
      icon: <LayoutGrid style={{ color: "#0081a0" }} />,
      href: "/dashboard/dashboardHome",
      iconClass: "color",
      children: [
        {
          key: "radiologyDashBoard",
          label: "Radiology",
          icon: <RadiologyIcon width={20} height={20} />,
          href: "/Radiology/radiologyDashboard",
          iconClass: "color",
        },
        {
          key: "cardiologyDashBoard",
          label: "Cardiology",
          icon: <CardiologyIcon width={20} height={20} />,
          href: "/cardiology/cardiologyDashboard",
          iconClass: "fill",
        },
        {
          key: "procedureDashBoard",
          label: "Procedure",
          icon: <ProcedureIcon width={20} height={20} />,
          href: "/procedure/dashboard",
          iconClass: "color",
        },
        {
          key: "refundDashBoard",
          label: "Refunds",
          icon: <RefundDashboardIcon width={20} height={20} />,
          href: "/refundDashboard/refundDashboard",
          iconClass: "fill",
        },
        {
          key: "deposits",
          label: "Deposits",
          icon: <DepositIcon width={20} height={20} />,
          href: "/Deposits/depositDashboard",
          iconClass: "fill",
        },
        {
          key: "templates",
          label: "Templates",
          icon: <TemplatesIcon width={20} height={20} />,
          href: "/specialityTemplates/templatesDashboard",
          iconClass: "color",
        },
      ],
    },
    {
      key: "invoices",
      label: "Invoices",
      icon: <InvoiceIcon width={20} height={20} />,
      href: "/invoiceDashBoard/invoiceDashBoard",
      iconClass: "fill",
      children: [
        {
          key: "invoiceDashboard",
          label: "Invoices",
          icon: <InvoiceIcon width={20} height={20} />,
          href: "/invoiceDashBoard/invoiceDashBoard",
          iconClass: "fill",
        },
        {
          key: "regenerateInvoice",
          label: "Regenerate Invoice",
          icon: <RegenerateInvoiceIcon width={20} height={20} />,
          href: "/regenerateBill/regenerateBill",
          iconClass: "color",
        },
      ],
    },
    {
      key: "ordersChart",
      label: "Orders Charts",
      icon: <ChartsIcon width={20} height={20} />,
      href: "/billing/OrdersStatusPage",
      iconClass: "color",
    },
    {
      key: "updateCancelDays",
      label: "Order Cancel Days",
      icon: <CancelInfoIcon width={20} height={20} />,
      href: "/regenerateBill/updateCancelDay",
      iconClass: "color",
    },
    {
      key: "reports",
      label: "Reports",
      icon: <FileTextOutlined style={{ color: "#0081a0" }} />,
      href: "/reports/reportsExample",
      iconClass: "color",
      children: [
        {
          key: "regenerateReports",
          label: "Regenerate Report(s)",
          icon: <CopyOutlined style={{ color: "#0081a0" }} />,
          href: "/patientReports/signOffReports",
          iconClass: "color",
        },
        {
          key: "reportsDashboard",
          label: "Day Book Report(s)",
          icon: <DayBookIcon width={20} height={20} />,
          href: "/reportDashboard/reportDashboard",
          iconClass: "color",
        },
        {
          key: "misDashboard",
          label: "MIS Reports",
          icon: <MISReportsIcon width={20} height={20} />,
          href: "/reports/reportsExample",
          iconClass: "fill",
        },
      ],
    },
    {
      key: "adminDashboard",
      label: "Admin",
      icon: <AdminIcon width={20} height={20} fill={"#0081a0"} />,
      href: config.getIamUrl(),
      iconClass: "fill",
    },
    {
      key: "emr",
      label: "EMR Studio",
      icon: <CalendarOutlined style={{ color: "#0081a0" }} />,
      href: config.getEmrStudioUrl(),
      iconClass: "color",
    },
    {
      key: "emrStrapi",
      label: "EMR Strapi",
      icon: <StrapiIcon width={20} height={20} />,
      href: config.getEmrStrapiUrl(),
      iconClass: "color",
    },
    {
      key: "scmDashBoard",
      label: "S.C.M.",
      icon: <SCMIcon width={20} height={20} />,
      href: config.getScmUrl(),
      iconClass: "color",
    },
    {
      key: "auditLogs",
      label: "Audit Logs",
      icon: <AuditLogsIcon width={22} height={22} />,
      href: "/audit-logs/view",
      iconClass: "color",
    },
    {
      key: "temporal",
      label: "Temporal",
      icon: <TemporalIcon width={20} height={20} fill={"#0081a0"} />,
      href: config.getTemporalInfo(),
      iconClass: "fill",
    },
  ];

  const title = (
    <div className="text-base">{loggedInUser?.user_metadata?.fullName}</div>
  );

  const notifyTitle = <div className="text-md">Notifications</div>;

  const notifyContent = <div>No Notifications Found.</div>;

  // Prepare user menu
  const content = (
    <div className="px-2 w-60">
      <div className="flex items-center mb-2 space-x-2">
        <MailOutlined className="text-gray-500" width={20} height={20} />
        <span className="font-medium">{loggedInUser?.email}</span>
      </div>
      <div className="flex items-center mb-2 space-x-2">
        <UsersIcon className="text-gray-500" width={20} height={20} />
        <span className="font-medium capitalize">
          {loggedInUser?.decodedTokenInfo?.role}
        </span>
      </div>
      <div className="flex items-center mb-2 space-x-2">
        <OfficeBuildingIcon className="text-gray-500" width={20} height={20} />
        <span className="font-medium">
          {loggedInUser?.decodedTokenInfo?.facility?.facilityName}
        </span>
      </div>
      <div className="flex flex-col gap-2 border-b pb-2">
        <Button
          className="rounded-md bg-[#0081A0] border-[#0081A0] text-white flex items-center justify-center"
          icon={<UserOutlined />}
          onClick={() => router.push("/resource/profile")}
        >
          View Profile
        </Button>
        <Button
          className="rounded-md bg-red-500 text-white flex gap-2 items-center justify-center border-red-500"
          icon={<ArrowCircleLeftIcon width={18} height={18} />}
          onClick={localLogout}
        >
          Logout
        </Button>
      </div>
      <div className="flex justify-center text-blue-500 mt-2">
        Version: {packageInfo.version}
      </div>
    </div>
  );

  useEffect(() => {
    if (getScopes) {
      getAhllAppScopes();
    }
  }, [getScopes]);

  const getAhllAppScopes = async () => {
    if (!getScopes?.length) return;

    const userPreferences = getScopes.find(
      (scope: any) =>
        scope.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
    );

    setOneHubUserPreferences(userPreferences);

    // Extract enabled scopes
    const enabledScopes = userPreferences?.preferenceInfo
      ? Object.entries(userPreferences.preferenceInfo)
          .filter(([_, value]: any) => value.isEnabled)
          .map(([key]) => key)
      : [];

    // Recursive filter to handle nested children
    const filterMenuByScopes: any = (items: any[]) =>
      items
        .map((item: any) => {
          // Check if this item or any of its children are enabled
          const hasEnabledChildren = item.children
            ? filterMenuByScopes(item.children)
            : [];

          // Keep the item if:
          // - it's directly enabled, OR
          // - it has at least one enabled child
          if (
            enabledScopes.includes(item.key) ||
            hasEnabledChildren.length > 0
          ) {
            return { ...item, children: hasEnabledChildren };
          }
          return null;
        })
        .filter(Boolean);

    const filteredMenu = filterMenuByScopes(menuItems);

    // Special handling for SCM
    filteredMenu.forEach((item: any) => {
      if (item.key === "scmDashBoard") {
        item.href = `${item.href}?access_token=${localStorage.getItem(
          "auth0AccessToken"
        )}`;
      }
    });

    setSideNavBarFromScopes(filteredMenu);
  };

  const emrStudioHandler = async (href: any) => {
    const checkResource = await emrService.getEmrResourceInfo(
      loggedInUser?.resourceId
    );
    if (
      checkResource?.data?.data?.some(
        (objUser: any) =>
          objUser?.attributes?.providerId === loggedInUser?.resourceId
      )
    ) {
      window.open(`${href}`);
    } else {
      message.error(
        "This user is not configured at EMR Strapi.Check it once and try again...!",
        2
      );
      return;
    }
  };

  function handleOnClick(val: any) {
    const item = sideNavBarFromScopes
      .flatMap((menu: any) =>
        menu.children ? [menu, ...menu.children] : [menu]
      )
      .find((child: any) => child.label === (val.title || val.label));
    switch (item.label) {
      case "EMR Studio":
        emrStudioHandler(item.href);
        break;
      case "Admin":
      case "S.C.M.":
      case "Temporal":
      case "EMR Strapi":
        window.open(item.href);
        break;
      default:
        router.push(item.href);
        break;
    }
  }

  function handleSelectionKey(keyVal: any) {
    let notForSelection = [
      "emr",
      "admin_dashboard",
      "scm_dashBoard",
      "temporal",
      "emr_strapi",
    ];
    if (!notForSelection.includes(keyVal)) {
      setSelectedKey(keyVal);
    }
  }

  useEffect(() => {
    let checkOne: any = siderMenuItems.find((item: any) =>
      router.pathname.includes(item.href)
    );
    if (checkOne) {
      setSelectedKey(checkOne.key);
    } else {
      setSelectedKey(null);
    }
  }, [router.pathname]);

  // Prepare sidebar menu items
  const siderMenuItems = useMemo(
    () =>
      sideNavBarFromScopes?.map((item: any) => {
        const IconComponent = item.icon;
        return {
          ...item,
          key: titleToSnake(item.label),
          icon: IconComponent,
          href: item.href,
          iconClass: item.iconClass,
          title: item.label,
          label: (
            <div title={item.label} className="text-md font-semibold">
              {item.label}
            </div>
          ),
        };
      }),
    [sideNavBarFromScopes]
  );

  async function authenticationHandler() {
    if (!router.isReady) return; // wait until router is ready

    if (!isLoading && !isAuthenticated) {
      if (!router.query.authToken) {
        return clearLocalStorage();
      }
    }

    if (isAuthenticated) {
      const exchangeToken = localStorage.getItem("exchangeToken");
      if (exchangeToken) {
        const decoded: any = jwt_decode(exchangeToken);
        await localLogin({
          facilityId: decoded?.facility?.facilityId,
          role: decoded?.role,
        });
      } else {
        await localLogin({});
      }
    }
  }

  // Handle Auth0 login & local exchange token
  useEffect(() => {
    authenticationHandler();
  }, [isAuthenticated, isLoading, router.isReady]);

  function SearchModalViewHandler() {
    setSearchField(!searchField);
    setShow(true);
  }

  return (
    <>
      {!removeAppshellHtml ? (
        <Layout style={{ minHeight: "100vh" }}>
          {oneHubUserPreferences?.preferenceInfo.home.isEnabled ? (
            <>
              {/* Sidebar */}
              <Sider
                collapsible
                collapsed={collapsed}
                width={240}
                trigger={null}
                className="bg-white custom-sider"
                onCollapse={setCollapsed}
                style={{
                  position: "fixed",
                  left: 0,
                  top: 0,
                  bottom: 0,
                }}
              >
                {/* Fixed Logo */}
                <div
                  className={`logo flex items-center justify-center p-2 border-b border-gray-300 bg-white transition-all duration-300 ${
                    collapsed ? "w-[80px]" : "w-full"
                  }`}
                  style={{
                    position: "sticky",
                    top: 0,
                    zIndex: 10,
                    overflow: "hidden", // prevent overflow when collapsed
                  }}
                >
                  <img
                    src={
                      collapsed
                        ? "/apple-touch-icon.png"
                        : "/images/AHLL LOGO.png"
                    }
                    alt="AHLL"
                    style={{
                      width: collapsed ? "64px" : "85%",
                      height: "auto",
                      transition: "all 0.3s ease",
                      objectFit: "contain",
                    }}
                  />
                </div>
                {/* Scrollable Menu */}
                <div
                  className="bg-white"
                  style={{ overflowY: "auto", height: "calc(100vh - 80px)" }}
                >
                  <Menu
                    mode="inline"
                    className="bg-white custom-menu"
                    selectedKeys={[selectedKey]}
                    onSelect={({ key }: any) => handleSelectionKey(key)}
                  >
                    {siderMenuItems.map((item: any) => {
                      let isSelected = selectedKey === item.key;
                      const iconColor = "#0081a0";

                      const renderIcon = () =>
                        cloneElement(item.icon, {
                          style: {
                            fontSize: 20,
                            [item.iconClass === "fill" ? "fill" : "color"]:
                              iconColor,
                          },
                        });

                      // If menu has children → render SubMenu
                      if (item.children && item.children.length > 0) {
                        return (
                          <SubMenu
                            key={item.key}
                            style={{ paddingLeft: 0 }}
                            className="custom-submenu"
                            title={
                              <div
                                className={`flex items-center gap-2 ${
                                  !collapsed ? "" : "justify-center"
                                }`}
                              >
                                <div
                                  className={`flex items-center justify-center rounded-full p-2`}
                                  style={{ width: 36, height: 36 }}
                                >
                                  {renderIcon()}
                                </div>
                                {!collapsed && (
                                  <span
                                    className={`transition-all duration-300 ${
                                      isSelected
                                        ? "text-[#0081a0] font-semibold"
                                        : "text-gray-700"
                                    }`}
                                  >
                                    {item.label}
                                  </span>
                                )}
                              </div>
                            }
                          >
                            {item.children.map((child: any) => (
                              <Menu.Item
                                key={titleToSnake(child.label)}
                                onClick={() => handleOnClick(child)}
                                className="!flex !items-center !gap-3 !py-2 hover:!bg-transparent"
                                style={{ background: "transparent" }}
                              >
                                <div className="flex items-center gap-2">
                                  <div
                                    className="flex items-center justify-center rounded-full p-2"
                                    style={{ width: 36, height: 36 }}
                                  >
                                    {cloneElement(child.icon, {
                                      style: {
                                        fontSize: 20,
                                        [child.iconClass === "fill"
                                          ? "fill"
                                          : "color"]: iconColor,
                                      },
                                    })}
                                  </div>
                                  {!collapsed && (
                                    <span className="transition-all duration-300 text-gray-700">
                                      {child.label}
                                    </span>
                                  )}
                                </div>
                              </Menu.Item>
                            ))}
                          </SubMenu>
                        );
                      }

                      // Normal single-level item
                      return (
                        <Menu.Item
                          key={item.key}
                          onClick={() => handleOnClick(item)}
                          title={item.label}
                          className={`!flex !items-center !gap-3 !py-2 hover:!bg-transparent ${
                            collapsed ? "!justify-center" : "p-0"
                          }`}
                          style={{ background: "transparent" }}
                        >
                          <div
                            className={`flex items-center gap-2 ${
                              !collapsed
                                ? isSelected
                                  ? "bg-[#f2fafc] rounded-md pl-4"
                                  : "pl-4"
                                : ""
                            }`}
                          >
                            <div
                              className={`flex items-center justify-center rounded-full p-2`}
                              style={{ width: 36, height: 36 }}
                            >
                              {renderIcon()}
                            </div>

                            {!collapsed && (
                              <span
                                className={`transition-all duration-300 ${
                                  isSelected
                                    ? "text-[#0081a0] font-semibold"
                                    : "text-gray-700"
                                }`}
                              >
                                {item.label}
                              </span>
                            )}
                          </div>
                        </Menu.Item>
                      );
                    })}
                  </Menu>
                </div>
                <div className="p-2 h-4">&nbsp;</div>
              </Sider>

              {/* Main Layout */}
              <Layout style={{ marginLeft: collapsed ? 80 : 240 }}>
                {/* Fixed Header */}
                <Header
                  style={{
                    position: "fixed",
                    zIndex: 10,
                    width: `calc(100% - ${collapsed ? 80 : 240}px)`,
                    backgroundColor: "#fff",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "0 16px",
                    boxShadow: "0 2px 8px #f0f1f2",
                  }}
                >
                  <Space size="small" align="center">
                    <Button
                      onClick={() => setCollapsed(!collapsed)}
                      type="text"
                      className="w-max text-cyan-600 flex items-center justify-center"
                      icon={<LayoutGrid />}
                    ></Button>
                    <Input
                      placeholder="Search for Customer by Mobile Number or UHID"
                      className="w-96 rounded-md"
                      onClick={SearchModalViewHandler}
                      allowClear
                    />
                  </Space>
                  <Space size="small" align="center">
                    <Popover
                      placement="bottomRight"
                      title={notifyTitle}
                      content={notifyContent}
                    >
                      <Badge count={0}>
                        <Button
                          type="text"
                          className=""
                          icon={<BellOutlined width={20} height={20} />}
                        />
                      </Badge>
                    </Popover>
                    <Tag
                      icon={<OfficeBuildingIcon width={16} height={16} />}
                      color="#0081a0"
                      className="flex items-center gap-1 text-md font-semibold text-[#0081a0] bg-[#F2FAFC] mt-1 rounded-md font-semibold border-[#0081a0]"
                    >
                      {loggedInUser?.decodedTokenInfo?.facility?.facilityName}
                    </Tag>
                    <Tag
                      icon={<UsersIcon width={16} height={16} />}
                      color="#fbb900"
                      className="flex items-center gap-1 text-md font-semibold text-[#fbb900] bg-[#fff8e5] mt-1 rounded-md font-semibold border-[#fbb900]"
                    >
                      {loggedInUser?.decodedTokenInfo?.role}
                    </Tag>
                    <Popover
                      placement="bottomRight"
                      title={title}
                      content={content}
                      trigger="click"
                    >
                      <Avatar
                        size="large"
                        icon={<UserOutlined />}
                        className="bg-[#FDBA31] cursor-pointer"
                      />
                    </Popover>
                  </Space>
                </Header>
                <Content
                  style={{
                    marginTop: 64, // height of header
                    padding: 8,
                    overflow: "auto",
                    height: `calc(100vh - 64px)`, // full height minus header
                  }}
                >
                  <Card
                    style={{
                      width: "100%",
                      height: "100%",
                      overflow: "auto",
                    }}
                    bodyStyle={{ padding: 0, height: "100%" }}
                  >
                    {children}
                  </Card>
                </Content>
              </Layout>
            </>
          ) : null}
        </Layout>
      ) : (
        <>{children}</>
      )}
      <SearchCommandPalette
        show={show}
        setShow={setShow}
        setSearchField={setSearchField}
      />
    </>
  );
}

export default withAuthHoc(MedeXAppShell);
