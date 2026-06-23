// import { ClipboardListIcon, PaperClipIcon } from "@heroicons/react/outline";

// import { useRouter } from "next/router";
// import React, { Fragment, useEffect, useState } from "react";
// import "react-tabs/style/react-tabs.css";

// import {
//   MedexOrderType,
//   medexOrderTypeDisplayName,
//   MedexUserAccess,
//   patientActionButtonTitles,
//   patientActionButtonTypes,
// } from "../../models/MedexOrder";
// import Openorders from "../registration/Openorders";
// import { useAppSelector } from "../../redux/hooks";
// import DepositPanel from "../../components/Deposits/DepositPanel";
// import CustomerWalletHistory from "../../components/Billing/CustomerWalletHistory";
// import { dobInEpochToAge, calculateAge, calculateAgeByDOB } from "../../utilities/commons";
// import { MedexUser, PatientTypeTags } from "../../models/medexUser";
// import ordersService from "../../services/orders.service";
// import usersService from "../../services/users.service";
// import sponsorsService from "../../services/sponsors.service";
// import iamService from "../../services/iam.service";
// import { PREFERENCE_TYPES } from "../../constants";
// import Reports from "../../components/Billing/Reports";
// import SearchCommandPalette from "../../components/Home/SearchCommandPalette";
// import CustomerFeedbackSlider from "../../components/CustomerDashboard/CustomerFeedbackSlider";
// import { darkButtonStyle } from "@novu/shared";
// import { dateNew } from "../../components/Billing/ReUsableFunctions";
// import Wallet from "../../components/wallet/wallet";
// import loyaltyPointsService from '../../services/loyaltyPoints.service';
// import GenericDocs from "../../components/Billing/GenericDocs";
// import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
// import patientDepositService from "../../services/patientDeposit.service";
// import utilService from "../../components/Utility/util_service";
// import skuservice from "../../services/sku.service";
// import CustomerAppointments from "../../components/Appointments/CustomerAppointments";
// import AlertMesseages from "../../components/Billing/AlertMesseages";
// import CapAppointments from "../../components/Leads/CapAppointments";
// import Model from "../../components/Billing/model";
// // import PatientDeposit from "../../components/Billing/PatientDeposit";
// // import PatientDepositHistory from "../../components/Billing/PatientDepositHistory";
// class TabNames {
//   static CUSTOMER_DETAILS = "Customer Details";
//   static ORDERS = "Orders";
//   static DEPOSITS = "Deposits";
//   static Wallet = "Wallet";
//   static Appointments = "Appointments";
//   static Reports = "Reports";
//   static GenericDocuments = "Generic Documents";
//   static CAPLeads = "CAP Appointments";
//   // static PatientDeposit = "Patient Deposit";
// }

// export default function MedexUid() {
//   const [Otype, SetOtype] = useState("");
//   const [AppUserId, SetAppUserId] = useState<string>();
//   const [medexUID, SetMedexUID] = useState<any>();
//   const [AppUserDisplayId, SetAppUserDisplayId] = useState<string>();
//   const [PTitle, SetPTitle] = useState<any>();
//   const [name, setName] = useState<string>();
//   const [FName, SetFname] = useState<string>();
//   const [FullName, SetFullname] = useState<string>();
//   const [MName, SetMname] = useState<string>();
//   const [LName, SetLname] = useState<string>();
//   const [Dob, SetDob] = useState<any>();
//   const [Age, SetAge] = useState<any>();
//   const [Months, SetMonths] = useState<string>();
//   const [Gender, SetGender] = useState<string>();
//   const [Mnumber, SetMnumber] = useState<string>('');
//   const [Altnumber, SetAltnumber] = useState<string>();
//   const [Kinname, SetKinname] = useState<string>();
//   const [Kinrelation, SetKinrelation] = useState<string>();
//   const [kinaddress, SetKinadd] = useState<string>("");
//   const [kinphno, SetKinpno] = useState<string>("");
//   const [Address, SetAddress] = useState<string>();
//   const [Area, SetArea] = useState<string>();
//   const [Pincode, SetPincode] = useState<string>("");
//   const [City, SetCity] = useState<string>();
//   const [State, SetState] = useState<string>();
//   const [Country, SetCountry] = useState<string>();
//   const [Bloodgroup, SetBloodgroup] = useState<string>();
//   const [Mstatus, SetMstatus] = useState<string>();
//   const [Religion, SetReligion] = useState<string>();
//   const [attcheddoc, SetDocattach] = useState<string>("");
//   const [membertype, SetMembershiptype] = useState<string>("");
//   const [DpPhoto, SetDpPhoto] = useState<string>("");
//   const [Lang, SetLanguage] = useState<string>();
//   const [Emailid, SetEmailid] = useState<string>();
//   const [LocationData, setLocationData] = useState([]);
//   const [PincodeData, setPincodeData] = useState([]);
//   // const [showPatientDeposit, setShowPatientDeposit] = useState(false);
//   // const [customerType, setCustomerType] = useState<any>()
//   const [Prisamuhid, SetPrisamuhid] = useState("");
//   const [getFlowType, setGetFlowType] = useState("");
//   const loggedInUser: any = useAppSelector(
//     (state: any) => state.loggedInUserInfo
//   );
//   // const [fdeFeedback, setFdeFeedback] = useState<any>();
//   const [alertMessageStatus, setAlertMessageStatus] = useState(false);
//   const [alertMessage, setAlertMessage] = useState("");
//   //router check
//   const routerNew = useRouter();
//   routerNew.query?.showPackage;
//   const [openModal, setOpenModal] = useState(false);
//   let getScopes: any = [];

//   getScopes = useAppSelector(
//     (state: any) => state?.preferences
//   );

//   // Tabs
//   const [tabs, setTabs] = useState<any>([
//     {
//       name: TabNames.CUSTOMER_DETAILS,
//       href: "#",
//       current: true,
//       isActive: false,
//       value: "isCustomerDetailsEnable"
//     },
//     { name: TabNames.ORDERS, href: "#", current: false, isActive: false, value: "isCustomerOrdersEnable" },
//     { name: TabNames.DEPOSITS, href: "#", current: false, isActive: false, value: "isCustomerDepositsEnable" },
//     // { name: TabNames.Wallet, href: '#', current: false },
//     { name: TabNames.Appointments, href: "#", current: false, isActive: false, value: "isCustomerAppointmentsEnable" },
//     { name: TabNames.Reports, href: "#", current: false, isActive: false, value: "isCustomerReportsEnable" },
//     { name: TabNames.GenericDocuments, href: "#", current: false, isActive: true, value: "isCustomerGenericDocumentsEnable" },
//     { name: TabNames.CAPLeads, href: "#", current: false, isActive: true, value: "isCustomerCAPLeadsEnable" },
//   ]);
//   const [loyaltyPoints, setLoyaltyPoints] = useState({ loyaltyPoints: 0, tier: "", businessUnit: "", storeCode: "", isActive: false });
//   const [medexUser, setMedexUser] = useState<any>();
//   const patientNumber = medexUser?.appUserInfo?.mobileNumber;

//   // corporate

//   const [Corpempname, SetCorpempname] = useState<any>("");
//   const [Corpempid, SetCorpempid] = useState<any>("");
//   const [Corpemptype, SetCorpemptype] = useState<any>("");
//   const [CorpempFile, setcorpempFile] = useState<any>("");
//   const [isFilePicked1, setIsSelected1] = useState<any>("false");
//   const [corporateInfo, SetCorporateInfo] = useState([]);
//   const [Corpempupload, setCorpempupload] = useState<any>([]);
//   const [patientData, setPatientData] = useState([]);
//   const [preferenceButtons, setPreferenceButtons] = useState<any>([]);
//   const [registrationInfo, setRegistrationInfo] = useState<any>();
//   const [patientActionButtons, setPatientActionButtons] = useState([]);
//   const [familyTag, setFamilyTag] = useState(false);
//   const [searchField, setSearchField] = useState(true);
//   const [show, setShow] = useState(false);
//   const [primaryUser, setPrimaryUser] = useState<any>({
//     medexUID: null,
//     uhId: null,
//     fullName: null,
//     mobileNumber: null,
//     appUserId: null
//   });
//   const [showFeedbackSlider, setShowFeedbackSlider] = useState<any>();
//   //******Get Corporate Data API**********//
//   const [relationshipList, setFamilyRelationlist] = useState([]);
//   // const [isCorporateUser, setIsCorporateUser] = useState(false);
//   const getCorporateInfo = async () => {
//     const corpInfo = await sponsorsService.getEmployers();
//     const result = JSON.parse(JSON.stringify(corpInfo));
//     SetCorporateInfo(result.data.employers);
//   };
//   const handleChangeFiles1 = (event: any) => {
//     setcorpempFile(event.target.files[0]);
//     setIsSelected1(true);
//   };
//   const router = useRouter();
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
//   const userPreferences: any = useAppSelector(
//     (state: any) => state.preferences
//   );
//   const [facilityInfo, setFacilityInfo] = useState<any>();

//   useEffect(() => {
//     if (userPreferences) {
//       getAhllAppScopes();
//     }
//   }, [userPreferences, medexUser]);
//   const getAhllAppScopes = async () => {

//     if (userPreferences?.length > 0) {
//       let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
//       setOneHubUserPreferences(preferneces)
//       getPatientActionsFromPreference(preferneces);
//       getScopesFromPreference(preferneces);
//       getTabsFromPreference(preferneces);
//     }

//   };
//   // console.log('oneHubUserPreferences', oneHubUserPreferences);
//   const displayuserDetails = async () => {
//     setOpenModal(() => true);
//     const medexUID = router?.query?.medexUid;

//     // alert(medexUID);
//     const medexUserData = await usersService.getMedexUser(medexUID);
//     // console.log("medexUserDatamedexUserData", medexUserData)
//     setMedexUser(() => ({ ...medexUserData }));
//     if (
//       medexUserData?.employerInfo?.employerId === null ||
//       medexUserData?.employerInfo?.employerId === undefined ||
//       medexUserData?.employerInfo?.employerId === ""
//     ) {
//       SetOtype(MedexOrderType.RETAIL);
//     } else {
//       SetOtype(MedexOrderType.CORPORATE_AGREEMENT);
//     }
//     // debugger;
//     SetAppUserId(medexUserData?.appUserId);
//     SetAppUserDisplayId(medexUserData?.appUserDisplayId);
//     SetMedexUID(medexUserData?.medexUID);
//     SetPTitle(medexUserData?.appUserInfo?.title);
//     setName(medexUserData?.appUserInfo?.babyOf);
//     SetFname(medexUserData?.appUserInfo?.firstName);
//     SetFullname(medexUserData?.appUserInfo?.fullName);
//     SetMname(medexUserData?.appUserInfo?.middleName);
//     SetLname(medexUserData?.appUserInfo?.lastName);
//     SetDob(medexUserData?.appUserInfo?.ahllDobInEpoch ? medexUserData?.appUserInfo?.ahllDobInEpoch : medexUserData?.appUserInfo?.dobInEpoch);
//     SetGender(medexUserData?.appUserInfo?.gender);
//     SetMnumber(medexUserData?.appUserInfo?.mobileNumber);
//     SetAltnumber(medexUserData?.appUserInfo?.alternativeMobileNumber);
//     SetKinname(medexUserData?.appUserInfo?.personalInfo?.relativeName);
//     SetKinrelation(medexUserData?.appUserInfo?.personalInfo?.relationType);
//     SetAddress(medexUserData?.appUserInfo?.temporaryAddress?.address);
//     SetArea(medexUserData?.appUserInfo?.permanentAddress?.address1);
//     SetPincode(medexUserData?.appUserInfo?.permanentAddress?.pincode);
//     SetCity(medexUserData?.appUserInfo?.city);
//     SetState(medexUserData?.appUserInfo?.permanentAddress?.state);
//     SetCountry(medexUserData?.appUserInfo?.permanentAddress?.country);
//     SetBloodgroup(medexUserData?.appUserInfo?.bloodGroup);
//     SetMstatus(medexUserData?.appUserInfo?.personalInfo?.maritalStatus);
//     SetReligion(medexUserData?.appUserInfo?.personalInfo?.religion);
//     SetLanguage(medexUserData?.appUserInfo?.communication);
//     SetEmailid(
//       medexUserData?.appUserInfo?.communication?.emailId
//         ? medexUserData?.appUserInfo?.communication?.emailId
//         : medexUserData?.appUserInfo?.email
//     );

//     SetDpPhoto(
//       medexUserData?.appUserInfo?.dp ||
//       medexUserData?.appUserInfo?.capturePicture
//     );
//     const patage = medexUserData?.appUserInfo?.age?.toString().split(",");
//     SetAge(patage?.[0]);
//     // SetMonths("Years" || patage[1]);
//     SetPrisamuhid(medexUserData?.prismUHID);
//     setRegistrationInfo({
//       registrationFeeRequired:
//         medexUserData?.registrationInfo?.registrationFeeRequired,
//       registrationFee: Number(medexUserData?.registrationInfo?.registrationFee),
//       registrationFeeStatus:
//         medexUserData?.registrationInfo?.registrationFeeStatus,
//     });
//     let primaryFamily = {
//       medexUID: medexUID,
//       uhId: AppUserDisplayId,
//       fullName: utilService.getDisplayName(
//         PTitle,
//         FullName,
//         FName,
//         MName,
//         LName,
//         name
//       ),
//       mobileNumber: Mnumber,
//       appUserId: AppUserId
//     };
//     setPrimaryUser((prev: any) => ({ ...prev, ...primaryFamily }));
//     await familyRelationData(primaryFamily);
//     tabs?.map((objCurrent: any) => {
//       if (objCurrent?.name === TabNames.CUSTOMER_DETAILS) {
//         objCurrent.current = true;
//       } else {
//         objCurrent.current = false;
//       }
//     });
//     setOpenModal(() => false);

//     let facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
//     const objFacility = await iamService
//       .getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken);
//     if (objFacility) {
//       setFacilityInfo(objFacility?.data?.facility);
//     } else {
//       console.log(`facility is not found against the - ${facilityId}`);
//     }
//   };

//   function SearchModalViewHandler() {
//     setShow(true);
//     setFamilyTag(true);
//     let primaryFamily = {
//       medexUID: medexUID,
//       uhId: AppUserDisplayId,
//       fullName: utilService.getDisplayName(
//         PTitle,
//         FullName,
//         FName,
//         MName,
//         LName,
//         name
//       ),
//       mobileNumber: Mnumber,
//       AppUserId: AppUserId
//     };
//     setPrimaryUser(primaryFamily);
//     setSearchField(!searchField);
//   }
//   console.log(AppUserId, "AppUserIdAppUserIdAppUserId");

//   useEffect(() => {

//     displayuserDetails();

//   }, [router?.query, medexUser?.appUserInfo?.mobileNumber, getScopes?.length]);

//   const patientDepsoitHistoryId = router.query.patientDepositHistoryId;

//   useEffect(() => {
//     if (router?.query?.print === 'yes' && medexUID) {
//       window.open(`/print/depositPrintPdf?patientDepsoitHistoryId=${patientDepsoitHistoryId}`);
//       localStorage.setItem("patientDepsoitHistoryId", `${patientDepsoitHistoryId}`)
//       const id = medexUID ? medexUID : medexUser?.medexUID;
//       localStorage.setItem("MedexUId", medexUID ? medexUID : medexUser?.medexUID)
//       router.push({
//         pathname: `/customer/${medexUID ? medexUID : medexUser?.medexUID}`,
//       });
//     }
//   }, [medexUID])

//   const getLoyaltyPointsByMobileNo = async (schema: any, isActive: boolean) => {
//     try {
//       const objLoyaltyPoints = await loyaltyPointsService.getLoyaltyPointsByMobileNo(schema);

//       setLoyaltyPoints({ ...loyaltyPoints, isActive: isActive, storeCode: schema?.StoreCode, businessUnit: schema?.BusinessUnit, loyaltyPoints: objLoyaltyPoints?.data?.customerLoyalty?.CustomerData?.AvailableCredits, tier: objLoyaltyPoints?.data?.customerLoyalty?.CustomerData?.Tier });
//     }
//     catch (err) {

//     }
//   }


//   const familyRelationData = async (primaryUser: any) => {
//     const memberExist = await iamService.getFamilyTags(primaryUser?.medexUID);
//     let arr: any = [];
//     memberExist?.data?.familyTag?.family?.map((ele: any) => {
//       let name = { name: ele.fullName, relation: ele?.relation };
//       arr.push(name);
//     });
//     setFamilyRelationlist(arr);
//   };

//   // useEffect(() => {
//   //   displayuserDetails()
//   // }, [customerType])
//   function isInvalid(value: any) {
//     return value === undefined || value === null || value === "undefined" || value === "" || value === " " || value === "null." || value === "undefined.";
//   }
//   const Placeorder = async (e: any) => {
//     if (isInvalid(Address) || isInvalid(Gender) || isInvalid(PTitle) || isInvalid(Mnumber)|| Mnumber?.length < 10) {
//       setAlertMessage('Please update mandatory fields in registration page and try again...!');
//       setAlertMessageStatus(() => true);
//       if (AppUserDisplayId) {
//         router.push({
//           pathname: `/Registrations/registrationDashboard`,
//           query: {
//             prismUHId: AppUserDisplayId,
//             editStatus: true,
//           },
//         })
//       }
//       return;
//     }
//     var regex = /^\+?[0-9()\-]+(?: [0-9()\-]+)*$/;
//     let isValid = regex.test(Mnumber);
//     if (!isValid) {
//       setAlertMessage('Please update Mobile Number in registration page and try again...!');
//       setAlertMessageStatus(() => true);
//       if (AppUserDisplayId) {
//         router.push({
//           pathname: `/Registrations/registrationDashboard`,
//           query: {
//             prismUHId: AppUserDisplayId,
//             editStatus: true,
//           },
//         })
//       }
//       return;
//     }
//     // debugger;
//     let flowName = e.value;
//     let employerInfo: any = {};
//     if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
//       employerInfo = medexUser?.employerInfo;
//     }
//     medexUser?.employerInfo?.employerId !== null ||
//       medexUser?.employerInfo?.employerId !== undefined ||
//       medexUser?.employerInfo?.employerId !== ""
//       ? employerInfo = medexUser?.employerInfo
//       : null;

//     let selectedItemData: any
//     if (userPreferences?.length > 0 ) {
//       let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.USER_REGISTRATION_FEE)

//       selectedItemData =
//         // await skuservice.viewSkudata(list?.data?.skus?.[0]?.skuId);
//         await skuservice.getRegistrationFeeInfo(preferneces?.preferenceInfo?.skuDisplayId)
//     }

//     let billingObject = {
//       patientId: AppUserId,
//       patientDetails: [
//         {
//           patientName: medexUser?.appUserInfo?.fullName,
//           mobileNo: medexUser?.appUserInfo?.mobileNumber,//Mnumber,
//           emailId: medexUser?.appUserInfo?.email,//Emailid,
//           dobInEpoch: medexUser?.appUserInfo?.dobInEpoch,//Dob,
//           gender: medexUser?.appUserInfo?.gender,//Gender,
//           address: medexUser?.appUserInfo?.temporaryAddress?.address,//Address,
//           medexUID: medexUser?.medexUID,//medexUID,
//           appUserId: medexUser?.appUserId,//AppUserId,
//           appUserDisplayId: medexUser?.appUserDisplayId,//AppUserDisplayId,
//           appUserInfo: medexUser?.appUserInfo,
//           reg_Date: medexUser?.metaInfo?.createdAt,
//         },
//       ],
//       orderType: flowName,
//       employerInfo: employerInfo,
//       facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//       registrationInfo: {
//         registrationFee: registrationInfo?.registrationFee,
//         registrationFeeRequired: registrationInfo?.registrationFeeRequired,
//         registrationFeeStatus: registrationInfo?.registrationFeeStatus,
//       },
//       discountInfo: {
//         isDiscountApplicable: true
//       },
//       departmentInfo: selectedItemData?.data?.sku?.departmentInfo,
//       chargeHeadInfo: selectedItemData?.data?.sku?.chargeHeadInfo,
//       skuGroup: selectedItemData?.data?.sku?.skuGroup,
//       skuSubGroup: selectedItemData?.data?.sku?.skuSubGroup,
//     };
//     billingObject.patientDetails.map((details: any) => {
//       if (medexUser?.appUserInfo?.title === "Baby" && (medexUser?.appUserInfo?.firstName === "" || medexUser?.appUserInfo?.firstName === undefined)) {
//         details.patientName = `Baby of ${name}`
//       }
//       else {
//         details.patientName = utilService.getDisplayName(
//           medexUser?.appUserInfo?.title,
//           "",
//           medexUser?.appUserInfo?.firstName,
//           medexUser?.appUserInfo?.middleName,
//           medexUser?.appUserInfo?.lastName,
//           medexUser?.appUserInfo?.babyOf
//         )
//       }
//     })

//     if (flowName === MedexOrderType.LEADS) {
//       router.push({
//         pathname: "/leads/createLead",
//         query: { medexUID: medexUID },
//       });
//     } else {
//       const visitdetails = await ordersService.PatientNewVisit(billingObject);
//       if (flowName === MedexOrderType.DEPOSITS) {
//         router.push({
//           pathname: "/Deposits/createDeposit",
//           query: { visitId: visitdetails?.data?.ahllVisitId },
//         });
//       }

//       if (flowName === MedexOrderType.RETAIL) {
//         //show alert without routing to billing page if chargehead info is not present
//         router.push({
//           pathname: "../billing/retailBill",
//           query: { visitId: visitdetails?.data?.ahllVisitId },
//         });

//       }

//       if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
//         router.push({
//           pathname: "../billing/corporatebill",
//           query: { visitId: visitdetails?.data?.ahllVisitId },
//         });
//       }
//     }
//   };

//   function classNames(...classes: any) {
//     return classes.filter(Boolean).join(" ");
//   }

//   function onTabSelected(tab: any) {
//     setTabs(
//       tabs.map((t: any) => {
//         t.current = t.name === tab.name;
//         return t;
//       })
//     );
//   }

//   const getScopesFromPreference = async (preferneces: any) => {
//     let actionButtons = [{ name: "retail", value: "isRetailBillingEnable" },
//     { name: "corporate_agreement", value: "isSponserBillingEnable" },
//     { name: "deposits", value: "isDepositsBillingEnable" }]
//     if (getScopes?.length > 0) {
//       let navPreferences: any = preferneces && preferneces?.preferenceInfo?.customerDashboard?.billing?.config ?
//         Object?.keys(preferneces.preferenceInfo.customerDashboard?.billing?.config).map((key: any) => ({
//           key: key,
//           value: preferneces.preferenceInfo?.customerDashboard?.billing?.config[key]
//         })) :
//         [];
//       let objTabs = actionButtons?.filter((defaultTabs: any) => navPreferences?.some((scopes: any) => scopes?.key === defaultTabs?.value && scopes?.value === true))
//       let scopesFromPreference: any = []
//       objTabs.map((tabPreference) => {
//         scopesFromPreference.push(tabPreference?.name)

//       })
//       // const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.BILLING_BUTTONS);
//       setPreferenceButtons(() => scopesFromPreference)

//       const oneApolloConfig = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONE_APOLLO_CONFIG);
//       // console.log(oneApolloConfig, "oneApolloConfigoneApolloConfig");

//       if (oneApolloConfig?.[0]?.preferenceInfo?.isActive) {
//         // alert('Hello...!!!');
//         if (medexUser?.appUserInfo?.mobileNumber !== undefined && medexUser?.appUserInfo?.mobileNumber !== null && medexUser?.appUserInfo?.mobileNumber !== "") {
//           let schema = {
//             MobileNumber: medexUser?.appUserInfo?.mobileNumber,
//             BusinessUnit: oneApolloConfig?.[0]?.preferenceInfo?.oneApolloBU,
//             StoreCode: oneApolloConfig?.[0]?.preferenceInfo?.oneApolloStoreCode
//           }
//           await getLoyaltyPointsByMobileNo(schema, oneApolloConfig?.[0]?.preferenceInfo?.isActive);
//         }
//       }
//     }

//   };

//   const getPatientActionsFromPreference = async (preferneces: any) => {
//     let navPreferences: any = preferneces && preferneces?.preferenceInfo?.customerDashboard ?
//       Object?.keys(preferneces.preferenceInfo.customerDashboard.config).map((key: any) => ({
//         key: key,
//         value: preferneces.preferenceInfo.customerDashboard.config[key]
//       })) :
//       [];

//     setPatientActionButtons(() => navPreferences)
//     // }
//   };
//   const getTabsFromPreference = async (preferneces: any) => {

//     if (getScopes?.length > 0) {

//       let navPreferences: any = preferneces && preferneces?.preferenceInfo?.customerDashboard?.customerDashboard ?
//         Object?.keys(preferneces.preferenceInfo.customerDashboard.customerDashboard).map((key: any) => ({
//           key: key,
//           value: preferneces.preferenceInfo.customerDashboard.customerDashboard[key]
//         })) :
//         [];
//       let objTabs = tabs?.filter((defaultTabs: any) => navPreferences?.some((scopes: any) => scopes?.key === defaultTabs?.value && scopes?.value === true))

//       tabs?.map((chkTabs: any) => {
//         for (let i = 0; i < objTabs?.length; i++) {
//           if (objTabs[i].name === chkTabs?.name) {
//             chkTabs.isActive = true
//           }
//         }
//       });
//     }
//     setTabs([...tabs]);
//   };
//   // console.log("medexUsermedexUsermedexUsermedexUser", medexUser)

//   const feedbackSliderHandler = (e: any) => {
//     setShowFeedbackSlider(true);
//   };

//   const clearData = (e: any) => {
//     setMedexUser([]);
//   };

//   const renderSelectedTab = () => {
//     const selectedTab = tabs?.find((t: any) => t?.current && t?.isActive === true);
//     switch (selectedTab?.name) {
//       case TabNames?.CUSTOMER_DETAILS:
//         return (
//           <div className="grid grid-cols-4 overflow-y-auto scrollbar-hide">
//             <div className="bg-white shadow mb-4 col-span-4">
//               <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
//                 <dl className="sm:divide-y sm:divide-gray-200">
//                   {
//                     loyaltyPoints?.isActive == true ? (<div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
//                       <dt className="text-sm font-medium text-gray-500">
//                         Loyalty Points
//                       </dt>
//                       <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
//                         {
//                           loyaltyPoints?.loyaltyPoints ?
//                             `${loyaltyPoints?.loyaltyPoints} (${loyaltyPoints?.tier})` : 0}
//                       </dd>
//                     </div>) : null
//                   }

//                   <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
//                     <dt className="text-sm font-medium text-gray-500">
//                       Full name
//                     </dt>
//                     <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
//                       {utilService.getDisplayName(
//                         medexUser?.appUserInfo?.title || '',
//                         medexUser?.appUserInfo?.fullName,
//                         medexUser?.appUserInfo?.firstName,
//                         medexUser?.appUserInfo?.middleName,
//                         medexUser?.appUserInfo?.lastName,
//                         medexUser?.appUserInfo?.babyOf
//                       )}
//                     </dd>
//                   </div>
//                   <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
//                     <dt className="text-sm font-medium text-gray-500">UHID</dt>
//                     <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
//                       {Prisamuhid}
//                     </dd>
//                   </div>
//                   <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
//                     <dt className="text-sm font-medium text-gray-500">
//                       Contact Details
//                     </dt>
//                     <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
//                       {Mnumber} | {Emailid}
//                     </dd>
//                   </div>
//                   <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
//                     <dt className="text-sm font-medium text-gray-500">
//                       Gender & Age
//                     </dt>
//                     <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0 capitalize">
//                       {Gender} | {calculateAgeByDOB(medexUser?.appUserInfo?.dobInEpoch)}
//                     </dd>
//                   </div>
//                   <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
//                     <dt className="text-sm font-medium text-gray-500">
//                       Address
//                     </dt>
//                     <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
//                       {Address}
//                     </dd>
//                   </div>
//                   <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
//                     <dt className="text-sm font-medium text-gray-500">
//                       Family Members
//                     </dt>
//                     <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
//                       {
//                         <select
//                           id="relationdata"
//                           name="relationdata"
//                           className="block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500"
//                         >
//                           {relationshipList?.map((ele: any, idx: any) => (
//                             <option key={idx}> {ele?.name} - {ele?.relation}</option>
//                           ))}
//                         </select>
//                       }
//                     </dd>
//                   </div>
//                 </dl>
//               </div>
//             </div>
//             {Otype === MedexOrderType.CORPORATE_AGREEMENT ? (
//               <div className="bg-white shadow sm:rounded-lg col-span-4">
//                 <div className="px-4 py-5 sm:px-6">
//                   <h3 className="text-lg leading-6 font-medium text-gray-900">
//                     Sponsor Information
//                   </h3>
//                   <p className="mt-1 max-w-2xl text-sm text-gray-500">
//                     Customer can avail packages sponsored by the Employer.
//                   </p>
//                   {/* {medexUser?.deactivatedInfo?.deactivatedAt ? null : (
//                     <button
//                       className=" mt-5 text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
//                       onClick={clearData}
//                     >Clear Sponsor Data
//                     </button>
//                   )} */}
//                 </div>
//                 <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
//                   <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-">
//                     <div className="sm:col-span-1">
//                       <dt className="text-sm font-medium text-gray-500">
//                         Sponsor Name/TPA Details
//                       </dt>
//                       <dd className="mt-1 text-sm text-gray-900">
//                         {medexUser?.employerInfo?.employerName}
//                       </dd>
//                     </div>
//                     <div className="sm:col-span-1">
//                       <dt className="text-sm font-medium text-gray-500">
//                         Employee ID
//                       </dt>
//                       <dd className="mt-1 text-sm text-gray-900">
//                         {medexUser?.employerInfo?.employeeId}
//                       </dd>
//                     </div>
//                     <div className="sm:col-span-2">
//                       <dt className="text-sm font-medium text-gray-500">
//                         Supporting Documents
//                       </dt>
//                       {/* {medexUser?.employerInfo?.documents?.length > 0 ?  */}
//                       <dd className="mt-1 text-sm text-gray-900">
//                         {medexUser?.employerInfo?.documents?.length &&
//                           medexUser?.employerInfo?.documents?.map(
//                             (doc: any, idx: any) => (
//                               <ul
//                                 key={idx}
//                                 role="list"
//                                 className="border border-gray-200 rounded-md divide-y divide-gray-200"
//                               >
//                                 <li className="pl-3 pr-4 py-3 flex items-center justify-between text-sm">
//                                   <div className="w-0 flex-1 flex items-center">
//                                     <PaperClipIcon
//                                       className="flex-shrink-0 h-5 w-5 text-gray-400"
//                                       aria-hidden="true"
//                                     />
//                                     <span className="ml-2 flex-1 w-0 truncate">
//                                       {doc.name}
//                                     </span>
//                                   </div>
//                                   <div className="ml-4 flex-shrink-0">
//                                     <a
//                                       href={doc.url}
//                                       target="_blank"
//                                       className="font-medium text-primary-600 hover:text-primary-500"
//                                       rel="noreferrer"
//                                     >
//                                       Open
//                                     </a>
//                                   </div>
//                                 </li>
//                               </ul>
//                             )
//                           )}
//                       </dd>
//                       {/* :
//                                     <p className="mt-1 text-sm text-gray-900">No Documents avialable. </p>
//                                     } */}
//                     </div>
//                   </dl>
//                 </div>
//               </div>
//             ) : null}
//             {medexUser?.deactivatedInfo
//               ?.deactivatedAt || !patientActionButtons || !patientActionButtons?.find((button: any) => button?.key === patientActionButtonTypes?.customer_feedback && button?.value === true) ? null :
//               <div className="py-2 ml-2 flex">
//                 <button
//                   onClick={(e) => feedbackSliderHandler(e)}
//                   className="underline text-blue-800 mr-2 cursor-pointer"
//                 >
//                   Give Feedback
//                 </button>
//               </div>
//             }

//           </div>
//         );
//       case TabNames?.ORDERS:
//         return (
//           <Openorders
//             medexUserId={medexUser?.appUserId ? medexUser?.appUserId : ""} medexUid={router?.query?.medexUid} orderType={Otype}
//           />
//         );
//       case TabNames?.DEPOSITS:
//         return <DepositPanel medexUser={medexUser} />;
//       case TabNames?.Appointments:
//         return <CustomerAppointments appUserDisplayId={medexUser?.appUserDisplayId} />;
//       case TabNames?.Wallet:
//         return (
//           <CustomerWalletHistory
//             medexUser={medexUser}
//             patientNumber={patientNumber}
//           />
//         );

//       case TabNames?.Reports:
//         return <Reports medexUser={medexUser} />;

//       case TabNames?.GenericDocuments:
//         return <GenericDocs medexUserId={medexUser?.appUserId ? medexUser?.appUserId : ""} />
//       case TabNames?.CAPLeads:
//         return <CapAppointments appUserDisplayId={medexUser?.appUserDisplayId} />
//     }
//   };


//   const classNameForPaidPayment = "bg-surface border-b";
//   const classNameForPendingPayment = "bg-yellow-200 border-b";

//   // const addDepositHandler = () => {
//   //   setShowPatientDeposit(true);
//   //   // Router.push({
//   //   //   pathname: "/billing/patientDeposit",
//   //   //   query: { medexUID: medexUID },
//   //   // });
//   // };

//   // below code commented By RK
//   // useEffect(()=> {
//   //   PrismUser()
//   // },[medexUID ? medexUID : router?.query?.medexUid])

//   // const PrismUser = async () => {
//   //   const prismUserPush = await usersService.createUserByMedexUID(medexUID ? medexUID : router?.query?.medexUid)
//   //   .then((res: any) => {
//   //     console.log(res, "thisResponseWhilePushingUserToPrism")
//   //   })
//   //   .catch((err) => {
//   //     console.log(err);
//   //   });
//   // }


//   return (
//     <div className="max-h-screen scrollbar-hide overflow-y-auto">
//       {alertMessageStatus ? (
//         <AlertMesseages
//           open={alertMessageStatus}
//           setOpen={setAlertMessageStatus}
//           message={alertMessage}
//         />
//       ) : null}
//       <Model onClose={() => setOpenModal(false)} show={openModal} />
//       {oneHubUserPreferences?.preferenceInfo.customerDashboard.isEnabled ?
//         <div className="bg-background h-full w-full">
//           <div
//             className={
//               medexUser?.registrationInfo?.registrationFeeStatus ===
//                 "COLLECTED" ||
//                 medexUser?.registrationInfo?.registrationFeeStatus ===
//                 "NOT_REQUIRED"
//                 ? classNameForPaidPayment
//                 : classNameForPendingPayment
//             }
//           >
//             {/* {console.log("medexUser?.registrationInfo?.registrationFeeStatus", medexUser?.registrationInfo?.registrationFeeStatus)} */}
//             <div className="flex justify-between">
//               <div className="pt-4 pb-2 pr-8 grid grid-cols-6 gap-2">
//                 <div className="sm:col-span-1">
//                   <img
//                     src={DpPhoto ? DpPhoto : "../images/df.png"}
//                     width="40px"
//                     height="40px"
//                     alt=""
//                     className="mx-auto h-16 w-16 rounded-full"
//                   />
//                 </div>
//                 <div className="sm:col-span-2">
//                   <dt className="text-sm font-medium text-onSurface">
//                     Customer Name
//                   </dt>
//                   <dd className="mt-1 text-2xl text-onSurface lg:text-[16px] break-words">
//                     {/* {(FName + " " + LName) || name} */}
//                     {utilService.getDisplayName(
//                       medexUser?.appUserInfo?.title || '',
//                       medexUser?.appUserInfo?.fullName,
//                       medexUser?.appUserInfo?.firstName,
//                       medexUser?.appUserInfo?.middleName,
//                       medexUser?.appUserInfo?.lastName,
//                       medexUser?.appUserInfo?.babyOf
//                     )}
//                   </dd>
//                   <div className="relative flex items-start grid grid-cols-6">
//                     {medexUser?.appUserInfo?.fdeFeedback?.map(
//                       (feedbackType: any, idx: any) =>
//                         feedbackType?.isChecked === true ? (
//                           <>
//                             <div
//                               className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                               data-tip={feedbackType?.id}
//                             >
//                               <img
//                                 key={idx}
//                                 className="h-6 w-8 px-1"
//                                 src={feedbackType?.src}
//                                 alt="AHLL"
//                               />
//                             </div>
//                           </>
//                         ) : null
//                     )}
//                     <div>
//                       {medexUser?.appUserInfo?.identificationDetails
//                         ?.isCustomerInternational ? (
//                         <>
//                           <div
//                             className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                             data-tip="International"
//                           >
//                             <img
//                               className="h-6 w-8 px-1"
//                               src="/customerType/international.png"
//                               alt="AHLL"
//                             />
//                           </div>
//                         </>
//                       ) : medexUser?.appUserInfo?.identificationDetails
//                         ?.isCustomerDomestic ? (
//                         <>
//                           <div
//                             className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                             data-tip="Domestic"
//                           >
//                             <img
//                               className="h-6 w-8 px-1"
//                               src="/customerType/domestic.png"
//                               alt="AHLL"
//                             />
//                           </div>
//                         </>
//                       ) : null}
//                     </div>
//                     {medexUser?.appUserInfo?.identificationDetails
//                       ?.isCustomerMlc ? (
//                       <>
//                         <div
//                           className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                           data-tip="MLC"
//                         >
//                           <img
//                             className="h-6 w-8 px-1"
//                             src="/customerType/mlc.png"
//                             alt="AHLL"
//                           />
//                         </div>
//                       </>
//                     ) : null}
//                     {medexUser?.appUserInfo?.identificationDetails
//                       ?.isCustomerVip ? (
//                       <div className="flex-shrink-0 flex items-center">
//                         <div
//                           className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                           data-tip="VIP"
//                         >
//                           <img
//                             className="h-6 w-8 px-1 mr-8"
//                             src="/customerType/vip.png"
//                             alt="AHLL"
//                           />
//                         </div>
//                       </div>
//                     ) : null}
//                   </div>
//                 </div>
//                 <div className="sm:col-span-2">
//                   <dt className="text-sm font-medium text-onSurface">UHID</dt>
//                   <dd className="mt-1 text-sm text-onSurface break-words">
//                     {Prisamuhid}
//                     {/* {PTitle + "." + FName + " " + MName + " " + LName} */}
//                   </dd>
//                 </div>
//                 <div className="sm:col-span-1">
//                   <dt className="text-sm font-medium text-onSurface">
//                     Age | Gender
//                   </dt>
//                   <dd className="mt-1 text-sm text-onSurface capitalize">
//                     {calculateAgeByDOB(medexUser?.appUserInfo?.dobInEpoch)} | {Gender}
//                   </dd>
//                 </div>
//               </div>
//               <div className=" mr-4">
//                 <div className="sm:col-span-1 flex justify-items-center ml-[3rem] mt-2">

//                   {patientActionButtons
//                     ? patientActionButtons.map((butons: any, idx: any) => (

//                       <div key={idx}>
//                         {patientActionButtonTypes?.edit === butons?.key && butons?.value === true ? (
//                           <>
//                             {medexUser?.deactivatedInfo
//                               ?.deactivatedAt ? null : (
//                               oneHubUserPreferences?.preferenceInfo.customerDashboard.config.isDeactivatePatientEnable ?
//                                 <button
//                                   key={idx}
//                                   type="button"
//                                   disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
//                                   onClick={() =>
//                                     router.push({
//                                       pathname: `/Registrations/registrationDashboard`,
//                                       query: {
//                                         prismUHId: Prisamuhid,
//                                         editStatus: true,
//                                       },
//                                     })
//                                   }
//                                   className="w-20 h-10 text-white bg-primary-500 hover:bg-primary-600 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-xs inline-flex items-center mr-2 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
//                                 >
//                                   <svg
//                                     xmlns="http://www.w3.org/2000/svg"
//                                     className="h-4 w-4 ml-2"
//                                     fill="none"
//                                     viewBox="0 0 24 24"
//                                     stroke="currentColor"
//                                     strokeWidth={2}
//                                   >
//                                     <path
//                                       strokeLinecap="round"
//                                       strokeLinejoin="round"
//                                       d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
//                                     />
//                                   </svg>
//                                   <span className="px-3">
//                                     {patientActionButtonTitles(butons?.key)}
//                                   </span>
//                                 </button>
//                                 : null
//                             )}
//                           </>
//                         ) : null}
//                         {medexUser?.deactivatedInfo
//                           ?.deactivatedAt ? null : patientActionButtonTypes?.deactivate ===
//                             butons?.key && butons?.value ? (
//                           <button
//                             type="button"
//                             disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
//                             onClick={() =>
//                               router.push({
//                                 pathname: `/Registrations/patientDeath`,
//                                 query: {
//                                   medexUid: medexUID,
//                                 },
//                               })
//                             }
//                             className="ml-4 w-[6.5rem] h-10 text-white bg-primary-500 hover:bg-primary-600 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-xs inline-flex items-center mr-2 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
//                           >
//                             <svg
//                               xmlns="http://www.w3.org/2000/svg"
//                               className="h-4 w-4 ml-2"
//                               fill="none"
//                               viewBox="0 0 24 24"
//                               stroke="currentColor"
//                               strokeWidth={2}
//                             >
//                               <path
//                                 strokeLinecap="round"
//                                 strokeLinejoin="round"
//                                 d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
//                               />
//                             </svg>
//                             <span className="ml-1 mr-1">
//                               {patientActionButtonTitles(butons?.key)}
//                             </span>
//                           </button>
//                         ) : (
//                           ""
//                         )}
//                         {medexUser?.deactivatedInfo?.deactivatedAt ? null : (
//                           <>
//                             {patientActionButtonTypes?.add_member === butons?.key && butons.value ? (
//                               <button
//                                 type="button"
//                                 disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
//                                 onClick={() => SearchModalViewHandler()}
//                                 className="ml-4 w-28 h-10 text-white bg-primary-500 hover:bg-primary-600 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-xs inline-flex items-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
//                               >
//                                 <svg
//                                   xmlns="http://www.w3.org/2000/svg"
//                                   className="h-4 w-4 ml-2"
//                                   fill="none"
//                                   viewBox="0 0 24 24"
//                                   stroke="currentColor"
//                                   strokeWidth={2}
//                                 >
//                                   <path
//                                     strokeLinecap="round"
//                                     strokeLinejoin="round"
//                                     d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
//                                   />
//                                 </svg>
//                                 <span className="ml-1 mr-1">
//                                   {patientActionButtonTitles(butons?.key)}
//                                 </span>
//                               </button>
//                             ) : (
//                               ""
//                             )}
//                           </>
//                         )}
//                       </div>
//                     ))
//                     : null}

//                   {show === true && <SearchCommandPalette
//                     show={show}
//                     setShow={setShow}
//                     setSearchField={setSearchField}
//                     familyTag={familyTag}
//                     setFamilyTag={setFamilyTag}
//                     primaryUser={primaryUser}
//                     displayuserDetails={displayuserDetails}
//                   />}

//                 </div>
//               </div>

//             </div>
//           </div>

//           <div className="bg-white p-2 border-b border-gray-200 sm:flex sm:items-center sm:justify-between">
//             <div className="flex justify-between w-full">
//               <h3 className="text-lg pt-2 font-medium leading-6 col-span-2 text-gray-900 ml-2 inline-block align-middle">
//                 Customer Dashboard
//               </h3>
//               <div className="flex justify-items-end gap-x-1.5 mt-2">
//                 {medexUser?.deactivatedInfo?.deactivatedAt
//                   ? null
//                   : preferenceButtons
//                     ? preferenceButtons?.map((butons: any, idx: any) =>
//                       butons === MedexOrderType?.CORPORATE_AGREEMENT &&
//                         Otype === MedexOrderType?.CORPORATE_AGREEMENT ? (
//                         <button
//                           key={idx}
//                           value={butons}
//                           disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
//                           onClick={(e) => {
//                             Placeorder(e.target);
//                           }}
//                           className="text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-1 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
//                         >
//                           {medexOrderTypeDisplayName(butons)}
//                         </button>
//                       ) : butons !== MedexOrderType?.CORPORATE_AGREEMENT ? (
//                         <button
//                           key={idx}
//                           value={butons}
//                           disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
//                           onClick={(e) => {
//                             Placeorder(e.target);
//                           }}
//                           className=" text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
//                         >
//                           {medexOrderTypeDisplayName(butons)}
//                         </button>
//                       ) : null
//                     )
//                     : null}
//               </div>
//             </div>
//           </div>

//           {/* {showPatientDeposit ? (
//           // <PatientDeposit/>
//           <div className="mb-3">
//             <PatientDeposit
//               medexUser={medexUser}
//             // getPatientData={getPatientData}x
//             />
//           </div>
//         ) : null} */}
//           <div className="mx-auto h-full bg-background  grid grid-cols-8 gap-6 mb-4">
//             <div className="col-span-8 sm:col-span-8 lg:col-span-8 w-full">
//               <div className="text-left" style={{ minHeight: "350px" }}>
//                 <div>
//                   <div className="sm:hidden">
//                     <label htmlFor="tabs" className="sr-only">
//                       Select a tab
//                     </label>
//                     {/* Use an "onChange" listener to redirect the user to the selected tab URL. */}
//                     <select
//                       id="tabs"
//                       name="tabs"
//                       className="block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500"
//                       defaultValue={tabs?.find((tab: any) => tab?.current).name}
//                     >
//                       {tabs?.map((tab: any) => (
//                         <option key={tab?.name}>{tab?.name}</option>
//                       ))}
//                     </select>
//                   </div>
//                   <div className="hidden sm:block">
//                     <nav
//                       className="relative z-0 flex divide-x divide-gray-200 shadow"
//                       aria-label="Tabs"
//                     >
//                       {tabs?.map((tab: any, tabIdx: any) => (
//                         <a
//                           key={tab?.name}
//                           onClick={() => onTabSelected(tab)}
//                           className={classNames(
//                             tab?.current
//                               ? "text-gray-900"
//                               : "text-gray-500 hover:text-gray-700",
//                             "group relative min-w-0 flex-1 bg-white py-4 px-4 text-sm font-medium text-center hover:bg-gray-50 focus:z-10"
//                           )}
//                           aria-current={tab?.current ? "page" : undefined}
//                         >
//                           <span>{tab?.name}</span>
//                           <span
//                             aria-hidden="true"
//                             className={classNames(
//                               tab?.current ? "bg-primary-500" : "bg-transparent",
//                               "absolute inset-x-0 bottom-0 h-0.5"
//                             )}
//                           />
//                         </a>
//                       ))}
//                     </nav>
//                   </div>
//                 </div>
//                 <div className="h-full">{renderSelectedTab()}</div>
//               </div>
//             </div>
//             <div className="h-full col-span-12 sm:col-span-12 lg:col-span-3">
//               <div className="bg-white shadow rounded-md">
//                 {routerNew.query?.showPackage === "hide" ? <div /> : null}
//               </div>
//             </div>
//           </div>
//         </div>
//         : <NotAuthorized />}

//       <CustomerFeedbackSlider
//         show={showFeedbackSlider}
//         setShow={setShowFeedbackSlider}
//         medexUser={medexUser}
//         setMedexUser={setMedexUser}
//       />
//     </div>
//   );
// }

import { PaperClipIcon } from "@heroicons/react/outline";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useRef, useState } from "react";
// import "react-tabs/style/react-tabs.css";
import CustomerAppointments from "../../components/Appointments/CustomerAppointments";
import AlertMesseages from "../../components/Billing/AlertMesseages";
import CustomerWalletHistory from "../../components/Billing/CustomerWalletHistory";
import GenericDocs from "../../components/Billing/GenericDocs";
import Model from "../../components/Billing/model";
import Reports from "../../components/Billing/Reports";
import CustomerFeedbackSlider from "../../components/CustomerDashboard/CustomerFeedbackSlider";
import DepositPanel from "../../components/Deposits/DepositPanel";
import SearchCommandPalette from "../../components/Home/SearchCommandPalette";
import CapAppointments from "../../components/Leads/CapAppointments";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import utilService from "../../components/Utility/util_service";
import { PREFERENCE_TYPES } from "../../constants";
import {
  MedexOrderType,
  medexOrderTypeDisplayName,
  patientActionButtonTitles,
  patientActionButtonTypes
} from "../../models/MedexOrder";
import { useAppSelector } from "../../redux/hooks";
import iamService from "../../services/iam.service";
import loyaltyPointsService from '../../services/loyaltyPoints.service';
import ordersService from "../../services/orders.service";
import skuservice from "../../services/sku.service";
import usersService from "../../services/users.service";
import { calculateAge, calculateAgeByDOB, convertDOBTOYearsMonthsDaysAndEpoch } from "../../utilities/commons";
import Openorders from "../registration/Openorders";
import AdmissionModal from "../../components/IP/Admission";
import ipAdmissionService from "../../services/IP-Module/IPAdmission";
import AbhaRegistration from "../../components/Registration/AbhaRegistration";
import { Modal } from "antd";
import config from "../../config";
// import PatientDeposit from "../../components/Billing/PatientDeposit";
// import PatientDepositHistory from "../../components/Billing/PatientDepositHistory";
class TabNames {
  static CUSTOMER_DETAILS = "Customer Details";
  static ORDERS = "Orders";
  static DEPOSITS = "Deposits";
  static Wallet = "Wallet";
  static Appointments = "Appointments";
  static Reports = "Reports";
  static GenericDocuments = "Generic Documents";
  static CAPLeads = "CAP Appointments";
  // static PatientDeposit = "Patient Deposit";
}

/**
 * Customer dashboard page (by medexUid).
 * Performance: useCallback for handlers, ref-based effect deps to avoid double-fetch, immutable tabs updates.
 */
export default function MedexUid() {
  const [Otype, SetOtype] = useState("");
  // NOTE: Do not duplicate medexUser fields into local state.
  // Derive display/validation fields from `medexUser` to avoid stale state + extra re-renders.
  // const [Dob, SetDob] = useState<any>(); // Not used
  // const [Age, SetAge] = useState<any>(); // Not used
  // const [Months, SetMonths] = useState<string>(); // Not used
  // const [Altnumber, SetAltnumber] = useState<string>(); // Not used
  // const [Kinname, SetKinname] = useState<string>(); // Not used
  // const [Kinrelation, SetKinrelation] = useState<string>(); // Not used
  // const [kinaddress, SetKinadd] = useState<string>(""); // Not used
  // const [kinphno, SetKinpno] = useState<string>(""); // Not used
  // const [Area, SetArea] = useState<string>(); // Not used
  // const [Pincode, SetPincode] = useState<string>(""); // Not used
  // const [City, SetCity] = useState<string>(); // Not used
  // const [State, SetState] = useState<string>(); // Not used
  // const [Country, SetCountry] = useState<string>(); // Not used
  // const [Bloodgroup, SetBloodgroup] = useState<string>(); // Not used
  // const [Mstatus, SetMstatus] = useState<string>(); // Not used
  // const [Religion, SetReligion] = useState<string>(); // Not used
  // const [attcheddoc, SetDocattach] = useState<string>(""); // Not used
  // const [membertype, SetMembershiptype] = useState<string>(""); // Not used
  // const [Lang, SetLanguage] = useState<string>(); // Not used
  // const [LocationData, setLocationData] = useState([]); // Not used
  // const [PincodeData, setPincodeData] = useState([]); // Not used
  // const [showPatientDeposit, setShowPatientDeposit] = useState(false); // Not used
  // const [customerType, setCustomerType] = useState<any>(); // Not used
  // const [getFlowType, setGetFlowType] = useState(""); // Not used
  // const [fdeFeedback, setFdeFeedback] = useState<any>(); // Not used
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const router = useRouter();
  const [openModal, setOpenModal] = useState(false);
  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );

  // Tabs
  const [tabs, setTabs] = useState<any>([
    {
      name: TabNames.CUSTOMER_DETAILS,
      href: "#",
      current: true,
      isActive: false,
      value: "isCustomerDetailsEnable"
    },
    { name: TabNames.ORDERS, href: "#", current: false, isActive: false, value: "isCustomerOrdersEnable" },
    { name: TabNames.DEPOSITS, href: "#", current: false, isActive: false, value: "isCustomerDepositsEnable" },
    // { name: TabNames.Wallet, href: '#', current: false },
    { name: TabNames.Appointments, href: "#", current: false, isActive: false, value: "isCustomerAppointmentsEnable" },
    { name: TabNames.Reports, href: "#", current: false, isActive: false, value: "isCustomerReportsEnable" },
    { name: TabNames.GenericDocuments, href: "#", current: false, isActive: true, value: "isCustomerGenericDocumentsEnable" },
    { name: TabNames.CAPLeads, href: "#", current: false, isActive: true, value: "isCustomerCAPLeadsEnable" },
  ]);
  const [loyaltyPoints, setLoyaltyPoints] = useState({ loyaltyPoints: 0, tier: "", businessUnit: "", storeCode: "", isActive: false });
  const [medexUser, setMedexUser] = useState<any>();
  const [isAbhaConfigured, setIsAbhaConfigured] = useState(false);
  const patientNumber = medexUser?.appUserInfo?.mobileNumber;

  // Derived fields from medexUser (single source of truth)
  const medexUID = (medexUser?.medexUID ?? router?.query?.medexUid) as any;
  const AppUserId = medexUser?.appUserId;
  const AppUserDisplayId = medexUser?.appUserDisplayId;
  const Prisamuhid = medexUser?.prismUHID ?? "";
  const PTitle = medexUser?.appUserInfo?.title;
  const FullName = medexUser?.appUserInfo?.fullName;
  const FName = medexUser?.appUserInfo?.firstName;
  const MName = medexUser?.appUserInfo?.middleName;
  const LName = medexUser?.appUserInfo?.lastName;
  const name = medexUser?.appUserInfo?.babyOf;
  const Gender = medexUser?.appUserInfo?.gender;
  const Mnumber = medexUser?.appUserInfo?.mobileNumber ?? "";
  const Address = medexUser?.appUserInfo?.temporaryAddress?.address;
  const Emailid =
    medexUser?.appUserInfo?.communication?.emailId
      ? medexUser?.appUserInfo?.communication?.emailId
      : medexUser?.appUserInfo?.email;
  const DpPhoto = medexUser?.appUserInfo?.dp || medexUser?.appUserInfo?.capturePicture || "";

  // corporate

  // const [Corpempname, SetCorpempname] = useState<any>(""); // Not used
  // const [Corpempid, SetCorpempid] = useState<any>(""); // Not used
  // const [Corpemptype, SetCorpemptype] = useState<any>(""); // Not used
  // const [CorpempFile, setcorpempFile] = useState<any>(""); // Not used
  // const [isFilePicked1, setIsSelected1] = useState<any>("false"); // Not used
  // const [corporateInfo, SetCorporateInfo] = useState([]); // Not used
  // const [Corpempupload, setCorpempupload] = useState<any>([]); // Not used
  // const [patientData, setPatientData] = useState([]); // Not used
  // const [searchField, setSearchField] = useState(true); // Not used
  const [preferenceButtons, setPreferenceButtons] = useState<any>([]);
  const [registrationInfo, setRegistrationInfo] = useState<any>();
  const [patientActionButtons, setPatientActionButtons] = useState([]);
  const [IpPreferences, setIpPreferences] = useState<any>();
  const [familyTag, setFamilyTag] = useState(false);
  const [show, setShow] = useState(false);
  const [primaryUser, setPrimaryUser] = useState<any>({
    medexUID: null,
    uhId: null,
    fullName: null,
    mobileNumber: null,
    appUserId: null
  });
  const [showFeedbackSlider, setShowFeedbackSlider] = useState<any>();
  //******Get Corporate Data API**********//
  const [relationshipList, setFamilyRelationlist] = useState([]);
  // const [isCorporateUser, setIsCorporateUser] = useState(false);
  // Not used
  // const getCorporateInfo = async () => {
  //   const corpInfo = await sponsorsService.getEmployers();
  //   const result = JSON.parse(JSON.stringify(corpInfo));
  //   // SetCorporateInfo(result.data.employers); // Not used
  // };
  // Not used
  // const handleChangeFiles1 = (event: any) => {
  //   // setcorpempFile(event.target.files[0]); // Not used
  //   // setIsSelected1(true); // Not used
  // };
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  const [facilityInfo, setFacilityInfo] = useState<any>();

  const [abhaInfo, setAbhaInfo] = useState({});
  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences, medexUser]);
  const getAhllAppScopes = async () => {

    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
      setOneHubUserPreferences(preferneces)
      getPatientActionsFromPreference(preferneces);
      getScopesFromPreference(preferneces);
      getTabsFromPreference(preferneces);
      // debugger;
      let ipPreferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.IP_MODULE_RIGHTS)
      console.log(ipPreferneces, oneHubUserPreferences, "ipPreferneces");
      setIpPreferences(ipPreferneces);

      userPreferences?.filter((item: any) => {

        if (item?.preferenceType === PREFERENCE_TYPES?.ABHA_MILESTONE && item?.preferenceInfo?.isAbhaMileStone1 === true) {
          // debugger;
          setIsAbhaConfigured(true);
          setAbhaInfo((prev: any) => ({
            ...prev,
            isAbhaConfigured: true,
          }));
        }
      });
    }
  };

  const displayuserDetails = async () => {
    setOpenModal(() => true);
    const medexUID = router?.query?.medexUid;

    const medexUserData = await usersService.getMedexUser(medexUID);
    setMedexUser(() => ({ ...medexUserData }));
    if (
      medexUserData?.employerInfo?.employerId === null ||
      medexUserData?.employerInfo?.employerId === undefined ||
      medexUserData?.employerInfo?.employerId === ""
    ) {
      SetOtype(MedexOrderType.RETAIL);
    } else {
      SetOtype(MedexOrderType.CORPORATE_AGREEMENT);
    }
    // NOTE: medexUserData is the source of truth; avoid copying these fields into local state.
    // SetDob(medexUserData?.appUserInfo?.ahllDobInEpoch ? medexUserData?.appUserInfo?.ahllDobInEpoch : medexUserData?.appUserInfo?.dobInEpoch); // Not used
    // SetAltnumber(medexUserData?.appUserInfo?.alternativeMobileNumber); // Not used
    // SetKinname(medexUserData?.appUserInfo?.personalInfo?.relativeName); // Not used
    // SetKinrelation(medexUserData?.appUserInfo?.personalInfo?.relationType); // Not used
    // SetArea(medexUserData?.appUserInfo?.permanentAddress?.address1); // Not used
    // SetPincode(medexUserData?.appUserInfo?.permanentAddress?.pincode); // Not used
    // SetCity(medexUserData?.appUserInfo?.city); // Not used
    // SetState(medexUserData?.appUserInfo?.permanentAddress?.state); // Not used
    // SetCountry(medexUserData?.appUserInfo?.permanentAddress?.country); // Not used
    // SetBloodgroup(medexUserData?.appUserInfo?.bloodGroup); // Not used
    // SetMstatus(medexUserData?.appUserInfo?.personalInfo?.maritalStatus); // Not used
    // SetReligion(medexUserData?.appUserInfo?.personalInfo?.religion); // Not used
    // SetLanguage(medexUserData?.appUserInfo?.communication); // Not used
    const patage = medexUserData?.appUserInfo?.age?.toString().split(",");
    // SetAge(patage?.[0]); // Not used
    // SetMonths("Years" || patage[1]); // Not used
    setRegistrationInfo({
      registrationFeeRequired:
        medexUserData?.registrationInfo?.registrationFeeRequired,
      registrationFee: Number(medexUserData?.registrationInfo?.registrationFee),
      registrationFeeStatus:
        medexUserData?.registrationInfo?.registrationFeeStatus,
    });
    let primaryFamily = {
      medexUID: medexUID,
      uhId: medexUserData?.appUserDisplayId,
      fullName: utilService.getDisplayName(
        medexUserData?.appUserInfo?.title,
        medexUserData?.appUserInfo?.fullName,
        medexUserData?.appUserInfo?.firstName,
        medexUserData?.appUserInfo?.middleName,
        medexUserData?.appUserInfo?.lastName,
        medexUserData?.appUserInfo?.babyOf
      ),
      mobileNumber: medexUserData?.appUserInfo?.mobileNumber,
      appUserId: medexUserData?.appUserId
    };
    setPrimaryUser((prev: any) => ({ ...prev, ...primaryFamily }));
    const facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    // Run family relations and facility fetch in parallel for faster load
    const [, objFacility] = await Promise.all([
      familyRelationData(primaryFamily),
      iamService.getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken),
    ]);
    // Immutable tabs update: set current tab without mutating state
    setTabs((prev: any) =>
      prev.map((objCurrent: any) => ({
        ...objCurrent,
        current: objCurrent?.name === TabNames.CUSTOMER_DETAILS,
      }))
    );
    setOpenModal(() => false);
    if (objFacility) {
      setFacilityInfo(objFacility?.data?.facility);
    }
  };

  // useCallback: stable reference for SearchCommandPalette to avoid unnecessary child re-renders
  const SearchModalViewHandler = () => {
    setShow(true);
    setFamilyTag(true);
    const primaryFamily = {
      medexUID: medexUID,
      uhId: AppUserDisplayId,
      fullName: utilService.getDisplayName(
        PTitle,
        FullName,
        FName,
        MName,
        LName,
        name
      ),
      mobileNumber: Mnumber,
      AppUserId: AppUserId
    };
    setPrimaryUser(primaryFamily);
    // setSearchField((prev) => !prev); // Not used
  }
  // , [medexUID, AppUserDisplayId, PTitle, FullName, FName, MName, LName, name, Mnumber, AppUserId]);

  // Ref to hold latest displayuserDetails so effect can call it without listing it in deps (avoids double-fetch when medexUser updates)
  const displayuserDetailsRef = useRef<() => Promise<void>>(null);

  // Load customer details only when medexUid or preferences change; deps exclude medexUser to prevent duplicate API calls
  useEffect(() => {
    if (router?.query?.medexUid) {
      displayuserDetailsRef.current?.();
    }
  }, [router?.query?.medexUid, getScopes?.length]);

  displayuserDetailsRef.current = displayuserDetails;

  // Stable callback for SearchCommandPalette so it doesn't re-render when displayuserDetails identity changes
  const handleDisplayUserDetails = useCallback(() => {
    displayuserDetailsRef.current?.();
  }, []);

  const patientDepsoitHistoryId = router.query.patientDepositHistoryId;

  useEffect(() => {
    if (router?.query?.print === 'yes' && medexUID) {
      window.open(`/print/depositPrintPdf?patientDepsoitHistoryId=${patientDepsoitHistoryId}`);
      localStorage.setItem("patientDepsoitHistoryId", `${patientDepsoitHistoryId}`)
      const id = medexUID ? medexUID : medexUser?.medexUID;
      localStorage.setItem("MedexUId", medexUID ? medexUID : medexUser?.medexUID)
      router.push({
        pathname: `/customer/${medexUID ? medexUID : medexUser?.medexUID}`,
      });
    }
  }, [medexUID])

  const getLoyaltyPointsByMobileNo = async (schema: any, isActive: boolean) => {
    try {
      const objLoyaltyPoints = await loyaltyPointsService.getLoyaltyPointsByMobileNo(schema);

      setLoyaltyPoints({ ...loyaltyPoints, isActive: isActive, storeCode: schema?.StoreCode, businessUnit: schema?.BusinessUnit, loyaltyPoints: objLoyaltyPoints?.data?.customerLoyalty?.CustomerData?.AvailableCredits, tier: objLoyaltyPoints?.data?.customerLoyalty?.CustomerData?.Tier });
    }
    catch (err) {

    }
  }


  const familyRelationData = async (primaryUser: any) => {
    const memberExist = await iamService.getFamilyTags(primaryUser?.medexUID);
    let arr: any = [];
    memberExist?.data?.familyTag?.family?.map((ele: any) => {
      let name = { name: ele.fullName, relation: ele?.relation };
      arr.push(name);
    });
    setFamilyRelationlist(arr);
  };

  // useEffect(() => {
  //   displayuserDetails()
  // }, [customerType])
  function isInvalid(value: any) {
    return value === undefined || value === null || value === "undefined" || value === "" || value === " " || value === "null." || value === "undefined.";
  }
  // useCallback: stable handler for billing/place-order buttons to avoid unnecessary re-renders of button list
  const Placeorder = async (e: any) => {
    if (isInvalid(medexUser?.appUserInfo?.dob) || isInvalid(Address) || isInvalid(Gender) || isInvalid(PTitle) || isInvalid(Mnumber) || Mnumber?.length < 10) {
      setAlertMessage('Please update mandatory fields in registration page and try again...!');
      setAlertMessageStatus(() => true);
      if (AppUserDisplayId) {
        router.push({
          pathname: `/Registrations/registrationDashboard`,
          query: {
            prismUHId: AppUserDisplayId,
            editStatus: true,
          },
        })
      }
      return;
    }
    var regex = /^\+?[0-9()\-]+(?: [0-9()\-]+)*$/;
    let isValid = regex.test(Mnumber);
    if (!isValid) {
      setAlertMessage('Please update Mobile Number in registration page and try again...!');
      setAlertMessageStatus(() => true);
      if (AppUserDisplayId) {
        router.push({
          pathname: `/Registrations/registrationDashboard`,
          query: {
            prismUHId: AppUserDisplayId,
            editStatus: true,
          },
        })
      }
      return;
    }
    // debugger;
    let flowName = e.value;
    let employerInfo: any = {};
    if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
      employerInfo = medexUser?.employerInfo;
    }
    medexUser?.employerInfo?.employerId !== null ||
      medexUser?.employerInfo?.employerId !== undefined ||
      medexUser?.employerInfo?.employerId !== ""
      ? employerInfo = medexUser?.employerInfo
      : null;

    let selectedItemData: any
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.USER_REGISTRATION_FEE)

      selectedItemData =
        // await skuservice.viewSkudata(list?.data?.skus?.[0]?.skuId);
        await skuservice.getRegistrationFeeInfo(preferneces?.preferenceInfo?.skuDisplayId)
    }
    const { years, months, days, epoch }: any = await convertDOBTOYearsMonthsDaysAndEpoch(medexUser?.appUserInfo?.dob);
    if (medexUser?.appUserInfo?.dob && epoch) {
      medexUser.appUserInfo.dobInEpoch = epoch;
      medexUser.appUserInfo.ahllDobInEpoch = epoch;
      medexUser.appUserInfo.age = years;
      medexUser.appUserInfo.ageYear = years;
      medexUser.appUserInfo.ageMonth = months;
      medexUser.appUserInfo.ageDay = days;
    }
    let billingObject = {
      patientId: AppUserId,
      patientDetails: [
        {
          patientName: medexUser?.appUserInfo?.fullName,
          mobileNo: medexUser?.appUserInfo?.mobileNumber,//Mnumber,
          emailId: medexUser?.appUserInfo?.email,//Emailid,
          dobInEpoch: medexUser?.appUserInfo?.dobInEpoch,//Dob,
          gender: medexUser?.appUserInfo?.gender,//Gender,
          address: medexUser?.appUserInfo?.temporaryAddress?.address,//Address,
          medexUID: medexUser?.medexUID,//medexUID,
          appUserId: medexUser?.appUserId,//AppUserId,
          appUserDisplayId: medexUser?.appUserDisplayId,//AppUserDisplayId,
          appUserInfo: medexUser?.appUserInfo,
          reg_Date: medexUser?.metaInfo?.createdAt,
        },
      ],
      orderType: flowName,
      employerInfo: employerInfo,
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      registrationInfo: {
        registrationFee: registrationInfo?.registrationFee,
        registrationFeeRequired: registrationInfo?.registrationFeeRequired,
        registrationFeeStatus: registrationInfo?.registrationFeeStatus,
      },
      discountInfo: {
        isDiscountApplicable: true
      },
      departmentInfo: selectedItemData?.data?.sku?.departmentInfo,
      chargeHeadInfo: selectedItemData?.data?.sku?.chargeHeadInfo,
      skuGroup: selectedItemData?.data?.sku?.skuGroup,
      skuSubGroup: selectedItemData?.data?.sku?.skuSubGroup,
    };
    billingObject.patientDetails.map((details: any) => {
      if (medexUser?.appUserInfo?.title === "Baby" && (medexUser?.appUserInfo?.firstName === "" || medexUser?.appUserInfo?.firstName === undefined)) {
        details.patientName = `Baby of ${name}`
      }
      else {
        details.patientName = utilService.getDisplayName(
          medexUser?.appUserInfo?.title,
          "",
          medexUser?.appUserInfo?.firstName,
          medexUser?.appUserInfo?.middleName,
          medexUser?.appUserInfo?.lastName,
          medexUser?.appUserInfo?.babyOf
        )
      }
    })

    if (flowName === MedexOrderType.LEADS) {
      router.push({
        pathname: "/leads/createLead",
        query: { medexUID: medexUID },
      });
    } else {
      const visitdetails = await ordersService.PatientNewVisit(billingObject);
      if (flowName === MedexOrderType.DEPOSITS) {
        router.push({
          pathname: "/Deposits/createDeposit",
          query: { visitId: visitdetails?.data?.ahllVisitId },
        });
      }

      if (flowName === MedexOrderType.RETAIL) {
        //show alert without routing to billing page if chargehead info is not present
        router.push({
          pathname: "../billing/retailBill",
          query: { visitId: visitdetails?.data?.ahllVisitId },
        });

      }

      if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
        router.push({
          pathname: "../billing/corporatebill",
          query: { visitId: visitdetails?.data?.ahllVisitId },
        });
      }
    }
  }

  // [Address, Gender, PTitle, Mnumber, AppUserDisplayId, medexUser, userPreferences, registrationInfo, name, loggedInUser, medexUID, router]);
  // Not used
  // const getAgeFromEpoch = (date: any) => {
  //   return new Date().getFullYear() - new Date(dateNew(date)).getFullYear();
  // };
  function classNames(...classes: any) {
    return classes.filter(Boolean).join(" ");
  }

  // useCallback + immutable tabs: update current tab by returning new objects instead of mutating
  const onTabSelected = (tab: any) => {
    setTabs((prev: any) =>
      prev.map((t: any) => ({ ...t, current: t.name === tab.name }))
    );
  };

  const getScopesFromPreference = async (preferneces: any) => {
    let actionButtons = [{ name: "retail", value: "isRetailBillingEnable" },
    { name: "corporate_agreement", value: "isSponserBillingEnable" },
    { name: "deposits", value: "isDepositsBillingEnable" }]
    if (getScopes?.length > 0) {
      let navPreferences: any = preferneces && preferneces?.preferenceInfo?.customerDashboard?.billing?.config ?
        Object?.keys(preferneces.preferenceInfo.customerDashboard?.billing?.config).map((key: any) => ({
          key: key,
          value: preferneces.preferenceInfo?.customerDashboard?.billing?.config[key]
        })) :
        [];
      let objTabs = actionButtons?.filter((defaultTabs: any) => navPreferences?.some((scopes: any) => scopes?.key === defaultTabs?.value && scopes?.value === true))
      let scopesFromPreference: any = []
      objTabs.map((tabPreference) => {
        scopesFromPreference.push(tabPreference?.name)

      })

      // const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.BILLING_BUTTONS);
      setPreferenceButtons(() => scopesFromPreference)

      const oneApolloConfig = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONE_APOLLO_CONFIG);

      if (oneApolloConfig?.[0]?.preferenceInfo?.isActive) {
        if (medexUser?.appUserInfo?.mobileNumber !== undefined && medexUser?.appUserInfo?.mobileNumber !== null && medexUser?.appUserInfo?.mobileNumber !== "") {
          let schema = {
            MobileNumber: medexUser?.appUserInfo?.mobileNumber,
            BusinessUnit: oneApolloConfig?.[0]?.preferenceInfo?.oneApolloBU,
            StoreCode: oneApolloConfig?.[0]?.preferenceInfo?.oneApolloStoreCode
          }
          await getLoyaltyPointsByMobileNo(schema, oneApolloConfig?.[0]?.preferenceInfo?.isActive);
        }
      }
    }

  };

  const getPatientActionsFromPreference = async (preferneces: any) => {
    let navPreferences: any = preferneces && preferneces?.preferenceInfo?.customerDashboard ?
      Object?.keys(preferneces.preferenceInfo.customerDashboard.config).map((key: any) => ({
        key: key,
        value: preferneces.preferenceInfo.customerDashboard.config[key]
      })) :
      [];

    setPatientActionButtons(() => navPreferences)
    // }
  };
  // Immutable tabs: compute isActive from preferences using functional setState (no in-place mutation)
  const getTabsFromPreference = async (preferneces: any) => {
    if (getScopes?.length > 0) {
      const navPreferences: any = preferneces?.preferenceInfo?.customerDashboard?.customerDashboard
        ? Object?.keys(preferneces.preferenceInfo.customerDashboard.customerDashboard).map((key: any) => ({
          key: key,
          value: preferneces.preferenceInfo.customerDashboard.customerDashboard[key]
        }))
        : [];
      setTabs((prev: any) => {
        return prev.map((chkTabs: any) => ({
          ...chkTabs,
          // Preserve existing behavior: only set isActive=true when explicitly enabled by preferences.
          // If a preference key is missing, keep the tab's current/default isActive value.
          isActive:
            navPreferences?.some((scopes: any) => scopes?.key === chkTabs?.value && scopes?.value === true)
              ? true
              : chkTabs.isActive,
        }));
      });
    }
  };

  // useCallback: stable handlers to avoid triggering re-renders in children that receive these as props
  const feedbackSliderHandler = useCallback((e: any) => {
    setShowFeedbackSlider(true);
  }, []);
  // Not used
  // const clearData = useCallback((e: any) => {
  //   setMedexUser([]);
  // }, []);

  const renderSelectedTab = () => {
    const selectedTab = tabs?.find((t: any) => t?.current && t?.isActive === true);
    switch (selectedTab?.name) {
      case TabNames?.CUSTOMER_DETAILS:
        return (
          <CustomerDetailsTab
            loyaltyPoints={loyaltyPoints}
            medexUser={medexUser}
            Prisamuhid={Prisamuhid}
            Mnumber={Mnumber}
            Emailid={Emailid}
            Gender={Gender}
            Address={Address}
            relationshipList={relationshipList}
            Otype={Otype}
            patientActionButtons={patientActionButtons}
            feedbackSliderHandler={feedbackSliderHandler}
          />
        );
      case TabNames?.ORDERS:
        return (
          <Openorders
            medexUserId={medexUser?.appUserId ? medexUser?.appUserId : ""} medexUid={router?.query?.medexUid} orderType={Otype}
          />
        );
      case TabNames?.DEPOSITS:
        return <DepositPanel medexUser={medexUser} />;
      case TabNames?.Appointments:
        return <CustomerAppointments appUserDisplayId={medexUser?.appUserDisplayId} />;
      case TabNames?.Wallet:
        return (
          <CustomerWalletHistory
            medexUser={medexUser}
            patientNumber={patientNumber}
          />
        );

      case TabNames?.Reports:
        return <Reports medexUser={medexUser} />;

      case TabNames?.GenericDocuments:
        return <GenericDocs medexUserId={medexUser?.appUserId ? medexUser?.appUserId : ""} />
      case TabNames?.CAPLeads:
        return <CapAppointments appUserDisplayId={medexUser?.appUserDisplayId} />
    }
  };


  const classNameForPaidPayment = "bg-surface border-b";
  const classNameForPendingPayment = "bg-yellow-200 border-b";

  // const addDepositHandler = () => {
  //   setShowPatientDeposit(true);
  //   // Router.push({
  //   //   pathname: "/billing/patientDeposit",
  //   //   query: { medexUID: medexUID },
  //   // });
  // };

  // below code commented By RK
  // useEffect(()=> {
  //   PrismUser()
  // },[medexUID ? medexUID : router?.query?.medexUid])

  // const PrismUser = async () => {
  //   const prismUserPush = await usersService.createUserByMedexUID(medexUID ? medexUID : router?.query?.medexUid)
  //   .then((res: any) => {
  //   })
  //   .catch((err) => {
  //   });
  // }
  useEffect(() => {
    if (AppUserDisplayId) {
      getAdmissionStatus();
    }
  }, [AppUserDisplayId]);

  const getAdmissionStatus = async () => {
    try {
      const admissionStatus = await ipAdmissionService.getAdmissionStatus(AppUserDisplayId, loggedInUser?.decodedTokenInfo?.facility?.facilityId);

      if (admissionStatus?.data?.data?.patient_discharge_status === "N") {
        setIpAdmissionStatus(true);
      }
    } catch (err) {
      setIpAdmissionStatus(false);
      console.log("Error fetching admission status", err);
    }
  }

  const [openIpModel, setOpenIpModel] = useState(false);
  const [ipAdmissionStatus, setIpAdmissionStatus] = useState(false);

  const handleDownloadImage = async () => {
    try {
      const imageUrl = ""; // your image URL

      const response = await fetch(imageUrl);
      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `patient-${medexUID}.jpg`;

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading image:", error);
    }
  };
  const [openAbhaPopUp, setOpenAbhaPopUp] = useState(false);
  return (
    <div className="max-h-screen scrollbar-hide overflow-y-auto">
      {
        openIpModel && medexUser &&
        <AdmissionModal setOpen={setOpenIpModel} open={openIpModel} userDetails={medexUser} setIpAdmissionStatus={setIpAdmissionStatus} />
      }
      {isAbhaConfigured && openAbhaPopUp && medexUser?.appUserInfo?.age > 5 &&
        <Modal
          open={openAbhaPopUp}
          footer={null}
          onCancel={() => setOpenAbhaPopUp(false)}
          centered
          width={850}
        >
          <div style={{ textAlign: "center" }}>
            <AbhaRegistration onAbhaCompleted={(data: any) => {
              
              setAbhaInfo({
                abhaNumber: data?.abhaNumber,
                preferredAbhaAddress: data?.preferredAbhaAddress,
                isAbhaVerified: true,
                isAbhaConfigured: isAbhaConfigured,
                abhaMobileNumber: data?.abhaMobileNumber
              });
            }} />
          </div>
        </Modal>
      }
      {alertMessageStatus ? (
        <AlertMesseages
          open={alertMessageStatus}
          setOpen={setAlertMessageStatus}
          message={alertMessage}
        />
      ) : null}
      <Model onClose={() => setOpenModal(false)} show={openModal} />
      {oneHubUserPreferences?.preferenceInfo.customerDashboard.isEnabled ?
        <div className="bg-background h-full w-full">
          <div
            className={
              medexUser?.registrationInfo?.registrationFeeStatus ===
                "COLLECTED" ||
                medexUser?.registrationInfo?.registrationFeeStatus ===
                "NOT_REQUIRED"
                ? classNameForPaidPayment
                : classNameForPendingPayment
            }
          >
            <div className="flex justify-between">
              <div className="pt-4 pb-2 pr-8 grid grid-cols-6 gap-2">
                <div className="sm:col-span-1">
                  <img
                    src={DpPhoto ? DpPhoto : "../images/df.png"}
                    width="40px"
                    height="40px"
                    alt=""
                    className="mx-auto h-16 w-16 rounded-full"
                  />
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-onSurface">
                    Customer Name
                  </dt>
                  <dd className="mt-1 text-2xl text-onSurface lg:text-[16px] break-words">
                    {/* {(FName + " " + LName) || name} */}
                    {utilService.getDisplayName(
                      medexUser?.appUserInfo?.title || '',
                      medexUser?.appUserInfo?.fullName,
                      medexUser?.appUserInfo?.firstName,
                      medexUser?.appUserInfo?.middleName,
                      medexUser?.appUserInfo?.lastName,
                      medexUser?.appUserInfo?.babyOf
                    )}
                  </dd>
                  <div className="relative flex items-start grid grid-cols-6">
                    {medexUser?.appUserInfo?.fdeFeedback?.map(
                      (feedbackType: any, idx: any) =>
                        feedbackType?.isChecked === true ? (
                          <>
                            <div
                              className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                              data-tip={feedbackType?.id}
                            >
                              <img
                                key={idx}
                                className="h-6 w-8 px-1"
                                src={feedbackType?.src}
                                alt="AHLL"
                              />
                            </div>
                          </>
                        ) : null
                    )}
                    <div>
                      {medexUser?.appUserInfo?.identificationDetails
                        ?.isCustomerInternational ? (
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
                      ) : medexUser?.appUserInfo?.identificationDetails
                        ?.isCustomerDomestic ? (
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
                    {medexUser?.appUserInfo?.identificationDetails
                      ?.isCustomerMlc ? (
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
                    {medexUser?.appUserInfo?.identificationDetails
                      ?.isCustomerVip ? (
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
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-onSurface">UHID</dt>
                  <dd className="mt-1 text-sm text-onSurface break-words">
                    {Prisamuhid}
                    {/* {PTitle + "." + FName + " " + MName + " " + LName} */}
                  </dd>
                  <div className="relative flex items-start grid grid-cols-1">
                    {medexUser?.abhaInfo ? <a title="Abha Number"
                      onClick={() => setOpenAbhaPopUp(true)}
                      style={{ color: "#1677ff", cursor: "pointer" }}
                      role="button"
                      tabIndex={0}
                      onKeyPress={(e) => { if (e.key === 'Enter' || e.key === ' ') setOpenAbhaPopUp(true); }}
                    >
                      {medexUser?.abhaInfo?.abhaNumber}
                    </a> : null}
                  </div>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-onSurface">
                    Age | Gender
                  </dt>
                  <dd className="mt-1 text-sm text-onSurface capitalize">
                    {calculateAgeByDOB(medexUser?.appUserInfo?.dobInEpoch)}
                    {/* {calculateAge(medexUser?.appUserInfo?.ageDay, medexUser?.appUserInfo?.ageMonth, medexUser?.appUserInfo?.ageYear)} | {Gender} */}
                  </dd>
                </div>
              </div>
              <div className=" mr-4">

                <div className="sm:col-span-1 flex justify-items-center ml-[3rem] mt-2">
                  {/* <div>
                    <button
                      type="button"
                      onClick={handleDownloadImage}
                      className="ml-4 w-32 mr-4 h-10 text-white bg-green-600 hover:bg-green-700
             focus:ring-4 focus:ring-green-300 font-medium rounded-lg
             text-xs inline-flex items-center"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 ml-2"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 4v10m0 0l-4-4m4 4l4-4M4 20h16"
                        />
                      </svg>

                      <span className="ml-1 mr-2">
                        Download ABHA Card
                      </span>
                    </button>
                  </div> */}
                  {patientActionButtons
                    ? patientActionButtons.map((butons: any, idx: any) => (

                      <div key={idx}>
                        {patientActionButtonTypes?.edit === butons?.key && butons?.value === true ? (
                          <>
                            {medexUser?.deactivatedInfo
                              ?.deactivatedAt ? null : (
                              oneHubUserPreferences?.preferenceInfo.customerDashboard.config.isDeactivatePatientEnable ?
                                <button
                                  key={idx}
                                  type="button"
                                  disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                                  onClick={() =>
                                    router.push({
                                      pathname: `/Registrations/registrationDashboard`,
                                      query: {
                                        prismUHId: Prisamuhid,
                                        editStatus: true,
                                      },
                                    })
                                  }
                                  className="w-20 h-10 text-white bg-primary-500 hover:bg-primary-600 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-xs inline-flex items-center mr-2 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-4 w-4 ml-2"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                    />
                                  </svg>
                                  <span className="px-3">
                                    {patientActionButtonTitles(butons?.key)}
                                  </span>
                                </button>
                                : null
                            )}
                          </>
                        ) : null}
                        {medexUser?.deactivatedInfo
                          ?.deactivatedAt ? null : patientActionButtonTypes?.deactivate ===
                            butons?.key && butons?.value ? (
                          <button
                            type="button"
                            disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                            onClick={() =>
                              router.push({
                                pathname: `/Registrations/patientDeath`,
                                query: {
                                  medexUid: medexUID,
                                },
                              })
                            }
                            className="ml-4 w-[6.5rem] h-10 text-white bg-primary-500 hover:bg-primary-600 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-xs inline-flex items-center mr-2 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4 ml-2"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                            <span className="ml-1 mr-1">
                              {patientActionButtonTitles(butons?.key)}
                            </span>
                          </button>
                        ) : (
                          ""
                        )}
                        {medexUser?.deactivatedInfo?.deactivatedAt ? null : (
                          <>
                            {patientActionButtonTypes?.add_member === butons?.key && butons.value ? (
                              <button
                                type="button"
                                disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                                onClick={() => SearchModalViewHandler()}
                                className="ml-4 w-28 h-10 text-white bg-primary-500 hover:bg-primary-600 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-xs inline-flex items-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-4 w-4 ml-2"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth={2}
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                  />
                                </svg>
                                <span className="ml-1 mr-1">
                                  {patientActionButtonTitles(butons?.key)}
                                </span>
                              </button>
                            ) : (
                              ""
                            )}
                          </>
                        )}
                      </div>
                    ))
                    : null}

                  {show === true && <SearchCommandPalette
                    show={show}
                    setShow={setShow}
                    // setSearchField={setSearchField} // Not used
                    familyTag={familyTag}
                    setFamilyTag={setFamilyTag}
                    primaryUser={primaryUser}
                    displayuserDetails={handleDisplayUserDetails}
                  />}

                </div>
              </div>

            </div>
          </div>
          {/* {console.log(oneHubUserPreferences?.preferenceInfo?.ipModule?.isEnabled, IpPreferences?.preferenceInfo?.ipModule?.ipAdmission?.config?.ipBillingEnable, ipAdmissionStatus, "ipAdmissionStatus")} */}
          <div className="bg-white p-2 border-b border-gray-200 sm:flex sm:items-center sm:justify-between">
            <div className="flex justify-between w-full">
              <h3 className="text-lg pt-2 font-medium leading-6 col-span-2 text-gray-900 ml-2 inline-block align-middle">
                Customer Dashboard
              </h3>
              <div className="flex justify-items-end gap-x-3.5 mt-2">
                {
                  oneHubUserPreferences?.preferenceInfo?.ipModule?.isEnabled && IpPreferences?.preferenceInfo?.ipModule?.ipAdmission?.config?.ipBillingEnable &&
                    ipAdmissionStatus ? (
                    <button
                      value="IP Billing"
                      disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                      onClick={() => window.open(`${config.routingToIPModule()}/registration/patient/list`, "_blank")}
                      className="text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-1 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                    >
                      IP Billing
                    </button>
                  ) : (
                    ipAdmissionStatus ? <span className="text-sm italic text-gray-500">This patient is admitted as an IP patient</span> :
                      oneHubUserPreferences?.preferenceInfo?.ipModule?.isEnabled && IpPreferences?.preferenceInfo?.ipModule?.ipAdmission?.config?.ipAdmissionEnable &&
                      <button
                        value="IP Admission"
                        disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                        onClick={() => setOpenIpModel(true)}
                        className="text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-1 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                      >
                        IP Admission
                      </button>

                  )
                }

                {/* <button
                  value="EmergencyWard"
                  disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                  onClick={(e) => {

                  }}
                  className="text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-1 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                >
                  Emergency Ward
                </button> */}
              </div>
              <div className="flex justify-items-end gap-x-3.5 mt-2">
                {medexUser?.deactivatedInfo?.deactivatedAt
                  ? null
                  : preferenceButtons
                    ? preferenceButtons?.map((butons: any, idx: any) =>
                      butons === MedexOrderType?.CORPORATE_AGREEMENT &&
                        Otype === MedexOrderType?.CORPORATE_AGREEMENT ? (
                        <button
                          key={idx}
                          value={butons}
                          disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                          onClick={(e) => {
                            Placeorder(e.target);
                          }}
                          className="text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-1 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                        >
                          {medexOrderTypeDisplayName(butons)}
                        </button>
                      ) : butons !== MedexOrderType?.CORPORATE_AGREEMENT ? (
                        <button
                          key={idx}
                          value={butons}
                          disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                          onClick={(e) => {
                            Placeorder(e.target);
                          }}
                          className=" text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                        >
                          {medexOrderTypeDisplayName(butons)}
                        </button>
                      ) : null
                    )
                    : null}
              </div>
            </div>
          </div>

          {/* {showPatientDeposit ? (
          // <PatientDeposit/>
          <div className="mb-3">
            <PatientDeposit
              medexUser={medexUser}
            // getPatientData={getPatientData}x
            />
          </div>
        ) : null} */}
          <div className="mx-auto h-full bg-background  grid grid-cols-8 gap-6 mb-4">
            <div className="col-span-8 sm:col-span-8 lg:col-span-8 w-full">
              <div className="text-left" style={{ minHeight: "350px" }}>
                <div>
                  <div className="sm:hidden">
                    <TabsNavigation
                      tabs={tabs}
                      onTabSelected={onTabSelected}
                      classNames={classNames}
                    />
                  </div>
                  <div className="hidden sm:block">
                    <TabsNavigation
                      tabs={tabs}
                      onTabSelected={onTabSelected}
                      classNames={classNames}
                    />
                  </div>
                </div>
                <div className="h-full">{renderSelectedTab()}</div>
              </div>
            </div>
            <div className="h-full col-span-12 sm:col-span-12 lg:col-span-3">
              <div className="bg-white shadow rounded-md">
                {router.query?.showPackage === "hide" ? <div /> : null}
              </div>
            </div>
          </div>
        </div>
        : <NotAuthorized />}

      <CustomerFeedbackSlider
        show={showFeedbackSlider}
        setShow={setShowFeedbackSlider}
        medexUser={medexUser}
        setMedexUser={setMedexUser}
      />
    </div>
  );
}

const TabsNavigation = React.memo(function TabsNavigation({
  tabs,
  onTabSelected,
  classNames,
}: any) {
  return (
    <>
      <label htmlFor="tabs" className="sr-only">
        Select a tab
      </label>
      {/* Use an "onChange" listener to redirect the user to the selected tab URL. */}
      <div className="sm:hidden">
        <select
          id="tabs"
          name="tabs"
          className="block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500"
          defaultValue={tabs?.find((tab: any) => tab?.current).name}
          onChange={(e: any) => {
            const selected = tabs?.find((t: any) => t?.name === e.target.value);
            if (selected) onTabSelected(selected);
          }}
        >
          {tabs?.map((tab: any) => (
            <option key={tab?.name}>{tab?.name}</option>
          ))}
        </select>
      </div>

      <div className="hidden sm:block">
        <nav
          className="relative z-0 flex divide-x divide-gray-200 shadow"
          aria-label="Tabs"
        >
          {tabs?.map((tab: any) => (
            <a
              key={tab?.name}
              onClick={() => onTabSelected(tab)}
              className={classNames(
                tab?.current
                  ? "text-gray-900"
                  : "text-gray-500 hover:text-gray-700",
                "group relative min-w-0 flex-1 bg-white py-4 px-4 text-sm font-medium text-center hover:bg-gray-50 focus:z-10"
              )}
              aria-current={tab?.current ? "page" : undefined}
            >
              <span>{tab?.name}</span>
              <span
                aria-hidden="true"
                className={classNames(
                  tab?.current ? "bg-primary-500" : "bg-transparent",
                  "absolute inset-x-0 bottom-0 h-0.5"
                )}
              />
            </a>
          ))}
        </nav>
      </div>
    </>
  );
});

const CustomerDetailsTab = React.memo(function CustomerDetailsTab({
  loyaltyPoints,
  medexUser,
  Prisamuhid,
  Mnumber,
  Emailid,
  Gender,
  Address,
  relationshipList,
  Otype,
  patientActionButtons,
  feedbackSliderHandler,
}: any) {
  return (
    <div className="grid grid-cols-4 overflow-y-auto scrollbar-hide">
      <div className="bg-white shadow mb-4 col-span-4">
        <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
          <dl className="sm:divide-y sm:divide-gray-200">
            {loyaltyPoints?.isActive == true ? (
              <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
                <dt className="text-sm font-medium text-gray-500">
                  Loyalty Points
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                  {loyaltyPoints?.loyaltyPoints
                    ? `${loyaltyPoints?.loyaltyPoints} (${loyaltyPoints?.tier})`
                    : 0}
                </dd>
              </div>
            ) : null}

            <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
              <dt className="text-sm font-medium text-gray-500">Full name</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                {utilService.getDisplayName(
                  medexUser?.appUserInfo?.title || "",
                  medexUser?.appUserInfo?.fullName,
                  medexUser?.appUserInfo?.firstName,
                  medexUser?.appUserInfo?.middleName,
                  medexUser?.appUserInfo?.lastName,
                  medexUser?.appUserInfo?.babyOf
                )}
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
              <dt className="text-sm font-medium text-gray-500">UHID</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                {Prisamuhid}
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
              <dt className="text-sm font-medium text-gray-500">
                Contact Details
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                {Mnumber} | {Emailid}
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
              <dt className="text-sm font-medium text-gray-500">
                Gender & Age
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0 capitalize">
                {Gender} | {calculateAgeByDOB(medexUser?.appUserInfo?.dobInEpoch)}
                {/* {calculateAge(medexUser?.appUserInfo?.ageDay, medexUser?.appUserInfo?.ageMonth, medexUser?.appUserInfo?.ageYear)} */}
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
              <dt className="text-sm font-medium text-gray-500">Address</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                {Address}
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
              <dt className="text-sm font-medium text-gray-500">
                Family Members
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                <select
                  id="relationdata"
                  name="relationdata"
                  className="block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                >
                  {relationshipList?.map((ele: any, idx: any) => (
                    <option key={idx}>
                      {" "}
                      {ele?.name} - {ele?.relation}
                    </option>
                  ))}
                </select>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {Otype === MedexOrderType.CORPORATE_AGREEMENT ? (
        <div className="bg-white shadow sm:rounded-lg col-span-4">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Sponsor Information
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Customer can avail packages sponsored by the Employer.
            </p>
            {/* {medexUser?.deactivatedInfo?.deactivatedAt ? null : (
              <button
                className=" mt-5 text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                onClick={clearData}
              >Clear Sponsor Data
              </button>
            )} */}
          </div>
          <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-">
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">
                  Sponsor Name/TPA Details
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {medexUser?.employerInfo?.employerName}
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">
                  Employee ID
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {medexUser?.employerInfo?.employeeId}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-gray-500">
                  Supporting Documents
                </dt>
                {/* {medexUser?.employerInfo?.documents?.length > 0 ?  */}
                <dd className="mt-1 text-sm text-gray-900">
                  {medexUser?.employerInfo?.documents?.length &&
                    medexUser?.employerInfo?.documents?.map(
                      (doc: any, idx: any) => (
                        <ul
                          key={idx}
                          role="list"
                          className="border border-gray-200 rounded-md divide-y divide-gray-200"
                        >
                          <li className="pl-3 pr-4 py-3 flex items-center justify-between text-sm">
                            <div className="w-0 flex-1 flex items-center">
                              <PaperClipIcon
                                className="flex-shrink-0 h-5 w-5 text-gray-400"
                                aria-hidden="true"
                              />
                              <span className="ml-2 flex-1 w-0 truncate">
                                {doc.name}
                              </span>
                            </div>
                            <div className="ml-4 flex-shrink-0">
                              <a
                                href={doc.url}
                                target="_blank"
                                className="font-medium text-primary-600 hover:text-primary-500"
                                rel="noreferrer"
                              >
                                Open
                              </a>
                            </div>
                          </li>
                        </ul>
                      )
                    )}
                </dd>
                {/* :
                              <p className="mt-1 text-sm text-gray-900">No Documents avialable. </p>
                              } */}
              </div>
            </dl>
          </div>
        </div>
      ) : null}

      {medexUser?.deactivatedInfo?.deactivatedAt ||
        !patientActionButtons ||
        !patientActionButtons?.find(
          (button: any) =>
            button?.key === patientActionButtonTypes?.customer_feedback &&
            button?.value === true
        ) ? null : (
        <div className="py-2 ml-2 flex">
          <button
            onClick={(e) => feedbackSliderHandler(e)}
            className="underline text-blue-800 mr-2 cursor-pointer"
          >
            Give Feedback
          </button>
        </div>
      )}
    </div>
  );
});
