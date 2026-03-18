// import React, { useState, useEffect } from "react";
// import patientDepositService from "../../services/patientDeposit.service";
// import { useRouter } from "next/router";
// import { dateNew } from "./ReUsableFunctions";
// import { Printer } from "heroicons-react";
// import { PAYMENT_MODES, PAYMENT_MODES_RESPONSE } from "../../constants";

// const PatientDepositHistory = ({ appUserId, patientDepositData }: any) => {
//   const [patientDepositHistory, setPatientDepositHistory] = useState([]);
//   const [filterData, setFilterData] = useState([]);
//   const [paymentDisplayId, setPaymentDisplayId] = useState<any>();
//   const [transationTypeFilter, setTransationTypeFilter] = useState([]);
//   const [allTransactionsData, setAllTransactionsData] = useState([]);

//   const customerId = appUserId;
//   const router = useRouter();

//   const getHistory = async () => {
//     const patientDepositHistoryData =
//       await patientDepositService.getPatientDepositHistoryByAppUserId(
//         customerId ? customerId : router?.query?.appUserId
//       );
//     // console.log("patientDepositHistoryData?.data?.getHistory", patientDepositHistoryData?.data?.getHistory)
//     setPatientDepositHistory(patientDepositHistoryData?.data?.getHistory);
//     setAllTransactionsData(patientDepositHistoryData?.data?.getHistory);
//     setTransationTypeFilter(patientDepositHistoryData?.data?.getHistory);
//     setFilterData(patientDepositHistoryData?.data?.getHistory);
//   };
//   const transationCheckHandler = (e: any) => {
//     setPatientDepositHistory([]);
//     const dataByStatus = transationTypeFilter?.filter(
//       (wallets: any) => wallets?.transactionType === e.target.value
//     );
//     setPatientDepositHistory(dataByStatus);
//     if (e.target.value === "allData") {
//       setPatientDepositHistory(transationTypeFilter);
//     }
//   };
//   useEffect(() => {
//     getHistory();
//   }, [patientDepositData]);

//   // const DepositPrintFun = () => {
//   //   window.open(
//   //     `/print/depositPrintPdf?patientDepsoitHistoryId=${patientDepsoitHistoryId}`
//   //   );
//   // };


//   const DepositStatementPrintFunc = () => {
//     window.open(
//       `/print/depositStatementPrint?appUserId=${customerId}`
//     );
//   };
//   let paymentSummary = 0;
//   let mainserialNo = 0;
//   return (
//     <>
//       <div className="px-4 sm:px-6 lg:px-8">
//         <div className="mt-2 flex flex-col">

//           {allTransactionsData?.length > 0 ?
//             <div>
//               <div className="flex mb-2 justify-start">
//                 <div className="mt-1 grid grid-cols-3 gap-3">
//                   <div className="mb-1 ml-2 mt-2 font-bold">
//                     {" "}
//                     Transaction History:{" "}
//                   </div>
//                   <select
//                     className="focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md"
//                     name="paymentType"
//                     id="paymentType"
//                     onChange={(e) => transationCheckHandler(e)}
//                   >
//                     <option value="allData">Select Transaction Type</option>
//                     <option value="credit">Credit</option>
//                     <option value="debit">Debit</option>
//                   </select>
//                 </div>
//               </div>
//               <div className="flex pl-2 mt-2 underline text-primary-400 hover:text-primary-800 focus:ring-2 cursor-pointer">
//                 <p className="pr-1" onClick={() => {
//                   DepositStatementPrintFunc(),
//                     localStorage.setItem("CustomerId", customerId)
//                 }}>
//                   Statement Print
//                 </p>
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   strokeWidth="1.5"
//                   stroke="currentColor"
//                   className="w-6 h-6"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     stroke-linejoin="round"
//                     d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"
//                   />
//                 </svg>
//               </div>
//             </div>

//             : null}

//           <div className="-mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
//             <div className="inline-block min-w-full py-2 align-middle md:px-4">
//               <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-md mb-2">
//                 <table className="min-w-full divide-y divide-gray-300">
//                   <thead className="bg-gray-50">
//                     <tr>
//                       <th
//                         scope="col"
//                         className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                       >
//                         S.No
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                       >
//                         Bill/Deposit No
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                       >
//                         Date
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                       >
//                         Payment Mode
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                       >
//                         Open Balance
//                       </th>
//                       {/* <th
//                         scope="col"
//                         className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                       >
//                         Refund Reason
//                       </th> */}
//                       <th
//                         scope="col"
//                         className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                       >
//                         Credit
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                       >
//                         Debit
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
//                       >
//                         Balance
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-2 py-3 text-left text-sm font-semibold text-gray-900"
//                       >
//                         Remarks
//                       </th>

//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-sm font-semibold text-gray-900"
//                       >
//                         Print
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-gray-200 bg-white">
//                     {/* {console.log("patientDepositHistorypatientDepositHistory", patientDepositHistory)} */}
//                     {
//                       patientDepositHistory?.length ? (
//                         patientDepositHistory?.sort((a: any, b: any) => b?.metaInfo?.createdAt - a?.metaInfo?.createdAt)?.map((history: any, idx: any) => (
//                           paymentSummary = 0,
//                           history?.refundInfo ? history?.refundInfo?.map((objPaymodes: any, objIdx: any) => (
//                             paymentSummary = Number(paymentSummary) + Number(objPaymodes?.paymentAmount / 100),
//                             mainserialNo = mainserialNo + 1,
//                             <tr key={objIdx}>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 {mainserialNo}
//                               </td>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 {history?.transactionTypeRefId ? history?.transactionTypeRefId : (
//                                   history?.transactionType === "credit" ?
//                                     objPaymodes?.paymentDisplayId : "--"
//                                 )}
//                               </td>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 {dateNew(history?.createdAt)}
//                               </td>

//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 <p
//                                   className={`${history?.transactionType === "credit" ||
//                                     history?.transactionType === "patientDeposit"
//                                     ? "text-center flex-shrink-0 px-2 py-0.5 text-green-800 text-sm font-medium bg-green-100 rounded-full"
//                                     : "text-center flex-shrink-0 px-2 py-0.5 text-red-800 text-sm font-medium bg-red-100 rounded-full"
//                                     }`}
//                                 >
//                                   {history?.transactionType === "credit" ||
//                                     history?.transactionType === "patientDeposit"
//                                     ? objPaymodes?.paymentMethod === "medex_patientDeposit" && history?.transactionType === "debit" ? 'refund' : objPaymodes?.paymentMethod
//                                     : objPaymodes?.paymentMethod === "Self_Refund" ? "Self_Refund" : "Adjusted"}
//                                 </p>
//                               </td>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 {(isFloat((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100) - paymentSummary)
//                                   ? ((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100) - paymentSummary).toFixed(2)
//                                   : ((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100) - paymentSummary) + '.00')}
//                               </td>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 ">
//                                 {(history?.transactionType === "credit" ||
//                                   history?.transactionType === "patientDeposit") ? (isFloat(objPaymodes?.paymentAmount / 100)
//                                     ? (objPaymodes?.paymentAmount / 100).toFixed(2)
//                                     : objPaymodes?.paymentAmount / 100 + '.00') : '0.00'}
//                               </td>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 {history?.transactionType === "debit" ? (isFloat(objPaymodes?.paymentAmount / 100)
//                                   ? (objPaymodes?.paymentAmount / 100).toFixed(2)
//                                   : objPaymodes?.paymentAmount / 100 + '.00') : '0.00'}
//                               </td>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 {
//                                   history?.transactionType === "debit" ? isFloat((history?.patientDepsoitBalanceBefore / 100) - (history?.transactionAmount / 100))
//                                     ? ((history?.patientDepsoitBalanceBefore / 100) - (history?.transactionAmount / 100)).toFixed(2)
//                                     : (history?.patientDepsoitBalanceBefore / 100) - (history?.transactionAmount / 100) + '.00'
//                                     :
//                                     isFloat((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100) - paymentSummary + objPaymodes?.paymentAmount / 100)
//                                       ? ((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100) - paymentSummary + objPaymodes?.paymentAmount / 100).toFixed(2)
//                                       : (history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100) - paymentSummary + objPaymodes?.paymentAmount / 100 + '.00'
//                                 }
//                               </td>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 {history?.refundReason ? history?.refundReason : "--"}
//                               </td>
//                               <td className="whitespace-nowrap cursor-pointer hover:text-black relative before:z-10 before:absolute before:left-4/5 before:-top-2 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible px-3 py-4 text-sm text-gray-500"
//                                 data-tip="Receipt"
//                               >
//                                 {history?.transactionType === "credit" ||
//                                   history?.transactionType === "patientDeposit" || history?.refundReason?.length ? <Printer type="submit"
//                                     onClick={() => {
//                                       // console.log(objPaymodes, "objPaymodes")
//                                       window.open(
//                                         `/print/depositPrintPdf?patientDepsoitHistoryId=${objPaymodes?.paymentDisplayId}`),
//                                         localStorage.setItem(
//                                           "patientDepsoitHistoryId",
//                                           history?.patientDepsoitHistoryId
//                                         )
//                                     }}
//                                   ></Printer> : null}

//                               </td>
//                             </tr>

//                           )) :
//                             <tr key={idx}>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 {mainserialNo = mainserialNo + 1}
//                               </td>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 {history?.transactionTypeRefId ? history?.transactionTypeRefId : (
//                                   history?.transactionType === "credit" ?
//                                     history?.paymentInfo?.map((pays: any, idx: any) => {
//                                       return (idx === 0 ? pays?.paymentDisplayId : " , " + pays?.paymentDisplayId)
//                                     }) : "--"
//                                 )}
//                               </td>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 {dateNew(history?.createdAt)}
//                               </td>

//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 <p
//                                   className={`${history?.transactionType === "credit" ||
//                                     history?.transactionType === "patientDeposit"
//                                     ? "text-center flex-shrink-0 px-2 py-0.5 text-green-800 text-sm font-medium bg-green-100 rounded-full"
//                                     : "text-center flex-shrink-0 px-2 py-0.5 text-red-800 text-sm font-medium bg-red-100 rounded-full"
//                                     }`}
//                                 >
//                                   {history?.transactionType === "credit"
//                                     ? history?.paymentInfo ? history?.paymentInfo?.map((objPays: any, idx: any) => (
//                                       `${objPays?.paymentMethod === PAYMENT_MODES_RESPONSE?.DEPOSIT || objPays?.paymentMethod === 'Bill Credit' ? objPays?.paymentMethod : "Credited"}`
//                                     )) : history?.refundInfo?.map((objPays: any, idx: any) => (
//                                       `${objPays?.paymentMethod === PAYMENT_MODES_RESPONSE?.DEPOSIT || objPays?.paymentMethod === 'Bill Credit' ? objPays?.paymentMethod : "Debited"}`
//                                     ))
//                                     : history?.paymentInfo?.map((objPays: any, idx: any) => (
//                                       `${objPays?.paymentMethod}`
//                                     )
//                                     )}
//                                 </p>
//                               </td>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 {(isFloat(history?.patientDepsoitBalanceBefore / 100)
//                                   ? (history?.patientDepsoitBalanceBefore / 100).toFixed(2)
//                                   : history?.patientDepsoitBalanceBefore / 100 + '.00')}
//                               </td>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 ">
//                                 {(history?.transactionType === "credit" ||
//                                   history?.transactionType === "patientDeposit") ? (isFloat(history?.transactionAmount / 100)
//                                     ? (history?.transactionAmount / 100).toFixed(2)
//                                     : history?.transactionAmount / 100 + '.00') : '0.00'}
//                               </td>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 {history?.transactionType === "debit" ? (isFloat(history?.transactionAmount / 100)
//                                   ? (history?.transactionAmount / 100).toFixed(2)
//                                   : history?.transactionAmount / 100 + '.00') : '0.00'}
//                               </td>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">

//                                 {
//                                   history?.transactionType === "debit" ? isFloat((history?.patientDepsoitBalanceBefore / 100) - (history?.transactionAmount / 100))
//                                     ? ((history?.patientDepsoitBalanceBefore / 100) - (history?.transactionAmount / 100)).toFixed(2)
//                                     : (history?.patientDepsoitBalanceBefore / 100) - (history?.transactionAmount / 100) + '.00'
//                                     :
//                                     isFloat((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100))
//                                       ? ((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100)).toFixed(2)
//                                       : (history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100) + '.00'
//                                 }
//                               </td>
//                               <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
//                                 {history?.refundReason ? history?.refundReason : "--"}
//                               </td>
//                               <td className="whitespace-nowrap cursor-pointer hover:text-black relative before:z-10 before:absolute before:left-4/5 before:-top-2 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible px-3 py-4 text-sm text-gray-500"
//                                 data-tip="Receipt"
//                               >
//                                 {history?.transactionType === "credit" ||
//                                   history?.transactionType === "patientDeposit" || history?.refundReason?.length ? <Printer type="submit"
//                                     onClick={() => {
//                                       window.open(
//                                         `/print/depositPrintPdf?patientDepsoitHistoryId=${history?.patientDepsoitHistoryId}`),
//                                         localStorage.setItem(
//                                           "patientDepsoitHistoryId",
//                                           history?.patientDepsoitHistoryId
//                                         )
//                                     }}
//                                   ></Printer> : null}

//                               </td>
//                             </tr>
//                         )
//                         )
//                       ) : (
//                         <div className="flex justify-content textcenter p-10">
//                           <p>No Data Found</p>
//                         </div>
//                       )}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };
// export default PatientDepositHistory;
// function isFloat(num: number) {
//   return typeof num === "number" && !Number.isInteger(num)
// }

import { Printer } from "heroicons-react";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { PAYMENT_MODES_RESPONSE } from "../../constants";
import patientDepositService from "../../services/patientDeposit.service";
import { dateNew } from "./ReUsableFunctions";

const PatientDepositHistory = ({ appUserId, patientDepositData }: any) => {
  const [patientDepositHistory, setPatientDepositHistory] = useState([]);
  // const [filterData, setFilterData] = useState([]); // Not used
  // const [paymentDisplayId, setPaymentDisplayId] = useState<any>(); // Not used
  const [transationTypeFilter, setTransationTypeFilter] = useState([]);
  const [allTransactionsData, setAllTransactionsData] = useState([]);

  const customerId = appUserId;
  const router = useRouter();
  const lastFetchedCustomerIdRef = useRef<string | null>(null);

  const getHistory = async () => {
    const effectiveCustomerId: any = customerId ? customerId : router?.query?.appUserId;
    if (!effectiveCustomerId) return;

    // Avoid duplicate fetches for the same customerId (e.g. when patientDepositData changes reference)
    if (lastFetchedCustomerIdRef.current === String(effectiveCustomerId)) return;
    lastFetchedCustomerIdRef.current = String(effectiveCustomerId);

    const patientDepositHistoryData =
      await patientDepositService.getPatientDepositHistoryByAppUserId(effectiveCustomerId);
    setPatientDepositHistory(patientDepositHistoryData?.data?.getHistory);
    setAllTransactionsData(patientDepositHistoryData?.data?.getHistory);
    setTransationTypeFilter(patientDepositHistoryData?.data?.getHistory);
    // setFilterData(patientDepositHistoryData?.data?.getHistory); // Not used
  };
  const transationCheckHandler = (e: any) => {
    setPatientDepositHistory([]);
    const dataByStatus = transationTypeFilter?.filter(
      (wallets: any) => wallets?.transactionType === e.target.value
    );
    setPatientDepositHistory(dataByStatus);
    if (e.target.value === "allData") {
      setPatientDepositHistory(transationTypeFilter);
    }
  };
  useEffect(() => {
    if (!router.isReady) return;
    // Fetch history when customerId is available; do not depend on patientDepositData object identity.
    getHistory();
  }, [router.isReady, customerId, router?.query?.appUserId]);

  // const DepositPrintFun = () => {
  //   window.open(
  //     `/print/depositPrintPdf?patientDepsoitHistoryId=${patientDepsoitHistoryId}`
  //   );
  // };


  const DepositStatementPrintFunc = () => {
    window.open(
      `/print/depositStatementPrint?appUserId=${customerId}`
    );
  };
  let paymentSummary = 0;
  let mainserialNo = 0;
  return (
    <>
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="mt-2 flex flex-col">

          {allTransactionsData?.length > 0 ?
            <div>
              <div className="flex mb-2 justify-start">
                <div className="mt-1 grid grid-cols-3 gap-3">
                  <div className="mb-1 ml-2 mt-2 font-bold">
                    {" "}
                    Transaction History:{" "}
                  </div>
                  <select
                    className="focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    name="paymentType"
                    id="paymentType"
                    onChange={(e) => transationCheckHandler(e)}
                  >
                    <option value="allData">Select Transaction Type</option>
                    <option value="credit">Credit</option>
                    <option value="debit">Debit</option>
                  </select>
                </div>
              </div>
              <div className="flex pl-2 mt-2 underline text-primary-400 hover:text-primary-800 focus:ring-2 cursor-pointer">
                <p className="pr-1" onClick={() => {
                  DepositStatementPrintFunc(),
                    localStorage.setItem("CustomerId", customerId)
                }}>
                  Statement Print
                </p>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  className="w-6 h-6"
                >
                  <path
                    strokeLinecap="round"
                    stroke-linejoin="round"
                    d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"
                  />
                </svg>
              </div>
            </div>

            : null}

          <div className="-mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle md:px-4">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-md mb-2">
                <table className="min-w-full divide-y divide-gray-300">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        S.No
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Bill/Deposit No
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Date
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Payment Mode
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Open Balance
                      </th>
                      {/* <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Refund Reason
                      </th> */}
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Credit
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Debit
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Balance
                      </th>
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-sm font-semibold text-gray-900"
                      >
                        Remarks
                      </th>

                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-sm font-semibold text-gray-900"
                      >
                        Print
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {
                      patientDepositHistory?.length ? (
                        patientDepositHistory?.sort((a: any, b: any) => b?.metaInfo?.createdAt - a?.metaInfo?.createdAt)?.map((history: any, idx: any) => (
                          paymentSummary = 0,
                          history?.refundInfo ? history?.refundInfo?.map((objPaymodes: any, objIdx: any) => (
                            paymentSummary = Number(paymentSummary) + Number(objPaymodes?.paymentAmount / 100),
                            mainserialNo = mainserialNo + 1,
                            <tr key={objIdx}>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                {mainserialNo}
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                {history?.transactionTypeRefId ? history?.transactionTypeRefId : (
                                  history?.transactionType === "credit" ?
                                    objPaymodes?.paymentDisplayId : "--"
                                )}
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                {dateNew(history?.createdAt)}
                              </td>

                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                <p
                                  className={`${history?.transactionType === "credit" ||
                                    history?.transactionType === "patientDeposit"
                                    ? "text-center flex-shrink-0 px-2 py-0.5 text-green-800 text-sm font-medium bg-green-100 rounded-full"
                                    : "text-center flex-shrink-0 px-2 py-0.5 text-red-800 text-sm font-medium bg-red-100 rounded-full"
                                    }`}
                                >
                                  {history?.transactionType === "credit" ||
                                    history?.transactionType === "patientDeposit"
                                    ? objPaymodes?.paymentMethod === "medex_patientDeposit" && history?.transactionType === "debit" ? 'refund' : objPaymodes?.paymentMethod
                                    : objPaymodes?.paymentMethod === "Self_Refund" ? "Self_Refund" : "Adjusted"}
                                </p>
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                {(isFloat((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100) - paymentSummary)
                                  ? ((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100) - paymentSummary).toFixed(2)
                                  : ((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100) - paymentSummary) + '.00')}
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 ">
                                {(history?.transactionType === "credit" ||
                                  history?.transactionType === "patientDeposit") ? (isFloat(objPaymodes?.paymentAmount / 100)
                                    ? (objPaymodes?.paymentAmount / 100).toFixed(2)
                                    : objPaymodes?.paymentAmount / 100 + '.00') : '0.00'}
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                {history?.transactionType === "debit" ? (isFloat(objPaymodes?.paymentAmount / 100)
                                  ? (objPaymodes?.paymentAmount / 100).toFixed(2)
                                  : objPaymodes?.paymentAmount / 100 + '.00') : '0.00'}
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                {
                                  history?.transactionType === "debit" ? isFloat((history?.patientDepsoitBalanceBefore / 100) - (history?.transactionAmount / 100))
                                    ? ((history?.patientDepsoitBalanceBefore / 100) - (history?.transactionAmount / 100)).toFixed(2)
                                    : (history?.patientDepsoitBalanceBefore / 100) - (history?.transactionAmount / 100) + '.00'
                                    :
                                    isFloat((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100) - paymentSummary + objPaymodes?.paymentAmount / 100)
                                      ? ((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100) - paymentSummary + objPaymodes?.paymentAmount / 100).toFixed(2)
                                      : (history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100) - paymentSummary + objPaymodes?.paymentAmount / 100 + '.00'
                                }
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                {history?.refundReason ? history?.refundReason : "--"}
                              </td>
                              <td className="whitespace-nowrap cursor-pointer hover:text-black relative before:z-10 before:absolute before:left-4/5 before:-top-2 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible px-3 py-4 text-sm text-gray-500"
                                data-tip="Receipt"
                              >
                                {history?.transactionType === "credit" ||
                                  history?.transactionType === "patientDeposit" || history?.refundReason?.length ? <Printer type="submit"
                                    onClick={() => {
                                      window.open(
                                        `/print/depositPrintPdf?patientDepsoitHistoryId=${objPaymodes?.paymentDisplayId}`),
                                        localStorage.setItem(
                                          "patientDepsoitHistoryId",
                                          history?.patientDepsoitHistoryId
                                        )
                                    }}
                                  ></Printer> : null}

                              </td>
                            </tr>

                          )) :
                            <tr key={idx}>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                {mainserialNo = mainserialNo + 1}
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                {history?.transactionTypeRefId ? history?.transactionTypeRefId : (
                                  history?.transactionType === "credit" ?
                                    history?.paymentInfo?.map((pays: any, idx: any) => {
                                      return (idx === 0 ? pays?.paymentDisplayId : " , " + pays?.paymentDisplayId)
                                    }) : "--"
                                )}
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                {dateNew(history?.createdAt)}
                              </td>

                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                <p
                                  className={`${history?.transactionType === "credit" ||
                                    history?.transactionType === "patientDeposit"
                                    ? "text-center flex-shrink-0 px-2 py-0.5 text-green-800 text-sm font-medium bg-green-100 rounded-full"
                                    : "text-center flex-shrink-0 px-2 py-0.5 text-red-800 text-sm font-medium bg-red-100 rounded-full"
                                    }`}
                                >
                                  {history?.transactionType === "credit"
                                    ? history?.paymentInfo ? history?.paymentInfo?.map((objPays: any, idx: any) => (
                                      `${objPays?.paymentMethod === PAYMENT_MODES_RESPONSE?.DEPOSIT || objPays?.paymentMethod === 'Bill Credit' ? objPays?.paymentMethod : "Credited"}`
                                    )) : history?.refundInfo?.map((objPays: any, idx: any) => (
                                      `${objPays?.paymentMethod === PAYMENT_MODES_RESPONSE?.DEPOSIT || objPays?.paymentMethod === 'Bill Credit' ? objPays?.paymentMethod : "Debited"}`
                                    ))
                                    : history?.paymentInfo?.map((objPays: any, idx: any) => (
                                      `${objPays?.paymentMethod}`
                                    )
                                    )}
                                </p>
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                {(isFloat(history?.patientDepsoitBalanceBefore / 100)
                                  ? (history?.patientDepsoitBalanceBefore / 100).toFixed(2)
                                  : history?.patientDepsoitBalanceBefore / 100 + '.00')}
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 ">
                                {(history?.transactionType === "credit" ||
                                  history?.transactionType === "patientDeposit") ? (isFloat(history?.transactionAmount / 100)
                                    ? (history?.transactionAmount / 100).toFixed(2)
                                    : history?.transactionAmount / 100 + '.00') : '0.00'}
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                {history?.transactionType === "debit" ? (isFloat(history?.transactionAmount / 100)
                                  ? (history?.transactionAmount / 100).toFixed(2)
                                  : history?.transactionAmount / 100 + '.00') : '0.00'}
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">

                                {
                                  history?.transactionType === "debit" ? isFloat((history?.patientDepsoitBalanceBefore / 100) - (history?.transactionAmount / 100))
                                    ? ((history?.patientDepsoitBalanceBefore / 100) - (history?.transactionAmount / 100)).toFixed(2)
                                    : (history?.patientDepsoitBalanceBefore / 100) - (history?.transactionAmount / 100) + '.00'
                                    :
                                    isFloat((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100))
                                      ? ((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100)).toFixed(2)
                                      : (history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100) + '.00'
                                }
                              </td>
                              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                {history?.refundReason ? history?.refundReason : "--"}
                              </td>
                              <td className="whitespace-nowrap cursor-pointer hover:text-black relative before:z-10 before:absolute before:left-4/5 before:-top-2 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible px-3 py-4 text-sm text-gray-500"
                                data-tip="Receipt"
                              >
                                {history?.transactionType === "credit" ||
                                  history?.transactionType === "patientDeposit" || history?.refundReason?.length ? <Printer type="submit"
                                    onClick={() => {
                                      window.open(
                                        `/print/depositPrintPdf?patientDepsoitHistoryId=${history?.patientDepsoitHistoryId}`),
                                        localStorage.setItem(
                                          "patientDepsoitHistoryId",
                                          history?.patientDepsoitHistoryId
                                        )
                                    }}
                                  ></Printer> : null}

                              </td>
                            </tr>
                        )
                        )
                      ) : (
                        <div className="flex justify-content textcenter p-10">
                          <p>No Data Found</p>
                        </div>
                      )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default PatientDepositHistory;
function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}
