import { Dialog, Transition } from "@headlessui/react";
import Router, { useRouter } from "next/router";
import React, { Fragment, useEffect, useState } from "react";
import userinfo from "../../services/getAppUserId.service";
import OPOrdersInfo from "../../services/OPordersinfo.service";
import iamService from "../../services/iam.service";
import moment from "moment";
import { useForm } from "react-hook-form";
import Openorders from "./Openorders";
import ClosedOrders from "./Closedorders";
import PatientAppointments from "./AppointmentsList";
import searchloc from "../../services/locationsearch.service";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import { route } from "next/dist/server/router";
const data = {
  patregMasterData: {
    Titles: ["Baby", "Master", "Miss", "Mr", "Mrs", "Dr", "M/s"],
    BloodGroups: [
      "A+ve",
      "A-ve",
      "B+ve",
      "B-ve",
      "AB+ve",
      "AB-ve",
      "O+ve",
      "O-ve",
    ],
    Gender: ["Male", "Female", "Transgender", "Others"],
    Maritalstatus: [
      "Single",
      "Married",
      "Unmarried",
      "Unknown",
      "Divorced",
      "Widowed",
      "Annuled",
      "Legally Separated",
      "Living Together",
      "Interlocutory",
      "Separated",
    ],
    Religion: [
      "Agnostic",
      "Atheist",
      "Baha'i",
      "Buddhist",
      "Chinese Folk Religionist",
      "Christian",
      "Confucian",
      "Ethnic Religionist",
      "Hindu",
      "Islam",
      "Jain",
      "Jewish",
      "Muslim",
      "Other",
      "Parsi",
      "Shintoist",
      "Sikh",
      "Spiritist",
      "Unknown",
    ],
    Race: [
      "American Indian or Alaska Native",
      "Asian",
      "Black or African American",
      "Native Hawaiian or Other Pacific Islander",
      "Other Race",
      "White",
    ],
    DocumentTypes: [
      "Aadhaar",
      "Passport",
      "Pancard",
      "Driving License",
      "Voter Id",
      "Others",
    ],
    MembershipTypes: ["Apollo Mitr", "Privilege Card", "Others"],
    PreferredLanguage: [
      "Afar",
      "Abkhazian",
      "Avestan",
      "Afrikaans",
      "Akan",
      "Amharic",
      "Aragonese",
      "Arabic / العربية",
      "Assamese",
      "Avaric",
      "Aymara",
      "Azerbaijani",
      "Bashkir",
      "Belarusian / беларускі",
      "Bulgarian / български",
      "Bihari",
      "Bislama",
      "Bambara",
      "Bengali",
      "Tibetan",
      "Breton",
      "Bosnian",
      "Catalan / català",
      "Chechen",
      "English",
    ],
    SourceOfAwareness: [
      "Ask Apollo App",
      "Camp",
      "Campaign",
      "Corporate Client",
      "Coupons",
      "Credihealth",
      "Digital (Google+website+FB)",
      "Doctor Referral",
      "FM/Radio",
      "Family And Friends",
      "Flyers/Broadsheet/Print Ad",
      "GP Case",
      "HCF",
      "HCF-Doctor Driven",
      "Hoarding/Banner/Signage",
      "Just Dial",
      "On-Site Camp",
      "Pharmacy Cover",
      "Practo",
      "SMS/Email",
      "Stays Near Center",
      "VC Case",
      "Walk-in",
      "Word Of Mouth",
    ],
    PatientEmployerType: [
      "Corporate - PSU",
      "Corporate - Private",
      "Home-Maker",
      "Not Applicable",
    ],
    Nationality: ["Indian", "Foreigner", "Others"],
  },
};
export default function PatientNewvisit({ color }: any,e:any) {
  const { register, handleSubmit, formState } = useForm();
  const { errors } = formState;
  const [userdatafull, setUserData] = useState<any>("");
  const router = useRouter();
  //console.log("app user id : " + router.query.appuserid);  
  const displayuserDetails = async () => {
    const userInfo = await userinfo.getAppUserInfo(router.query.appuserid);            
  //   console.log("dafa"+JSON.stringify(userInfo.data.user));
    setUserData(userInfo.data.user);
};
//   const userdata = JSON.parse(localStorage.getItem("pdetails") || "{}");
  const userdata1 = JSON.parse(JSON.stringify(userdatafull));   
  const page = userdata1?.appUserInfo?.age?.toString().split(",");
  const [Age, SetAge] = useState(page?.[0]);
  //const appuserid = localStorage.getItem("appuserid");
  const appuserid = userdata1?.appUserId;
    
  //****dobInEpoch convert into Date Formate****//
  const myDate = new Date(userdata1?.appUserInfo?.dobInEpoch * 1000);  
  const pedate = moment(myDate).utc(true).format("YYYY-MM-DD");
  const docapp_create = moment().format("DD-MM-YYYY hh:mm");
  const [open, setOpen] = useState(false);
  const [copen, csetOpen] = useState(false);
  const [attcheddoc, SetDocattach] = useState("");
  const [Pincode, SetPincode] = useState("");
  
  
  const [PTitle, SetPTitle] = useState(userdata1?.appUserInfo?.title);
  //alert("Fname : "+userdata1?.appUserInfo?.title);
  let f= userdata1?.appUserInfo?.capturePicture
  //alert(f);
  console.log("User Info : ",userdata1);
  
  const [FName, SetFname] = useState<any>(userdata1?.appUserInfo?.firstName ?? "");
  console.log("First Name :",userdata1?.appUserInfo?.firstName);
  console.log("FName :",FName);
  const [MName, SetMname] = useState(userdata1?.appUserInfo?.middleName);
  const [LName, SetLname] = useState(userdata1?.appUserInfo?.lastName);
  const [Mnumber, SetMnumber] = useState(userdata1?.appUserInfo?.mobileNumber);
  const [Altnumber, SetAltnumber] = useState(userdata1?.appUserInfo?.alternativeMobileNumber);
  
  const [Emailid, SetEmailid] = useState(userdata1?.appUserInfo?.email);
  const [Dob, SetDob] = useState<any>(pedate);
  
  const [Gender, SetGender] = useState(userdata1?.appUserInfo?.gender);
  const [Bloodgroup, SetBloodgroup] = useState(userdata1?.appUserInfo?.bloodGroup);
  const [Religion, SetReligion] = useState(userdata1?.appUserInfo?.personalInfo?.religion);
  const [Kinname, SetKinname] = useState(userdata1?.appUserInfo?.personalInfo?.relativeName);
  
  const [Kinrelation, SetKinrelation] = useState(
    userdata1?.appUserInfo?.personalInfo?.relationType
  );
  const [Address, SetAddress] = useState(userdata1?.appUserInfo?.permanentAddress?.address);
  const [Area, SetArea] = useState(userdata1?.appUserInfo?.permanentAddress?.address1);
  const [City, SetCity] = useState(userdata1?.appUserInfo?.city);
  const [Months, SetMonths] = useState(page?.[1]);
  const [kinaddress, SetKinadd] = useState("");
  const [kinphno, SetKinpno] = useState("");
  const [Mstatus, SetMstatus] = useState(userdata1?.personalInfo?.maritalStatus);
  const [State, SetState] = useState(userdata1?.appUserInfo?.permanentAddress?.state);
  const [membertype, SetMembershiptype] = useState("");
  const [Country, SetCountry] = useState(
    userdata1?.permanentAddress?.country || "India"
  );
  const [Lang, SetLang] = useState(userdata1?.appUserInfo?.communication);
  const [patientphotosrc, setSrc] = useState("");
  const [attchDoc, setSrcDoc] = useState("");
  const [isFilePicked, setIsSelected] = useState<any>("false");
  let orderdate = Math.round(new Date().getTime() / 1000).toString();
  const [inputValue1, setInputValue1] = React.useState<any>("");
  //picture popup
  const [openTab, setOpenTab] = React.useState(1);
  const webcamRef = React.useRef<any>(null);
  const [picture, setPicture] = useState(false);
  const [image, setImage] = useState<any>(undefined);
  const [LocationData, setLocationData] = useState([]);
  const [PincodeData, setPincodeData] = useState([]);
  //****Convert Date into epoch***//
  const pedob = new Date(Dob).valueOf() / 1000;
  console.log("PTitle :"+userdata1?.appUserInfo?.title);
  console.log("address1 :"+userdata1?.appUserInfo?.permanentAddress?.address1);
  //***Calculating Patient Age****//
  const editPatientdob = async (dob: any) => {
    const today = new Date();
    const newStartDate = new Date(dob);
    const newEndDate = new Date(today);
    let result = moment(newEndDate).diff(newStartDate, "days");
    
    //****days calculation****//
    if (result < 30) {
      SetAge(Math.floor(result));
      SetMonths("Day's");
    }
    if (result > 30 && result < 365) {
      SetAge(Math.floor(result / 30));
      SetMonths("Months");
    }
    if (result > 365) {
      SetAge(Math.floor(result / 365));
      SetMonths("Years");
    }
  };
  //************** Search Location  Function Starts ***********//
  const searchLocation = async (e: any) => {
    SetArea(e.target.value);
    e.preventDefault();
    setLocationData([]);
    if (e.target.value !== "" && e.target.value.length >= 1) {
      const searchResult = await searchloc.searchlocName(e.target.value);
      const result = JSON.parse(JSON.stringify(searchResult));
      if (result.data.postal_locations.length > 0) {
        setLocationData([]);
        setLocationData(result.data.postal_locations);
      }
    }
  };
  const showLocationDetails = async (e: any) => {
    setLocationData([]);
    SetCity(e.split("|")[1]);
    SetState(e.split("|")[3]);
    SetPincode(e.split("|")[4]);
    SetArea(e.split("|")[0]);
  };
  //********** Search Location Function End ***********//
  //********* Search Pincode Function Starts **********//
  const searchpincode = async (e: any) => {
    SetPincode(e.target.value);
    e.preventDefault();
    setPincodeData([]);
    if (e.target.value !== "" && e.target.value.length >= 1) {
      const searchpResult = await searchloc.searchlocName(e.target.value);
      const presult = JSON.parse(JSON.stringify(searchpResult));
      if (presult.data.postal_locations.length > 0) {
        setPincodeData([]);
        setPincodeData(presult.data.postal_locations);
      }
    }
  };
  const showPincodeDetails = async (e: any) => {
    setPincodeData([]);
    SetPincode(e.split("|")[4]);
    SetCity(e.split("|")[1]);
    SetState(e.split("|")[3]);
    SetArea(e.split("|")[0]);
  };
  
  //********** Search Pincode Function End ************//
  //********** Update Patient Information Function Starts **********//
  const updatePatientinfo = async () => {

    
    let object = {
      
      appUserId: appuserid || "{}",
      appUserInfo: {
        name: PTitle + "." + FName + " " + MName + " " + LName,
        firstName: FName,
        middleName: MName,
        lastName: LName,
        email: Emailid,
        mobileNumber: Mnumber,
        alternativeMobileNumber: Altnumber,
        age: Age + " " + Months,
        zipcode: Pincode,
        city: City,
        title: PTitle,
        dobInEpoch: pedob,
        gender: Gender,
        dp: userdata1?.appUserInfo?.capturePicture,
        centerId: "10",
        personalInfo: {
          maritalStatus: Mstatus,
          mothersMaidenName: "N/A",
          religion: Religion,
          relationType: Kinrelation,
          relativeName: Kinname,
        },
        identificationDetails: {
          aadharNumber: "N/A",
          addressProof: "N/A",
        },
        personalIdentificationMarks: "N/A",
        incomeGroup: "N/A",
        citizenship: "N/A",
        permanentAddress: {
          address: Address,
          address1: Area,
          pincode: Pincode,
          state: State,
          nationality: "N/A",
          country: Country,
        },
        temporaryAddress: {
          address: Address,
          address1: Area,
          pincode: Pincode,
          state: State,
          nationality: "N/A",
          country: Country,
        },
        isCurrentAddressPermanent: false,
        heightInCm: "N/A",
        weightInKg: "N/A",
        bmi: 0,
        bloodGroup: Bloodgroup,
        communication: Lang,
        employment: true,
        isPriorityCase: true,
        capturePicture: userdata1?.appUserInfo?.capturePicture,
      },
    };
    alert("appuserid : "+JSON.stringify(object));
    //****** Calling Update Patient Inforamtion API ******//
    // const res = await iamService.updateUser(object);
    // const result = JSON.parse(JSON.stringify(res.data));
    // alert(result.message);
    // Router.push("/registration");
  };
  //********* Update Patient Information Function End *******//
  useEffect(() => {
    displayuserDetails();
  }, []);
  const Placeorder = async () => {
    let billingObject = {
      patientId: appuserid,
      patientDetails: [
        {
          patientName:
          userdata1?.appUserInfo?.firstName +
            "." +
            userdata1?.appUserInfo?.middleName +
            " " +
            userdata1?.appUserInfo?.lastName,
          mobileNo: userdata1?.appUserInfo?.mobileNumber,
          emailId: userdata1?.appUserInfo?.email,
          address:
          userdata1?.appUserInfo?.permanentAddress?.address +
            ", " +
            userdata1?.appUserInfo?.permanentAddress?.address1 +
            ", " +
            userdata1?.appUserInfo?.permanentAddress?.state +
            ", " +
            userdata1?.appUserInfo?.permanentAddress?.country +
            ", " +
            userdata1?.appUserInfo?.permanentAddress?.pincode,
        },
      ],
      facilityId: localStorage.getItem("facilityId"),
    };
    const visitdetails = await OPOrdersInfo.PatientNewVisit(billingObject);
    alert("AHLL Visit Id : " + visitdetails.data.ahllVisitId);
    Router.push(
      "../billing/AllComponentViewPage?visitId=" + visitdetails.data.ahllVisitId
    );
  };

  const Familytagging = async () => {
    Router.push(
      "/registration/Familytagging?mobileno=" + userdata1?.appUserInfo?.mobileNumber+ "&appuserid=" + appuserid
    );
  };

  return (
    <>
      <div className="bg-fa h-full">
        <div className="mx-auto py-6 sm:px-6 lg:px-8 h-full">
          <h1 className="text-lg font-medium text-gray-900 mb-3">
            Patient Information
          </h1>

          <div className="grid grid-cols-12 gap-6 mt-4 mb-4">
            <div className="col-span-12 sm:col-span-12 lg:col-span-9">
              <div className="grid grid-cols-12 gap-1">
                <div className="col-span-12 sm:col-span-4 lg:col-span-4">
                  <div className="bg-white shadow rounded-r-none rounded-l-md">
                    <div
                      className="p-2 text-center"
                      style={{ minHeight: "250px" }}
                    >
                      <img
                        className="w-20 h-20 bg-gray-300 rounded-full flex-shrink-0 m-auto"
                        src={userdata1?.appUserInfo?.capturePicture}
                        alt=""
                        onError={(e: any) => {
                          e.target.onerror = null;
                          e.target.src = "../images/df.png";
                        }}
                      />
                      <h3 className="text-lg font-semibold mb-1">
                        {userdata1?.appUserInfo?.name}
                      </h3>
                      <p className="mb-2 font-semibold">{userdata1?.appUserInfo?.email}</p>

                      <button
                        type="button"
                        onClick={() => setOpen(true)}
                        className="text-white bg-cyan-500 hover:bg-cyan-800 focus:ring-4 focus:ring-cyan-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2 dark:bg-cyan-600 dark:hover:bg-cyan-700 dark:focus:ring-cyan-800"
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
                      </button>
                      <button
                        type="button"
                        onClick={() => csetOpen(true)}
                        className="text-white bg-yellow-500 hover:bg-yellow-800 focus:ring-4 focus:ring-yellow-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2 dark:bg-yellow-600 dark:hover:bg-yellow-700 dark:focus:ring-yellow-800"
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
                            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="col-span-12 sm:col-span-8 lg:col-span-8">
                  <div className="bg-white shadow rounded-l-none rounded-r-md">
                    <div className="py-2 px-5" style={{ minHeight: "250px" }}>
                      <div className="grid grid-cols-12 gap-1">
                        <div className="col-span-12 sm:col-span-4 lg:col-span-4 border-b pb-2 mr-4">
                          <p className="text-base font-medium text-slate-400">
                            Gender
                          </p>
                          <p className="text-md font-semibold">
                            {" "}
                            {userdata1?.appUserInfo?.gender}
                          </p>
                        </div>
                        <div className="col-span-12 sm:col-span-4 lg:col-span-4 border-b pb-2 mr-4">
                          <p className="text-base font-medium text-slate-400">
                            Birthday
                          </p>
                          <p className="text-md font-semibold"> {pedate}</p>
                        </div>
                        <div className="col-span-12 sm:col-span-4 lg:col-span-4 border-b pb-2">
                          <p className="text-base font-medium text-slate-400">
                            Mobile No
                          </p>
                          <p className="text-md font-semibold">
                            {" "}
                            {userdata1?.appUserInfo?.mobileNumber}
                          </p>
                        </div>
                        <div className="col-span-12 sm:col-span-4 lg:col-span-4 border-b py-4 mr-4">
                          <p className="text-base font-medium text-slate-400">
                            Address
                          </p>
                          <p className="text-md font-semibold">
                            {" "}
                            {userdata1?.appUserInfo?.permanentAddress?.address}
                          </p>
                        </div>
                        <div className="col-span-12 sm:col-span-4 lg:col-span-4 border-b py-4 mr-4">
                          <p className="text-base font-medium text-slate-400">
                            City
                          </p>
                          <p className="text-md font-semibold">
                            {" "}
                            {userdata1?.appUserInfo?.city}
                          </p>
                        </div>
                        <div className="col-span-12 sm:col-span-4 lg:col-span-4 border-b py-4">
                          <p className="text-base font-medium text-slate-400">
                            Pincode
                          </p>
                          <p className="text-md font-semibold">
                            {" "}
                            {userdata1?.appUserInfo?.permanentAddress?.pincode}
                          </p>
                        </div>
                        <div className="col-span-12 sm:col-span-4 lg:col-span-4 pt-4">
                          <p className="text-base font-medium text-slate-400">
                            Bloodgroup
                          </p>
                          <p className="text-md font-semibold">
                            {" "}
                            {userdata1?.appUserInfo?.bloodGroup}
                          </p>
                        </div>
                        <div className="col-span-12 sm:col-span-4 lg:col-span-4 pt-4">
                          <p className="text-base font-medium text-slate-400">
                            Marital Status
                          </p>
                          <p className="text-md font-semibold">
                            {" "}
                            {userdata1?.appUserInfo?.personalInfo?.maritalStatus}
                          </p>
                        </div>
                        <div className="col-span-12 sm:col-span-4 lg:col-span-4 pt-4">
                          <button
                            onClick={(e) => Familytagging()}
                            type="button"
                            className="inline-flex items-center px-2 py-1 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                          >
                            Family Tagging
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-span-12 sm:col-span-3 lg:col-span-3">
              <div className="bg-white shadow rounded-md">
                <div className="p-2 mx-2" style={{ minHeight: "250px" }}>
                  <p>Details</p>

                  <div className="h-40 bg-gray-200 mt-3 px-2"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-6 mt-4 mb-4">
            <div className="col-span-12 sm:col-span-12 lg:col-span-9">
              <div className="bg-white shadow rounded-md">
                <div className="p-2 text-left" style={{ minHeight: "350px" }}>
                  <div>
                    <Tabs>
                      <div className="flex justify-between items-center">
                        <TabList>
                          <Tab>Orders</Tab>
                          {/* <Tab>Closed Orders</Tab> */}
                          <Tab>Appointments</Tab>
                        </TabList>

                        <button
                          type="button"
                          onClick={() => Placeorder()}
                          className="inline-flex items-center px-2 py-1 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          Place Order
                        </button>
                      </div>

                      <TabPanel>
                        <Openorders />
                      </TabPanel>
                      {/* <TabPanel>
                        <ClosedOrders />
                      </TabPanel> */}
                      <TabPanel>
                        <PatientAppointments />
                      </TabPanel>
                    </Tabs>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-span-12 sm:col-span-12 lg:col-span-3">
              <div className="bg-white shadow rounded-md">
                <div
                  className="py-2 px-4 text-left"
                  style={{ minHeight: "350px" }}
                >
                  <p className="mb-3">Visits</p>
                  <div className="mb-3 relative rounded-lg border border-gray-300 bg-white px-2 py-2 shadow-sm  hover:border-gray-400 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-sm font-medium text-gray-900">
                        Visit Id
                      </p>
                      <span className="px-2 py-1 text-indigo-800 text-xs font-medium bg-indigo-100 rounded-full">
                        V123456
                      </span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-sm font-medium text-gray-900">Date</p>
                      <span className="px-2 py-1 text-indigo-800 text-xs font-medium bg-indigo-100 rounded-full">
                        01-01-2022
                      </span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-sm font-medium text-gray-900">
                        Reason
                      </p>
                      <span className="px-2 py-1 text-indigo-800 text-xs font-medium bg-indigo-100 rounded-full">
                        Reason
                      </span>
                    </div>

                    <div className="text-right">
                      <a className="text-xs text-indigo-800">View All</a>
                    </div>
                  </div>

                  <div className="mb-3 relative rounded-lg border border-gray-300 bg-white px-2 py-2 shadow-sm  hover:border-gray-400 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-sm font-medium text-gray-900">
                        Visit Id
                      </p>
                      <span className="px-2 py-1 text-indigo-800 text-xs font-medium bg-indigo-100 rounded-full">
                        V123456
                      </span>
                    </div>

                    <div className="flex justify-between items-center mb-2">
                      <p className="text-sm font-medium text-gray-900">Date</p>
                      <span className="px-2 py-1 text-indigo-800 text-xs font-medium bg-indigo-100 rounded-full">
                        01-01-2022
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-sm font-medium text-gray-900">
                        Reason
                      </p>
                      <span className="px-2 py-1 text-indigo-800 text-xs font-medium bg-indigo-100 rounded-full">
                        Reason
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Transition.Root show={open} as={Fragment}>
        <Dialog
          as="div"
          className="fixed z-10 inset-0 overflow-y-auto"
          onClose={() => null}
        >
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            </Transition.Child>
            {/* This element is to trick the browser into centering the modal contents. */}
            <span
              className="hidden sm:inline-block sm:align-middle sm:h-screen"
              aria-hidden="true"
            >
              &#8203;
            </span>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle max-w-5xl sm:p-6">
                <form onSubmit={handleSubmit(updatePatientinfo)}>
                  <div>
                    <div className="mt-3 text-left sm:mt-5 mb-3">
                      <Dialog.Title
                        as="h3"
                        className="text-lg leading-6 font-medium text-gray-900"
                      >
                        Edit Patient Details
                      </Dialog.Title>
                    </div>
                  </div>
                  <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    <div className="px-4 py-5 sm:px-6">
                      <h5 className="leading-6 font-medium text-gray-900 mb-3">
                        Basic Information kiran {FName}
                      </h5>

                      <div className="flex justify-end my-3">
                        <img
                          className="w-20 h-20 bg-gray-300 rounded-full flex-shrink-0 shadow-md"
                          src={userdata1?.appUserInfo?.capturePicture}
                          alt=""
                          onError={(e: any) => {
                            e.target.onerror = null;
                            e.target.src = "../images/df.png";
                          }}
                        />
                      </div>

                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                          <label
                            htmlFor="Gender"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Title
                          </label>
                          <select
                            id="title"
                            autoComplete="title"
                            defaultValue={userdata1?.appUserInfo?.title}
                            {...register("title", {
                              required: "Select Title",
                            })}
                            onChange={(e) => SetPTitle(e.target.value)}
                            className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.title ? "in-valid" : ""
                              }`}
                          >
                            <option value="">Select</option>
                            {data.patregMasterData.Titles.map(
                              (item: any, idx: any) => (
                                <option value={item}>{item}</option>
                              )
                            )}
                          </select>
                          <div className="invalid-feedback text-red-500">
                            {errors.title?.message}
                          </div>
                        </div>
                        <div className="col-span-12 sm:col-span-6 lg:col-span-3">
                          <label
                            htmlFor="Full Name"
                            className="block text-sm font-medium text-gray-700"
                          >
                            First Name
                          </label>
                          <input
                            type="text"
                            id="fullname"
                            defaultValue={FName}
                            autoComplete="address-level1"
                            {...register("firstname", {
                              required: "Enter Frist Name",
                            })}
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}                            
                            onChange={(e) => SetFname(e.target.value)}
                            className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.firstname ? "is-invalid" : ""
                              }`}
                          />
                          <div className="invalid-feedback text-red-500">
                            {errors.firstname?.message}
                          </div>
                        </div>
                        <div className="col-span-12 sm:col-span-6 lg:col-span-3">
                          <label
                            htmlFor="Middle Name"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Middle Name
                          </label>
                          <input
                            type="text"
                            id="mname"
                            defaultValue={userdata1?.appUserInfo?.middleName}
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}
                            onChange={(e) => SetMname(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        </div>
                        <div className="col-span-12 sm:col-span-6 lg:col-span-3">
                          <label
                            htmlFor="Last Name"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Last Name
                          </label>
                          <input
                            type="text"
                            id="lname"
                            defaultValue={userdata1?.appUserInfo?.lastName}
                            
                            autoComplete="address-level3"
                            {...register("lname", {
                              required: "Enter Last Name",
                            })}
                            onChange={(e) => SetLname(e.target.value)}
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}
                            className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.lname ? "is-invalid" : ""
                              }`}
                          />
                          <div className="invalid-feedback text-red-500">
                            {errors.lname?.message}
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="Dob"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Date Of Birth
                          </label>
                          <input
                            type="date"
                            id="dob"
                            autoComplete="Dob"
                            defaultValue={pedate}
                            {...register("dob", {
                              required: "Select Date Of Birth",
                            })}
                            onChange={(e) => editPatientdob(e.target.value)}
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}
                            className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.dob ? "is-invalid" : ""
                              }`}
                          />
                          <div className="invalid-feedback text-red-500">
                            {errors.dob?.message}
                          </div>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="Age"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Age
                          </label>
                          <div className="mt-1 relative rounded-md shadow-sm">
                            <input
                              type="text"
                              name="age"
                              id="age"
                              autoComplete="Age"
                              className="block w-full border pl-3 border-gray-300 bg-white rounded-md shadow-sm py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              placeholder="Enter Age"
                              onKeyPress={(event) => {
                                if (!/[0-9]/.test(event.key)) {
                                  event.preventDefault();
                                }
                              }}
                              defaultValue={page?.[0]}
                              value={Age}
                              onChange={(e) => SetAge(e.target.value)}
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center">
                              <label htmlFor="months" className="sr-only">
                                Months
                              </label>
                              <select
                                id="months"
                                name="months"
                                autoComplete="months"
                                defaultValue={page?.[1]}
                                value={Months}
                                onChange={(e) => SetMonths(e.target.value)}
                                className="focus:ring-indigo-500 focus:border-indigo-500 h-full py-2 pl-3 pr-7 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              >
                                <option value="Years">Years</option>
                                <option value="Months">Months</option>
                                <option value="Day's">Day's</option>
                              </select>
                            </div>
                          </div>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="Gender"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Gender
                          </label>
                          <select
                            id="gender"
                            autoComplete="Gender"
                            defaultValue={userdata1?.appUserInfo?.gender}
                            {...register("gender", {
                              required: "Select Gender",
                            })}
                            onChange={(e) => SetGender(e.target.value)}
                            className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.gender ? "is-invalid" : ""
                              }`}
                          >
                            <option value="">Select</option>
                            {data.patregMasterData.Gender.map(
                              (item: any, idx: any) => (
                                <option value={item}>{item}</option>
                              )
                            )}
                          </select>
                          <div className="invalid-feedback text-red-500">
                            {errors.gender?.message}
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                          <label
                            htmlFor=" Mobile Number"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Mobile Number
                          </label>
                          <input
                            type="text"
                            id="mobilenumber"
                            autoComplete="Mobile Number"
                            defaultValue={userdata1?.appUserInfo?.mobileNumber}
                            {...register("mobilenumber", {
                              required: "Enter Mobile Number",
                            })}
                            onKeyPress={(event) => {
                              if (!/[0-9]/.test(event.key)) {
                                event.preventDefault();
                              }
                            }}
                            maxLength={10}
                            onChange={(e) => SetMnumber(e.target.value)}
                            className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.mobilenumber ? "is-invalid" : ""
                              }`}
                          />
                          <div className="invalid-feedback text-red-500">
                            {errors.mobilenumber?.message}
                          </div>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                          <label
                            htmlFor="Alternate Number"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Alternate Number
                          </label>
                          <input
                            type="text"
                            name="alternatenumber"
                            id="alternatenumber"
                            defaultValue={userdata1?.appUserInfo?.alternativeMobileNumber}
                            autoComplete="Alternate Number"
                            onKeyPress={(event) => {
                              if (!/[0-9]/.test(event.key)) {
                                event.preventDefault();
                              }
                            }}
                            maxLength={10}
                            onChange={(e) => SetAltnumber(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        </div>
                      </div>
                      <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
                        Next of Kin Information
                      </h5>
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                          <label
                            htmlFor="Next of Kin - Name"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Name
                          </label>
                          <input
                            type="text"
                            name="kinname"
                            id="kinname"
                            autoComplete="Next of Kin - Name"
                            defaultValue={userdata1?.appUserInfo?.personalInfo?.relativeName}
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}
                            onChange={(e) => SetKinname(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                          <label
                            htmlFor="Next of Kin - Relation"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Relation
                          </label>
                          <input
                            type="text"
                            name="kinrelation"
                            id="kinrelation"
                            autoComplete="Next of Kin - Relation"
                            defaultValue={userdata1?.appUserInfo?.personalInfo?.relationType}
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}
                            onChange={(e) => SetKinrelation(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-12 sm:col-span-3 lg:col-span-12">
                          <label
                            htmlFor="Next of Kin - Address"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Address
                          </label>
                          <textarea
                            name="kinaddress"
                            id="kinaddress"
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}
                            onChange={(e) => SetKinadd(e.target.value)}
                            autoComplete="Next of Kin - Address"
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          ></textarea>
                        </div>
                      </div>
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                          <label
                            htmlFor="Next of Kin - Phone Number"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Phone Number
                          </label>
                          <input
                            type="text"
                            name="kinphonenumber"
                            id="kinphonenumber"
                            autoComplete="Next of Kin - Phone Number"
                            onKeyPress={(event) => {
                              if (!/[0-9]/.test(event.key)) {
                                event.preventDefault();
                              }
                            }}
                            maxLength={10}
                            onChange={(e) => SetKinpno(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        </div>
                      </div>
                      <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
                        Additional Patient Information
                      </h5>
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-12 sm:col-span-3 lg:col-span-12">
                          <label
                            htmlFor="Location"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Address
                          </label>
                          <textarea
                            id="location"
                            autoComplete="Location"
                            defaultValue={userdata1?.appUserInfo?.permanentAddress?.address}
                            {...register("location", {
                              required: "Enter Address",
                            })}
                            onChange={(e) => SetAddress(e.target.value)}
                            className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.location ? "is-invalid" : ""
                              }`}
                          ></textarea>
                          <div className="invalid-feedback text-red-500">
                            {errors.location?.message}
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                          <label
                            htmlFor="Area"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Area
                          </label>
                          <input
                            type="text"
                            id="area"
                            name="area"
                            value={Area ? Area : ""}
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}
                            onChange={searchLocation}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            required
                          />

                          {
                            <>
                              <ul
                                role="list"
                                className="suggestions-list  absolute top-30"
                              >
                                {LocationData?.map((item: any, index) => {
                                  return (
                                    <>
                                      <li
                                        key={item.index}
                                        onClick={(e) =>
                                          showLocationDetails(
                                            item?.localityName +
                                            "|" +
                                            item?.subDistrict +
                                            "|" +
                                            item?.district +
                                            "|" +
                                            item?.state +
                                            "|" +
                                            item?.pincode
                                          )
                                        }
                                      >
                                        {item?.localityName +
                                          "," +
                                          item?.subDistrict +
                                          "," +
                                          item?.district +
                                          "," +
                                          item?.state +
                                          "," +
                                          item?.pincode}
                                      </li>
                                    </>
                                  );
                                })}
                              </ul>
                            </>
                          }
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-6 relative">
                          <label
                            htmlFor="Pincode"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Pincode
                          </label>
                          <input
                            type="text"
                            id="pincode"
                            autoComplete="pincode"
                            maxLength={6}
                            onKeyPress={(event) => {
                              if (!/[0-9]/.test(event.key)) {
                                event.preventDefault();
                              }
                            }}
                            value={Pincode ? Pincode : ""}
                            onChange={searchpincode}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />

                          {
                            <>
                              <ul
                                role="list"
                                className="suggestions-list  absolute top-30"
                              >
                                {PincodeData?.map((pitem: any, index) => {
                                  return (
                                    <>
                                      <li
                                        key={pitem.index}
                                        onClick={(e) =>
                                          showPincodeDetails(
                                            pitem?.localityName +
                                            "|" +
                                            pitem?.subDistrict +
                                            "|" +
                                            pitem?.district +
                                            "|" +
                                            pitem?.state +
                                            "|" +
                                            pitem?.pincode
                                          )
                                        }
                                      >
                                        {pitem?.localityName +
                                          "," +
                                          pitem?.subDistrict +
                                          "," +
                                          pitem?.district +
                                          "," +
                                          pitem?.state +
                                          "," +
                                          pitem?.pincode}
                                      </li>
                                    </>
                                  );
                                })}
                              </ul>
                            </>
                          }
                        </div>
                      </div>
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="City"
                            className="block text-sm font-medium text-gray-700"
                          >
                            City
                          </label>
                          <input
                            type="text"
                            id="city"
                            value={City}
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}
                            onChange={(e) => SetCity(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="State"
                            className="block text-sm font-medium text-gray-700"
                          >
                            State
                          </label>
                          <input
                            type="text"
                            id="state"
                            value={State}
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}
                            onChange={(e) => SetState(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="Country"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Country
                          </label>
                          <input
                            type="text"
                            id="country"
                            value={Country}
                            autoComplete="Country"
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}
                            onChange={(e) => SetCountry(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="Blood Group"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Blood Group
                          </label>
                          <select
                            name="bloodgroup"
                            id="bloodgroup"
                            autoComplete="Blood Group"
                            defaultValue={userdata1?.appUserInfo?.bloodGroup}
                            onChange={(e) => SetBloodgroup(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          >
                            <option value="">Select</option>
                            {data.patregMasterData.BloodGroups.map(
                              (item: any, idx: any) => (
                                <option value={item}>{item}</option>
                              )
                            )}
                          </select>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="Marital Status"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Marital Status
                          </label>
                          <select
                            id="maritalstatus"
                            name="maritalstatus"
                            autoComplete="Marital Status"
                            defaultValue={userdata1?.appUserInfo?.personalInfo?.maritalStatus}
                            onChange={(e) => SetMstatus(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          >
                            <option value="">Select</option>
                            {data.patregMasterData.Maritalstatus.map(
                              (item: any, idx: any) => (
                                <option value={item}>{item}</option>
                              )
                            )}
                          </select>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="Religion"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Religion
                          </label>
                          <select
                            name="religion"
                            id="religion"
                            autoComplete="Religion"
                            onChange={(e) => SetReligion(e.target.value)}
                            defaultValue={userdata1?.appUserInfo?.personalInfo?.religion}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          >
                            <option value="">Select</option>
                            {data.patregMasterData.Religion.map(
                              (item: any, idx: any) => (
                                <option value={item}>{item}</option>
                              )
                            )}
                          </select>
                        </div>
                      </div>
                      <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
                        Identification
                      </h5>
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="docattach"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Documents To Attach
                          </label>
                          <input
                            type="file"
                            name="docattach"
                            id="docattach"
                            autoComplete="docattach"
                            onChange={(e) => SetDocattach(e.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="Identification Type"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Membership Type
                          </label>
                          <select
                            id="identificationtype"
                            name="identificationtype"
                            autoComplete="Identification Type"
                            onChange={(e) => SetMembershiptype(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          >
                            <option value="">Select</option>
                            {data.patregMasterData.MembershipTypes.map(
                              (item: any, idx: any) => (
                                <option value={item}>{item}</option>
                              )
                            )}
                          </select>
                        </div>
                      </div>
                      <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
                        Communication
                      </h5>
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                          <label
                            htmlFor="Preferred Language"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Preferred Language
                          </label>
                          <select
                            id="planguage"
                            name="planguage"
                            autoComplete="Preferred Language"
                            defaultValue={userdata1?.appUserInfo?.communication}
                            onChange={(e) => SetLang(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          >
                            <option value="">Select</option>
                            {data.patregMasterData.PreferredLanguage.map(
                              (item: any, idx: any) => (
                                <option value={item}>{item}</option>
                              )
                            )}
                          </select>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                          <label
                            htmlFor="email-address"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Email ID
                          </label>
                          <input
                            type="text"
                            id="emailaddress"
                            autoComplete="email-address"
                            defaultValue={userdata1?.appUserInfo?.email}
                            {...register("emailaddress", {
                              pattern: {
                                value:
                                  /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/,
                                message: "Enter  Valid Email",
                              },
                            })}
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}
                            onChange={(e) => SetEmailid(e.target.value)}
                            className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.emailaddress ? "is-invalid" : ""
                              }`}
                          />
                          <div className="invalid-feedback text-red-500">
                            {errors.emailaddress?.message}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end mt-5">
                    <button
                      type="button"
                      className="mr-2 inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                      onClick={() => setOpen(false)}
                    >
                      Cancel
                    </button>
                    {/* edit process               */}
                    <button
                      type="submit"
                      className="bg-cyan-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
                    >
                      Save
                    </button>
                  </div>
                </form>
              </div>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
      <Transition.Root show={copen} as={Fragment}>
        <Dialog
          as="div"
          className="fixed z-10 inset-0 overflow-y-auto"
          onClose={() => null}
        >
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            </Transition.Child>
            {/* This element is to trick the browser into centering the modal contents. */}
            <span
              className="hidden sm:inline-block sm:align-middle sm:h-screen"
              aria-hidden="true"
            >
              &#8203;
            </span>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle max-w-5xl sm:p-6">
                <Dialog.Title
                  as="h3"
                  className="text-lg leading-6 font-medium text-gray-900 mb-4"
                >
                  Communication Settings
                </Dialog.Title>
                <div className="grid grid-cols-12 gap-6 mb-4">
                  <div className="col-span-6 sm:col-span-4">
                    <label
                      htmlFor="first-name"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Preferred Language
                    </label>
                    <select className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                      <option value="Telugu">Telugu</option>
                      <option value="Hindi">Hindi</option>
                    </select>
                  </div>
                </div>
                <h3 className="text-lg my-4">Registration</h3>
                <div className="flex flex-col">
                  <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
                      <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Communication
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                <input type="checkbox" /> SMS
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                <input type="checkbox" /> Email
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                New IP Patient Welcome Message
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <input type="checkbox" />
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <input type="checkbox" />
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
                <h3 className="text-lg my-4">Billing</h3>
                <div className="flex flex-col">
                  <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
                      <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Communication
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                <input type="checkbox" /> SMS
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                <input type="checkbox" /> Email
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                Email Bills (Manually)
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <input type="checkbox" />
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <input type="checkbox" />
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                  <button
                    type="button"
                    className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                    onClick={() => csetOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                  >
                    Save
                  </button>
                </div>
              </div>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
    </>
  );
}
