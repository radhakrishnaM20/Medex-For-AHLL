// import router, { useRouter } from "next/router";
// import React, { useEffect, useState } from "react";
// import { useAppSelector } from "../../redux/hooks";
// import { saveAs } from "file-saver";
// import ordersService from "../../services/orders.service";
// import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
// import Loader from "../Billing/Loader";
// import iamService from "../../services/iam.service";
// import { PAYMENT_MODES, PREFERENCE_TYPES } from "../../constants";
// import Barcode from "react-barcode";
// import blobService from "../../services/blob.service";
// import {
//   MedexOrderType,
//   MedexOrderStatus,
//   LineItemStatus,
//   DiscountStatus,
// } from "../../models/MedexOrder";
// import moment from "moment";
// import creditNoteService from "../../services/creditNote.service";
// import jwtDecode from "jwt-decode";
// import { calculateAgeByDOB, calculateAgeByBillDate, formatUnixToDDMMYYYYWithTime } from "../../utilities/commons";
// // import jwtDecode from "jwt-decode";

// const Invoicepdf = ({ userSignature, objOrderData,
//   cancelledItemsFromOrders,
//   invoiceData,
//   consultation,
//   headerPref,
//   footerContentPref, creditNote,
//   creditNoteLineItemData,
//   totalCreditAmt, ApiData, printFormat }: any) => {
//   const [loading, setLoading] = useState(false);
//   const { orderId, paymentId, authToken, facilityId, invoiceDownload }: any =
//     useRouter().query;
//   const loggedInUser: any = useAppSelector(
//     (state: any) => state.loggedInUserInfo
//   );
//   console.log(printFormat);
//   // let objFacilityId: any = jwtDecode(authToken);
//   // console.log(useRouter().query, jwtDecode(authToken), objFacilityId?.facility?.facilityId, "useRouter().query");
//   // const exchangeToken = localStorage.getItem("exchangeToken");
//   // const [invoiceData, setInvoiceData] = useState<any>();
//   const [headingName, setHeadingName] = useState<any>();
//   const [payment, setPayment] = useState<any>();
//   // const [headerPref, setHeadePref] = useState<any>();
//   // const [footerContentPref, setFooterContentPref] = useState<any>();
//   // const [ordersData, setOrdersData] = useState<any>();
//   // const [totalCreditAmt, setTotalCreditAmt] = useState<any>();
//   // const [creditNote, setCreditNote] = useState<any>();
//   // const [consultation, setConsultation] = useState();
//   // const [creditNoteLineItemData, setCreditNoteLineItemData] = useState<any>();
//   // const [userSignature, setUserSignature] = useState<any>();
//   // const [cancelledItemsFromOrders, setCancelledItemsFromOrders] =
//   //   useState(false);

//   const preferencesList = useAppSelector((state: any) => state?.preferences);

//   let localTotalPaidAmount = 0;

//   // const InvoicePdfData = async () => {
//   //   const data = await ordersService
//   //     .getInvoiceByOrderIdwithToken(orderId, authToken)
//   //     .then((response: any) => {
//   //       setInvoiceData({ ...response?.data?.invoice });
//   //       let date = response?.data?.invoice?.createdAt;

//   //       var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
//   //       let unixdata = new Date(dateString).setMinutes(
//   //         new Date(dateString).getMinutes() + 330
//   //       );

//   //       setInvoiceData((invoiceData: any) => ({
//   //         ...invoiceData,
//   //         createdAt: new Date(dateString).setMinutes(
//   //           new Date(dateString).getMinutes() + 330
//   //         ),
//   //       }));
//   //       if (response && response.data && response.data.invoice) {
//   //         const { invoice } = response.data;

//   //         if (Array.isArray(invoice.lineItems) && invoice.lineItems.length > 0) {
//   //           const hasConsultation = invoice.lineItems.some((item: any) => item.itemType === "consultation" && item.careProviderInfo?.visitType === "main");

//   //           setConsultation(hasConsultation);
//   //         }
//   //       }
//   //     })
//   //     .catch((err) => {
//   //       console.log(err);
//   //     });
//   // };

//   // console.log(consultation, "consultation")

//   // const OrderDataFun = async () => {
//   //   await ordersService
//   //     .getOrderByOrderId(
//   //       orderId,
//   //       facilityId,
//   //       authToken
//   //     ).then(async (response) => {
//   //       let resourceId = response?.data?.order?.metaInfo?.updatedBy ? response?.data?.order?.metaInfo?.updatedBy : response?.data?.order?.metaInfo?.createdBy

//   //       await iamService.getSignature(resourceId, authToken).then((res) => {
//   //         setUserSignature({ ...res?.data?.resource })
//   //         setOrdersData(response?.data?.order);
//   //         if (response?.data?.order?.lineItems) {
//   //           const lineItems = response?.data?.order?.lineItems;

//   //           lineItems?.map((item: any) => {
//   //             if (item.status === LineItemStatus.CANCELLED) {
//   //               setCancelledItemsFromOrders(true);
//   //               return;
//   //             }
//   //           });
//   //         }
//   //       })
//   //         .catch((err) => {
//   //           console.log(err);
//   //         });
//   //     })
//   //   await HeaderFun(facilityId);
//   // }

//   // let sum = 0;
//   // const CreditNoteData = async () => {
//   //   const data = await creditNoteService
//   //     .creditnoteByOrderId(orderId, authToken)
//   //     .then((response) => {
//   //       setCreditNote(response?.data?.CreditNote);
//   //       setCreditNoteLineItemData(
//   //         response?.data?.CreditNote?.flatMap((item: any) => item.lineItems)
//   //       );
//   //       setTotalCreditAmt(
//   //         response?.data?.CreditNote?.map((Amount: any) =>
//   //           Number(Amount?.creditAmount)
//   //         ).reduce((sum: any, creditAmount: any) => sum + creditAmount)
//   //       );
//   //     })
//   //     .catch((err) => {
//   //       console.log(err);
//   //     });
//   // };

//   // const HeaderFun = async (facilityId: any) => {
//   //   const getScopes = await iamService.getPreferenceByPreferenceType(
//   //     PREFERENCE_TYPES.PRINT_LOGOS,
//   //     authToken, facilityId
//   //   );
//   //   console.log(getScopes, facilityId, "getScopes?.preferenceInfo?.headerLogo");
//   //   setHeadePref(getScopes?.preferenceInfo?.headerLogo);
//   //   setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
//   // };

//   // const FooterFun = async (facilityId: any) => {
//   //   const getScopes = await iamService.getPreferenceByPreferenceType(
//   //     PREFERENCE_TYPES.PRINT_LOGOS,
//   //     authToken, facilityId
//   //   );
//   //   setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
//   // };

//   const PrintFun = () => {
//     if (router?.query?.authToken) {
//       window.print();
//     }
//   };



//   useEffect(() => {
//     const fetchData = async () => {
//       await Promise.all([
//         // HeaderFun(),
//         // FooterFun(),
//         // OrderDataFun(),
//         // InvoicePdfData(),
//         // CreditNoteData(),
//       ]);
//       setTimeout(PrintFun, 2000);
//     };
//     if (orderId !== undefined && authToken !== undefined && facilityId !== undefined && typeof window !== "undefined") {
//       fetchData();
//     }
//   }, [orderId, authToken, facilityId]);

//   let date, month, year;

//   date = new Date().getDate();
//   month = new Date().getMonth() + 1;
//   year = new Date().getFullYear();

//   function number2text(value: any) {
//     var fraction = Math.round(frac(value) * 100);
//     var f_text = "";

//     if (fraction > 0) {
//       f_text = "And " + convert_number(fraction) + " Paise";
//     }

//     return convert_number(value) + " Rupee " + f_text + " Only";
//   }

//   function frac(f: any) {
//     return f % 1;
//   }

//   function convert_number(number: any) {
//     if (number < 0 || number > 999999999) {
//       return "NUMBER OUT OF RANGE!";
//     }
//     var Gn = Math.floor(number / 10000000); /* Crore */
//     number -= Gn * 10000000;
//     var kn = Math.floor(number / 100000); /* lakhs */
//     number -= kn * 100000;
//     var Hn = Math.floor(number / 1000); /* thousand */
//     number -= Hn * 1000;
//     var Dn = Math.floor(number / 100); /* Tens (deca) */
//     number = number % 100; /* Ones */
//     var tn = Math.floor(number / 10);
//     var one = Math.floor(number % 10);
//     var res = "";

//     if (Gn > 0) {
//       res += convert_number(Gn) + " Crore";
//     }
//     if (kn > 0) {
//       res += (res == "" ? "" : " ") + convert_number(kn) + " Lakh";
//     }
//     if (Hn > 0) {
//       res += (res == "" ? "" : " ") + convert_number(Hn) + " Thousand";
//     }

//     if (Dn) {
//       res += (res == "" ? "" : " ") + convert_number(Dn) + " Hundred";
//     }

//     var ones = Array(
//       "",
//       "One",
//       "Two",
//       "Three",
//       "Four",
//       "Five",
//       "Six",
//       "Seven",
//       "Eight",
//       "Nine",
//       "Ten",
//       "Eleven",
//       "Twelve",
//       "Thirteen",
//       "Fourteen",
//       "Fifteen",
//       "Sixteen",
//       "Seventeen",
//       "Eighteen",
//       "Nineteen"
//     );
//     var tens = Array(
//       "",
//       "",
//       "Twenty",
//       "Thirty",
//       "Fourty",
//       "Fifty",
//       "Sixty",
//       "Seventy",
//       "Eighty",
//       "Ninety"
//     );

//     if (tn > 0 || one > 0) {
//       if (!(res == "")) {
//         res += " And ";
//       }
//       if (tn < 2) {
//         res += ones[tn * 10 + one];
//       } else {
//         res += tens[tn];
//         if (one > 0) {
//           res += "-" + ones[one];
//         }
//       }
//     }

//     if (res == "") {
//       res = "zero";
//     }
//     return res;
//   }

//   if (invoiceData?.payments) {
//     localTotalPaidAmount = invoiceData?.payments?.reduce(
//       (accumulator: any, item: any) => {
//         return Number(accumulator) + Number(item?.paymentAmount / 100);
//       },
//       0
//     );
//   } else if (objOrderData?.payments) {
//     localTotalPaidAmount = objOrderData?.payments?.reduce(
//       (accumulator: any, item: any) => {
//         return Number(accumulator) + Number(item?.paymentAmount / 100);
//       },
//       0
//     );
//   }

//   useEffect(() => {
//     let hasTaxItemsCount = 0;
//     let isTaxFoundForAnyItem = false;
//     const invoiceItems = invoiceData?.lineItems || [];
//     for (const lineItem of invoiceItems) {
//       for (const tax of lineItem?.taxGroup?.taxes || []) {
//         if (tax?.taxPercentage > 0) {
//           isTaxFoundForAnyItem = true;
//           hasTaxItemsCount++;
//           break;
//         }
//       }
//     }
//     let invoiceTitle = "";
//     if (hasTaxItemsCount) {
//       invoiceTitle = "Tax Invoice";
//     } else if (!isTaxFoundForAnyItem) {
//       invoiceTitle = "Bill of Supply";
//     } else {
//       invoiceTitle = "Tax Invoice cum Bill of Supply";
//     }
//     setHeadingName(invoiceTitle);
//   }, [invoiceData]);

//   const getAgeFromEpoch = (dob: any, billDate: any) => {
//     let monthAge: any;

//     var currentDate = new Date(dob);
//     if (dob == null || dob == "") {
//       return false;
//     } else {
//       var diffYears = currentDate.getFullYear();
//       var diffMonths = currentDate.getMonth();
//       var diffDays = currentDate.getDate();

//       var now = new Date(billDate);
//       var currentYear = now.getFullYear();
//       var currentMonth = now.getMonth();
//       var currentDay = now.getDate();

//       let yearAge = currentYear - diffYears;

//       if (currentMonth >= diffMonths) monthAge = currentMonth - diffMonths;
//       else {
//         yearAge--;
//         monthAge = 12 + currentMonth - diffMonths;
//       }

//       if (currentDay >= diffDays) var dateAge = currentDay - diffDays;
//       else {
//         monthAge--;
//         var dateAge = 31 + currentDay - diffDays;

//         if (monthAge < 0) {
//           yearAge--;
//         }
//       }
//       let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${monthAge == -1 ? 11 : monthAge
//         }M  ${dateAge > 0 ? dateAge + "D" : ""} `;
//       return age;
//     }
//   };

//   function isFloat(n: any) {
//     return Number(n) === n && n % 1 !== 0;
//   }

//   const caclculateCGSTAmt = (item: any) => {
//     let taxValue =
//       (item?.taxGroup?.taxes[
//         item?.taxGroup?.taxes.length - item?.taxGroup?.taxes.length
//       ].taxPercentage /
//         100) *
//       (item?.unitPrice * item?.quantity -
//         (item?.price -
//           (item?.priceAfterDiscount ? item?.priceAfterDiscount : item?.price)));

//     if (isFloat(taxValue)) {
//       return Number(taxValue).toFixed(2);
//     } else {
//       return taxValue + ".00";
//     }
//   };

//   const calculateSGSTAmt = (item: any) => {
//     let taxValue =
//       (item?.taxGroup?.taxes[
//         item?.taxGroup?.taxes.length <= 2
//           ? item?.taxGroup?.taxes.length - 1
//           : item?.taxGroup?.taxes.length - 2
//       ].taxPercentage /
//         100) *
//       (item?.unitPrice * item?.quantity -
//         (item?.price -
//           (item?.priceAfterDiscount ? item?.priceAfterDiscount : item?.price)));
//     if (isFloat(taxValue)) {
//       return Number(taxValue).toFixed(2);
//     } else {
//       return taxValue + ".00";
//     }
//   };

//   const underscoreWordBreak = (e: any) => {
//     let item = e.replaceAll("_", " ");
//     return item;
//   };

//   const beforePrint = () => {
//     let printContents: any = document.getElementById("data")?.innerHTML;
//     let originalContent = document.body.innerHTML;
//     document.body.innerHTML = printContents;
//     window.onafterprint = () => {
//       document.body.innerHTML = originalContent;
//     };
//   };

//   window.onbeforeprint = beforePrint;

//   return (
//     <>
//       <style jsx>
//         {`@media print{
//     @page{ 
//         margin: 0;
//         size: ${printFormat};
//     }
//     .lg-text-xs {
//       font-size: 0.75rem;
//   }

//   .print-text-05rem {
//       font-size: 0.5rem;
//   }

//   .text-right {
//       text-align: right;
//   }

//   .font-Bahnschrift {
//       font-family: Bahnschrift;
//   }

//   .text-gray-600 {
//       color: #4a5568; /* Ensure this color is not too light for printing */
//   }

//   .ml-2 {
//       margin-left: 0.5rem;
//   }
//     `}
//       </style>
//       <div id="data">
//         <div className="pr-4 pl-4 bg-white">
//           <div className="header1">
//             <div className="flex print:h-[6rem] pt-[8px]">
//               <img className="print:w-[49rem]" src={headerPref} />
//             </div>
//             <div className="border border-gray-900"></div>
//           </div>
//           <table className="w-full">
//             <thead>
//               <tr>
//                 <td>
//                   <div className="empty-header">&nbsp;</div>
//                 </td>
//               </tr>
//             </thead>
//             <tbody>
//               <tr>
//                 <td>
//                   <div className="">
//                     <div className="flex flex-col">
//                       <div className="flex-col">
//                         <div className=" print:flex	print:-mt-[5rem] print:-mb-[16rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
//                           <Barcode
//                             //value="654321"
//                             format="CODE128"
//                             value={objOrderData?.customerInfo?.appUserDisplayId}
//                             height={80}
//                           />
//                         </div>
//                       </div>
//                       <div className="flex-col text-center ml-8">
//                         <div className="font-black lg:text-xl  print:text-[0.975rem] lg:pt-6 print:pt-6 font-Bahnschrift">
//                           {headingName}
//                         </div>
//                       </div>
//                     </div>
//                     <div className="lg:mt-4 print:pt-2">
//                       <div className="flex gap-2 justify-between">
//                         <div className="flex gap-2">
//                           <div className="">
//                             <div className="font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                               Name
//                             </div>
//                             <div className="font-Bahnschrift break-after-column font-semibold lg:text-xs print:text-[.8rem]">
//                               Age/Gender
//                             </div>
//                             <div className="font-Bahnschrift font-semibold lg:text-xs print:text-[.8rem]">
//                               Contact No.
//                             </div>
//                             <div className="font-Bahnschrift break-all font-semibold lg:text-xs print:text-[.8rem]">
//                               UHID
//                             </div>
//                             {objOrderData?.orderType ===
//                               MedexOrderType.CORPORATE_AGREEMENT ? (
//                               <div className="font-Bahnschrift break-words font-semibold lg:text-xs print:text-[.8rem]">
//                                 Corporate
//                               </div>
//                             ) : null}
//                             {objOrderData?.orderType ===
//                               MedexOrderType.CORPORATE_AGREEMENT ? (
//                               <div className="font-Bahnschrift break-words font-semibold lg:text-xs print:text-[.8rem]">
//                                 Plan
//                               </div>
//                             ) : null}
//                             <div className="font-Bahnschrift break-after-column font-semibold lg:text-xs print:text-[.8rem]">
//                               Address
//                             </div>
//                           </div>
//                           <div>
//                             <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
//                               :
//                             </div>
//                             <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
//                               :
//                             </div>
//                             <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
//                               :
//                             </div>
//                             <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
//                               :
//                             </div>

//                             {objOrderData?.orderType ===
//                               MedexOrderType.CORPORATE_AGREEMENT ? (
//                               <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
//                                 :
//                               </div>
//                             ) : null}
//                             {objOrderData?.orderType ===
//                               MedexOrderType.CORPORATE_AGREEMENT ? (
//                               <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
//                                 :
//                               </div>
//                             ) : null}
//                             <div className="font-Bahnschrift  lg:text-xs print:text-[.8rem]">
//                               :
//                             </div>
//                           </div>
//                           <div>
//                             <div className="lg:text-xs print:text-[.8rem] break-words capitalize font-Bahnschrift">
//                               {objOrderData?.customerInfo?.fullName
//                                 ? objOrderData?.customerInfo?.fullName
//                                 : "--"}
//                             </div>
//                             <div className="lg:text-xs print:text-[.8rem]  font-Bahnschrift">
//                               {objOrderData?.customerInfo?.appUserInfo?.dob ? calculateAgeByBillDate(objOrderData?.customerInfo?.appUserInfo?.dobInEpoch, objOrderData?.billDateInfo?.billCreatedAt ? objOrderData?.billDateInfo?.billCreatedAt : objOrderData?.closedInfo?.closedAt) :
//                                 objOrderData?.customerInfo?.dobInEpoch ? getAgeFromEpoch(
//                                   dateNew(objOrderData?.customerInfo?.dobInEpoch), objOrderData?.billDateInfo?.billCreatedAt ? objOrderData?.billDateInfo?.billCreatedAt : objOrderData?.closedInfo?.closedAt
//                                 )
//                                   : "0"}{" "}
//                               /{" "}
//                               {objOrderData?.customerInfo?.gender
//                                 ? objOrderData?.customerInfo?.gender
//                                 : "--"}{" "}
//                             </div>
//                             <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                               {objOrderData?.customerInfo?.phone
//                                 ? objOrderData?.customerInfo?.phone
//                                 : "--"}
//                             </div>

//                             <div className="lg:text-xs print:text-[.8rem]  font-Bahnschrift">
//                               {objOrderData?.customerInfo?.appUserDisplayId
//                                 ? objOrderData?.customerInfo?.appUserDisplayId
//                                 : "--"}
//                             </div>
//                             {objOrderData?.orderType ===
//                               MedexOrderType.CORPORATE_AGREEMENT ? (
//                               <div className="lg:text-xs print:text-[.8rem] line-clamp-1 w-80 break-words uppercase font-Bahnschrift">
//                                 {objOrderData?.employerInfo?.employerName
//                                   ? objOrderData?.employerInfo?.employerName
//                                   : "--"}
//                               </div>
//                             ) : null}
//                             {objOrderData?.orderType ===
//                               MedexOrderType.CORPORATE_AGREEMENT ? (
//                               <div className="lg:text-xs print:text-[.8rem] uppercase break-words w-96 font-Bahnschrift">
//                                 {objOrderData?.agreementInfo?.aggrementName
//                                   ? objOrderData?.agreementInfo?.aggrementName
//                                   : objOrderData?.agreementInfo?.agreementName ? objOrderData?.agreementInfo?.agreementName : "--"}
//                               </div>
//                             ) : null}

//                             <div className="lg:text-xs print:text-[.8rem] capitalize font-Bahnschrift">
//                               {" "}
//                               {(objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.location && objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.location?.trim() !== "") ?
//                                 objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.location + "," + objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.area + "," + objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.city + "," + objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.state :
//                                 objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.area + "," + objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.city + "," + objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.state
//                               }
//                             </div>
//                           </div>
//                         </div>
//                         <div className="pr-6 flex gap-2">
//                           <div className="w-max">
//                             <div className="font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                               Bill No.
//                             </div>
//                             <div className="font-semibold break-after-column lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                               Bill/Reg Date
//                             </div>
//                             <div className="font-semibold break-after-avoid lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                               Referred by
//                             </div>
//                             {objOrderData?.orderType ===
//                               MedexOrderType.CORPORATE_AGREEMENT ? null : (
//                               <div className="font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 Prescribed Doctor
//                               </div>
//                             )}
//                             <div className="font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                               Emp No/Auth Code
//                             </div>
//                             <div className="font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                               Center
//                             </div>
//                           </div>
//                           <div>
//                             <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
//                               :
//                             </div>
//                             <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
//                               :
//                             </div>
//                             <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
//                               :
//                             </div>
//                             {objOrderData?.orderType ===
//                               MedexOrderType.CORPORATE_AGREEMENT ? null : (
//                               <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
//                                 :
//                               </div>
//                             )}
//                             <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
//                               :
//                             </div>
//                             <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
//                               :
//                             </div>
//                           </div>
//                           <div>
//                             <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                               {objOrderData?.orderBillId
//                                 ? objOrderData?.orderBillId
//                                 : "--"}
//                             </div>

//                             <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                               {formatUnixToDDMMYYYYWithTime(
//                                 objOrderData?.metaInfo?.createdAt || invoiceData?.createdAt
//                               )}
//                             </div>
//                             <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                               {" "}
//                               {objOrderData?.referralInfo?.referralName
//                                 ? objOrderData?.referralInfo?.referralName
//                                 : "--"}
//                             </div>
//                             {objOrderData?.orderType ===
//                               MedexOrderType.CORPORATE_AGREEMENT ? null : (
//                               <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 {objOrderData?.prescribedInfo?.doctorName
//                                   ? objOrderData?.prescribedInfo?.doctorName
//                                   : "--"}
//                               </div>
//                             )}
//                             <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                               {objOrderData?.employerInfo?.employeeId
//                                 ? objOrderData?.employerInfo?.employeeId
//                                 : "--"}
//                             </div>


//                             <div className="lg:text-xs print:text-[.8rem] w-40 font-Bahnschrift">
//                               {objOrderData?.facilityInfo?.facilityName
//                                 ? objOrderData?.facilityInfo?.facilityName
//                                 : "--"}
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                       <div>
//                         <table className="w-full ">
//                           <thead className=" border-t-2 border-b-2 border-gray-800">
//                             <tr>
//                               <th className="font-Bahnschrift font-semibold lg:text-xs print:text-[.8rem] pt-1 pb-1 lg:text-xs print:text-[.8rem]">
//                                 #
//                               </th>
//                               <th className=" font-semibold pl-1  break-words text-left lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 Department
//                               </th>
//                               <th className=" break-words pl-1 text-left font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 Description of Service
//                               </th>
//                               <th className=" font-semibold pl-1  lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 SAC Code
//                               </th>
//                               <th className=" font-semibold pl-1  lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 Qty
//                               </th>
//                               <th className=" text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 Rate
//                               </th>
//                               <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 Gross Value
//                               </th>

//                               <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 Discount
//                               </th>

//                               {objOrderData?.orderType ===
//                                 MedexOrderType.CORPORATE_AGREEMENT ? (
//                                 <th
//                                   scope="col"
//                                   className="  text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift"
//                                 >
//                                   Sponsored Amt(%)
//                                 </th>
//                               ) : null}
//                               <th className=" text-right pl-3 font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 Tax
//                               </th>
//                               {/* {invoiceData?.lineItems?.taxGroup?.taxes?.map((taxItem: any, index: number) => (
//                       <th className="pl-3 font-semibold text-s font-Bahnschrift">
//                       {taxItem.taxType}
//                     </th>
//                     ))} */}
//                               {/* <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 CGST Rate
//                               </th>
//                               <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 CGST Amt
//                               </th>
//                               <th className="pl-1 break-words font-semibold  text-right  lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 SGST/UTGST Rate
//                               </th>
//                               <th className="pl-1 break-words font-semibold text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 SGST/UTGST Amt
//                               </th> */}
//                               <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                 Net Value
//                               </th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             {objOrderData?.lineItems?.map(
//                               (item: any, index: number) => (
//                                 <tr key={index}>
//                                   <td className=" lg:text-xs print:text-[.8rem] font-Bahnschrift text-center">
//                                     {index + 1}
//                                   </td>
//                                   <td className="pl-1  lg:text-xs print:text-[.8rem] break-words text-left font-Bahnschrift">
//                                     {item?.chargeHeadInfo?.chargeHeadName
//                                       ? item?.chargeHeadInfo?.chargeHeadName
//                                       : "--"}
//                                   </td>
//                                   <td className="pl-1 lg:text-xs print:text-[.8rem] break-words  text-left font-Bahnschrift">
//                                     {item?.itemName
//                                       ? underscoreWordBreak(item?.itemName)
//                                       : "--"}
//                                   </td>
//                                   <td className="pl-1 lg:text-xs print:text-[.8rem] break-words text-center font-Bahnschrift">
//                                     {item?.group?.sacNumber
//                                       ? item?.group?.sacNumber
//                                       : "--"}
//                                   </td>
//                                   <td className="pl-1 text-center lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                     {item?.quantity ? item?.quantity : "--"}
//                                   </td>

//                                   <td className="pl-1 text-right  lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                     {" "}
//                                     {isFloat(item?.unitPrice)
//                                       ? Number(item?.unitPrice).toFixed(2)
//                                       : Number(item?.unitPrice) + ".00" ||
//                                       "0.00"}
//                                   </td>
//                                   {
//                                     <td className="pl-1  text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                       {isFloat(
//                                         item?.unitPrice * item?.quantity -
//                                         (item?.priceAfterDiscount
//                                           ? item?.price -
//                                           item?.priceAfterDiscount
//                                           : item?.price - item?.price)
//                                       )
//                                         ? Number(
//                                           item?.unitPrice * item?.quantity -
//                                           (item?.priceAfterDiscount
//                                             ? item?.price -
//                                             item?.priceAfterDiscount
//                                             : item?.price - item?.price)
//                                         ).toFixed(2)
//                                         : item?.unitPrice * item?.quantity -
//                                         (item?.priceAfterDiscount
//                                           ? item?.price -
//                                           item?.priceAfterDiscount
//                                           : item?.price - item?.price) +
//                                         ".00" || "0.00"}
//                                     </td>
//                                   }

//                                   <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                     {isFloat(
//                                       item?.discountAmount
//                                     )
//                                       ? Number(
//                                         item?.discountAmount
//                                       ).toFixed(2)
//                                       : item?.discountAmount >
//                                         0
//                                         ? item?.discountAmount +
//                                         ".00"
//                                         : "0.00"}
//                                   </td>

//                                   {objOrderData?.orderType ===
//                                     MedexOrderType.CORPORATE_AGREEMENT ? (
//                                     <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                       {isFloat(item?.sponsorshipAmount)
//                                         ? Number(
//                                           item?.sponsorshipAmount
//                                         ).toFixed(2)
//                                         : item?.sponsorshipAmount > 0
//                                           ? item?.sponsorshipAmount + ".00"
//                                           : "0.00"}
//                                       <span>
//                                         ({item?.sponsorshipInfo?.sponsorship}%)
//                                       </span>
//                                     </td>
//                                   ) : null}
//                                   <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                     {isFloat(
//                                       item?.taxAfterDiscount
//                                         ? item?.taxAfterDiscount
//                                         : item?.taxAmount
//                                     )
//                                       ? Number(
//                                         item?.taxAfterDiscount
//                                           ? item?.taxAfterDiscount
//                                           : item?.taxAmount
//                                       ).toFixed(2)
//                                       : Number(
//                                         item?.taxAfterDiscount
//                                           ? item?.taxAfterDiscount
//                                           : item?.taxAmount
//                                       ) + ".00" || "0.00"}
//                                   </td>
//                                   {/* {item?.taxGroup?.taxes?.[
//                                     item?.taxGroup?.taxes.length -
//                                     item?.taxGroup?.taxes.length
//                                   ]?.taxPercentage ? (
//                                     item?.taxGroup?.taxes[
//                                       item?.taxGroup?.taxes.length -
//                                       item?.taxGroup?.taxes.length
//                                     ].taxPercentage ? (
//                                       <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                         {
//                                           item?.taxGroup?.taxes[
//                                             item?.taxGroup?.taxes.length -
//                                             item?.taxGroup?.taxes.length
//                                           ].taxPercentage
//                                         }
//                                         %
//                                       </td>
//                                     ) : (
//                                       <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                         {"0.00"}
//                                       </td>
//                                     )
//                                   ) : (
//                                     <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                       {"0.00"}
//                                     </td>
//                                   )} */}
//                                   {/* {item?.taxGroup?.taxes?.[
//                                     item?.taxGroup?.taxes.length -
//                                     item?.taxGroup?.taxes.length
//                                   ]?.taxPercentage ? (
//                                     item?.taxGroup?.taxes[
//                                       item?.taxGroup?.taxes.length -
//                                       item?.taxGroup?.taxes.length
//                                     ].taxPercentage ? (
//                                       <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                         {caclculateCGSTAmt(item)}
//                                       </td>
//                                     ) : (
//                                       <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                         {"0.00"}
//                                       </td>
//                                     )
//                                   ) : (
//                                     <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                       {"0.00"}
//                                     </td>
//                                   )}
//                                   {item?.taxGroup?.taxes?.[
//                                     item?.taxGroup?.taxes.length <= 2
//                                       ? item?.taxGroup?.taxes.length - 1
//                                       : item?.taxGroup?.taxes.length - 2
//                                   ]?.taxPercentage ? (
//                                     item?.taxGroup?.taxes[
//                                       item?.taxGroup?.taxes.length <= 2
//                                         ? item?.taxGroup?.taxes.length - 1
//                                         : item?.taxGroup?.taxes.length - 2
//                                     ].taxPercentage ? (
//                                       <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                         {" "}
//                                         {
//                                           item?.taxGroup?.taxes[
//                                             item?.taxGroup?.taxes.length <= 2
//                                               ? item?.taxGroup?.taxes.length - 1
//                                               : item?.taxGroup?.taxes.length - 2
//                                           ].taxPercentage
//                                         }
//                                         %
//                                       </td>
//                                     ) : (
//                                       <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                         {" "}
//                                         {"0.00"}
//                                       </td>
//                                     )
//                                   ) : (
//                                     <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                       {"0.00"}
//                                     </td>
//                                   )}
//                                   {item?.taxGroup?.taxes?.[
//                                     item?.taxGroup?.taxes.length <= 2
//                                       ? item?.taxGroup?.taxes.length - 1
//                                       : item?.taxGroup?.taxes.length - 2
//                                   ]?.taxPercentage ? (
//                                     item?.taxGroup?.taxes[
//                                       item?.taxGroup?.taxes.length <= 2
//                                         ? item?.taxGroup?.taxes.length - 1
//                                         : item?.taxGroup?.taxes.length - 2
//                                     ].taxPercentage ? (
//                                       <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                         {" "}
//                                         {calculateSGSTAmt(item)}
//                                       </td>
//                                     ) : (
//                                       <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                         {" "}
//                                         {"0.00"}
//                                       </td>
//                                     )
//                                   ) : (
//                                     <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                       {"0.00"}
//                                     </td>
//                                   )} */}
//                                   <td className="pl-1  lg:text-xs print:text-[.8rem] font-Bahnschrift text-right">
//                                     {isFloat(
//                                       Number(
//                                         item?.totalAfterDiscount
//                                       )
//                                     )
//                                       ? Number(
//                                         item?.totalAfterDiscount
//                                       ).toFixed(2)
//                                       : Number(
//                                         item?.totalAfterDiscount
//                                       ) + ".00" || "0.00"}
//                                     {/* {isFloat(
//                                       Number(
//                                         item?.totalAfterDiscount > 0
//                                           ? item?.totalAfterDiscount
//                                           : item?.netValue
//                                       )
//                                     )
//                                       ? Number(
//                                         item?.totalAfterDiscount > 0
//                                           ? item?.totalAfterDiscount
//                                           : item?.netValue
//                                       ).toFixed(2)
//                                       : Number(
//                                         item?.totalAfterDiscount > 0
//                                           ? item?.totalAfterDiscount
//                                           : item?.netValue
//                                       ) + ".00" || "0.00"} */}
//                                   </td>
//                                 </tr>
//                               )
//                             )}
//                           </tbody>
//                         </table>
//                       </div>
//                       {cancelledItemsFromOrders ? (
//                         // &&
//                         // !ordersData?.isComingFromValueTransfer
//                         <div className="pt-3">
//                           {/* <div className="font-semibold pl-1 lg:text-s print:text-xs font-Bahnschrift">
//                             Cancelled Items
//                           </div> */}
//                           <table className="w-full">
//                             <thead className=" border-t-2 border-b-2 border-gray-800">
//                               <tr>
//                                 <th className="font-Bahnschrift font-semibold lg:text-xs print:text-[.8rem] pb-1 lg:text-xs print:text-[.8rem]">
//                                   #
//                                 </th>
//                                 <th className=" font-semibold pl-1  break-words text-center lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                   Department
//                                 </th>
//                                 <th className=" break-words pl-1 text-center font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                   Cancelled Items
//                                 </th>
//                                 <th className=" font-semibold pl-1  lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                   SAC Code
//                                 </th>
//                                 <th className=" font-semibold pl-1  lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                   Qty
//                                 </th>
//                                 <th className=" text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                   Rate
//                                 </th>
//                                 <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                   Gross Value
//                                 </th>
//                                 {objOrderData?.orderType ===
//                                   MedexOrderType.CORPORATE_AGREEMENT ? null : (
//                                   <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                     Discount
//                                   </th>
//                                 )}
//                                 {objOrderData?.orderType ===
//                                   MedexOrderType.CORPORATE_AGREEMENT ? (
//                                   <th
//                                     scope="col"
//                                     className="  text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift"
//                                   >
//                                     Sponsored Amt(%)
//                                   </th>
//                                 ) : null}
//                                 <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                   Tax
//                                 </th>
//                                 {/* <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                   CGST Rate
//                                 </th>
//                                 <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                   CGST Amt
//                                 </th>
//                                 <th className="pl-1 break-words font-semibold  text-right  lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                   SGST/UTGST Rate
//                                 </th>
//                                 <th className="pl-1 break-words font-semibold text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                   SGST/UTGST Amt
//                                 </th> */}
//                                 <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                   Net Value
//                                 </th>
//                               </tr>
//                             </thead>
//                             <tbody>
//                               {objOrderData?.lineItems?.map(
//                                 (item: any, index: number) => (
//                                   <>
//                                     {item?.status === "cancelled" ? (
//                                       <tr key={index}>
//                                         <td className=" lg:text-xs print:text-[.8rem] font-Bahnschrift text-center">
//                                           {index + 1}
//                                         </td>
//                                         <td className="pl-1  lg:text-xs print:text-[.8rem] break-words text-center font-Bahnschrift">
//                                           {/* {item?.itemDescription ===
//                                           "Registration"
//                                             ? "Registration" || item?.itemDescription
//                                             : item?.departmentInfo
//                                                 ?.departmentName ||
//                                               item?.careProviderInfo
//                                                 ?.specialityInfo
//                                                 ?.specialityName ||
//                                               item?.inclusions?.[0]
//                                                 ?.departmentInfo
//                                                 ?.departmentName ||
//                                                  item?.itemDescription ||
//                                               "--"} */}
//                                           {item?.chargeHeadInfo?.chargeHeadName
//                                             ? item?.chargeHeadInfo
//                                               ?.chargeHeadName
//                                             : "--"}
//                                         </td>
//                                         <td className="pl-1 lg:text-xs print:text-[.8rem] break-words  text-center font-Bahnschrift">
//                                           {/* {item?.itemName ? (item?.itemName): "--"} */}
//                                           {item?.itemName
//                                             ? underscoreWordBreak(
//                                               item?.itemName
//                                             )
//                                             : "--"}
//                                         </td>
//                                         <td className="pl-1 lg:text-xs print:text-[.8rem] break-words text-center font-Bahnschrift">
//                                           {item?.group?.sacNumber
//                                             ? item?.group?.sacNumber
//                                             : "--"}
//                                         </td>
//                                         <td className="pl-1 text-center lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                           {item?.quantity
//                                             ? item?.quantity
//                                             : "--"}
//                                         </td>

//                                         <td className="pl-1 text-right  lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                           {" "}
//                                           {isFloat(item?.unitPrice)
//                                             ? Number(item?.unitPrice).toFixed(2)
//                                             : Number(item?.unitPrice) + ".00" ||
//                                             "0.00"}
//                                         </td>
//                                         {
//                                           <td className="pl-1  text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                             {isFloat(
//                                               item?.unitPrice * item?.quantity -
//                                               (item?.priceAfterDiscount
//                                                 ? item?.price -
//                                                 item?.priceAfterDiscount
//                                                 : item?.price - item?.price)
//                                             )
//                                               ? Number(
//                                                 item?.unitPrice *
//                                                 item?.quantity -
//                                                 (item?.priceAfterDiscount
//                                                   ? item?.price -
//                                                   item?.priceAfterDiscount
//                                                   : item?.price -
//                                                   item?.price)
//                                               ).toFixed(2)
//                                               : item?.unitPrice *
//                                               item?.quantity -
//                                               (item?.priceAfterDiscount
//                                                 ? item?.price -
//                                                 item?.priceAfterDiscount
//                                                 : item?.price -
//                                                 item?.price) +
//                                               ".00" || "0.00"}
//                                           </td>
//                                         }
//                                         {objOrderData?.orderType ===
//                                           MedexOrderType.CORPORATE_AGREEMENT ? null : (
//                                           <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                             {isFloat(
//                                               item?.price -
//                                               item?.priceAfterDiscount
//                                             )
//                                               ? Number(
//                                                 item?.price -
//                                                 item?.priceAfterDiscount
//                                               ).toFixed(2)
//                                               : item?.price -
//                                                 item?.priceAfterDiscount >
//                                                 0
//                                                 ? item?.price -
//                                                 item?.priceAfterDiscount +
//                                                 ".00"
//                                                 : "0.00"}
//                                           </td>
//                                         )}
//                                         {objOrderData?.orderType ===
//                                           MedexOrderType.CORPORATE_AGREEMENT ? (
//                                           <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                             {isFloat(item?.sponsorshipAmount)
//                                               ? Number(
//                                                 item?.sponsorshipAmount
//                                               ).toFixed(2)
//                                               : item?.sponsorshipAmount > 0
//                                                 ? item?.sponsorshipAmount + ".00"
//                                                 : "0.00"}
//                                             <span>
//                                               (
//                                               {
//                                                 item?.sponsorshipInfo
//                                                   ?.sponsorship
//                                               }
//                                               %)
//                                             </span>
//                                           </td>
//                                         ) : null}
//                                         <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                           {isFloat(
//                                             item?.taxAfterDiscount
//                                               ? item?.taxAfterDiscount
//                                               : item?.taxAmount
//                                           )
//                                             ? Number(
//                                               item?.taxAfterDiscount
//                                                 ? item?.taxAfterDiscount
//                                                 : item?.taxAmount
//                                             ).toFixed(2)
//                                             : Number(
//                                               item?.taxAfterDiscount
//                                                 ? item?.taxAfterDiscount
//                                                 : item?.taxAmount
//                                             ) + ".00" || "0.00"}
//                                         </td>
//                                         {/* {item?.taxGroup?.taxes?.[
//                                           item?.taxGroup?.taxes.length -
//                                           item?.taxGroup?.taxes.length
//                                         ]?.taxPercentage ? (
//                                           item?.taxGroup?.taxes[
//                                             item?.taxGroup?.taxes.length -
//                                             item?.taxGroup?.taxes.length
//                                           ].taxPercentage ? (
//                                             <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                               {
//                                                 item?.taxGroup?.taxes[
//                                                   item?.taxGroup?.taxes.length -
//                                                   item?.taxGroup?.taxes.length
//                                                 ].taxPercentage
//                                               }
//                                               %
//                                             </td>
//                                           ) : (
//                                             <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                               {"0.00"}
//                                             </td>
//                                           )
//                                         ) : (
//                                           <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                             {"0.00"}
//                                           </td>
//                                         )}
//                                         {item?.taxGroup?.taxes?.[
//                                           item?.taxGroup?.taxes.length -
//                                           item?.taxGroup?.taxes.length
//                                         ]?.taxPercentage ? (
//                                           item?.taxGroup?.taxes[
//                                             item?.taxGroup?.taxes.length -
//                                             item?.taxGroup?.taxes.length
//                                           ].taxPercentage ? (
//                                             <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                               {caclculateCGSTAmt(item)}
//                                             </td>
//                                           ) : (
//                                             <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                               {"0.00"}
//                                             </td>
//                                           )
//                                         ) : (
//                                           <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                             {"0.00"}
//                                           </td>
//                                         )}
//                                         {item?.taxGroup?.taxes?.[
//                                           item?.taxGroup?.taxes.length <= 2
//                                             ? item?.taxGroup?.taxes.length - 1
//                                             : item?.taxGroup?.taxes.length - 2
//                                         ]?.taxPercentage ? (
//                                           item?.taxGroup?.taxes[
//                                             item?.taxGroup?.taxes.length <= 2
//                                               ? item?.taxGroup?.taxes.length - 1
//                                               : item?.taxGroup?.taxes.length - 2
//                                           ].taxPercentage ? (
//                                             <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                               {" "}
//                                               {
//                                                 item?.taxGroup?.taxes[
//                                                   item?.taxGroup?.taxes
//                                                     .length <= 2
//                                                     ? item?.taxGroup?.taxes
//                                                       .length - 1
//                                                     : item?.taxGroup?.taxes
//                                                       .length - 2
//                                                 ].taxPercentage
//                                               }
//                                               %
//                                             </td>
//                                           ) : (
//                                             <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                               {" "}
//                                               {"0.00"}
//                                             </td>
//                                           )
//                                         ) : (
//                                           <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                             {"0.00"}
//                                           </td>
//                                         )}
//                                         {item?.taxGroup?.taxes?.[
//                                           item?.taxGroup?.taxes.length <= 2
//                                             ? item?.taxGroup?.taxes.length - 1
//                                             : item?.taxGroup?.taxes.length - 2
//                                         ]?.taxPercentage ? (
//                                           item?.taxGroup?.taxes[
//                                             item?.taxGroup?.taxes.length <= 2
//                                               ? item?.taxGroup?.taxes.length - 1
//                                               : item?.taxGroup?.taxes.length - 2
//                                           ].taxPercentage ? (
//                                             <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                               {" "}
//                                               {calculateSGSTAmt(item)}
//                                             </td>
//                                           ) : (
//                                             <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                               {" "}
//                                               {"0.00"}
//                                             </td>
//                                           )
//                                         ) : (
//                                           <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                                             {"0.00"}
//                                           </td>
//                                         )} */}
//                                         <td className="pl-1  lg:text-xs print:text-[.8rem] font-Bahnschrift text-right">
//                                           {isFloat(
//                                             Number(
//                                               item?.totalAfterDiscount > 0
//                                                 ? item?.totalAfterDiscount
//                                                 : item?.netValue
//                                             )
//                                           )
//                                             ? Number(
//                                               item?.totalAfterDiscount > 0
//                                                 ? item?.totalAfterDiscount
//                                                 : item?.netValue
//                                             ).toFixed(2)
//                                             : Number(
//                                               item?.totalAfterDiscount > 0
//                                                 ? item?.totalAfterDiscount
//                                                 : item?.netValue
//                                             ) + ".00" || "0.00"}
//                                         </td>
//                                       </tr>
//                                     ) : null}
//                                   </>
//                                 )
//                               )}
//                             </tbody>
//                           </table>
//                         </div>
//                       ) : null}
//                       <div className="flex justify-between lg:pt-4 break-inside-avoid pt-2 ">
//                         <div className="w-1/2">
//                           <div className="flex w-50">
//                             {invoiceData?.payments?.length ? (
//                               <div className="flex w-full gap-2">
//                                 <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] pr-2 basis-[20%]">
//                                   Payments
//                                 </div>
//                                 <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] px-2 basis-[40%]">
//                                   Receipt No
//                                 </div>
//                                 <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] px-2 basis-[20%]">
//                                   Mode
//                                 </div>
//                                 <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] px-2 basis-[20%]">
//                                   Ref.No
//                                 </div>
//                                 <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] px-2 basis-[20%]">
//                                   Amount
//                                 </div>
//                               </div>
//                             ) : (objOrderData?.payments.length ? <div className="flex w-full gap-2">
//                               <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] pr-2 basis-[20%]">
//                                 Payments
//                               </div>
//                               <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] px-2 basis-[40%]">
//                                 Receipt No
//                               </div>
//                               <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] px-2 basis-[20%]">
//                                 Mode
//                               </div>
//                               <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] px-2 basis-[20%]">
//                                 Ref.No
//                               </div>
//                               <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] px-2 basis-[20%]">
//                                 Amount
//                               </div>
//                             </div> : null)}
//                           </div>
//                           {invoiceData?.payments?.length ? (
//                             <>
//                               <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift font-semibold text-left">
//                                 Settlement
//                               </div>
//                               {invoiceData?.payments?.map((data: any, idx: any) => (
//                                 <div key={idx} className="flex mt-2 w-full">
//                                   <div className="basis-[20%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-left pr-2">
//                                     {dateNew(data?.paymentDate) ? dateNew(data?.paymentDate) : "-"}
//                                   </div>
//                                   <div className="basis-[40%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-left px-2">
//                                     {data?.paymentDisplayId ? data?.paymentDisplayId : "--"}
//                                   </div>
//                                   <div className="basis-[20%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-left px-2 break-words">
//                                     {data?.paymentMethod === "medex_patientDeposit"
//                                       ? "Deposit"
//                                       : data?.paymentMethod || "--"}
//                                   </div>
//                                   <div className="basis-[20%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-left px-2 break-words">
//                                     {data?.paymentMethod === PAYMENT_MODES?.CASH ? "--" : data?.gatewayReferenceNo
//                                       ? data?.gatewayReferenceNo
//                                       : "--"}
//                                   </div>
//                                   <div className="basis-[20%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-right pl-2">
//                                     {isFloat(Number(data?.paymentAmount / 100))
//                                       ? Number(data?.paymentAmount / 100).toFixed(2)
//                                       : Number(data?.paymentAmount) / 100 + ".00" || "0.00"}
//                                   </div>
//                                 </div>
//                               ))}
//                             </>
//                           ) : <>
//                             <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift font-semibold text-left">
//                               Settlement
//                             </div>
//                             {objOrderData?.payments?.map((data: any, idx: any) => (
//                               <div key={idx} className="flex mt-2 w-full">
//                                 <div className="basis-[20%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-left pr-2">
//                                   {dateNew(data?.paymentDate) ? dateNew(data?.paymentDate) : "-"}
//                                 </div>
//                                 <div className="basis-[40%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-left px-2">
//                                   {data?.paymentDisplayId ? data?.paymentDisplayId : "--"}
//                                 </div>
//                                 <div className="basis-[20%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-left px-2 break-words">
//                                   {data?.paymentMethod === "medex_patientDeposit"
//                                     ? "Deposit"
//                                     : data?.paymentMethod || "--"}
//                                 </div>
//                                 <div className="basis-[20%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-left px-2 break-words">
//                                   {data?.paymentMethod === PAYMENT_MODES?.CASH ? "--" : data?.gatewayReferenceNo
//                                     ? data?.gatewayReferenceNo
//                                     : "--"}
//                                 </div>
//                                 <div className="basis-[20%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-right pl-2">
//                                   {isFloat(Number(data?.paymentAmount / 100))
//                                     ? Number(data?.paymentAmount / 100).toFixed(2)
//                                     : Number(data?.paymentAmount) / 100 + ".00" || "0.00"}
//                                 </div>
//                               </div>
//                             ))}
//                           </>}
//                         </div>
//                         {/* {console.log((Number(objOrderData?.totalAmount) - Number(objOrderData?.totalAfterDiscount)), Number(objOrderData?.postBillDiscount?.refundOnPostBill || 0), "objOrderData?.postBillDiscount?.refundOnPostBill")} */}
//                         <div className="">
//                           <div className="flex">
//                             <div className="flex">
//                               <div className="">
//                                 <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                   Bill Amount
//                                 </div>
//                                 {(Number(objOrderData?.totalAmount) - Number(objOrderData?.totalAfterDiscount)) + (objOrderData?.postBillDiscount?.discountStatus === DiscountStatus?.approved ? Number(objOrderData?.postBillDiscount?.refundOnPostBill || 0) : 0) > 0 ?
//                                   <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                     Total Discount
//                                   </div> : null}
//                                 {Number(objOrderData?.cancelledAmount) > 0 ?
//                                   <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                     Cancelled Amount
//                                   </div> : null}
//                                 <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                   Net Amount
//                                 </div>
//                                 {Number(objOrderData?.customerToPay) > 0 ?
//                                   <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                     Patient Payable
//                                   </div> : null}
//                                 {objOrderData?.payments?.length > 0 ?
//                                   <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                     Patient Paid
//                                   </div> : null}
//                                 {Number(objOrderData?.employerToPay) > 0 ?
//                                   <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                     Sponsor Payable
//                                   </div> : null}
//                                 {/* {Number(objOrderData?.employerToPay) > 0 ?
//                                   <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                     Sponsor Paid
//                                   </div> : null} */}

//                                 <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                   Paid Amount
//                                 </div>
//                                 {Number(objOrderData?.dueAmount) > 0 ?
//                                   <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                     Patient Due Amount
//                                   </div> : null}
//                                 {creditNote?.length ?
//                                   <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                     Refund Amount
//                                   </div> : null}

//                                 {/* {objOrderData?.orderType ===
//                                   MedexOrderType.CORPORATE_AGREEMENT ? (
//                                   <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                     Corporate Due
//                                   </div>
//                                 ) : null}
//                                 {objOrderData?.payments || invoiceData?.payments ? (
//                                   <div className="lg:text-xs print:text-[.8rem]  text-left mr-4 font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                     Patient Payment
//                                   </div>
//                                 ) : null}

//                                 <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                   Patient Due
//                                 </div>

//                                 {creditNote?.length ? (
//                                   <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                     Credited Amount
//                                   </div>
//                                 ) : null}
//                                 {objOrderData?.payments || invoiceData?.payments ? (
//                                   <div className="lg:text-xs print:text-[.8rem]  text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
//                                     Amount Paid
//                                   </div>
//                                 ) : null} */}

//                               </div>
//                               <div className="">
//                                 <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                   :
//                                 </div>
//                                 {(Number(objOrderData?.totalAmount) - Number(objOrderData?.totalAfterDiscount)) + (objOrderData?.postBillDiscount?.discountStatus === DiscountStatus?.approved ? Number(objOrderData?.postBillDiscount?.refundOnPostBill || 0) : 0) > 0 ?
//                                   <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                     :
//                                   </div> : null}
//                                 {Number(objOrderData?.cancelledAmount) > 0 ?
//                                   <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                     :
//                                   </div> : null}
//                                 <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                   :
//                                 </div>
//                                 {Number(objOrderData?.customerToPay) > 0 ?
//                                   <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                     :
//                                   </div> : null}
//                                 {objOrderData?.payments?.length > 0 ?
//                                   <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                     :
//                                   </div> : null}
//                                 {Number(objOrderData?.employerToPay) > 0 ?
//                                   <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                     :
//                                   </div> : null}
//                                 {/* {Number(objOrderData?.employerToPay) > 0 ?
//                                   <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                     :
//                                   </div> : null} */}

//                                 <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                   :
//                                 </div>
//                                 {Number(objOrderData?.dueAmount) > 0 ?
//                                   <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                     :
//                                   </div> : null}
//                                 {creditNote?.length ?
//                                   <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                     :
//                                   </div> : null}
//                                 {/* {objOrderData?.orderType ===
//                                   MedexOrderType.CORPORATE_AGREEMENT ? (
//                                   <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                     :
//                                   </div>
//                                 ) : null}
//                                 {objOrderData?.payments || invoiceData?.payments ? (
//                                   <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                     :
//                                   </div>
//                                 ) : null}

//                                 <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                   :
//                                 </div>
//                                 {creditNote?.length ? (
//                                   <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
//                                     :
//                                   </div>
//                                 ) : null}
//                                 {objOrderData?.status === MedexOrderStatus.SELFCREDIT || objOrderData?.status === MedexOrderStatus?.PENDING ? (
//                                   <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-bold">
//                                     :
//                                   </div>
//                                 ) : null} */}
//                               </div>
//                               <div className="">
//                                 <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                   {isFloat(Number(invoiceData?.totalAmount || objOrderData?.totalAmount))
//                                     ? Number(invoiceData?.totalAmount || objOrderData?.totalAmount).toFixed(
//                                       2
//                                     )
//                                     : Number(invoiceData?.totalAmount || objOrderData?.totalAmount) +
//                                     ".00" || "0.00"}
//                                 </div>
//                                 {(Number(objOrderData?.totalAmount) - Number(objOrderData?.totalAfterDiscount)) + (objOrderData?.postBillDiscount?.discountStatus === DiscountStatus?.approved ? Number(objOrderData?.postBillDiscount?.refundOnPostBill || 0) : 0) > 0 ?
//                                   <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                     {isFloat((Number(objOrderData?.totalAmount) - Number(objOrderData?.totalAfterDiscount)) + Number(objOrderData?.postBillDiscount?.refundOnPostBill || 0))
//                                       ? (Number(Number(objOrderData?.totalAmount) - Number(objOrderData?.totalAfterDiscount)) + Number(objOrderData?.postBillDiscount?.refundOnPostBill || 0)).toFixed(2)
//                                       : (Number(Number(objOrderData?.totalAmount) - Number(objOrderData?.totalAfterDiscount)) + Number(objOrderData?.postBillDiscount?.refundOnPostBill || 0)) +
//                                       ".00" || "0.00"}
//                                   </div> : null}
//                                 {
//                                   Number(objOrderData?.cancelledAmount) > 0 ?
//                                     <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                       {isFloat(Number(objOrderData?.cancelledAmount))
//                                         ? Number(objOrderData?.cancelledAmount).toFixed(
//                                           2
//                                         )
//                                         : Number(objOrderData?.cancelledAmount) +
//                                         ".00" || "0.00"}
//                                     </div> : null}
//                                 {Number(objOrderData?.totalAfterDiscount) > 0 ?
//                                   <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                     {isFloat(Number(objOrderData?.totalAfterDiscount))
//                                       ? Number(objOrderData?.totalAfterDiscount).toFixed(2)
//                                       : Number(objOrderData?.totalAfterDiscount) +
//                                       ".00" || "0.00"}
//                                   </div> : null}
//                                 {Number(objOrderData?.customerToPay) > 0 ?
//                                   <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                     {isFloat(Number(objOrderData?.customerToPay))
//                                       ? Number(objOrderData?.customerToPay).toFixed(2)
//                                       : Number(objOrderData?.customerToPay) +
//                                       ".00" || "0.00"}
//                                   </div> : null}
//                                 {objOrderData?.payments?.length > 0 ?
//                                   <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                     {isFloat(Number(objOrderData?.amountPaid))
//                                       ? Number(objOrderData?.amountPaid).toFixed(2)
//                                       : Number(objOrderData?.amountPaid) + ".00 " ||
//                                       "0.00"}
//                                   </div> : null}
//                                 {Number(objOrderData?.employerToPay) > 0 ?
//                                   <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                     {isFloat(Number(objOrderData?.employerToPay))
//                                       ? Number(objOrderData?.employerToPay).toFixed(2)
//                                       : Number(objOrderData?.employerToPay) +
//                                       ".00" || "0.00"}
//                                   </div> : null}

//                                 <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                   {isFloat(Number(localTotalPaidAmount))
//                                     ? Number(localTotalPaidAmount).toFixed(2)
//                                     : Number(localTotalPaidAmount) + ".00 " ||
//                                     "0.00"}
//                                 </div>
//                                 {Number(objOrderData?.dueAmount) > 0 ?
//                                   <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                     {isFloat(Number(objOrderData?.dueAmount))
//                                       ? Number(objOrderData?.dueAmount).toFixed(2)
//                                       : Number(objOrderData?.dueAmount) +
//                                       ".00" || "0.00"}
//                                   </div> : null}
//                                 {creditNote?.length ? (
//                                   <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                     {isFloat(Number(totalCreditAmt))
//                                       ? Number(totalCreditAmt)?.toFixed(2)
//                                       : Number(totalCreditAmt) + ".00 " ||
//                                       "0.00"}
//                                   </div>) : null}
//                               </div>
//                               {/* <div>
//                                 <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                   {isFloat(Number(invoiceData?.totalAmount || objOrderData?.totalAmount))
//                                     ? Number(invoiceData?.totalAmount || objOrderData?.totalAmount).toFixed(
//                                       2
//                                     )
//                                     : Number(invoiceData?.totalAmount || objOrderData?.totalAmount) +
//                                     ".00" || "0.00"}
//                                 </div>

                                
//                                 {(objOrderData?.payments || invoiceData?.payments) ? (
//                                   <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                     {creditNote?.length
//                                       ? isFloat(
//                                         Number(
//                                           objOrderData?.totalAmount -
//                                           objOrderData?.totalAfterDiscount
//                                         )
//                                       )
//                                         ? Number(
//                                           objOrderData?.totalAmount -
//                                           objOrderData?.totalAfterDiscount
//                                         ).toFixed(2)
//                                         : Number(
//                                           objOrderData?.totalAmount -
//                                           objOrderData?.totalAfterDiscount
//                                         ) + ".00" || "0.00"
//                                       : isFloat(
//                                         Number(
//                                           objOrderData?.totalAmount -
//                                           objOrderData?.totalAfterDiscount
//                                         )
//                                       )
//                                         ? Number(
//                                           objOrderData?.totalAmount -
//                                           objOrderData?.totalAfterDiscount
//                                         ).toFixed(2)
//                                         : Number(
//                                           objOrderData?.totalAmount -
//                                           objOrderData?.totalAfterDiscount
//                                         ) + ".00" || "0.00"}
//                                   </div>
//                                 ) : null}

//                                 {objOrderData?.orderType ===
//                                   MedexOrderType.CORPORATE_AGREEMENT ? (
//                                   <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                     {isFloat(
//                                       Number(
//                                         objOrderData?.employerToPay
//                                       )
//                                     )
//                                       ? Number(
//                                         objOrderData?.employerToPay
                                       
//                                       ).toFixed(2)
//                                       : Number(
//                                         objOrderData?.employerToPay
                                        
//                                       ) + ".00" || "0.00"}
//                                   </div>
//                                 ) : null}
//                                 {objOrderData?.payments || invoiceData?.payments ? (
//                                   <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                     {isFloat(Number(localTotalPaidAmount))
//                                       ? Number(localTotalPaidAmount).toFixed(2)
//                                       : Number(localTotalPaidAmount) + ".00 " ||
//                                       "0.00"}
//                                   </div>
//                                 ) : null}
                                
//                                 <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                   {isFloat(
//                                     Number(
//                                       objOrderData?.dueAmount
//                                     )
//                                   )
//                                     ? Number(
//                                       objOrderData?.dueAmount
//                                     )?.toFixed(2)
//                                     : Number(
//                                       objOrderData?.dueAmount
//                                     ) + ".00" || "0.00"}
//                                 </div>
                                
//                                 {creditNote?.length ? (
//                                   <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                     {isFloat(Number(totalCreditAmt))
//                                       ? Number(totalCreditAmt)?.toFixed(2)
//                                       : Number(totalCreditAmt) + ".00 " ||
//                                       "0.00"}
//                                   </div>
//                                 ) : null}
                                
//                                 {objOrderData?.payments || invoiceData?.payments ? (
//                                   <div className="lg-text-xs print-text-[.8rem] pt-[2px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
//                                     {isFloat(Number(localTotalPaidAmount))
//                                       ? Number(localTotalPaidAmount).toFixed(2)
//                                       : Number(localTotalPaidAmount) + ".00 " ||
//                                       "0.00"}
//                                   </div>
//                                 ) : null}


//                               </div> */}
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                       <div className="flex justify-between mt-2 break-inside-avoid">
//                         <div className="lg:text-xs print:w-96 print:text-[.8rem] font-Bahnschrift">
//                           <span className="font-semibold lg:text-xs print:text-[.8rem] text-gray-800 font-Bahnschrift">
//                             Received With Thanks:
//                           </span>
//                           {invoiceData?.totalAmount ===
//                             invoiceData?.totalAmount - localTotalPaidAmount ? (
//                             <span className="pl-3 lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                               Zero Rupees Only
//                             </span>
//                           ) : (
//                             <span className="pl-3 lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                               {number2text(Number(localTotalPaidAmount))}
//                             </span>
//                           )}
//                         </div>
//                         <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                           <span className="font-semibold lg:text-xs print:text-[.8rem] text-gray-800 font-Bahnschrift">
//                             Authorized Signature
//                           </span>
//                           <span className="pl-3 lg:text-xs print:text-[.8rem] font-Bahnschrift">
//                             (
//                             {userSignature?.user_metadata?.fullName
//                               ? userSignature?.user_metadata?.fullName
//                               : objOrderData?.metaInfo?.user_metadata?.fullName ? objOrderData?.metaInfo?.user_metadata?.fullName : "--"}
//                             )
//                           </span>
//                         </div>
//                       </div>
//                       {loading ? (
//                         <div className="mb-8 ml-4">
//                           <Loader />
//                         </div>
//                       ) : null}
//                     </div>
//                   </div>
//                 </td>
//               </tr>
//             </tbody>
//             <tfoot>
//               <tr>
//                 <td>
//                   <div className="empty-footer">&nbsp;</div>
//                 </td>
//               </tr>
//             </tfoot>
//           </table>
//           <div className="footer1">
//             <div className="border border-gray-900"></div>
//             {/* below code is commented due to operational call from bapiraju */}
//             {/* {consultation ? <p className="font-semibold lg:text-xs print:text-[.8rem] text-gray-800 font-Bahnschrift">Consultation validity is only 7 days from the date of Bill Generation</p> : null} */}
//             <div className="flex print:max-h-[6rem] pb-4">
//               <img className="print:w-[49rem]" src={footerContentPref} />
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default Invoicepdf;


import router, { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import Barcode from "react-barcode";
import { PAYMENT_MODES } from "../../constants";
import { DiscountStatus, MedexOrderType } from "../../models/MedexOrder";
import { calculateAgeByBillDate, formatUnixToDDMMYYYYWithTime } from "../../utilities/commons";
import Loader from "../Billing/Loader";
import { dateNew } from "../Billing/ReUsableFunctions";
// import moment from "moment";
// import jwtDecode from "jwt-decode";
// import { saveAs } from "file-saver";
// import { PREFERENCE_TYPES } from "../../constants";
// import { useAppSelector } from "../../redux/hooks";
// import iamService from "../../services/iam.service";
// import blobService from "../../services/blob.service";
// import ordersService from "../../services/orders.service";
// import { calculateAgeByDOB } from "../../utilities/commons";
// import creditNoteService from "../../services/creditNote.service";
// import {   dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
// import jwtDecode from "jwt-decode";import router, { useRouter } from "next/router";
// import {
//   MedexOrderStatus,
//   LineItemStatus,
// } from "../../models/MedexOrder";

const Invoicepdf = ({ userSignature, objOrderData,
  cancelledItemsFromOrders,
  invoiceData,
  consultation,
  headerPref,
  footerContentPref, creditNote,
  creditNoteLineItemData,
  totalCreditAmt, ApiData, printFormat }: any) => {
  // JSX split: keep shared payments header in a small child component to reduce duplicated render tree.
  const PaymentColumnsHeader = () => (
    <div className="flex w-full gap-2">
      <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] pr-2 basis-[20%]">
        Payments
      </div>
      <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] px-2 basis-[40%]">
        Receipt No
      </div>
      <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] px-2 basis-[20%]">
        Mode
      </div>
      <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] px-2 basis-[20%]">
        Ref.No
      </div>
      <div className="border-t-2 border-b-2 border-gray-800 font-semibold font-Bahnschrift text-xs print:text-[.8rem] px-2 basis-[20%]">
        Amount
      </div>
    </div>
  );
  // JSX split: isolate payment row markup so both data branches reuse identical rendering.
  const PaymentRow = ({ data }: any) => (
    (() => {
      // Reuse computed render values per row instead of recalculating inline expressions.
      const formattedPaymentDate = dateNew(data?.paymentDate) ? dateNew(data?.paymentDate) : "-";
      const paymentMethodLabel =
        data?.paymentMethod === "medex_patientDeposit"
          ? "Deposit"
          : data?.paymentMethod || "--";
      const paymentReference =
        data?.paymentMethod === PAYMENT_MODES?.CASH
          ? "--"
          : data?.gatewayReferenceNo
            ? data?.gatewayReferenceNo
            : "--";
      const paymentAmountFormatted = isFloat(Number(data?.paymentAmount / 100))
        ? Number(data?.paymentAmount / 100).toFixed(2)
        : Number(data?.paymentAmount) / 100 + ".00" || "0.00";

      return (
        <div className="flex mt-2 w-full">
          <div className="basis-[20%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-left pr-2">
            {formattedPaymentDate}
          </div>
          <div className="basis-[40%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-left px-2">
            {data?.paymentDisplayId ? data?.paymentDisplayId : "--"}
          </div>
          <div className="basis-[20%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-left px-2 break-words">
            {paymentMethodLabel}
          </div>
          <div className="basis-[20%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-left px-2 break-words">
            {paymentReference}
          </div>
          <div className="basis-[20%] lg:text-xs print:text-[.8rem] font-Bahnschrift text-right pl-2">
            {paymentAmountFormatted}
          </div>
        </div>
      );
    })()
  );

  const [loading, setLoading] = useState(false);
  const { orderId, paymentId, authToken, facilityId, invoiceDownload }: any =
    useRouter().query;
  // loggedInUser is not used in this component
  // const loggedInUser: any = useAppSelector(
  //   (state: any) => state.loggedInUserInfo
  // );
  // let objFacilityId: any = jwtDecode(authToken);
  // const exchangeToken = localStorage.getItem("exchangeToken");
  // const [invoiceData, setInvoiceData] = useState<any>();
  // const [payment, setPayment] = useState<any>(); // payment is not used in this component
  // const [headerPref, setHeadePref] = useState<any>();
  // const [footerContentPref, setFooterContentPref] = useState<any>();
  // const [ordersData, setOrdersData] = useState<any>();
  // const [totalCreditAmt, setTotalCreditAmt] = useState<any>();
  // const [creditNote, setCreditNote] = useState<any>();
  // const [consultation, setConsultation] = useState();
  // const [creditNoteLineItemData, setCreditNoteLineItemData] = useState<any>();
  // const [userSignature, setUserSignature] = useState<any>();
  // const [cancelledItemsFromOrders, setCancelledItemsFromOrders] =
  //   useState(false);

  // const preferencesList = useAppSelector((state: any) => state?.preferences); // preferencesList is not used in this component


  // const InvoicePdfData = async () => {
  //   const data = await ordersService
  //     .getInvoiceByOrderIdwithToken(orderId, authToken)
  //     .then((response: any) => {
  //       setInvoiceData({ ...response?.data?.invoice });
  //       let date = response?.data?.invoice?.createdAt;

  //       var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
  //       let unixdata = new Date(dateString).setMinutes(
  //         new Date(dateString).getMinutes() + 330
  //       );

  //       setInvoiceData((invoiceData: any) => ({
  //         ...invoiceData,
  //         createdAt: new Date(dateString).setMinutes(
  //           new Date(dateString).getMinutes() + 330
  //         ),
  //       }));
  //       if (response && response.data && response.data.invoice) {
  //         const { invoice } = response.data;

  //         if (Array.isArray(invoice.lineItems) && invoice.lineItems.length > 0) {
  //           const hasConsultation = invoice.lineItems.some((item: any) => item.itemType === "consultation" && item.careProviderInfo?.visitType === "main");

  //           setConsultation(hasConsultation);
  //         }
  //       }
  //     })
  //     .catch((err) => {
  //     });
  // };


  // const OrderDataFun = async () => {
  //   await ordersService
  //     .getOrderByOrderId(
  //       orderId,
  //       facilityId,
  //       authToken
  //     ).then(async (response) => {
  //       let resourceId = response?.data?.order?.metaInfo?.updatedBy ? response?.data?.order?.metaInfo?.updatedBy : response?.data?.order?.metaInfo?.createdBy

  //       await iamService.getSignature(resourceId, authToken).then((res) => {
  //         setUserSignature({ ...res?.data?.resource })
  //         setOrdersData(response?.data?.order);
  //         if (response?.data?.order?.lineItems) {
  //           const lineItems = response?.data?.order?.lineItems;

  //           lineItems?.map((item: any) => {
  //             if (item.status === LineItemStatus.CANCELLED) {
  //               setCancelledItemsFromOrders(true);
  //               return;
  //             }
  //           });
  //         }
  //       })
  //         .catch((err) => {
  //         });
  //     })
  //   await HeaderFun(facilityId);
  // }

  // let sum = 0;
  // const CreditNoteData = async () => {
  //   const data = await creditNoteService
  //     .creditnoteByOrderId(orderId, authToken)
  //     .then((response) => {
  //       setCreditNote(response?.data?.CreditNote);
  //       setCreditNoteLineItemData(
  //         response?.data?.CreditNote?.flatMap((item: any) => item.lineItems)
  //       );
  //       setTotalCreditAmt(
  //         response?.data?.CreditNote?.map((Amount: any) =>
  //           Number(Amount?.creditAmount)
  //         ).reduce((sum: any, creditAmount: any) => sum + creditAmount)
  //       );
  //     })
  //     .catch((err) => {
  //     });
  // };

  // const HeaderFun = async (facilityId: any) => {
  //   const getScopes = await iamService.getPreferenceByPreferenceType(
  //     PREFERENCE_TYPES.PRINT_LOGOS,
  //     authToken, facilityId
  //   );
  //   setHeadePref(getScopes?.preferenceInfo?.headerLogo);
  //   setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  // };

  // const FooterFun = async (facilityId: any) => {
  //   const getScopes = await iamService.getPreferenceByPreferenceType(
  //     PREFERENCE_TYPES.PRINT_LOGOS,
  //     authToken, facilityId
  //   );
  //   setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  // };

  const PrintFun = () => {
    if (router?.query?.authToken) {
      window.print();
    }
  };



  useEffect(() => {
    // Auto-print trigger optimization: keep the same 2s delay, but clear pending timer on rerender/unmount.
    let printTimer: any;
    if (orderId !== undefined && authToken !== undefined && facilityId !== undefined && typeof window !== "undefined") {
      printTimer = setTimeout(PrintFun, 2000);
    }
    return () => {
      if (printTimer) {
        clearTimeout(printTimer);
      }
    };
  }, [orderId, authToken, facilityId]);

  let date, month, year;
  // Date optimization: compute current date object once and reuse values.
  const currentDate = new Date();
  date = currentDate.getDate();
  month = currentDate.getMonth() + 1;
  year = currentDate.getFullYear();

  function number2text(value: any) {
    var fraction = Math.round(frac(value) * 100);
    var f_text = "";

    if (fraction > 0) {
      f_text = "And " + convert_number(fraction) + " Paise";
    }

    return convert_number(value) + " Rupee " + f_text + " Only";
  }

  function frac(f: any) {
    return f % 1;
  }

  function convert_number(number: any) {
    if (number < 0 || number > 999999999) {
      return "NUMBER OUT OF RANGE!";
    }
    var Gn = Math.floor(number / 10000000); /* Crore */
    number -= Gn * 10000000;
    var kn = Math.floor(number / 100000); /* lakhs */
    number -= kn * 100000;
    var Hn = Math.floor(number / 1000); /* thousand */
    number -= Hn * 1000;
    var Dn = Math.floor(number / 100); /* Tens (deca) */
    number = number % 100; /* Ones */
    var tn = Math.floor(number / 10);
    var one = Math.floor(number % 10);
    var res = "";

    if (Gn > 0) {
      res += convert_number(Gn) + " Crore";
    }
    if (kn > 0) {
      res += (res == "" ? "" : " ") + convert_number(kn) + " Lakh";
    }
    if (Hn > 0) {
      res += (res == "" ? "" : " ") + convert_number(Hn) + " Thousand";
    }

    if (Dn) {
      res += (res == "" ? "" : " ") + convert_number(Dn) + " Hundred";
    }

    var ones = Array(
      "",
      "One",
      "Two",
      "Three",
      "Four",
      "Five",
      "Six",
      "Seven",
      "Eight",
      "Nine",
      "Ten",
      "Eleven",
      "Twelve",
      "Thirteen",
      "Fourteen",
      "Fifteen",
      "Sixteen",
      "Seventeen",
      "Eighteen",
      "Nineteen"
    );
    var tens = Array(
      "",
      "",
      "Twenty",
      "Thirty",
      "Fourty",
      "Fifty",
      "Sixty",
      "Seventy",
      "Eighty",
      "Ninety"
    );

    if (tn > 0 || one > 0) {
      if (!(res == "")) {
        res += " And ";
      }
      if (tn < 2) {
        res += ones[tn * 10 + one];
      } else {
        res += tens[tn];
        if (one > 0) {
          res += "-" + ones[one];
        }
      }
    }

    if (res == "") {
      res = "zero";
    }
    return res;
  }

  // Memoization: derive total paid amount only when payments inputs change.
  const localTotalPaidAmount = useMemo(() => {
    if (invoiceData?.payments) {
      return invoiceData?.payments?.reduce(
        (accumulator: any, item: any) => {
          return Number(accumulator) + Number(item?.paymentAmount / 100);
        },
        0
      );
    }
    if (objOrderData?.payments) {
      return objOrderData?.payments?.reduce(
        (accumulator: any, item: any) => {
          return Number(accumulator) + Number(item?.paymentAmount / 100);
        },
        0
      );
    }
    return 0;
  }, [invoiceData?.payments, objOrderData?.payments]);

  // Memoization: derive heading title from invoice tax data without extra state updates.
  const headingName = useMemo(() => {
    let hasTaxItemsCount = 0;
    let isTaxFoundForAnyItem = false;
    const invoiceItems = invoiceData?.lineItems || [];
    for (const lineItem of invoiceItems) {
      for (const tax of lineItem?.taxGroup?.taxes || []) {
        if (tax?.taxPercentage > 0) {
          isTaxFoundForAnyItem = true;
          hasTaxItemsCount++;
          break;
        }
      }
    }
    if (hasTaxItemsCount) {
      return "Tax Invoice";
    }
    if (!isTaxFoundForAnyItem) {
      return "Bill of Supply";
    }
    return "Tax Invoice cum Bill of Supply";
  }, [invoiceData?.lineItems]);
  // Memoized payment source selection keeps existing priority (invoice payments first, order payments fallback).
  const hasInvoicePayments = useMemo(
    () => Boolean(invoiceData?.payments?.length),
    [invoiceData?.payments]
  );
  const hasOrderPayments = useMemo(
    () => Boolean(objOrderData?.payments?.length),
    [objOrderData?.payments]
  );
  const paymentsToRender = useMemo(
    () => (hasInvoicePayments ? invoiceData?.payments : objOrderData?.payments),
    [hasInvoicePayments, invoiceData?.payments, objOrderData?.payments]
  );

  const getAgeFromEpoch = (dob: any, billDate: any) => {
    let monthAge: any;

    var currentDate = new Date(dob);
    if (dob == null || dob == "") {
      return false;
    } else {
      var diffYears = currentDate.getFullYear();
      var diffMonths = currentDate.getMonth();
      var diffDays = currentDate.getDate();

      var now = new Date(billDate);
      var currentYear = now.getFullYear();
      var currentMonth = now.getMonth();
      var currentDay = now.getDate();

      let yearAge = currentYear - diffYears;

      if (currentMonth >= diffMonths) monthAge = currentMonth - diffMonths;
      else {
        yearAge--;
        monthAge = 12 + currentMonth - diffMonths;
      }

      if (currentDay >= diffDays) var dateAge = currentDay - diffDays;
      else {
        monthAge--;
        var dateAge = 31 + currentDay - diffDays;

        if (monthAge < 0) {
          yearAge--;
        }
      }
      let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${monthAge == -1 ? 11 : monthAge
        }M  ${dateAge > 0 ? dateAge + "D" : ""} `;
      return age;
    }
  };

  function isFloat(n: any) {
    return Number(n) === n && n % 1 !== 0;
  }
  // isFloat is not used in this component
  // const caclculateCGSTAmt = (item: any) => {
  //   let taxValue =
  //     (item?.taxGroup?.taxes[
  //       item?.taxGroup?.taxes.length - item?.taxGroup?.taxes.length
  //     ].taxPercentage /
  //       100) *
  //     (item?.unitPrice * item?.quantity -
  //       (item?.price -
  //         (item?.priceAfterDiscount ? item?.priceAfterDiscount : item?.price)));

  //   if (isFloat(taxValue)) {
  //     return Number(taxValue).toFixed(2);
  //   } else {
  //     return taxValue + ".00";
  //   }
  // };
  // caclculateCGSTAmt and calculateSGSTAmt are not used in this component
  // const calculateSGSTAmt = (item: any) => {
  //   let taxValue =
  //     (item?.taxGroup?.taxes[
  //       item?.taxGroup?.taxes.length <= 2
  //         ? item?.taxGroup?.taxes.length - 1
  //         : item?.taxGroup?.taxes.length - 2
  //     ].taxPercentage /
  //       100) *
  //     (item?.unitPrice * item?.quantity -
  //       (item?.price -
  //         (item?.priceAfterDiscount ? item?.priceAfterDiscount : item?.price)));
  //   if (isFloat(taxValue)) {
  //     return Number(taxValue).toFixed(2);
  //   } else {
  //     return taxValue + ".00";
  //   }
  // };

  const underscoreWordBreak = (e: any) => {
    let item = e.replaceAll("_", " ");
    return item;
  };

  const beforePrint = () => {
    let printContents: any = document.getElementById("data")?.innerHTML;
    let originalContent = document.body.innerHTML;
    document.body.innerHTML = printContents;
    window.onafterprint = () => {
      document.body.innerHTML = originalContent;
    };
  };

  window.onbeforeprint = beforePrint;

  return (
    <>
      <style jsx>
        {`@media print{
    @page{ 
        margin: 0;
        size: ${printFormat};
    }
    .lg-text-xs {
      font-size: 0.75rem;
  }

  .print-text-05rem {
      font-size: 0.5rem;
  }

  .text-right {
      text-align: right;
  }

  .font-Bahnschrift {
      font-family: Bahnschrift;
  }

  .text-gray-600 {
      color: #4a5568; /* Ensure this color is not too light for printing */
  }

  .ml-2 {
      margin-left: 0.5rem;
  }
    `}
      </style>
      <div id="data">
        <div className="pr-4 pl-4 bg-white">
          <div className="header1">
            <div className="flex print:h-[6rem] pt-[8px]">
              <img className="print:w-[49rem]" src={headerPref} />
            </div>
            <div className="border border-gray-900"></div>
          </div>
          <table className="w-full">
            <thead>
              <tr>
                <td>
                  <div className="empty-header">&nbsp;</div>
                </td>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <div className="">
                    <div className="flex flex-col">
                      <div className="flex-col">
                        <div className=" print:flex	print:-mt-[5rem] print:-mb-[16rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                          <Barcode
                            //value="654321"
                            format="CODE128"
                            value={objOrderData?.customerInfo?.appUserDisplayId}
                            height={80}
                          />
                        </div>
                      </div>
                      <div className="flex-col text-center ml-8">
                        <div className="font-black lg:text-xl  print:text-[0.975rem] lg:pt-6 print:pt-6 font-Bahnschrift">
                          {headingName}
                        </div>
                      </div>
                    </div>
                    <div className="lg:mt-4 print:pt-2">
                      <div className="flex gap-2 justify-between">
                        <div className="flex gap-2">
                          <div className="">
                            <div className="font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                              Name
                            </div>
                            <div className="font-Bahnschrift break-after-column font-semibold lg:text-xs print:text-[.8rem]">
                              Age/Gender
                            </div>
                            <div className="font-Bahnschrift font-semibold lg:text-xs print:text-[.8rem]">
                              Contact No.
                            </div>
                            <div className="font-Bahnschrift break-all font-semibold lg:text-xs print:text-[.8rem]">
                              UHID
                            </div>
                            {objOrderData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-Bahnschrift break-words font-semibold lg:text-xs print:text-[.8rem]">
                                Corporate
                              </div>
                            ) : null}
                            {objOrderData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-Bahnschrift break-words font-semibold lg:text-xs print:text-[.8rem]">
                                Plan
                              </div>
                            ) : null}
                            <div className="font-Bahnschrift break-after-column font-semibold lg:text-xs print:text-[.8rem]">
                              Address
                            </div>
                          </div>
                          <div>
                            <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
                              :
                            </div>
                            <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
                              :
                            </div>
                            <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
                              :
                            </div>
                            <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
                              :
                            </div>

                            {objOrderData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
                                :
                              </div>
                            ) : null}
                            {objOrderData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
                                :
                              </div>
                            ) : null}
                            <div className="font-Bahnschrift  lg:text-xs print:text-[.8rem]">
                              :
                            </div>
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.8rem] break-words capitalize font-Bahnschrift">
                              {objOrderData?.customerInfo?.fullName
                                ? objOrderData?.customerInfo?.fullName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.8rem]  font-Bahnschrift">
                              {objOrderData?.customerInfo?.appUserInfo?.dob ? calculateAgeByBillDate(objOrderData?.customerInfo?.appUserInfo?.dobInEpoch, objOrderData?.billDateInfo?.billCreatedAt ? objOrderData?.billDateInfo?.billCreatedAt : objOrderData?.closedInfo?.closedAt) :
                                objOrderData?.customerInfo?.dobInEpoch ? getAgeFromEpoch(
                                  dateNew(objOrderData?.customerInfo?.dobInEpoch), objOrderData?.billDateInfo?.billCreatedAt ? objOrderData?.billDateInfo?.billCreatedAt : objOrderData?.closedInfo?.closedAt
                                )
                                  : "0"}{" "}
                              /{" "}
                              {objOrderData?.customerInfo?.gender
                                ? objOrderData?.customerInfo?.gender
                                : "--"}{" "}
                            </div>
                            <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift">
                              {objOrderData?.customerInfo?.phone
                                ? objOrderData?.customerInfo?.phone
                                : "--"}
                            </div>

                            <div className="lg:text-xs print:text-[.8rem]  font-Bahnschrift">
                              {objOrderData?.customerInfo?.appUserDisplayId
                                ? objOrderData?.customerInfo?.appUserDisplayId
                                : "--"}
                            </div>
                            {objOrderData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="lg:text-xs print:text-[.8rem] line-clamp-1 w-80 break-words uppercase font-Bahnschrift">
                                {objOrderData?.employerInfo?.employerName
                                  ? objOrderData?.employerInfo?.employerName
                                  : "--"}
                              </div>
                            ) : null}
                            {objOrderData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="lg:text-xs print:text-[.8rem] uppercase break-words w-96 font-Bahnschrift">
                                {objOrderData?.agreementInfo?.agreementName
                                  ? objOrderData?.agreementInfo?.agreementName
                                  : objOrderData?.agreementInfo?.agreementName ? objOrderData?.agreementInfo?.agreementName : "--"}
                              </div>
                            ) : null}

                            <div className="lg:text-xs print:text-[.8rem] capitalize font-Bahnschrift">
                              {" "}
                              {(objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.location && objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.location?.trim() !== "") ?
                                objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.location + "," + objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.area + "," + objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.city + "," + objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.state :
                                objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.area + "," + objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.city + "," + objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.state
                              }
                            </div>
                          </div>
                        </div>
                        <div className="pr-6 flex gap-2">
                          <div className="w-max">
                            <div className="font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                              Bill No.
                            </div>
                            <div className="font-semibold break-after-column lg:text-xs print:text-[.8rem] font-Bahnschrift">
                              Bill/Reg Date
                            </div>
                            <div className="font-semibold break-after-avoid lg:text-xs print:text-[.8rem] font-Bahnschrift">
                              Referred by
                            </div>
                            {objOrderData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? null : (
                              <div className="font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                Prescribed Doctor
                              </div>
                            )}
                            <div className="font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                              Emp No/Auth Code
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                              Center
                            </div>
                          </div>
                          <div>
                            <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
                              :
                            </div>
                            <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
                              :
                            </div>
                            <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
                              :
                            </div>
                            {objOrderData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? null : (
                              <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
                                :
                              </div>
                            )}
                            <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
                              :
                            </div>
                            <div className="font-Bahnschrift lg:text-xs print:text-[.8rem]">
                              :
                            </div>
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift">
                              {objOrderData?.orderBillId
                                ? objOrderData?.orderBillId
                                : "--"}
                            </div>

                            <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift">
                              {formatUnixToDDMMYYYYWithTime(
                                objOrderData?.metaInfo?.createdAt || invoiceData?.createdAt
                              )}
                            </div>
                            <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift">
                              {" "}
                              {objOrderData?.referralInfo?.referralName
                                ? objOrderData?.referralInfo?.referralName
                                : "--"}
                            </div>
                            {objOrderData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? null : (
                              <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                {objOrderData?.prescribedInfo?.doctorName
                                  ? objOrderData?.prescribedInfo?.doctorName
                                  : "--"}
                              </div>
                            )}
                            <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift">
                              {objOrderData?.employerInfo?.employeeId
                                ? objOrderData?.employerInfo?.employeeId
                                : "--"}
                            </div>


                            <div className="lg:text-xs print:text-[.8rem] w-40 font-Bahnschrift">
                              {objOrderData?.facilityInfo?.facilityName
                                ? objOrderData?.facilityInfo?.facilityName
                                : "--"}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div>
                        <table className="w-full ">
                          <thead className=" border-t-2 border-b-2 border-gray-800">
                            <tr>
                              <th className="font-Bahnschrift font-semibold lg:text-xs print:text-[.8rem] pt-1 pb-1 lg:text-xs print:text-[.8rem]">
                                #
                              </th>
                              <th className=" font-semibold pl-1  break-words text-left lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                Department
                              </th>
                              <th className=" break-words pl-1 text-left font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                Description of Service
                              </th>
                              <th className=" font-semibold pl-1  lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                SAC Code
                              </th>
                              <th className=" font-semibold pl-1  lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                Qty
                              </th>
                              <th className=" text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                Rate
                              </th>
                              <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                Gross Value
                              </th>

                              <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                Discount
                              </th>

                              {objOrderData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                <th
                                  scope="col"
                                  className="  text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift"
                                >
                                  Sponsored Amt(%)
                                </th>
                              ) : null}
                              <th className=" text-right pl-3 font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                Tax
                              </th>
                              {/* {invoiceData?.lineItems?.taxGroup?.taxes?.map((taxItem: any, index: number) => (
                      <th className="pl-3 font-semibold text-s font-Bahnschrift">
                      {taxItem.taxType}
                    </th>
                    ))} */}
                              {/* <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                CGST Rate
                              </th>
                              <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                CGST Amt
                              </th>
                              <th className="pl-1 break-words font-semibold  text-right  lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                SGST/UTGST Rate
                              </th>
                              <th className="pl-1 break-words font-semibold text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                SGST/UTGST Amt
                              </th> */}
                              <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                Net Value
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {objOrderData?.lineItems?.map(
                              (item: any, index: number) => (
                                <tr key={index}>
                                  <td className=" lg:text-xs print:text-[.8rem] font-Bahnschrift text-center">
                                    {index + 1}
                                  </td>
                                  <td className="pl-1  lg:text-xs print:text-[.8rem] break-words text-left font-Bahnschrift">
                                    {item?.chargeHeadInfo?.chargeHeadName
                                      ? item?.chargeHeadInfo?.chargeHeadName
                                      : "--"}
                                  </td>
                                  <td className="pl-1 lg:text-xs print:text-[.8rem] break-words  text-left font-Bahnschrift">
                                    {item?.itemName
                                      ? underscoreWordBreak(item?.itemName)
                                      : "--"}
                                  </td>
                                  <td className="pl-1 lg:text-xs print:text-[.8rem] break-words text-center font-Bahnschrift">
                                    {item?.group?.sacNumber
                                      ? item?.group?.sacNumber
                                      : "--"}
                                  </td>
                                  <td className="pl-1 text-center lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                    {item?.quantity ? item?.quantity : "--"}
                                  </td>

                                  <td className="pl-1 text-right  lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                    {" "}
                                    {isFloat(item?.unitPrice)
                                      ? Number(item?.unitPrice).toFixed(2)
                                      : Number(item?.unitPrice) + ".00" ||
                                      "0.00"}
                                  </td>
                                  {
                                    <td className="pl-1  text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                      {isFloat(
                                        item?.unitPrice * item?.quantity -
                                        (item?.priceAfterDiscount
                                          ? item?.price -
                                          item?.priceAfterDiscount
                                          : item?.price - item?.price)
                                      )
                                        ? Number(
                                          item?.unitPrice * item?.quantity -
                                          (item?.priceAfterDiscount
                                            ? item?.price -
                                            item?.priceAfterDiscount
                                            : item?.price - item?.price)
                                        ).toFixed(2)
                                        : item?.unitPrice * item?.quantity -
                                        (item?.priceAfterDiscount
                                          ? item?.price -
                                          item?.priceAfterDiscount
                                          : item?.price - item?.price) +
                                        ".00" || "0.00"}
                                    </td>
                                  }

                                  <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                    {isFloat(
                                      item?.discountAmount
                                    )
                                      ? Number(
                                        item?.discountAmount
                                      ).toFixed(2)
                                      : item?.discountAmount >
                                        0
                                        ? item?.discountAmount +
                                        ".00"
                                        : "0.00"}
                                  </td>

                                  {objOrderData?.orderType ===
                                    MedexOrderType.CORPORATE_AGREEMENT ? (
                                    <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                      {isFloat(item?.sponsorshipAmount)
                                        ? Number(
                                          item?.sponsorshipAmount
                                        ).toFixed(2)
                                        : item?.sponsorshipAmount > 0
                                          ? item?.sponsorshipAmount + ".00"
                                          : "0.00"}
                                      <span>
                                        ({item?.sponsorshipInfo?.sponsorship}%)
                                      </span>
                                    </td>
                                  ) : null}
                                  <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                    {isFloat(
                                      item?.taxAfterDiscount
                                        ? item?.taxAfterDiscount
                                        : item?.taxAmount
                                    )
                                      ? Number(
                                        item?.taxAfterDiscount
                                          ? item?.taxAfterDiscount
                                          : item?.taxAmount
                                      ).toFixed(2)
                                      : Number(
                                        item?.taxAfterDiscount
                                          ? item?.taxAfterDiscount
                                          : item?.taxAmount
                                      ) + ".00" || "0.00"}
                                  </td>
                                  {/* {item?.taxGroup?.taxes?.[
                                    item?.taxGroup?.taxes.length -
                                    item?.taxGroup?.taxes.length
                                  ]?.taxPercentage ? (
                                    item?.taxGroup?.taxes[
                                      item?.taxGroup?.taxes.length -
                                      item?.taxGroup?.taxes.length
                                    ].taxPercentage ? (
                                      <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                        {
                                          item?.taxGroup?.taxes[
                                            item?.taxGroup?.taxes.length -
                                            item?.taxGroup?.taxes.length
                                          ].taxPercentage
                                        }
                                        %
                                      </td>
                                    ) : (
                                      <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                        {"0.00"}
                                      </td>
                                    )
                                  ) : (
                                    <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                      {"0.00"}
                                    </td>
                                  )} */}
                                  {/* {item?.taxGroup?.taxes?.[
                                    item?.taxGroup?.taxes.length -
                                    item?.taxGroup?.taxes.length
                                  ]?.taxPercentage ? (
                                    item?.taxGroup?.taxes[
                                      item?.taxGroup?.taxes.length -
                                      item?.taxGroup?.taxes.length
                                    ].taxPercentage ? (
                                      <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                        {caclculateCGSTAmt(item)}
                                      </td>
                                    ) : (
                                      <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                        {"0.00"}
                                      </td>
                                    )
                                  ) : (
                                    <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                      {"0.00"}
                                    </td>
                                  )}
                                  {item?.taxGroup?.taxes?.[
                                    item?.taxGroup?.taxes.length <= 2
                                      ? item?.taxGroup?.taxes.length - 1
                                      : item?.taxGroup?.taxes.length - 2
                                  ]?.taxPercentage ? (
                                    item?.taxGroup?.taxes[
                                      item?.taxGroup?.taxes.length <= 2
                                        ? item?.taxGroup?.taxes.length - 1
                                        : item?.taxGroup?.taxes.length - 2
                                    ].taxPercentage ? (
                                      <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                        {" "}
                                        {
                                          item?.taxGroup?.taxes[
                                            item?.taxGroup?.taxes.length <= 2
                                              ? item?.taxGroup?.taxes.length - 1
                                              : item?.taxGroup?.taxes.length - 2
                                          ].taxPercentage
                                        }
                                        %
                                      </td>
                                    ) : (
                                      <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                        {" "}
                                        {"0.00"}
                                      </td>
                                    )
                                  ) : (
                                    <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                      {"0.00"}
                                    </td>
                                  )}
                                  {item?.taxGroup?.taxes?.[
                                    item?.taxGroup?.taxes.length <= 2
                                      ? item?.taxGroup?.taxes.length - 1
                                      : item?.taxGroup?.taxes.length - 2
                                  ]?.taxPercentage ? (
                                    item?.taxGroup?.taxes[
                                      item?.taxGroup?.taxes.length <= 2
                                        ? item?.taxGroup?.taxes.length - 1
                                        : item?.taxGroup?.taxes.length - 2
                                    ].taxPercentage ? (
                                      <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                        {" "}
                                        {calculateSGSTAmt(item)}
                                      </td>
                                    ) : (
                                      <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                        {" "}
                                        {"0.00"}
                                      </td>
                                    )
                                  ) : (
                                    <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                      {"0.00"}
                                    </td>
                                  )} */}
                                  <td className="pl-1  lg:text-xs print:text-[.8rem] font-Bahnschrift text-right">
                                    {isFloat(
                                      Number(
                                        item?.totalAfterDiscount
                                      )
                                    )
                                      ? Number(
                                        item?.totalAfterDiscount
                                      ).toFixed(2)
                                      : Number(
                                        item?.totalAfterDiscount
                                      ) + ".00" || "0.00"}
                                    {/* {isFloat(
                                      Number(
                                        item?.totalAfterDiscount > 0
                                          ? item?.totalAfterDiscount
                                          : item?.netValue
                                      )
                                    )
                                      ? Number(
                                        item?.totalAfterDiscount > 0
                                          ? item?.totalAfterDiscount
                                          : item?.netValue
                                      ).toFixed(2)
                                      : Number(
                                        item?.totalAfterDiscount > 0
                                          ? item?.totalAfterDiscount
                                          : item?.netValue
                                      ) + ".00" || "0.00"} */}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                      {cancelledItemsFromOrders ? (
                        // &&
                        // !ordersData?.isComingFromValueTransfer
                        <div className="pt-3">
                          {/* <div className="font-semibold pl-1 lg:text-s print:text-xs font-Bahnschrift">
                            Cancelled Items
                          </div> */}
                          <table className="w-full">
                            <thead className=" border-t-2 border-b-2 border-gray-800">
                              <tr>
                                <th className="font-Bahnschrift font-semibold lg:text-xs print:text-[.8rem] pb-1 lg:text-xs print:text-[.8rem]">
                                  #
                                </th>
                                <th className=" font-semibold pl-1  break-words text-center lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                  Department
                                </th>
                                <th className=" break-words pl-1 text-center font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                  Cancelled Items
                                </th>
                                <th className=" font-semibold pl-1  lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                  SAC Code
                                </th>
                                <th className=" font-semibold pl-1  lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                  Qty
                                </th>
                                <th className=" text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                  Rate
                                </th>
                                <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                  Gross Value
                                </th>
                                {objOrderData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                  <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                    Discount
                                  </th>
                                )}
                                {objOrderData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT ? (
                                  <th
                                    scope="col"
                                    className="  text-right pl-1  font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift"
                                  >
                                    Sponsored Amt(%)
                                  </th>
                                ) : null}
                                <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                  Tax
                                </th>
                                {/* <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                  CGST Rate
                                </th>
                                <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                  CGST Amt
                                </th>
                                <th className="pl-1 break-words font-semibold  text-right  lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                  SGST/UTGST Rate
                                </th>
                                <th className="pl-1 break-words font-semibold text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                  SGST/UTGST Amt
                                </th> */}
                                <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                  Net Value
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {objOrderData?.lineItems?.map(
                                (item: any, index: number) => (
                                  <>
                                    {item?.status === "cancelled" ? (
                                      <tr key={index}>
                                        <td className=" lg:text-xs print:text-[.8rem] font-Bahnschrift text-center">
                                          {index + 1}
                                        </td>
                                        <td className="pl-1  lg:text-xs print:text-[.8rem] break-words text-center font-Bahnschrift">
                                          {/* {item?.itemDescription ===
                                          "Registration"
                                            ? "Registration" || item?.itemDescription
                                            : item?.departmentInfo
                                                ?.departmentName ||
                                              item?.careProviderInfo
                                                ?.specialityInfo
                                                ?.specialityName ||
                                              item?.inclusions?.[0]
                                                ?.departmentInfo
                                                ?.departmentName ||
                                                 item?.itemDescription ||
                                              "--"} */}
                                          {item?.chargeHeadInfo?.chargeHeadName
                                            ? item?.chargeHeadInfo
                                              ?.chargeHeadName
                                            : "--"}
                                        </td>
                                        <td className="pl-1 lg:text-xs print:text-[.8rem] break-words  text-center font-Bahnschrift">
                                          {/* {item?.itemName ? (item?.itemName): "--"} */}
                                          {item?.itemName
                                            ? underscoreWordBreak(
                                              item?.itemName
                                            )
                                            : "--"}
                                        </td>
                                        <td className="pl-1 lg:text-xs print:text-[.8rem] break-words text-center font-Bahnschrift">
                                          {item?.group?.sacNumber
                                            ? item?.group?.sacNumber
                                            : "--"}
                                        </td>
                                        <td className="pl-1 text-center lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                          {item?.quantity
                                            ? item?.quantity
                                            : "--"}
                                        </td>

                                        <td className="pl-1 text-right  lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                          {" "}
                                          {isFloat(item?.unitPrice)
                                            ? Number(item?.unitPrice).toFixed(2)
                                            : Number(item?.unitPrice) + ".00" ||
                                            "0.00"}
                                        </td>
                                        {
                                          <td className="pl-1  text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                            {isFloat(
                                              item?.unitPrice * item?.quantity -
                                              (item?.priceAfterDiscount
                                                ? item?.price -
                                                item?.priceAfterDiscount
                                                : item?.price - item?.price)
                                            )
                                              ? Number(
                                                item?.unitPrice *
                                                item?.quantity -
                                                (item?.priceAfterDiscount
                                                  ? item?.price -
                                                  item?.priceAfterDiscount
                                                  : item?.price -
                                                  item?.price)
                                              ).toFixed(2)
                                              : item?.unitPrice *
                                              item?.quantity -
                                              (item?.priceAfterDiscount
                                                ? item?.price -
                                                item?.priceAfterDiscount
                                                : item?.price -
                                                item?.price) +
                                              ".00" || "0.00"}
                                          </td>
                                        }
                                        {objOrderData?.orderType ===
                                          MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                          <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                            {isFloat(
                                              item?.price -
                                              item?.priceAfterDiscount
                                            )
                                              ? Number(
                                                item?.price -
                                                item?.priceAfterDiscount
                                              ).toFixed(2)
                                              : item?.price -
                                                item?.priceAfterDiscount >
                                                0
                                                ? item?.price -
                                                item?.priceAfterDiscount +
                                                ".00"
                                                : "0.00"}
                                          </td>
                                        )}
                                        {objOrderData?.orderType ===
                                          MedexOrderType.CORPORATE_AGREEMENT ? (
                                          <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                            {isFloat(item?.sponsorshipAmount)
                                              ? Number(
                                                item?.sponsorshipAmount
                                              ).toFixed(2)
                                              : item?.sponsorshipAmount > 0
                                                ? item?.sponsorshipAmount + ".00"
                                                : "0.00"}
                                            <span>
                                              (
                                              {
                                                item?.sponsorshipInfo
                                                  ?.sponsorship
                                              }
                                              %)
                                            </span>
                                          </td>
                                        ) : null}
                                        <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                          {isFloat(
                                            item?.taxAfterDiscount
                                              ? item?.taxAfterDiscount
                                              : item?.taxAmount
                                          )
                                            ? Number(
                                              item?.taxAfterDiscount
                                                ? item?.taxAfterDiscount
                                                : item?.taxAmount
                                            ).toFixed(2)
                                            : Number(
                                              item?.taxAfterDiscount
                                                ? item?.taxAfterDiscount
                                                : item?.taxAmount
                                            ) + ".00" || "0.00"}
                                        </td>
                                        {/* {item?.taxGroup?.taxes?.[
                                          item?.taxGroup?.taxes.length -
                                          item?.taxGroup?.taxes.length
                                        ]?.taxPercentage ? (
                                          item?.taxGroup?.taxes[
                                            item?.taxGroup?.taxes.length -
                                            item?.taxGroup?.taxes.length
                                          ].taxPercentage ? (
                                            <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                              {
                                                item?.taxGroup?.taxes[
                                                  item?.taxGroup?.taxes.length -
                                                  item?.taxGroup?.taxes.length
                                                ].taxPercentage
                                              }
                                              %
                                            </td>
                                          ) : (
                                            <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                              {"0.00"}
                                            </td>
                                          )
                                        ) : (
                                          <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                            {"0.00"}
                                          </td>
                                        )}
                                        {item?.taxGroup?.taxes?.[
                                          item?.taxGroup?.taxes.length -
                                          item?.taxGroup?.taxes.length
                                        ]?.taxPercentage ? (
                                          item?.taxGroup?.taxes[
                                            item?.taxGroup?.taxes.length -
                                            item?.taxGroup?.taxes.length
                                          ].taxPercentage ? (
                                            <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                              {caclculateCGSTAmt(item)}
                                            </td>
                                          ) : (
                                            <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                              {"0.00"}
                                            </td>
                                          )
                                        ) : (
                                          <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                            {"0.00"}
                                          </td>
                                        )}
                                        {item?.taxGroup?.taxes?.[
                                          item?.taxGroup?.taxes.length <= 2
                                            ? item?.taxGroup?.taxes.length - 1
                                            : item?.taxGroup?.taxes.length - 2
                                        ]?.taxPercentage ? (
                                          item?.taxGroup?.taxes[
                                            item?.taxGroup?.taxes.length <= 2
                                              ? item?.taxGroup?.taxes.length - 1
                                              : item?.taxGroup?.taxes.length - 2
                                          ].taxPercentage ? (
                                            <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                              {" "}
                                              {
                                                item?.taxGroup?.taxes[
                                                  item?.taxGroup?.taxes
                                                    .length <= 2
                                                    ? item?.taxGroup?.taxes
                                                      .length - 1
                                                    : item?.taxGroup?.taxes
                                                      .length - 2
                                                ].taxPercentage
                                              }
                                              %
                                            </td>
                                          ) : (
                                            <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                              {" "}
                                              {"0.00"}
                                            </td>
                                          )
                                        ) : (
                                          <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                            {"0.00"}
                                          </td>
                                        )}
                                        {item?.taxGroup?.taxes?.[
                                          item?.taxGroup?.taxes.length <= 2
                                            ? item?.taxGroup?.taxes.length - 1
                                            : item?.taxGroup?.taxes.length - 2
                                        ]?.taxPercentage ? (
                                          item?.taxGroup?.taxes[
                                            item?.taxGroup?.taxes.length <= 2
                                              ? item?.taxGroup?.taxes.length - 1
                                              : item?.taxGroup?.taxes.length - 2
                                          ].taxPercentage ? (
                                            <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                              {" "}
                                              {calculateSGSTAmt(item)}
                                            </td>
                                          ) : (
                                            <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                              {" "}
                                              {"0.00"}
                                            </td>
                                          )
                                        ) : (
                                          <td className="pl-1 text-right lg:text-xs print:text-[.8rem] font-Bahnschrift">
                                            {"0.00"}
                                          </td>
                                        )} */}
                                        <td className="pl-1  lg:text-xs print:text-[.8rem] font-Bahnschrift text-right">
                                          {isFloat(
                                            Number(
                                              item?.totalAfterDiscount > 0
                                                ? item?.totalAfterDiscount
                                                : item?.netValue
                                            )
                                          )
                                            ? Number(
                                              item?.totalAfterDiscount > 0
                                                ? item?.totalAfterDiscount
                                                : item?.netValue
                                            ).toFixed(2)
                                            : Number(
                                              item?.totalAfterDiscount > 0
                                                ? item?.totalAfterDiscount
                                                : item?.netValue
                                            ) + ".00" || "0.00"}
                                        </td>
                                      </tr>
                                    ) : null}
                                  </>
                                )
                              )}
                            </tbody>
                          </table>
                        </div>
                      ) : null}
                      <div className="flex justify-between lg:pt-4 break-inside-avoid pt-2 ">
                        <div className="w-1/2">
                          <div className="flex w-50">
                            {hasInvoicePayments ? (
                              <PaymentColumnsHeader />
                            ) : (hasOrderPayments ? <PaymentColumnsHeader /> : null)}
                          </div>
                          {hasInvoicePayments ? (
                            <>
                              <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift font-semibold text-left">
                                Settlement
                              </div>
                              {paymentsToRender?.map((data: any, idx: any) => (
                                <PaymentRow key={idx} data={data} idx={idx} />
                              ))}
                            </>
                          ) : <>
                            <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift font-semibold text-left">
                              Settlement
                            </div>
                            {paymentsToRender?.map((data: any, idx: any) => (
                              <PaymentRow key={idx} data={data} idx={idx} />
                            ))}
                          </>}
                        </div>
                        <div className="">
                          <div className="flex">
                            <div className="flex">
                              <div className="">
                                <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                  Bill Amount
                                </div>
                                {(Number(objOrderData?.totalAmount) - Number(objOrderData?.totalAfterDiscount)) + (objOrderData?.postBillDiscount?.discountStatus === DiscountStatus?.approved ? Number(objOrderData?.postBillDiscount?.refundOnPostBill || 0) : 0) > 0 ?
                                  <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                    Total Discount
                                  </div> : null}
                                {Number(objOrderData?.cancelledAmount) > 0 ?
                                  <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                    Cancelled Amount
                                  </div> : null}
                                <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                  Net Amount
                                </div>
                                {Number(objOrderData?.customerToPay) > 0 ?
                                  <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                    Patient Payable
                                  </div> : null}
                                {objOrderData?.payments?.length > 0 ?
                                  <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                    Patient Paid
                                  </div> : null}
                                {Number(objOrderData?.employerToPay) > 0 ?
                                  <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                    Sponsor Payable
                                  </div> : null}
                                {/* {Number(objOrderData?.employerToPay) > 0 ?
                                  <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                    Sponsor Paid
                                  </div> : null} */}

                                <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                  Paid Amount
                                </div>
                                {Number(objOrderData?.dueAmount) > 0 ?
                                  <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                    Patient Due Amount
                                  </div> : null}
                                {creditNote?.length ?
                                  <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                    Refund Amount
                                  </div> : null}

                                {/* {objOrderData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT ? (
                                  <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                    Corporate Due
                                  </div>
                                ) : null}
                                {objOrderData?.payments || invoiceData?.payments ? (
                                  <div className="lg:text-xs print:text-[.8rem]  text-left mr-4 font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                    Patient Payment
                                  </div>
                                ) : null}

                                <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                  Patient Due
                                </div>

                                {creditNote?.length ? (
                                  <div className="lg:text-xs print:text-[.8rem] text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                    Credited Amount
                                  </div>
                                ) : null}
                                {objOrderData?.payments || invoiceData?.payments ? (
                                  <div className="lg:text-xs print:text-[.8rem]  text-left mr-4  font-Bahnschrift font-bold  text-gray-800 font-Bahnschrift">
                                    Amount Paid
                                  </div>
                                ) : null} */}

                              </div>
                              <div className="">
                                <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                  :
                                </div>
                                {(Number(objOrderData?.totalAmount) - Number(objOrderData?.totalAfterDiscount)) + (objOrderData?.postBillDiscount?.discountStatus === DiscountStatus?.approved ? Number(objOrderData?.postBillDiscount?.refundOnPostBill || 0) : 0) > 0 ?
                                  <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                    :
                                  </div> : null}
                                {Number(objOrderData?.cancelledAmount) > 0 ?
                                  <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                    :
                                  </div> : null}
                                <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                  :
                                </div>
                                {Number(objOrderData?.customerToPay) > 0 ?
                                  <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                    :
                                  </div> : null}
                                {objOrderData?.payments?.length > 0 ?
                                  <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                    :
                                  </div> : null}
                                {Number(objOrderData?.employerToPay) > 0 ?
                                  <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                    :
                                  </div> : null}
                                {/* {Number(objOrderData?.employerToPay) > 0 ?
                                  <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                    :
                                  </div> : null} */}

                                <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                  :
                                </div>
                                {Number(objOrderData?.dueAmount) > 0 ?
                                  <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                    :
                                  </div> : null}
                                {creditNote?.length ?
                                  <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                    :
                                  </div> : null}
                                {/* {objOrderData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT ? (
                                  <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                    :
                                  </div>
                                ) : null}
                                {objOrderData?.payments || invoiceData?.payments ? (
                                  <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                    :
                                  </div>
                                ) : null}

                                <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                  :
                                </div>
                                {creditNote?.length ? (
                                  <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-Bahnschrift font-bold">
                                    :
                                  </div>
                                ) : null}
                                {objOrderData?.status === MedexOrderStatus.SELFCREDIT || objOrderData?.status === MedexOrderStatus?.PENDING ? (
                                  <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift  text-black-800 font-bold">
                                    :
                                  </div>
                                ) : null} */}
                              </div>
                              <div className="">
                                <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                  {isFloat(Number(invoiceData?.totalAmount || objOrderData?.totalAmount))
                                    ? Number(invoiceData?.totalAmount || objOrderData?.totalAmount).toFixed(
                                      2
                                    )
                                    : Number(invoiceData?.totalAmount || objOrderData?.totalAmount) +
                                    ".00" || "0.00"}
                                </div>
                                {(Number(objOrderData?.totalAmount) - Number(objOrderData?.totalAfterDiscount)) + (objOrderData?.postBillDiscount?.discountStatus === DiscountStatus?.approved ? Number(objOrderData?.postBillDiscount?.refundOnPostBill || 0) : 0) > 0 ?
                                  <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                    {isFloat((Number(objOrderData?.totalAmount) - Number(objOrderData?.totalAfterDiscount)) + Number(objOrderData?.postBillDiscount?.refundOnPostBill || 0))
                                      ? (Number(Number(objOrderData?.totalAmount) - Number(objOrderData?.totalAfterDiscount)) + Number(objOrderData?.postBillDiscount?.refundOnPostBill || 0)).toFixed(2)
                                      : (Number(Number(objOrderData?.totalAmount) - Number(objOrderData?.totalAfterDiscount)) + Number(objOrderData?.postBillDiscount?.refundOnPostBill || 0)) +
                                      ".00" || "0.00"}
                                  </div> : null}
                                {
                                  Number(objOrderData?.cancelledAmount) > 0 ?
                                    <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                      {isFloat(Number(objOrderData?.cancelledAmount))
                                        ? Number(objOrderData?.cancelledAmount).toFixed(
                                          2
                                        )
                                        : Number(objOrderData?.cancelledAmount) +
                                        ".00" || "0.00"}
                                    </div> : null}
                                {Number(objOrderData?.totalAfterDiscount) > 0 ?
                                  <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                    {isFloat(Number(objOrderData?.totalAfterDiscount))
                                      ? Number(objOrderData?.totalAfterDiscount).toFixed(2)
                                      : Number(objOrderData?.totalAfterDiscount) +
                                      ".00" || "0.00"}
                                  </div> : null}
                                {Number(objOrderData?.customerToPay) > 0 ?
                                  <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                    {isFloat(Number(objOrderData?.customerToPay))
                                      ? Number(objOrderData?.customerToPay).toFixed(2)
                                      : Number(objOrderData?.customerToPay) +
                                      ".00" || "0.00"}
                                  </div> : null}
                                {objOrderData?.payments?.length > 0 ?
                                  <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                    {isFloat(Number(objOrderData?.amountPaid))
                                      ? Number(objOrderData?.amountPaid).toFixed(2)
                                      : Number(objOrderData?.amountPaid) + ".00 " ||
                                      "0.00"}
                                  </div> : null}
                                {Number(objOrderData?.employerToPay) > 0 ?
                                  <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                    {isFloat(Number(objOrderData?.employerToPay))
                                      ? Number(objOrderData?.employerToPay).toFixed(2)
                                      : Number(objOrderData?.employerToPay) +
                                      ".00" || "0.00"}
                                  </div> : null}

                                <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                  {isFloat(Number(localTotalPaidAmount))
                                    ? Number(localTotalPaidAmount).toFixed(2)
                                    : Number(localTotalPaidAmount) + ".00 " ||
                                    "0.00"}
                                </div>
                                {Number(objOrderData?.dueAmount) > 0 ?
                                  <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                    {isFloat(Number(objOrderData?.dueAmount))
                                      ? Number(objOrderData?.dueAmount).toFixed(2)
                                      : Number(objOrderData?.dueAmount) +
                                      ".00" || "0.00"}
                                  </div> : null}
                                {creditNote?.length ? (
                                  <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                    {isFloat(Number(totalCreditAmt))
                                      ? Number(totalCreditAmt)?.toFixed(2)
                                      : Number(totalCreditAmt) + ".00 " ||
                                      "0.00"}
                                  </div>) : null}
                              </div>
                              {/* <div>
                                <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                  {isFloat(Number(invoiceData?.totalAmount || objOrderData?.totalAmount))
                                    ? Number(invoiceData?.totalAmount || objOrderData?.totalAmount).toFixed(
                                      2
                                    )
                                    : Number(invoiceData?.totalAmount || objOrderData?.totalAmount) +
                                    ".00" || "0.00"}
                                </div>

                                
                                {(objOrderData?.payments || invoiceData?.payments) ? (
                                  <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                    {creditNote?.length
                                      ? isFloat(
                                        Number(
                                          objOrderData?.totalAmount -
                                          objOrderData?.totalAfterDiscount
                                        )
                                      )
                                        ? Number(
                                          objOrderData?.totalAmount -
                                          objOrderData?.totalAfterDiscount
                                        ).toFixed(2)
                                        : Number(
                                          objOrderData?.totalAmount -
                                          objOrderData?.totalAfterDiscount
                                        ) + ".00" || "0.00"
                                      : isFloat(
                                        Number(
                                          objOrderData?.totalAmount -
                                          objOrderData?.totalAfterDiscount
                                        )
                                      )
                                        ? Number(
                                          objOrderData?.totalAmount -
                                          objOrderData?.totalAfterDiscount
                                        ).toFixed(2)
                                        : Number(
                                          objOrderData?.totalAmount -
                                          objOrderData?.totalAfterDiscount
                                        ) + ".00" || "0.00"}
                                  </div>
                                ) : null}

                                {objOrderData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT ? (
                                  <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                    {isFloat(
                                      Number(
                                        objOrderData?.employerToPay
                                      )
                                    )
                                      ? Number(
                                        objOrderData?.employerToPay
                                       
                                      ).toFixed(2)
                                      : Number(
                                        objOrderData?.employerToPay
                                        
                                      ) + ".00" || "0.00"}
                                  </div>
                                ) : null}
                                {objOrderData?.payments || invoiceData?.payments ? (
                                  <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                    {isFloat(Number(localTotalPaidAmount))
                                      ? Number(localTotalPaidAmount).toFixed(2)
                                      : Number(localTotalPaidAmount) + ".00 " ||
                                      "0.00"}
                                  </div>
                                ) : null}
                                
                                <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                  {isFloat(
                                    Number(
                                      objOrderData?.dueAmount
                                    )
                                  )
                                    ? Number(
                                      objOrderData?.dueAmount
                                    )?.toFixed(2)
                                    : Number(
                                      objOrderData?.dueAmount
                                    ) + ".00" || "0.00"}
                                </div>
                                
                                {creditNote?.length ? (
                                  <div className="lg-text-xs print-text-[.8rem] pt-[1px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                    {isFloat(Number(totalCreditAmt))
                                      ? Number(totalCreditAmt)?.toFixed(2)
                                      : Number(totalCreditAmt) + ".00 " ||
                                      "0.00"}
                                  </div>
                                ) : null}
                                
                                {objOrderData?.payments || invoiceData?.payments ? (
                                  <div className="lg-text-xs print-text-[.8rem] pt-[2px] text-right font-Bahnschrift text-black-800 ml-4 font-bold">
                                    {isFloat(Number(localTotalPaidAmount))
                                      ? Number(localTotalPaidAmount).toFixed(2)
                                      : Number(localTotalPaidAmount) + ".00 " ||
                                      "0.00"}
                                  </div>
                                ) : null}


                              </div> */}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between mt-2 break-inside-avoid">
                        <div className="lg:text-xs print:w-96 print:text-[.8rem] font-Bahnschrift">
                          <span className="font-semibold lg:text-xs print:text-[.8rem] text-gray-800 font-Bahnschrift">
                            Received With Thanks:
                          </span>
                          {invoiceData?.totalAmount ===
                            invoiceData?.totalAmount - localTotalPaidAmount ? (
                            <span className="pl-3 lg:text-xs print:text-[.8rem] font-Bahnschrift">
                              Zero Rupees Only
                            </span>
                          ) : (
                            <span className="pl-3 lg:text-xs print:text-[.8rem] font-Bahnschrift">
                              {number2text(Number(localTotalPaidAmount))}
                            </span>
                          )}
                        </div>
                        <div className="lg:text-xs print:text-[.8rem] font-Bahnschrift">
                          <span className="font-semibold lg:text-xs print:text-[.8rem] text-gray-800 font-Bahnschrift">
                            Authorized Signature
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.8rem] font-Bahnschrift">
                            (
                            {userSignature?.user_metadata?.fullName
                              ? userSignature?.user_metadata?.fullName
                              : objOrderData?.metaInfo?.user_metadata?.fullName ? objOrderData?.metaInfo?.user_metadata?.fullName : "--"}
                            )
                          </span>
                        </div>
                      </div>
                      {loading ? (
                        <div className="mb-8 ml-4">
                          <Loader />
                        </div>
                      ) : null}
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td>
                  <div className="empty-footer">&nbsp;</div>
                </td>
              </tr>
            </tfoot>
          </table>
          <div className="footer1">
            <div className="border border-gray-900"></div>
            {/* below code is commented due to operational call from bapiraju */}
            {/* {consultation ? <p className="font-semibold lg:text-xs print:text-[.8rem] text-gray-800 font-Bahnschrift">Consultation validity is only 7 days from the date of Bill Generation</p> : null} */}
            <div className="flex print:max-h-[6rem] pb-4">
              <img className="print:w-[49rem]" src={footerContentPref} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Invoicepdf;
