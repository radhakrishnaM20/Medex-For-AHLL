import axios from "axios";
// import { useRouter } from "next/router";
// import { exit } from "process";
// import React, { useState } from "react";
// import iamService from "../../services/iam.service";
// import OPOrdersInfo from "../../services/OPordersinfo.service";
// import regdata from "../../public/data/registration_masters.json";
// import { uuid } from "uuidv4";
// import blobservice from "../../services/blob.service";
// import { nanoid } from "nanoid";

// export default function OpRegistration() {
//   //console.log(data.patregMasterData.Titles);
//   const router = useRouter();
//   const [PTitle, SetPTitle] = useState("");
//   const [FName, SetFname] = useState("");
//   const [MName, SetMname] = useState("");
//   const [LName, SetLname] = useState("");
//   const [Mnumber, SetMnumber] = useState("");
//   const [Altnumber, SetAltnumber] = useState("");
//   const [Dob, SetDob] = useState<any>("");
//   const [Age, SetAge] = useState<any>("");
//   const [Months, SetMonths] = useState("");
//   const [Gender, SetGender] = useState("");
//   // kin states
//   const [Kinname, SetKinname] = useState("");
//   const [Kinrelation, SetKinrelation] = useState("");
//   const [Kinadd, SetKinadd] = useState("");
//   const [Kinpno, SetKinpno] = useState("");
//   // Additional Patient Information
//   const [Address, SetAddress] = useState("");
//   const [Area, SetArea] = useState("");
//   const [City, SetCity] = useState("");
//   const [State, SetState] = useState("");
//   const [Country, SetCountry] = useState("");
//   const [Pincode, SetPincode] = useState("");
//   const [Bloodgroup, SetBloodgroup] = useState("");
//   const [Mstatus, SetMstatus] = useState("");
//   const [Religion, SetReligion] = useState("");
//   const [fileList, setFileList] = useState<any>("");
//   const [Membershiptype, SetMembershiptype] = useState("");
//   const [Lang, SetLang] = useState("");
//   const [Emailid, SetEmailid] = useState("");
//   const [changesrc, setSrc] = useState("");
//   const [isFilePicked, setIsSelected] = useState<any>("false");
//   let orderdate = Math.round(new Date().getTime() / 1000).toString();

//   //calculating  Age

//   const calculateAge = async (dob: any) => {
//     //alert(dob);
//     var today = new Date();
//     var birthDate = new Date(dob); // create a date object directly from `dob1` argument
//     var age_now = today.getFullYear() - birthDate.getFullYear();
//     SetDob(birthDate);
//     SetAge(age_now);
//     console.log(age_now);
//     //alert(age_now);
//     //return age_now;
//   };

//   //Cancel Button Function
//   const cancelClick = async () => {
//     router.push("/");
//   };

//   //End task

//   //Convert Date into epoch
//   const pdob = new Date(Dob).valueOf() / 1000;
//   console.log("dob:" + pdob);
//   console.log("dob1:" + Dob);

//   const handleChangeFiles = (event: any) => {
//     setFileList(event.target.files);
//     alert(event.target.files[0].name);
//     alert(event.target.files[1].name);

//     setIsSelected(true);
//   };

//   //saveRegistration Function
//   const saveRegistration = async () => {
//     let object = {
//       appUserInfo: {
//         name: PTitle + "." + FName + " " + MName + " " + LName,
//         firstName: FName,
//         middleName: MName,
//         lastName: LName,
//         email: Emailid,
//         mobileNumber: Mnumber,
//         alternativeMobileNumber: Altnumber,
//         age: Age,
//         zipcode: Pincode,
//         city: City,
//         title: PTitle,
//         dobInEpoch: pdob,
//         gender: Gender,
//         dp: "ii",
//         centerId: "10",
//         personalInfo: {
//           relationType: Kinrelation,
//           relativeName: Kinname,
//           mothersMaidenName: "N/A",
//           religion: Religion,
//         },
//         identificationDetails: {
//           aadharNumber: "N/A",
//           addressProof: "N/A",
//         },
//         personalIdentificationMarks: "N/A",
//         incomeGroup: "N/A",
//         citizenship: "N/A",
//         permanentAddress: {
//           address: Address,
//           address1: Area,
//           pincode: Pincode,
//           nationality: "N/A",
//           country: Country,
//         },
//         temporaryAddress: {
//           address: Address,
//           address1: Area,
//           pincode: Pincode,
//           nationality: "N/A",
//           country: Country,
//         },
//         isCurrentAddressPermanent: false,
//         heightInCm: "N/A",
//         weightInKg: "N/A",
//         bmi: 0,
//         bloodGroup: Bloodgroup,
//         communication: Lang,
//         employment: true,
//         isPriorityCase: true,
//         capturePicture: "No",
//       },
//     };
//     // upload file

//     //formData.append("uuid", uuid());
//     alert(fileList.length);

//     for (let i = 0; i < fileList.length; i++) {
//       var formData = new FormData();
//       formData.append("file", fileList[i]);
//       const photoid = nanoid();
//       const data = {
//         photoid: photoid,
//         thumbnailWidth: 65,
//         thumbnailHeight: 65,
//         file: formData,
//       };
//       // alert(JSON.stringify(data));
//       const imguploadresult = await blobservice.uploadBlob(data);
//       const result1 = JSON.parse(JSON.stringify(imguploadresult));
//       //console.log("imgresult:" + result1);
//       setSrc(result1.data.data.blobUrl);
//       alert(result1.data.data.blobUrl + i);
//       //alert(result1.data.data.thumbnailUrl + i);
//     }

//     const res = await iamService.addUser(object);
//     const result = JSON.parse(JSON.stringify(res.data));
//     //now performing the collection of OP Registration Fee
//     let billingObject = {
//       patientId: result.user.appUserId,
//       itemList: [
//         {
//           itemId: "29671ec7-fbc3-4124-82c3-baf8c90dfd18",
//           serviceType: {
//             serviceTypeId: "1",
//             serviceTypeName: "consultation",
//           },
//           itemDetails: {
//             itemDetailsId: 100,
//             itemDetailsName: "OP Registration",
//             itemDetailsSpecification: "General Physician",
//           },
//           location: {
//             locationId: "12",
//             locationName: "KpHb Colony",
//           },
//           price: 650,
//           quantity: 0,
//           isPaymentRequired: "true",
//           isRemoved: "false",
//           others: "",
//         },
//       ],
//       orderTotalPrice: "650",
//       orderDate: orderdate,
//       discountAmount: "0",
//       couponDetails: "0",
//       patientDetails: [
//         {
//           patientName: "RK",
//           mobileNo: Mnumber,
//           emailId: Emailid,
//           address: Address + ", " + Area + ", " + Country,
//         },
//       ],
//       status: "Open",
//     };

//     //calling registration fee collection method
//     const billingres = await OPOrdersInfo.OPRegistrationFee(billingObject);
//     // console.log(billingres);
//     alert("AHLL Order Id : " + billingres.data.ahllOrderId);
//     const searchResult = await iamService.searchUserByPhoneNumber(Mnumber);
//     const pregdetails = JSON.parse(JSON.stringify(searchResult.data.users));
//     localStorage.setItem(
//       "pdetails",
//       JSON.stringify(pregdetails[0].appUserInfo)
//     );
//     localStorage.setItem("appuserid", pregdetails[0].appUserId);
//     // console.log("pdetails : "+localStorage.getItem('pdetails'));
//     // console.log('appuserid : '+localStorage.getItem('appuserid'));
//     //now redirecting the new order(visit) page
//     router.push("/registration/PatientNewvisit");
//   };
//   //End max-w-5xl
//   return (
//     <>
//       <div className="bg-gray-100">
//         <div className="mx-auto py-6 sm:px-6 lg:px-8">
//           <div className="mx-auto">
//             <form action="#" method="POST">
//               <div className="max-full mx-auto">
//                 <h3 className="text-lg leading-6 font-medium text-gray-900 mb-3">
//                   Pre Registration
//                 </h3>
//                 <div className="bg-white shadow overflow-hidden sm:rounded-lg">
//                   <div className="px-4 py-5 sm:px-6">
//                     <h5 className="leading-6 font-medium text-gray-900 mb-3">
//                       Basic Information
//                     </h5>
//                     <div className="grid grid-cols-12 gap-6 mb-3">
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-3">
//                         <label
//                           htmlFor="Gender"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Title
//                         </label>
//                         <select
//                           id="title"
//                           name="title"
//                           autoComplete="title"
//                           //value={Gender}
//                           onChange={(e) => SetPTitle(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         >
//                           <option value="">Select</option>
//                           {regdata.patregMasterData.Titles.map(
//                             (item: any, idx: any) => (
//                               <option value={item}>{item}</option>
//                             )
//                           )}
//                         </select>
//                       </div>
//                       <div className="col-span-12 sm:col-span-6 lg:col-span-3">
//                         <label
//                           htmlFor="Full Name"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           First Name
//                         </label>
//                         <input
//                           type="text"
//                           name="fullname"
//                           id="fullname"
//                           // value={FName}
//                           autoComplete="address-level1"
//                           onChange={(e) => SetFname(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         />
//                       </div>
//                       <div className="col-span-12 sm:col-span-6 lg:col-span-3">
//                         <label
//                           htmlFor="Middle Name"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Middle Name
//                         </label>
//                         <input
//                           type="text"
//                           name="mname"
//                           id="mname"
//                           // value={FName}
//                           autoComplete="address-level2"
//                           onChange={(e) => SetMname(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         />
//                       </div>
//                       <div className="col-span-12 sm:col-span-6 lg:col-span-3">
//                         <label
//                           htmlFor="Last Name"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Last Name
//                         </label>
//                         <input
//                           type="text"
//                           name="lname"
//                           id="lname"
//                           // value={FName}
//                           autoComplete="address-level3"
//                           onChange={(e) => SetLname(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         />
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-12 gap-6 mb-3">
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-4">
//                         <label
//                           htmlFor="Dob"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Date Of Birth
//                         </label>
//                         <input
//                           type="date"
//                           name="dob"
//                           id="dob"
//                           autoComplete="Dob"
//                           //value={Dob}
//                           onChange={(e) => calculateAge(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         />
//                       </div>
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-4">
//                         <label
//                           htmlFor="Age"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Age
//                         </label>
//                         <div className="mt-1 relative rounded-md shadow-sm">
//                           <input
//                             type="text"
//                             name="age"
//                             id="age"
//                             autoComplete="Age"
//                             defaultValue={Age}
//                             className="block w-full border pl-3 border-gray-300 bg-white rounded-md shadow-sm py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                             placeholder="Enter Age"
//                             onChange={(e) => SetAge(e.target.value)}
//                           />
//                           <div className="absolute inset-y-0 right-0 flex items-center">
//                             <label htmlFor="months" className="sr-only">
//                               Months
//                             </label>
//                             <select
//                               id="months"
//                               name="months"
//                               autoComplete="months"
//                               onChange={(e) => SetMonths(e.target.value)}
//                               className="focus:ring-indigo-500 focus:border-indigo-500 h-full py-2 pl-3 pr-7 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                             >
//                               <option>Years</option>
//                               <option>Months</option>
//                               <option>Day's</option>
//                             </select>
//                           </div>
//                         </div>
//                       </div>
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-4">
//                         <label
//                           htmlFor="Gender"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Gender
//                         </label>
//                         <select
//                           id="gender"
//                           name="gender"
//                           autoComplete="Gender"
//                           //value={Gender}
//                           onChange={(e) => SetGender(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         >
//                           <option value="">Select</option>
//                           {regdata.patregMasterData.Gender.map(
//                             (item: any, idx: any) => (
//                               <option value={item}>{item}</option>
//                             )
//                           )}
//                         </select>
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-12 gap-6 mb-3">
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-6">
//                         <label
//                           htmlFor=" Mobile Number"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Mobile Number
//                         </label>
//                         <input
//                           type="text"
//                           name=" mobilenumber"
//                           id="mobilenumber"
//                           autoComplete="Mobile Number"
//                           //value={Mnumber}
//                           onChange={(e) => SetMnumber(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         />
//                       </div>
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-6">
//                         <label
//                           htmlFor="Alternate Number"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Alternate Number
//                         </label>
//                         <input
//                           type="text"
//                           name="alternatenumber"
//                           id="alternatenumber"
//                           autoComplete="Alternate Number"
//                           //value={Altnumber}
//                           onChange={(e) => SetAltnumber(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         />
//                       </div>
//                     </div>
//                     <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
//                       Next of Kin Information
//                     </h5>
//                     <div className="grid grid-cols-12 gap-6 mb-3">
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-6">
//                         <label
//                           htmlFor="Next of Kin - Name"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Name
//                         </label>
//                         <input
//                           type="text"
//                           name="kinname"
//                           id="kinname"
//                           autoComplete="Next of Kin - Name"
//                           //value={Kinname}
//                           onChange={(e) => SetKinname(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         />
//                       </div>
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-6">
//                         <label
//                           htmlFor="Next of Kin - Relation"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Relation
//                         </label>
//                         <input
//                           type="text"
//                           name="kinrelation"
//                           id="kinrelation"
//                           autoComplete="Next of Kin - Relation"
//                           // value={Kinrelation}
//                           onChange={(e) => SetKinrelation(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         />
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-12 gap-6 mb-3">
//                       <div className="col-span-12 sm:col-span-3 lg:col-span-12">
//                         <label
//                           htmlFor="Next of Kin - Address"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Address
//                         </label>
//                         <textarea
//                           name="kinaddress"
//                           id="kinaddress"
//                           onChange={(e) => SetKinadd(e.target.value)}
//                           autoComplete="Next of Kin - Address"
//                           //value={Kinadd}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         ></textarea>
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-12 gap-6 mb-3">
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-6">
//                         <label
//                           htmlFor="Next of Kin - Phone Number"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Phone Number
//                         </label>
//                         <input
//                           type="text"
//                           name="kinphonenumber"
//                           id="kinphonenumber"
//                           autoComplete="Next of Kin - Phone Number"
//                           //value={Kinpno}
//                           onChange={(e) => SetKinpno(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         />
//                       </div>
//                     </div>
//                     <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
//                       Additional Patient Information
//                     </h5>
//                     <div className="grid grid-cols-12 gap-6 mb-3">
//                       <div className="col-span-12 sm:col-span-3 lg:col-span-12">
//                         <label
//                           htmlFor="Location"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Address
//                         </label>
//                         <textarea
//                           id="location"
//                           name="location"
//                           onChange={(e) => SetAddress(e.target.value)}
//                           autoComplete="Location"
//                           //value={Address}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         ></textarea>
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-12 gap-6 mb-3">
//                       <div className="col-span-12 sm:col-span-3 lg:col-span-12">
//                         <label
//                           htmlFor="Area"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Area
//                         </label>
//                         <textarea
//                           id="area"
//                           name="area"
//                           autoComplete="Area"
//                           /// value={Area}
//                           onChange={(e) => SetArea(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         ></textarea>
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-12 gap-6 mb-3">
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-4">
//                         <label
//                           htmlFor="City"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           City
//                         </label>
//                         <select
//                           id="city"
//                           name="city"
//                           autoComplete="City"
//                           //value={City}
//                           onChange={(e) => SetCity(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         >
//                           <option value="">Select</option>
//                           <option value="Hyderabad">Hyderabad</option>
//                           <option value="Vijayawada">Vijayawada</option>
//                         </select>
//                       </div>
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-4">
//                         <label
//                           htmlFor="State"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           State
//                         </label>
//                         <select
//                           id="state"
//                           name="state"
//                           autoComplete="State"
//                           //value={State}
//                           onChange={(e) => SetState(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         >
//                           <option value="">Select</option>
//                           <option value="Telangana">Telangana</option>
//                           <option value="Andhrapadesh">Andhrapadesh</option>
//                         </select>
//                       </div>
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-4">
//                         <label
//                           htmlFor="Country"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Country
//                         </label>
//                         <select
//                           id="country"
//                           name="country"
//                           autoComplete="Country"
//                           //value={Country}
//                           onChange={(e) => SetCountry(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         >
//                           <option value="">Select</option>
//                           <option value="India">India</option>
//                         </select>
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-12 gap-6 mb-3">
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-4">
//                         <label
//                           htmlFor="Pincode"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Pincode
//                         </label>
//                         <input
//                           type="text"
//                           name="pincode"
//                           id="pincode"
//                           autoComplete="Pincode"
//                           //value={Emailid}
//                           onChange={(e) => SetPincode(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         />
//                       </div>

//                       <div className="col-span-6 sm:col-span-3 lg:col-span-4">
//                         <label
//                           htmlFor="Blood Group"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Blood Group
//                         </label>
//                         <select
//                           name="bloodgroup"
//                           id="bloodgroup"
//                           autoComplete="Blood Group"
//                           //value={Bloodgroup}
//                           onChange={(e) => SetBloodgroup(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         >
//                           <option value="">Select</option>
//                           {regdata.patregMasterData.BloodGroups.map(
//                             (item: any, idx: any) => (
//                               <option value={item}>{item}</option>
//                             )
//                           )}
//                         </select>
//                       </div>
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-4">
//                         <label
//                           htmlFor="Marital Status"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Marital Status
//                         </label>
//                         <select
//                           id="maritalstatus"
//                           name="maritalstatus"
//                           autoComplete="Marital Status"
//                           //value={Mstatus}
//                           onChange={(e) => SetMstatus(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         >
//                           <option value="">Select</option>
//                           {regdata.patregMasterData.Maritalstatus.map(
//                             (item: any, idx: any) => (
//                               <option value={item}>{item}</option>
//                             )
//                           )}
//                         </select>
//                       </div>
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-4">
//                         <label
//                           htmlFor="Religion"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Religion
//                         </label>
//                         <select
//                           name="religion"
//                           id="religion"
//                           autoComplete="Religion"
//                           onChange={(e) => SetReligion(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         >
//                           <option value="">Select</option>
//                           {regdata.patregMasterData.Religion.map(
//                             (item: any, idx: any) => (
//                               <option value={item}>{item}</option>
//                             )
//                           )}
//                         </select>
//                       </div>
//                     </div>
//                     <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
//                       Identification
//                     </h5>
//                     <div className="grid grid-cols-12 gap-6 mb-3">
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-4">
//                         <label
//                           htmlFor="docattach"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Documents To Attach
//                         </label>
//                         <input
//                           type="file"
//                           name="docattach"
//                           multiple
//                           id="docattach"
//                           autoComplete="docattach"
//                           // value={Rfecility}
//                           onChange={handleChangeFiles}
//                           className="mt-1"
//                         />
//                       </div>
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-4">
//                         <label
//                           htmlFor="Identification Type"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Membership Type
//                         </label>
//                         <select
//                           id="identificationtype"
//                           name="identificationtype"
//                           autoComplete="Identification Type"
//                           //value={Identtype}
//                           onChange={(e) => SetMembershiptype(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         >
//                           <option value="">Select</option>
//                           {regdata.patregMasterData.MembershipTypes.map(
//                             (item: any, idx: any) => (
//                               <option value={item}>{item}</option>
//                             )
//                           )}
//                         </select>
//                       </div>
//                     </div>
//                     <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
//                       Communication
//                     </h5>
//                     <div className="grid grid-cols-12 gap-6 mb-3">
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-6">
//                         <label
//                           htmlFor="Preferred Language"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Preferred Language
//                         </label>
//                         <select
//                           id="planguage"
//                           name="planguage"
//                           autoComplete="Preferred Language"
//                           // value={Lang}
//                           onChange={(e) => SetLang(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         >
//                           <option value="">Select</option>
//                           {regdata.patregMasterData.PreferredLanguage.map(
//                             (item: any, idx: any) => (
//                               <option value={item}>{item}</option>
//                             )
//                           )}
//                         </select>
//                       </div>
//                       <div className="col-span-6 sm:col-span-3 lg:col-span-6">
//                         <label
//                           htmlFor="email-address"
//                           className="block text-sm font-medium text-gray-700"
//                         >
//                           Email ID
//                         </label>
//                         <input
//                           type="text"
//                           name="emailaddress"
//                           id="emailaddress"
//                           autoComplete="email-address"
//                           //value={Emailid}
//                           onChange={(e) => SetEmailid(e.target.value)}
//                           className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                           required
//                         />
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="pt-5">
//                   <div className="flex justify-end">
//                     <button
//                       type="button"
//                       onClick={cancelClick}
//                       className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm mr-2"
//                     >
//                       Cancel
//                     </button>
//                     <button
//                       onClick={saveRegistration}
//                       type="button"
//                       className="bg-cyan-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500  shadow-lg shadow-cyan-500/50"
//                     >
//                       Save
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </form>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }
