// import { Dialog, Transition } from "@headlessui/react";
// import moment from "moment";
// import { Router, useRouter } from "next/router";
// import { Fragment, useEffect, useRef, useState } from "react";
// import { toast } from "react-toastify";
// import fulfillmentService from "../../services/fulfillment.service";
// import { Status } from "../../constants/orders.constants";
// import TrackingDialogModal from "../../components/dailogModals/trackingDialogModal";
// import { MedexOrderType } from "../../models/MedexOrder";
// import { PREFERENCE_TYPES } from "../../constants";
// import { useAppSelector } from "../../redux/hooks";
// import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
// import { Button } from "antd";
// import StatusBadge from "../../common/Status/StatusBadge";
// import "antd/dist/antd.css";

// const FulfillmentDetails = () => {
//   const [open, setOpen] = useState<boolean>(false);
//   const [trackOpen, setTrackOpen] = useState<boolean>(false);
//   const [trackOrder, setTrackOrder] = useState<boolean>(false);
//   const [updateOpen, setUpdateOpen] = useState<boolean>(false);
//   const router = useRouter();
//   const { fulfillmentId }: any = router.query;
//   const [fulfillment, setFulfillment] = useState<any>();
//   const [selectedItem, setSelectedItem] = useState<any>({});
//   const [selectedTrackingItem, setSelectedTrackingItem] = useState<any>();
//   const [selectedValue, setSelectedValue] = useState<any>("");
//   const [subStatus, setSubStatus] = useState<any>("");
//   const [viewPackage, setViewPackage] = useState<any>(false);
//   const [statusesArray, setStatusesArray] = useState<any>();
//   const [showTrackingModal, setShowTrackingModal] = useState(false);
//   const itemInfoEndRef = useRef<any>(null);
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
//   const userPreferences: any = useAppSelector(
//     (state: any) => state.preferences
//   );

//   useEffect(() => {
//     if (userPreferences) {
//       getAhllAppScopes();
//     }
//   }, [userPreferences]);
//   const getAhllAppScopes = async () => {
//     if (userPreferences?.length > 0) {
//       let preferneces = userPreferences?.find(
//         (AllScopes: any) =>
//           AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
//       );
//       setOneHubUserPreferences(preferneces);
//     }
//   };

//   useEffect(() => {
//     ViewOrder();
//   }, []);

//   const scrollToBottom = () => {
//     itemInfoEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   const ViewOrder = () => {
//     fulfillmentService
//       .getFulfillmentDetails(fulfillmentId)
//       .then((response: any) => {
//         setFulfillment(response?.data?.fulfillment ?? {});
//       })
//       .catch((err) => {
//         const message = `Error Fetching com fulfillment`;
//         // console.log(message, err);
//         toast.error(message);
//       });
//   };
//   const openDailog = () => {
//     setOpen(true);
//   };
//   const openItemTrackDailog = (item: any) => {
//     let statusesObj: any = {
//       created: [],
//       confirmed: [],
//       inProgress: [],
//       fulfilled: [],
//       cancelled: [],
//     };

//     item?.statusLog?.forEach((logObj: any) => {
//       if (logObj?.status === Status.CREATED) {
//         statusesObj.created.push(logObj);
//       } else if (logObj?.status === Status.CONFIRMED) {
//         statusesObj.confirmed.push(logObj);
//       } else if (logObj?.status === Status.IN_PROGRESS) {
//         statusesObj.inProgress.push(logObj);
//       } else if (logObj?.status === Status.FULFILLED) {
//         statusesObj.fulfilled.push(logObj);
//       } else if (logObj?.status === Status.CANCELLED) {
//         statusesObj.cancelled.push(logObj);
//       }
//     });
//     setStatusesArray(statusesObj);
//     setTrackOpen(true);
//   };

//   const openupdateDailog = () => {
//     setUpdateOpen(true);
//   };
//   const openItemDetails = () => {
//     if (viewPackage == false) {
//       setViewPackage(true);
//       scrollToBottom();
//     } else setViewPackage(false);
//   };
//   const UpdateOrder = () => {
//     const body = {
//       status: selectedValue,
//       subStatus,
//     };
//     setSubStatus("");
//     fulfillmentService
//       .updateFulfillmentStatus(fulfillment?.fulfillmentId, body)
//       .then((response: any) => {
//         toast.success(response?.data?.message);
//         ViewOrder();
//       })
//       .catch((err) => {
//         const message = `Error Updating fulfillment status`;

//         toast.error(message);
//       });
//     setOpen(false);
//   };
//   const UpdateItemOrder = () => {
//     const body = {
//       status: selectedValue,
//       subStatus,
//     };
//     setSubStatus("");
//     fulfillmentService
//       .updateItemStatus(fulfillment?.fulfillmentId, selectedItem.itemId, body)
//       .then((response: any) => {
//         toast.success(response?.data?.message);
//         ViewOrder();
//       })
//       .catch((err) => {
//         const message = `Error Updating Item status`;

//         toast.error(message);
//       });
//     setUpdateOpen(false);
//   };

//   const openBill = () => {
//     // router.push({
//     //     pathname: '/billing/viewBills',
//     //     query: { orderId: fulfillment.orderInfo?.orderId }
//     // })
//     if (
//       MedexOrderType.CORPORATE_AGREEMENT === fulfillment?.orderInfo?.orderType
//     ) {
//       router.push({
//         pathname: "../billing/corporatebill",
//         query: { orderId: fulfillment?.orderInfo?.orderId },
//       });
//     }

//     if (MedexOrderType.RETAIL === fulfillment?.orderInfo?.orderType) {
//       router.push({
//         pathname: "/billing/retailBill",
//         query: { orderId: fulfillment?.orderInfo?.orderId },
//       });
//     }
//     if (MedexOrderType.CUSTOM === fulfillment?.orderInfo?.orderType) {
//       router.push({
//         pathname: "../billing/viewCustomPage",
//         query: { orderId: fulfillment?.orderInfo?.orderId },
//       });
//     }
//   };

//   const openProfile = () => {
//     router.push({
//       pathname: `/customer/${fulfillment?.customerInfo?.medexUID}`,
//     });
//     // return toast.info("Under construction")
//   };

//   return (
//     <div className="overflow-y-scroll h-screen m-2">
//       {oneHubUserPreferences?.preferenceInfo.fullfillment.fulfillmentPage
//         .isFulfillmentPageEnable ? (
//         <div>
//           <div className="flex justify-between items-center shadow-md rounded-md p-2 bg-blue-50">
//             <div className="text-lg flex font-semibold">Fulfillment Info</div>
//             <div className="flex gap-2 items-center">
//               <Button
//                 onClick={() => {
//                   setShowTrackingModal(true);
//                   setSelectedTrackingItem(fulfillment);
//                   openItemTrackDailog(fulfillment);
//                 }}
//                 className="text-blue-500 font-semibold border bg-blue-50 border-blue-500 rounded-md"
//               >
//                 Track Fulfillment
//               </Button>
//               {oneHubUserPreferences?.preferenceInfo.fullfillment
//                 .fulfillmentPage.config.isUpdateFulfillmentEnable ? (
//                 <Button
//                   onClick={openDailog}
//                   className="border border-green-500 bg-green-50 text-green-500 rounded-md font-semibold"
//                 >
//                   Update Fulfillment
//                 </Button>
//               ) : null}
//             </div>
//           </div>

//           <div className="bg-gray-100 p-2 mt-2 flex flex-col gap-2 rounded-md shadow-md">
//             <div className="bg-white rounded-md p-2">
//               <div className="flex justify-between items-center">
//                 <div className="text-base leading-6 font-semibold text-gray-900">
//                   Customer Details
//                 </div>
//                 <Button
//                   onClick={openProfile}
//                   className="rounded-md bg-gray-700 text-white font-semibold border-gray-700"
//                 >
//                   Open Profile
//                 </Button>
//               </div>
//               <div className="grid grid-cols-4 h-max gap-2 px-2 py-2">
//                 {fulfillment?.customerInfo?.appUserDisplayId ? (
//                   <>
//                     <div className="font-semibold text-md text-gray-700">
//                       Customer Id:
//                     </div>
//                     <div className="font-normal text-md text-gray-900">
//                       {fulfillment?.customerInfo?.appUserDisplayId
//                         ? fulfillment?.customerInfo?.appUserDisplayId
//                         : "--"}
//                     </div>
//                   </>
//                 ) : null}
//                 <div className="font-semibold text-md text-gray-700">
//                   Customer Name:
//                 </div>
//                 <div className="font-normal text-md text-gray-900">
//                   {fulfillment?.customerInfo?.fullName
//                     ? fulfillment?.customerInfo?.fullName
//                     : "--"}
//                 </div>
//                 <div className="font-semibold text-md text-gray-700">
//                   Email:
//                 </div>
//                 <div className="font-normal text-md text-gray-900 break-words">
//                   {fulfillment?.customerInfo?.email
//                     ? fulfillment?.customerInfo?.email
//                     : "--"}
//                 </div>
//                 <div className="font-semibold text-md text-gray-700">
//                   Date-Of-Birth:
//                 </div>
//                 <div className="font-normal text-md text-gray-900">
//                   {fulfillment?.customerInfo?.dobInEpoch
//                     ? moment
//                         .unix(fulfillment?.customerInfo?.dobInEpoch)
//                         .format("DD-MM-YYYY")
//                     : "--"}
//                 </div>
//                 <div className="font-semibold text-md text-gray-700">
//                   Gender:
//                 </div>
//                 <div className="font-normal text-md text-gray-900">
//                   {fulfillment?.customerInfo?.gender
//                     ? fulfillment?.customerInfo?.gender
//                     : "--"}
//                 </div>
//                 <div className="font-semibold text-md text-gray-700">
//                   Address:
//                 </div>
//                 <div className="font-normal h-max text-md text-gray-900">
//                   {fulfillment?.customerInfo?.address
//                     ? fulfillment?.customerInfo?.address
//                     : "--"}
//                 </div>
//               </div>
//             </div>
//             {fulfillment ? (
//               <div className="bg-white rounded-lg shadow-md p-2">
//                 <div className="text-base leading-6 font-semibold text-gray-900">
//                   Fulfillment Details
//                 </div>
//                 <div className="grid grid-cols-4 gap-4 p-2">
//                   <div className="font-semibold text-md text-gray-700">
//                     Fulfillment Id:
//                   </div>
//                   <div className="font-normal text-md text-gray-900">
//                     {fulfillment?.fulfillmentDisplayId
//                       ? fulfillment?.fulfillmentDisplayId
//                       : "--"}
//                   </div>
//                   <div className="font-semibold text-md text-gray-700">
//                     Fulfillment Status:
//                   </div>
//                   <div className="font-normal text-md text-gray-800">
//                     <StatusBadge status={fulfillment?.status || ""} />
//                   </div>
//                 </div>
//               </div>
//             ) : null}
//             {fulfillment?.orderInfo ? (
//               <div className="bg-white rounded-lg shadow-md">
//                 <div className="flex justify-between p-2 items-center">
//                   <div className="text-base leading-6 font-semibold text-gray-900">
//                     Order Details
//                   </div>
//                   <Button
//                     onClick={openBill}
//                     className="bg-green-700 text-white border-green-700 rounded-md font-semibold"
//                   >
//                     View Order
//                   </Button>
//                 </div>
//                 <div className="grid grid-cols-4 gap-4 px-4 pb-2">
//                   <div className="font-semibold text-md text-gray-700">
//                     Order Id:
//                   </div>
//                   <div className="font-normal text-md text-gray-900">
//                     {fulfillment.orderInfo?.orderDisplayId
//                       ? fulfillment.orderInfo?.orderDisplayId
//                       : "--"}
//                   </div>
//                   <div className="font-semibold text-md text-gray-700">
//                     Order Closed At:
//                   </div>
//                   <div className="font-normal text-md text-gray-900">
//                     {fulfillment.orderInfo?.orderClosedAt
//                       ? moment
//                           .unix(fulfillment.orderInfo?.orderClosedAt)
//                           .format("DD-MM-YYYY")
//                       : "--"}
//                   </div>
//                 </div>
//               </div>
//             ) : null}
//             {fulfillment?.itemInfo ? (
//               <div className="bg-white rounded-lg shadow-md">
//                 <div className="flex justify-between p-2">
//                   <h3 className="text-base leading-6 font-semibold text-gray-900">
//                     Item Details
//                   </h3>
//                   {fulfillment.itemInfo.itemType === "package" ? (
//                     <button
//                       onClick={openItemDetails}
//                       className="text-blue-700 hover:text-white border border-blue-700 hover:bg-blue-500 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-2 py-1 text-center mr-2 mb-2 dark:border-blue-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-600 dark:focus:ring-blue-800"
//                     >
//                       {viewPackage ? "Hide" : "View"} Package
//                     </button>
//                   ) : null}
//                 </div>
//                 <div className="grid grid-cols-4 gap-2 px-4">
//                   <div className="font-semibold text-md text-gray-700">
//                     Name:
//                   </div>
//                   <div className="font-normal text-md text-gray-900 break-words">
//                     {fulfillment?.itemInfo?.itemName
//                       ? fulfillment?.itemInfo?.itemName
//                       : "--"}
//                   </div>
//                   <div className="font-semibold text-md text-gray-700">
//                     Unit Price:
//                   </div>
//                   <div className="font-normal text-md text-gray-900">
//                     {fulfillment?.itemInfo?.unitPrice
//                       ? Number(+fulfillment?.itemInfo?.unitPrice)?.toFixed(2)
//                       : "--"}
//                   </div>
//                   <div className="font-semibold text-md text-gray-700">
//                     Quantity:
//                   </div>
//                   <div className="font-normal text-md text-gray-900">
//                     {fulfillment?.itemInfo?.quantity
//                       ? Number(+fulfillment?.itemInfo?.quantity)?.toFixed(2)
//                       : "--"}
//                   </div>
//                   <div className="font-semibold text-md text-gray-700">
//                     Price:
//                   </div>
//                   <div className="font-normal text-md text-gray-900">
//                     {fulfillment?.itemInfo?.price
//                       ? Number(+fulfillment?.itemInfo?.price)?.toFixed(2)
//                       : "--"}
//                   </div>
//                   <div className="font-semibold text-md text-gray-700">
//                     Group:
//                   </div>
//                   <div className="font-normal text-md text-gray-900">
//                     {fulfillment?.itemInfo?.group?.groupName
//                       ? fulfillment?.itemInfo?.group?.groupName
//                       : "--"}
//                   </div>
//                   <div className="font-semibold text-md text-gray-700">
//                     Sub Group:
//                   </div>
//                   <div className="font-normal text-md text-gray-900">
//                     {fulfillment?.itemInfo?.subGroup?.subGroupName
//                       ? fulfillment?.itemInfo?.subGroup?.subGroupName
//                       : "--"}
//                   </div>
//                   {fulfillment?.itemInfo ? (
//                     <>
//                       <div className="font-semibold text-md text-gray-700">
//                         Item Type:
//                       </div>
//                       <div className="font-normal text-md text-gray-900">
//                         {fulfillment?.itemInfo?.itemType
//                           ? fulfillment?.itemInfo?.itemType
//                           : "--"}
//                       </div>
//                     </>
//                   ) : null}
//                 </div>
//                 <div className="mt-2 space-y-2">
//                   <div ref={itemInfoEndRef} />
//                   {viewPackage && (
//                     <div className="">
//                       <div className="flex justify-start">
//                         <h3 className="text-lg leading-4 font-medium text-gray-900 pt-4 pb-4">
//                           Package Items
//                         </h3>
//                         <p className="pt-3.5 ml-1.5 font-medium">
//                           ({fulfillment.itemInfo.inclusions.length})
//                         </p>
//                       </div>
//                       <div className="w-100 bg-white py-1 space-y-6">
//                         {/* <h3 className="text-lg leading-4 font-medium text-gray-900 pt-2">Package Items</h3> */}
//                         <div className="-mx-4 overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:-mx-6 md:mx-0 md:rounded-lg">
//                           <table className="min-w-full divide-y divide-gray-300">
//                             <thead className="bg-gray-50">
//                               <tr>
//                                 <th
//                                   scope="col"
//                                   className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
//                                 >
//                                   Item Name
//                                 </th>
//                                 <th
//                                   scope="col"
//                                   className="hidden px-3 py-3.5 text-left text-sm font-semibold text-gray-900 sm:table-cell"
//                                 >
//                                   Item Code
//                                 </th>
//                                 <th
//                                   scope="col"
//                                   className="hidden px-3 py-3.5 text-left text-sm font-semibold text-gray-900 lg:table-cell"
//                                 >
//                                   Item Description
//                                 </th>
//                                 <th
//                                   scope="col"
//                                   className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                                 >
//                                   Track
//                                 </th>
//                                 <th
//                                   scope="col"
//                                   className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                                 >
//                                   Update
//                                 </th>
//                               </tr>
//                             </thead>
//                             {fulfillment.itemInfo?.inclusions?.map(
//                               (item: any, index: number) => (
//                                 <tbody
//                                   className="divide-y divide-gray-200 bg-white"
//                                   key={index}
//                                 >
//                                   <tr>
//                                     <td className="hidden whitespace-nowrap px-3 py-4 text-sm text-gray-500 sm:table-cell">
//                                       {item?.itemName}
//                                     </td>
//                                     <td className="hidden whitespace-nowrap px-3 py-4 text-sm text-gray-500 sm:table-cell">
//                                       {item?.itemCode}
//                                     </td>
//                                     <td className="hidden whitespace-nowrap px-3 py-4 text-sm text-gray-500 lg:table-cell">
//                                       {item?.itemDescription}
//                                     </td>
//                                     <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                       <button
//                                         onClick={() => {
//                                           setShowTrackingModal(true);
//                                           setSelectedTrackingItem(item);
//                                           openItemTrackDailog(item);
//                                         }}
//                                         className="text-indigo-600 text-md font-medium hover:text-indigo-800"
//                                       >
//                                         Track
//                                       </button>
//                                     </td>
//                                     <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                       <button
//                                         onClick={() => {
//                                           setSelectedItem(item);
//                                           openupdateDailog();
//                                         }}
//                                         className="text-indigo-600 text-md font-medium hover:text-indigo-800"
//                                       >
//                                         Update
//                                       </button>
//                                     </td>
//                                   </tr>
//                                 </tbody>
//                               )
//                             )}
//                           </table>
//                         </div>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             ) : null}
//             {fulfillment?.itemInfo?.careProviderInfo?.careProviderName ? (
//               <div className="bg-white rounded-lg shadow-md">
//                 <div className="flex justify-between p-2">
//                   <h3 className="text-base leading-6 font-semibold text-gray-900">
//                     Doctor Details
//                   </h3>
//                 </div>
//                 <div className="grid grid-cols-4 gap-2 px-4 pb-2">
//                   <div className="font-semibold text-md text-gray-700">
//                     Name:
//                   </div>
//                   <div className="font-normal text-md text-gray-900">
//                     {fulfillment?.itemInfo?.careProviderInfo?.careProviderName
//                       ? fulfillment?.itemInfo?.careProviderInfo
//                           ?.careProviderName
//                       : "--"}
//                   </div>
//                   <div className="font-semibold text-md text-gray-700">
//                     Speciality:
//                   </div>
//                   <div className="font-normal text-md text-gray-900">
//                     {fulfillment?.itemInfo?.careProviderInfo?.specialityInfo
//                       ? fulfillment?.itemInfo?.careProviderInfo?.specialityInfo
//                           ?.specialityName
//                       : "--"}
//                   </div>
//                   <div className="font-semibold text-md text-gray-700">
//                     Visit Type
//                   </div>
//                   <div className="font-normal text-md text-gray-900">
//                     {fulfillment?.itemInfo?.careProviderInfo?.visitType
//                       ? fulfillment?.itemInfo?.careProviderInfo?.visitType
//                       : "--"}
//                   </div>
//                 </div>
//               </div>
//             ) : null}

//             {fulfillment?.facilityInfo ? (
//               <div className="bg-white rounded-lg shadow-md p-2">
//                 <h3 className="text-base leading-6 font-semibold text-gray-900">
//                   Facility Details
//                 </h3>
//                 <div className="grid grid-cols-4 gap-2 px-2 pb-2">
//                   <div className="font-semibold text-md text-gray-700">
//                     Facility Name:
//                   </div>
//                   <div className="font-normal text-md text-gray-900">
//                     {fulfillment?.facilityInfo?.facilityName
//                       ? fulfillment?.facilityInfo?.facilityName
//                       : "--"}
//                   </div>
//                 </div>
//               </div>
//             ) : null}
//           </div>
//           <div className="relative top-0 right-0">
//             <Transition.Root show={open} as={Fragment}>
//               <Dialog
//                 as="div"
//                 className="fixed z-30 inset-0 overflow-y-auto"
//                 onClose={() => {
//                   setOpen(false);
//                   setSelectedValue("");
//                   setSubStatus("");
//                 }}
//               >
//                 <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
//                   <Transition.Child
//                     as={Fragment}
//                     enter="ease-out duration-300"
//                     enterFrom="opacity-0"
//                     enterTo="opacity-100"
//                     leave="ease-in duration-200"
//                     leaveFrom="opacity-100"
//                     leaveTo="opacity-0"
//                   >
//                     <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
//                   </Transition.Child>

//                   {/* This element is to trick the browser into centering the modal contents. */}
//                   <span
//                     className="hidden sm:inline-block sm:align-middle sm:h-screen"
//                     aria-hidden="true"
//                   >
//                     &#8203;
//                   </span>
//                   <Transition.Child
//                     as={Fragment}
//                     enter="ease-out duration-300"
//                     enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//                     enterTo="opacity-100 translate-y-0 sm:scale-100"
//                     leave="ease-in duration-200"
//                     leaveFrom="opacity-100 translate-y-0 sm:scale-100"
//                     leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//                   >
//                     <div className="relative inline-block align-bottom bg-white rounded-lg text-left w-[36rem] overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle">
//                       <div className="flex items-start justify-between p-5 border-b border-solid border-blueGray-200 rounded-t bg-surface">
//                         <div className="text-xl items-center ml-1 justify-center font-medium  leading-normal text-gray-800">
//                           Update Fulfillment Status
//                         </div>
//                         <button
//                           type="button"
//                           className="btn-close box-content mr-5 w-4 h-4 p-1 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
//                           onClick={() => {
//                             setOpen(false);
//                             setSelectedValue("");
//                             setSubStatus("");
//                           }}
//                         >
//                           <svg
//                             xmlns="http://www.w3.org/2000/svg"
//                             className="h-6 w-6"
//                             fill="none"
//                             viewBox="0 0 24 24"
//                             stroke="currentColor"
//                             strokeWidth="2"
//                           >
//                             <path
//                               strokeLinecap="round"
//                               strokeLinejoin="round"
//                               d="M6 18L18 6M6 6l12 12"
//                             />
//                           </svg>
//                         </button>
//                       </div>
//                       <div className="grid grid-cols-2 gap-3 p-6">
//                         <div className="font-normal text-gray-800 text-md tracking-wide capitalize">
//                           Fulfillment Status:
//                         </div>
//                         <div className="font-normal text-gray-600 -ml-20 capitalize text-md tracking-wide">
//                           {" " + fulfillment?.status}
//                         </div>
//                         {fulfillment?.statusLog?.length > 0 ? (
//                           <>
//                             <div className="font-normal text-gray-800 text-md tracking-wide capitalize">
//                               Sub Status:
//                             </div>
//                             <div className="font-normal flex flex-col text-gray-600 -ml-20 capitalize text-md tracking-wide">
//                               {fulfillment?.statusLog ? (
//                                 <>
//                                   <div>
//                                     {fulfillment?.statusLog?.length > 0 &&
//                                     fulfillment?.statusLog[
//                                       fulfillment?.statusLog?.length - 1
//                                     ].subStatus
//                                       ? `${
//                                           fulfillment?.statusLog[
//                                             fulfillment?.statusLog?.length - 1
//                                           ].subStatus
//                                         }`
//                                       : null}
//                                   </div>
//                                   <div>
//                                     {fulfillment?.statusLog?.length > 0 &&
//                                     fulfillment?.statusLog[
//                                       fulfillment?.statusLog?.length - 1
//                                     ].updatedAt
//                                       ? `${moment
//                                           .unix(
//                                             fulfillment?.statusLog[
//                                               fulfillment?.statusLog?.length - 1
//                                             ].updatedAt
//                                           )
//                                           .format("lll")}`
//                                       : ""}
//                                   </div>
//                                 </>
//                               ) : (
//                                 "-"
//                               )}
//                             </div>
//                           </>
//                         ) : null}
//                         <div className="space-y-3 font-sarif text-gray-800 font-normal font-lg mt-5 mb-1">
//                           Change Status:
//                         </div>
//                         <div>
//                           <select
//                             defaultValue={Status.DEFAULT}
//                             onChange={(e: any) => {
//                               setSelectedValue(e.target.value);
//                               setSubStatus("");
//                             }}
//                             className="form-select appearance-none block w-full px-3 py-1.5 -ml-20 text-base font-normal text-gray-600 bg-white bg-clip-padding bg-no-repeat border border-solid border-gray-300 rounded transition ease-in-out mt-3 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
//                             aria-label="Default select example"
//                           >
//                             <option value={Status.DEFAULT}>
//                               Choose Status
//                             </option>

//                             {fulfillment?.status == Status.IN_PROGRESS ||
//                             fulfillment?.status == Status.FULFILLED ||
//                             fulfillment?.status == Status.CANCELLED ? null : (
//                               <option value={Status.CREATED}>Created</option>
//                             )}

//                             {fulfillment?.status == Status.FULFILLED ||
//                             fulfillment?.status == Status.CANCELLED ? null : (
//                               <option value={Status.IN_PROGRESS}>
//                                 In Progress
//                               </option>
//                             )}

//                             {fulfillment?.status == Status.CANCELLED ? null : (
//                               <option value={Status.FULFILLED}>
//                                 Fulfilled
//                               </option>
//                             )}

//                             {fulfillment?.status == Status.FULFILLED ? null : (
//                               <>
//                                 <option value={Status.CANCELLED}>
//                                   Cancelled
//                                 </option>
//                               </>
//                             )}
//                           </select>
//                         </div>
//                         <div className="space-y-3 font-sarif text-gray-800 font-normal font-lg mt-5 mb-1">
//                           Enter Sub Status
//                           {fulfillment?.status == selectedValue ? (
//                             <span className="text-red-800 text-bold">*</span>
//                           ) : null}
//                         </div>

//                         <div className="text-lg">
//                           <input
//                             value={subStatus}
//                             onChange={(e: any) => {
//                               setSubStatus(e.target.value);
//                             }}
//                             className="appearance-none block w-full px-3 py-1.5 -ml-20 text-base font-normal text-gray-600 bg-white bg-clip-padding bg-no-repeat border border-solid border-gray-300 rounded transition ease-in-out mt-3 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
//                             type="text"
//                           />
//                         </div>
//                       </div>
//                       <div className="bg-gray-50 p-4  sm:px-6 sm:flex sm:flex-row-reverse">
//                         <button
//                           disabled={
//                             !selectedValue || selectedValue == Status.DEFAULT
//                               ? true
//                               : fulfillment?.status == selectedValue
//                               ? subStatus && subStatus?.length > 0
//                                 ? false
//                                 : true
//                               : false
//                           }
//                           type="submit"
//                           className="w-full disabled:opacity-50 inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
//                           onClick={UpdateOrder}
//                         >
//                           Update
//                         </button>

//                         <button
//                           type="button"
//                           className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
//                           onClick={() => {
//                             setOpen(false);
//                             setSelectedValue("");
//                             setSubStatus("");
//                           }}
//                         >
//                           Cancel
//                         </button>
//                       </div>
//                     </div>
//                   </Transition.Child>
//                 </div>
//               </Dialog>
//             </Transition.Root>
//           </div>
//           <div className="relative top-0 right-0">
//             <Transition.Root show={updateOpen} as={Fragment}>
//               <Dialog
//                 as="div"
//                 className="fixed z-30 inset-0 overflow-y-auto"
//                 onClose={() => {
//                   setUpdateOpen(false);
//                 }}
//               >
//                 <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
//                   <Transition.Child
//                     as={Fragment}
//                     enter="ease-out duration-300"
//                     enterFrom="opacity-0"
//                     enterTo="opacity-100"
//                     leave="ease-in duration-200"
//                     leaveFrom="opacity-100"
//                     leaveTo="opacity-0"
//                   >
//                     <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
//                   </Transition.Child>

//                   {/* This element is to trick the browser into centering the modal contents. */}
//                   <span
//                     className="hidden sm:inline-block sm:align-middle sm:h-screen"
//                     aria-hidden="true"
//                   >
//                     &#8203;
//                   </span>
//                   <Transition.Child
//                     as={Fragment}
//                     enter="ease-out duration-300"
//                     enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//                     enterTo="opacity-100 translate-y-0 sm:scale-100"
//                     leave="ease-in duration-200"
//                     leaveFrom="opacity-100 translate-y-0 sm:scale-100"
//                     leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//                   >
//                     <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
//                       <div className="flex items-start justify-between p-5 border-b border-solid border-blueGray-200 rounded-t">
//                         <div className="text-xl items-center ml-1 justify-center font-medium leading-normal text-gray-800">
//                           Update Item Status
//                         </div>
//                         <button
//                           type="button"
//                           className="btn-close box-content mr-5 w-4 h-4 p-1 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
//                           onClick={() => {
//                             setUpdateOpen(false);
//                           }}
//                         >
//                           <svg
//                             xmlns="http://www.w3.org/2000/svg"
//                             className="h-6 w-6"
//                             fill="none"
//                             viewBox="0 0 24 24"
//                             stroke="currentColor"
//                             strokeWidth="2"
//                           >
//                             <path
//                               strokeLinecap="round"
//                               strokeLinejoin="round"
//                               d="M6 18L18 6M6 6l12 12"
//                             />
//                           </svg>
//                         </button>
//                       </div>
//                       <div className="grid grid-cols-2 gap-3 p-6">
//                         <div className="font-normal text-gray-800 text-md tracking-wide capitalize">
//                           Item Status:
//                         </div>
//                         <div className="font-normal text-gray-600 -ml-20 capitalize text-md tracking-wide">
//                           {" " + selectedItem?.status}
//                         </div>
//                         {selectedItem?.statusLog?.length > 0 ? (
//                           <>
//                             <div className="font-normal text-gray-800 text-md tracking-wide capitalize">
//                               Sub Status:
//                             </div>
//                             <div className="font-normal flex flex-col text-gray-600 -ml-20 capitalize text-md tracking-wide">
//                               {selectedItem?.statusLog ? (
//                                 <>
//                                   <div>
//                                     {selectedItem?.statusLog?.length > 0 &&
//                                     selectedItem?.statusLog[
//                                       selectedItem?.statusLog?.length - 1
//                                     ].subStatus
//                                       ? `${
//                                           selectedItem?.statusLog[
//                                             selectedItem?.statusLog?.length - 1
//                                           ].subStatus
//                                         }`
//                                       : null}
//                                   </div>
//                                   <div>
//                                     {selectedItem?.statusLog?.length > 0 &&
//                                     selectedItem?.statusLog[
//                                       selectedItem?.statusLog?.length - 1
//                                     ].updatedAt
//                                       ? `${moment
//                                           .unix(
//                                             selectedItem?.statusLog[
//                                               selectedItem?.statusLog?.length -
//                                                 1
//                                             ].updatedAt
//                                           )
//                                           .format("lll")}`
//                                       : ""}
//                                   </div>
//                                 </>
//                               ) : (
//                                 "-"
//                               )}
//                             </div>
//                           </>
//                         ) : null}
//                         <div className="space-y-3 font-sarif text-gray-800 font-normal font-lg mt-5 mb-1">
//                           Change Status:
//                         </div>
//                         <div>
//                           <select
//                             defaultValue={Status.DEFAULT}
//                             onChange={(e: any) => {
//                               setSelectedValue(e.target.value);
//                               setSubStatus("");
//                             }}
//                             className="form-select appearance-none block w-full px-3 py-1.5 -ml-20 text-base font-normal text-gray-600 bg-white bg-clip-padding bg-no-repeat border border-solid border-gray-300 rounded transition ease-in-out mt-3 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
//                             aria-label="Default select example"
//                           >
//                             <option value={Status.DEFAULT}>
//                               Choose Status
//                             </option>

//                             {selectedItem?.status == Status.IN_PROGRESS ||
//                             selectedItem?.status == Status.FULFILLED ||
//                             selectedItem?.status == Status.CANCELLED ? null : (
//                               <option value={Status.CREATED}>Created</option>
//                             )}

//                             {selectedItem?.status == Status.FULFILLED ||
//                             selectedItem?.status == Status.CANCELLED ? null : (
//                               <option value={Status.IN_PROGRESS}>
//                                 In Progress
//                               </option>
//                             )}

//                             {selectedItem?.status == Status.CANCELLED ? null : (
//                               <option value={Status.FULFILLED}>
//                                 Fulfilled
//                               </option>
//                             )}

//                             {selectedItem?.status == Status.FULFILLED ? null : (
//                               <>
//                                 <option value={Status.CANCELLED}>
//                                   Cancelled
//                                 </option>
//                               </>
//                             )}
//                           </select>
//                         </div>
//                         <div className="space-y-3 font-sarif text-gray-800 font-normal font-lg mt-5 mb-1">
//                           Enter Sub Status
//                           {fulfillment?.status == selectedValue ? (
//                             <span className="text-red-800 text-bold">*</span>
//                           ) : null}
//                         </div>

//                         <div className="text-lg">
//                           <input
//                             value={subStatus}
//                             onChange={(e: any) => {
//                               setSubStatus(e.target.value);
//                             }}
//                             className=" appearance-none block w-full px-3 py-1.5 -ml-20 text-base font-normal text-gray-600 bg-white bg-clip-padding bg-no-repeat border border-solid border-gray-300 rounded transition ease-in-out mt-3 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
//                             type="text"
//                           />
//                         </div>
//                       </div>
//                       <div className="bg-gray-50 p-4  sm:px-6 sm:flex sm:flex-row-reverse">
//                         <button
//                           disabled={
//                             !selectedValue || selectedValue == Status.DEFAULT
//                               ? true
//                               : selectedItem?.status == selectedValue
//                               ? subStatus && subStatus?.length > 0
//                                 ? false
//                                 : true
//                               : false
//                           }
//                           type="submit"
//                           className="w-full disabled:opacity-50 inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
//                           onClick={UpdateItemOrder}
//                         >
//                           Update
//                         </button>

//                         <button
//                           type="button"
//                           className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
//                           onClick={() => {
//                             setOpen(false);
//                             setSelectedValue("");
//                             setSubStatus("");
//                           }}
//                         >
//                           Cancel
//                         </button>
//                       </div>
//                     </div>
//                   </Transition.Child>
//                 </div>
//               </Dialog>
//             </Transition.Root>
//             {showTrackingModal && (
//               <TrackingDialogModal
//                 statusesArray={statusesArray}
//                 setShowTrackingModal={setShowTrackingModal}
//                 showTrackingModal={showTrackingModal}
//                 selectedTrackingItem={selectedTrackingItem}
//               />
//             )}
//           </div>
//         </div>
//       ) : (
//         <NotAuthorized />
//       )}
//     </div>
//   );
// };

// export default FulfillmentDetails;

import { useEffect, useState } from "react";

import FulfillmentItem from "../../components/fullfillments/FulfillmentItem";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

const FulfillmentDetailsPage = () => {
  // state variables
  const scopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [prefInfo, setPrefInfo] = useState<any>(null);

  // side-effects
  useEffect(() => {
    if (scopes) {
      const prefList: any = scopes.find(
        (item: any) =>
          item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
      );
      setPrefInfo(prefList?.preferenceInfo?.fullfillment?.fulfillmentPage);
    }
  }, [scopes]);

  return (
    <>
      {prefInfo?.isFulfillmentPageEnable ? (
        <FulfillmentItem prefInfo={prefInfo} />
      ) : (
        <NotAuthorized />
      )}
    </>
  );
};

export default FulfillmentDetailsPage;
