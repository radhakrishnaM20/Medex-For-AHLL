// import { NextPage } from "next";
import Router, { useRouter } from "next/router";
// import React, { Fragment, useEffect, useState } from "react";
// import directAppointment from "../../services/doctorappointment.sevice";
// import OPOrdersInfo from "../../services/OPordersinfo.service";
// const Doctors = [
//   {
//     id: 1,
//     Doctorname: "Dr.Ramesh (MBBS)",
//     Specialization: "General Physician",
//     Consultationfee: 500,
//   },
//   {
//     id: 2,
//     Doctorname: "Dr.Karthik Reddy (MBBS)",
//     Specialization: "Orthopedic",
//     Consultationfee: 1500,
//   },
//   {
//     id: 3,
//     Doctorname: "Dr.Ajay Jain (MBBS)",
//     Specialization: "General Physician",
//     Consultationfee: 1000,
//   },
//   {
//     id: 4,
//     Doctorname: "Dr.Radha Kumari (MBBS)",
//     Specialization: "Gynecology",
//     Consultationfee: 1800,
//   },
//   {
//     id: 5,
//     Doctorname: "Dr.Rakesh Kumari (MBBS)",
//     Specialization: "Gynecology",
//     Consultationfee: 800,
//   },
// ];
// const Bookappointment: NextPage = () => {
//   const userdata = JSON.parse(localStorage.getItem("pdetails") || "{}");
//   const appuserid = localStorage.getItem("appuserid");
//   const [docid, SetDocId] = useState("");
//   const [docname, SetDocName] = useState<any>("");
//   const [docspec, SetDocSpec] = useState("");
//   const [docfee, SetDocFee] = useState("");
//   const [CategoryTitle, SetPathlCategoryTitle] = useState("");
//   const [testname, SetPathlTestName] = useState("");
//   const [specimentype, SetPathlSpecimenType] = useState("");
//   const [testcost, SetPathlTestCost] = useState("");
//   const [pathTotalAmount, SetPathTotalAmount] = useState("0");
//   let orderdate = Math.round(new Date().getTime() / 1000).toString();
//   const [testArr, setTestArr] = useState<any>([]);
//   const deleteRow = async (index: any, e: any) => {
//     let data = testArr;
//     let tprice = Object.entries(testArr[index])[4][1];
//     data.splice(index, 1);
//     setTestArr([...data]);
//     SetPathTotalAmount((Number(pathTotalAmount) - Number(tprice)) as any);
//   };
//   const addRow = async (e: any) => {
//     alert(testname);
//     let dataobj = {
//       id: 1,
//       pathcategorytitle: CategoryTitle,
//       pathtestname: testname,
//       pathspecimentype: specimentype,
//       pathtestcost: testcost,
//     };
//     let textexists = "false";
//     let data = testArr;
//     let objectArray = Object.entries(data);
//     objectArray.forEach(([key, value]) => {
//       let testnametmp = Object.entries(value as any)[2][1];
//       if (testnametmp == testname) {
//         alert("Already added test details. Try another one...");
//         textexists = "true";
//       }
//     });
//     if (textexists == "false") {
//       data.push(dataobj);
//       setTestArr([...data]);
//       SetPathTotalAmount((Number(pathTotalAmount) + Number(testcost)) as any);
//     }
//     // SetPathlTestName("");
//     // SetPathlCategoryTitle("");
//     // SetPathlSpecimenType("");
//     // SetPathlTestCost("");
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
//       requestedSpeciality: docspec,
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
//         itemTotalPrice: docfee,
//         isPaymentRequired: "true",
//         isRemoved: "false",
//         itemDetails: {
//           itemId: docid,
//           itemName: docname,
//           visitId: "",
//           itemQty: "1",
//           itemPrice: docfee,
//           others: "",
//         },
//       },
//       orderPrice: docfee,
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
//   };

//   const showDoctorDetails = async (doctordtls: any) => {
//     let docdtls = doctordtls.split(",");
//     alert(docdtls[1]);
//     SetPathlTestName(docdtls[0]);
//     SetPathlCategoryTitle(docdtls[1]);
//     SetPathlSpecimenType(docdtls[2]);
//     SetPathlTestCost(docdtls[3]);

//     SetDocId(docdtls[0]);
//     SetDocName(docdtls[1]);
//     SetDocSpec(docdtls[2]);
//     SetDocFee(docdtls[3]);
//   };
//   return (
//     <>
//       <div className="p-3 bg-indigo-200 bg-opacity-25">
//         <div className="bg-white overflow-hidden sm:rounded-lg">
//           <div className="px-4 py-5 sm:px-6">
//             <h3 className="text-lg leading-6 font-medium text-gray-900">
//               {" "}
//               Appointment Booking{" "}
//             </h3>

//             <div className="mt-2">
//               <div className="grid grid-cols-12 gap-6 mb-3">
//                 <div className="col-span-6 sm:col-span-3 lg:col-span-4">
//                   <label
//                     htmlFor="Gender"
//                     className="block text-sm font-medium text-gray-700"
//                   >
//                     Doctor Name
//                   </label>
//                   <select
//                     id="doctitle"
//                     name="doctitle"
//                     autoComplete="doctitle"
//                     //value={Gender}
//                     onChange={(e) => showDoctorDetails(e.target.value)}
//                     className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     required
//                   >
//                     <option value="">Select</option>
//                     {Doctors.map((item: any, idx: any) => (
//                       <option
//                         value={
//                           item?.id +
//                           "," +
//                           item?.Doctorname +
//                           "," +
//                           item?.Specialization +
//                           "," +
//                           item?.Consultationfee
//                         }
//                       >
//                         {item?.Doctorname}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//                 <div className="col-span-12 sm:col-span-6 lg:col-span-4">
//                   <label
//                     htmlFor="Full Name"
//                     className="block text-sm font-medium text-gray-700"
//                   >
//                     Specialization
//                   </label>
//                   <input
//                     type="text"
//                     name="specialization"
//                     id="specialization"
//                     // value={FName}
//                     autoComplete="address-level1"
//                     value={docspec}
//                     onChange={(e) => SetDocSpec(e.target.value)}
//                     className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     required
//                   />
//                 </div>
//                 <div className="col-span-12 sm:col-span-6 lg:col-span-3">
//                   <label
//                     htmlFor="Full Name"
//                     className="block text-sm font-medium text-gray-700"
//                   >
//                     Consultation fee
//                   </label>
//                   <input
//                     type="text"
//                     name="fee"
//                     id="fee"
//                     value={docfee}
//                     autoComplete="address-level1"
//                     onChange={(e) => SetDocFee(e.target.value)}
//                     className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                     required
//                   />
//                 </div>

//                 <div className="col-span-12 sm:col-span-6 lg:col-span-1">
//                   <button
//                     type="button"
//                     onClick={(e) => addRow(e)}
//                     className="mt-6 bg-yellow-500 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
//                   >
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className="h-5 w-5"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                       strokeWidth={2}
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M12 4v16m8-8H4"
//                       />
//                     </svg>
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };
// export default Bookappointment;
