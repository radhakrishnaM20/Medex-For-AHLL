// import { Controller, useForm } from "react-hook-form";

// const PreRegistrationDashBoard = () => {
//   const {
//     handleSubmit,
//     control,
//     getValues,
//     reset,
//     formState: { errors },
//   } = useForm();
//   const onSubmit = (e: any) => {
//     console.log(e, "FormData");
//   };
//   return (
//     <>
//       <div className="px-4 sm:px-0 mt-10 text-center">
//         <h3 className="text-2xl font-medium leading-6 text-gray-700 font-semibold ">PATIENT PRE-REGISTRATION </h3>
//       </div>
//       <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-2">
//         <div className="grid grid-cols-3 gap-5 mx-28 mt-16 mb-5">
//           <div>
//             <div className="col-span-6 sm:col-span-3">
//               <label htmlFor="first-name" className="block text-sm font-medium text-gray-700">
//                 First name
//               </label>
//               <Controller
//                 render={({ field }) => (
//                   <input
//                     {...field}
//                     type="text"
//                     name="first-name"
//                     id="first-name"
//                     autoComplete="given-name"
//                     className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                   />
//                 )}
//                 name="first-name"
//                 control={control}
//                 rules={{ required: true }}
//               />
//             </div>
//           </div>
//           <div>
//             <div className="col-span-6 sm:col-span-3">
//               <label htmlFor="first-name" className="block text-sm font-medium text-gray-700">
//                 Middle Name
//               </label>
//               <Controller
//                 render={({ field }) => (
//                   <input
//                     {...field}
//                     name="middle_name"
//                     id="middle-name"
//                     type="text"
//                     autoComplete="given-name"
//                     className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                   />
//                 )}
//                 name="middle-name"
//                 control={control}
//                 rules={{ required: true }}
//               />
//             </div>
//           </div>
//           <div>
//             <div className="col-span-6 sm:col-span-3">
//               <label htmlFor="last-name" className="block text-sm font-medium text-gray-700">
//                 Last name
//               </label>
//               <Controller
//                 render={({ field }) => (
//                   <input
//                     {...field}
//                     name="last-name"
//                     id="last-name"
//                     type="text"
//                     autoComplete="given-name"
//                     className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                   />
//                 )}
//                 name="last-name"
//                 control={control}
//                 rules={{ required: true }}
//               />
//             </div>
//           </div>
//           <div>
//             <div className="col-span-6 sm:col-span-4">
//               <label htmlFor="email-address" className="block text-sm font-medium text-gray-700">
//                 Email address
//               </label>
//               <Controller
//                 render={({ field }) => (
//                   <input
//                     {...field}
//                     name="user-email"
//                     className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                     type="text"
//                     id="user-email"
//                     autoComplete="given-name"
//                   />
//                 )}
//                 control={control}
//                 name="user-email"
//                 rules={{ required: true }}
//               />
//             </div>
//           </div>
//           <div>
//             <div className="col-span-6 sm:col-span-4">
//               <label htmlFor="email-address" className="block text-sm font-medium text-gray-700">
//                 Mobile Number
//               </label>
//               <Controller
//                 render={({ field }) => (
//                   <input
//                     {...field}
//                     name="user-mobileNumber"
//                     className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                     type="text"
//                     id="user-mobileNumber"
//                     autoComplete="given-name"
//                   />
//                 )}
//                 control={control}
//                 name="user-mobileNumber"
//                 rules={{ required: true }}
//               />
//             </div>
//           </div>
//           <div className="grid grid-cols-2 gap-2">
//             <div>
//               <div className="col-span-6 sm:col-span-3">
//                 <label htmlFor="country" className="block text-sm font-medium text-gray-700">
//                   Gender
//                 </label>

//                 <Controller
//                   render={({ field }) => (
//                     <select
//                       {...field}
//                       name="user-age"
//                       className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                       id="user-age"
//                       autoComplete="given-name">
//                       <option>Select</option>
//                       <option>Male</option>
//                       <option>Female</option>
//                       <option>Others</option>
//                     </select>
//                   )}
//                   control={control}
//                   name="user-age"
//                   rules={{ required: true }}
//                 />
//               </div>
//             </div>
//             <div>
//               <div className="col-span-6 sm:col-span-6 lg:col-span-2">
//                 <label htmlFor="city" className="block text-sm font-medium text-gray-700">
//                   Area
//                 </label>
//                 <Controller
//                   render={({ field }) => (
//                     <input
//                       {...field}
//                       name="user-area"
//                       className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                       type="text"
//                       id="user-area"
//                       autoComplete="given-name"
//                     />
//                   )}
//                   control={control}
//                   name="user-area"
//                   rules={{ required: true }}
//                 />
//               </div>
//             </div>
//           </div>
//           <div>
//             <div className="col-span-6">
//               <label htmlFor="street-address" className="block text-sm font-medium text-gray-700">
//                 Street address
//               </label>
//               <Controller
//                 render={({ field }) => (
//                   <input
//                     {...field}
//                     name="street-address"
//                     className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                     type="text"
//                     id="street-address"
//                     autoComplete="given-name"
//                   />
//                 )}
//                 control={control}
//                 name="street-address"
//                 rules={{ required: true }}
//               />
//             </div>
//           </div>
//           <div className="grid grid-cols-2 gap-2">
//             <div>
//               <div className="col-span-6 sm:col-span-3 lg:col-span-2">
//                 <label htmlFor="region" className="block text-sm font-medium text-gray-700">
//                   State / Province
//                 </label>
//                 <Controller
//                   render={({ field }) => (
//                     <input
//                       {...field}
//                       name="State-Province"
//                       className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                       type="text"
//                       id="State-Province"
//                       autoComplete="given-name"
//                     />
//                   )}
//                   control={control}
//                   name="State-Province"
//                   rules={{ required: true }}
//                 />
//               </div>
//             </div>
//             <div>
//               <div className="col-span-6 sm:col-span-6 lg:col-span-2">
//                 <label htmlFor="city" className="block text-sm font-medium text-gray-700">
//                   City
//                 </label>
//                 <Controller
//                   render={({ field }) => (
//                     <input
//                       {...field}
//                       name="city"
//                       className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                       type="text"
//                       id="city"
//                       autoComplete="given-name"
//                     />
//                   )}
//                   control={control}
//                   name="city"
//                   rules={{ required: true }}
//                 />
//               </div>
//             </div>
//           </div>
//           <div className="grid grid-cols-2 gap-2">
//             <div>
//               <div className="col-span-6 sm:col-span-3 lg:col-span-2">
//                 <label htmlFor="postal-code" className="block text-sm font-medium text-gray-700">
//                   ZIP / Postal code
//                 </label>
//                 <Controller
//                   render={({ field }) => (
//                     <input
//                       {...field}
//                       name="postal-code"
//                       className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                       type="text"
//                       id="postal-code"
//                       autoComplete="given-name"
//                     />
//                   )}
//                   control={control}
//                   name="postal-code"
//                   rules={{ required: true }}
//                 />
//               </div>
//             </div>
//             <div>
//               <div className="col-span-6 sm:col-span-3 lg:col-span-2">
//                 <label htmlFor="region" className="block text-sm font-medium text-gray-700">
//                   Country
//                 </label>
//                 <Controller
//                   render={({ field }) => (
//                     <input
//                       {...field}
//                       name="country"
//                       className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                       type="text"
//                       id="country"
//                       autoComplete="given-name"
//                     />
//                   )}
//                   control={control}
//                   name="country"
//                   rules={{ required: true }}
//                 />
//               </div>
//             </div>
//           </div>
//           <div>
//             <label htmlFor="date-of-birth" className="block text-sm font-medium text-gray-700">
//               Date of Birth
//             </label>
//             <Controller
//               render={({ field }) => (
//                 <input
//                   {...field}
//                   name="dobInEpoch"
//                   className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                   type="date"
//                   id="dobInEpoch"
//                   autoComplete="given-name"
//                 />
//               )}
//               control={control}
//               name="dobInEpoch"
//               rules={{ required: true }}
//             />
//           </div>
//           <div className="grid grid-cols-2 gap-2">
//             <div>
//               <div className="col-span-6 sm:col-span-3 lg:col-span-2">
//                 <label htmlFor="region" className="block text-sm font-medium text-gray-700">
//                   Age
//                 </label>
//                 <Controller
//                   render={({ field }) => (
//                     <input
//                       {...field}
//                       name="user-age"
//                       className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                       type="text"
//                       id="user-age"
//                       autoComplete="given-name"
//                     />
//                   )}
//                   control={control}
//                   name="user-age"
//                   rules={{ required: true }}
//                 />
//               </div>
//             </div>
//             <div>
//               <div className="col-span-6 sm:col-span-3 lg:col-span-2">
//                 <label htmlFor="region" className="block text-sm font-medium text-gray-700">
//                   Years
//                 </label>
//                 <Controller
//                   render={({ field }) => (
//                     <input
//                       {...field}
//                       name="user-years"
//                       className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
//                       type="text"
//                       id="user-years"
//                       autoComplete="given-name"
//                     />
//                   )}
//                   control={control}
//                   name="user-years"
//                   rules={{ required: true }}
//                 />
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="grid grid-cols-1 justify-items-end mx-24 mb-5">
//           <div className=" text-right sm:px-6">
//             <button
//               type="submit"
//               className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
//               Save
//             </button>
//           </div>
//         </div>
//       </form>
//     </>
//   );
// };
// export default PreRegistrationDashBoard;

// /*
//   This example requires some changes to your config:
  
//   ```
//   // tailwind.config.js
//   module.exports = {
//     // ...
//     plugins: [
//       // ...
//       require('@tailwindcss/forms'),
//     ],
//   }
//   ```
// */
