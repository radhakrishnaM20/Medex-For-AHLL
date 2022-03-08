import { Dialog, Transition } from "@headlessui/react";
import axios from "axios";
import Router, { useRouter } from "next/router";
import React, { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import Webcam from "react-webcam";
import { nanoid } from "nanoid";
import blobService from "../../services/blob.service";
import directAppointment from "../../services/doctorappointment.sevice";
import OPOrdersInfo from "../../services/OPordersinfo.service";
import iamService from "../../services/iam.service";
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import Bookappointment from "./Bookappointment";
import Pharmacy from "./Pharmacy";
import Pathology from "./Pathology";
import Healthpackages from "./Healthpackages";
import Radiology from "./Radiology";
const videoConstraints = {
width: 300,
height: 200,
facingMode: "user",
};
const Doctors = [
{
id: 1,
Doctorname: "Dr.Ramesh (MBBS)",
Specialization: "General Physician",
Consultationfee: 500,
},
{
id: 2,
Doctorname: "Dr.Karthik Reddy (MBBS)",
Specialization: "Orthopedic",
Consultationfee: 1500,
},
{
id: 3,
Doctorname: "Dr.Ajay Jain (MBBS)",
Specialization: "General Physician",
Consultationfee: 1000,
},
{
id: 4,
Doctorname: "Dr.Radha Kumari (MBBS)",
Specialization: "Gynecology",
Consultationfee: 1800,
},
{
id: 5,
Doctorname: "Dr.Rakesh Kumari (MBBS)",
Specialization: "Gynecology",
Consultationfee: 800,
},
];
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
export default function PatientNewvisit({ color }: any) {


  var divs = ["Menu1", "Menu2", "Menu3", "Menu4", "Menu5"];
  var visibleDivId: string | null = null;
  function toggleVisibility(divId: string | null) {
    if(visibleDivId === divId) {
      //visibleDivId = null;
    } else {
      visibleDivId = divId;
    }
    hideNonVisibleDivs();
  }
  function hideNonVisibleDivs() {
    let i, divId, div:any;
    for(i = 0; i < divs.length; i++) {
      divId = divs[i];
      div = document.getElementById(divId);
      if(visibleDivId === divId) {
        div.style.display = "block";
      } else {
        div.style.display = "none";  
       
      }
    }
  }
  
  
  const responsive = {
  superLargeDesktop: {
  // the naming can be any, depends on you.
  breakpoint: { max: 4000, min: 3000 },
  items: 5
  },
  desktop: {
  breakpoint: { max: 3000, min: 1024 },
  items: 4
  },
  tablet: {
  breakpoint: { max: 1024, min: 464 },
  items: 2
  },
  mobile: {
  breakpoint: { max: 464, min: 0 },
  items: 1
  }
  };






const userdata = JSON.parse(localStorage.getItem("pdetails") || "{}");
const appuserid = localStorage.getItem("appuserid");
const [openTab, setOpenTab] = React.useState(1);
const [open, setOpen] = useState(false);
const [copen, csetOpen] = useState(false);
const [baopen, setbaOpen] = useState(false);
const [picture, setPicture] = useState(false);
const [changesrc, setSrc] = useState("");
const [Pincode, SetPincode] = useState(userdata.permanentAddress.pincode);
const [List, setApplist] = useState
<any>
([]);
const [Orderslist, setOrderslist] = useState
<any>
([]);
const webcamRef = React.useRef
<any>
(null);
const [image, setImage] = useState
<any>
(undefined);
const [PTitle, SetPTitle] = useState(userdata.title);
const [FName, SetFname] = useState(userdata.firstName);
const [MName, SetMname] = useState(userdata.middleName);
const [LName, SetLname] = useState(userdata.lastName);
const [Mnumber, SetMnumber] = useState(userdata.mobileNumber);
const [Altnumber, SetAltnumber] = useState(userdata.alternativeMobileNumber);
const [Emailid, SetEmailid] = useState(userdata.email);
const [Dob, SetDob] = useState("");
const [Age, SetAge] = useState(userdata.age);
const [Gender, SetGender] = useState(userdata.gender);
const [Bloodgroup, SetBloodgroup] = useState(userdata.bloodGroup);
const [Religion, SetReligion] = useState(userdata.personalInfo.religion);
const [Kinname, SetKinname] = useState(userdata.personalInfo.relativeName);
const [Kinrelation, SetKinrelation] = useState(
userdata.personalInfo.relationType
);
const [Address, SetAddress] = useState(userdata.permanentAddress.address);
const [Area, SetArea] = useState(userdata.permanentAddress.address1);
const [City, SetCity] = useState(userdata.city);
const [Months, SetMonths] = useState("");
const [kinaddress, SetKinadd] = useState("");
const [kinphno, SetKinpno] = useState("");
const [Mstatus, SetMstatus] = useState("");
const [State, SetState] = useState("");
const [attcheddoc, SetDocattach] = useState("");
const [membertype, SetMembershiptype] = useState("");
const [Country, SetCountry] = useState(userdata.permanentAddress.country);
const [Lang, SetLang] = useState(userdata.communication);
const [docid, SetDocId] = useState("");
const [docname, SetDocName] = useState
<any>
("");
const [docspec, SetDocSpec] = useState("");
const [docfee, SetDocFee] = useState("");
const capture = React.useCallback(() => {
const imageSrc = webcamRef.current.getScreenshot();
setImage(imageSrc);
}, [webcamRef]);
const addnewpatient = async () => {
Router.push("/registration/newvisit");
};
const [selectedFile, setSelectedFile] = useState
<any>
();
const [isFilePicked, setIsSelected] = useState
<any>
("false");
let orderdate = Math.round(new Date().getTime() / 1000).toString();
const changeHandler = (event: any) => {
setSelectedFile(event.target.files[0]);
setIsSelected(true);
};
//Code for uploading the captured webcam image file to blob server
const handlePicture = async () => {
let base64 = await fetch(image);
let blob = await base64.blob();
const formData = new FormData();
formData.append("file", blob);
const photoid = nanoid();
const data = {
photoid: photoid,
"thumbnailWidth:": 100,
thumbnailHeight: 100,
file: formData,
};
const uploadResult = await blobService.uploadBlob(data);
const result = JSON.parse(JSON.stringify(uploadResult));
setSrc(result.data.data.blobUrl);
setPicture(false);
//alert(result.data.data.blobUrl);
//alert(result.data.data.thumbnailUrl);
// console.log(result);
};
//Code for uploading the selected attachment image file to blob server
const handleSubmission = async () => {
const formData = new FormData();
formData.append("file", selectedFile);
const photoid = nanoid();
const data = {
photoid: photoid,
"thumbnailWidth:": 65,
thumbnailHeight: 65,
file: formData,
};
const uploadResult = await blobService.uploadBlob(data);
const result = JSON.parse(JSON.stringify(uploadResult));
//console.log(result);
setSrc(result.data.data.blobUrl);
setPicture(false);
// alert(result.data.data.blobUrl);
//alert(result.data.data.thumbnailUrl);
// console.log(result);
};
//code for booking current appointment with available doctor (immediate appointment)
const bookAppointmentImmedt = async () => {
let data = {
patientInfo: {
patientId: appuserid,
firstName: userdata.firstName,
lastName: userdata.lastName,
dobInEpoch: userdata.dobInEpoch,
gender: userdata.gender,
email: userdata.email,
},
requestedSpeciality: docspec,
bookingType: "IMMEDIATE",
};
const appointmentResult = await directAppointment.newAppointment(data);
const result = JSON.parse(JSON.stringify(appointmentResult));
/// console.log(result);
alert(result.data.message);
// console.log("userdata :"+userdata);
let billingObject = {
patientId: appuserid,
itemList: {
itemType: "OP Doctor Appointment Fee",
itemTotalPrice: docfee,
isPaymentRequired: "true",
isRemoved: "false",
itemDetails: {
itemId: docid,
itemName: docname,
visitId: "",
itemQty: "1",
itemPrice: docfee,
others: "",
},
},
orderPrice: docfee,
orderDate: orderdate,
discountAmount: "0",
couponDetails: "0",
patientDetails: {
patientName: userdata.firstName + "." + userdata.lastName,
mobileNo: userdata.mobileNumber,
emailId: userdata.email,
address:
userdata.permanentAddress.address +
"," +
userdata.permanentAddress.address1 +
"," +
userdata.permanentAddress.pincode +
"," +
userdata.permanentAddress.country,
},
status: "Open",
};
//calling registration fee collection method
const billingres = await OPOrdersInfo.OPDoctorAppImmediateFee(
billingObject
);
// console.log(billingres);
alert("AHLL Order Id : " + billingres.data.ahllOrderId);
AppointmentsList();
setbaOpen(false);
};
//code for booking current appointment with available doctor (immediate appointment)
const AppointmentsList = async () => {
let data = {
startDate: 1646118912,
patientId: appuserid,
};
const appointmentListResult = await directAppointment.listAppointments(
data
);
const result = appointmentListResult; //JSON.parse(JSON.stringify(appointmentListResult));
//console.log(result.data.data);
setApplist(result.data.data);
//alert(setApplist);
};
//code for getordersbypatient id
const Ordersbyid = async () => {
let data = {
patientId: appuserid,
};
const ordersResult = await OPOrdersInfo.Getordersbyid(data);
const idresult = ordersResult; //JSON.parse(JSON.stringify(appointmentListResult));
//console.log(idresult.data.ahllOrder);
setOrderslist(idresult.data.ahllOrder);
};
const showDoctorDetails = async (doctordtls: any) => {
let docdtls = doctordtls.split(",");
// alert("id"+docdtls[0]);
// alert("name"+docdtls[1]);
// alert("spec"+docdtls[2]);
// alert("fee"+docdtls[3]);
SetDocId(docdtls[0]);
SetDocName(docdtls[1]);
SetDocSpec(docdtls[2]);
SetDocFee(docdtls[3]);
};
useEffect(() => {
AppointmentsList();
Ordersbyid();
}, []);
//Update Patient Information code
const updatePatientinfo = async () => {
let object = {
appUserId: JSON.parse(appuserid || "{}"),
appUserInfo: {
name: PTitle + "." + FName + " " + MName + " " + LName,
firstName: FName,
middleName: MName,
lastName: LName,
email: Emailid,
mobileNumber: Mnumber,
alternativeMobileNumber: Altnumber,
age: Age,
zipcode: Pincode,
city: City,
title: PTitle,
dobInEpoch: Dob,
gender: Gender,
dp: "ii",
centerId: "10",
personalInfo: {
relationType: Kinrelation,
relativeName: Kinname,
mothersMaidenName: "N/A",
religion: Religion,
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
nationality: "N/A",
country: Country,
},
temporaryAddress: {
address: Address,
address1: Area,
pincode: Pincode,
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
capturePicture: "No",
},
};
console.log(object);
const res = await iamService.updateUser(object);
// console.log(res);
const result = JSON.parse(JSON.stringify(res.data));
// //console.log(result.message);
alert(result.message);
Router.push("/registration");
};
//console.log(localStorage.getItem('pdetails'));
return (
<>
<div className="bg-gray-100 h-full">
   <div className="mx-auto py-12 sm:px-6 lg:px-8 h-full">
      <h1 className="text-lg font-medium text-gray-900 mb-3">
         Patient Information
      </h1>
      <div className="mb-4 rounded-lg bg-gray-200 overflow-hidden divide-y divide-gray-200 sm:divide-y-0 sm:grid sm:grid-cols-3 sm:gap-px">
         <div className="relative group bg-white p-6">
            <div className="absolute right-3">
               <button type="button" onClick={() =>
                  setOpen(true)} className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                     <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
               </button>
               <button type="button" onClick={() =>
                  csetOpen(true)} className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                     <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                     <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
               </button>
            </div>
            <h3 className="mr-6 text-small mb-2">
               <span className="text-cyan-600 text-md font-medium">
               Name :
               </span>{" "}
               {userdata?.name}{" "}
            </h3>
            <h3 className="mr-6 text-medium mb-2">
               <span className="text-cyan-600 text-md font-medium">
               Date of Birth :
               </span>{" "}
               {userdata?.dobInEpoch}
            </h3>
            <h3 className="mr-6 text-medium mb-2">
               <span className="text-cyan-600 text-md font-medium">
               Age :{" "}
               </span>
               {userdata?.age} Years
            </h3>
            <h3 className="mr-6 text-medium mb-2">
               <span className="text-cyan-600 text-md font-medium">
               Gender :{" "}
               </span>
               {userdata?.gender}
            </h3>
         </div>
         <div className="relative group bg-white p-6">
            <h3 className="mr-6 text-medium mb-2">
               <span className="text-cyan-600 text-md font-medium">
               Mobile No :
               </span>{" "}
               {userdata?.mobileNumber}
            </h3>
            <h3 className="mr-6 text-medium mb-2">
               <span className="text-cyan-600 text-md font-medium">
               Address :
               </span>{" "}
               {userdata?.permanentAddress?.address +
               "," +
               userdata?.permanentAddress?.address1 +
               "," +
               userdata?.permanentAddress?.pincode +
               "," +
               userdata?.permanentAddress?.country}
            </h3>
            <h3 className="mr-6 text-medium">
               <span className="text-cyan-600 text-md font-medium">
               Nationality :{" "}
               </span>
               {userdata?.permanentAddress?.nationality}
            </h3>
         </div>
         <div className="relative group bg-white p-6">
            <div className="text-center">
               <div className="mb-3">
                  {" "}
                  <img
                     className="w-20 h-20 bg-gray-300 rounded-full flex-shrink-0 m-auto"
                     src={changesrc}
                     alt=""
                     />
               </div>
               <button
                  type="button"
                  onClick={() => setPicture(true)}
               className="mt-3 inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
               >
               Take Picture
               </button>
            </div>
         </div>
      </div>
      <div className="mt-6 mb-4">
        
      
   <div style={{ position: "relative" }}>
   <Carousel responsive={responsive} autoPlay={false} className="shadow">
      <div className='flex justify-center py-8 bg-indigo-200 bg-opacity-25'>
        <a href="#" onClick={() => toggleVisibility('Menu1')}>
         <div className="flex items-center text-sm font-medium text-gray-500">
            <img src="../images/appointment.png" className='w-9 h-9 mr-3' />
            <h4 className='text-xl'>Book Appointment</h4>
         </div>
         </a>
      </div>
      <div className='flex justify-center py-8 bg-indigo-200 bg-opacity-25'>
      <a href="#" onClick={() => toggleVisibility('Menu2')}>
         <div className="flex items-center text-sm font-medium text-gray-500">
            <img src="../images/pharmacy.png" className='w-9 h-9 mr-3' />
            <h4 className='text-xl'>Pharmacy</h4>
         </div>
         </a>
      </div>
      <div className='flex justify-center py-8 bg-indigo-200 bg-opacity-25'>
      <a href="#" onClick={() => toggleVisibility('Menu3')}>
         <div className="flex items-center text-sm font-medium text-gray-500">
            <img src="../images/pathology.png" className='w-9 h-9 mr-3' />
            <h4 className='text-xl'>Pathology</h4>
         </div>
         </a>
      </div>
      <div className='flex justify-center py-8 bg-indigo-200 bg-opacity-25'>
      <a href="#" onClick={() => toggleVisibility('Menu4')}>
         <div className="flex items-center text-sm font-medium text-gray-500">
            <img src="../images/ct-scan.png" className='w-9 h-9 mr-3' />
            <h4 className='text-xl'> Radiology</h4>
         </div>
         </a>
      </div>
      <div className='flex justify-center py-8 bg-indigo-200 bg-opacity-25'>
      <a href="#" onClick={() => toggleVisibility('Menu5')}>
         <div className="flex items-center text-sm font-medium text-gray-500">
            <img src="../images/packages.png" className='w-9 h-9 mr-3' />
            <h4 className='text-xl'> Packages</h4>
         </div>
         </a>
      </div>
   </Carousel>
</div>

  <div id="Menu1"><Bookappointment/></div>
  <div id="Menu2"><Pharmacy/></div>
  <div id="Menu3"><Pathology/></div>
  <div id="Menu4"><Radiology/></div> 
  <div id="Menu5"><Healthpackages/></div>

      </div>
      <div className="mb-3 rounded-lg bg-gray-200 overflow-hidden divide-y divide-gray-200 sm:divide-y-0 sm:grid sm:grid-cols-2 sm:gap-px">
         <div className="relative group bg-white p-6">
            <h1 className="text-lg font-medium text-gray-900 mb-4">
               Order's Information (Total Order's : {Orderslist.length})
            </h1>
            <div className="overflow-x-auto">
               <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                     <tr>
                        <th
                           scope="col"
                           className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                           >
                           Sno
                        </th>
                        <th
                           scope="col"
                           className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                           >
                           Order ID
                        </th>
                        <th
                           scope="col"
                           className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                           >
                           Order Date / Time
                        </th>
                        <th
                           scope="col"
                           className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                           >
                           Description
                        </th>
                        <th
                           scope="col"
                           className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                           >
                           Amount
                        </th>
                     </tr>
                  </thead>
                  <tbody>
                     {Orderslist.map((item: any, idx: any) => (
                     <tr key={idx}>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                           {idx + 1}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                           {item?.orderId}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                           {item?.orderDate}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                           {item?.itemList.itemDetails.itemName}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                           {item?.itemList.itemDetails.itemPrice}
                        </td>
                     </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>
         <div className="relative group bg-white p-6">
            <h1 className="text-lg font-medium text-gray-900">
               Appointments Information (Total Appointments : {List.length})
            </h1>
            <button
               type="button"
               onClick={() => setbaOpen(true)}
            className="mt-3 mb-4 inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
            Book Appointment (Immediate)
            </button>
            <div className="overflow-x-auto" style={{ maxHeight: "300px" }}>
            <table className="min-w-full divide-y divide-gray-200">
               <thead className="bg-gray-50">
                  <tr>
                     <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                        Sno
                     </th>
                     <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                        Appointment Type
                     </th>
                     <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                        Name
                     </th>
                     <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                        Speciality
                     </th>
                     <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                        Status
                     </th>
                     <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                        Reason
                     </th>
                  </tr>
               </thead>
               <tbody>
                  {List.map((item: any, idx: any) => (
                  <tr key={idx}>
                     <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {idx + 1}
                     </td>
                     <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {item?.bookingType}
                     </td>
                     <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {item?.patientInfo?.firstName +
                        " " +
                        item?.patientInfo?.lastName}
                     </td>
                     <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {item?.requestedSpeciality}
                     </td>
                     <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {item?.status}
                     </td>
                     <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {item?.declineInfo?.reason}
                     </td>
                  </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>
   </div>
</div>
</div>
<Transition.Root show={open} as={Fragment}>
   <Dialog
      as="div"
      className="fixed z-10 inset-0 overflow-y-auto"
      onClose={setOpen}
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
               <div>
                  <div className="mt-3 text-left sm:mt-5">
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
                        Basic Information
                     </h5>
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
                              name="title"
                              autoComplete="title"
                              defaultValue={userdata.title}
                              onChange={(e) =>
                              SetPTitle(e.target.value)}
                              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              required
                              >
                              <option value="">Select</option>
                              {data.patregMasterData.Titles.map(
                              (item: any, idx: any) => (
                              <option value={item}>{item}</option>
                              )
                              )}
                           </select>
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
                              name="fullname"
                              id="fullname"
                              defaultValue={userdata.firstName}
                              autoComplete="address-level1"
                              onChange={(e) => SetFname(e.target.value)}
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
                           />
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
                              name="mname"
                              id="mname"
                              defaultValue={userdata.middleName}
                              autoComplete="address-level2"
                              onChange={(e) => SetMname(e.target.value)}
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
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
                              name="lname"
                              id="lname"
                              defaultValue={userdata.lastName}
                              autoComplete="address-level3"
                              onChange={(e) => SetLname(e.target.value)}
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
                           />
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
                              name="dob"
                              id="dob"
                              autoComplete="Dob"
                              defaultValue={userdata.dobInEpoch}
                              onChange={(e) => SetDob(e.target.value)}
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
                           />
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
                                 defaultValue={userdata.age}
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
                                    onChange={(e) =>
                                    SetMonths(e.target.value)}
                                    className="focus:ring-indigo-500 focus:border-indigo-500 h-full py-2 pl-3 pr-7 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                    >
                                    <option>Years</option>
                                    <option>Months</option>
                                    <option>Day's</option>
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
                              name="gender"
                              autoComplete="Gender"
                              defaultValue={userdata.gender}
                              onChange={(e) =>
                              SetGender(e.target.value)}
                              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              required
                              >
                              <option value="">Select</option>
                              {data.patregMasterData.Gender.map(
                              (item: any, idx: any) => (
                              <option value={item}>{item}</option>
                              )
                              )}
                           </select>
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
                              name=" mobilenumber"
                              id="mobilenumber"
                              autoComplete="Mobile Number"
                              defaultValue={userdata?.mobileNumber}
                              onChange={(e) => SetMnumber(e.target.value)}
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
                           />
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
                              autoComplete="Alternate Number"
                              defaultValue={userdata.alternativeMobileNumber}
                              onChange={(e) => SetAltnumber(e.target.value)}
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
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
                              defaultValue={userdata.personalInfo.relativeName}
                              onChange={(e) => SetKinname(e.target.value)}
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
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
                              defaultValue={userdata.personalInfo.relationType}
                              onChange={(e) => SetKinrelation(e.target.value)}
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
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
                              onChange={(e) => SetKinadd(e.target.value)}
                           autoComplete="Next of Kin - Address"
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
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
                           //value={Kinpno}
                           onChange={(e) => SetKinpno(e.target.value)}
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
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
                              name="location"
                              onChange={(e) => SetAddress(e.target.value)}
                           autoComplete="Location"
                           defaultValue={userdata.permanentAddress.address}
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
                           ></textarea>
                        </div>
                     </div>
                     <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-12 sm:col-span-3 lg:col-span-12">
                           <label
                              htmlFor="Area"
                              className="block text-sm font-medium text-gray-700"
                              >
                           Area
                           </label>
                           <textarea
                              id="area"
                              name="area"
                              autoComplete="Area"
                              defaultValue={userdata.permanentAddress.address1}
                              onChange={(e) => SetArea(e.target.value)}
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
                           ></textarea>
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
                           <select
                              id="city"
                              name="city"
                              autoComplete="City"
                              defaultValue={userdata.city}
                              onChange={(e) =>
                              SetCity(e.target.value)}
                              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              required
                              >
                              <option value="">Select</option>
                              <option value="Hyderabad">Hyderabad</option>
                              <option value="Vijayawada">Vijayawada</option>
                           </select>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                           <label
                              htmlFor="State"
                              className="block text-sm font-medium text-gray-700"
                              >
                           State
                           </label>
                           <select
                              id="state"
                              name="state"
                              autoComplete="State"
                              defaultValue={userdata.state}
                              onChange={(e) =>
                              SetState(e.target.value)}
                              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              required
                              >
                              <option value="">Select</option>
                              <option value="Telangana">Telangana</option>
                              <option value="Andhrapadesh">Andhrapadesh</option>
                           </select>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                           <label
                              htmlFor="Country"
                              className="block text-sm font-medium text-gray-700"
                              >
                           Country
                           </label>
                           <select
                              id="country"
                              name="country"
                              autoComplete="Country"
                              defaultValue={userdata.permanentAddress.country}
                              onChange={(e) =>
                              SetCountry(e.target.value)}
                              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              required
                              >
                              <option value="">Select</option>
                              <option value="India">India</option>
                           </select>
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
                              defaultValue={userdata.bloodGroup}
                              onChange={(e) =>
                              SetBloodgroup(e.target.value)}
                              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              required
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
                           //value={Mstatus}
                           onChange={(e) => SetMstatus(e.target.value)}
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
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
                              onChange={(e) =>
                              SetReligion(e.target.value)}
                              defaultValue={userdata.personalInfo.religion}
                              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              required
                              >
                              <option value="">Select</option>
                              {data.patregMasterData.Religion.map(
                              (item: any, idx: any) => (
                              <option value={item}>{item}</option>
                              )
                              )}
                           </select>
                        </div>
                        <div className="grid grid-cols-12 gap-6 mb-3">
                           <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                              <label
                                 htmlFor="Next of Kin - Phone Number"
                                 className="block text-sm font-medium text-gray-700"
                                 >
                              Pincode
                              </label>
                              <input
                                 type="text"
                                 name="kinphonenumber"
                                 id="kinphonenumber"
                                 autoComplete="Next of Kin - Phone Number"
                                 defaultValue={userdata.zipcode}
                                 onChange={(e) => SetPincode(e.target.value)}
                              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              required
                              />
                           </div>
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
                           // value={Rfecility}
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
                           //value={Identtype}
                           onChange={(e) => SetMembershiptype(e.target.value)}
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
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
                              defaultValue={userdata.communication}
                              onChange={(e) =>
                              SetLang(e.target.value)}
                              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              required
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
                              name="emailaddress"
                              id="emailaddress"
                              autoComplete="email-address"
                              defaultValue={userdata.email}
                              onChange={(e) => SetEmailid(e.target.value)}
                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                           required
                           />
                        </div>
                     </div>
                  </div>
               </div>
               <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                  <button
                     type="button"
                     className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                     onClick={() => setOpen(false)}
                  >
                  Cancel
                  </button>
                  {/* edit process               */}
                  <button
                     type="button"
                     onClick={updatePatientinfo}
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
<Transition.Root show={copen} as={Fragment}>
   <Dialog
      as="div"
      className="fixed z-10 inset-0 overflow-y-auto"
      onClose={csetOpen}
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
<Transition.Root show={picture} as={Fragment}>
   <Dialog
      as="div"
      className="fixed z-10 inset-0 overflow-y-auto"
      onClose={setPicture}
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
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-sm sm:w-full sm:p-6">
               <div>
                  <div className="mt-3 text-center sm:mt-5">
                     <Dialog.Title
                        as="h3"
                        className="text-lg leading-6 font-medium text-gray-900"
                        >
                        Change Photo
                     </Dialog.Title>
                     <div className="mt-2">
                        <div className="flex flex-wrap">
                           <div className="w-full">
                              <ul
                                 className="flex mb-0 list-none flex-wrap pt-3 pb-4 flex-row"
                                 role="tablist"
                                 >
                                 <li className="-mb-px mr-2 last:mr-0 flex-auto text-center">
                                    <a
                                    className={
                                    "text-xs font-bold uppercase px-5 py-3 shadow-lg rounded block leading-normal " +
                                    (openTab === 1
                                    ? "text-teal-500 bg-" + color + "-600"
                                    : "text-" + color + "-600 bg-white")
                                    }
                                    onClick={(e) => {
                                    e.preventDefault();
                                    setOpenTab(1);
                                    }}
                                    data-toggle="tab"
                                    href="#link1"
                                    role="tablist"
                                    >
                                    webcam
                                    </a>
                                 </li>
                                 <li className="-mb-px mr-2 last:mr-0 flex-auto text-center">
                                    <a
                                    className={
                                    "text-xs font-bold uppercase px-5 py-3 shadow-lg rounded block leading-normal " +
                                    (openTab === 2
                                    ? "text-teal-500 bg-" + color + "-600"
                                    : "text-" + color + "-600 bg-white")
                                    }
                                    onClick={(e) => {
                                    e.preventDefault();
                                    setOpenTab(2);
                                    }}
                                    data-toggle="tab"
                                    href="#link2"
                                    role="tablist"
                                    >
                                    Attachment
                                    </a>
                                 </li>
                              </ul>
                              <div className="relative flex flex-col min-w-0 break-words bg-white w-full mb-6 shadow-lg rounded">
                                 <div className="px-4 py-5 flex-auto">
                                    <div className="tab-content tab-space">
                                       <div
                                       className={openTab === 1 ? "block" : "hidden"}
                                       id="link1"
                                       >
                                       <div>
                                          {!image ? (
                                          <div>
                                             <Webcam
                                                audio={false}
                                                ref={webcamRef}
                                                screenshotFormat="image/jpeg"
                                                videoConstraints={videoConstraints}
                                                />
                                          </div>
                                          ) : (
                                          <img src={image} alt="test-ilustartion" />
                                          )}
                                          <br />
                                          <button
                                             className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                             onClick={() =>
                                          !image ? capture() : setImage(undefined)
                                          }
                                          >
                                          {!image ? "Capture photo" : "Take photo"}
                                          </button>
                                       </div>
                                       <div className="mt-5 sm:mt-6 flex">
                                          <button
                                             type="button"
                                             className="mr-3 inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                             onClick={() => setPicture(false)}
                                          >
                                          Close
                                          </button>
                                          <button
                                             type="button"
                                             className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                             onClick={handlePicture}
                                             >
                                          Upload
                                          </button>
                                       </div>
                                    </div>
                                    {/* tab1 */}
                                    <div
                                    className={openTab === 2 ? "block" : "hidden"}
                                    id="link2"
                                    >
                                    <input type="file" onChange={changeHandler} />
                                    <div className="mt-5 sm:mt-6 flex">
                                       <button
                                          type="button"
                                          className="mr-3 inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                          onClick={() => setPicture(false)}
                                       >
                                       Close
                                       </button>
                                       <button
                                          type="button"
                                          className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                          onClick={handleSubmission}
                                          >
                                       Upload
                                       </button>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
      </div>
      </div>
      </Transition.Child>
      </div>
   </Dialog>
</Transition.Root>
<Transition.Root show={baopen} as={Fragment}>
   <Dialog
      as="div"
      className="fixed z-10 inset-0 overflow-y-auto"
      onClose={setbaOpen}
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
            <div className="relative inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle max-w-5xl sm:p-6">
               <div>
                  <div className="mt-3 sm:mt-5">
                     <Dialog.Title
                        as="h3"
                        className="text-lg leading-6 font-medium text-gray-900"
                        >
                        Appointment Booking
                     </Dialog.Title>
                     <div className="mt-2">
                        <div className="grid grid-cols-12 gap-6 mb-3">
                           <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                              <label className="block text-sm font-medium text-gray-700">
                              Name : {userdata?.name}
                              </label>
                           </div>
                           <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                              <label className="block text-sm font-medium text-gray-700">
                              Gender : {userdata?.gender}
                              </label>
                           </div>
                           <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                              <label className="block text-sm font-medium text-gray-700">
                              Mobile No : {userdata?.mobileNumber}
                              </label>
                           </div>
                        </div>
                     </div>
                     <div className="mt-2">
                        <div className="grid grid-cols-12 gap-6 mb-3">
                           <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                              <label
                                 htmlFor="Gender"
                                 className="block text-sm font-medium text-gray-700"
                                 >
                              Doctor Name
                              </label>
                              <select
                              id="doctitle"
                              name="doctitle"
                              autoComplete="doctitle"
                              //value={Gender}
                              onChange={(e) => showDoctorDetails(e.target.value)}
                              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              required
                              >
                              <option value="">Select</option>
                              {Doctors.map((item: any, idx: any) => (
                              <option
                              value={
                              item?.id +
                              "," +
                              item?.Doctorname +
                              "," +
                              item?.Specialization +
                              "," +
                              item?.Consultationfee
                              }
                              >
                              {item?.Doctorname}
                              </option>
                              ))}
                              </select>
                           </div>
                           <div className="col-span-12 sm:col-span-6 lg:col-span-4">
                              <label
                                 htmlFor="Full Name"
                                 className="block text-sm font-medium text-gray-700"
                                 >
                              Specialization
                              </label>
                              <input
                              type="text"
                              name="specialization"
                              id="specialization"
                              // value={FName}
                              autoComplete="address-level1"
                              value={docspec}
                              onChange={(e) => SetDocSpec(e.target.value)}
                              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              required
                              />
                           </div>
                           <div className="col-span-12 sm:col-span-6 lg:col-span-4">
                              <label
                                 htmlFor="Full Name"
                                 className="block text-sm font-medium text-gray-700"
                                 >
                              Consultation fee
                              </label>
                              <input
                                 type="text"
                                 name="fee"
                                 id="fee"
                                 value={docfee}
                                 autoComplete="address-level1"
                                 onChange={(e) => SetDocFee(e.target.value)}
                              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              required
                              />
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
               <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                  <button
                     type="button"
                     className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                     onClick={() => setbaOpen(false)}
                  >
                  Cancel
                  </button>
                  <button
                     type="button"
                     className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:col-start-2 sm:text-sm"
                     onClick={() => bookAppointmentImmedt()}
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