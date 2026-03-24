// import React, { useEffect, useState } from "react";
// import { toast } from "react-toastify";
// import cardiologyService from "../../services/cardiology.service";
// import style from "../Billing/Billing.module.css";
// import { dateNew } from "../Billing/ReUsableFunctions";
// import {
//   CardiologyStatus,
//   medexCardiologyStatus,
// } from "../../models/MedexOrder";
// import Notes from "./Notes";
// import moment from "moment";
// import { useAppSelector } from "../../redux/hooks";
// import { PREFERENCE_TYPES } from "../../constants";
// import Router from "next/router";
// import Loader from "./Loader";
// import AlertMesseages from "../Billing/AlertMesseages";
// import GoBackPopUp from "../GoBackUp";
// import { dobInEpochToAge, calculateAge } from "../../utilities/commons";
// import iamService from "../../services/iam.service";

// function StatusActionCenter({
//   cardiologyData,
//   openCommentBox,
//   setOpenCommentBox,
//   getDiagnosisItems,
//   updateCardiologyData,
//   apiBody,
//   loading,
//   setLoading,
//   setReportStatus,
//   setCardiologyData,
//   isPacs
// }: any) {
//   const [nextPossibleEvents, setNextPossibleEvents] = useState([]);
//   const [machineAccess, setMachineAccess] = useState<any>();
//   const [access, setAccess] = useState(true);
//   const [updateStatusVisible, setUpdateStatusVisible] = useState(false);
//   const [subStatusState, setSubStatusState] = useState();
//   const [open, setOpen] = useState(false);
//   const [alertMessage, setAlertMessage] = useState<any>("")
//   const [rejectReason, setRejectReason] = useState("");
//   const [subStatusArray, setSubStatusArray] = useState<any>([]);
//   const [openAlert, setOpenAlert] = useState(false);
//   const [selectedStatus, setSelectedStatus] = useState<any>();
//   const getScopes = useAppSelector((state: any) => state?.preferences);
//   const loggedInUser: any = useAppSelector(
//     (state: any) => state.loggedInUserInfo
//   );
//   const [facilityInfo, setFacilityInfo] = useState<any>();
//   // console.log(getScopes?.length, isPacs, "getScopesgetScopes");

//   const getNextPossibleEvents = async () => {
//     let events = [];
//     if(cardiologyData?.status!==undefined &&cardiologyData?.status!==null ){
//       try {
//         const getNextEvents: any = await cardiologyService.nextEvents(
//           cardiologyData?.status
//         );
//         events = getNextEvents?.data?.nextEvents;
//       } catch (error) {
//         // console.log(error);
//       }
//     }


//     if (getScopes?.length > 0) {
//       let userPreferences = getScopes?.find(
//         (AllScopes: any) =>
//           AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
//       );

//       // console.log(
//       //   userPreferences?.preferenceInfo?.cardiologyActions?.config?.isCardiologyCancelTestEnable
//       //   , events,
//       //   `userPreferencesradiology`
//       // );
//       if (isPacs === "true") {
//         if (userPreferences?.preferenceInfo?.radiologyActions?.config?.isRadiologyCancelTestEnable === true) {
//           events = events?.filter((status: any) => status === CardiologyStatus?.PATIENT_ARRIVED || status === CardiologyStatus?.CANCELLED);
//         }
//         else {
//           events = events?.filter((status: any) => status === CardiologyStatus?.PATIENT_ARRIVED);
//         }
//       } else {
//         if (userPreferences?.preferenceInfo?.cardiologyActions?.config?.isCardiologyCancelTestEnable === true) {
//         }
//         else {
//           events = events?.filter((status: any) => status !== CardiologyStatus?.CANCELLED);
//         }
//       }

//       setUpdateStatusVisible(
//         userPreferences?.preferenceInfo?.cardiologyActions?.config
//           ?.isCardiologyUpdateStatusEnable
//       );
//     }
//     setNextPossibleEvents(events);
//   };

//   const handleSubmit = () => {
//     // let objStatus = selectedStatus === CardiologyStatus?.CANCELLED ? CardiologyStatus?.REPORT_CANCELLED : selectedStatus;
//     setReportStatus(() => CardiologyStatus?.REPORT_CANCELLED);
//     apiBody.status = CardiologyStatus?.REPORT_CANCELLED;  //selectedStatus === CardiologyStatus?.CANCELLED ? CardiologyStatus?.REPORT_CANCELLED : selectedStatus;
//     cardiologyData.status = CardiologyStatus?.REPORT_CANCELLED;
//     setCardiologyData((objCardio: any) => ({ ...objCardio, status: CardiologyStatus?.REPORT_CANCELLED }));  //selectedStatus === CardiologyStatus?.CANCELLED ? CardiologyStatus?.REPORT_CANCELLED : selectedStatus;
//     updateCardiologyData();
//   }
//   // console.log(cardiologyData, selectedStatus, apiBody, "cardiologyDatacardiologyData-----!!!!");

//   useEffect(() => {

//     getNextPossibleEvents();
//     getReportAccess();
//   }, [cardiologyData, isPacs,access]);


//   useEffect(() => {
//     setNextPossibleEvents([])
//     getNextPossibleEvents();
//   }, [openCommentBox])

//   useEffect(() => {
//     if (!loggedInUser?.decodedTokenInfo?.facility?.facilityId) return; // Don't call until userId is defined

//     const fetchData = async () => {
//       try {
//         // debugger;
//         let facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
//         const objFacility = await iamService
//           .getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken);
//         if (objFacility) {
//           setFacilityInfo(objFacility?.data?.facility);
//         } else {
//           console.log(`facility is not found against the - ${facilityId}`);
//         }
//       } catch (err) {
//         console.error('Error fetching user data:', err);
//       }
//     };

//     fetchData();
//   }, [loggedInUser?.decodedTokenInfo]);

//   const closebox = () => {
//     setOpenCommentBox(false);
//   }
//   // console.log("OpenCommentBox-123", apiBody);
//   const getAgeFromEpoch = (dob: any) => {
//     var currentDate = new Date(dob);
//     if (dob == null || dob == "") {
//       return false;
//     } else {
//       var diffYears = currentDate.getFullYear();
//       var diffMonths = currentDate.getMonth();
//       var diffDays = currentDate.getDate();

//       var now = new Date();
//       var currentYear = now.getFullYear();
//       var currentMonth = now.getMonth();
//       var currentDay = now.getDate();

//       let yearAge = currentYear - diffYears;

//       if (currentMonth >= diffMonths) var monthAge = currentMonth - diffMonths;
//       else {
//         yearAge--;
//         var monthAge = 12 + currentMonth - diffMonths;
//       }

//       if (currentDay >= diffDays) var dateAge = currentDay - diffDays;
//       else {
//         monthAge--;
//         var dateAge = 31 + currentDay - diffDays;

//         if (monthAge < 0) {
//           yearAge--;
//         }
//       }
//       let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${monthAge == -1 ? 11 : monthAge
//         }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
//       return age;
//     }
//   };
//   // console.log(apiBody, `123212`);
//   const updateStatus = async (e: any) => {

//     if (e.target.value === CardiologyStatus?.CANCELLED || e.target.value === CardiologyStatus?.REPORT_CANCELLED) {
//       setSelectedStatus(e.target.value);
//       setOpenAlert(true);
//       return
//     }
//     setReportStatus(() => e.target.value === CardiologyStatus?.CANCELLED ? CardiologyStatus?.REPORT_CANCELLED : e.target.value);

//     if (e.target.value === CardiologyStatus?.REPORT_DRAFTED && cardiologyData?.reportNotes?.length === 0) {
//       setAlertMessage(() => 'Please choose template before drafting...!');
//       setOpen(() => true);
//       const dropdownElement = document.getElementById('reportStatus') as HTMLSelectElement;
//       dropdownElement.selectedIndex = 0;
//       return;
//     }

//     setLoading(true);
//     if (e.target.value !== CardiologyStatus?.CANCELLED) {
//       setOpenCommentBox(true);
//     }



//     if (e.target.value !== CardiologyStatus?.CANCELLED) {
//       if (cardiologyData?.status === CardiologyStatus.ASSIGNED_TO_DOCTOR) {
//         apiBody.conductingDoctorInfo.signUrl = loggedInUser?.signUrl;
//       }
//     }
//     setLoading(false);
//     // alert(e.target.value);
//     const statusLogSchema = {
//       status: e.target.value === CardiologyStatus?.CANCELLED ? CardiologyStatus?.REPORT_CANCELLED : e.target.value,
//       // subStatus: subStatusState,
//       updatedAt: moment().unix(),
//       updatedBy: loggedInUser?.user_metadata?.fullName,
//       revertInfo: {
//         revertedBy:
//           e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
//             e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
//             ? loggedInUser?.user_metadata?.fullName
//             : "",
//         revertedAt:
//           e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
//             e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
//             ? moment().unix()
//             : "",
//         revertRemarks: "",
//         revertedTemplateInfo: {
//           templateId:
//             e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
//               e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
//               ? apiBody.reportNotes[apiBody.reportNotes.length - 1]?.noteId
//               : "",
//           // templateName: apiBody.reportNotes[apiBody.reportNotes.length-1]?.noteId,
//           templateContent:
//             e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
//               e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
//               ? apiBody.reportNotes[apiBody.reportNotes.length - 1]?.notes
//               : "",
//         },
//         revertType:
//           e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
//             e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
//             ? e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM
//               ? "addendum"
//               : "amendment"
//             : "",
//       },
//     };
//     apiBody?.statusLog.push({ ...statusLogSchema });

//   };
//   const getReportAccess = async () => {
//     await cardiologyService
//       .machineMetaInfo(cardiologyData?.status)
//       .then((response: any) => {
//         // console.log("meta data response", response?.data?.metaData);
//         setMachineAccess(response?.data?.metaData?.reportAccess);
//         if (
//           response?.data?.metaData?.reportAccess === "provider" &&
//           apiBody?.conductingDoctorInfo?.conductedById ===
//           loggedInUser?.resourceId
//         ) {
//           setAccess(true);
//         } else {
//           setAccess(false);
//         }
//         toast.success(response?.data?.message);
//       })
//       .catch((err) => {
//         const message = `Error getting Meta Data `;
//         // console.log(message, err);
//         toast.error(message);
//       });
//   };

//   const updatingSubStatus = (e: any, item: any) => {
//     setSubStatusState(e.target.value);
//   };

//   const saveSubstatus = async () => {
//     let cardiologyData = apiBody;
//     apiBody.subStatus = subStatusState;

//     const statusLogSchema = {
//       subStatus: apiBody.subStatus,
//       updatedAt: moment().unix(),
//       updatedBy: loggedInUser?.user_metadata?.fullName,
//     };

//     apiBody?.statusLog.push({ ...statusLogSchema });

//     await cardiologyService
//       .addCardiologyReport({ cardiologyData })
//       .then((response: any) => {
//         // console.log("next response", response);
//         const message = "Updated Successfully";
//         toast.success(message);
//         window.location.reload();
//       })
//       .catch((err) => {
//         const message = `Error Updating report status`;
//         // console.log(message, err);
//         toast.error(message);
//       });
//   }

//   return (
//     <div className="border-b border-gray-200 ">
//       <div className="border-b border-gray-200 p-2">
//         <div className="px-2">
//           <div className="pr-8 grid grid-cols-1 gap-y-4 sm:grid-cols-5">
//             <div className="sm:col-span-1">
//               <dt className="text-sm font-medium text-secondary-500">Status</dt>
//               <dd className="mt-1 text-xs text-secondary-900">
//                 <span
//                   className={
//                     cardiologyData?.status === CardiologyStatus.PENDING
//                       ? "bg-green-100 text-green-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
//                       : cardiologyData?.status === CardiologyStatus.CANCELLED || cardiologyData?.status === CardiologyStatus.REPORT_CANCELLED
//                         ? "bg-red-100 text-red-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
//                         : cardiologyData?.status === CardiologyStatus.PATIENT_ARRIVED
//                           ? "bg-yellow-100 text-yellow-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
//                           : cardiologyData?.status ===
//                             CardiologyStatus.REPORT_DRAFTED
//                             ? "bg-blue-100 text-blue-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
//                             : cardiologyData?.status ===
//                               CardiologyStatus.REPORT_SIGNED_OFF
//                               ? "bg-green-200 text-green-900 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
//                               : cardiologyData?.status ===
//                                 CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
//                                 cardiologyData?.status ===
//                                 CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
//                                 ? "bg-red-100 text-red-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
//                                 : "bg-purple-100 text-purple-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
//                   }
//                 >
//                   {cardiologyData?.status === CardiologyStatus?.CANCELLED ? "Cancelled" : cardiologyData?.status}
//                 </span>
//               </dd>
//             </div>

//             <div className="sm:col-span-1 ml-[2rem] whitespace-nowrap">
//               <dt className="text-sm font-medium text-secondary-500">
//                 Visit Id
//               </dt>
//               <dd className="mt-1 w-20 text-xs text-secondary-900" >
//                 {cardiologyData?.orderInfo?.visitDisplayId
//                   ? cardiologyData?.orderInfo?.visitDisplayId
//                   : "--"}
//               </dd>
//             </div>
//             <div className="sm:col-span-1 ml-[2rem] whitespace-nowrap">
//               <dt className="text-sm font-medium text-secondary-500">
//                 Bill No
//               </dt>
//               <dd className="mt-1 text-xs text-secondary-900">
//                 {cardiologyData?.orderInfo?.orderBillId
//                   ? cardiologyData?.orderInfo?.orderBillId
//                   : "--"}
//               </dd>
//             </div>
//             <div className="sm:col-span-1"></div>
//             {/* {console.log("updateStatusVisible", cardiologyData)} */}
//             <div className="flex">
//               <div className="-ml-[16rem] -mt-[1rem]">
//                 {
//                   cardiologyData?.statusLog?.[cardiologyData?.statusLog?.length - 1]?.subStatus ?
//                     <td className="whitespace-nowrap text-left px-3 py-6 text-sm text-gray-500">
//                       {
//                         cardiologyData?.statusLog[
//                           cardiologyData?.statusLog?.length - 1
//                         ].subStatus
//                       }
//                     </td> :
//                     <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
//                       <div className="">
//                         <select
//                           className="w-48 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                           name="substatus"
//                           defaultValue={cardiologyData?.subStatus}
//                           id="substatus"
//                           onChange={(e) =>
//                             updatingSubStatus(e, cardiologyData)
//                           }
//                         >
//                           <option selected>
//                             Select Substatus
//                           </option>
//                           <option value="Customer didnot turn up">
//                             Customer Did not Turn-Up
//                           </option>
//                           <option value="Customer Biologically not ready">
//                             Customer Biologically Not ready
//                           </option>
//                           <option value="Machine Issue">
//                             Machine Issue
//                           </option>
//                           <option value="Customer Consented">
//                             Customer Consented
//                           </option>
//                           <option value="Machine/Equipment Down">
//                             Machine / Equipment Down
//                           </option>
//                         </select>
//                       </div>
//                     </td>
//                 }
//               </div>
//               {!cardiologyData?.statusLog?.[cardiologyData?.statusLog?.length - 1]?.subStatus ?
//                 <div className="sm:col-span-1">
//                   <button
//                    disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true||!facilityInfo}
//                     onClick={() => saveSubstatus()}
//                     type="button"
//                     className="float inline-flex items-center p-1  border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                   >
//                     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
//                       <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
//                     </svg>
//                   </button>
//                 </div>
//                 : null}
//               {updateStatusVisible ? (
//                 <div>
//                   {(access === true &&
//                     (CardiologyStatus?.ASSIGNED_TO_DOCTOR ===
//                       cardiologyData?.status ||
//                       CardiologyStatus?.REPORT_SIGNED_OFF ===
//                       cardiologyData?.status)) ||
//                     (access === false &&
//                       CardiologyStatus?.ASSIGNED_TO_DOCTOR !==
//                       cardiologyData?.status &&
//                       CardiologyStatus?.REPORT_SIGNED_OFF !==
//                       cardiologyData?.status) ? (
//                     <div className="sm:col-span-1">
//                       {loading ? (
//                         <Loader />
//                       ) : (
//                         <select id="reportStatus" disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true||!facilityInfo}
//                           className="z-10 ml-[1rem] w-48  cursor-pointer text-sm bg-white divide-y divide-gray-100 rounded-lg shadow dark:bg-gray-700"
//                           onChange={(e) => updateStatus(e)}
//                         >
//                           <option key={0} value="" hidden>
//                             Select status
//                           </option>
//                           {nextPossibleEvents?.map((event: any, idx: any) => (
//                             <option key={event} value={event}>
//                               {event}
//                             </option>
//                           ))}
//                         </select>
//                       )}
//                     </div>
//                   ) : null}
//                 </div>
//               ) : null}
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="bg-surface">
//         <div className=" px-4 py-4">
//           <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-4">
//             <div>
//               <div className="sm:col-span-1">
//                 <dt className="text-sm font-medium text-secondary-500">
//                   Customer
//                 </dt>
//                 <dd className="mt-1 text-sm text-secondary-900">
//                   {cardiologyData?.customerInfo?.fullName
//                     ? cardiologyData?.customerInfo?.fullName
//                     : "--"}{" "}
//                   (
//                   {calculateAge(cardiologyData?.customerInfo?.appUserInfo?.ageDay,cardiologyData?.customerInfo?.appUserInfo?.ageMonth,cardiologyData?.customerInfo?.appUserInfo?.ageYear)
//                   }{" "}
//                   |{" "}
//                   {cardiologyData?.customerInfo?.gender
//                     ? cardiologyData?.customerInfo?.gender
//                     : "--"}
//                   )
//                 </dd>
//               </div>
//               <div className=" grid grid-cols-6">
//                 {/* {console.log(
//                   "customer type handling",
//                   cardiologyData?.customerInfo?.appUserInfo?.fdeFeedback
//                 )} */}
//                 {cardiologyData?.customerInfo?.appUserInfo?.fdeFeedback?.map(
//                   (feedbackType: any, idx: any) =>
//                     feedbackType?.isChecked === true ? (
//                       <>
//                         <div
//                           className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                           data-tip={feedbackType?.id}
//                         >
//                           <img
//                             key={idx}
//                             className="h-6 w-8 px-1"
//                             src={feedbackType?.src}
//                             alt="AHLL"
//                           />
//                         </div>
//                       </>
//                     ) : null
//                 )}
//                 <div>
//                   {cardiologyData?.customerInfo?.appUserInfo
//                     ?.identificationDetails?.isCustomerInternational ? (
//                     <>
//                       <div
//                         className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                         data-tip="International"
//                       >
//                         <img
//                           className="h-6 w-8 px-1"
//                           src="/customerType/international.png"
//                           alt="AHLL"
//                         />
//                       </div>
//                     </>
//                   ) : cardiologyData?.customerInfo?.appUserInfo
//                     ?.identificationDetails?.isCustomerDomestic ? (
//                     <>
//                       <div
//                         className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                         data-tip="Domestic"
//                       >
//                         <img
//                           className="h-6 w-8 px-1"
//                           src="/customerType/domestic.png"
//                           alt="AHLL"
//                         />
//                       </div>
//                     </>
//                   ) : null}
//                 </div>
//                 {cardiologyData?.customerInfo?.appUserInfo
//                   ?.identificationDetails?.isCustomerMlc ? (
//                   <>
//                     <div
//                       className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                       data-tip="MLC"
//                     >
//                       <img
//                         className="h-6 w-8 px-1"
//                         src="/customerType/mlc.png"
//                         alt="AHLL"
//                       />
//                     </div>
//                   </>
//                 ) : null}
//                 {cardiologyData?.customerInfo?.appUserInfo
//                   ?.identificationDetails?.isCustomerVip ? (
//                   <div className="flex-shrink-0 flex items-center">
//                     <div
//                       className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                       data-tip="VIP"
//                     >
//                       <img
//                         className="h-6 w-8 px-1 mr-8"
//                         src="/customerType/vip.png"
//                         alt="AHLL"
//                       />
//                     </div>
//                   </div>
//                 ) : null}
//               </div>
//             </div>
//             {/* <div className="sm:col-span-1">
//               <dt className="text-sm font-medium text-secondary-500">
//                 Customer Identifier
//               </dt>
//               <dd className="mt-1 text-sm text-secondary-900">
//                 {cardiologyData?.customerInfo?.appUserDisplayId
//                   ? cardiologyData?.customerInfo?.appUserDisplayId
//                   : "--"}
//               </dd>
//             </div> */}
//             <div className="sm:col-span-1">
//               <dt className="text-sm font-medium text-secondary-500">
//                 Customer Identifier
//               </dt>
//               <dd className="mt-1 mr-4 text-sm inline-flex underline text-blue-800">
//                 <button
//                   onClick={() =>
//                     Router.push(
//                       `/customer/${cardiologyData?.customerInfo?.medexUID}`
//                     )
//                   }
//                 >
//                   {cardiologyData?.customerInfo?.appUserDisplayId
//                     ? cardiologyData?.customerInfo?.appUserDisplayId
//                     : "--"}
//                 </button>
//               </dd>
//             </div>

//             <div className="sm:col-span-1 ">
//               <dt className="text-sm font-medium text-secondary-500">
//                 Contact Info
//               </dt>
//               <dd className="mt-1 text-sm text-secondary-900">
//                 {" "}
//                 {cardiologyData?.customerInfo?.phone
//                   ? cardiologyData?.customerInfo?.phone
//                   : "--"}{" "}
//                 <span className="lg:break-all">
//                   {cardiologyData?.customerInfo?.email
//                     ? cardiologyData?.customerInfo?.customerInfo
//                       ?.email
//                     : "--"}
//                 </span>
//               </dd>
//             </div>

//             <div className="sm:col-span-1">
//               <dt className="text-sm font-medium text-secondary-500">
//                 Address
//               </dt>
//               <dd className="mt-1 text-sm text-secondary-900">
//                 {cardiologyData?.customerInfo?.address
//                   ? cardiologyData?.customerInfo?.address
//                   : "--"}
//               </dd>
//             </div>
//             {/* <div className="sm:col-span-1">
//               <dt className="text-sm font-medium text-secondary-500">
//                 Department
//               </dt>
//               <dd className="mt-1 text-sm text-secondary-900">
//                 {cardiologyData?.departmentInfo?.departmentName
//                   ? cardiologyData?.departmentInfo?.departmentName
//                   : "--"}
//               </dd>
//             </div> */}
//           </div>
//         </div>
//       </div>
//       <Notes
//         open={openCommentBox}
//         closebox={closebox}
//         setOpen={setOpenCommentBox}
//         setRejectReason={setRejectReason}
//         apiBody={apiBody}
//         cardiologyData={cardiologyData}
//         // setApiBody={setApiBody}
//         updateCardiologyData={updateCardiologyData}
//         setReportStatus={setReportStatus}
//       // rejectDiscount={rejectDiscount}
//       />
//       <AlertMesseages
//         open={open}
//         setOpen={setOpen}
//         message={alertMessage}
//       />
//       <GoBackPopUp open={openAlert} setOpen={setOpenAlert} handleSubmit={handleSubmit} contentMessage={"Are your sure you want to cancel"} />

//     </div>
//   );
// }

// export default StatusActionCenter;


import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "react-toastify";
import cardiologyService from "../../services/cardiology.service";
import { CardiologyStatus } from "../../models/MedexOrder";
import Notes from "./Notes";
import moment from "moment";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import Router from "next/router";
import Loader from "./Loader";
import AlertMesseages from "../Billing/AlertMesseages";
import GoBackPopUp from "../GoBackUp";
import { calculateAge } from "../../utilities/commons";
import iamService from "../../services/iam.service";

function StatusActionCenter({
  cardiologyData,
  openCommentBox,
  setOpenCommentBox,
  getDiagnosisItems,
  updateCardiologyData,
  apiBody,
  loading,
  setLoading,
  setReportStatus,
  setCardiologyData,
  isPacs
}: any) {
  const [nextPossibleEvents, setNextPossibleEvents] = useState([]);
  const [access, setAccess] = useState(true);
  const [updateStatusVisible, setUpdateStatusVisible] = useState(false);
  const [subStatusState, setSubStatusState] = useState();
  const [open, setOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState<any>("");
  const [rejectReason, setRejectReason] = useState("");
  const [openAlert, setOpenAlert] = useState(false);
  const getScopes = useAppSelector((state: any) => state?.preferences);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [facilityInfo, setFacilityInfo] = useState<any>();

  const reportStatus = cardiologyData?.status;
  const conductedById = apiBody?.conductingDoctorInfo?.conductedById;
  const resourceId = loggedInUser?.resourceId;

  const getNextPossibleEvents = useCallback(async () => {
    let events: any[] = [];
    if (reportStatus !== undefined && reportStatus !== null) {
      try {
        const getNextEvents: any = await cardiologyService.nextEvents(
          reportStatus
        );
        events = getNextEvents?.data?.nextEvents ?? [];
      } catch (error) {
        // console.log(error);
      }
    }

    if (getScopes?.length > 0) {
      const userPreferences = getScopes?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );

      if (isPacs === "true") {
        if (
          userPreferences?.preferenceInfo?.radiologyActions?.config
            ?.isRadiologyCancelTestEnable === true
        ) {
          events = events?.filter(
            (status: any) =>
              status === CardiologyStatus?.PATIENT_ARRIVED ||
              status === CardiologyStatus?.CANCELLED
          );
        } else {
          events = events?.filter(
            (status: any) => status === CardiologyStatus?.PATIENT_ARRIVED
          );
        }
      } else {
        if (
          userPreferences?.preferenceInfo?.cardiologyActions?.config
            ?.isCardiologyCancelTestEnable === true
        ) {
        } else {
          events = events?.filter(
            (status: any) => status !== CardiologyStatus?.CANCELLED
          );
        }
      }

      setUpdateStatusVisible(
        userPreferences?.preferenceInfo?.cardiologyActions?.config
          ?.isCardiologyUpdateStatusEnable
      );
    }
    setNextPossibleEvents(events);
  }, [reportStatus, getScopes, isPacs]);

  const getReportAccess = useCallback(async () => {
    await cardiologyService
      .machineMetaInfo(reportStatus)
      .then((response: any) => {
        if (
          response?.data?.metaData?.reportAccess === "provider" &&
          conductedById === resourceId
        ) {
          setAccess(true);
        } else {
          setAccess(false);
        }
        toast.success(response?.data?.message);
      })
      .catch((err) => {
        const message = `Error getting Meta Data `;
        // console.log(message, err);
        toast.error(message);
      });
  }, [reportStatus, conductedById, resourceId]);

  const handleSubmit = useCallback(() => {
    setReportStatus(() => CardiologyStatus?.REPORT_CANCELLED);
    apiBody.status = CardiologyStatus?.REPORT_CANCELLED;
    if (cardiologyData) {
      cardiologyData.status = CardiologyStatus?.REPORT_CANCELLED;
    }
    setCardiologyData((objCardio: any) => ({
      ...objCardio,
      status: CardiologyStatus?.REPORT_CANCELLED,
    }));
    updateCardiologyData();
  }, [
    apiBody,
    cardiologyData,
    setCardiologyData,
    setReportStatus,
    updateCardiologyData,
  ]);

  useEffect(() => {
    getNextPossibleEvents();
    getReportAccess();
  }, [getNextPossibleEvents, getReportAccess, access]);

  useEffect(() => {
    setNextPossibleEvents([]);
    getNextPossibleEvents();
  }, [openCommentBox, getNextPossibleEvents]);

  useEffect(() => {
    if (!loggedInUser?.decodedTokenInfo?.facility?.facilityId) return; // Don't call until userId is defined

    const fetchData = async () => {
      try {
        // debugger;
        let facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
        const objFacility = await iamService
          .getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken);
        if (objFacility) {
          setFacilityInfo(objFacility?.data?.facility);
        } else {
          console.log(`facility is not found against the - ${facilityId}`);
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
      }
    };

    fetchData();
  }, [
    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    loggedInUser?.decodedTokenInfo?.authToken,
  ]);

  const closebox = useCallback(() => {
    setOpenCommentBox(false);
  }, [setOpenCommentBox]);

  const updateStatus = useCallback(
    async (e: any) => {
    if (e.target.value === CardiologyStatus?.CANCELLED || e.target.value === CardiologyStatus?.REPORT_CANCELLED) {
      setOpenAlert(true);
      return;
    }
    setReportStatus(() => e.target.value === CardiologyStatus?.CANCELLED ? CardiologyStatus?.REPORT_CANCELLED : e.target.value);

    if (e.target.value === CardiologyStatus?.REPORT_DRAFTED && cardiologyData?.reportNotes?.length === 0) {
      setAlertMessage(() => 'Please choose template before drafting...!');
      setOpen(() => true);
      const dropdownElement = document.getElementById('reportStatus') as HTMLSelectElement;
      dropdownElement.selectedIndex = 0;
      return;
    }

    setLoading(true);
    if (e.target.value !== CardiologyStatus?.CANCELLED) {
      setOpenCommentBox(true);
    }



    if (e.target.value !== CardiologyStatus?.CANCELLED) {
      if (cardiologyData?.status === CardiologyStatus.ASSIGNED_TO_DOCTOR) {
        apiBody.conductingDoctorInfo.signUrl = loggedInUser?.signUrl;
      }
    }
    setLoading(false);
    // alert(e.target.value);
    const statusLogSchema = {
      status: e.target.value === CardiologyStatus?.CANCELLED ? CardiologyStatus?.REPORT_CANCELLED : e.target.value,
      // subStatus: subStatusState,
      updatedAt: moment().unix(),
      updatedBy: loggedInUser?.user_metadata?.fullName,
      revertInfo: {
        revertedBy:
          e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
            e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
            ? loggedInUser?.user_metadata?.fullName
            : "",
        revertedAt:
          e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
            e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
            ? moment().unix()
            : "",
        revertRemarks: "",
        revertedTemplateInfo: {
          templateId:
            e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
              e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
              ? apiBody.reportNotes[apiBody.reportNotes.length - 1]?.noteId
              : "",
          // templateName: apiBody.reportNotes[apiBody.reportNotes.length-1]?.noteId,
          templateContent:
            e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
              e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
              ? apiBody.reportNotes[apiBody.reportNotes.length - 1]?.notes
              : "",
        },
        revertType:
          e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
            e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
            ? e.target.value === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM
              ? "addendum"
              : "amendment"
            : "",
      },
    };
    apiBody?.statusLog.push({ ...statusLogSchema });
    },
    [
      apiBody,
      cardiologyData?.reportNotes?.length,
      cardiologyData?.status,
      loggedInUser?.signUrl,
      loggedInUser?.user_metadata?.fullName,
      setLoading,
      setOpenCommentBox,
      setReportStatus,
    ]
  );

  const updatingSubStatus = useCallback((e: any, _item: any) => {
    setSubStatusState(e.target.value);
  }, []);

  const saveSubstatus = useCallback(async () => {
    const payload = apiBody;
    apiBody.subStatus = subStatusState;

    const statusLogSchema = {
      subStatus: apiBody.subStatus,
      updatedAt: moment().unix(),
      updatedBy: loggedInUser?.user_metadata?.fullName,
    };

    apiBody?.statusLog.push({ ...statusLogSchema });

    try {
      await cardiologyService.addCardiologyReport({ cardiologyData: payload });
      const message = "Updated Successfully";
      toast.success(message);
      const rid = Router.query?.reportId;
      const reportId = Array.isArray(rid) ? rid[0] : rid;
      if (reportId && typeof getDiagnosisItems === "function") {
        await getDiagnosisItems(reportId);
      }
    } catch (err) {
      const message = `Error Updating report status`;
      toast.error(message);
    }
  }, [
    apiBody,
    getDiagnosisItems,
    loggedInUser?.user_metadata?.fullName,
    subStatusState,
  ]);

  const lastStatusLogEntry = useMemo(() => {
    const log = cardiologyData?.statusLog;
    if (!log?.length) return undefined;
    return log[log.length - 1];
  }, [cardiologyData?.statusLog]);

  const statusBadgeClass = useMemo(() => {
    const s = cardiologyData?.status;
    if (s === CardiologyStatus.PENDING) {
      return "bg-green-100 text-green-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize";
    }
    if (s === CardiologyStatus.CANCELLED || s === CardiologyStatus.REPORT_CANCELLED) {
      return "bg-red-100 text-red-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize";
    }
    if (s === CardiologyStatus.PATIENT_ARRIVED) {
      return "bg-yellow-100 text-yellow-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize";
    }
    if (s === CardiologyStatus.REPORT_DRAFTED) {
      return "bg-blue-100 text-blue-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize";
    }
    if (s === CardiologyStatus.REPORT_SIGNED_OFF) {
      return "bg-green-200 text-green-900 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize";
    }
    if (
      s === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
      s === CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
    ) {
      return "bg-red-100 text-red-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize";
    }
    return "bg-purple-100 text-purple-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize";
  }, [cardiologyData?.status]);

  const facilityReportDisabled = useMemo(
    () =>
      facilityInfo?.isActive === false ||
      facilityInfo?.isDeleted === true ||
      !facilityInfo,
    [facilityInfo]
  );

  const navigateToCustomer = useCallback(() => {
    Router.push(`/customer/${cardiologyData?.customerInfo?.medexUID}`);
  }, [cardiologyData?.customerInfo?.medexUID]);

  return (
    <div className="border-b border-gray-200 ">
      <div className="border-b border-gray-200 p-2">
        <div className="px-2">
          <div className="pr-8 grid grid-cols-1 gap-y-4 sm:grid-cols-5">
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">Status</dt>
              <dd className="mt-1 text-xs text-secondary-900">
                <span className={statusBadgeClass}>
                  {cardiologyData?.status === CardiologyStatus?.CANCELLED ? "Cancelled" : cardiologyData?.status}
                </span>
              </dd>
            </div>

            <div className="sm:col-span-1 ml-[2rem] whitespace-nowrap">
              <dt className="text-sm font-medium text-secondary-500">
                Visit Id
              </dt>
              <dd className="mt-1 w-20 text-xs text-secondary-900" >
                {cardiologyData?.orderInfo?.visitDisplayId
                  ? cardiologyData?.orderInfo?.visitDisplayId
                  : "--"}
              </dd>
            </div>
            <div className="sm:col-span-1 ml-[2rem] whitespace-nowrap">
              <dt className="text-sm font-medium text-secondary-500">
                Bill No
              </dt>
              <dd className="mt-1 text-xs text-secondary-900">
                {cardiologyData?.orderInfo?.orderBillId
                  ? cardiologyData?.orderInfo?.orderBillId
                  : "--"}
              </dd>
            </div>
            <div className="sm:col-span-1"></div>
            {/* {console.log("updateStatusVisible", cardiologyData)} */}
            <div className="flex">
              <div className="-ml-[16rem] -mt-[1rem]">
                {
                  lastStatusLogEntry?.subStatus ?
                    <td className="whitespace-nowrap text-left px-3 py-6 text-sm text-gray-500">
                      {lastStatusLogEntry.subStatus}
                    </td> :
                    <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                      <div className="">
                        <select
                          className="w-48 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                          name="substatus"
                          defaultValue={cardiologyData?.subStatus}
                          id="substatus"
                          onChange={(e) =>
                            updatingSubStatus(e, cardiologyData)
                          }
                        >
                          <option selected>
                            Select Substatus
                          </option>
                          <option value="Customer didnot turn up">
                            Customer Did not Turn-Up
                          </option>
                          <option value="Customer Biologically not ready">
                            Customer Biologically Not ready
                          </option>
                          <option value="Machine Issue">
                            Machine Issue
                          </option>
                          <option value="Customer Consented">
                            Customer Consented
                          </option>
                          <option value="Machine/Equipment Down">
                            Machine / Equipment Down
                          </option>
                        </select>
                      </div>
                    </td>
                }
              </div>
              {!lastStatusLogEntry?.subStatus ?
                <div className="sm:col-span-1">
                  <button
                   disabled={facilityReportDisabled}
                    onClick={saveSubstatus}
                    type="button"
                    className="float inline-flex items-center p-1  border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                  </button>
                </div>
                : null}
              {updateStatusVisible ? (
                <div>
                  {(access === true &&
                    (CardiologyStatus?.ASSIGNED_TO_DOCTOR ===
                      cardiologyData?.status ||
                      CardiologyStatus?.REPORT_SIGNED_OFF ===
                      cardiologyData?.status)) ||
                    (access === false &&
                      CardiologyStatus?.ASSIGNED_TO_DOCTOR !==
                      cardiologyData?.status &&
                      CardiologyStatus?.REPORT_SIGNED_OFF !==
                      cardiologyData?.status) ? (
                    <div className="sm:col-span-1">
                      {loading ? (
                        <Loader />
                      ) : (
                        <select id="reportStatus" disabled={facilityReportDisabled}
                          className="z-10 ml-[1rem] w-48  cursor-pointer text-sm bg-white divide-y divide-gray-100 rounded-lg shadow dark:bg-gray-700"
                          onChange={(e) => updateStatus(e)}
                        >
                          <option key={0} value="" hidden>
                            Select status
                          </option>
                          {nextPossibleEvents?.map((event: any, idx: any) => (
                            <option key={event} value={event}>
                              {event}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-surface">
        <div className=" px-4 py-4">
          <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-4">
            <div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Customer
                </dt>
                <dd className="mt-1 text-sm text-secondary-900">
                  {cardiologyData?.customerInfo?.fullName
                    ? cardiologyData?.customerInfo?.fullName
                    : "--"}{" "}
                  (
                  {calculateAge(cardiologyData?.customerInfo?.appUserInfo?.ageDay,cardiologyData?.customerInfo?.appUserInfo?.ageMonth,cardiologyData?.customerInfo?.appUserInfo?.ageYear)
                  }{" "}
                  |{" "}
                  {cardiologyData?.customerInfo?.gender
                    ? cardiologyData?.customerInfo?.gender
                    : "--"}
                  )
                </dd>
              </div>
              <div className=" grid grid-cols-6">
                {/* {console.log(
                  "customer type handling",
                  cardiologyData?.customerInfo?.appUserInfo?.fdeFeedback
                )} */}
                {cardiologyData?.customerInfo?.appUserInfo?.fdeFeedback?.map(
                  (feedbackType: any, idx: any) =>
                    feedbackType?.isChecked === true ? (
                      <React.Fragment key={feedbackType?.id ?? idx}>
                        <div
                          className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                          data-tip={feedbackType?.id}
                        >
                          <img
                            className="h-6 w-8 px-1"
                            src={feedbackType?.src}
                            alt="AHLL"
                          />
                        </div>
                      </React.Fragment>
                    ) : null
                )}
                <div>
                  {cardiologyData?.customerInfo?.appUserInfo
                    ?.identificationDetails?.isCustomerInternational ? (
                    <>
                      <div
                        className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                        data-tip="International"
                      >
                        <img
                          className="h-6 w-8 px-1"
                          src="/customerType/international.png"
                          alt="AHLL"
                        />
                      </div>
                    </>
                  ) : cardiologyData?.customerInfo?.appUserInfo
                    ?.identificationDetails?.isCustomerDomestic ? (
                    <>
                      <div
                        className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                        data-tip="Domestic"
                      >
                        <img
                          className="h-6 w-8 px-1"
                          src="/customerType/domestic.png"
                          alt="AHLL"
                        />
                      </div>
                    </>
                  ) : null}
                </div>
                {cardiologyData?.customerInfo?.appUserInfo
                  ?.identificationDetails?.isCustomerMlc ? (
                  <>
                    <div
                      className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                      data-tip="MLC"
                    >
                      <img
                        className="h-6 w-8 px-1"
                        src="/customerType/mlc.png"
                        alt="AHLL"
                      />
                    </div>
                  </>
                ) : null}
                {cardiologyData?.customerInfo?.appUserInfo
                  ?.identificationDetails?.isCustomerVip ? (
                  <div className="flex-shrink-0 flex items-center">
                    <div
                      className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                      data-tip="VIP"
                    >
                      <img
                        className="h-6 w-8 px-1 mr-8"
                        src="/customerType/vip.png"
                        alt="AHLL"
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
            {/* <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Customer Identifier
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {cardiologyData?.customerInfo?.appUserDisplayId
                  ? cardiologyData?.customerInfo?.appUserDisplayId
                  : "--"}
              </dd>
            </div> */}
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Customer Identifier
              </dt>
              <dd className="mt-1 mr-4 text-sm inline-flex underline text-blue-800">
                <button type="button" onClick={navigateToCustomer}>
                  {cardiologyData?.customerInfo?.appUserDisplayId
                    ? cardiologyData?.customerInfo?.appUserDisplayId
                    : "--"}
                </button>
              </dd>
            </div>

            <div className="sm:col-span-1 ">
              <dt className="text-sm font-medium text-secondary-500">
                Contact Info
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {" "}
                {cardiologyData?.customerInfo?.phone
                  ? cardiologyData?.customerInfo?.phone
                  : "--"}{" "}
                <span className="lg:break-all">
                  {cardiologyData?.customerInfo?.email
                    ? cardiologyData?.customerInfo?.customerInfo
                      ?.email
                    : "--"}
                </span>
              </dd>
            </div>

            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Address
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {cardiologyData?.customerInfo?.address
                  ? cardiologyData?.customerInfo?.address
                  : "--"}
              </dd>
            </div>
            {/* <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Department
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {cardiologyData?.departmentInfo?.departmentName
                  ? cardiologyData?.departmentInfo?.departmentName
                  : "--"}
              </dd>
            </div> */}
          </div>
        </div>
      </div>
      <Notes
        open={openCommentBox}
        closebox={closebox}
        setOpen={setOpenCommentBox}
        setRejectReason={setRejectReason}
        apiBody={apiBody}
        cardiologyData={cardiologyData}
        // setApiBody={setApiBody}
        updateCardiologyData={updateCardiologyData}
        setReportStatus={setReportStatus}
      // rejectDiscount={rejectDiscount}
      />
      <AlertMesseages
        open={open}
        setOpen={setOpen}
        message={alertMessage}
      />
      <GoBackPopUp open={openAlert} setOpen={setOpenAlert} handleSubmit={handleSubmit} contentMessage={"Are your sure you want to cancel"} />

    </div>
  );
}

export default StatusActionCenter;
