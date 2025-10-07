// import { Fragment, useEffect, useState, useCallback } from "react";
// import { Router, useRouter } from "next/router";
// import { Combobox, Dialog, Transition } from "@headlessui/react";
// import { SearchIcon } from "@heroicons/react/solid";
// import { ChevronRightIcon } from "@heroicons/react/solid";
// import usersService from "../../services/users.service";
// import iamService from "../../services/iam.service";
// import { PREFERENCE_TYPES } from "../../constants";
// import AlertMesseages from "../Billing/AlertMesseages";
// import moment from "moment";
// import { dateNewr, dateNewc, dateNew } from "../Billing/ReUsableFunctions";
// import { useAppSelector } from "../../redux/hooks";
// import utilService from "../Utility/util_service";
// import { ordersSchema } from "../../schemaFiles/orders";
// import sponsorsService from "../../services/sponsors.service";
// import GoBackPopUp from "../GoBackUp";
// import {
//   LineItemStatus,
//   MedexOrderStatus,
//   MedexOrderType,
// } from "../../models/MedexOrder";
// import appointmentScheduler from "../../services/appointmentScaduler.service";
// import DailogBox from "../Billing/DailogBox";

// // import MedexUid from "../../pages/customer/[medexUid]";

// function classNames(...classes: any) {
//   return classes.filter(Boolean).join(" ");
// }
// export const sendData = ({ usersData, setUsersData }: any) => {
//   const [phnNumber, setPhnNumber] = useState();
// };
// export const SearchCommandPalette = ({
//   show,
//   setShow,
//   setSearchField,
//   familyTag,
//   setFamilyTag,
//   primaryUser,
//   displayuserDetails,
//   phoneNumber,
//   // userUhid,
//   // setUserUhid,
//   // capPhoneNumber,
//   noUserFound,
//   setNoUserFound,
//   registrationType,
//   capAppointmentData,
//   convertToOrder,
//   capID,
//   bookAppointmentId,
//   bookAppointmentData
// }: any) => {

//   let capPhoneNumber = localStorage.getItem("userPhoneNumber");

//   const [query, setQuery] = useState("");
//   const [open, setOpen] = useState(true);
//   const [sortingData, setSortingData] = useState();
//   const [usersData, setUsersData] = useState([]);
//   const [DpPhoto, SetDpPhoto] = useState();
//   const [SearchMno, setSearchMno] = useState("");
//   const [dataFound, setDataFound] = useState(false);
//   const [userDataOnClick, setUserDataOnClick] = useState<any>({});
//   const [userDataOnClickState, setUserDataOnClickState] = useState(false)
//   const [searchedValue, setSearchedValue] = useState(capPhoneNumber);
//   const [noUserDialog, setNoUserDialog] = useState(false);
//   const [selectedUhid, setSelectedUhid] = useState("");
//   const [phnNumber, setPhnNumber] = useState();
//   const [relationship, setRelationship] = useState([]);
//   const [alertMessage, setAlertMessage] = useState("");
//   const [alertMessageStatus, setAlertMessageStatus] = useState(false);
//   const [familyMemberData, setFamilyMemberdata] = useState("");
//   const [relation, setRelation] = useState("");
//   const [titleDataValue, setTitleDatavalue] = useState("");
//   const [confirmationForOverrides, setConfirmationForOverrides] = useState(false)
//   const [newRegistrationBtn, setNewRegistrationBtn] = useState(false);
//   // const [userUhid, setUserUhid] = useState(localStorage.getItem('userUhid') || '');
//   // const [capPhoneNumber, setCapPhoneNumber] = useState(localStorage.getItem('userPhoneNumber') || '');
//   const [searchByUHID, setSearchByUHID] = useState(false);
//   const [capRegUhid, setCapRegUhid] = useState();
//   const [showLoader, setShowLoader] = useState(false);
//   const [openAlert, setOpenAlert] = useState(false);
//   const [activeOptionState, setActiveOptionState] = useState();
//   const [facilityInfo, setFacilityInfo] = useState();

//   const [getBookAppointmentUserData, setBookAppointmentUserData] = useState<any>()
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
//   const getAhllAppScopes = async () => {
//     if (getScopes?.length > 0) {
//       let userPreferences = getScopes?.find(
//         (AllScopes: any) =>
//           AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
//       );
//       setOneHubUserPreferences(userPreferences);
//     }
//   };
//   const OrderSchema = ordersSchema;

//   const router = useRouter();

//   const userUhid = localStorage.getItem("userUhid");

//   // console.log(capPhoneNumber, userDataOnClick, userUhid, "capPhoneNumber");

//   let regex1 = /^[a-zA-Z0-9.]*$/;

//   useEffect(() => {
//     localStorage.removeItem("userPhoneNumber");
//   }, [searchedValue])

//   // useEffect(() => {
//   //   (async () => {
//   //     if (loggedInUser?.decodedTokenInfo?.facility?.facilityId) {
//   //       debugger;
//   //       let facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
//   //       const objFacility = await iamService
//   //         .getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken);
//   //       if (objFacility) {
//   //         setFacilityInfo(objFacility?.data?.facility);
//   //       } else {
//   //         console.log(err, `facility is not found against the - ${facilityId}`);
//   //       }
//   //       // .then((res: any) => {

//   //       // })
//   //       // .catch((err) => {
//   //       //   console.log(err, `facility is not found against the - ${facilityId}`);
//   //       // });
//   //     }
//   //   })();
//   // }, [loggedInUser?.decodedTokenInfo,searchedValue]);

//   const searchingHandler = async () => {
//     // debugger;
//     let phoneNumber = searchedValue;
//     clearLocalStorage();
//     setUserDataOnClick(() => { });
//     setUsersData(() => []);

//     //localStorage.setItem("userPhoneNumber", event?.target?.value);
//     //localStorage.setItem("userUhid", event?.target?.value);
//     // Do we really need following...??? refactor later
//     setQuery(searchedValue);
//     setSearchMno(searchedValue);
//     setPhnNumber(searchedValue);

//     if ((phoneNumber?.length >= 10 && !isNaN(phoneNumber)) || (phoneNumber?.includes("+"))) {
//       const users = await usersService.searchUserByPhoneNumber(phoneNumber?.includes("+") ? encodeURIComponent(phoneNumber) : phoneNumber, loggedInUser?.decodedTokenInfo?.facility?.facilityId);
//       users.sort(function (a, b) {
//         if (a.firstName < b.firstName) {
//           return -1;
//         }
//         if (a.firstName > b.firstName) {
//           return 1;
//         }
//         return 0;
//       });
//       let facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
//       const objFacility = await iamService
//         .getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken);
//       if (objFacility) {
//         setFacilityInfo(objFacility?.data?.facility);
//       } else {
//         console.log(`facility is not found against the - ${facilityId}`);
//       }
//       setUsersData(() => users);
//       if (users.length >= 1) {
//         setDataFound(true);
//       }
//       if (users.length === 0) {
//         setDataFound(false);
//       }

//       SetDpPhoto(
//         users?.data?.user?.appUserInfo?.dp ||
//         users?.data?.user?.appUserInfo?.capturePicture ||
//         "../images/df.png"
//       );
//       setSearchByUHID(false);
//     } else if (
//       searchedValue.length > 9 ||
//       regex1.test(searchedValue)
//     ) {
//       const users = await usersService.searchUserByUhid(searchedValue, loggedInUser?.decodedTokenInfo?.facility?.facilityId);
//       setUsersData(() => users);
//       if (users.length >= 1) {
//         setDataFound(true);
//       }
//       if (users.length === 0) {
//         setDataFound(false);
//       }
//       let facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
//       const objFacility = await iamService
//         .getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken);
//       if (objFacility) {
//         setFacilityInfo(objFacility?.data?.facility);
//       } else {
//         console.log(`facility is not found against the - ${facilityId}`);
//       }
//       SetDpPhoto(
//         users?.data?.user?.appUserInfo?.dp ||
//         users?.data?.user?.appUserInfo?.capturePicture ||
//         "../images/df.png"
//       );
//       setSearchByUHID(true);
//     }
//     var regex = /^\+?[0-9()\-]+(?: [0-9()\-]+)*$/;
//     let isValid = regex.test(
//       searchedValue ? searchedValue : null
//     );
//     if (isValid === true) {
//       setNewRegistrationBtn(false);
//     } else {
//       getValidUHIDNumber();
//     }

//     if (searchedValue?.length < 10) {
//       setUsersData([]);
//       setAlertMessage("Please enter minimum 10 digits");
//       setAlertMessageStatus(true);
//       return;
//     }
//     setShowLoader(false);
//   };

//   const searchingPhoneNumberByCap = async (capPhoneNumber) => {
//     let phoneNumber = capPhoneNumber;
//     setQuery(capPhoneNumber);
//     setSearchMno(capPhoneNumber);
//     setPhnNumber(capPhoneNumber);
//     setSearchedValue(capPhoneNumber);
//     //clearLocalStorage();

//     if (phoneNumber?.length === 10 && !isNaN(phoneNumber)) {
//       const users = await usersService.searchUserByPhoneNumber(phoneNumber);
//       users.sort(function (a, b) {
//         if (a.firstName < b.firstName) {
//           return -1;
//         }
//         if (a.firstName > b.firstName) {
//           return 1;
//         }
//         return 0;
//       });

//       setUsersData(users);
//       if (users.length >= 1) {
//         setDataFound(true);
//       }
//       if (users.length === 0) {
//         setDataFound(false);
//       }

//       SetDpPhoto(
//         users?.data?.user?.appUserInfo?.dp ||
//         users?.data?.user?.appUserInfo?.capturePicture ||
//         "../images/df.png"
//       );

//       let facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
//       const objFacility = await iamService
//         .getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken);
//       if (objFacility) {
//         setFacilityInfo(objFacility?.data?.facility);
//       } else {
//         console.log(`facility is not found against the - ${facilityId}`);
//       }

//       setSearchByUHID(false);
//     } else if (regex1.test(phoneNumber)) {
//       setUsersData(() => []);
//       const users = await usersService.searchUserByUhid(phoneNumber, loggedInUser?.decodedTokenInfo?.facility?.facilityId);
//       // const prismUhid = await iamService.GetPrismID(event.target.value);
//       // setPhnNumber(users?.[0]?.mobileNumber);
//       setUsersData(() => users);
//       if (users.length >= 1) {
//         setDataFound(true);
//       }
//       if (users.length === 0) {
//         setDataFound(false);
//       }

//       SetDpPhoto(
//         users?.data?.user?.appUserInfo?.dp ||
//         users?.data?.user?.appUserInfo?.capturePicture ||
//         "../images/df.png"
//       );
//       setSearchByUHID(true);
//       let facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
//       const objFacility = await iamService
//         .getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken);
//       if (objFacility) {
//         setFacilityInfo(objFacility?.data?.facility);
//       } else {
//         console.log(`facility is not found against the - ${facilityId}`);
//       }
//     }
//     var regex = /^[0-9]*$/;
//     let isValid = regex.test(
//       phoneNumber ? phoneNumber : null
//     );
//     if (isValid === true) {
//       setNewRegistrationBtn(false);
//     } else {
//       getValidUHIDNumber();
//     }
//   };

//   const keyPressHandler = (event) => {
//     if (event.key == "Enter" || event.which == 13) {
//       // alert(event.key + "this " + event.which);
//       event.preventDefault();
//     }
//   };

//   const setValueForRelation = (e: any) => {
//     setRelation(e.target.value);
//   };
//   // console.log(capAppointmentData,"capAppointmentDatacapAppointmentDatacapAppointmentData")
//   const createCapAppointment = async (activeOption: any) => {
//     const medexUser = await usersService.getUserByUHID(activeOption?.uhid);
//     if (medexUser) {
//       // // let objCustomerInfo={
//       // //   title:activeOption?.title,
//       // //   firstName:activeOption?.firstName,
//       // //   middleName:activeOption?.middleName,lastName:activeOption?.lastName,
//       // //   age:activeOption?.age,gender:activeOption?.gender,dobInEpoch:activeOption?.dobInEpoch,
//       // //   phone:activeOption?.mobileNumber,uhid:activeOption?.uhid,address:activeOption?.address,
//       // //   city:activeOption?.city,email:activeOption?.email,state:activeOption?.state,
//       // //   fullName:activeOption?.fullName,dp:activeOption?.dp,babyOf:activeOption?.babyOf
//       // // }

//       // setCapAppointmentData({...capAppointmentData,customerInfo:objCustomerInfo })
//       // // capAppointmentData.customerInfo.title=activeOption?.title;

//       convertToOrder(capAppointmentData, activeOption);
//       setCapRegUhid(activeOption?.uhid);
//       setShow(false);
//       setUsersData(() => []);
//     } else {
//       setCapRegUhid(activeOption?.uhid);
//       setNoUserFound(true);
//       setShow(false);
//       setUsersData(() => []);
//       clearLocalStorage();
//     }
//   };

//   const createBookAnAppointment = async (activeOption: any) => {

//     const medexUser = await usersService.getUserByUHID(activeOption?.uhid);
//     if (medexUser) {
//       // console.log(activeOption, medexUser, "createBookAnAppointment");
//       let customerInfo = {
//         appUserDisplayId: medexUser?.appUserDisplayId,
//         title: medexUser?.appUserInfo?.title,
//         babyOf: medexUser?.appUserInfo?.babyOf,
//         firstName: medexUser?.appUserInfo?.firstName,
//         firstName: medexUser?.appUserInfo?.firstName,
//         middleName: medexUser?.appUserInfo?.middleName,
//         lastName: medexUser?.appUserInfo?.lastName,
//         age: medexUser?.appUserInfo?.age,
//         gender: medexUser?.appUserInfo?.gender,
//         dobInEpoch: medexUser?.appUserInfo?.dobInEpoch,
//         phone: medexUser?.appUserInfo?.mobileNumber,
//         email: medexUser?.appUserInfo?.email,
//         uhid: medexUser?.appUserDisplayId,
//         temporaryAddress: medexUser?.appUserInfo?.temporaryAddress,
//         permanentAddress: medexUser?.appUserInfo?.permanentAddress,
//         fullName: medexUser?.appUserInfo?.fullName,
//         appUserInfo: medexUser?.appUserInfo
//       }
//       // console.log(customerInfo, "customerInfocustomerInfocustomerInfo")
//       let BookAppointment = await appointmentScheduler.updateCustomerDataByBookAppointmentId(capID, customerInfo);
//       setTitleDatavalue('your registered user data is updated to booked appointment');
//       setConfirmationForOverrides(() => true);
//       setShow(() => false);
//       clearLocalStorage();
//       router.push(
//         `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}//customer/${medexUser?.medexUID}`
//       );
//     } else {
//       clearLocalStorage();
//       setShow(() => false);
//     }

//   };
//   const setPatientJSONData = async (uhid: any) => {
//     // setOpen(true);
//     // setAlertForSelectRelation();
//     // debugger;
//     const medexUser = await usersService.getUserByUHID(uhid);
//     // console.log(medexUser, "medexUsermedexUser")
//     // debugger;
//     if (!familyTag) {
//       if (medexUser) {
//         router.push(`/customer/${medexUser.medexUID}`);
//       } else {
//         // debugger;
//         setSelectedUhid(uhid);
//         setNoUserDialog(true);
//       }
//     } else if (medexUser) {
//       setFamilyMemberdata((prev) => ({ ...prev, ...medexUser }));
//       await goBackToDashboard(medexUser);
//       if (familyTag) {
//         // router.push({
//         //   pathname: `/customer/${primaryUser.medexUID}`,
//         //   // param: `${primaryUser.medexUID}`
//         // }, 'customer');
//         router.push(`/customer/${primaryUser?.medexUID}`);
//       }
//     } else {
//       setAlertMessage("User Is Not Registered Yet In Onehub,Kindly Register And Tag Again...!!!");
//       setAlertMessageStatus(true);
//     }
//     setShow(false);
//   };
//   const clearLocalStorage = useCallback(() => {
//     localStorage.removeItem("userPhoneNumber");
//     localStorage.removeItem("userUhid");
//   }, []);

//   const close = () => {
//     setSearchedValue("")
//     setUsersData(() => [])
//     setShowLoader(false)
//     setShow(false);
//     clearLocalStorage();
//   };

//   const closeUserDetailBox = () => {
//     setNoUserFound(false);
//     setQuery(() => "");
//   };

//   const loggedInUser: any = useAppSelector(
//     (state: any) => state.loggedInUserInfo
//   );

//   let getScopes: any = [];

//   getScopes = useAppSelector((state: any) => state?.preferences);
//   const exchangeToken = localStorage.getItem("exchangeToken");

//   useEffect(() => {
//     // setTimeout(() => {
//     //   relationMapping();
//     // }, 1000);
//     setUserDataOnClick(() => { });
//   }, []);
//   useEffect(() => {
//     if (exchangeToken) {
//       relationMapping();
//       getAhllAppScopes();
//     }
//     if (userUhid || capPhoneNumber) {
//       searchingPhoneNumberByCap(userUhid || capPhoneNumber);
//       return;
//     }
//     setUserDataOnClick(() => { });
//   }, [exchangeToken, getScopes?.length, userUhid, capPhoneNumber]);

//   const onKeyDownHandler = (event) => {
//     if (showLoader === false) {
//       capPhoneNumber = searchedValue;
//       if (
//         ["Enter", "Tab"].includes(event.key) ||
//         [13, 9].includes(event.keyCode)
//       ) {
//         if (event.keyCode === 13) {
//           setShowLoader(true);
//           const timeout = setTimeout(() => { searchingHandler() }, 400)
//           return () => clearTimeout(timeout)
//         }
//         event.preventDefault();
//       } else if (
//         event.key === "Escape" ||
//         event.keyCode === 27
//       ) {
//         usersData?.length && setUsersData([]);
//       }
//     }
//   };

//   const dataSearchHandler = (event) => {
//     if (searchedValue) {
//       capPhoneNumber = searchedValue;
//       setUserDataOnClick(() => { });
//       setShowLoader(true);
//       const timeout = setTimeout(() => { searchingHandler() }, 400);
//       event.preventDefault();
//       return () => clearTimeout(timeout);
//     }
//     // if (showLoader === false) {
//     //   if (
//     //     ["Enter", "Tab"].includes(event.key) ||
//     //     [13, 9].includes(event.keyCode)
//     //   ) {
//     //     if (event.keyCode === 13) {

//     //     }
//     //     event.preventDefault();
//     //   } else if (
//     //     event.key === "Escape" ||
//     //     event.keyCode === 27
//     //   ) {
//     //     usersData.length && setUsersData([]);
//     //   }
//     // }
//   }

//   const relationMapping = async () => {
//     const getScopes = await iamService.getPreferenceByPreferenceType(
//       PREFERENCE_TYPES.RELATIONS
//     );
//     // const salutationsPreference = getScopes?.preferenceInfo.salutations;
//     setRelationship(getScopes?.preferenceInfo?.relations);
//   };

//   const getValidMobileNumber = () => { };
//   const getValidUHIDNumber = () => {
//     var regex = /^[a-zA-Z0-9.]*$/;
//     let isValid = regex.test(phnNumber ? phnNumber : null);
//     if (isValid === true) {
//       setNewRegistrationBtn(true);
//       //setTitleDatavalue(`No Data Found Against ${phnNumber}`)
//       //setOpen(true)
//     }
//   };

//   const addnewpatient = async (e: any) => {
//     setShow(false);
//     setUsersData(() => []);
//     var regex = /^\+?[0-9()\-]+(?: [0-9()\-]+)*$/;
//     let isValid = regex.test(phnNumber ? phnNumber : capPhoneNumber);
//     if (isValid === true) {
//       if (registrationType === "newBookAppointment") {
//         router.push({
//           pathname: "/Registrations/registrationDashboard",
//           query: {
//             userPhoneNumber: phnNumber ? phnNumber : capPhoneNumber,
//             registrationType: registrationType,
//             capID: capID
//           },
//         });
//       } else {
//         router.push({
//           pathname: "/Registrations/registrationDashboard",
//           query: {
//             userPhoneNumber: phnNumber ? phnNumber : capPhoneNumber,
//             registrationType: registrationType,
//             capID: capID
//           },
//         });
//       }
//     } else {
//       getValidUHIDNumber();
//     }
//   };

//   const bookAppointments = async (e: any) => {
//     setShow(false);
//     setUsersData(() => []);
//     var regex = /^[0-9]*$/;
//     let isValid = regex.test(phnNumber ? phnNumber : capPhoneNumber);
//     if (isValid === true) {
//       router.push({
//         pathname: "/Registrations/bookAppointments",
//         query: {
//           userPhoneNumber: phnNumber ? phnNumber : capPhoneNumber,
//           registrationType: "newBookAppointment"
//         },
//       });
//     } else {
//       getValidUHIDNumber();
//     }
//   };

//   const bookAppointmentsForExistingUser = async (uhid: any) => {
//     const medexUser = await usersService.getUserByUHID(uhid);
//     // console.log("medexUsermedexUsermedexUser", medexUser)

//     if (medexUser) {
//       router.push({
//         pathname: "/Registrations/bookAppointments",
//         query: {
//           uhid: uhid,
//           registrationType: "newBookAppointment"
//         },
//       });
//       // router.push(`/customer/${medexUser.medexUID}`);
//       setShow(false)
//     } else {
//       getValidUHIDNumber();
//       setShow(false)
//     }
//   };

//   const addnewpatientRelation = async (e: any) => {
//     setShow(false);
//     setUsersData([]);
//     //Router.push(configService.getUsersRegisterAppUrl());
//     // router.push({
//     //   pathname: "/customer",
//     //   param: `${primaryUser.medexUID}`
//     // }, 'custom');

//     router.push(`/customer/${primaryUser?.medexUID}`);
//   };

//   const setRelationshipValue = (e: any) => {
//     setRelation(e.target.value);
//   };

//   const goBackToDashboard = async (familyMember: any) => {
//     //  setShow(false)
//     // debugger;
//     if (relation.length != 0) {
//       if (primaryUser?.medexUID !== familyMember?.medexUID) {
//         const memberExist = await iamService.getFamilyTags(
//           primaryUser?.medexUID
//         );
//         if (memberExist?.data?.familyTag === null) {
//           const familyTag = [];
//           const addFamilyMember = {
//             medexUID: familyMember?.medexUID,
//             appUserDisplayId: familyMember?.appUserDisplayId,
//             fullName:
//               (familyMember?.appUserInfo?.title === undefined
//                 ? " "
//                 : familyMember?.appUserInfo?.title) +
//               " " +
//               (familyMember?.appUserInfo?.firstName === undefined
//                 ? " "
//                 : familyMember?.appUserInfo?.firstName) +
//               " " +
//               (familyMember?.appUserInfo?.middleName === undefined
//                 ? " "
//                 : familyMember?.appUserInfo?.middleName) +
//               " " +
//               (familyMember?.appUserInfo?.lastName === undefined
//                 ? " "
//                 : familyMember?.appUserInfo?.lastName),
//             relation: relation,
//           };
//           familyTag.push(addFamilyMember);
//           let familySchema = {
//             medexUID: primaryUser?.medexUID,
//             appUserDisplayId: primaryUser?.uhId,
//             fullName: primaryUser?.fullName,
//             appUserId: primaryUser?.AppUserId,
//             family: familyTag,
//             mobileNumber:primaryUser?.mobileNumber
//           };
//           const objfamily = await iamService
//             .postFamilyTags({ ...familySchema });
//           if (objfamily) {
//             displayuserDetails();
//           }
//           // setAlertMessage("You Added Family Member Successfully"),
//           // setAlertMessageStatus(true);
//         } else {
//           const familyTag = [...memberExist?.data?.familyTag?.family] || [];

//           let addFamilyMember = {
//             medexUID: familyMember?.medexUID,
//             appUserDisplayId: familyMember?.appUserDisplayId,
//             fullName:
//               (familyMember?.appUserInfo?.title === undefined
//                 ? " "
//                 : familyMember?.appUserInfo?.title) +
//               " " +
//               (familyMember?.appUserInfo?.firstName === undefined
//                 ? " "
//                 : familyMember?.appUserInfo?.firstName) +
//               " " +
//               (familyMember?.appUserInfo?.middleName === undefined
//                 ? " "
//                 : familyMember?.appUserInfo?.middleName) +
//               " " +
//               (familyMember?.appUserInfo?.lastName === undefined
//                 ? " "
//                 : familyMember?.appUserInfo?.lastName),
//             relation: relation,
//           };
//           let objectExistsInArray = false;
//           for (const obj of familyTag) {
//             if (
//               JSON.stringify(obj?.fullName) ===
//               JSON.stringify(addFamilyMember?.fullName)
//             ) {
//               objectExistsInArray = true;
//               break;
//             }
//           }

//           if (objectExistsInArray) {
//             setAlertMessage("Family Member Already Exist"),
//               setAlertMessageStatus(true);
//           } else {
//             familyTag.push(addFamilyMember);

//             let familySchema = {
//               medexUID: primaryUser?.medexUID,
//               appUserDisplayId: primaryUser?.uhId,
//               fullName: primaryUser?.fullName,
//               family: familyTag,
//               mobileNumber:primaryUser?.mobileNumber,
//               appUserId: primaryUser?.AppUserId,

//             };

//             const objfamily = await iamService
//               .postFamilyTags({ ...familySchema });
//             if (objfamily) {
//               displayuserDetails();
//             }
//             // .then(() => displayuserDetails());
//             // console.log("family tagging", objfamily);
//             // setAlertMessage("You Added Family Member Successfully"),
//             // setAlertMessageStatus(true);
//           }
//         }
//       } else {
//         setAlertMessage("You cannot tag yourself");
//         setAlertMessageStatus(true);
//       }
//       setRelation("");
//     } else {
//       setAlertMessage("Please select relation");
//       setAlertMessageStatus(true);
//       return;
//     }
//   };

//   function convertToDDMMYYYY(dob: any) {
//     const parsedDate = moment(dob, [
//       "MMM D, YYYY h:mm A",
//       "ddd MMM DD HH:mm:ss z YYYY",
//     ]);

//     if (parsedDate.isValid()) {
//       return parsedDate.format("DD/MM/YYYY");
//     } else {
//       return dob;
//     }
//   }

//   const UserClickHandler = (activeOption) => {
//     // debugger;
//     setUserDataOnClickState(true);
//     setUserDataOnClick(activeOption)
//   }
//   const regex = new RegExp(/^(?=.*[0-9])[A-Za-z0-9.]+$/);
//   ///^(?=.*[a-zA-Z0-9.])(?=.*[0-9])[A-Za-z0-9]+$/;
//   return (
//     <div>
//       <Transition.Root
//         show={show}
//         as={Fragment}
//         afterLeave={() => setQuery("")}
//         appear
//       >
//         <Dialog as="div" className="relative z-10" onClose={() => close()}>
//           <Transition.Child
//             as={Fragment}
//             enter="ease-out duration-300"
//             enterFrom="opacity-0"
//             enterTo="opacity-100"
//             leave="ease-in duration-200"
//             leaveFrom="opacity-100"
//             leaveTo="opacity-0"
//           >
//             <div className="fixed inset-0 bg-gray-500 bg-opacity-25 transition-opacity" />
//           </Transition.Child>

//           <div className="fixed inset-0 z-10 overflow-y-auto p-4 sm:p-6 md:p-20">
//             <Transition.Child
//               as={Fragment}
//               enter="ease-out duration-300"
//               enterFrom="opacity-0 scale-95"
//               enterTo="opacity-100 scale-100"
//               leave="ease-in duration-200"
//               leaveFrom="opacity-100 scale-100"
//               leaveTo="opacity-0 scale-95"
//             >
//               <Dialog.Panel className="mx-auto max-w-3xl transform divide-y divide-gray-100 overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-black ring-opacity-5 transition-all">
//                 <Combobox>
//                   {({ activeOption }) => (
//                     <>
//                       <div className="relative flex items-center">
//                         <Combobox.Input
//                           className="h-12 w-full border-0 bg-transparent pl-11 pr-4 text-gray-800 placeholder-gray-400 focus:ring-0 sm:text-sm"
//                           placeholder="Enter Mobile Number or UHID of the Customer"
//                           maxLength={30}
//                           value={searchedValue ? searchedValue : userUhid ? userUhid : undefined}
//                           onChange={(event) => {
//                             // setShowLoader(true);
//                             setUsersData([]);
//                             setSearchedValue(event?.target?.value?.toUpperCase());
//                             setUserDataOnClick(() => { });
//                             setDataFound(() => true);
//                             setUserDataOnClickState(false);
//                           }}
//                           onKeyDown={(e) => onKeyDownHandler(e)}
//                         />
//                         <button
//                           className="absolute right-10 h-8 w-8 flex items-center justify-center text-gray-400"
//                           onClick={(e) => {
//                             setUsersData([]);
//                             setDataFound(() => true);
//                             setUserDataOnClick(() => { });
//                             setUserDataOnClickState(false);
//                             dataSearchHandler(e);
//                           }}
//                           aria-label="Search"
//                         >
//                           <SearchIcon
//                             className="h-5 w-5"
//                             aria-hidden="true"
//                           />
//                         </button>
//                       </div>
//                       {showLoader && (
//                         <div role="status" style={{ 'marginLeft': '20px', 'marginBottom': '4px' }}>
//                           <svg aria-hidden="true" className="inline w-6 h-6 text-gray-200 animate-spin dark:text-gray-600 fill-green-500" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
//                             <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
//                             <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
//                           </svg>
//                           <span className="sr-only">Loading...</span>
//                         </div>
//                       )}
//                       {(query !== "" || usersData?.length > 0) && !showLoader &&
//                         (oneHubUserPreferences?.preferenceInfo.home.config
//                           .isSearchEnable ? (
//                           <Combobox.Options
//                             as="div"
//                             static
//                             hold
//                             className="flex divide-x divide-gray-100 justify-center"
//                           >
//                             <div className="">
//                               <div
//                                 className=
//                                 {classNames(
//                                   "max-h-65 min-w-0 w-80 ml-2 flex-auto scroll-py-4 overflow-y-auto overscroll-none pr-4 py-4 -ml-10",
//                                   activeOption && "sm:h-96"
//                                 )}
//                               >
//                                 {/* {query === '' && (
//                             <h2 className="mt-2 mb-4 text-xs font-semibold text-gray-500">Recent searches</h2>
//                           )} */}
//                                 <div className="mx-2 ml-8 text-sm text-gray-700 ">
//                                   {(query === "" ? [] : usersData)?.map(
//                                     (person) => (
//                                       <Combobox.Option
//                                         as="div"
//                                         key={person.uhid}
//                                         onClick={(e) => { e.preventDefault(), UserClickHandler(activeOption) }}
//                                         value={person}
//                                         className={({ active }) =>
//                                           classNames(
//                                             "flex cursor-default select-none items-center rounded-md p-2",
//                                             (active && userDataOnClick?.uhid !== person?.uhid) &&
//                                             "bg-secondary-200 hover:text-base hover:text-black text-secondary-700",
//                                             userDataOnClick?.uhid === person?.uhid && "bg-primary-100" //"bg-[#bbf7d0]"
//                                           )
//                                         }
//                                       >
//                                         {({ active }) => (
//                                           <>
//                                             <img
//                                               src={
//                                                 person?.dp
//                                                   ? person?.dp
//                                                   : "../images/df.png"
//                                               }
//                                               width="30px"
//                                               height="30px"
//                                               alt="22"
//                                               className="h-6 w-6 flex-none rounded-full"
//                                             />
//                                             <span className="ml-3 flex-auto break-all text-blue-800 text-base">
//                                               {utilService.getDisplayName(
//                                                 person?.title,
//                                                 person?.fullName,
//                                                 person?.firstName,
//                                                 person?.middleName,
//                                                 person?.lastName,
//                                                 person?.babyOf
//                                               )}
//                                             </span>
//                                             {active && (
//                                               <ChevronRightIcon
//                                                 className="ml-3 h-5 w-5 flex-none text-gray-400"
//                                                 aria-hidden="true"
//                                               />
//                                             )}
//                                           </>
//                                         )}
//                                       </Combobox.Option>
//                                     )
//                                   )}
//                                 </div>
//                               </div>

//                               {usersData?.length > 0 &&
//                                 searchByUHID === false ? (
//                                 <>
//                                   {familyTag ? (
//                                     ""
//                                   ) : (
//                                     <div className="min-w-10 px-14 mb-5">
//                                       {oneHubUserPreferences?.preferenceInfo
//                                         .customerDashboard.config
//                                         .isRegisterNewPatientEnable ? (
//                                         <>
//                                           <button
//                                             type="button"
//                                             disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
//                                             onClick={addnewpatient}
//                                             className="w-full mt-6 inline-flex items-center px-2 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                                           >
//                                             <svg
//                                               className="-ml-1 mr-2 ml-5 h-5 w-5"
//                                               x-description="Heroicon name: solid/plus"
//                                               xmlns="http://www.w3.org/2000/svg"
//                                               viewBox="0 0 20 20"
//                                               fill="currentColor"
//                                               aria-hidden="true"
//                                             >
//                                               <path
//                                                 fillRule="evenodd"
//                                                 d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
//                                                 clipRule="evenodd"
//                                               ></path>
//                                             </svg>
//                                             Register New Customer
//                                           </button>
//                                           {
//                                             oneHubUserPreferences?.preferenceInfo
//                                               .customerDashboard.config
//                                               .isBookNewAppointmentEnable ?
//                                               <button
//                                                 type="button"
//                                                 disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
//                                                 onClick={bookAppointments}
//                                                 className="w-full mt-3 rounded-md border border-transparent bg-primary-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2">
//                                                 Book New Appointment
//                                               </button> : null
//                                           }

//                                         </>
//                                       ) : null}
//                                     </div>
//                                   )}
//                                 </>
//                               ) : (
//                                 ""
//                               )}

//                               {dataFound === false &&
//                                 usersData?.length === 0
//                                 // &&
//                                 //  searchedValue?.length === 10 &&
//                                 // !isNaN(searchedValue)
//                                 ? (
//                                   <div>
//                                     <div className="bg-white px-2 rounded-lg mb-5 ">
//                                       <div className="text-center">
//                                         No Details Found With Given Search Criteria
//                                         <div className="mt-6">
//                                           {familyTag ? (
//                                             <select
//                                               required
//                                               defaultValue=""
//                                               onChange={setRelationshipValue}
//                                               className="max-w-sm mb-5 focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                                             >
//                                               <option disabled hidden value="">
//                                                 Relation
//                                               </option>
//                                               {relationship
//                                                 ?.sort()
//                                                 ?.map(
//                                                   (relation: any, index: any) => (
//                                                     <option
//                                                       key={index}
//                                                       value={relation}
//                                                     >
//                                                       {relation}
//                                                     </option>
//                                                   )
//                                                 )}
//                                             </select>
//                                           ) : null}
//                                           {familyTag ? (
//                                             oneHubUserPreferences?.preferenceInfo
//                                               .customerDashboard.config
//                                               .isRegisterNewPatientEnable ? (
//                                               <>
//                                                 <button
//                                                   type="button"
//                                                   onClick={(e) => {
//                                                     router.push({
//                                                       pathname:
//                                                         "/Registrations/registrationDashboard",
//                                                       query: {
//                                                         userPhoneNumber: phnNumber,
//                                                         relation: relation,
//                                                         medexUID:
//                                                           primaryUser.medexUID,
//                                                         registrationType:
//                                                           registrationType,
//                                                       },
//                                                     });
//                                                     addnewpatientRelation;
//                                                   }}
//                                                   className="inline-flex items-center px-2 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                                                 >
//                                                   <svg
//                                                     className="-ml-1 mr-2 h-5 w-5"
//                                                     x-description="Heroicon name: solid/plus"
//                                                     xmlns="http://www.w3.org/2000/svg"
//                                                     viewBox="0 0 20 20"
//                                                     fill="currentColor"
//                                                     aria-hidden="true"
//                                                   >
//                                                     <path
//                                                       fillRule="evenodd"
//                                                       d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
//                                                       clipRule="evenodd"
//                                                     ></path>
//                                                   </svg>
//                                                   Register New Customer
//                                                 </button>
//                                               </>
//                                             ) : null
//                                           ) : oneHubUserPreferences
//                                             ?.preferenceInfo.customerDashboard
//                                             .config
//                                             .isRegisterNewPatientEnable ? (
//                                             <>
//                                               <button
//                                                 type="button"
//                                                 onClick={addnewpatient}
//                                                 className="inline-flex items-center px-2 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                                               >
//                                                 <svg
//                                                   className="-ml-1 mr-2 ml-5 h-5 w-5"
//                                                   x-description="Heroicon name: solid/plus"
//                                                   xmlns="http://www.w3.org/2000/svg"
//                                                   viewBox="0 0 20 20"
//                                                   fill="currentColor"
//                                                   aria-hidden="true"
//                                                 >
//                                                   <path
//                                                     fillRule="evenodd"
//                                                     d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
//                                                     clipRule="evenodd"
//                                                   ></path>
//                                                 </svg>
//                                                 Register New Customer
//                                               </button>
//                                               {
//                                                 oneHubUserPreferences?.preferenceInfo
//                                                   .customerDashboard.config
//                                                   .isBookNewAppointmentEnable ?
//                                                   <button
//                                                     type="button"
//                                                     onClick={bookAppointments}
//                                                     className="w-full mt-3 rounded-md border border-transparent bg-primary-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2">

//                                                     Book New Appointment
//                                                   </button> : null
//                                               }

//                                             </>
//                                           ) : null}
//                                         </div>
//                                       </div>
//                                     </div>
//                                   </div>
//                                 ) : (
//                                   ""
//                                 )}
//                             </div>

//                             {usersData?.length > 0 && (
//                               <>
//                                 <div className="hidden text-secondary-700  hover:text-black h-full w-1/2 flex-none flex-col divide-y divide-gray-100 overflow-y-auto sm:flex">
//                                   <div className="flex-none p-6 text-center bg-primary-100 text-blue-800">
//                                     {userDataOnClick ? "Selected Patient Details" : "Please Select Patient"}
//                                   </div>
//                                   <div className="flex-none p-6 text-center">
//                                     <img
//                                       src={
//                                         userDataOnClick?.dp
//                                           ? userDataOnClick?.dp
//                                           : "../images/df.png"
//                                       }
//                                       width="40px"
//                                       height="40px"
//                                       alt=""
//                                       className="mx-auto h-16 w-16 rounded-full"
//                                     />{" "}
//                                     <applet></applet>
//                                     <h2 className="mt-3 font-semibold text-gray-900">
//                                       {utilService.getDisplayName(
//                                         userDataOnClick?.title,
//                                         userDataOnClick?.fullName,
//                                         userDataOnClick?.firstName,
//                                         userDataOnClick?.middleName,
//                                         userDataOnClick?.lastName,
//                                         userDataOnClick?.babyOf
//                                       )}
//                                     </h2>
//                                     <p className="text-sm leading-6 text-gray-500">
//                                       {userDataOnClick?.role}
//                                     </p>
//                                   </div>
//                                   <div className="flex flex-auto flex-col justify-between p-6">
//                                     <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm text-gray-700 lg:mb-20">
//                                       <dt className="col-end-1 font-semibold text-gray-900">
//                                         D.O.B
//                                       </dt>
//                                       <dd className="truncate">
//                                         {userDataOnClick?.ahllDobInEpoch
//                                           ? moment(
//                                             userDataOnClick?.ahllDobInEpoch * 1000
//                                           ).format("DD/MM/YYYY")
//                                           : convertToDDMMYYYY(userDataOnClick?.dob)}
//                                       </dd>
//                                       <dt className="col-end-1 font-semibold text-gray-900">
//                                         Phone
//                                       </dt>
//                                       <dd>{userDataOnClick?.mobileNumber}</dd>
//                                       <dt className="col-end-1 font-semibold text-gray-900">
//                                         Email
//                                       </dt>
//                                       <dd className="truncate">
//                                         <a
//                                           href={`mailto:${userDataOnClick?.appUserInfo?.email}`}
//                                           className="text-primary-600 underline"
//                                         >
//                                           {userDataOnClick?.email}
//                                         </a>
//                                       </dd>
//                                       <dt className="col-end-1 font-semibold text-gray-900">
//                                         UHID
//                                       </dt>
//                                       <dd>{userDataOnClick?.uhid}</dd>
//                                       {familyTag ? (
//                                         <>
//                                           <dt className="col-end-1 font-semibold text-gray-900">
//                                             Relation
//                                           </dt>
//                                           <dd>
//                                             <select
//                                               required
//                                               onChange={setValueForRelation}
//                                               className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                                             >
//                                               <option>SELECT</option>
//                                               {relationship
//                                                 ?.sort()
//                                                 ?.map(
//                                                   (relation: any, index: any) => (
//                                                     <option
//                                                       key={index}
//                                                       value={relation}
//                                                     >
//                                                       {relation}
//                                                     </option>
//                                                   )
//                                                 )}
//                                             </select>
//                                           </dd>
//                                         </>
//                                       ) : null}{" "}
//                                     </dl>
//                                     {!familyTag &&
//                                       (
//                                         (!userUhid || !capPhoneNumber) &&
//                                         !registrationType
//                                       ) ? (
//                                       <>
//                                         {
//                                           userDataOnClick ? <>
//                                             {
//                                               registrationType === "newBookAppointment" ? null :
//                                                 <button
//                                                   type="button"
//                                                   className="w-full rounded-md border border-transparent bg-primary-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
//                                                   disabled={!regex.test(userDataOnClick?.uhid)}

//                                                   onClick={(e) => {
//                                                     setPatientJSONData(userDataOnClick?.uhid);
//                                                     setShow(false);
//                                                     setUsersData(() => []);
//                                                     setSearchedValue("");
//                                                   }}
//                                                 >
//                                                   View Profile
//                                                 </button>
//                                             }
//                                             {
//                                               registrationType === "newBookAppointment" || registrationType === "capAppointment" ? null :
//                                                 oneHubUserPreferences?.preferenceInfo
//                                                   .customerDashboard.config
//                                                   .isBookNewAppointmentEnable ?
//                                                   <button
//                                                     type="button"
//                                                     disabled={!regex.test(userDataOnClick?.uhid) || facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}

//                                                     onClick={() => bookAppointmentsForExistingUser(userDataOnClick?.uhid)}
//                                                     className="w-full mt-3 rounded-md border border-transparent bg-primary-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
//                                                   >
//                                                     Book Appointment
//                                                   </button> : null
//                                             }
//                                           </> : null
//                                         }

//                                       </>
//                                     ) : null}
//                                     {familyTag ? (
//                                       oneHubUserPreferences?.preferenceInfo
//                                         .customerDashboard.config
//                                         .isTagFamilyMemberEnable ? (
//                                         <button
//                                           type="button"
//                                           className="mt-2 w-full rounded-md border border-transparent bg-primary-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
//                                           onClick={(e) => {
//                                             setPatientJSONData(
//                                               userDataOnClick?.uhid
//                                             );
//                                           }}
//                                         >
//                                           Tag Family
//                                         </button>
//                                       ) : null
//                                     ) : null}
//                                     {!familyTag &&
//                                       // (userUhid || capPhoneNumber) &&
//                                       registrationType === "capAppointment" && userDataOnClick ? (
//                                       <button
//                                         type="button"
//                                         disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
//                                         className="mt-2 w-full rounded-md border border-transparent bg-primary-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
//                                         onClick={(e) => {
//                                           if (userDataOnClick) {
//                                             createCapAppointment(userDataOnClick);
//                                             setShow(false);
//                                             setUsersData(() => []);
//                                             setSearchedValue("")
//                                             clearLocalStorage()
//                                           } else {
//                                             setAlertMessage('Please Select User');
//                                             setAlertMessageStatus(true);
//                                             e.preventDefault();
//                                           }

//                                         }}
//                                       >
//                                         Place Order
//                                       </button>
//                                     ) : null}
//                                     {!familyTag &&
//                                       registrationType === "newBookAppointment" ? (
//                                       <button
//                                         type="button"
//                                         className="mt-2 w-full rounded-md border border-transparent bg-primary-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
//                                         onClick={() => { setActiveOptionState(userDataOnClick); setOpenAlert(() => true) }}

//                                       >
//                                         Choose User
//                                       </button>
//                                     ) : null}
//                                   </div>
//                                 </div>
//                               </>

//                             )}
//                           </Combobox.Options>
//                         ) : (
//                           <div>not autorized</div>
//                         ))}

//                       {/* {query !== '' && filteredPeople.length === 0 && (
//                       <div className="py-14 px-6 text-center text-sm sm:px-14">
//                         <UsersIcon className="mx-auto h-6 w-6 text-gray-400" aria-hidden="true" />
//                         <p className="mt-4 font-semibold text-gray-900">No people found</p>
//                         <p className="mt-2 text-gray-500">
//                           We couldn’t find anything with that term. Please try again.
//                         </p>
//                       </div>
//                     )} */}
//                     </>
//                   )}
//                 </Combobox>
//               </Dialog.Panel>
//             </Transition.Child>
//           </div>
//         </Dialog>
//       </Transition.Root>
//       <Transition.Root show={noUserDialog} as={Fragment}>
//         <Dialog as="div" className="relative z-10" onClose={setNoUserDialog}>
//           <Transition.Child
//             as={Fragment}
//             enter="ease-out duration-300"
//             enterFrom="opacity-0"
//             enterTo="opacity-100"
//             leave="ease-in duration-200"
//             leaveFrom="opacity-100"
//             leaveTo="opacity-0"
//           >
//             <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
//           </Transition.Child>

//           <div className="fixed z-10 inset-0 overflow-y-auto">
//             <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
//               <Transition.Child
//                 as={Fragment}
//                 enter="ease-out duration-300"
//                 enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//                 enterTo="opacity-100 translate-y-0 sm:scale-100"
//                 leave="ease-in duration-200"
//                 leaveFrom="opacity-100 translate-y-0 sm:scale-100"
//                 leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//               >
//                 <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:max-w-sm sm:w-full-96 sm:p-6">
//                   <div>
//                     <div className="mt-3 text-center ">
//                       <Dialog.Title
//                         as="h3"
//                         className="text-lg leading-6 font-medium text-gray-900"
//                       >
//                         Patient Details Not Found
//                       </Dialog.Title>
//                       <div className="mt-2">
//                         <p className="text-sm text-gray-500">
//                           Patient is not registered in AHLL
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                   <div className="mt-5 sm:mt-6">
//                     {oneHubUserPreferences?.preferenceInfo.customerDashboard
//                       .config.isRegisterNewPatientEnable ? (
//                       <>
//                         <button
//                           type="button"
//                           disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
//                           className="inline-flex justify-center w-80 rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:text-sm"
//                           onClick={() => {
//                             setNoUserDialog(false);
//                             localStorage.setItem("UserUhid", userDataOnClick?.uhid, selectedUhid);
//                             let newURL: any;
//                             registrationType === "capAppointment" ?
//                               newURL = `${window.location.origin}/Registrations/registrationDashboard?prismUHId=${userDataOnClick?.uhid}&editStatus=true&comingFromPrism=true&registrationType=CAP&capID=${capID}` :
//                               newURL = `${window.location.origin}/Registrations/registrationDashboard?prismUHId=${userDataOnClick?.uhid}&editStatus=true&comingFromPrism=true`;
//                             window.location.replace(newURL);
//                             // router.push({
//                             //   pathname: "/Registrations/registrationDashboard",
//                             //   query: { prismUHId: selectedUhid,
//                             //     editStatus: true,
//                             //     comingFromPrism: true}
//                             // });
//                           }}
//                         >
//                           Register New Customer
//                         </button>
//                         {/* <button
//                           type="button"
//                           onClick={bookAppointments}
//                           className="w-full mt-3 rounded-md border border-transparent bg-primary-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2">
//                           Book Appointment 4
//                         </button> */}
//                       </>
//                     ) : null}
//                   </div>
//                 </Dialog.Panel>
//               </Transition.Child>
//             </div>
//           </div>
//         </Dialog>
//       </Transition.Root>
//       {noUserFound ? (
//         <Transition.Root show={noUserFound} as={Fragment}>
//           <Dialog
//             as="div"
//             className="relative z-10"
//             onClose={() => closeUserDetailBox()}
//           >
//             <Transition.Child
//               as={Fragment}
//               enter="ease-out duration-300"
//               enterFrom="opacity-0"
//               enterTo="opacity-100"
//               leave="ease-in duration-200"
//               leaveFrom="opacity-100"
//               leaveTo="opacity-0"
//             >
//               <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
//             </Transition.Child>

//             <div className="fixed z-10 inset-0 overflow-y-auto">
//               <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
//                 <Transition.Child
//                   as={Fragment}
//                   enter="ease-out duration-300"
//                   enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//                   enterTo="opacity-100 translate-y-0 sm:scale-100"
//                   leave="ease-in duration-200"
//                   leaveFrom="opacity-100 translate-y-0 sm:scale-100"
//                   leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//                 >
//                   <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:max-w-sm sm:w-full-96 sm:p-6">
//                     <div>
//                       <div className="mt-3 text-center ">
//                         <Dialog.Title
//                           as="h3"
//                           className="text-lg leading-6 font-medium text-gray-900"
//                         >
//                           Patient Details Not Found
//                         </Dialog.Title>
//                         <div className="mt-2">
//                           <p className="text-sm text-gray-500">
//                             Patient is not registered in AHLL
//                           </p>
//                         </div>
//                       </div>
//                     </div>
//                     <div className="mt-5 sm:mt-6">
//                       {oneHubUserPreferences?.preferenceInfo.customerDashboard
//                         .config.isRegisterNewPatientEnable ? (
//                         <>
//                           <button
//                             type="button"
//                             disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
//                             className="inline-flex justify-center w-80 rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:text-sm"
//                             onClick={() => {
//                               setNoUserFound(false);
//                               let newURL: any;
//                               registrationType === "capAppointment" ?
//                                 newURL = `${window.location.origin}/Registrations/registrationDashboard?prismUHId=${userDataOnClick?.uhid}&editStatus=true&comingFromPrism=true&registrationType=CAP&capID=${capID}` :
//                                 newURL = `${window.location.origin}/Registrations/registrationDashboard?prismUHId=${userDataOnClick?.uhid}&editStatus=true&comingFromPrism=true`;
//                               window.location.replace(newURL);
//                             }}
//                           >
//                             Register New Customer
//                           </button>
//                           {/* <button
//                             type="button"
//                             onClick={bookAppointments}
//                             className="w-full mt-3 rounded-md border border-transparent bg-primary-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2">
//                             Book Appointment 5
//                           </button> */}
//                         </>
//                       ) : null}
//                     </div>
//                   </Dialog.Panel>
//                 </Transition.Child>
//               </div>
//             </div>
//           </Dialog>
//         </Transition.Root>
//       ) : null}
//       <AlertMesseages
//         open={alertMessageStatus}
//         setOpen={setAlertMessageStatus}
//         message={alertMessage}
//       />
//       <GoBackPopUp open={openAlert} setOpen={setOpenAlert} activeOption={activeOptionState} createBookAnAppointment={createBookAnAppointment} contentMessage={"Are you want to replace with registration data"} />
//       <DailogBox
//         open={confirmationForOverrides}
//         setOpen={setConfirmationForOverrides}
//         titleDataValue={titleDataValue}
//       />
//     </div>
//   );
// };
// export default SearchCommandPalette;

import { useState } from "react";
import { Avatar, Button, Divider, Input, List, message, Modal, Spin } from "antd";
import { SearchIcon, UserCircleIcon } from "lucide-react";
import { isValidPhoneNumber } from "libphonenumber-js";

import { formatUnixToDDMMYYYY } from "../../utilities/commons";
import usersService from "../../services/users.service";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import EmptyIcon from "../../public/icons/undraw_no-data.svg";

const { Search } = Input;
const SearchCommandPalette = (props: any) => {
  const {
    show,
    setShow,
    setSearchField,
    familyTag,
    setFamilyTag,
    primaryUser,
    displayuserDetails,
    phoneNumber,
    noUserFound,
    setNoUserFound,
    registrationType,
    capAppointmentData,
    convertToOrder,
    capID,
    bookAppointmentId,
    bookAppointmentData,
  } = props;
  // state variables
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [showLoader, setShowLoader] = useState<boolean>(false);
  const [usersData, setUsersData] = useState<any[]>([]);
  const [searchedValue, setSearchedValue] = useState<any>(null);
  const [activeCustomer, setActiveCustomer] = useState<any>(null);
  const [patientJSONData, setPatientJSONData] = useState<any>(null);
  const userUhid = localStorage.getItem("userUhid");

  function close() {
    setSearchedValue(null);
    setUsersData(() => []);
    setShowLoader(false);
    setShow(false);
    localStorage.removeItem("userPhoneNumber");
    localStorage.removeItem("userUhid");
  }

  function handleInputChange(e: any) {
    setUsersData([]);
    setSearchedValue(e?.target?.value?.toUpperCase());
  }

  async function onKeyDownHandler(e: any) {
    let value: any = searchedValue?.trim();
    if (!value || value.length === 0) {
      message.error("Invalid Mobile Number or UHID of the Customer.", 2);
      return;
    }

    setShowLoader(true);

    try {
      // Regex → Not only digits and at least 10 chars (UHID-like)
      const uhidRegex = /^(?!\d+$).{10,}$/;

      if (uhidRegex.test(value)) {
        const users: any = await usersService.getUserByUHID(value);
        setUsersData(users);
        setShowLoader(false);
        return;
      }
      let phoneNum: any = value
      if (!value.startsWith("+") && /^\d+$/.test(value)) {
        phoneNum = `+91${value}`;
      }
      // Check for valid international phone number
      if (isValidPhoneNumber(`${phoneNum}`)) {
        const users: any = await usersService.searchUserByPhoneNumber(
          value,
          loggedInUser.decodedTokenInfo.facility.facilityId
        );
        setUsersData(users);
        setShowLoader(false);
        return;
      }

      // If neither condition matched
      message.error("Invalid Mobile Number or UHID of the Customer.", 2);
    } catch (error) {
      console.error(error);
      message.error("Error fetching user details.", 2);
    } finally {
      setShowLoader(false);
    }
  }

  return (
    <>
      <Modal
      title="Search for Customer"
      open={show}
      onCancel={() => setShow(false)}
      className="p-0 w-3/5"
      footer={null}
    >
      <Divider className="w-full mt-0 mb-4" />
      <Search
        allowClear
        suffix={<SearchIcon width={18} height={18} />}
        value={searchedValue}
        onChange={(e: any) => handleInputChange(e)}
        onSearch={(e: any) => onKeyDownHandler(e)}
        className="rounded-md border-gray-200 w-full h-8 text-sm"
        placeholder="Search for Customer by UHID or Mobile Number"
        maxLength={10}
      />
      {usersData.length === 0 ? (
        <div className="flex flex-col justify-center items-center gap-2">
          <EmptyIcon width={120} height={120} />
          <div className="flex text-base flex-col">
            <span className="text-gray-900 font-semibold">Patient Details Not Found</span>
            <span className="text-sm text-gray-600">Patient is not registered in AHLL</span>
          </div>
          <Button className="bg-[#0A91B1] text-white border-[#0A91B1]">
            Register New Customer
          </Button>
        </div>
      ) : (
        <>
          {showLoader ? (
            <Spin className="flex justify-center items-center mt-4" />
          ) : (
            <>
              {usersData ? (
                usersData.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4 mt-4">
                    <div className="flex flex-col gap-2">
                      <List
                        id="customersList"
                        bordered
                        style={{ height: 300, overflow: "auto" }}
                        header={
                          <div className="text-base font-semibold">
                            Customers
                          </div>
                        }
                        footer=""
                        itemLayout="horizontal"
                        dataSource={usersData}
                        renderItem={(userInfo: any) => (
                          <List.Item
                            actions={[
                              <a
                                className="text-blue-400"
                                onClick={() =>
                                  setPatientJSONData(userInfo.uhid)
                                }
                                key="list-loadmore-edit"
                              >
                                View Profile
                              </a>,
                              <a
                                className="text-green-400"
                                key="list-loadmore-more"
                              >
                                Book Appointment
                              </a>,
                            ]}
                            onClick={() => setActiveCustomer(userInfo)}
                          >
                            <List.Item.Meta
                              avatar={
                                userInfo.dp && userInfo.dp.length > 0 ? (
                                  <Avatar
                                    size={48}
                                    className="bg-white"
                                    src={userInfo.dp}
                                  />
                                ) : (
                                  <Avatar
                                    size={48}
                                    className="bg-white"
                                    icon={
                                      <UserCircleIcon
                                        width={48}
                                        height={48}
                                        color="#111827"
                                      />
                                    }
                                  />
                                )
                              }
                              title={
                                <div className="text-base">
                                  {userInfo.fullName
                                    ? userInfo.fullName
                                    : userInfo.firstName +
                                      " " +
                                      userInfo.lastName}
                                </div>
                              }
                              description={`${userInfo.uhid} | ${
                                userInfo.gender
                              } | ${userInfo.email ? userInfo.email : "--"} | ${
                                userInfo.ahllDobInEpoch
                                  ? formatUnixToDDMMYYYY(
                                      userInfo.ahllDobInEpoch
                                    )
                                  : "--"
                              }`}
                            />
                          </List.Item>
                        )}
                      ></List>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col justify-center items-center">
                    <EmptyIcon />
                    <span>No Users Found</span>
                  </div>
                )
              ) : (
                <></>
              )}
            </>
          )}
        </>
      )}
    </Modal>
    </>
  );
};

export default SearchCommandPalette;
