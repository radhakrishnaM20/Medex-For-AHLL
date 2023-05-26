import { ClipboardListIcon, PaperClipIcon } from "@heroicons/react/outline";

import { useRouter } from "next/router";
import React, { Fragment, useEffect, useState } from "react";
import "react-tabs/style/react-tabs.css";

import {
  MedexOrderType,
  medexOrderTypeDisplayName,
  MedexUserAccess,
  patientActionButtonTitles,
  patientActionButtonTypes,
} from "../../models/MedexOrder";
import Openorders from "../registration/Openorders";
import { useAppSelector } from "../../redux/hooks";
import DepositPanel from "../../components/Deposits/DepositPanel";
import CustomerWalletHistory from "../../components/Billing/CustomerWalletHistory";
import { dobInEpochToAge } from "../../utilities/commons";
import { MedexUser, PatientTypeTags } from "../../models/medexUser";
import ordersService from "../../services/orders.service";
import usersService from "../../services/users.service";
import sponsorsService from "../../services/sponsors.service";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import Reports from "../../components/Billing/Reports";
import AppointmentPanel from "../../components/Appointments/appointementsPanel";
import SearchCommandPalette from "../../components/Home/SearchCommandPalette";
import CustomerFeedbackSlider from "../../components/CustomerDashboard/CustomerFeedbackSlider";
import { darkButtonStyle } from "@novu/shared";
import { dateNew } from "../../components/Billing/ReUsableFunctions";
import Wallet from "../../components/wallet/wallet";
import loyaltyPointsService from '../../services/loyaltyPoints.service';
import GenericDocs from "../../components/Billing/GenericDocs";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import patientDepositService from "../../services/patientDeposit.service";
import utilService from "../../components/Utility/util_service";

// import PatientDeposit from "../../components/Billing/PatientDeposit";
// import PatientDepositHistory from "../../components/Billing/PatientDepositHistory";
class TabNames {
  static CUSTOMER_DETAILS = "Customer Details";
  static ORDERS = "Orders";
  static DEPOSITS = "Deposits";
  static Wallet = "Wallet";
  // static Appointments = "Appointments";
  static Reports = "Reports";
  static GenericDocuments = "Generic Documents";
  // static PatientDeposit = "Patient Deposit";
}

export default function MedexUid() {

  const [Otype, SetOtype] = useState("");
  const [AppUserId, SetAppUserId] = useState<string>();
  const [medexUID, SetMedexUID] = useState<string>();
  const [AppUserDisplayId, SetAppUserDisplayId] = useState<string>();
  const [PTitle, SetPTitle] = useState<string>();
  const [name, setName] = useState<string>();
  const [FName, SetFname] = useState<string>();
  const [MName, SetMname] = useState<string>();
  const [LName, SetLname] = useState<string>();
  const [Dob, SetDob] = useState<any>();
  const [Age, SetAge] = useState<any>();
  const [Months, SetMonths] = useState<string>();
  const [Gender, SetGender] = useState<string>();
  const [Mnumber, SetMnumber] = useState<string>();
  const [Altnumber, SetAltnumber] = useState<string>();
  const [Kinname, SetKinname] = useState<string>();
  const [Kinrelation, SetKinrelation] = useState<string>();
  const [kinaddress, SetKinadd] = useState<string>("");
  const [kinphno, SetKinpno] = useState<string>("");
  const [Address, SetAddress] = useState<string>();
  const [Area, SetArea] = useState<string>();
  const [Pincode, SetPincode] = useState<string>("");
  const [City, SetCity] = useState<string>();
  const [State, SetState] = useState<string>();
  const [Country, SetCountry] = useState<string>();
  const [Bloodgroup, SetBloodgroup] = useState<string>();
  const [Mstatus, SetMstatus] = useState<string>();
  const [Religion, SetReligion] = useState<string>();
  const [attcheddoc, SetDocattach] = useState<string>("");
  const [membertype, SetMembershiptype] = useState<string>("");
  const [DpPhoto, SetDpPhoto] = useState<string>("");
  const [Lang, SetLanguage] = useState<string>();
  const [Emailid, SetEmailid] = useState<string>();
  const [LocationData, setLocationData] = useState([]);
  const [PincodeData, setPincodeData] = useState([]);
  // const [showPatientDeposit, setShowPatientDeposit] = useState(false);
  // const [customerType, setCustomerType] = useState<any>()
  const [Prisamuhid, SetPrisamuhid] = useState("");
  const [getFlowType, setGetFlowType] = useState("");
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  // const [fdeFeedback, setFdeFeedback] = useState<any>();

  //router check
  const routerNew = useRouter();
  routerNew.query?.showPackage;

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
    // { name: TabNames.Appointments, href: "#", current: false, isActive: false },
    { name: TabNames.Reports, href: "#", current: false, isActive: false, value: "isCustomerReportsEnable" },
    { name: TabNames.GenericDocuments, href: "#", current: false, isActive: false, value: "isCustomerGenericDocumentsEnable" },
  ]);
  const [loyaltyPoints, setLoyaltyPoints] = useState({ loyaltyPoints: 0, tier: "", businessUnit: "", storeCode: "", isActive: false });
  const [medexUser, setMedexUser] = useState<any>();
  const patientNumber = medexUser?.appUserInfo?.mobileNumber;

  // corporate

  const [Corpempname, SetCorpempname] = useState<any>("");
  const [Corpempid, SetCorpempid] = useState<any>("");
  const [Corpemptype, SetCorpemptype] = useState<any>("");
  const [CorpempFile, setcorpempFile] = useState<any>("");
  const [isFilePicked1, setIsSelected1] = useState<any>("false");
  const [corporateInfo, SetCorporateInfo] = useState([]);
  const [Corpempupload, setCorpempupload] = useState<any>([]);
  const [patientData, setPatientData] = useState([]);
  const [preferenceButtons, setPreferenceButtons] = useState<any>([]);
  const [registrationInfo, setRegistrationInfo] = useState<any>();
  const [patientActionButtons, setPatientActionButtons] = useState([]);
  const [familyTag, setFamilyTag] = useState(false);
  const [searchField, setSearchField] = useState(true);
  const [show, setShow] = useState(false);
  const [primaryUser, setPrimaryUser] = useState<any>({
    medexUID: null,
    uhId: null,
    fullName: null,
  });
  const [showFeedbackSlider, setShowFeedbackSlider] = useState<any>();
  //******Get Corporate Data API**********//
  const [relationshipList, setFamilyRelationlist] = useState([]);
  const getCorporateInfo = async () => {
    const corpInfo = await sponsorsService.getEmployers();
    const result = JSON.parse(JSON.stringify(corpInfo));
    SetCorporateInfo(result.data.employers);
  };
  const handleChangeFiles1 = (event: any) => {
    setcorpempFile(event.target.files[0]);
    setIsSelected1(true);
  };
  const router = useRouter();
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);
  const getAhllAppScopes = async () => {

    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
      setOneHubUserPreferences(preferneces)
    }

  };
  console.log(oneHubUserPreferences, `oneHubUserPreferencesoneHubUserPreferences`)

  const displayuserDetails = async () => {
    const medexUID = router?.query?.medexUid;
    console.log('router?.query?.medexUid;',router?.query)
    // alert(medexUID);
    const medexUserData = await usersService.getMedexUser(medexUID);
    setMedexUser(() => ({ ...medexUserData }));
    // console.log(medexUserData, "medexUserData");
    if (
      medexUserData?.employerInfo?.employerId === null ||
      medexUserData?.employerInfo?.employerId === undefined ||
      medexUserData?.employerInfo?.employerId === ""
    ) {
      SetOtype(MedexOrderType.RETAIL);
    } else {
      SetOtype(MedexOrderType.CORPORATE_AGREEMENT);
    }

    SetAppUserId(medexUserData?.appUserId);
    SetAppUserDisplayId(medexUserData?.appUserDisplayId);
    SetMedexUID(medexUserData?.medexUID);
    SetPTitle(medexUserData?.appUserInfo?.title);
    setName(medexUserData?.appUserInfo?.babyOf);
    SetFname(medexUserData?.appUserInfo?.firstName);
    SetMname(medexUserData?.appUserInfo?.middleName);
    SetLname(medexUserData?.appUserInfo?.lastName);
    SetDob(medexUserData?.appUserInfo?.ahllDobInEpoch ? medexUserData?.appUserInfo?.ahllDobInEpoch : medexUserData?.appUserInfo?.dobInEpoch);
    SetGender(medexUserData?.appUserInfo?.gender);
    SetMnumber(medexUserData?.appUserInfo?.mobileNumber);
    SetAltnumber(medexUserData?.appUserInfo?.alternativeMobileNumber);
    SetKinname(medexUserData?.appUserInfo?.personalInfo?.relativeName);
    SetKinrelation(medexUserData?.appUserInfo?.personalInfo?.relationType);
    SetAddress(medexUserData?.appUserInfo?.temporaryAddress?.address);
    SetArea(medexUserData?.appUserInfo?.permanentAddress?.address1);
    SetPincode(medexUserData?.appUserInfo?.permanentAddress?.pincode);
    SetCity(medexUserData?.appUserInfo?.city);
    SetState(medexUserData?.appUserInfo?.permanentAddress?.state);
    SetCountry(medexUserData?.appUserInfo?.permanentAddress?.country);
    SetBloodgroup(medexUserData?.appUserInfo?.bloodGroup);
    SetMstatus(medexUserData?.appUserInfo?.personalInfo?.maritalStatus);
    SetReligion(medexUserData?.appUserInfo?.personalInfo?.religion);
    SetLanguage(medexUserData?.appUserInfo?.communication);
    SetEmailid(
      medexUserData?.appUserInfo?.communication?.emailId
        ? medexUserData?.appUserInfo?.communication?.emailId
        : medexUserData?.appUserInfo?.email
    );
    // setCustomerType(medexUserData?.appUserInfo?.fdeFeedback);
    SetDpPhoto(
      medexUserData?.appUserInfo?.dp ||
      medexUserData?.appUserInfo?.capturePicture
    );
    const patage = medexUserData?.appUserInfo?.age?.toString().split(",");
    SetAge(patage?.[0]);
    SetMonths("Years" || patage[1]);
    SetPrisamuhid(medexUserData?.prismUHID);
    setRegistrationInfo({
      registrationFeeRequired:
        medexUserData?.registrationInfo?.registrationFeeRequired,
      registrationFee: Number(medexUserData?.registrationInfo?.registrationFee),
      registrationFeeStatus:
        medexUserData?.registrationInfo?.registrationFeeStatus,
    });
    let primaryFamily = {
      medexUID: medexUID,
      uhId: AppUserDisplayId,
      fullName: MName ? PTitle + " " + FName + " " + MName + " " + LName : PTitle + " " + FName + " " + LName,
    };
    setPrimaryUser(primaryFamily);
    familyRelationData(primaryFamily);
  };
  
  function SearchModalViewHandler() {
    setShow(true);
    setFamilyTag(true);
    let primaryFamily = {
      medexUID: medexUID,
      uhId: AppUserDisplayId,
      fullName: MName ? PTitle + " " + FName + " " + MName + " " + LName : PTitle + " " + FName + " " + LName,
    };
    setPrimaryUser(primaryFamily);
    setSearchField(!searchField);
  }

  // const getHistory = async () => {
  //   const patientDepositHistoryData =
  //     await patientDepositService.getPatientDepositHistoryByAppUserId(
  //       AppUserId
  //     );
  //     console.log("patientDepositHistoryDatafnqenfernf", patientDepositHistoryData?.data?.getHistory?.patientDepsoitHistoryId);
  //     setPatientDepositHistoryId(patientDepositHistoryData?.data?.getHistory?.patientDepsoitHistoryId);
  // };

  useEffect(() => {
    displayuserDetails();
    getScopesFromPreference();
    getPatientActionsFromPreference();
    getTabsFromPreference();

    // familyRelationData()
    // getPatientDeathButtonsFromPreference();
  }, [router?.query, medexUser?.appUserInfo?.mobileNumber, getScopes?.length]);

  const patientDepsoitHistoryId = router.query.patientDepositHistoryId;

  useEffect(() => {
    if (router?.query?.print === 'yes' && medexUID) {
      window.open(`/print/depositPrintPdf?patientDepsoitHistoryId=${patientDepsoitHistoryId}`);
      localStorage.setItem("patientDepsoitHistoryId", `${patientDepsoitHistoryId}`)
      const id = medexUID ? medexUID :medexUser?.medexUID;
      console.log("checking.....",id)
      localStorage.setItem("MedexUId" , medexUID ? medexUID :medexUser?.medexUID)
      router.push({
         pathname: `/customer/${medexUID ? medexUID :medexUser?.medexUID}`,
      });
    }
  },[medexUID])

// const MedexUId = localStorage.getItem("MedexUId");

  console.log(medexUser?.medexUID, "router?.query");

  const getLoyaltyPointsByMobileNo = async (schema: any) => {
    try {
      const objLoyaltyPoints = await loyaltyPointsService.getLoyaltyPointsByMobileNo(schema);
      console.log(objLoyaltyPoints, schema, medexUser, "objLoyaltyPoints");
      setLoyaltyPoints((objloyalty) => ({ ...objloyalty, loyaltyPoints: objLoyaltyPoints?.data?.customerLoyalty?.CustomerData?.AvailableCredits, tier: objLoyaltyPoints?.data?.customerLoyalty?.CustomerData?.Tier }));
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

  // console.log(customerType,"CustomerType updating...!");
  const Placeorder = async (e: any) => {
    let flowName = e.value;
    let employerInfo: any = null;
    if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
      employerInfo = medexUser?.employerInfo;
    }
    console.log("medexUsermedexUser3344", medexUser)


    // console.log(medexUser?.employerInfo?.employerId !== null || medexUser?.employerInfo?.employerId !== undefined || medexUser?.employerInfo?.employerId !== "" , "emp id check")
    medexUser?.employerInfo?.employerId !== null ||
      medexUser?.employerInfo?.employerId !== undefined ||
      medexUser?.employerInfo?.employerId !== ""
      ? (employerInfo = medexUser?.employerInfo)
      : null;
    let billingObject = {
      patientId: AppUserId,
      patientDetails: [
        {
          patientName: "",
          mobileNo: Mnumber,
          emailId: Emailid,
          dobInEpoch: Dob,
          gender: Gender,
          address: Address,
          medexUID: medexUID,
          appUserId: AppUserId,
          appUserDisplayId: AppUserDisplayId,
          //prisamuhid: Prisamuhid,
          appUserInfo: medexUser?.appUserInfo,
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
    };
    billingObject.patientDetails.map((details: any) => {
      if (PTitle === "Baby" && (FName === "" || FName === undefined)) {
        details.patientName = `Baby of ${name}`
      }
      else {
        details.patientName = MName ? (PTitle + " " + FName + " " + MName + " " + LName) : PTitle + " " + FName + " " + LName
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
          query: { visitId: visitdetails.data.ahllVisitId },
        });
      }

      if (flowName === MedexOrderType.RETAIL) {
        router.push({
          pathname: "../billing/retailBill",
          query: { visitId: visitdetails.data.ahllVisitId },
        });

      }

      if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
        router.push({
          pathname: "../billing/corporatebill",
          query: { visitId: visitdetails.data.ahllVisitId },
        });
        // Router.push(
        //   "../billing/corporatebill?visitId=" + visitdetails.data.ahllVisitId
        // );
      }
      // if (flowName === MedexOrderType.ADD_DEPOSIT) {
      //   setShowPatientDeposit(true);
      // }
    }
  };
  const getAgeFromEpoch = (date: any) => {
    return new Date().getFullYear() - new Date(dateNew(date)).getFullYear();
  };
  function classNames(...classes: any) {
    return classes.filter(Boolean).join(" ");
  }

  function onTabSelected(tab: any) {
    setTabs(
      tabs.map((t: any) => {
        t.current = t.name === tab.name;
        return t;
      })
    );
  }


  const getScopesFromPreference = async () => {
    let actionButtons = [{ name: "retail", value: "isRetailBillingEnable" },
    { name: "corporate_agreement", value: "isSponserBillingEnable" },
    { name: "deposits", value: "isDepositsBillingEnable" }]
    if (getScopes?.length > 0) {
      let navPreferences: any = oneHubUserPreferences && oneHubUserPreferences?.preferenceInfo?.customerDashboard?.billing?.config ?
        Object?.keys(oneHubUserPreferences.preferenceInfo.customerDashboard?.billing?.config).map((key: any) => ({
          key: key,
          value: oneHubUserPreferences.preferenceInfo?.customerDashboard?.billing?.config[key]
        })) :
        [];
      let objTabs = actionButtons?.filter((defaultTabs: any) => navPreferences?.some((scopes: any) => scopes?.key === defaultTabs?.value && scopes?.value === true))
     let scopesFromPreference:any =[]
      objTabs.map((tabPreference)=>{
        scopesFromPreference.push(tabPreference?.name)

      })
      // const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.BILLING_BUTTONS);
      // console.log(navPreferences, scopesFromPreference?.[0]?.preferenceInfo?.buttons, "OrderType buttonss");
      setPreferenceButtons(scopesFromPreference)

      const oneApolloConfig = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONE_APOLLO_CONFIG);
      console.log("oneApolloConfig", oneApolloConfig)
      setLoyaltyPoints((objloyalty) => ({
        ...objloyalty, businessUnit: oneApolloConfig?.[0]?.preferenceInfo?.businessUnit,
        storeCode: oneApolloConfig?.[0]?.preferenceInfo?.storeCode, isActive: oneApolloConfig?.[0]?.preferenceInfo?.isActive
      }));
      if (oneApolloConfig?.[0]?.preferenceInfo?.isActive) {
        let schema = {
          MobileNumber: medexUser?.appUserInfo?.mobileNumber,
          BusinessUnit: oneApolloConfig?.[0]?.preferenceInfo?.businessUnit,
          StoreCode: oneApolloConfig?.[0]?.preferenceInfo?.storeCode
        }
        // getLoyaltyPointsByMobileNo(schema);
      }
    }



    // const getScopes = await iamService.getPreferenceByPreferenceType(
    //   PREFERENCE_TYPES.BILLING_BUTTONS
    // );
    // const ButtonsFromPreference = getScopes?.preferenceInfo.buttons;
    // setPreferenceButtons(getScopes?.preferenceInfo.buttons);


  };

  const getPatientActionsFromPreference = async () => {
    console.log(oneHubUserPreferences, `oneHubUserPreferencesPATIENT_MODIFY_ACTIONS`)
    let navPreferences: any = oneHubUserPreferences && oneHubUserPreferences?.preferenceInfo?.customerDashboard ?
      Object?.keys(oneHubUserPreferences.preferenceInfo.customerDashboard.config).map((key: any) => ({
        key: key,
        value: oneHubUserPreferences.preferenceInfo.customerDashboard.config[key]
      })) :
      [];
    // let objTabs = tabs?.filter((defaultTabs: any) => navPreferences?.some((scopes: any) => scopes?.key === defaultTabs?.value && scopes?.value === true))
    // setTabs(() => objTabs);
    console.log(navPreferences, `ArrayArray1111`)
    // if (getScopes?.length > 0) {
    //   const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.PATIENT_MODIFY_ACTIONS);

    setPatientActionButtons(navPreferences)
    // }



  };
  console.log(patientActionButtons, "patient action buttonsss")

  const getTabsFromPreference = async () => {

    if (getScopes?.length > 0) {

      let navPreferences: any = oneHubUserPreferences && oneHubUserPreferences?.preferenceInfo?.customerDashboard?.customerDashboard ?
        Object?.keys(oneHubUserPreferences.preferenceInfo.customerDashboard.customerDashboard).map((key: any) => ({
          key: key,
          value: oneHubUserPreferences.preferenceInfo.customerDashboard.customerDashboard[key]
        })) :
        [];
      let objTabs = tabs?.filter((defaultTabs: any) => navPreferences?.some((scopes: any) => scopes?.key === defaultTabs?.value && scopes?.value === true))


      console.log(objTabs, navPreferences, `objTabsobjTabs`)

      tabs?.map((chkTabs: any) => {
        for (let i = 0; i < objTabs?.length; i++) {
          console.log(objTabs[i].name, `objTabs[i].name`)
          if (objTabs[i].name === chkTabs?.name) {
            chkTabs.isActive = true
          }
        }
      });
      console.log(tabs, "getTabsFromPreference1")

    }
    setTabs([...tabs]);
  };

  // const getPatientDeathButtonsFromPreference = async () => {
  //   const getScopes = await iamService.getPreferenceByPreferenceType(
  //     PREFERENCE_TYPES.PATIENT_DEATH
  //   );
  //   const ButtonsFromPreference = getScopes?.preferenceInfo.buttons;
  //   setPatientDeathButtons(getScopes?.preferenceInfo.buttons);
  //   console.log(ButtonsFromPreference, `getPatientDeathButtonsFromPreference`);

  // };
  const feedbackSliderHandler = (e: any) => {
    setShowFeedbackSlider(true);
  };

  const clearData = (e: any) => {
    setMedexUser([]);
  };

  const renderSelectedTab = () => {
    const selectedTab = tabs.find((t: any) => t.current && t.isActive === true);
    switch (selectedTab?.name) {
      case TabNames.CUSTOMER_DETAILS:
        return (
          <div className="grid grid-cols-4 overflow-y-auto scrollbar-hide">
            <div className="bg-white shadow mb-4 col-span-4">
              <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                <dl className="sm:divide-y sm:divide-gray-200">
                  {
                    loyaltyPoints?.isActive == true ? (<div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
                      <dt className="text-sm font-medium text-gray-500">
                        Loyalty Points
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                        {
                          loyaltyPoints?.loyaltyPoints ?
                            `${loyaltyPoints?.loyaltyPoints} (${loyaltyPoints?.tier})` : 0}
                      </dd>
                    </div>) : null
                  }

                  <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
                    <dt className="text-sm font-medium text-gray-500">
                      Full name
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                    {utilService.getDisplayName(
                      medexUser?.appUserInfo.title || '',
                      medexUser?.appUserInfo.fullName,
                      medexUser?.appUserInfo.firstName,
                      medexUser?.appUserInfo.middleName,
                      medexUser?.appUserInfo.lastName,
                      medexUser?.appUserInfo.babyOf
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
                      {Gender} | {dobInEpochToAge(dateNew(Dob))}
                    </dd>
                  </div>
                  <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
                    <dt className="text-sm font-medium text-gray-500">
                      Address
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                      {Address}
                    </dd>
                  </div>
                  <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
                    <dt className="text-sm font-medium text-gray-500">
                      Family Members
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                      {
                        <select
                          id="relationdata"
                          name="relationdata"
                          className="block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                        >
                          {relationshipList?.map((ele: any, idx: any) => (
                            <option key={idx}> {ele?.name} - {ele?.relation}</option>
                          ))}
                        </select>
                      }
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
            {medexUser?.deactivatedInfo
              ?.deactivatedAt || !patientActionButtons || !patientActionButtons?.find((button: any) => button?.key === patientActionButtonTypes?.customer_feedback && button?.value === true) ? null :
              <div className="py-2 ml-2 flex">
                <button
                  onClick={(e) => feedbackSliderHandler(e)}
                  className="underline text-blue-800 mr-2 cursor-pointer"
                >
                  Give Customer Feedback
                </button>
              </div>
            }

          </div>
        );
      case TabNames.ORDERS:
        return (
          <Openorders
            medexUserId={medexUser?.appUserId ? medexUser?.appUserId : ""}
          />
        );
      case TabNames.DEPOSITS:
        return <DepositPanel medexUser={medexUser} />;
      case TabNames.Wallet:
        return (
          <CustomerWalletHistory
            medexUser={medexUser}
            patientNumber={patientNumber}
          />
        );
      // case TabNames.PatientDeposit:
      //   return (
      //     <PatientDepositHistory
      //       medexUser={medexUser}
      //       patientNumber={AppUserId}
      //     />
      //   );
      // case TabNames.Appointments:
      //   return <AppointmentPanel medexUser={medexUser} />;
      case TabNames.Reports:
        return <Reports medexUser={medexUser} />;

      case TabNames?.GenericDocuments:
        return <GenericDocs medexUserId={medexUser?.appUserId ? medexUser?.appUserId : ""} />
    }
  };

  // console.log("customer info", medexUser);
  // console.log(patientActionButtons?.[0], "patientDeathButtons");

  const classNameForPaidPayment = "bg-surface border-b";
  const classNameForPendingPayment = "bg-yellow-200 border-b";

  // const addDepositHandler = () => {
  //   setShowPatientDeposit(true);
  //   // Router.push({
  //   //   pathname: "/billing/patientDeposit",
  //   //   query: { medexUID: medexUID },
  //   // });
  // };
  return (
    <div className="max-h-screen scrollbar-hide overflow-y-auto">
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
                      medexUser?.appUserInfo.title || '',
                      medexUser?.appUserInfo.fullName,
                      medexUser?.appUserInfo.firstName,
                      medexUser?.appUserInfo.middleName,
                      medexUser?.appUserInfo.lastName,
                      medexUser?.appUserInfo.babyOf
                    )}
                  </dd>
                  {/* <div className="relative flex items-start grid grid-cols-6">
                    {console.log(
                      "customer type handling",
                      medexUser?.appUserInfo?.fdeFeedback
                    )}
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
                  </div> */}
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-onSurface">UHID</dt>
                  <dd className="mt-1 text-sm text-onSurface break-words">
                    {Prisamuhid}
                    {/* {PTitle + "." + FName + " " + MName + " " + LName} */}
                  </dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-onSurface">
                    Age | Gender
                  </dt>
                  <dd className="mt-1 text-sm text-onSurface capitalize">
                    {dobInEpochToAge(dateNew(Dob))} | {Gender}
                  </dd>
                </div>
              </div>
              <div className=" mr-4">
                <div className="sm:col-span-1 flex justify-items-center ml-[3rem] mt-2">

                  {console.log(patientActionButtons, "patientActionButtons")}

                  {patientActionButtons
                    ? patientActionButtons.map((butons: any, idx: any) => (

                      <div key={idx}>
                        {
                          console.log(butons, medexUser?.deactivatedInfo, "medexUser?.deactivatedInfo")
                        }
                        {patientActionButtonTypes?.edit === butons?.key && butons?.value === true ? (
                          <>
                            {medexUser?.deactivatedInfo
                              ?.deactivatedAt ? null : (
                              oneHubUserPreferences?.preferenceInfo.customerDashboard.config.isDeactivatePatientEnable ?
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() =>
                                    router.push({
                                      pathname: `/Registrations/registrationDashboard`,
                                      query: {
                                        prismUHId: Prisamuhid,
                                        editStatus: true,
                                      },
                                    })
                                  }
                                  className="w-20 h-10 text-white bg-primary-500 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-xs inline-flex items-center mr-2 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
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
                            onClick={() =>
                              router.push({
                                pathname: `/Registrations/patientDeath`,
                                query: {
                                  medexUid: medexUID,
                                },
                              })
                            }
                            className="ml-4 w-[6.5rem] h-10 text-white bg-primary-500 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-xs inline-flex items-center mr-2 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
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
                                onClick={() => SearchModalViewHandler()}
                                className="ml-4 w-28 h-10 text-white bg-primary-500 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-xs inline-flex items-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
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

                  <SearchCommandPalette
                    show={show}
                    setShow={setShow}
                    setSearchField={setSearchField}
                    familyTag={familyTag}
                    setFamilyTag={setFamilyTag}
                    primaryUser={primaryUser}
                    displayuserDetails={displayuserDetails}
                  />
                  {/* {
                medexUser?.deactivatedInfo?.deactivatedAt ? null : (
                  <button
                    type="button"
                    onClick={() =>
                      router.push({
                        pathname: `/Registrations/registrationDashboard`,
                        query: {
                          prismUHId: Prisamuhid,
                          editStatus: true,
                        },
                      })
                    }
                    className="ml-4 w-20 h-10 text-white bg-primary-500 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-xs inline-flex items-center mr-2 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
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
                    <span className="px-3">Edit</span>
                  </button>
                )
              } */}

                  {/* {
                medexUser?.deactivatedInfo?.deactivatedAt ? null : (
                  patientDeathButtons?.length > 0 ?
                    patientDeathButtons?.[0] === MedexUserAccess?.DEATH_UPDATE ?
                      <button
                        type="button"
                        onClick={() =>
                          router.push({
                            pathname: `/Registrations/patientDeath`,
                            query: {
                              medexUid: medexUID,
                            },
                          })
                        }
                        className="ml-2 w-28 h-10 -mr-4 text-white bg-primary-500 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-xs inline-flex items-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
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
                        <span className="ml-1 mr-1">De Activate</span>
                      </button> : ""
                    : "")
              } */}
              
                </div>
                <div className="relative pl-12 pt-2 flex items-start grid grid-cols-6">
                    {console.log(
                      "customer type handling",
                      medexUser?.appUserInfo?.fdeFeedback
                    )}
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
              
            </div>
          </div>

          <div className="bg-white p-2 border-b border-gray-200 sm:flex sm:items-center sm:justify-between">
            <div className="flex justify-between w-full">
              <h3 className="text-lg pt-2 font-medium leading-6 col-span-2 text-gray-900 ml-2 inline-block align-middle">
                Customer Dashboard
              </h3>
              <div className="flex justify-items-end gap-x-1.5 mt-2">
                {medexUser?.deactivatedInfo?.deactivatedAt
                  ? null
                  : preferenceButtons
                    ? preferenceButtons.map((butons: any, idx: any) =>
                      butons === MedexOrderType?.CORPORATE_AGREEMENT &&
                        Otype === MedexOrderType?.CORPORATE_AGREEMENT ? (
                        <button
                          key={idx}
                          value={butons}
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
                    <label htmlFor="tabs" className="sr-only">
                      Select a tab
                    </label>
                    {/* Use an "onChange" listener to redirect the user to the selected tab URL. */}
                    <select
                      id="tabs"
                      name="tabs"
                      className="block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                      defaultValue={tabs.find((tab: any) => tab.current).name}
                    >
                      {tabs.map((tab: any) => (
                        <option key={tab.name}>{tab.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="hidden sm:block">
                    <nav
                      className="relative z-0 flex divide-x divide-gray-200 shadow"
                      aria-label="Tabs"
                    >
                      {tabs.map((tab: any, tabIdx: any) => (
                        <a
                          key={tab.name}
                          onClick={() => onTabSelected(tab)}
                          className={classNames(
                            tab.current
                              ? "text-gray-900"
                              : "text-gray-500 hover:text-gray-700",
                            "group relative min-w-0 flex-1 bg-white py-4 px-4 text-sm font-medium text-center hover:bg-gray-50 focus:z-10"
                          )}
                          aria-current={tab.current ? "page" : undefined}
                        >
                          <span>{tab.name}</span>
                          <span
                            aria-hidden="true"
                            className={classNames(
                              tab.current ? "bg-primary-500" : "bg-transparent",
                              "absolute inset-x-0 bottom-0 h-0.5"
                            )}
                          />
                        </a>
                      ))}
                    </nav>
                  </div>
                </div>
                <div className="h-full">{renderSelectedTab()}</div>
              </div>
            </div>
            <div className="h-full col-span-12 sm:col-span-12 lg:col-span-3">
              <div className="bg-white shadow rounded-md">
                {routerNew.query?.showPackage === "hide" ? <div /> : null}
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
