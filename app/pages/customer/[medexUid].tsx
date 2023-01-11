import { PaperClipIcon } from "@heroicons/react/outline";

import Router, { useRouter } from "next/router";
import React, { Fragment, useEffect, useState } from "react";
import "react-tabs/style/react-tabs.css";

import { MedexOrderType, medexOrderTypeDisplayName, MedexUserAccess } from "../../models/MedexOrder";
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
import CustomerFeedbackSlider from "../../components/CustomerDashboard/CustomerFeedbackSlider";
class TabNames {
  static CUSTOMER_DETAILS = "Customer Details";
  static ORDERS = "Orders";
  static DEPOSITS = "Deposits";
  static Wallet = "Wallet";
  static Appointments = "Appointments";
  static Reports = "Reports";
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
  const [customerType, setCustomerType] = useState("")
  const [Prisamuhid, SetPrisamuhid] = useState("");
  const [getFlowType, setGetFlowType] = useState("");
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [fdeFeedback, setFdeFeedback] = useState<any>();

  //router check
  const routerNew = useRouter();
  routerNew.query?.showPackage;

  // Tabs
  const [tabs, setTabs] = useState<any>([
    { name: TabNames.CUSTOMER_DETAILS, href: "#", current: true },
    { name: TabNames.ORDERS, href: "#", current: false },
    { name: TabNames.DEPOSITS, href: "#", current: false },
    // { name: TabNames.Wallet, href: '#', current: false },
    { name: TabNames.Appointments, href: "#", current: false },
    { name: TabNames.Reports, href: "#", current: false },
  ]);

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
  const [preferenceButtons, setPreferenceButtons] = useState([])
  const [registrationInfo, setRegistrationInfo] = useState<any>();
  const [patientDeathButtons, setPatientDeathButtons] = useState([]);
  const [showFeedbackSlider, setShowFeedbackSlider] = useState<any>()
  //******Get Corporate Data API**********//

  const getCorporateInfo = async () => {
    const corpInfo = await sponsorsService.getEmployers();
    const result = JSON.parse(JSON.stringify(corpInfo));
    SetCorporateInfo(result.data.employers);
    console.log("result :: ", result);
  };
  const handleChangeFiles1 = (event: any) => {
    setcorpempFile(event.target.files[0]);
    setIsSelected1(true);
  };
  const router = useRouter();
  console.log(router, "router");

  const displayuserDetails = async () => {
    const medexUID = router?.query?.medexUid;
    // alert(medexUID);
    const medexUserData = await usersService.getMedexUser(medexUID);
    console.log(medexUserData, "mdexUserData");
    setMedexUser(medexUserData);

    if (medexUserData?.employerInfo?.employerId) {
      SetOtype(MedexOrderType.CORPORATE_AGREEMENT);
    } else {
      SetOtype(MedexOrderType.RETAIL);
    }

    console.log(medexUserData, "medexUser?.appUserId");
    SetAppUserId(medexUserData?.appUserId);
    SetAppUserDisplayId(medexUserData?.appUserDisplayId);
    SetMedexUID(medexUserData?.medexUID);
    SetPTitle(medexUserData?.appUserInfo?.title);
    setName(medexUserData?.appUserInfo?.babyOf)
    SetFname(medexUserData?.appUserInfo?.firstName);
    SetMname(medexUserData?.appUserInfo?.middleName);
    SetLname(medexUserData?.appUserInfo?.lastName);
    SetDob(medexUserData?.appUserInfo?.dobInEpoch);
    SetGender(medexUserData?.appUserInfo?.gender);
    SetMnumber(medexUserData?.appUserInfo?.mobileNumber);
    console.log(medexUserData, `medexUserData?.appUserInfo?.mobileNumber`);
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
      setCustomerType(PatientTypeTags.DOMESTIC);
    SetDpPhoto(
      medexUserData?.appUserInfo?.dp || medexUserData?.appUserInfo?.capturePicture
    );
    console.log(medexUserData, "validating date");
    const patage = medexUserData?.appUserInfo?.age?.toString().split(",");
    SetAge(patage?.[0]);
    console.log("age:" + Age);
    SetMonths("Years" || patage[1]);
    SetPrisamuhid(medexUserData?.prismUHID);
    setRegistrationInfo({
      registrationFeeRequired:
        medexUserData?.registrationInfo?.registrationFeeRequired,
      registrationFee: Number(medexUserData?.registrationInfo?.registrationFee),
      registrationFeeStatus: medexUserData?.registrationInfo?.registrationFeeStatus,
    });
  };

  useEffect(() => {
    displayuserDetails();
    getScopesFromPreference();
    getPatientDeathButtonsFromPreference();
  }, [router]);

  const Placeorder = async (e: any) => {
    console.log(e.value, "E in custom button click");
    let flowName = e.value;
    console.log(flowName, "values of flow");
    let employerInfo: any = null;
    if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
      employerInfo = medexUser?.employerInfo;
    }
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
          patientName: PTitle + " " + FName + " " + LName,
          mobileNo: Mnumber,
          emailId: Emailid,
          dobInEpoch: Dob,
          gender: Gender,
          address: Address,
          medexUID: medexUID,
          appUserId: AppUserId,
          appUserDisplayId: AppUserDisplayId,
          //prisamuhid: Prisamuhid,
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
    if (flowName === MedexOrderType.LEADS) {
      Router.push({
        pathname: "/leads/createLead",
        query: { medexUID: medexUID },
      });
    }
    else {
      const visitdetails = await ordersService.PatientNewVisit(billingObject);
      console.log(visitdetails, "VisitDetailssss");
      if (flowName === MedexOrderType.DEPOSIT) {
        Router.push({
          pathname: "/Deposits/createDeposit",
          query: { visitId: visitdetails.data.ahllVisitId },
        });
      }

      if (flowName === MedexOrderType.RETAIL) {
        Router.push(
          "../billing/retailBill?visitId=" + visitdetails.data.ahllVisitId
        );
      }
      // alert("AHLL Visit Id : " + flowName);

      if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
        Router.push(
          "../billing/corporatebill?visitId=" + visitdetails.data.ahllVisitId
        );
      }

      if (flowName === MedexOrderType.CUSTOM) {
        Router.push(
          "../billing/viewCustomPage?visitId=" + visitdetails.data.ahllVisitId
        );
      }
    }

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
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.BILLING_BUTTONS
    );
    const ButtonsFromPreference = getScopes?.preferenceInfo.buttons;
    setPreferenceButtons(getScopes?.preferenceInfo.buttons)
    console.log(ButtonsFromPreference, `getScopesFromPreference`)

  };
  const getPatientDeathButtonsFromPreference = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PATIENT_DEATH
    );
    const ButtonsFromPreference = getScopes?.preferenceInfo.buttons;
    setPatientDeathButtons(getScopes?.preferenceInfo.buttons);
    console.log(ButtonsFromPreference, `getPatientDeathButtonsFromPreference`);

  };
  const feedbackSliderHandler = (e: any) => {
    setShowFeedbackSlider(true)

  }

  const renderSelectedTab = () => {
    const selectedTab = tabs.find((t: any) => t.current);
    switch (selectedTab.name) {
      case TabNames.CUSTOMER_DETAILS:
        return (
          <div className="p-4 grid grid-cols-4 h-full">
            <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-4 col-span-4">
              <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                <dl className="sm:divide-y sm:divide-gray-200">
                  <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
                    <dt className="text-sm font-medium text-gray-500">
                      Full name
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                      {FName + " " + LName}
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
                      {Gender} | {dobInEpochToAge(Dob)} yrs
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
                </dl>
              </div>
            </div>

            {Otype === MedexOrderType.CORPORATE_AGREEMENT ? (
              <div className="bg-white shadow overflow-hidden sm:rounded-lg col-span-4">
                <div className="px-4 py-5 sm:px-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Sponsor Information
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm text-gray-500">
                    Customer can avail packages sponsored by the Employer.
                  </p>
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
                        {medexUser?.employerInfo?.documents?.length && medexUser?.employerInfo?.documents?.map(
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
        <div className="py-2 ml-2 flex">
          <button
            onClick={(e) => feedbackSliderHandler(e)}
            className="underline text-blue-800 mr-2 cursor-pointer"
          >
            Give Customer Feedback
        </button>
      </div> 
          </div>
          
        );
      case TabNames.ORDERS:
        return (
          <Openorders
            medexUserId={medexUser?.appUserId ? medexUser?.appUserId : ""}
          />
        );
      case TabNames.DEPOSITS:
        return <DepositPanel Mnumber={Mnumber} />;
      case TabNames.Wallet:
        return (
          <CustomerWalletHistory
            medexUser={medexUser}
            patientNumber={patientNumber}
          />
        );
      case TabNames.Appointments:
        return (
          <AppointmentPanel medexUser={medexUser} />
        );
      case TabNames.Reports:
        return (
          <Reports medexUser={medexUser} />
        )
    }
  };

  console.log("customer info", medexUser);
  console.log(patientDeathButtons?.[0], "patientDeathButtons");

  const classNameForPaidPayment = "bg-surface border-b";
  const classNameForPendingPayment = "bg-yellow-200 border-b";

  return (
    <div className="h-screen">
      <div className="bg-background h-full">{
        console.log(medexUser, 'medex user data i any')
      }
        <div className={medexUser?.registrationInfo?.registrationFeeStatus === "COLLECTED" || medexUser?.registrationInfo?.registrationFeeStatus === "NOT_REQUIRED" ? classNameForPaidPayment : classNameForPendingPayment}>
          <div className="p-8 grid grid-cols-9 gap-2">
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
              <dd className="mt-1 text-2xl text-onSurface">
                {/* {(FName + " " + LName) || name} */}
                {FName ? PTitle + " " + FName + " " + LName : name}
              </dd>
              {customerType === PatientTypeTags.ARROGANT ?
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="w-6 h-6">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1A3.75 3.75 0 0012 18z" />
            </svg> 
            :
            customerType === PatientTypeTags.DOMESTIC ? 
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="w-6 h-6">
                 <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
              </svg> 
              :
              customerType === PatientTypeTags.INTERNATIONAL ? 

              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="w-6 h-6">
                 <path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
              </svg>
              :
              customerType === PatientTypeTags.MLC ?
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="w-6 h-6">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0012 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 01-2.031.352 5.988 5.988 0 01-2.031-.352c-.483-.174-.711-.703-.59-1.202L18.75 4.971zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 01-2.031.352 5.989 5.989 0 01-2.031-.352c-.483-.174-.711-.703-.59-1.202L5.25 4.971z" />
              </svg>
              :
              customerType === PatientTypeTags.VIP ?
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="w-6 h-6">
                <path stroke-linecap="round" stroke-linejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
              </svg>
              :
              null  
            }
              
 

            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-onSurface">UHID</dt>
              <dd className="mt-1 text-sm text-onSurface">
                {Prisamuhid}
                {/* {PTitle + "." + FName + " " + MName + " " + LName} */}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-onSurface">
                Gender | Age
              </dt>
              <dd className="mt-1 text-sm text-onSurface capitalize">
                {" "}
                {Gender} | {dobInEpochToAge(Dob)} yrs
              </dd>
            </div>
            <div className="sm:col-span-2 flex justify-items-end ml-20">
              {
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
                    className="text-white bg-primary-500 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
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
                    <span className="px-4">Edit</span>
                  </button>
                )
              }
              {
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
                        className="text-white bg-primary-500 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4"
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
                        <span className="px-4">De Activate</span>
                      </button> : ""
                    : "")
              }



            </div>
          </div>
        </div>

        <div className=" bg-white p-4 border-b border-gray-200 pb-5 sm:flex sm:items-center sm:justify-between">
          <div className="w-full grid grid-cols-2 gap-2">
            <h3 className="text-lg font-medium leading-6 text-gray-900 ml-2 inline-block align-middle">
              Customer Dashboard
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {
                medexUser?.deactivatedInfo?.deactivatedAt ? null :
                  preferenceButtons ? preferenceButtons.map((butons: any) => (
                    <button
                      // disabled={Otype === MedexOrderType.CORPORATE_AGREEMENT}
                      value={butons}
                      onClick={(e) => {
                        Placeorder(e.target);
                      }}
                      className=" text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                    >
                      {medexOrderTypeDisplayName(butons)}
                    </button>
                  )) : null}
            </div>
          </div>


          {/* <div className="mt-3 sm:mt-0 sm:ml-4 flex flex-row gap-x-4">
            <button
              value={MedexOrderType.DEPOSIT}
              onClick={(e) => {
                Placeorder(e.target);
              }}
              className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              Create Deposit
            </button>

            <button
              value={MedexOrderType.CUSTOM}
              onClick={(e) => {
                Placeorder(e.target);
              }}
              type="button"
              className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              Custom Bill
            </button>
            {Otype === MedexOrderType.CORPORATE_AGREEMENT ? (
              <button
                value={MedexOrderType.CORPORATE_AGREEMENT}
                onClick={(e) => {
                  Placeorder(e.target);
                }}
                type="button"
                className="inline-flex items-center rounded-md border border-transparent bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                Corporate Bill
              </button>
            ) : (
              ""
            )}
            <button
              value={MedexOrderType.RETAIL}
              onClick={(e) => {
                Placeorder(e.target);
              }}
              type="button"
              className="inline-flex items-center rounded-md border border-transparent bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              Retail Bill
            </button>
          </div> */}
        </div>

        <div className="mx-auto h-full bg-background overflow-hidden grid grid-cols-8 gap-6 mb-4">
          <div className="col-span-8 sm:col-span-8 lg:col-span-8">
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
                      <option key={tab.name}

                      >{tab.name}</option>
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
                          "group relative min-w-0 flex-1 overflow-hidden bg-white py-4 px-4 text-sm font-medium text-center hover:bg-gray-50 focus:z-10"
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

      <CustomerFeedbackSlider 

      show={showFeedbackSlider}
      setShow={setShowFeedbackSlider}
      fdeFeedback = {fdeFeedback}
      setFdeFeedback = {setFdeFeedback}
      medexUser = {medexUser}
      setMedexUser = {setMedexUser}
      
      />
    </div>
  );
}
