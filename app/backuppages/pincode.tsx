import Router, { useRouter } from "next/router";
// import React, { Fragment, useRef, useState } from "react";
// import { useAppSelector } from "../redux/hooks";
// import searchloc from "../services/locationsearch.service";
// export default function pincode() {
//   const [LocationData, setLocationData] = useState([]);
//   const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);

//   const searchLocation = async (e: any) => {
//     e.preventDefault();
//     setLocationData([]);
//     if (e.target.value !== "" && e.target.value.length >= 1) {
//       const searchResult = await searchloc.searchlocName(e.target.value);

//       const result = JSON.parse(JSON.stringify(searchResult));
//       if (result.data.postal_locations.length > 0) {
//         setLocationData([]);
//         setLocationData(result.data.postal_locations);
//       }
//     }
//   };

//   const showLocationDetails = async (e: any) => {
//     alert("Location Details : " + e);
//     setLocationData([]);
//   };

//   const addnewpatient = async () => {
//     Router.push("/registration/OpRegistration");
//   };
//   return (
//     <>
//       <div className="bg-fa h-full">
//         <div className="mx-auto py-6 sm:px-6 lg:px-8 h-full">
//           <div className="mx-auto h-full">
//             <h3 className="text-lg leading-6 font-medium text-gray-900 mb-3">
//               Search Patients
//             </h3>
//             <div className="bg-white px-4 py-4 shadow rounded-lg mb-4">
//               <div className="flex place-items-end">
//                 <div className="px-3">
//                   <label htmlFor="search" className="sr-only">
//                     Search
//                   </label>
//                   <div className="mt-1 relative rounded-md shadow-sm">
//                     <div
//                       className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"
//                       aria-hidden="true"
//                     >
//                       <svg
//                         className="mr-3 h-4 w-4 text-gray-400"
//                         x-description="Heroicon name: solid/search"
//                         xmlns="http://www.w3.org/2000/svg"
//                         viewBox="0 0 20 20"
//                         fill="currentColor"
//                         aria-hidden="true"
//                       >
//                         <path
//                           fill-rule="evenodd"
//                           d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
//                           clip-rule="evenodd"
//                         ></path>
//                       </svg>
//                     </div>
//                     <input
//                       type="text"
//                       onChange={searchLocation}
//                       name="search"
//                       id="search"
//                       className="block w-full py-2 px-7 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//                       placeholder="Enter Mobile Number"
//                       maxLength={12}
//                     />
//                   </div>

//                   {
//                     <>
//                       <ul
//                         role="list"
//                         className="suggestions-list shadow absolute top-30"
//                       >
//                         {LocationData?.map((item: any, index) => {
//                           return (
//                             <>
//                               <li
//                                 key={item.index}
//                                 onClick={(e) =>
//                                   showLocationDetails(
//                                     item?.localityName +
//                                       "|" +
//                                       item?.subDistrict +
//                                       "|" +
//                                       item?.district +
//                                       "|" +
//                                       item?.state +
//                                       "|" +
//                                       item?.pincode
//                                   )
//                                 }
//                               >
//                                 {item?.localityName +
//                                   "," +
//                                   item?.subDistrict +
//                                   "," +
//                                   item?.district +
//                                   "," +
//                                   item?.state +
//                                   "," +
//                                   item?.pincode}
//                               </li>
//                             </>
//                           );
//                         })}
//                       </ul>
//                     </>
//                   }
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }
