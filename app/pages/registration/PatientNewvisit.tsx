import { Dialog, Transition } from "@headlessui/react";
import axios from "axios";
import Router, { useRouter } from "next/router";
import React, { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import Webcam from "react-webcam";
import { nanoid } from 'nanoid';
import blobService from "../../services/blob.service";
import directAppointment from "../../services/doctorappointment.sevice"
import OPOrdersInfo from "../../services/OPordersinfo.service";
import iamService from "../../services/iam.service";
const videoConstraints = {
  width: 300,
  height: 200,
  facingMode: "user",
};
const Doctors = [
  {
    "id":1,
    "Doctorname":"Dr.Ramesh (MBBS)",
    "Specialization":"General Physician",
    "Consultationfee":500
  },
  {
    "id":2,
    "Doctorname":"Dr.Karthik Reddy (MBBS)",
    "Specialization":"Orthopedic",
    "Consultationfee":1500
  },
  {
    "id":3,
    "Doctorname":"Dr.Ajay Jain (MBBS)",
    "Specialization":"General Physician",
    "Consultationfee":1000
  },
  {
    "id":4,
    "Doctorname":"Dr.Radha Kumari (MBBS)",
    "Specialization":"Gynecology",
    "Consultationfee":1800
  },
  {
    "id":5,
    "Doctorname":"Dr.Rakesh Kumari (MBBS)",
    "Specialization":"Gynecology",
    "Consultationfee":800
  }
];
export default function PatientNewvisit({ color }: any) {
  const [openTab, setOpenTab] = React.useState(1);
  const [open, setOpen] = useState(false);
  const [copen, csetOpen] = useState(false);
  const [baopen, setbaOpen] = useState(false);
  const [picture, setPicture] = useState(false);
  const [changesrc, setSrc] = useState("");
  const [Identdoc, SetIdentdoc] = useState("");
  const[List, setApplist] = useState<any>([]);
  const webcamRef = React.useRef<any>(null);
  const [image, setImage] = useState<any>(undefined);
  const [PTitle, SetPTitle] = useState("");
  const [Name, Setname] = useState("");
  const [FName, SetFname] = useState("");
  const [MName, SetMname] = useState("");
  const [LName, SetLname] = useState("");
  const [Mnumber, SetMnumber] = useState("");
  const [Altnumber, SetAltnumber] = useState("");
  const [Emailid, SetEmailid] = useState("");
  const [Dob, SetDob] = useState("");
  const [Age, SetAge] = useState("");
  const [Months, SetMonths] = useState("");
  const [Gender, SetGender] = useState("");
  const [Bloodgroup, SetBloodgroup] = useState("");
  const [Patientcategory, SetPatientcategory] = useState("");
  const [Mstatus, SetMstatus] = useState("");
  const [Religion, SetReligion] = useState("");
  const [Race, SetRace] = useState("");
  const [Identtype, SetIdenttype] = useState("");
  const [Identno, SetIdentno] = useState("");
  const [Kinname, SetKinname] = useState("");
  const [Kinrelation, SetKinrelation] = useState("");
  const [Kinadd, SetKinadd] = useState("");
  const [Kinpno, SetKinpno] = useState("");
  const [Address, SetAddress] = useState("");
  const [Area, SetArea] = useState("");
  const [City, SetCity] = useState("");
  const [State, SetState] = useState("");
  const [Country, SetCountry] = useState("");
  const [Geocode, SetGeocode] = useState("");
  const [Olduhid, SetOlduhid] = useState("");
  const [Csms, SetCsms] = useState("");
  const [Cemail, SetCemail] = useState("");
  const [Rfecility, SetRfecility] = useState("");
  const [Membershiptype, SetMembershiptype] = useState("");
  const [Lang, SetLang] = useState("");
  const [Communication, SetCommunication] = useState("");
  const [Emp, SetEmp] = useState("");
  const [Emptype, SetEmptype] = useState("");
  const [Empid, SetEmpid] = useState("");
  const [Proof, SetProof] = useState("");
  const [docid,SetDocId] = useState("");
  const [docname,SetDocName] = useState<any>("");
  const [docspec,SetDocSpec] = useState("");
  const [docfee,SetDocFee] = useState("");
  const [Referedby, SetReferedby] = useState("");
  const userdata = JSON.parse(localStorage.getItem("pdetails"));
  const appuserid = localStorage.getItem("appuserid");
  const AppUserId = localStorage.getItem("appuserid");
  const capture = React.useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    setImage(imageSrc);
  }, [webcamRef]);

  const addnewpatient = async () => {
    Router.push("/registration/newvisit");
  };

  const [selectedFile, setSelectedFile] = useState<any>();
  const [isFilePicked, setIsSelected] = useState<any>("false");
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
    formData.append('file', blob);
    const photoid = nanoid();
    const data = { "photoid": photoid, "thumbnailWidth:": 100, "thumbnailHeight": 100, "file": formData };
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
    formData.append('file', selectedFile);
    const photoid = nanoid();
    const data = { "photoid": photoid, "thumbnailWidth:": 65, "thumbnailHeight": 65, "file": formData };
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
      "patientInfo": {
        "patientId": appuserid,
        "firstName": userdata.firstName,
        "lastName": userdata.lastName,
        "dobInEpoch": userdata.dobInEpoch,
        "gender": userdata.gender,
        "email": userdata.email
      },
      "requestedSpeciality": docspec,
      "bookingType": "IMMEDIATE"
    };
    const appointmentResult = await directAppointment.newAppointment(data);
    const result = JSON.parse(JSON.stringify(appointmentResult));
   /// console.log(result);
    alert(result.data.message);

    // console.log("userdata :"+userdata);
    let billingObject={   
      patientId:appuserid,
      itemList:{
          itemType:"OP Doctor Appointment Fee",
          itemTotalPrice:docfee,
          isPaymentRequired:"true",
          isRemoved:"false",
          itemDetails:
              {
              itemId:docid,
              itemName:docname,
              visitId:"",
              itemQty:"1",
              itemPrice:docfee,
              others:""
              }        
      },
  orderPrice:docfee,
  orderDate:orderdate,
  discountAmount:"0",
  couponDetails:"0",
      patientDetails:
      {
      patientName: userdata.firstName+"."+userdata.lastName,
      mobileNo: userdata.mobileNumber,
      emailId: userdata.email,
      address:userdata.permanentAddress.address + ',' + userdata.permanentAddress.address1 + ',' + userdata.permanentAddress.pincode + ',' + userdata.permanentAddress.country
  },
      status:"Open" 
  }
           //calling registration fee collection method 
          const billingres= await OPOrdersInfo.OPDoctorAppImmediateFee(billingObject);
         // console.log(billingres);        
         alert("AHLL Order Id : "+billingres.data.ahllOrderId);

    AppointmentsList();
    setbaOpen(false);
  };
//code for booking current appointment with available doctor (immediate appointment)
const AppointmentsList = async () => {
  let data = {
      "startDate": 1646118912,
      "patientId": appuserid     
    };
  const appointmentListResult = await directAppointment.listAppointments(data);
  const result =appointmentListResult; //JSON.parse(JSON.stringify(appointmentListResult));
 //console.log(result.data.data);
  setApplist(result.data.data);
  //alert(setApplist);

 
};
const showDoctorDetails = async (doctordtls:any) => {
  let docdtls=doctordtls.split(",")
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
},[]);
 //Update Patient Information code
 const updatePatientinfo = async () => {
  let object = {
    appUserInfo: {
      appUserId: AppUserId,
      name: PTitle + "." + FName + " " + MName + " " + LName,
      firstName: FName,
      middleName: MName,
      lastName: LName,
      email: Emailid,
      mobileNumber: Mnumber,
      alternativeMobileNumber: Altnumber,
      age: Age,
      zipcode: Geocode,
      city: City,
      title: PTitle,
      dobInEpoch: 1234567890,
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
        aadharNumber: Identdoc,
        addressProof: Identtype,
      },
      personalIdentificationMarks: "A mole in the left eye.",
      incomeGroup: "B Group",
      citizenship: "Indian",
      permanentAddress: {
        address: Address,
        address1: Area,
        pincode: Geocode,
        nationality: "Indian",
        country: Country,
      },
      temporaryAddress: {
        address: Address,
        address1: Area,
        pincode: Geocode,
        nationality: "Indian",
        country: Country,
      },
      isCurrentAddressPermanent: false,
      heightInCm: "N/A",
      weightInKg: "N/A",
      bmi: 0,
      bloodGroup: Bloodgroup,
      communication: null,
      employment: true,
      isPriorityCase: true,
      capturePicture: "No",
    },
  };
  const res = await iamService.updateUser(object);
 // console.log(res);
  const result = JSON.parse(JSON.stringify(res.data));
  //console.log(result.message);
  alert(result.message);
};
  return (
    <>
      <div className="bg-gray-100 h-full">
        <div className="mx-auto py-12 sm:px-6 lg:px-8 h-full">
          <div className="bg-white px-4 py-4 shadow rounded-lg mb-4">
            <div className="flex place-items-end">

              <a onClick={() => setOpen(true)} className="mr-6">
                Edit Patient Details
              </a>
              <a onClick={() => csetOpen(true)}>Edit Communication Settings</a>
            </div>
          </div>
          <h1 className="text-lg font-medium text-gray-900 mb-3">Patient Information</h1>
                <div className="mb-4 rounded-lg bg-gray-200 overflow-hidden divide-y divide-gray-200 sm:divide-y-0 sm:grid sm:grid-cols-3 sm:gap-px">
                <div className="relative group bg-white p-6">                           
                  <h3 className="mr-6 text-small mb-2"><span className="text-cyan-600 text-md font-medium">Name :</span> {userdata?.name} </h3>
                  <h3 className="mr-6 text-medium mb-2"><span className="text-cyan-600 text-md font-medium">Date of Birth :</span> {userdata?.dobInEpoch}</h3>
                  <h3 className="mr-6 text-medium mb-2"><span className="text-cyan-600 text-md font-medium">Age : </span>{userdata?.age} Years</h3>
                  <h3 className="mr-6 text-medium mb-2"><span className="text-cyan-600 text-md font-medium">Gender : </span>{userdata?.gender}</h3>
                  </div>
                  <div className="relative group bg-white p-6">
                  <h3 className="mr-6 text-medium mb-2"><span className="text-cyan-600 text-md font-medium">Mobile No :</span> {userdata?.mobileNumber}</h3>
                  <h3 className="mr-6 text-medium mb-2"><span className="text-cyan-600 text-md font-medium">Address :</span> {userdata?.permanentAddress?.address + ',' + userdata?.permanentAddress?.address1 + ',' + userdata?.permanentAddress?.pincode + ',' + userdata?.permanentAddress?.country}</h3>
                  <h3 className="mr-6 text-medium"><span className="text-cyan-600 text-md font-medium">Nationality : </span>{userdata?.permanentAddress?.nationality}</h3>
                  </div>                  
                  <div className="relative group bg-white p-6">
                  <div className="text-center">
<div className="mb-3">  <img
  className="w-20 h-20 bg-gray-300 rounded-full flex-shrink-0 m-auto"
  src={changesrc}
  alt=""
/></div>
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

          <div className="mb-3 rounded-lg bg-gray-200 overflow-hidden divide-y divide-gray-200 sm:divide-y-0 sm:grid sm:grid-cols-2 sm:gap-px">
            
            <div className="relative group bg-white p-6">
             
               
              <h1 className="text-lg font-medium text-gray-900">Previous Visit Information (Total Visits : {List.length})</h1>

              <div className="my-3">
                  <button
                    type="button"
                    onClick={addnewpatient}
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    <svg
                      className="-ml-1 mr-2 h-5 w-5"
                      x-description="Heroicon name: solid/plus"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fill-rule="evenodd"
                        d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                        clip-rule="evenodd"
                      ></path>
                    </svg>
                    Add New Visit
                  </button>
                </div>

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
Visit ID
</th>
<th
  scope="col"
  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
>
Visit Date / Time
</th>
<th
  scope="col"
  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
>
Department
</th>
<th
  scope="col"
  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
>
Complaint
</th>
<th
  scope="col"
  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
>
Doctor Name
</th>
</tr>
</thead>
<tbody>
                {List.map((item: any,idx:any) => (
                  <tr  key={idx}>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {idx+1}
                     
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {item?.bookingType}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {item?.patientInfo?.firstName+' '+item?.patientInfo?.lastName}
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


            
            <div className="relative group bg-white p-6">
              <h1 className="text-lg font-medium text-gray-900">Appointments Information (Total Appointments : {List.length})</h1>
              <button
                    type="button"
                    onClick={() => setbaOpen(true)}
                    className="mt-3 mb-4 inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Book Appointment (Immediate)
                  </button>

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
                {List.map((item: any,idx:any) => (
                  <tr  key={idx}>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {idx+1}
                     
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {item?.bookingType}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {item?.patientInfo?.firstName+' '+item?.patientInfo?.lastName}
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
                          //{userdata.title}
                          onChange={(e) => SetPTitle(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                          <option value="Mr">Mr</option>
                          <option value="Mr's">Mr's</option>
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
                            defaultValue={userdata.age}
                            className="block w-full border pl-3 border-gray-300 bg-white rounded-md shadow-sm py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            placeholder="Enter Age"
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
                              onChange={(e) => SetMonths(e.target.value)}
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
                          onChange={(e) => SetGender(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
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
                          defaultValue={userdata.mobileNumber}
                          onChange={(e) => SetMnumber(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        />
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="Alternate Numbers"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Alternate Numbers
                        </label>
                        <input
                          type="text"
                          name="alternatenumbers"
                          id="alternatenumbers"
                          autoComplete="Alternate Numbers"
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
                          //value={Kinname}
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
                          // value={Kinrelation}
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

                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="pcategory"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Patient Category
                        </label>
                        <select
                          name="pcategory"
                          id="pcategory"
                          autoComplete="pcategory"
                          onChange={(e) => SetPatientcategory(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                        </select>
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
                          defaultValue={userdata?.permanentAddress?.address}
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
                          defaultValue={userdata.address1}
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
                          //value={City}
                          onChange={(e) => SetCity(e.target.value)}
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
                          //value={State}
                          onChange={(e) => SetState(e.target.value)}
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
                          defaultValue={userdata?.permanentAddress?.country}
                          onChange={(e) => SetCountry(e.target.value)}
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
                          defaultValue={userdata?.bloodGroup}
                          onChange={(e) => SetBloodgroup(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                          <option value="A+">A+</option>
                          <option value="O+">O+</option>
                          <option value="B+">B+</option>
                          <option value="AB+">AB+</option>
                          <option value="A-">A-</option>
                          <option value="O-">O-</option>
                          <option value="B-">B-</option>
                          <option value="AB-">AB-</option>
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
                          <option value="Single">Single</option>
                          <option value="Married">Married</option>
                        </select>
                      </div>
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Religion"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Religion
                        </label>
                        <input
                          type="text"
                          name="religion"
                          id="religion"
                          autoComplete="Religion"
                          defaultValue={userdata?.personalInfo?.religion}
                          onChange={(e) => SetReligion(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="Race"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Race
                        </label>
                        <input
                          type="text"
                          name="Race"
                          id="Race"
                          autoComplete="Race"
                          //value={Race}
                          onChange={(e) => SetRace(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="GeoCode"
                          className="block text-sm font-medium text-gray-700"
                        >
                          GeoCode
                        </label>
                        <input
                          type="text"
                          name="geocode"
                          id="geocode"
                          autoComplete="GeoCode"
                          // value={Geocode}
                          onChange={(e) => SetGeocode(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        />
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="Registration Facility"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Registration Facility
                        </label>
                        <input
                          type="text"
                          name="registrationfacility"
                          id="registrationfacility"
                          autoComplete="Registration Facility"
                          // value={Rfecility}
                          onChange={(e) => SetRfecility(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        />
                      </div>
                    </div>

                    <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
                      Identification
                    </h5>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="Identification Type"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Identification Document Types
                        </label>
                        <select
                          id="identificationtype"
                          name="identificationtype"
                          autoComplete="Identification Type"
                          defaultValue={
                            userdata?.identificationDetails?.addressProof
                          }
                          onChange={(e) => SetIdenttype(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                          <option value="Passport">Passport</option>
                          <option value="Pancard">Pancard</option>
                          <option value="Drivinglicense">Drivinglicense</option>
                        </select>
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="Identification Number"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Identifier Document Value
                        </label>
                        <input
                          type="text"
                          name="identificationnumber"
                          id="identificationnumber"
                          autoComplete="Identification Number"
                          defaultValue={
                            userdata?.identificationDetails?.aadharNumber
                          }
                          onChange={(e) => SetIdentno(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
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
                        </select>
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="Identification Number"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Old UHID
                        </label>
                        <input
                          type="text"
                          name="identificationnumber"
                          id="identificationnumber"
                          autoComplete="Identification Number"
                          //value={Identno}
                          onChange={(e) => SetOlduhid(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        />
                      </div>
                    </div>

                    <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
                      Communication
                    </h5>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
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
                          // value={Lang}
                          onChange={(e) => SetLang(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                          <option value="Telugu">Telugu</option>
                          <option value="Hindi">Hindi</option>
                          <option value="English">English</option>
                        </select>
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor=" Mode of Communication (SMS, EMAIL)"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Mode of Communication (SMS, EMAIL)
                        </label>

                        <div className="grid grid-cols-12 gap-6">
                          <div className="col-span-6 sm:col-span-6">
                            <div className="relative flex items-start mt-3">
                              <div className="flex items-center h-5">
                                <input
                                  id="csms"
                                  aria-describedby="csms"
                                  name="csms"
                                  type="checkbox"
                                  defaultValue={userdata?.communication}
                                  className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                  onChange={(e) => SetCsms(e.target.value)}
                                />
                              </div>
                              <div className="ml-3 text-sm">
                                <label
                                  htmlFor="csms"
                                  className="font-medium text-gray-700"
                                >
                                  SMS
                                </label>
                                <span id="csms" className="text-gray-500">
                                  <span className="sr-only">csms</span>
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="col-span-6 sm:col-span-6">
                            <div className="relative flex items-start mt-3">
                              <div className="flex items-center h-5">
                                <input
                                  id="cmail"
                                  aria-describedby="cmail"
                                  name="cmail"
                                  type="checkbox"
                                  className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                  onChange={(e) => SetCemail(e.target.value)}
                                />
                              </div>
                              <div className="ml-3 text-sm">
                                <label
                                  htmlFor="cmail"
                                  className="font-medium text-gray-700"
                                >
                                  Email
                                </label>
                                <span id="cmail" className="text-gray-500">
                                  <span className="sr-only">cmail</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor=" Mode of Communication (SMS, EMAIL)"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Send Mobile Access Credentials
                        </label>

                        <div className="grid grid-cols-12 gap-6">
                          <div className="col-span-6 sm:col-span-6">
                            <div className="flex items-center mt-3">
                              <input
                                id="Yes"
                                name="Yes"
                                type="radio"
                                className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                              />
                              <label
                                htmlFor="Yes"
                                className="ml-3 block text-sm font-medium text-gray-700"
                              >
                                Yes
                              </label>
                            </div>
                          </div>

                          <div className="col-span-6 sm:col-span-6">
                            <div className="flex items-center mt-3">
                              <input
                                id="No"
                                name="Yes"
                                type="radio"
                                className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                              />
                              <label
                                htmlFor="No"
                                className="ml-3 block text-sm font-medium text-gray-700"
                              >
                                No
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="email-address"
                          className="block text-sm font-medium text-gray-700"
                        >
                          EmailID
                        </label>
                        <input
                          type="text"
                          name="emailaddress"
                          id="emailaddress"
                          autoComplete="email-address"
                          defaultValue={userdata?.email}
                          onChange={(e) => SetEmailid(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <div className="relative flex items-start">
                          <div className="flex items-center h-5">
                            <input
                              id="Vip"
                              aria-describedby="Vip"
                              name="Vip"
                              type="checkbox"
                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                            />
                          </div>
                          <div className="ml-3 text-sm">
                            <label
                              htmlFor="Vip"
                              className="font-medium text-gray-700"
                            >
                              Vip Patient
                            </label>
                            <span id="Vip" className="text-gray-500">
                              <span className="sr-only">Vip</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
                      Employer Info (For Coorporate Customers)
                    </h5>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Source Of Awareness"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Source Of Awareness
                        </label>
                        <select
                          id=""
                          name=""
                          autoComplete="Source Of Awareness"
                          //value={Emptype}

                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                        </select>
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Employer Type"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Patient Employer Type
                        </label>
                        <select
                          id="emptype"
                          name="emptype"
                          autoComplete="Employer Type"
                          //value={Emptype}
                          onChange={(e) => SetEmptype(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                          <option value="Corporate">Corporate</option>
                          <option value="Government">Government</option>
                        </select>
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Document Type"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Document Type
                        </label>
                        <select
                          id=""
                          name=""
                          autoComplete="Document Type"
                          //value={Emptype}

                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                        </select>
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Nationality"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Nationality
                        </label>
                        <select
                          id="nationality"
                          name="nationality"
                          autoComplete="Nationality"
                          //value={Emptype}
                          onChange={(e) => SetEmptype(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                          <option value="India">India</option>
                        </select>
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Corporate Name"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Corporate Name
                        </label>
                        <select
                          id=""
                          name=""
                          autoComplete="Corporate Name"
                          //value={Emptype}

                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                        </select>
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Pincode"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Pincode
                        </label>
                        <select
                          id=""
                          name=""
                          autoComplete="Pincode"
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                        </select>
                      </div>
                    </div>

                    <h5 className="leading-6 font-medium text-gray-900 mt-5 mb-2">
                      Others
                    </h5>
                    <div className="grid grid-cols-12 gap-6">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Reffered By"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Pcc Reffered By
                        </label>
                        <input
                          type="text"
                          name="referedby"
                          id="referedby"
                          autoComplete="Reffered By"
                          //value={Referedby}
                          onChange={(e) => SetReferedby(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Auth Code"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Emp Id /Auth Code / Tpa Code
                        </label>
                        <input
                          type="text"
                          name=""
                          id=""
                          autoComplete="Auth Code"
                          //value={Referedby}

                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Other Corporate Name"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Other Corporate Name
                        </label>
                        <input
                          type="text"
                          name="ocn"
                          id="ocn"
                          autoComplete="Other Corporate Name"
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Form 60 Number"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Pan Card / Form 60 Number
                        </label>
                        <input
                          type="text"
                          name="f60"
                          id="f60"
                          autoComplete="Form 60 Number"
                          //value={Referedby}

                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Expected Date Of Delivery"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Expected Date Of Delivery
                        </label>
                        <input
                          type="date"
                          name="edd"
                          id="edd"
                          autoComplete="Expected Date Of Delivery"
                          //value={Referedby}

                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Last Menstrual Period Date"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Last Menstrual Period Date
                        </label>
                        <input
                          type="date"
                          name="pd"
                          id="pd"
                          autoComplete="Last Menstrual Period Date"
                          //value={Referedby}

                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>
                    </div>

                    <h5 className="leading-6 font-medium text-gray-900 mt-5 mb-2">
                      Custom Visit Information
                    </h5>

                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                        <label
                          htmlFor="Home Collection"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Home Collection
                        </label>
                        <select
                          id=""
                          name=""
                          autoComplete="Home Collection"
                          // value={Lang}

                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                        </select>
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                        <label
                          htmlFor="Name Of Facilitator"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Name Of Facilitator
                        </label>
                        <select
                          id="planguage"
                          name="planguage"
                          autoComplete="Name Of Facilitator"
                          // value={Lang}

                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                        </select>
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                        <label
                          htmlFor=" Home Collection Receipt No"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Home Collection Receipt No
                        </label>
                        <input
                          type=""
                          name=""
                          id=""
                          autoComplete=" Home Collection Receipt No"
                          //value={Referedby}

                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                        <label
                          htmlFor=" Ref Bill No"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Ref Bill No
                        </label>
                        <input
                          type="text"
                          name=""
                          id=""
                          autoComplete=" Ref Bill No"
                          //value={Referedby}

                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>
                    </div>

                    <h5 className="leading-6 font-medium text-gray-900 mt-5 mb-2">
                      Sponsor Information
                    </h5>

                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor=" Primary Sponsor"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Primary Sponsor
                        </label>
                        <input
                          type="text"
                          name=""
                          id=""
                          autoComplete=" Primary Sponsor"
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor=" Insurance Company"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Insurance Company
                        </label>
                        <select
                          id="planguage"
                          name="planguage"
                          autoComplete=" Insurance Company"
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          required
                        >
                          <option value="">Select</option>
                        </select>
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
                                      onClick={handlePicture} >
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
                                      onClick={handleSubmission} >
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
      <Dialog as="div" className="fixed z-10 inset-0 overflow-y-auto"  onClose={setbaOpen}>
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
          <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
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
                  <Dialog.Title as="h3" className="text-lg leading-6 font-medium text-gray-900">
                   Appointment Booking
                  </Dialog.Title>



                  <div className="mt-2">
                  <div className="grid grid-cols-12 gap-6 mb-3">


                <div className="col-span-6 sm:col-span-3 lg:col-span-4">
				  <label     
            className="block text-sm font-medium text-gray-700"
        >
           Name : {userdata?.name}
        </label>
				</div>
        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
				  <label     
            className="block text-sm font-medium text-gray-700"
        >
           Gender : {userdata?.gender}
        </label>
				</div>
        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
				  <label     
            className="block text-sm font-medium text-gray-700"
        >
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
          {Doctors.map((item: any,idx:any) => (    
                                                           <option value={item?.id+","+item?.Doctorname+","+item?.Specialization+","+item?.Consultationfee}>{item?.Doctorname}</option>      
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


