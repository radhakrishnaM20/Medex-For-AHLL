import axios from "axios";
// import image from "next/image";
// import { useRouter } from "next/router";
// import React, { useState } from "react";
// import moment from "moment";
// //import "react-nice-dates/build/style.css";
// import { useForm } from "react-hook-form";

// function insertapp() {
//   const router = useRouter();
//   const { register, formState, handleSubmit } = useForm();
//   const { errors } = formState;
//   //Insert cancel click button function
//   const cancelClick = async () => {
//     router.push("./appslist");
//   };

//   //API for  Application data Insert into Mongo DB
//   const saveAppData = async () => {};

//   return (
//     <>
//       <form onSubmit={handleSubmit(saveAppData)}>
//         <div className="shadow sm:rounded-md sm:overflow-hidden">
//           <div className="bg-white py-6 px-4 space-y-6 sm:p-6">
//             <div>
//               <h2 className="text-lg leading-6 font-medium text-gray-900">
//                 New Application Entry Details
//               </h2>
//             </div>

//             <div className="grid grid-cols-12 gap-6">
//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="first-name"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Application Name
//                 </label>
//                 <input
//                   type="text"
//                   id="appname"
//                   autoComplete="given-name"
//                   {...register("appname", {
//                     required: "Enter ApplicationName",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.appname ? "in-valid" : ""
//                   }`}
//                 />
//                 <div className="invalid-feedback text-red-500">
//                   {errors.appname?.message}
//                 </div>
//               </div>
//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="first-name"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   MobileNumber
//                 </label>
//                 <input
//                   type="text"
//                   id="mobname"
//                   autoComplete="given-name"
//                   {...register("mobname", {
//                     required: "Enter MoileNumber",
//                   })}
//                   maxLength={10}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.mobname ? "in-valid" : ""
//                   }`}
//                 />
//                 <div className="invalid-feedback text-red-500">
//                   {errors.mobname?.message}
//                 </div>
//               </div>

//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="email-address"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Application Url
//                 </label>
//                 <input
//                   type="text"
//                   id="email-address"
//                   autoComplete="email"
//                   {...register("appurl", { required: "Enter Application Url" })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.appurl ? "is-invalid" : ""
//                   }`}
//                 />
//                 <div className="invalid-feedback text-red-500">
//                   {errors.appurl?.message}
//                 </div>
//               </div>

//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="city"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Application Server IP
//                 </label>
//                 <input
//                   type="text"
//                   autoComplete="address-level2"
//                   {...register("appserverip", {
//                     required: "Enter Application DB Name",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.appserverip ? "is-invalid" : ""
//                   }`}
//                 />
//                 <div className="invalid-feedback text-red-500">
//                   {errors.appserverip?.message}
//                 </div>
//               </div>

//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="region"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Application Server UserName
//                 </label>
//                 <input
//                   type="text"
//                   {...register("appsrvrUsrName", {
//                     required: "Enter Application Server UserName",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.appsrvrUsrName ? "is-invalid" : ""
//                   }`}
//                 />
//                 <div className="invalid-feedback text-red-500">
//                   {errors.appsrvrUsrName?.message}
//                 </div>
//               </div>

//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="postal-code"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Application Server Password
//                 </label>
//                 <input
//                   type="text"
//                   {...register("appsrvrPwd", {
//                     required: "Enter Server Password",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.appsrvrPwd ? "is-invalid" : ""
//                   }`}
//                 />
//                 <div className="invalid-feedback text-red-500">
//                   {errors.appsrvrPwd?.message}
//                 </div>
//               </div>
//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="postal-code"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Database UserName
//                 </label>
//                 <input
//                   type="text"
//                   {...register("dbUsername", {
//                     required: "Enter DB UserName",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.dbUsername ? "is-invalid" : ""
//                   }`}
//                 />
//                 <div className="invalid-feedback text-red-500">
//                   {errors.dbUsername?.message}
//                 </div>
//               </div>
//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="postal-code"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Database Password
//                 </label>
//                 <input
//                   type="text"
//                   {...register("dbPwd", {
//                     required: "Enter DB Password",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.dbPwd ? "is-invalid" : ""
//                   }`}
//                 />
//                 <div className="invalid-feedback text-red-500">
//                   {errors.dbPwd?.message}
//                 </div>
//               </div>

//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="postal-code"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Database Server IP
//                 </label>
//                 <input
//                   type="text"
//                   {...register("dbsrvrIP", {
//                     required: "Enter DB Server IP",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.dbsrvrIP ? "is-invalid" : ""
//                   }`}
//                 />
//                 <div className="invalid-feedback text-red-500">
//                   {errors.dbsrvrIP?.message}
//                 </div>
//               </div>
//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="postal-code"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   VMName
//                 </label>
//                 <input
//                   type="text"
//                   {...register("vmName", {
//                     required: "Enter VM Name",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.vmName ? "is-invalid" : ""
//                   }`}
//                 />
//                 <div className="invalid-feedback text-red-500">
//                   {errors.vmName?.message}
//                 </div>
//               </div>
//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="postal-code"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Database Server UserName
//                 </label>
//                 <input
//                   type="text"
//                   {...register("dbsrvrUsrName", {
//                     required: "Enter  DB Server UserName",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.dbsrvrUsrName ? "is-invalid" : ""
//                   }`}
//                 />
//                 <div className="invalid-feedback text-red-500">
//                   {errors.dbsrvrUsrName?.message}
//                 </div>
//               </div>
//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="postal-code"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Database Server Password
//                 </label>
//                 <input
//                   type="text"
//                   {...register("dbsrvrPwd", {
//                     required: "Enter DB Server Password",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.dbsrvrPwd ? "is-invalid" : ""
//                   }`}
//                 />

//                 <div className="invalid-feedback text-red-500">
//                   {errors.dbsrvrPwd?.message}
//                 </div>
//               </div>
//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="postal-code"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Network Environment
//                 </label>
//                 <input
//                   type="text"
//                   {...register("networkEnv", {
//                     required: "Enter Network Environment",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.networkEnv ? "is-invalid" : ""
//                   }`}
//                 />
//                 <div className="invalid-feedback text-red-500">
//                   {errors.networkEnv?.message}
//                 </div>
//               </div>
//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="postal-code"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Fornt-End
//                 </label>
//                 <input
//                   type="text"
//                   {...register("frntEnd", {
//                     required: "Enter FrontEnd",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.frntEnd ? "is-invalid" : ""
//                   }`}
//                 />

//                 <div className="invalid-feedback text-red-500">
//                   {errors.frntEnd?.message}
//                 </div>
//               </div>
//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="postal-code"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Back-End
//                 </label>
//                 <input
//                   type="text"
//                   {...register("backEnd", {
//                     required: "Enter BackEnd",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.backEnd ? "is-invalid" : ""
//                   }`}
//                 />
//                 <div className="invalid-feedback text-red-500">
//                   {errors.backEnd?.message}
//                 </div>
//               </div>
//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="postal-code"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   TeamViewer Id
//                 </label>
//                 <input
//                   type="text"
//                   {...register("teamviewId", {
//                     required: "Enter TeamViewerId",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.teamviewId ? "is-invalid" : ""
//                   }`}
//                 />

//                 <div className="invalid-feedback text-red-500">
//                   {errors.teamviewId?.message}
//                 </div>
//               </div>

//               <div className="col-span-12 sm:col-span-3">
//                 <label
//                   htmlFor="postal-code"
//                   className="block text-sm font-medium text-gray-700"
//                 >
//                   Description
//                 </label>
//                 <textarea
//                   {...register("descrpt", {
//                     required: "Enter Description",
//                   })}
//                   className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-rose-600 sm:text-sm${
//                     errors.descrpt ? "is-invalid" : ""
//                   }`}
//                 ></textarea>
//                 <div className="invalid-feedback text-red-500">
//                   {errors.descrpt?.message}
//                 </div>
//               </div>
//             </div>
//           </div>
//           <div className="px-4 py-3 bg-gray-50 text-center sm:px-6">
//             <button
//               type="submit"
//               //onClick={saveAppData}
//               className="bg-indigo-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 mr-2 shadow-lg shadow-indigo-500/50"
//             >
//               Save
//             </button>
//             <button
//               type="button"
//               onClick={cancelClick}
//               className="bg-indigo-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-lg shadow-indigo-500/50"
//             >
//               Cancel
//             </button>
//           </div>
//         </div>
//       </form>
//     </>
//   );
// }

// export default insertapp;
