// import { Dialog, Transition } from "@headlessui/react";
// import { CheckIcon } from "@heroicons/react/outline";
// import { useRouter } from "next/router";
// import { Fragment, useEffect, useState } from "react";
// import { PREFERENCE_TYPES } from "../../constants";
// import { RefundTypes, TransactionSource } from "../../models/MedexOrder";
// import { useAppSelector } from "../../redux/hooks";
// import checkoutService from "../../services/checkout.service";
// import creditNoteService from "../../services/creditNote.service";
// import iamService from "../../services/iam.service";
// import patientDepositService from "../../services/patientDeposit.service";
// import Model from "../Billing/model";
// import AlertMesseages from "./AlertMesseages";
// import PatientDepositDialog from "./PatientDepositDialog";
// import PatientDepositHistory from "./PatientDepositHistory";
// // import sequence

// const PatientDeposit = ({ medexUser }: any) => {
//   const [patientDepositTransferAmount, setPatientDepositTransferAmount] =
//     useState<any>();
//   const [patientDepositData, setPatientDepositData] = useState<any>();
//   const [open, setOpen] = useState(false);
//   const [successMessage, setSuccessMessage] = useState("");
//   const [patientAppUserId, setPatientAppUserId] = useState<any>();
//   // const [loading, setLoading] = useState(false); // Not used
//   const [showAlert, setShowAlert] = useState(false);
//   const [alertMessage, setAlertMessage] = useState("");
//   const [depositLimit, setDepositLimit] = useState(0);
//   const [openDialogBox, setOpenDialogBox] = useState(false);
//   const [reason, setReason] = useState("");
//   const [refundAmount, setRefundAmount] = useState(0);
//   const [refundDetailsBank, setRefundDetailsBank] = useState<any>({
//     accountName: "",
//     accountNo: "",
//     ifsc: "",
//     bankName: "",
//     accountType: "",
//     refundMode: "",
//     refundRemarks: "",
//     paymentMode: "neft",
//     documents: [],
//   });
//   const [disableSubmitButton, setDisableSubmitButton] = useState(false)
//   const router = useRouter();
//   const [openModal, setOpenModal] = useState(false);
//   const loggedInUser: any = useAppSelector(
//     (state: any) => state.loggedInUserInfo
//   );
//   const [facilityInfo, setFacilityInfo] = useState<any>();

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

//   let getScopes: any = [];

//   getScopes = useAppSelector((state: any) => state?.preferences);

//   const amountValidationHandler = async (e: any) => {
//     var regex = /^[0-9]*$/;
//     let isValid = regex.test(e.target.value);
//     if (isValid) {
//       if (e.target.value != "") {
//         if (
//           Number(e.target.value) <= (depositLimit ? Number(depositLimit) : 0)
//         ) {
//           setPatientDepositTransferAmount(e.target.value);
//         } else {
//           setShowAlert(true);
//           setAlertMessage(
//             `Deposit Amount should not be greater than ${depositLimit ? depositLimit : 0
//             }`
//           );
//         }
//       } else {
//         setPatientDepositTransferAmount(e.target.value);
//       }
//     }
//   };
//   const refundAmountHandler = (e: any) => {
//     var regex = /^[0-9]*$/;
//     let isValid = regex.test(e.target.value);
//     if (isValid) {
//       if (e.target.value != "") {
//         if (
//           Number(e.target.value) <=
//           Number(patientDepositData?.totalBalance) / 100
//         ) {
//           setRefundAmount(e.target.value);
//         } else {
//           setShowAlert(true);
//           setAlertMessage(
//             "Refund Amount should not be greater than Total Balance"
//           );
//         }
//       } else {
//         setRefundAmount(e.target.value);
//       }
//     }
//   };
//   const patientDepositHandler = async () => {
//     setOpenModal(() => true);
//     if (medexUser?.appUserId) {
//       // const patientDeposit: any =
//       await patientDepositService
//         .getPatientDepositByAppUserDisplayId(medexUser?.appUserDisplayId)
//         .then((res: any) => {
//           setPatientDepositData(res?.data?.singlePatientDepositData);
//         });
//       setPatientAppUserId(medexUser?.appUserId);
//       let facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
//       const objFacility = await iamService
//         .getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken);
//       if (objFacility) {
//         setFacilityInfo(objFacility?.data?.facility);
//       } else {
//       }
//     }

//     if (getScopes?.length > 0) {
//       const scopesFromPreference = getScopes?.filter(
//         (AllScopes: any) =>
//           AllScopes?.preferenceType === PREFERENCE_TYPES?.DEPOSIT_LIMIT
//       );
//       setDepositLimit(() => scopesFromPreference?.[0]?.preferenceInfo?.limit);
//     }
//     setOpenModal(() => false);
//   };
//   const createPatientDepositHandler = async () => {
//     setOpenModal(() => true);
//     const patientDepositFilter: any = await patientDepositService
//       .getPatientDepositByAppUserId(medexUser?.appUserId)
//       .then((res: any) => { });
//     if (patientDepositFilter === null || patientDepositFilter === undefined) {
//       try {
//         // const patientAddress:any = medexUser?.appUserInfo?.address ? medexUser?.appUserInfo?.address
//         //     : medexUser?.appUserInfo?.temporaryAddress?.address
//         const createPatientDepositObj: any = {
//           clientId: loggedInUser?.clientId,
//           customerInfo: {
//             medexUID: medexUser?.medexUID,
//             appUserId: medexUser?.appUserId,
//             appUserDisplayId: medexUser?.appUserDisplayId,
//             fullName: medexUser?.appUserInfo?.fullName ? medexUser?.appUserInfo?.fullName : `${medexUser?.appUserInfo?.firstName} ${medexUser?.appUserInfo?.lastName}`,
//             age: medexUser?.appUserInfo?.age,
//             gender: medexUser?.appUserInfo?.gender,
//             email: medexUser?.appUserInfo?.email,
//             phone: Number(medexUser?.appUserInfo?.mobileNumber),
//             address: medexUser?.appUserInfo?.address ? medexUser?.appUserInfo?.address
//               : medexUser?.appUserInfo?.temporaryAddress?.address,
//             prismUHID: medexUser?.prismUHID,
//             dobInEpoch: medexUser?.appUserInfo?.dobInEpoch,
//             appUserInfo: medexUser?.appUserInfo,
//           },
//           refundInfo: {
//             accountName: "",
//             accountNo: "",
//             ifsc: "",
//             bankName: "",
//             refundRemarks: "",
//             accountType: "",
//             refundMode: "",
//             documents: [],
//           },
//           transactionType: "credit",
//           transactionAmount: 0,
//           facilityInfo: {
//             facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//             facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
//             facilityType: loggedInUser?.decodedTokenInfo?.facility?.facilityType,
//           },
//         };
//         await patientDepositService.createPatientDeposit(
//           createPatientDepositObj
//         );
//         setSuccessMessage("Deposit Created Succesfully");
//         setOpen(true);
//       } catch (error) {
//       }
//     }
//     setOpenModal(() => false);
//   };

//   const PatientDepositDetails = [
//     {
//       itemId: patientDepositData?.patientDepositId,
//       itemCode: patientDepositData?.patientDepositId,
//       mobile: medexUser?.appUserInfo?.mobileNumber,
//       email: medexUser?.appUserInfo?.email,
//       itemName: "recharge",
//       amountInPaise: Number(patientDepositTransferAmount) * 100,
//       price: Number(patientDepositTransferAmount),
//       netValue: Number(patientDepositTransferAmount),
//       quantity: 1,
//     },
//   ];

//   const paymentOrderCreate = {
//     clientId: medexUser?.appUserId,
//     facilityInfo: loggedInUser?.decodedTokenInfo?.facility,
//     transactionSource: TransactionSource?.PATIENT_DEPOSIT,
//     orderRefId: patientDepositData?.patientDepositId,
//     lineItems: PatientDepositDetails,
//     successCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/customer/${medexUser?.medexUID}`,
//     failureCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/customer/${medexUser?.medexUID}`,
//     webhookUrl: patientDepositService.successCallBackWebHook(),
//     customerInfo: {
//       appUserDisplayId: medexUser?.appUserDisplayId,
//       customerId: medexUser?.appUserId,
//       firstName: medexUser?.appUserInfo?.firstName,
//       lastName: medexUser?.appUserInfo?.lastName,
//       middleName: medexUser?.appUserInfo?.middleName,
//       age: medexUser?.appUserInfo?.dobInEpoch,
//       gender: medexUser?.appUserInfo?.gender,
//       address: medexUser?.appUserInfo?.temporaryAddress ? medexUser?.appUserInfo?.temporaryAddress : medexUser?.appUserInfo?.permanentAddress,
//       email: medexUser?.appUserInfo?.email,
//       phoneNumber: medexUser?.appUserInfo?.mobileNumber,
//     },
//     checkoutAmount: Number(patientDepositTransferAmount) * 100,
//     checkoutStatus: "initiated",
//     isAllowPartialPayment: false,
//     totalDisocuntAmount: 0,
//     totalGstAmount: 0,
//   };

//   const createPaymentOrder = async () => {
//     setOpenModal(() => true);
//     // setLoading(true); // Not used

//     checkoutService.paymentCheckoutCreate(paymentOrderCreate).then((res) => {
//       if (res?.data?.checkoutId) {
//         if (res?.data?.checkoutId) {
//           let razorpayLink = checkoutService.connectRazorpaygateway(
//             res?.data?.checkoutId,
//             medexUser?.appUserInfo?.mobileNumber,
//             medexUser?.appUserInfo?.email,
//             medexUser?.appUserId,
//             patientAppUserId,
//             "",
//             res?.data?.checkoutId
//           );
//           router.push(razorpayLink);
//         }
//       }
//     });
//     // setLoading(false); // Not used
//     setOpenModal(() => false);
//   };

//   const patientDepositRechargehandler = async () => {
//     if (patientDepositTransferAmount > 0) {
//       createPaymentOrder();
//     } else {
//       setShowAlert(true);
//       setAlertMessage("Add Money Before You Proceed For Checkout");
//     }
//   };
//   // Not used
//   // const routeHandler = () => {
//   //   Router.push({
//   //     pathname: "../billing/patientDepositHistory/",
//   //     query: { appUserId: medexUser?.appUserId },
//   //   });
//   // };
//   // Not used
//   // const patientDepsoitHistoryId = localStorage.getItem(
//   //   "patientDepsoitHistoryId"
//   // );

//   // Fetch deposit data once when we have appUserDisplayId; do not depend on `open` to avoid double API call when dialog opens
//   useEffect(() => {
//     if (!medexUser?.appUserDisplayId) return;
//     patientDepositHandler();
//   }, [medexUser?.appUserDisplayId]);

//   const resetFields = () => {
//     refundDetailsBank.accountName = "";
//     refundDetailsBank.accountNo = "";
//     refundDetailsBank.ifsc = "";
//     refundDetailsBank.bankName = "";
//     refundDetailsBank.accountType = "";
//     refundDetailsBank.refundMode = "";
//     refundDetailsBank.refundRemarks = "";
//     refundDetailsBank.documents = [];
//     setRefundDetailsBank(refundDetailsBank);
//     setReason("");
//     setRefundAmount(0);

//   }

//   const refundHandler = async () => {
//     setOpenModal(() => true);
//     if (refundAmount === 0) {
//       setShowAlert(true);
//       setAlertMessage("Refund Amount should be greater than zero");
//       setOpenModal(() => false);
//       return;
//     } else if (
//       reason != "" &&
//       Number(refundAmount) * 100 <= Number(patientDepositData?.totalBalance) &&
//       Number(refundAmount) > 0
//     ) {

//       patientDepositData.transactionAmount = Number(refundAmount) * 100;
//       patientDepositData.transactionType = "debit";
//       // patientDepositData.refundInfo = refundDetailsBank
//       patientDepositData.refundReason = reason;
//       // patientDepositData.paymentInfo = Payments;
//       patientDepositData.facilityInfo = loggedInUser?.facilityInfo;
//       setPatientDepositData(() => patientDepositData);

//       const creditNoteShema: any = {
//         invoiceId: "",
//         patientDepositId: patientDepositData?.patientDepositId,
//         clientId: patientDepositData?.clientId,
//         status: "initiated",
//         customerInfo: patientDepositData?.customerInfo,
//         facilityInfo: {
//           facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//           facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
//           facilityType: loggedInUser?.decodedTokenInfo?.facility?.facilityType,
//         },
//         lineItems: [],
//         totalAmount: Number(patientDepositData?.totalBalance) / 100,
//         creditAmount: Number(patientDepositData?.transactionAmount) / 100,
//         creditTo: {
//           name: patientDepositData?.customerInfo?.fullName,
//           address: patientDepositData?.customerInfo?.address,
//         },
//         templateInfo: { templateId: "", templateName: "" },
//         notes: patientDepositData?.refundReason,
//         employerInfo: medexUser?.employerInfo,
//         refundInfo: patientDepositData?.refundInfo,
//         transactionRequestedMode: patientDepositData?.refundInfo?.refundMode,
//         refundedInfo: [],
//         visitDisplayId: patientDepositData?.visitDisplayId
//       };
//       const objHoldFunds = await patientDepositService
//         ?.updateHoldFunds(patientDepositData);
//       if (objHoldFunds?.data?.ahllPatientDeposit === "No sufficient funds available....!") {
//         setShowAlert(true);
//         setAlertMessage(objHoldFunds?.data?.ahllPatientDeposit);
//         setOpenModal(() => false);
//         return;
//       }
//       else {
//         await creditNoteService
//           .createCreditNote(creditNoteShema)
//           .then((res) => { }
//           );
//       }
//       setOpenDialogBox(false);
//       patientDepositHandler();
//       resetFields()
//       setShowAlert(true);
//       setAlertMessage("Refund initiated successfully!");
//     } else {
//       setShowAlert(true);
//       setAlertMessage("Please enter all details accordingly");
//     }
//     setOpenModal(() => false);
//   };

//   const initiateRefund = () => {
//     setOpenDialogBox(true)
//     refundDetailsBank.refundMode = RefundTypes?.REFUNDABLE
//     setRefundDetailsBank(refundDetailsBank)
//     setDisableSubmitButton(false);
//   }

//   return (
//     <>
//       <Model onClose={() => setOpenModal(false)} show={openModal} />
//       <div>
//         {medexUser?.deactivatedInfo ? null : (
//           <div className=" flex">
//             {patientDepositData !== null ? (
//               <div className="flex w-full justify-between">
//                 <div className="flex">
//                   <section className="bg-white shadow overflow-hidden sm:rounded-lg p-5 mt-3 w-80 mr-3 ml-2">
//                     <div className="grid grid-cols-1 my-2">
//                       <div className="flex  ">
//                         <div className="flex mx-1">
//                           <p className="mr-2 self-center">Deposit Balance :</p>
//                           <p className="self-center font-bold">
//                             {isFloat(patientDepositData?.totalBalance / 100)
//                               ? Number(patientDepositData?.totalBalance / 100).toFixed(2)
//                               : patientDepositData?.totalBalance / 100 + '.00'}
//                           </p>
//                         </div>
//                       </div>
//                       {Number(patientDepositData?.holdFunds / 100) > 0 ? (
//                         <div className="flex mx-1">
//                           <p className="mr-2 self-center">Hold Funds :</p>
//                           <p className="self-center font-bold">
//                             {patientDepositData?.holdFunds / 100}
//                           </p>
//                         </div>
//                       ) : null}
//                     </div>
//                   </section>

//                   <div className="flex">
//                     {oneHubUserPreferences?.preferenceInfo.deposits
//                       .isDepositsActionsEnable.config
//                       .isDepositsCheckoutEnable ? (
//                       <section className="bg-white shadow overflow-hidden sm:rounded-lg p-5 mt-3 w-[25rem] flex">
//                         <div className="grid grid-cols-1 ">
//                           <div className="flex ">
//                             <input
//                               type="number"
//                               name="amount"
//                               value={patientDepositTransferAmount}
//                               id="amount"
//                               min="0"
//                               max={depositLimit}
//                               maxLength={8}
//                               onChange={(e) => amountValidationHandler(e)}
//                               className="shadow-sm mr-3 focus:ring-indigo-500 focus:border-indigo-500 block w-[14rem] sm:text-sm border-gray-300 rounded-md"
//                               placeholder="Amount"
//                             />
//                           </div>
//                         </div>
//                         <div className="flex items-center">
//                           <button
//                             onClick={patientDepositRechargehandler}
//                             disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
//                             type="button"
//                             className="ml-2 text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
//                           >
//                             Add Money
//                           </button>
//                         </div>
//                       </section>
//                     ) : null}
//                     {patientDepositData?.totalBalance > 0 ? (
//                       <div className="pt-2 mt-6">
//                         <button
//                           type="button"
//                           disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
//                           onClick={() => initiateRefund()}
//                           className="ml-2 text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
//                         >
//                           Refund
//                         </button>
//                       </div>
//                     ) : null}
//                   </div>
//                 </div>
//               </div>
//             ) : (
//               <div className=" mt-2  ml-4 pl-2">
//                 {/*<p className="my-2 text-gray-500">User Don't Have A deposit. Want To Create One ?</p>*/}
//                 <button
//                   onClick={createPatientDepositHandler}
//                   disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
//                   type="button"
//                   className="ml-2 inline-flex items-center px-3 py-3 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//                 >
//                   Create Patient Deposit
//                 </button>
//               </div>
//             )}
//           </div>
//         )}

//         <Transition.Root show={open} as={Fragment}>
//           <Dialog as="div" className="relative z-10" onClose={setOpen}>
//             <Transition.Child
//               as={Fragment}
//               enter="ease-out duration-300"
//               enterFrom="opacity-0"
//               enterTo="opacity-100"
//               leave="ease-in duration-200"
//               leaveFrom="opacity-100"
//               leaveTo="opacity-0"
//             >
//               <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
//             </Transition.Child>

//             <div className="fixed z-10 inset-0 overflow-y-auto">
//               <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
//                 <Transition.Child
//                   as={Fragment}
//                   enter="ease-out duration-300"
//                   enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//                   enterTo="opacity-100 translate-y-0 sm:scale-100"
//                   leave="ease-in duration-200"
//                   leaveFrom="opacity-100 translate-y-0 sm:scale-100"
//                   leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//                 >
//                   <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-sm sm:w-full sm:p-6">
//                     <div>
//                       <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
//                         <CheckIcon
//                           className="h-6 w-6 text-green-600"
//                           aria-hidden="true"
//                         />
//                       </div>
//                       <div className="mt-3 text-center sm:mt-5">
//                         <Dialog.Title
//                           as="h3"
//                           className="text-lg leading-6 font-medium text-gray-900"
//                         >
//                           {successMessage}
//                         </Dialog.Title>
//                         {successMessage === "Payment Success!" ? (
//                           <div className="mt-2 flex text-center justify-center">
//                             <p className="text-sm text-gray-500">
//                               Transferred Amount :{" "}
//                               {patientDepositTransferAmount}
//                             </p>
//                           </div>
//                         ) : (
//                           ""
//                         )}
//                       </div>
//                     </div>
//                     <div className="mt-5 sm:mt-6">
//                       <button
//                         type="button"
//                         className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
//                         onClick={async () => {
//                           setOpen(false);
//                           // Keep data in sync after modal close if creation completed in background.
//                           await patientDepositHandler();
//                         }}
//                       >
//                         Close
//                       </button>
//                     </div>
//                   </Dialog.Panel>
//                 </Transition.Child>
//               </div>
//             </div>
//           </Dialog>
//         </Transition.Root>

//         <PatientDepositHistory
//           appUserId={medexUser?.appUserId}
//           patientDepositData={patientDepositData}
//         />

//         <AlertMesseages
//           open={showAlert}
//           setOpen={setShowAlert}
//           message={alertMessage}
//         />
//         <PatientDepositDialog
//           openDialogBox={openDialogBox}
//           setOpenDialogBox={setOpenDialogBox}
//           reason={reason}
//           setReason={setReason}
//           patientDepositData={patientDepositData}
//           setPatientDepositData={setPatientDepositData}
//           refundAmount={refundAmount}
//           setRefundAmount={setRefundAmount}
//           refundAmountHandler={refundAmountHandler}
//           refundHandler={refundHandler}
//           refundDetailsBank={refundDetailsBank}
//           setRefundDetailsBank={setRefundDetailsBank}
//           setDisableSubmitButton={setDisableSubmitButton}
//           disableSubmitButton={disableSubmitButton}
//         />
//       </div>
//     </>
//   );
// };
// export default PatientDeposit;

// function isFloat(num: number) {
//   return typeof num === "number" && !Number.isInteger(num)
// }


import { Dialog, Transition } from "@headlessui/react";
import { CheckIcon } from "@heroicons/react/outline";
import { useRouter } from "next/router";
import { Fragment, useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import { RefundTypes, TransactionSource } from "../../models/MedexOrder";
import { useAppSelector } from "../../redux/hooks";
import checkoutService from "../../services/checkout.service";
import creditNoteService from "../../services/creditNote.service";
import iamService from "../../services/iam.service";
import patientDepositService from "../../services/patientDeposit.service";
import Model from "../Billing/model";
import AlertMesseages from "./AlertMesseages";
import PatientDepositDialog from "./PatientDepositDialog";
import PatientDepositHistory from "./PatientDepositHistory";
// import sequence

const PatientDeposit = ({ medexUser }: any) => {
  const [patientDepositTransferAmount, setPatientDepositTransferAmount] =
    useState<any>();
  const [patientDepositData, setPatientDepositData] = useState<any>();
  const [open, setOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [patientAppUserId, setPatientAppUserId] = useState<any>();
  // const [loading, setLoading] = useState(false); // Not used
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [depositLimit, setDepositLimit] = useState(0);
  const [openDialogBox, setOpenDialogBox] = useState(false);
  const [reason, setReason] = useState("");
  const [refundAmount, setRefundAmount] = useState(0);
  const [refundDetailsBank, setRefundDetailsBank] = useState<any>({
    accountName: "",
    accountNo: "",
    ifsc: "",
    bankName: "",
    accountType: "",
    refundMode: "",
    refundRemarks: "",
    paymentMode: "neft",
    documents: [],
  });
  const [disableSubmitButton, setDisableSubmitButton] = useState(false)
  const router = useRouter();
  const [openModal, setOpenModal] = useState(false);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [facilityInfo, setFacilityInfo] = useState<any>();

  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }

  }, [userPreferences]);

  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);

  const amountValidationHandler = async (e: any) => {
    var regex = /^[0-9]*$/;
    let isValid = regex.test(e.target.value);
    if (isValid) {
      if (e.target.value != "") {
        if (
          Number(e.target.value) <= (depositLimit ? Number(depositLimit) : 0)
        ) {
          setPatientDepositTransferAmount(e.target.value);
        } else {
          setShowAlert(true);
          setAlertMessage(
            `Deposit Amount should not be greater than ${depositLimit ? depositLimit : 0
            }`
          );
        }
      } else {
        setPatientDepositTransferAmount(e.target.value);
      }
    }
  };
  const refundAmountHandler = (e: any) => {
    var regex = /^[0-9]*$/;
    let isValid = regex.test(e.target.value);
    if (isValid) {
      if (e.target.value != "") {
        if (
          Number(e.target.value) <=
          Number(patientDepositData?.totalBalance) / 100
        ) {
          setRefundAmount(e.target.value);
        } else {
          setShowAlert(true);
          setAlertMessage(
            "Refund Amount should not be greater than Total Balance"
          );
        }
      } else {
        setRefundAmount(e.target.value);
      }
    }
  };
  const patientDepositHandler = async () => {
    setOpenModal(() => true);
    if (medexUser?.appUserId) {
      // const patientDeposit: any =
      await patientDepositService
        .getPatientDepositByAppUserDisplayId(medexUser?.appUserDisplayId)
        .then((res: any) => {
          setPatientDepositData(res?.data?.singlePatientDepositData);
        });
      setPatientAppUserId(medexUser?.appUserId);
      let facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
      const objFacility = await iamService
        .getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken);
      if (objFacility) {
        setFacilityInfo(objFacility?.data?.facility);
      } else {
      }
    }

    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.DEPOSIT_LIMIT
      );
      setDepositLimit(() => scopesFromPreference?.[0]?.preferenceInfo?.limit);
    }
    setOpenModal(() => false);
  };
  const createPatientDepositHandler = async () => {
    setOpenModal(() => true);
    const patientDepositFilter: any = await patientDepositService
      .getPatientDepositByAppUserId(medexUser?.appUserId)
      .then((res: any) => { });
    if (patientDepositFilter === null || patientDepositFilter === undefined) {
      try {
        // const patientAddress:any = medexUser?.appUserInfo?.address ? medexUser?.appUserInfo?.address
        //     : medexUser?.appUserInfo?.temporaryAddress?.address
        const createPatientDepositObj: any = {
          clientId: loggedInUser?.clientId,
          customerInfo: {
            medexUID: medexUser?.medexUID,
            appUserId: medexUser?.appUserId,
            appUserDisplayId: medexUser?.appUserDisplayId,
            fullName: medexUser?.appUserInfo?.fullName ? medexUser?.appUserInfo?.fullName : `${medexUser?.appUserInfo?.firstName} ${medexUser?.appUserInfo?.lastName}`,
            age: medexUser?.appUserInfo?.age,
            gender: medexUser?.appUserInfo?.gender,
            email: medexUser?.appUserInfo?.email,
            phone: Number(medexUser?.appUserInfo?.mobileNumber),
            address: medexUser?.appUserInfo?.address ? medexUser?.appUserInfo?.address
              : medexUser?.appUserInfo?.temporaryAddress?.address,
            prismUHID: medexUser?.prismUHID,
            dobInEpoch: medexUser?.appUserInfo?.dobInEpoch,
            appUserInfo: medexUser?.appUserInfo,
          },
          refundInfo: {
            accountName: "",
            accountNo: "",
            ifsc: "",
            bankName: "",
            refundRemarks: "",
            accountType: "",
            refundMode: "",
            documents: [],
          },
          transactionType: "credit",
          transactionAmount: 0,
          facilityInfo: {
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
            facilityType: loggedInUser?.decodedTokenInfo?.facility?.facilityType,
          },
        };
        await patientDepositService.createPatientDeposit(
          createPatientDepositObj
        );
        setSuccessMessage("Deposit Created Succesfully");
        setOpen(true);
      } catch (error) {
      }
    }
    setOpenModal(() => false);
  };

  const PatientDepositDetails = [
    {
      itemId: patientDepositData?.patientDepositId,
      itemCode: patientDepositData?.patientDepositId,
      mobile: medexUser?.appUserInfo?.mobileNumber,
      email: medexUser?.appUserInfo?.email,
      itemName: "recharge",
      amountInPaise: Number(patientDepositTransferAmount) * 100,
      price: Number(patientDepositTransferAmount),
      netValue: Number(patientDepositTransferAmount),
      quantity: 1,
    },
  ];

  const paymentOrderCreate = {
    clientId: medexUser?.appUserId,
    facilityInfo: loggedInUser?.decodedTokenInfo?.facility,
    transactionSource: TransactionSource?.PATIENT_DEPOSIT,
    orderRefId: patientDepositData?.patientDepositId,
    lineItems: PatientDepositDetails,
    successCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/customer/${medexUser?.medexUID}`,
    failureCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/customer/${medexUser?.medexUID}`,
    webhookUrl: patientDepositService.successCallBackWebHook(),
    customerInfo: {
      appUserDisplayId: medexUser?.appUserDisplayId,
      customerId: medexUser?.appUserId,
      firstName: medexUser?.appUserInfo?.firstName,
      lastName: medexUser?.appUserInfo?.lastName,
      middleName: medexUser?.appUserInfo?.middleName,
      age: medexUser?.appUserInfo?.dobInEpoch,
      gender: medexUser?.appUserInfo?.gender,
      address: medexUser?.appUserInfo?.temporaryAddress ? medexUser?.appUserInfo?.temporaryAddress : medexUser?.appUserInfo?.permanentAddress,
      email: medexUser?.appUserInfo?.email,
      phoneNumber: medexUser?.appUserInfo?.mobileNumber,
    },
    checkoutAmount: Number(patientDepositTransferAmount) * 100,
    checkoutStatus: "initiated",
    isAllowPartialPayment: false,
    totalDisocuntAmount: 0,
    totalGstAmount: 0,
  };

  const createPaymentOrder = async () => {
    setOpenModal(() => true);
    // setLoading(true); // Not used

    checkoutService.paymentCheckoutCreate(paymentOrderCreate).then((res) => {
      if (res?.data?.checkoutId) {
        if (res?.data?.checkoutId) {
          let razorpayLink = checkoutService.connectRazorpaygateway(
            res?.data?.checkoutId,
            medexUser?.appUserInfo?.mobileNumber,
            medexUser?.appUserInfo?.email,
            medexUser?.appUserId,
            patientAppUserId,
            "",
            res?.data?.checkoutId
          );
          router.push(razorpayLink);
        }
      }
    });
    // setLoading(false); // Not used
    setOpenModal(() => false);
  };

  const patientDepositRechargehandler = async () => {
    if (patientDepositTransferAmount > 0) {
      createPaymentOrder();
    } else {
      setShowAlert(true);
      setAlertMessage("Add Money Before You Proceed For Checkout");
    }
  };
  // Not used
  // const routeHandler = () => {
  //   Router.push({
  //     pathname: "../billing/patientDepositHistory/",
  //     query: { appUserId: medexUser?.appUserId },
  //   });
  // };
  // Not used
  // const patientDepsoitHistoryId = localStorage.getItem(
  //   "patientDepsoitHistoryId"
  // );

  // Fetch deposit data once when we have appUserDisplayId; do not depend on `open` to avoid double API call when dialog opens
  useEffect(() => {
    if (!medexUser?.appUserDisplayId) return;
    patientDepositHandler();
  }, [medexUser?.appUserDisplayId]);

  const resetFields = () => {
    refundDetailsBank.accountName = "";
    refundDetailsBank.accountNo = "";
    refundDetailsBank.ifsc = "";
    refundDetailsBank.bankName = "";
    refundDetailsBank.accountType = "";
    refundDetailsBank.refundMode = "";
    refundDetailsBank.refundRemarks = "";
    refundDetailsBank.documents = [];
    setRefundDetailsBank(refundDetailsBank);
    setReason("");
    setRefundAmount(0);

  }

  const refundHandler = async () => {
    setOpenModal(() => true);
    if (refundAmount === 0) {
      setShowAlert(true);
      setAlertMessage("Refund Amount should be greater than zero");
      setOpenModal(() => false);
      return;
    } else if (
      reason != "" &&
      Number(refundAmount) * 100 <= Number(patientDepositData?.totalBalance) &&
      Number(refundAmount) > 0
    ) {

      patientDepositData.transactionAmount = Number(refundAmount) * 100;
      patientDepositData.transactionType = "debit";
      // patientDepositData.refundInfo = refundDetailsBank
      patientDepositData.refundReason = reason;
      // patientDepositData.paymentInfo = Payments;
      patientDepositData.facilityInfo = loggedInUser?.facilityInfo;
      setPatientDepositData(() => patientDepositData);

      const creditNoteShema: any = {
        invoiceId: "",
        patientDepositId: patientDepositData?.patientDepositId,
        clientId: patientDepositData?.clientId,
        status: "initiated",
        customerInfo: patientDepositData?.customerInfo,
        facilityInfo: {
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
          facilityType: loggedInUser?.decodedTokenInfo?.facility?.facilityType,
        },
        lineItems: [],
        totalAmount: Number(patientDepositData?.totalBalance) / 100,
        creditAmount: Number(patientDepositData?.transactionAmount) / 100,
        creditTo: {
          name: patientDepositData?.customerInfo?.fullName,
          address: patientDepositData?.customerInfo?.address,
        },
        templateInfo: { templateId: "", templateName: "" },
        notes: patientDepositData?.refundReason,
        employerInfo: medexUser?.employerInfo,
        refundInfo: patientDepositData?.refundInfo,
        transactionRequestedMode: patientDepositData?.refundInfo?.refundMode,
        refundedInfo: [],
        visitDisplayId: patientDepositData?.visitDisplayId
      };
      const objHoldFunds = await patientDepositService
        ?.updateHoldFunds(patientDepositData);
      if (objHoldFunds?.data?.ahllPatientDeposit === "No sufficient funds available....!") {
        setShowAlert(true);
        setAlertMessage(objHoldFunds?.data?.ahllPatientDeposit);
        setOpenModal(() => false);
        return;
      }
      else {
        await creditNoteService
          .createCreditNote(creditNoteShema)
          .then((res) => { }
          );
      }
      setOpenDialogBox(false);
      patientDepositHandler();
      resetFields()
      setShowAlert(true);
      setAlertMessage("Refund initiated successfully!");
    } else {
      setShowAlert(true);
      setAlertMessage("Please enter all details accordingly");
    }
    setOpenModal(() => false);
  };

  const initiateRefund = () => {
    setOpenDialogBox(true)
    refundDetailsBank.refundMode = RefundTypes?.REFUNDABLE
    setRefundDetailsBank(refundDetailsBank)
    setDisableSubmitButton(false);
  }

  return (
    <>
      <Model onClose={() => setOpenModal(false)} show={openModal} />
      <div>
        {medexUser?.deactivatedInfo ? null : (
          <div className=" flex">
            {patientDepositData !== null ? (
              <div className="flex w-full justify-between">
                <div className="flex">
                  <section className="bg-white shadow overflow-hidden sm:rounded-lg p-5 mt-3 w-80 mr-3 ml-2">
                    <div className="grid grid-cols-1 my-2">
                      <div className="flex  ">
                        <div className="flex mx-1">
                          <p className="mr-2 self-center">Deposit Balance :</p>
                          <p className="self-center font-bold">
                            {isFloat(patientDepositData?.totalBalance / 100)
                              ? Number(patientDepositData?.totalBalance / 100).toFixed(2)
                              : patientDepositData?.totalBalance / 100 + '.00'}
                          </p>
                        </div>
                      </div>
                      {Number(patientDepositData?.holdFunds / 100) > 0 ? (
                        <div className="flex mx-1">
                          <p className="mr-2 self-center">Hold Funds :</p>
                          <p className="self-center font-bold">
                            {patientDepositData?.holdFunds / 100}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </section>

                  <div className="flex">
                    {oneHubUserPreferences?.preferenceInfo.deposits
                      .isDepositsActionsEnable.config
                      .isDepositsCheckoutEnable ? (
                      <section className="bg-white shadow overflow-hidden sm:rounded-lg p-5 mt-3 w-[25rem] flex">
                        <div className="grid grid-cols-1 ">
                          <div className="flex ">
                            <input
                              type="number"
                              name="amount"
                              value={patientDepositTransferAmount}
                              id="amount"
                              min="0"
                              max={depositLimit}
                              maxLength={8}
                              onChange={(e) => amountValidationHandler(e)}
                              className="shadow-sm mr-3 focus:ring-indigo-500 focus:border-indigo-500 block w-[14rem] sm:text-sm border-gray-300 rounded-md"
                              placeholder="Amount"
                            />
                          </div>
                        </div>
                        <div className="flex items-center">
                          <button
                            onClick={patientDepositRechargehandler}
                            disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                            type="button"
                            className="ml-2 text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                          >
                            Add Money
                          </button>
                        </div>
                      </section>
                    ) : null}
                    {patientDepositData?.totalBalance > 0 ? (
                      <div className="pt-2 mt-6">
                        <button
                          type="button"
                          disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                          onClick={() => initiateRefund()}
                          className="ml-2 text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                        >
                          Refund
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : (
              <div className=" mt-2  ml-4 pl-2">
                {/*<p className="my-2 text-gray-500">User Don't Have A deposit. Want To Create One ?</p>*/}
                <button
                  onClick={createPatientDepositHandler}
                  disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                  type="button"
                  className="ml-2 inline-flex items-center px-3 py-3 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Create Patient Deposit
                </button>
              </div>
            )}
          </div>
        )}

        <Transition.Root show={open} as={Fragment}>
          <Dialog as="div" className="relative z-10" onClose={setOpen}>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            </Transition.Child>

            <div className="fixed z-10 inset-0 overflow-y-auto">
              <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
                <Transition.Child
                  as={Fragment}
                  enter="ease-out duration-300"
                  enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                  enterTo="opacity-100 translate-y-0 sm:scale-100"
                  leave="ease-in duration-200"
                  leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                  leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                >
                  <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-sm sm:w-full sm:p-6">
                    <div>
                      <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                        <CheckIcon
                          className="h-6 w-6 text-green-600"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="mt-3 text-center sm:mt-5">
                        <Dialog.Title
                          as="h3"
                          className="text-lg leading-6 font-medium text-gray-900"
                        >
                          {successMessage}
                        </Dialog.Title>
                        {successMessage === "Payment Success!" ? (
                          <div className="mt-2 flex text-center justify-center">
                            <p className="text-sm text-gray-500">
                              Transferred Amount :{" "}
                              {patientDepositTransferAmount}
                            </p>
                          </div>
                        ) : (
                          ""
                        )}
                      </div>
                    </div>
                    <div className="mt-5 sm:mt-6">
                      <button
                        type="button"
                        className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                        onClick={async () => {
                          setOpen(false);
                          // Keep data in sync after modal close if creation completed in background.
                          await patientDepositHandler();
                        }}
                      >
                        Close
                      </button>
                    </div>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </Dialog>
        </Transition.Root>

        <PatientDepositHistory
          appUserId={medexUser?.appUserId}
          patientDepositData={patientDepositData}
        />

        <AlertMesseages
          open={showAlert}
          setOpen={setShowAlert}
          message={alertMessage}
        />
        <PatientDepositDialog
          openDialogBox={openDialogBox}
          setOpenDialogBox={setOpenDialogBox}
          reason={reason}
          setReason={setReason}
          patientDepositData={patientDepositData}
          setPatientDepositData={setPatientDepositData}
          refundAmount={refundAmount}
          setRefundAmount={setRefundAmount}
          refundAmountHandler={refundAmountHandler}
          refundHandler={refundHandler}
          refundDetailsBank={refundDetailsBank}
          setRefundDetailsBank={setRefundDetailsBank}
          setDisableSubmitButton={setDisableSubmitButton}
          disableSubmitButton={disableSubmitButton}
        />
      </div>
    </>
  );
};
export default PatientDeposit;

function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}