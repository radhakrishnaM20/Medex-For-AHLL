import { Dialog, Transition } from "@headlessui/react";
// import axios from "axios";
// import Router, { useRouter } from "next/router";
// import React, { Fragment, useEffect, useState } from "react";
// import Link from "next/link";
// import Webcam from "react-webcam";
// import { nanoid } from "nanoid";
// import blobService from "../services/blob.service";
// import directAppointment from "../services/doctorappointment.sevice";
// import OPOrdersInfo from "../services/OPordersinfo.service";
// const videoConstraints = {
//   width: 300,
//   height: 200,
//   facingMode: "user",
// };

// export default function PatientNewvisit({ color }: any) {
//   const [openTab, setOpenTab] = React.useState(1);
//   const [open, setOpen] = useState(false);
//   const [copen, csetOpen] = useState(false);
//   const [picture, setPicture] = useState(false);
//   const [changesrc, setSrc] = useState("");
//   const [Identdoc, SetIdentdoc] = useState("");
//   const [List, setApplist] = useState<any>([]);
//   const webcamRef = React.useRef<any>(null);
//   const [image, setImage] = useState<any>(undefined);
//   const userdata = JSON.parse(localStorage.getItem("pdetails"));
//   const appuserid = localStorage.getItem("appuserid");
//   const capture = React.useCallback(() => {
//     const imageSrc = webcamRef.current.getScreenshot();
//     setImage(imageSrc);
//   }, [webcamRef]);

//   const addnewpatient = async () => {
//     Router.push("/registration/newvisit");
//   };

//   const [selectedFile, setSelectedFile] = useState<any>();
//   const [isFilePicked, setIsSelected] = useState<any>("false");
//   let orderdate = Math.round(new Date().getTime() / 1000).toString();
//   const changeHandler = (event: any) => {
//     setSelectedFile(event.target.files[0]);
//     setIsSelected(true);
//   };

//   //Code for uploading the captured webcam image file to blob server
//   const handlePicture = async () => {
//     let base64 = await fetch(image);
//     let blob = await base64.blob();
//     const formData = new FormData();
//     formData.append("file", blob);
//     const photoid = nanoid();
//     const data = {
//       photoid: photoid,
//       "thumbnailWidth:": 100,
//       thumbnailHeight: 100,
//       file: formData,
//     };
//     const uploadResult = await blobService.uploadBlob(data);
//     const result = JSON.parse(JSON.stringify(uploadResult));
//     setSrc(result.data.data.blobUrl);
//     setPicture(false);
//     //alert(result.data.data.blobUrl);
//     //alert(result.data.data.thumbnailUrl);
//     // console.log(result);
//   };
//   //Code for uploading the selected attachment image file to blob server
//   const handleSubmission = async () => {
//     const formData = new FormData();
//     formData.append("file", selectedFile);
//     const photoid = nanoid();
//     const data = {
//       photoid: photoid,
//       "thumbnailWidth:": 65,
//       thumbnailHeight: 65,
//       file: formData,
//     };
//     const uploadResult = await blobService.uploadBlob(data);
//     const result = JSON.parse(JSON.stringify(uploadResult));
//     //console.log(result);
//     setSrc(result.data.data.blobUrl);
//     setPicture(false);
//     // alert(result.data.data.blobUrl);
//     //alert(result.data.data.thumbnailUrl);
//     // console.log(result);
//   };

//   //code for booking current appointment with available doctor (immediate appointment)
//   const bookAppointmentImmedt = async () => {
//     let data = {
//       patientInfo: {
//         patientId: appuserid,
//         firstName: userdata.firstName,
//         lastName: userdata.lastName,
//         dobInEpoch: userdata.dobInEpoch,
//         gender: userdata.gender,
//         email: userdata.email,
//       },
//       requestedSpeciality: "5b28abe3eaaa803219c16d4f",
//       bookingType: "IMMEDIATE",
//     };
//     const appointmentResult = await directAppointment.newAppointment(data);
//     const result = JSON.parse(JSON.stringify(appointmentResult));
//     /// console.log(result);
//     alert(result.data.message);

//     // console.log("userdata :"+userdata);
//     let billingObject = {
//       patientId: appuserid,
//       itemList: {
//         itemType: "OP Doctor Appointment Fee",
//         itemTotalPrice: "800",
//         isPaymentRequired: "true",
//         isRemoved: "false",
//         itemDetails: {
//           itemId: "1",
//           itemName: "OP Doctor Appointment",
//           visitId: "",
//           itemQty: "0",
//           itemPrice: "800",
//           others: "",
//         },
//       },
//       orderPrice: "800",
//       orderDate: orderdate,
//       discountAmount: "0",
//       couponDetails: "0",
//       patientDetails: {
//         patientName: userdata.firstName + "." + userdata.lastName,
//         mobileNo: userdata.mobileNumber,
//         emailId: userdata.email,
//         address:
//           userdata.permanentAddress.address +
//           "," +
//           userdata.permanentAddress.address1 +
//           "," +
//           userdata.permanentAddress.pincode +
//           "," +
//           userdata.permanentAddress.country,
//       },
//       status: "Open",
//     };
//     //calling registration fee collection method
//     const billingres = await OPOrdersInfo.OPDoctorAppImmediateFee(
//       billingObject
//     );
//     // console.log(billingres);
//     alert("AHLL Order Id : " + billingres.data.ahllOrderId);

//     AppointmentsList();
//   };
//   //code for booking current appointment with available doctor (immediate appointment)
//   const AppointmentsList = async () => {
//     let data = {
//       startDate: 1646118912,
//       patientId: appuserid,
//     };
//     const appointmentListResult = await directAppointment.listAppointments(
//       data
//     );
//     const result = appointmentListResult; //JSON.parse(JSON.stringify(appointmentListResult));
//     //console.log(result.data.data);
//     setApplist(result.data.data);
//     //alert(setApplist);
//   };

//   useEffect(() => {
//     AppointmentsList();
//   }, []);
//   return (
//     <>
//       <div className="bg-gray-100 h-full">
//         <div className="mx-auto py-12 sm:px-6 lg:px-8 h-full">
//           <div className="bg-white px-4 py-4 shadow rounded-lg mb-4">
//             <div className="flex place-items-end">
//               <a onClick={() => setOpen(true)} className="mr-6">
//                 Edit Patient Details
//               </a>
//               <a onClick={() => csetOpen(true)}>Edit Communication Settings</a>
//             </div>
//           </div>

//           <h1 className="text-lg font-medium text-gray-900 mb-3">
//             Patient Information
//           </h1>
//           <div className="mb-4 rounded-lg bg-gray-200 overflow-hidden divide-y divide-gray-200 sm:divide-y-0 sm:grid sm:grid-cols-3 sm:gap-px">
//             <div className="relative group bg-white p-6">
//               {console.log(localStorage.getItem("pdetails"))}

//               <h3 className="mr-6 text-small mb-2">
//                 <span className="text-cyan-600 text-md font-medium">
//                   Name :
//                 </span>{" "}
//                 {userdata.name}{" "}
//               </h3>
//               <h3 className="mr-6 text-medium mb-2">
//                 <span className="text-cyan-600 text-md font-medium">
//                   Date of Birth :
//                 </span>{" "}
//                 {userdata.dobInEpoch}
//               </h3>
//               <h3 className="mr-6 text-medium mb-2">
//                 <span className="text-cyan-600 text-md font-medium">
//                   Age :{" "}
//                 </span>
//                 {userdata.age} Years
//               </h3>
//               <h3 className="mr-6 text-medium mb-2">
//                 <span className="text-cyan-600 text-md font-medium">
//                   Gender :{" "}
//                 </span>
//                 {userdata.gender}
//               </h3>
//             </div>
//             <div className="relative group bg-white p-6">
//               <h3 className="mr-6 text-medium mb-2">
//                 <span className="text-cyan-600 text-md font-medium">
//                   Mobile No :
//                 </span>{" "}
//                 {userdata.mobileNumber}
//               </h3>
//               <h3 className="mr-6 text-medium mb-2">
//                 <span className="text-cyan-600 text-md font-medium">
//                   Address :
//                 </span>{" "}
//                 {userdata.permanentAddress.address +
//                   "," +
//                   userdata.permanentAddress.address1 +
//                   "," +
//                   userdata.permanentAddress.pincode +
//                   "," +
//                   userdata.permanentAddress.country}
//               </h3>
//               <h3 className="mr-6 text-medium">
//                 <span className="text-cyan-600 text-md font-medium">
//                   Nationality :{" "}
//                 </span>
//                 {userdata.permanentAddress.nationality}
//               </h3>
//             </div>

//             <div className="relative group bg-white p-6">
//               <div className="text-center">
//                 <div className="mb-3">
//                   {" "}
//                   <img
//                     className="w-20 h-20 bg-gray-300 rounded-full flex-shrink-0 m-auto"
//                     src={changesrc}
//                     alt=""
//                   />
//                 </div>

//                 <button
//                   type="button"
//                   onClick={() => setPicture(true)}
//                   className="mt-3 inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//                 >
//                   Take Picture
//                 </button>
//               </div>
//             </div>
//           </div>

//           <div className="mb-3 rounded-lg bg-gray-200 overflow-hidden divide-y divide-gray-200 sm:divide-y-0 sm:grid sm:grid-cols-2 sm:gap-px">
//             <div className="relative group bg-white p-6">
//               <h1 className="text-lg font-medium text-gray-900">
//                 Previous Visit Information (Total Visits : {List.length})
//               </h1>

//               <div className="my-3">
//                 <button
//                   type="button"
//                   onClick={addnewpatient}
//                   className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//                 >
//                   <svg
//                     className="-ml-1 mr-2 h-5 w-5"
//                     x-description="Heroicon name: solid/plus"
//                     xmlns="http://www.w3.org/2000/svg"
//                     viewBox="0 0 20 20"
//                     fill="currentColor"
//                     aria-hidden="true"
//                   >
//                     <path
//                       fill-rule="evenodd"
//                       d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
//                       clip-rule="evenodd"
//                     ></path>
//                   </svg>
//                   Add New Visit
//                 </button>
//               </div>

//               {/* <div className="col-span-6 sm:col-span-9">
//                   <h3 className="mr-6 text-medium mb-2"><span className="text-cyan-600 text-md font-medium">Name : </span> {userdata.name}</h3>
//                   <h3 className="mr-6 text-medium mb-2"><span className="text-cyan-600 text-md font-medium">Visit ID : </span>{localStorage.getItem('pname')}</h3>
//                   <h3 className="mr-6 text-medium mb-2"><span className="text-cyan-600 text-md font-medium">Visit Date :</span> {localStorage.getItem('page')} Years</h3>
//                   <h3 className="mr-6 text-medium mb-2"><span className="text-cyan-600 text-md font-medium">Visit Time :</span> {localStorage.getItem('page')} Years</h3>
//                   <h3 className="mr-6 text-medium mb-2"><span className="text-cyan-600 text-md font-medium">Department :</span> {localStorage.getItem('pgender')}</h3>
//                   <h3 className="mr-6 text-medium mb-2"><span className="text-cyan-600 text-md font-medium">Complaint :</span> {localStorage.getItem('pgender')}</h3>
//                   <h3 className="mr-6 text-medium mb-2"><span className="text-cyan-600 text-md font-medium">Doctor Name :</span> {localStorage.getItem('pmobileno')}</h3>
//                   <h3 className="mr-6 text-medium"><span className="text-cyan-600 text-md font-medium">Centre :</span> {localStorage.getItem('pcity')}</h3> </div> */}

//               <div className="overflow-x-auto">
//                 <table className="min-w-full divide-y divide-gray-200">
//                   <thead className="bg-gray-50">
//                     <tr>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Sno
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Visit ID
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Visit Date / Time
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Department
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Complaint
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Doctor Name
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {List.map((item: any, idx: any) => (
//                       <tr key={idx}>
//                         <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                           {idx + 1}
//                         </td>
//                         <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                           {item?.bookingType}
//                         </td>
//                         <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                           {item?.patientInfo?.firstName +
//                             " " +
//                             item?.patientInfo?.lastName}
//                         </td>
//                         <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                           {item?.requestedSpeciality}
//                         </td>
//                         <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                           {item?.status}
//                         </td>
//                         <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                           {item?.declineInfo?.reason}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             </div>

//             <div className="relative group bg-white p-6">
//               <h1 className="text-lg font-medium text-gray-900">
//                 Appointments Information (Total Appointments : {List.length})
//               </h1>
//               <button
//                 type="button"
//                 onClick={() => bookAppointmentImmedt()}
//                 className="mt-3 mb-4 inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//               >
//                 Book Appointment (Immediate)
//               </button>

//               <div className="overflow-x-auto">
//                 <table className="min-w-full divide-y divide-gray-200">
//                   <thead className="bg-gray-50">
//                     <tr>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Sno
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Appointment Type
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Name
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Speciality
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Status
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Reason
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {List.map((item: any, idx: any) => (
//                       <tr key={idx}>
//                         <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                           {idx + 1}
//                         </td>
//                         <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                           {item?.bookingType}
//                         </td>
//                         <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                           {item?.patientInfo?.firstName +
//                             " " +
//                             item?.patientInfo?.lastName}
//                         </td>
//                         <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                           {item?.requestedSpeciality}
//                         </td>
//                         <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                           {item?.status}
//                         </td>
//                         <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                           {item?.declineInfo?.reason}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       <Transition.Root show={open} as={Fragment}>
//         <Dialog
//           as="div"
//           className="fixed z-10 inset-0 overflow-y-auto"
//           onClose={setOpen}
//         >
//           <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
//             <Transition.Child
//               as={Fragment}
//               enter="ease-out duration-300"
//               enterFrom="opacity-0"
//               enterTo="opacity-100"
//               leave="ease-in duration-200"
//               leaveFrom="opacity-100"
//               leaveTo="opacity-0"
//             >
//               <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
//             </Transition.Child>

//             {/* This element is to trick the browser into centering the modal contents. */}
//             <span
//               className="hidden sm:inline-block sm:align-middle sm:h-screen"
//               aria-hidden="true"
//             >
//               &#8203;
//             </span>
//             <Transition.Child
//               as={Fragment}
//               enter="ease-out duration-300"
//               enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//               enterTo="opacity-100 translate-y-0 sm:scale-100"
//               leave="ease-in duration-200"
//               leaveFrom="opacity-100 translate-y-0 sm:scale-100"
//               leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//             >
//               <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle max-w-5xl sm:p-6">
//                 <div>
//                   <div className="mt-3 text-left sm:mt-5">
//                     <Dialog.Title
//                       as="h3"
//                       className="text-lg leading-6 font-medium text-gray-900"
//                     >
//                       Patient Details
//                     </Dialog.Title>
//                   </div>
//                 </div>
//                 <div className="grid grid-cols-9 gap-6">
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Age
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                       value={localStorage.page}
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Expected Date Of Birth
//                     </label>
//                     <input
//                       type="date"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       MR No
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Name
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                       value={localStorage.pname}
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Gender
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                       value={localStorage.pgender}
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Date Of Birth
//                     </label>
//                     <input
//                       type="date"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                       value={localStorage.pdob}
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Mobile No
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                       value={localStorage.pmobileno}
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Additional Phone
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                       value={localStorage.pmobileno}
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Email Id
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                       value={localStorage.pemailid}
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Preferred Language
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       PCC Referred By
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Other Identification Doc Value Number
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Other Identification Doc ID
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Nationality
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Mark as Duplicate of MR
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                 </div>

//                 <Dialog.Title
//                   as="h3"
//                   className="text-lg leading-6 font-medium text-gray-900 my-4"
//                 >
//                   Visit Details{" "}
//                   <span className="ml-3 text-rose-600 text-sm">
//                     {" "}
//                     No visit details are available
//                   </span>
//                 </Dialog.Title>

//                 <div className="grid grid-cols-9 gap-6">
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Dept Name
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Reg Date
//                     </label>
//                     <input
//                       type="date"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Reg Time
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       National ID
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Discharge Status
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Doctor
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Rate Plan
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Home Collection
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Home Collection Receipt No
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                   <div className="col-span-9 sm:col-span-3">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Visit Custom Field 3
//                     </label>
//                     <input
//                       type="text"
//                       className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     />
//                   </div>
//                 </div>

//                 <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
//                   <button
//                     type="button"
//                     className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
//                     onClick={() => setOpen(false)}
//                   >
//                     Cancel
//                   </button>

//                   <button
//                     type="button"
//                     className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
//                   >
//                     Save
//                   </button>
//                 </div>
//               </div>
//             </Transition.Child>
//           </div>
//         </Dialog>
//       </Transition.Root>

//       <Transition.Root show={copen} as={Fragment}>
//         <Dialog
//           as="div"
//           className="fixed z-10 inset-0 overflow-y-auto"
//           onClose={csetOpen}
//         >
//           <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
//             <Transition.Child
//               as={Fragment}
//               enter="ease-out duration-300"
//               enterFrom="opacity-0"
//               enterTo="opacity-100"
//               leave="ease-in duration-200"
//               leaveFrom="opacity-100"
//               leaveTo="opacity-0"
//             >
//               <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
//             </Transition.Child>

//             {/* This element is to trick the browser into centering the modal contents. */}
//             <span
//               className="hidden sm:inline-block sm:align-middle sm:h-screen"
//               aria-hidden="true"
//             >
//               &#8203;
//             </span>
//             <Transition.Child
//               as={Fragment}
//               enter="ease-out duration-300"
//               enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//               enterTo="opacity-100 translate-y-0 sm:scale-100"
//               leave="ease-in duration-200"
//               leaveFrom="opacity-100 translate-y-0 sm:scale-100"
//               leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//             >
//               <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle max-w-5xl sm:p-6">
//                 <Dialog.Title
//                   as="h3"
//                   className="text-lg leading-6 font-medium text-gray-900 mb-4"
//                 >
//                   Communication Settings
//                 </Dialog.Title>

//                 <div className="grid grid-cols-12 gap-6 mb-4">
//                   <div className="col-span-6 sm:col-span-4">
//                     <label
//                       htmlFor="first-name"
//                       className="block text-sm font-medium text-gray-700"
//                     >
//                       Preferred Language
//                     </label>
//                     <select className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
//                       <option value="Telugu">Telugu</option>
//                       <option value="Hindi">Hindi</option>
//                     </select>
//                   </div>
//                 </div>

//                 <h3 className="text-lg my-4">Registration</h3>

//                 <div className="flex flex-col">
//                   <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
//                     <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
//                       <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
//                         <table className="min-w-full divide-y divide-gray-200">
//                           <thead className="bg-gray-50">
//                             <tr>
//                               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                                 Communication
//                               </th>
//                               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                                 <input type="checkbox" /> SMS
//                               </th>
//                               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                                 <input type="checkbox" /> Email
//                               </th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             <tr>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                 New IP Patient Welcome Message
//                               </td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                 <input type="checkbox" />
//                               </td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                 <input type="checkbox" />
//                               </td>
//                             </tr>
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 <h3 className="text-lg my-4">Billing</h3>

//                 <div className="flex flex-col">
//                   <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
//                     <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
//                       <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
//                         <table className="min-w-full divide-y divide-gray-200">
//                           <thead className="bg-gray-50">
//                             <tr>
//                               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                                 Communication
//                               </th>
//                               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                                 <input type="checkbox" /> SMS
//                               </th>
//                               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                                 <input type="checkbox" /> Email
//                               </th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             <tr>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                 Email Bills (Manually)
//                               </td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                 <input type="checkbox" />
//                               </td>
//                               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                 <input type="checkbox" />
//                               </td>
//                             </tr>
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
//                   <button
//                     type="button"
//                     className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
//                     onClick={() => csetOpen(false)}
//                   >
//                     Cancel
//                   </button>

//                   <button
//                     type="button"
//                     className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
//                   >
//                     Save
//                   </button>
//                 </div>
//               </div>
//             </Transition.Child>
//           </div>
//         </Dialog>
//       </Transition.Root>

//       <Transition.Root show={picture} as={Fragment}>
//         <Dialog
//           as="div"
//           className="fixed z-10 inset-0 overflow-y-auto"
//           onClose={setPicture}
//         >
//           <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
//             <Transition.Child
//               as={Fragment}
//               enter="ease-out duration-300"
//               enterFrom="opacity-0"
//               enterTo="opacity-100"
//               leave="ease-in duration-200"
//               leaveFrom="opacity-100"
//               leaveTo="opacity-0"
//             >
//               <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
//             </Transition.Child>

//             {/* This element is to trick the browser into centering the modal contents. */}
//             <span
//               className="hidden sm:inline-block sm:align-middle sm:h-screen"
//               aria-hidden="true"
//             >
//               &#8203;
//             </span>
//             <Transition.Child
//               as={Fragment}
//               enter="ease-out duration-300"
//               enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//               enterTo="opacity-100 translate-y-0 sm:scale-100"
//               leave="ease-in duration-200"
//               leaveFrom="opacity-100 translate-y-0 sm:scale-100"
//               leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//             >
//               <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-sm sm:w-full sm:p-6">
//                 <div>
//                   <div className="mt-3 text-center sm:mt-5">
//                     <Dialog.Title
//                       as="h3"
//                       className="text-lg leading-6 font-medium text-gray-900"
//                     >
//                       Change Photo
//                     </Dialog.Title>
//                     <div className="mt-2">
//                       <div className="flex flex-wrap">
//                         <div className="w-full">
//                           <ul
//                             className="flex mb-0 list-none flex-wrap pt-3 pb-4 flex-row"
//                             role="tablist"
//                           >
//                             <li className="-mb-px mr-2 last:mr-0 flex-auto text-center">
//                               <a
//                                 className={
//                                   "text-xs font-bold uppercase px-5 py-3 shadow-lg rounded block leading-normal " +
//                                   (openTab === 1
//                                     ? "text-teal-500 bg-" + color + "-600"
//                                     : "text-" + color + "-600 bg-white")
//                                 }
//                                 onClick={(e) => {
//                                   e.preventDefault();
//                                   setOpenTab(1);
//                                 }}
//                                 data-toggle="tab"
//                                 href="#link1"
//                                 role="tablist"
//                               >
//                                 webcam
//                               </a>
//                             </li>
//                             <li className="-mb-px mr-2 last:mr-0 flex-auto text-center">
//                               <a
//                                 className={
//                                   "text-xs font-bold uppercase px-5 py-3 shadow-lg rounded block leading-normal " +
//                                   (openTab === 2
//                                     ? "text-teal-500 bg-" + color + "-600"
//                                     : "text-" + color + "-600 bg-white")
//                                 }
//                                 onClick={(e) => {
//                                   e.preventDefault();
//                                   setOpenTab(2);
//                                 }}
//                                 data-toggle="tab"
//                                 href="#link2"
//                                 role="tablist"
//                               >
//                                 Attachment
//                               </a>
//                             </li>
//                           </ul>
//                           <div className="relative flex flex-col min-w-0 break-words bg-white w-full mb-6 shadow-lg rounded">
//                             <div className="px-4 py-5 flex-auto">
//                               <div className="tab-content tab-space">
//                                 <div
//                                   className={openTab === 1 ? "block" : "hidden"}
//                                   id="link1"
//                                 >
//                                   <div>
//                                     {!image ? (
//                                       <div>
//                                         <Webcam
//                                           audio={false}
//                                           ref={webcamRef}
//                                           screenshotFormat="image/jpeg"
//                                           videoConstraints={videoConstraints}
//                                         />
//                                       </div>
//                                     ) : (
//                                       <img src={image} alt="test-ilustartion" />
//                                     )}
//                                     <br />
//                                     <button
//                                       className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
//                                       onClick={() =>
//                                         !image ? capture() : setImage(undefined)
//                                       }
//                                     >
//                                       {!image ? "Capture photo" : "Take photo"}
//                                     </button>
//                                   </div>

//                                   <div className="mt-5 sm:mt-6 flex">
//                                     <button
//                                       type="button"
//                                       className="mr-3 inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
//                                       onClick={() => setPicture(false)}
//                                     >
//                                       Close
//                                     </button>
//                                     <button
//                                       type="button"
//                                       className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
//                                       onClick={handlePicture}
//                                     >
//                                       Upload
//                                     </button>
//                                   </div>
//                                 </div>
//                                 {/* tab1 */}
//                                 <div
//                                   className={openTab === 2 ? "block" : "hidden"}
//                                   id="link2"
//                                 >
//                                   <input type="file" onChange={changeHandler} />

//                                   <div className="mt-5 sm:mt-6 flex">
//                                     <button
//                                       type="button"
//                                       className="mr-3 inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
//                                       onClick={() => setPicture(false)}
//                                     >
//                                       Close
//                                     </button>

//                                     <button
//                                       type="button"
//                                       className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
//                                       onClick={handleSubmission}
//                                     >
//                                       Upload
//                                     </button>
//                                   </div>
//                                 </div>
//                               </div>
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </Transition.Child>
//           </div>
//         </Dialog>
//       </Transition.Root>
//     </>
//   );
// }
