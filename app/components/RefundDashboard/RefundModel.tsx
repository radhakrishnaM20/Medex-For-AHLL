import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import creditNoteService from "../../services/creditNote.service";
import { useRouter } from 'next/router';
import { dateNew } from "../Billing/ReUsableFunctions";
import Router from "next/router";
import ordersService from "../../services/orders.service";
import AlertMesseages from "../Billing/AlertMesseages";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { useForm, Controller } from "react-hook-form";
import depositservice from "../../services/deposit.service";
import DailogBox from "../Billing/DailogBox";
import patientDepositService from "../../services/patientDeposit.service";
import moment from "moment";
import Slider from "./slider"


const RefundModel = ({

}: any) => {
  const router = useRouter();
  const { authToken }: any = useRouter().query;
  console.log("authToken", authToken)
  // const orderId: any = router.query.orderId;
  const depositId: any = router.query.depositId
  const creditNoteId: any = router.query.creditNoteId
  const {
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm();
  const [customerDetails, setCusomerDetails] = useState<any>()
  const [creditNoteAPIData, setCreditNodeAPIData] = useState<any>()
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [route, setRoute] = useState("");
  const exchangeToken = localStorage.getItem("exchangeToken");

  const [getRefundAmountForCombinePaymentMode, setRefundAmountForCombinePaymentMode] = useState<any>(0)
  const [getRefundAmountForLoyaltyPoint, setRefundAmountForLoyaltyPoint] = useState<any>(0)
  const [getRefundAmountForDeposit, setRefundAmountForDeposit] = useState<any>(0)

  const [show, setShow] = useState(false);


  const [transactionIdForCombinePaymentMode, setTransactionIdForCombinePaymentMode] = useState<any>()
  const [transactionIdForloyaltyPoint, setTransactionIdForloyaltyPoint] = useState<any>()
  const [transactionIdForDeposit, setTransactionIdForDeposit] = useState<any>()

  const [remarkForCombinePaymentMode, setRemarkCombinePaymentMode] = useState<any>()
  const [remarkForLoyaltyPoint, setRemarkLoyaltyPoint] = useState<any>()
  const [remarkForDeposit, setRemarkDeposit] = useState<any>()

  const [refundDateForCombinePayementMode, setRefundDateForCombinePayementMode] = useState<any>()
  const [refundDateForLoyaltyPoint, setRefundDateForLoyaltyPoint] = useState<any>()
  const [refundDateForDeposit, setRefundDateForDeposit] = useState<any>()


  const [defaultValue, setDefaultValue] = useState<any>();

  const [paymentDetails, setPaymentDetails] = useState<any>([])
  const [refundedInfoData, setRefundedInfoData] = useState<any>()
  const [paymentMethod, setPayementMethod] = useState<any>()
  const [accountDetails, setAccountDetails] = useState<any>()
  const [refundMode, setRefundMode] = useState<any>()
  const [alertMessage, setAlertMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [patientDepositData, setPatientDepositData] = useState<any>([])
  const [openDialog, setOpenDialog] = useState(false);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [isCombinedPaymentDone, setIsCombinedPaymentDone] = useState(false)
  console.log("loggedInUser", loggedInUser?.facilities?.[0]?.facilityId)

  let deduction = 0;
  let updatedRefundedAmount = 0;
  console.log(customerDetails, 'customerDetails of error')

  const getCreditNodeData = async () => {
    let getCreditNoteData: any
    getCreditNoteData =
      await creditNoteService.getCreditNoteByCreditNoteId(
        router.query.creditNoteId,
        authToken
      ).then(async (res: any) => {
        console.log(res?.data?.CreditNote, "getCreditNoteData12122121");
        setCreditNodeAPIData(() => res?.data?.CreditNote);
        setCusomerDetails(() => res?.data?.CreditNote?.customerInfo);
        setAccountDetails(() => res?.data?.CreditNote?.refundInfo);

        getDataForOrderIdORDepositId(res?.data?.CreditNote)
        const refundedInfo = res?.data?.CreditNote?.refundedInfo?.flatMap((innerArray: any) => innerArray);
        console.log("refundedInfo", refundedInfo)
        setRefundedInfoData(refundedInfo);

        // if (res?.data?.CreditNote?.patientDepositId) {
        //   const patientDepositHistoryData =
        //     await patientDepositService.getPatientDepositHistoryByAppUserId(
        //       res?.data?.CreditNote?.customerInfo?.appUserId
        //     );
        //   console.log("patientDepositHistoryData", patientDepositHistoryData?.data?.getHistory?.[0]?.paymentInfo)
        // }

      });

  }

  console.log(patientDepositData, "patientDepositData")

  const getDataForOrderIdORDepositId = async (data: any) => {
    let medexOrder: any
    console.log(data, 'datadatadata')

    if (data?.orderId) {

      medexOrder = await ordersService.getOrderByOrderId(
        data?.orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      )
      console.log("order details from api", medexOrder?.data?.order)
      setPaymentDetails(() => medexOrder?.data?.order?.payments)
      const paymentDoneWithoutLoyaltyAndDeposit = medexOrder?.data?.order?.payments?.filter((item: any) => {
        if (item.paymentMethod !== "medex_patientDeposit" && item.paymentMethod !== "apollo_loyalty_points") {
          return item
        }
      })
      console.log("paymentDoneWithoutLoyaltyAndDeposit", paymentDoneWithoutLoyaltyAndDeposit)
      if (paymentDoneWithoutLoyaltyAndDeposit?.length) {
        setIsCombinedPaymentDone(true)
      }

    }
    else if (data?.patientDepositId) {

      console.log("inside patient deposit", patientDepositData)
      medexOrder =
        await patientDepositService.getPatientDepositHistoryByAppUserId(
          data?.customerInfo?.appUserId
        );

      console.log("getAllDepositHistoryData", data)
      setPaymentDetails(() => medexOrder?.data?.getHistory?.[0]?.paymentInfo)
      const paymentDoneWithoutLoyaltyAndDeposit = medexOrder?.data?.getHistory?.[0]?.paymentInfo?.filter((item: any) => {
        if (item.paymentMethod !== "medex_patientDeposit" && item.paymentMethod !== "apollo_loyalty_points") {
          return item
        }
      })
      console.log(paymentDoneWithoutLoyaltyAndDeposit, 'paymentDoneWithoutLoyaltyAndDeposit')
      if (paymentDoneWithoutLoyaltyAndDeposit?.length) {
        setIsCombinedPaymentDone(true)
      }

      let patientDepositUpdatedSchema = {
        // "totalBalance": patientDepositData?.totalBalance - creditNoteAPIData?.totalAmount,
        "transactionAmount": (Number(data?.creditAmount)),
        "transactionType": "debit",
        "holdFunds": (Number(patientDepositData?.holdFunds) - Number(data?.creditAmount)) > 0 ? patientDepositData?.holdFunds - creditNoteAPIData?.creditAmount : 0
      }

      let updatedFundAmount = await patientDepositService.createPatientDeposit(
        patientDepositUpdatedSchema
      );

      console.log("patientDeposit2222", patientDepositUpdatedSchema)
      console.log("patientDeposit3333", updatedFundAmount)


    }
    else {

      setPaymentDetails([])
      medexOrder = await depositservice
        .depositHistoryByDepositId(
          data?.depositId
        )
        .then((res) => res.data?.depositData);
      setPaymentDetails(() => medexOrder[0]?.payments)
      console.log(data?.depositId, medexOrder, 'data?.depositId')

      const paymentDoneWithoutLoyaltyAndDeposit = medexOrder[0]?.payments?.filter((item: any) => {
        if (item.paymentMethod !== "medex_patientDeposit" && item.paymentMethod !== "apollo_loyalty_points") {
          return item
        }
      })
      if (paymentDoneWithoutLoyaltyAndDeposit?.length) {
        setIsCombinedPaymentDone(true)
      }
    }

  }

  const UpdatedPatientDepositData = () => {
    patientDepositData?.map((ele: any) => {
      let patientDepositUpdatedSchema = {
        "patientDepositId": ele?.patientDepositId,
        "customerInfo": creditNoteAPIData?.customerInfo,
        "metaInfo": creditNoteAPIData?.metaInfo,
        "totalBalance": creditNoteAPIData?.totalAmount,
        "transactionAmount": creditNoteAPIData?.creditAmount,
        "transactionType": "DEBIT",
      }
      console.log("patientDepositUpdatedSchema", patientDepositUpdatedSchema)
    })
  }


  function isFloat(num: number) {
    return typeof num === "number" && !Number.isInteger(num)
  }

  updatedRefundedAmount = creditNoteAPIData?.refundedInfo ? creditNoteAPIData?.refundedInfo.map((item: any) => parseInt(item.refundedAmount)).reduce((total: any, amount: any) => { return total + amount }) : 0;

  useEffect(() => {
    getCreditNodeData();


  }, [router?.query?.creditNoteId])




  const getAgeFromEpoch = (dob: any) => {
    var currentDate = new Date(dob);
    if (dob == null || dob == "") {
      return false;
    } else {
      var diffYears = currentDate.getFullYear();
      var diffMonths = currentDate.getMonth();
      var diffDays = currentDate.getDate();

      var now = new Date();
      var currentYear = now.getFullYear();
      var currentMonth = now.getMonth();
      var currentDay = now.getDate();

      let yearAge = currentYear - diffYears;

      if (currentMonth >= diffMonths) var monthAge = currentMonth - diffMonths;
      else {
        yearAge--;
        var monthAge = 12 + currentMonth - diffMonths;
      }

      if (currentDay >= diffDays) var dateAge = currentDay - diffDays;
      else {
        monthAge--;
        var dateAge = 31 + currentDay - diffDays;

        if (monthAge < 0) {
          yearAge--;
        }
      }
      let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${monthAge == -1 ? 11 : monthAge
        }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
      return age;
    }
  };


  const handleTransactionIdForDeposit = (e: any) => {
    setTransactionIdForDeposit(e.target.value)
    console.log("eeee", e.target.value)
  }

  const handleTransactionIdForCombinePaymentMode = (e: any) => {
    setTransactionIdForCombinePaymentMode(e.target.value)
    console.log("eeee", e.target.value)
  }
  const handleTransactionIdForLoyaltyPoint = (e: any) => {
    setTransactionIdForloyaltyPoint(e.target.value)
    console.log("eeee", e.target.value)
  }


  const handleRemarkForCombinePaymentMode = (e: any) => {
    setRemarkCombinePaymentMode(e.target.value)

    console.log("eeee", e.target.value)
  }

  const handleRemarkForLoyaltyPoint = (e: any) => {
    setRemarkLoyaltyPoint(e.target.value)
    console.log("eeee", e.target.value)
  }
  const handleRemarkForDeposit = (e: any) => {
    setRemarkDeposit(e.target.value)
    console.log("eeee", e.target.value)
  }


  const handleRefundDateForCombinePayementMode = (e: any) => {
    setRefundDateForCombinePayementMode(e.target.value)
  }

  const handleRefundDateForLoyaltyPoint = (e: any) => {
    setRefundDateForLoyaltyPoint(e.target.value)
  }

  const handleRefundDateForDeposit = (e: any) => {
    setRefundDateForDeposit(e.target.value)
  }

  const combinedPaymentAmount = paymentDetails?.filter((mode: any) => isSimilarPaymentMethod(mode.paymentMethod))
    .reduce((total: number, mode: any) => total + mode.paymentAmount, 0);

  console.log("combinedPaymentAmount", combinedPaymentAmount)
  function isSimilarPaymentMethod(paymentMethod: string) {
    const similarMethods = ['Cash', 'G pay', 'Phone pe', 'netbanking', 'upi', 'wallet'];
    return similarMethods.some((method) => paymentMethod.toLowerCase().includes(method.toLowerCase()));
  }

  const depositPaymentAmount = paymentDetails?.filter((mode: any) => isMedexPatientDeposit(mode.paymentMethod))
    .reduce((total: number, mode: any) => total + mode.paymentAmount, 0);
  console.log("depositPaymentAmount", depositPaymentAmount)

  useEffect(() => {
    if (creditNoteAPIData) {
      const updatedRefundedAmount = creditNoteAPIData?.refundedInfo ? creditNoteAPIData?.refundedInfo.map((item: any) => parseInt(item.refundedAmount)).reduce((total: any, amount: any) => { return total + amount }) : 0;

      const deduction = creditNoteAPIData?.creditAmount - (updatedRefundedAmount ? updatedRefundedAmount : 0) - (getRefundAmountForDeposit ? getRefundAmountForDeposit : 0) - (getRefundAmountForLoyaltyPoint ? getRefundAmountForLoyaltyPoint : 0);
      const updatedAmount = creditNoteAPIData?.creditAmount - updatedRefundedAmount;

      console.log("deduction-22222", deduction, updatedAmount, (getRefundAmountForDeposit ? getRefundAmountForDeposit : 0), (updatedRefundedAmount ? updatedRefundedAmount : 0), (getRefundAmountForLoyaltyPoint ? getRefundAmountForLoyaltyPoint : 0));

      setDefaultValue(() => updatedAmount);
      setRefundAmountForCombinePaymentMode(() => updatedAmount)

      const updatedDepositRefundedAmount = creditNoteAPIData?.refundedInfo
        ? creditNoteAPIData?.refundedInfo
          .map((item: any) => {
            if (item.refundedMode === "medex_patientdeposit") {
              return parseInt(item.refundedAmount);
            } 
          })
          .reduce((total: any, amount: any) => {
            return total + amount;
          })
        : 0; console.log("updatedRefundedAmount", updatedDepositRefundedAmount)
      const updatedDepositAmount = depositPaymentAmount/100 - updatedDepositRefundedAmount ;
      setRefundAmountForDeposit(()=>updatedDepositAmount)
      console.log("deduction-3333", updatedDepositAmount, updatedDepositRefundedAmount);

    }

  }, [creditNoteAPIData, defaultValue, deduction]);


  function isMedexPatientDeposit(paymentMethod: string) {
    return paymentMethod.toLowerCase().includes('medex_patientdeposit');
  }

  const loyaltyPPointPaymentAmount = paymentDetails?.filter((mode: any) => PatientLoyaltyPoints(mode.paymentMethod))
    .reduce((total: number, mode: any) => total + mode.paymentAmount, 0);

  console.log("loyaltyPPointPaymentAmount", loyaltyPPointPaymentAmount)

  function PatientLoyaltyPoints(paymentMethod: string) {
    return paymentMethod.toLowerCase().includes('apollo_loyalty_points');
  }

  let tempAmount = (combinedPaymentAmount + depositPaymentAmount)
  console.log("tempAmount", tempAmount)



  const handleRefundAmountForLoyaltyPoint = (e: any) => {
    //  updatedRefundedAmount =  creditNoteAPIData?.refundedInfo ? creditNoteAPIData?.refundedInfo.map((item:any) => parseInt(item.refundedAmount)).reduce((total:any, amount:any) => { return total + amount}) : 0;
    const inputValue = parseFloat(e.target.value);

    if (!isNaN(inputValue)) {
      setRefundAmountForLoyaltyPoint(inputValue);
    }
    setDefaultValue(depositPaymentAmount / 100)
    updatedRefundedAmount = creditNoteAPIData?.refundedInfo ? creditNoteAPIData?.refundedInfo.reduce((total: any, item: any) => {

      const refundedAmount = parseInt(item.refundedAmount);
      console.log("refundedMode1", refundedAmount)
      const refundedMode = item.refundedMode;
      console.log("refundedMode12", refundedMode)
      if (refundedMode === "apollo_loyalty_point") {
        return refundedAmount;
      }
    }, 0) : 0;

    // deduction= creditNoteAPIData?.creditAmount- (updatedRefundedAmount ? updatedRefundedAmount : 0)  - ( getRefundAmountForCombinePaymentMode ? getRefundAmountForCombinePaymentMode : 0) - (getRefundAmountForDeposit ? getRefundAmountForDeposit : 0) ;
    // console.log("deductiondeduction",deduction,updatedRefundedAmount,creditNoteAPIData?.creditAmount)
    let deduction = loyaltyPPointPaymentAmount / 100 - updatedRefundedAmount
    console.log("deduction333", deduction, loyaltyPPointPaymentAmount / 100, updatedRefundedAmount)
    if (e?.target.value <= loyaltyPPointPaymentAmount / 100) {
      setRefundAmountForDeposit(e.target.value)
    } else if (deduction >= e.target.value) {

      setRefundAmountForLoyaltyPoint(e.target.value)
    } else {
      setAlertMessage("Loyalty Point Should be equal to Loyalty Point Amount")
      setOpen(true)
    }
  }



  const handleRefundAmountForDeposit = (e: any) => {

    const updatedRefundedAmount = creditNoteAPIData?.refundedInfo
      ? creditNoteAPIData?.refundedInfo
        .map((item: any) => {
          if (item.refundedMode === "medex_patientdeposit") {
            return parseInt(item.refundedAmount);
          } else {
            return depositPaymentAmount / 100;
          }
        })
        .reduce((total: any, amount: any) => {
          return total + amount;
        })
      : 0; console.log("updatedRefundedAmount", updatedRefundedAmount)
    const deduction = creditNoteAPIData?.creditAmount - (updatedRefundedAmount ? updatedRefundedAmount : 0) - (getRefundAmountForDeposit ? getRefundAmountForDeposit : 0) - (getRefundAmountForLoyaltyPoint ? getRefundAmountForLoyaltyPoint : 0);
    const updatedAmount = creditNoteAPIData?.creditAmount - updatedRefundedAmount;
    setRefundAmountForDeposit(updatedAmount)
    console.log("deduction-3333", updatedRefundedAmount, deduction, updatedAmount, (getRefundAmountForDeposit ? getRefundAmountForDeposit : 0), (updatedRefundedAmount ? updatedRefundedAmount : 0), (getRefundAmountForLoyaltyPoint ? getRefundAmountForLoyaltyPoint : 0));

    // setDefaultValue(deduction);
    if (e?.target.value <= depositPaymentAmount / 100) {
      setRefundAmountForDeposit(e.target.value)
    }
    else if (deduction >= e.target.value) {
      setRefundAmountForDeposit(e.target.value)
    }

    else {
      setAlertMessage("Refund Deposit Amount Should not more then Deposit Amount")
      setOpen(true)
      setRefundAmountForDeposit(0)
    }
  }
  console.log("deduction-111111", creditNoteAPIData?.creditAmount, (loyaltyPPointPaymentAmount ? loyaltyPPointPaymentAmount : 0), (updatedRefundedAmount ? updatedRefundedAmount : 0), (depositPaymentAmount ? depositPaymentAmount / 100 : 0))


  const handleRefundAmountForCombinePaymentMode = (e: any) => {
    setOpen(false);
    const updatedRefundedAmount = creditNoteAPIData?.refundedInfo ? creditNoteAPIData?.refundedInfo.map((item: any) => parseInt(item.refundedAmount)).reduce((total: any, amount: any) => { return total + amount }) : 0;

    const deduction = creditNoteAPIData?.creditAmount - (updatedRefundedAmount ? updatedRefundedAmount : 0) - (getRefundAmountForDeposit ? getRefundAmountForDeposit : 0) - (getRefundAmountForLoyaltyPoint ? getRefundAmountForLoyaltyPoint : 0);
    const updatedAmount = creditNoteAPIData?.creditAmount - updatedRefundedAmount;

    console.log("deduction-22222", deduction, updatedAmount, (getRefundAmountForDeposit ? getRefundAmountForDeposit : 0), (updatedRefundedAmount ? updatedRefundedAmount : 0), (getRefundAmountForLoyaltyPoint ? getRefundAmountForLoyaltyPoint : 0));

    setDefaultValue(() => updatedAmount);

    if (deduction >= e.target.value) {
      setRefundAmountForCombinePaymentMode(e.target.value);
    } else if (deduction <= creditNoteAPIData?.creditAmount) {
      setRefundAmountForCombinePaymentMode(deduction);
    } else {
      setAlertMessage("NEFT Amount should not be more than the Credit Amount");
      setOpen(true);
      setRefundAmountForCombinePaymentMode(0);
      setRefundAmountForDeposit(0);
    }
  };


  console.log("gfdahkjfbdhdshjcfhfjsdjgfjs", defaultValue)

  console.log("fhafhajhiufhaug", moment(creditNoteAPIData?.metaInfo?.updatedAt))
  const updateRefundInfo = () => {

    setAlertMessage("Updated Successfully");
    setOpen(true);

    window.open(`${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/refundedReceiptPDF?creditNoteId=${creditNoteAPIData?.creditNoteId}&authToken=${exchangeToken}&creditNoteDownload=true`);
    router.push(`/refundDashboard/refundDashboard`);
  };

  const openModel = () => {
    setShowModel(true);
  };

  const showSlider = (e: any) => {
    // if (
    //   apiData?.rateCardInfo.rateCardId === undefined ||
    //   apiData?.rateCardInfo?.rateCardId === null
    // ) {
    //   alert("no data found....!");
    // } else {
    console.log("showSlider", "retailRateCard");
    setShow(true);
    // }
  };


  let totalRefundedAmount = creditNoteAPIData?.refundedInfo?.length > 0 ? creditNoteAPIData?.refundedInfo?.reduce((total: number, mode: any) => total + mode.refundedAmount, 0) : 0;


  console.log("fjgjfgfjshgfjhgjhgsfs", creditNoteAPIData?.creditAmount, totalRefundedAmount)

  const handleSubmitToAPI = async () => {
    let tempRefundAmountArray: any = [];
    let refundAmontArray: any = [];
    if (combinedPaymentAmount > 0) {
      refundAmontArray = {
        "refundedMode": "NEFT",
        "refundedAmount": Number(getRefundAmountForCombinePaymentMode),
        "transactionReferenceNo": transactionIdForCombinePaymentMode,
        "transactionDate": refundDateForCombinePayementMode,
        "refundedRemarks": remarkForCombinePaymentMode,
      }
      tempRefundAmountArray.push({ ...refundAmontArray })
    }
    if (loyaltyPPointPaymentAmount > 0) {
      refundAmontArray =
      {
        "refundedMode": "apollo_loyalty_point",
        "refundedAmount": Number(getRefundAmountForLoyaltyPoint),
        "transactionReferenceNo": transactionIdForloyaltyPoint,
        "transactionDate": refundDateForLoyaltyPoint,
        "refundedRemarks": remarkForLoyaltyPoint,
      },

        tempRefundAmountArray.push({ ...refundAmontArray })
    }
    if (depositPaymentAmount > 0) {
      refundAmontArray = {
        "refundedMode": "medex_patientDeposit",
        "refundedAmount": Number(getRefundAmountForDeposit),
        "transactionReferenceNo": transactionIdForDeposit,
        "transactionDate": refundDateForDeposit,
        "refundedRemarks": remarkForDeposit,
      }
      tempRefundAmountArray.push({ ...refundAmontArray })
    }
    totalRefundedAmount = tempRefundAmountArray.length > 0 ? totalRefundedAmount + tempRefundAmountArray?.reduce((total: number, mode: any) => total + mode.refundedAmount, 0) : 0;
    console.log("fjgjfgfjshgfjhgjhgsfs", creditNoteAPIData?.creditAmount, totalRefundedAmount)
    const CreditNotesData = {
      "creditNoteId": creditNoteAPIData?.creditNoteId,
      "invoiceId": creditNoteAPIData?.invoiceId,
      "orderId": creditNoteAPIData?.orderId,
      "depositId": creditNoteAPIData?.depositId,
      "patientDepositId": creditNoteAPIData?.patientDepositId,
      "clientId": creditNoteAPIData?.clientId,
      "status": Number(creditNoteAPIData?.creditAmount) === Number(totalRefundedAmount) ? 'refunded' : 'partially refunded',
      "creditNoteDisplayId": creditNoteAPIData?.creditNoteDisplayId,
      "createdAt": creditNoteAPIData?.createdAt, // epoch time at which the credit note was created.
      "customerInfo": creditNoteAPIData?.customerInfo,
      "employerInfo": creditNoteAPIData?.employerInfo,

      "facilityInfo": creditNoteAPIData?.facilityInfo,

      "lineItems": creditNoteAPIData?.lineItems, // items against refund

      "rateCardInfo": creditNoteAPIData?.lineItems.rateCardInfo,

      "totalAmount": creditNoteAPIData?.totalAmount,
      "creditAmount": creditNoteAPIData?.creditAmount,
      "creditTo": creditNoteAPIData?.creditTo,
      "templateInfo": creditNoteAPIData?.templateInfo,

      "notes": creditNoteAPIData?.notes, //short note for the credit note

      metaInfo: creditNoteAPIData?.metaInfo,
      "refundInfo": {
        "accountName": accountDetails?.accountName,
        "accountNo": accountDetails?.accountNo,
        "ifsc": accountDetails?.ifsc,
        "bankName": accountDetails?.bankName,
        "documents": accountDetails?.documents
      },
      "refundedInfo": tempRefundAmountArray
    }
    let updateAhllCreditNote = await creditNoteService.updateAhllCreditNoteByCreditNoteId(loggedInUser?.decodedTokenInfo?.facility?.facilityId, CreditNotesData)
    console.log("updateAhllCreditNote", updateAhllCreditNote?.data?.creditNoteId)

    updateRefundInfo();
    console.log("order id on submit", creditNoteAPIData?.orderId)

  }


  console.log("order id in refund dashboar", creditNoteAPIData?.orderId)


  return (
    // <div className="w-full  px-5 py-3 space-y-3">


    //   <div>
    //     <div className="border-b">
    //       <div className="p-4 bg-surface mb-2  font-semibold text-center">Customer Details</div>
    //       <div className="border-b border-gray-200 px-4 py-6">

    //         <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">

    //           <div className="sm:col-span-1">
    //             <dt className="text-sm font-medium text-secondary-500">Customer</dt>
    //             <dd className="mt-1 text-sm text-secondary-900">
    //               {customerDetails?.fullName} (
    //               {getAgeFromEpoch(
    //                 dateNew(customerDetails?.dobInEpoch)
    //               )}{" "}
    //               | {customerDetails?.customerInfo?.gender})
    //             </dd>

    //           </div>

    //           <div className="sm:col-span-1">
    //             <div className="space-x-3 space-y-3">
    //               <div
    //                 className="relative before:z-10 before:absolute before:left-4/5 before:-top-3 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
    //                 data-tip="Customer Dashboard"
    //               >
    //                 <dt className="text-sm font-medium text-secondary-500">
    //                   Customer Identifier
    //                 </dt>
    //                 <dd className="mt-1 mr-4 text-sm inline-flex underline text-blue-800">
    //                   <button
    //                     onClick={() =>
    //                       Router.push(
    //                         `/customer/${customerDetails?.medexUID}`
    //                       )
    //                     }
    //                   >
    //                     {customerDetails?.appUserDisplayId
    //                       ? customerDetails?.appUserDisplayId
    //                       : customerDetails?.uhid}
    //                   </button>
    //                 </dd>
    //               </div>
    //             </div>
    //           </div>

    //           <div className="sm:col-span-1">
    //             <dt className="text-sm font-medium text-secondary-500">
    //               Contact Info
    //             </dt>
    //             <dd className="mt-1 text-sm text-secondary-900">
    //               +91 {customerDetails?.phone} |{" "}
    //               <span className="lg:break-all">
    //                 {customerDetails?.email}
    //               </span>
    //             </dd>
    //           </div>

    //           <div className="sm:col-span-1">
    //             <dt className="text-sm font-medium text-secondary-500">Address</dt>
    //             <dd className="mt-1 text-sm text-secondary-900">
    //               {customerDetails?.address ? customerDetails?.address : 'Not Avaailable'}
    //             </dd>
    //           </div>
    //         </div>
    //       </div>
    //       <div className="border-b border-gray-200 px-4 py-6">
    //         <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
    //           <div className="sm:col-span-1">
    //             <dt className="text-sm font-medium text-secondary-500">Status</dt>
    //             {console.log("creditNoteAPIDatacreditNoteAPIData", creditNoteAPIData)}
    //             {creditNoteAPIData?.status ? (

    //               <dd className="w-200 bg-openStatus text-green-800 text-sm font-medium  px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize">
    //                 <a>
    //                   {creditNoteAPIData?.status ? creditNoteAPIData?.status : null}
    //                 </a>
    //               </dd>

    //             ) : null}

    //           </div>
    //           <div className="sm:col-span-1">
    //             <dt className="text-sm font-medium text-secondary-500">Credit Note Id</dt>
    //             {creditNoteAPIData?.creditNoteDisplayId ? (

    //               <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
    //                 <a>
    //                   {creditNoteAPIData?.creditNoteDisplayId ? creditNoteAPIData?.creditNoteDisplayId : null}
    //                 </a>
    //               </dd>

    //             ) : null}

    //           </div>

    //           <div className="sm:col-span-1">
    //             <div className="space-x-3 space-y-3">
    //               <div
    //                 className="relative before:z-10 before:absolute before:left-4/5 before:-top-3 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
    //                 data-tip="Customer Dashboard"
    //               >
    //                 <dt className="text-sm font-medium text-gray-500">
    //                   {" "}
    //                   Bill No.
    //                 </dt>
    //                 <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
    //                   <a>
    //                     {creditNoteAPIData?.refBillId
    //                       ? creditNoteAPIData?.refBillId
    //                       : "--"}
    //                   </a>
    //                 </dd>
    //               </div>
    //             </div>
    //           </div>

    //           <div className="sm:col-span-1">
    //             <dt className="text-sm font-medium text-secondary-500">
    //               Credit For
    //             </dt>
    //             <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
    //               <a>
    //                 {creditNoteAPIData?.creditFor
    //                   ? creditNoteAPIData?.creditFor
    //                   : "--"}
    //               </a>
    //             </dd>
    //           </div>
    //           <div className="sm:col-span-1">
    //             <dt className="text-sm font-medium text-secondary-500">
    //               Credit Amount
    //             </dt>
    //             <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
    //               <a>
    //                 {creditNoteAPIData?.creditAmount
    //                   ? creditNoteAPIData?.creditAmount
    //                   : "--"}
    //               </a>
    //             </dd>
    //           </div>
    //           <div className="sm:col-span-1">
    //             <dt className="text-sm font-medium text-secondary-500">
    //               Total Amount
    //             </dt>
    //             <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex text-lg font-bold">
    //               <a>
    //                 {creditNoteAPIData?.totalAmount
    //                   ? creditNoteAPIData?.totalAmount
    //                   : "--"}
    //               </a>
    //             </dd>
    //           </div>
    //           <div className="sm:col-span-1">
    //             <dt className="text-sm font-medium text-secondary-500">
    //               Credit Note Created
    //             </dt>
    //             <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
    //               <a>
    //                 {creditNoteAPIData?.createdAt
    //                   ? dateNew(creditNoteAPIData?.createdAt)
    //                   : "--"}
    //               </a>
    //             </dd>
    //           </div>
    //           <div className="sm:col-span-1">
    //             <dt className="text-sm font-medium text-secondary-500">
    //               Credit Note
    //             </dt>
    //             <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
    //               <a>
    //                 {creditNoteAPIData?.notes
    //                   ? creditNoteAPIData?.notes
    //                   : "--"}
    //               </a>
    //             </dd>
    //           </div>

    //         </div>
    //       </div>
    //       {
    //         creditNoteAPIData?.lineItems?.length > 0 ?
    //           <div className="border-b border-gray-200 px-4 py-6">
    //             <div className="overflow-x-auto sm:-mx-6 lg:-mx-11">
    //               <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
    //                 <div className="shadow overflow-hidden border-b border-gray-200 ">
    //                   <table className="min-w-full divide-y divide-gray-200">
    //                     <thead className="bg-background">
    //                       <tr>
    //                         <th
    //                           scope="col"
    //                           className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
    //                         >
    //                           S.NO
    //                         </th>
    //                         <th
    //                           scope="col"
    //                           className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                         >
    //                           ITEM NAME
    //                         </th>

    //                         <th
    //                           scope="col"
    //                           className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                         >
    //                           RATE CARD
    //                         </th>

    //                         <th
    //                           scope="col"
    //                           className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                         >
    //                           ITEM STATUS
    //                         </th>

    //                         <th
    //                           scope="col"
    //                           className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                         >
    //                           UNIT PRICE
    //                         </th>
    //                         <th
    //                           scope="col"
    //                           className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                         >
    //                           QUANTITY
    //                         </th>

    //                         <th
    //                           scope="col"
    //                           className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                         >
    //                           DISCOUNT
    //                         </th>


    //                         <th
    //                           scope="col"
    //                           className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                         >
    //                           GROSS VALUE
    //                         </th>

    //                         <th
    //                           scope="col"
    //                           className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                         >
    //                           DISCOUNTED GROSS VALUE
    //                         </th>


    //                         <th
    //                           scope="col"
    //                           className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                         >
    //                           TAX AMOUNT
    //                         </th>
    //                         {creditNoteAPIData?.sponsorshipAmount > 0 ?
    //                           <th
    //                             scope="col"
    //                             className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                           >
    //                             SPONSORED AMOUNT (%)
    //                           </th> : null}



    //                         <th
    //                           scope="col"
    //                           className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                         >
    //                           NET VALUE
    //                         </th>

    //                       </tr>
    //                     </thead>
    //                     <tbody className="bg-onPrimary divide-y divide-gray-200">
    //                       {creditNoteAPIData?.lineItems?.[0] ? (
    //                         creditNoteAPIData?.lineItems.map((contest: any, idx: any) => {
    //                           console.log("mmm", contest);

    //                           return (
    //                             <tr
    //                               key={idx}>
    //                               <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                                 {idx + 1}
    //                               </td>
    //                               <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                                 {contest?.itemName ? contest?.itemName : "--"}
    //                               </td>
    //                               <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                                 {contest?.rateCardInfo?.rateCardName ? contest?.rateCardInfo?.rateCardName : "--"}
    //                               </td>
    //                               <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                                 {contest?.status ? contest?.status : "--"}
    //                               </td>
    //                               <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                                 {contest?.unitPrice ? contest?.unitPrice : 0}
    //                               </td>
    //                               <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                                 {contest?.quantity ? contest?.quantity : 0}
    //                               </td>
    //                               <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                                 {contest?.discountInfo?.discount ? contest?.discountInfo?.discount : 0}{"%"}
    //                               </td>
    //                               <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                                 {contest?.price ? contest?.price : 0}
    //                               </td>
    //                               <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                                 {contest?.priceAfterDiscount ? contest?.priceAfterDiscount : 0}
    //                               </td>
    //                               <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                                 {contest?.taxAmount ? contest?.taxAmount : 0}
    //                               </td>
    //                               {creditNoteAPIData?.sponsorshipAmount ?
    //                                 <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                                   {contest?.sponsorshipAmount ? contest?.sponsorshipAmount : 0}
    //                                 </td> : null
    //                               }
    //                               <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                                 {contest?.netValue ? contest?.netValue : 0}
    //                               </td>

    //                             </tr>

    //                           );
    //                         })
    //                       ) : null
    //                       }
    //                     </tbody>
    //                   </table>
    //                 </div>
    //               </div>
    //             </div>
    //           </div> : null
    //       }

    //       <div className="w-full border-b border-gray-200 p-4 ">
    //         <div className="overflow-x-auto sm:-mx-6 lg:-mx-11">

    //           <div className="align-middle inline-block w-full sm:px-6 lg:px-8">
    //             <div className="p-4 bg-surface  font-semibold text-center">Payment Details</div>

    //             <div className="shadow overflow-hidden border-b border-gray-200 ">
    //               {/* {paymentDetails.length > 0 ? */}
    //               <table className="min-w-full divide-y divide-gray-200">
    //                 <thead className="bg-background">
    //                   <tr>
    //                     <th
    //                       scope="col"
    //                       className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
    //                     >
    //                       S.NO
    //                     </th>
    //                     <th
    //                       scope="col"
    //                       className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                     >
    //                       RECEIPT NO.
    //                     </th>
    //                     <th
    //                       scope="col"
    //                       className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                     >
    //                       PAYMENT METHOD
    //                     </th>

    //                     <th
    //                       scope="col"
    //                       className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                     >
    //                       PAYMENT AMOUNT
    //                     </th>
    //                     <th
    //                       scope="col"
    //                       className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                     >
    //                       PAYMENT DATE
    //                     </th>


    //                     <th
    //                       scope="col"
    //                       className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                     >
    //                       PAYMENT STATUS
    //                     </th>

    //                   </tr>
    //                 </thead>
    //                 <tbody className="bg-onPrimary divide-y divide-gray-200">
    //                   {paymentDetails ? (
    //                     paymentDetails?.map((contest: any, idx: any) => {
    //                       console.log("mmm11111", contest);

    //                       return (
    //                         <tr
    //                           key={idx}>
    //                           <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                             {idx + 1}
    //                           </td>
    //                           <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                             {contest?.paymentDisplayId ? contest?.paymentDisplayId : "--"}
    //                           </td>
    //                           <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                             {contest?.paymentMethod ? contest?.paymentMethod : "--"}
    //                           </td>
    //                           <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                             {contest?.paymentAmount ? contest?.paymentAmount / 100 : 0}
    //                           </td>
    //                           <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                             {contest?.paymentDate ? dateNew(contest?.paymentDate) : "--"}
    //                           </td>
    //                           <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                             {contest?.paymentStatus ? contest?.paymentStatus : "--"}
    //                           </td>
    //                         </tr>

    //                       );
    //                     })
    //                   ) : <tr><p>No Data Found</p></tr>
    //                   }
    //                 </tbody>
    //               </table>
    //               {/* : (<p className="text-center mt-5 mb-5 ml-10"> No Payment Records</p>)} */}
    //             </div>
    //           </div>
    //         </div>
    //       </div>

    //       {creditNoteAPIData?.depositId ? (
    //         <div className="px-4 ">
    //           <button
    //             onClick={(e) => showSlider(e)}
    //             // disabled={apiData?.status == MedexOrderStatus?.CLOSED}
    //             className={"underline text-blue-800 mt-2 mr-2 cursor-pointer"}
    //           >
    //             View Transactions
    //           </button>
    //         </div>
    //       ) : null}
    //     </div>
    //     <div className="p-4 bg-surface font-semibold my-5 text-center">Account Details</div>
    //     <div className="border-b border-gray-200 px-4 py-6">
    //       <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">

    //         <div className="sm:col-span-1">
    //           <dt className="text-sm font-medium text-secondary-500">
    //             Account Name
    //           </dt>
    //           <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
    //             <a>
    //               {accountDetails?.accountName
    //                 ? accountDetails?.accountName
    //                 : "--"}
    //             </a>
    //           </dd>
    //         </div>
    //         <div className="sm:col-span-1">
    //           <dt className="text-sm font-medium text-secondary-500">
    //             Account No
    //           </dt>
    //           <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
    //             <a>
    //               {accountDetails?.accountNo
    //                 ? accountDetails?.accountNo
    //                 : "--"}
    //             </a>
    //           </dd>
    //         </div>
    //         <div className="sm:col-span-1">
    //           <dt className="text-sm font-medium text-secondary-500">
    //             IFSC
    //           </dt>
    //           <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
    //             <a>
    //               {accountDetails?.ifsc
    //                 ? accountDetails?.ifsc
    //                 : "--"}
    //             </a>
    //           </dd>
    //         </div>
    //         <div className="sm:col-span-1">
    //           <dt className="text-sm font-medium text-secondary-500">
    //             Bank Name
    //           </dt>
    //           <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
    //             <a>
    //               {accountDetails?.bankName
    //                 ? accountDetails?.bankName
    //                 : "--"}
    //             </a>
    //           </dd>
    //         </div>

    //       </div>
    //     </div>

    //     <div className="w-full border-b border-gray-200 p-4 ">
    //       <div className="overflow-x-auto sm:-mx-6 lg:-mx-11">

    //         <div className="align-middle inline-block w-full sm:px-6 lg:px-8">
    //           <div className="p-4 bg-surface  font-semibold text-center">Refunded Details</div>

    //           <div className="shadow overflow-hidden border-b border-gray-200 ">
    //             {/* {paymentDetails.length > 0 ? */}
    //             <table className="min-w-full divide-y divide-gray-200">
    //               <thead className="bg-background">
    //                 <tr>
    //                   <th
    //                     scope="col"
    //                     className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
    //                   >
    //                     S.NO
    //                   </th>
    //                   <th
    //                     scope="col"
    //                     className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                   >
    //                     Transaction Reference No
    //                   </th>
    //                   <th
    //                     scope="col"
    //                     className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                   >
    //                     Refunded Mode
    //                   </th>

    //                   <th
    //                     scope="col"
    //                     className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                   >
    //                     Refunded Amount
    //                   </th>
    //                   <th
    //                     scope="col"
    //                     className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                   >
    //                     Transaction Date
    //                   </th>


    //                   <th
    //                     scope="col"
    //                     className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
    //                   >
    //                     Remark
    //                   </th>

    //                 </tr>
    //               </thead>
    //               <tbody className="bg-onPrimary divide-y divide-gray-200">
    //                 {creditNoteAPIData?.refundedInfo ? (
    //                   refundedInfoData?.flatMap((contest: any, idx: any) => {

    //                     console.log("refundednInfo......", contest);

    //                     return (
    //                       <tr
    //                         key={contest}>
    //                         <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                           {idx + 1}
    //                         </td>
    //                         <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                           {contest?.transactionReferenceNo ? contest?.transactionReferenceNo : "--"}
    //                         </td>
    //                         <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                           {contest?.refundedMode ? contest?.refundedMode : "--"}
    //                         </td>
    //                         <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                           {contest?.refundedAmount ? contest?.refundedAmount : "--"}
    //                         </td>
    //                         <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                           {contest?.transactionDate ? contest?.transactionDate : "--"}
    //                         </td>
    //                         <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
    //                           {contest?.refundedRemarks ? contest?.refundedRemarks : "--"}
    //                         </td>
    //                       </tr>

    //                     );
    //                   })
    //                 ) : <tr><p>No Data Found</p></tr>
    //                 }
    //               </tbody>
    //             </table>

    //           </div>
    //         </div>
    //       </div>
    //     </div>

    //   </div>
    //   {console.log("getRefundAmountForCombinePaymentMode", getRefundAmountForCombinePaymentMode)}
    //   {
    //     creditNoteAPIData?.status !== "refunded" ?

    //       <div>
    //         <div className="p-4 bg-surface  font-semibold my-5 text-center">Enter Refund Details</div>
    //         <>

    //           {isCombinedPaymentDone ?
    //             <div className="border-b border-gray-200 px-4 py-6">
    //               <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2 mb-7">
    //                 <input
    //                   type="text"

    //                   value="NEFT"
    //                   disabled={true}
    //                   className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
    //                   placeholder="Refund Amount"
    //                 />
    //                 <input
    //                   type="number"
    //                   onChange={handleRefundAmountForCombinePaymentMode}
    //                   value={getRefundAmountForCombinePaymentMode }
    //                   className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
    //                   placeholder="Refund Amount"
    //                  defaultValue={ defaultValue <= creditNoteAPIData?.creditAmount ? defaultValue : defaultValue }
    //                 />
    //                 <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
    //                   <div className="flex justify-between w-full">
    //                     <div className="flex-col">
    //                       <label
    //                         htmlFor="date-of-birth"
    //                         className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
    //                       >
    //                         Refund Date
    //                         <span className="text-red-700">*</span>
    //                       </label>

    //                       <Controller
    //                         render={({ field }) => {
    //                           return (
    //                             <input
    //                               {...field}
    //                               type="datetime-local"
    //                               name="refundDate"
    //                               min={new Date(creditNoteAPIData?.metaInfo?.updatedAt * 1000).toISOString().slice(0, 16)}
    //                               // min={new Date(new Date(creditNoteAPIData?.metaInfo?.updatedAt)).toLocaleString() }
    //                               max={new Date(new Date().getTime()).toISOString().slice(0, 16)}
    //                               value={refundDateForCombinePayementMode}
    //                               id="dateEnd"
    //                               onChange={(e) => handleRefundDateForCombinePayementMode(e)}
    //                               className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
    //                             />
    //                           );
    //                         }}
    //                         name="refundDate"
    //                         control={control}
    //                         rules={{ required: false }}
    //                       />

    //                       {errors.refundDate &&
    //                         errors.refundDate.type === "required" && (
    //                           <p
    //                             role="alert"
    //                             className="text-red-500 text-xs pt-1"
    //                           >
    //                             Refund Date is required
    //                           </p>
    //                         )}
    //                     </div>

    //                   </div>
    //                 </div>
    //                 <input
    //                   type="text"
    //                   onChange={(e) => handleTransactionIdForCombinePaymentMode(e)}
    //                   value={transactionIdForCombinePaymentMode}
    //                   name="transactionIdForCombinedPaymentMode"
    //                   id="transactionIdForCombinedPaymentMode"
    //                   className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
    //                   placeholder="Transaction ID"
    //                 />
    //               </div>

    //               <input
    //                 type="text"
    //                 onChange={(e) => handleRemarkForCombinePaymentMode(e)}
    //                 value={remarkForCombinePaymentMode}
    //                 className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
    //                 placeholder="Remark"
    //               />
    //             </div>
    //             : null}



    //           {paymentDetails?.map((payment: any, index: any) => {
    //             return <div key={payment}>
    //               {payment?.paymentMethod === "apollo_loyalty_points" && (
    //                 <div className="border-b border-gray-200 px-4 py-6">
    //                   <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2 mb-7">
    //                     <input
    //                       type="text"
    //                       value="Loyalty Points"
    //                       disabled={true}
    //                       className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
    //                       placeholder="Refund Amount"
    //                     />
    //                     <input
    //                       type="number"
    //                       // disabled={true}
    //                       onChange={handleRefundAmountForLoyaltyPoint}
    //                       value={getRefundAmountForLoyaltyPoint}
    //                       className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
    //                       placeholder="Refund Amount"
    //                     />
    //                     <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
    //                       <div className="flex justify-between w-full">
    //                         <div className="flex-col">
    //                           <label
    //                             htmlFor="date-of-birth"
    //                             className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
    //                           >
    //                             Refund Date
    //                             <span className="text-red-700">*</span>
    //                           </label>

    //                           <Controller
    //                             render={({ field }) => {
    //                               return (
    //                                 <input
    //                                   {...field}
    //                                   type="datetime-local"
    //                                   name="refundDate"
    //                                   max={new Date(new Date().getTime()).toISOString().slice(0, 16)}
    //                                   min={new Date(creditNoteAPIData?.metaInfo?.updatedAt * 1000).toISOString().slice(0, 16)}                                  // min={new Date(new Date(creditNoteAPIData?.metaInfo?.updatedAt)).toLocaleString() }
    //                                   value={refundDateForLoyaltyPoint}
    //                                   id="dateEnd"
    //                                   className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
    //                                 />
    //                               );
    //                             }}
    //                             name="refundDate"
    //                             control={control}
    //                             rules={{ required: false }}
    //                           />

    //                           {errors.refundDate &&
    //                             errors.refundDate.type === "required" && (
    //                               <p
    //                                 role="alert"
    //                                 className="text-red-500 text-xs pt-1"
    //                               >
    //                                 Refund Date is required
    //                               </p>
    //                             )}
    //                         </div>

    //                       </div>
    //                     </div>
    //                     <input
    //                       type="text"
    //                       onChange={(e) => handleTransactionIdForLoyaltyPoint(e)}
    //                       value={transactionIdForloyaltyPoint}
    //                       name="transactionIdForLoyaltyPoint"
    //                       id="transactionIdForLoyaltyPoint"
    //                       className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
    //                       placeholder="Transaction ID"
    //                     />
    //                   </div>
    //                   <input
    //                     type="text"
    //                     onChange={(e) => handleRemarkForLoyaltyPoint(e)}
    //                     value={remarkForLoyaltyPoint}
    //                     className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
    //                     placeholder="Remark"
    //                   />
    //                 </div>
    //               )}

    //               {payment?.paymentMethod === "medex_patientDeposit" && (
    //                 <div className="border-b border-gray-200 px-4 py-6">
    //                   <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2 mb-7">
    //                     <input
    //                       type="text"
    //                       value="Patient Deposit"
    //                       disabled={true}
    //                       className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
    //                       placeholder="Refund Amount"
    //                     />
    //                     <input
    //                       type="number"
    //                       // disabled={true}
    //                       defaultValue={depositPaymentAmount / 100}
    //                       onChange={handleRefundAmountForDeposit}
    //                       // value={getRefundAmountForDeposit}
    //                       className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
    //                       placeholder="Refund Amount"
    //                     />
    //                     <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
    //                       <div className="flex justify-between w-full">
    //                         <div className="flex-col">
    //                           <label
    //                             htmlFor="date-of-birth"
    //                             className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
    //                           >
    //                             Refund Date
    //                             <span className="text-red-700">*</span>
    //                           </label>

    //                           <Controller
    //                             render={({ field }) => {
    //                               return (
    //                                 <input
    //                                   {...field}
    //                                   type="datetime-local"
    //                                   name="refundDate"
    //                                   max={new Date(new Date().getTime()).toISOString().slice(0, 16)}
    //                                   min={new Date(creditNoteAPIData?.metaInfo?.updatedAt * 1000).toISOString().slice(0, 16)}                                  // min={new Date(new Date(creditNoteAPIData?.metaInfo?.updatedAt)).toLocaleString() }
    //                                   onChange={(e: any) => handleRefundDateForDeposit(e)}
    //                                   value={refundDateForDeposit}
    //                                   className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
    //                                 />
    //                               );
    //                             }}
    //                             name="refundDate"
    //                             control={control}
    //                             rules={{ required: false }}
    //                           />

    //                           {errors.refundDate &&
    //                             errors.refundDate.type === "required" && (
    //                               <p
    //                                 role="alert"
    //                                 className="text-red-500 text-xs pt-1"
    //                               >
    //                                 Refund Date is required
    //                               </p>
    //                             )}
    //                         </div>

    //                       </div>
    //                     </div>
    //                     <input
    //                       type="text"
    //                       onChange={(e) => handleTransactionIdForDeposit(e)}
    //                       value={transactionIdForDeposit}
    //                       name="transactionIdForDeposit"
    //                       id="transactionIdForDeposit"
    //                       className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
    //                       placeholder="Transaction ID"
    //                     />
    //                   </div>
    //                   <input
    //                     type="text"
    //                     onChange={(e) => handleRemarkForDeposit(e)}
    //                     value={remarkForDeposit}
    //                     className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
    //                     placeholder="Remark"
    //                   />
    //                 </div>
    //               )}
    //             </div>
    //           })}

    //         </>


    //       </div> : null}

    //   {
    //     creditNoteAPIData?.status !== "refunded" ?

    //       <>
    //         {
    //           ((refundDateForCombinePayementMode && transactionIdForCombinePaymentMode && remarkForCombinePaymentMode)
    //             || (refundDateForDeposit && transactionIdForDeposit && remarkForDeposit)
    //             || (transactionIdForloyaltyPoint && remarkForLoyaltyPoint && refundDateForLoyaltyPoint))
    //             ?
    //             <div className="mt-5 bg-white px-4 py-5 sm:rounded-lg sm:p-2 justify-end flex ">
    //               <button
    //                 type="button"
    //                 onClick={handleSubmitToAPI}
    //                 className="mb-10 inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-green-800 hover:bg-green-750 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-800"
    //               >
    //                 Submit
    //               </button>
    //             </div> :
    //             <div className="mt-5 bg-white px-4 py-5 sm:rounded-lg sm:p-2 justify-end flex ">
    //             </div>
    //         }
    //       </>
    //       :
    //       <div className="mt-5 bg-white px-4 py-5 sm:rounded-lg sm:p-2 justify-end flex ">
    //       </div>
    //   }
    //   <Slider show={show} setShow={setShow} depositId={creditNoteAPIData?.depositId} />

    //   <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
    //   <DailogBox
    //     open={openDialog}
    //     setOpen={setOpenDialog}
    //     titleDataValue={titleDataValue}
    //     router={route}
    //   />
    // </div>
    <div className="w-full  px-5 py-3 space-y-3">


      <div>
        <div className="border-b">
          <div className="p-4 bg-surface mb-2  font-semibold text-center">Customer Details</div>
          <div className="border-b border-gray-200 px-4 py-6">

            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">

              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">Customer</dt>
                <dd className="mt-1 text-sm text-secondary-900">
                  {customerDetails?.fullName} (
                  {getAgeFromEpoch(
                    dateNew(customerDetails?.dobInEpoch)
                  )}{" "}
                  | {customerDetails?.customerInfo?.gender})
                </dd>

              </div>

              <div className="sm:col-span-1">
                <div className="space-x-3 space-y-3">
                  <div
                    className="relative before:z-10 before:absolute before:left-4/5 before:-top-3 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                    data-tip="Customer Dashboard"
                  >
                    <dt className="text-sm font-medium text-secondary-500">
                      Customer Identifier
                    </dt>
                    <dd className="mt-1 mr-4 text-sm inline-flex underline text-blue-800">
                      <button
                        onClick={() =>
                          Router.push(
                            `/customer/${customerDetails?.medexUID}`
                          )
                        }
                      >
                        {customerDetails?.appUserDisplayId
                          ? customerDetails?.appUserDisplayId
                          : customerDetails?.uhid}
                      </button>
                    </dd>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Contact Info
                </dt>
                <dd className="mt-1 text-sm text-secondary-900">
                  +91 {customerDetails?.phone} |{" "}
                  <span className="lg:break-all">
                    {customerDetails?.email}
                  </span>
                </dd>
              </div>

              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">Address</dt>
                <dd className="mt-1 text-sm text-secondary-900">
                  {customerDetails?.address ? customerDetails?.address : 'Not Avaailable'}
                </dd>
              </div>
            </div>
          </div>
          <div className="border-b border-gray-200 px-4 py-6">
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">Status</dt>
                {console.log("creditNoteAPIDatacreditNoteAPIData", creditNoteAPIData)}
                {creditNoteAPIData?.status ? (

                  <dd className="w-200 bg-openStatus text-green-800 text-sm font-medium  px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize">
                    <a>
                      {creditNoteAPIData?.status ? creditNoteAPIData?.status : null}
                    </a>
                  </dd>

                ) : null}

              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">Credit Note Id</dt>
                {creditNoteAPIData?.creditNoteDisplayId ? (

                  <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                    <a>
                      {creditNoteAPIData?.creditNoteDisplayId ? creditNoteAPIData?.creditNoteDisplayId : null}
                    </a>
                  </dd>

                ) : null}

              </div>

              <div className="sm:col-span-1">
                <div className="space-x-3 space-y-3">
                  <div
                    className="relative before:z-10 before:absolute before:left-4/5 before:-top-3 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                    data-tip="Customer Dashboard"
                  >
                    <dt className="text-sm font-medium text-gray-500">
                      {" "}
                      Bill No.
                    </dt>
                    <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                      <a>
                        {creditNoteAPIData?.refBillId
                          ? creditNoteAPIData?.refBillId
                          : "--"}
                      </a>
                    </dd>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Credit For
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>
                    {creditNoteAPIData?.creditFor
                      ? creditNoteAPIData?.creditFor
                      : "--"}
                  </a>
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Credit Amount
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>
                    {creditNoteAPIData?.creditAmount
                      ? creditNoteAPIData?.creditAmount
                      : "--"}
                  </a>
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Total Amount
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex text-lg font-bold">
                  <a>
                    {creditNoteAPIData?.totalAmount
                      ? creditNoteAPIData?.totalAmount
                      : "--"}
                  </a>
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Credit Note Created
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>
                    {creditNoteAPIData?.createdAt
                      ? dateNew(creditNoteAPIData?.createdAt)
                      : "--"}
                  </a>
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Credit Note
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>
                    {creditNoteAPIData?.notes
                      ? creditNoteAPIData?.notes
                      : "--"}
                  </a>
                </dd>
              </div>

            </div>
          </div>


          <div className="align-middle inline-block w-full">

            {
              creditNoteAPIData?.lineItems?.length > 0 ?
                <>
                  <div className="p-4 bg-surface  font-semibold text-center">Package Details</div>
                  <div className="border-b border-gray-200 px-4 py-6">
                    <div className="overflow-x-auto sm:-mx-6 lg:-mx-11">
                      <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
                        <div className="shadow overflow-hidden border-b border-gray-200 ">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-background">
                              <tr>
                                <th
                                  scope="col"
                                  className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                                >
                                  S.NO
                                </th>
                                <th
                                  scope="col"
                                  className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                >
                                  ITEM NAME
                                </th>

                                <th
                                  scope="col"
                                  className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                >
                                  RATE CARD
                                </th>

                                <th
                                  scope="col"
                                  className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                >
                                  ITEM STATUS
                                </th>

                                <th
                                  scope="col"
                                  className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                >
                                  UNIT PRICE
                                </th>
                                <th
                                  scope="col"
                                  className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                >
                                  QUANTITY
                                </th>

                                <th
                                  scope="col"
                                  className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                >
                                  DISCOUNT
                                </th>


                                <th
                                  scope="col"
                                  className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                >
                                  GROSS VALUE
                                </th>

                                <th
                                  scope="col"
                                  className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                >
                                  DISCOUNTED GROSS VALUE
                                </th>


                                <th
                                  scope="col"
                                  className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                >
                                  TAX AMOUNT
                                </th>
                                {creditNoteAPIData?.sponsorshipAmount > 0 ?
                                  <th
                                    scope="col"
                                    className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                  >
                                    SPONSORED AMOUNT (%)
                                  </th> : null}



                                <th
                                  scope="col"
                                  className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                >
                                  NET VALUE
                                </th>

                              </tr>
                            </thead>
                            <tbody className="bg-onPrimary divide-y divide-gray-200">
                              {creditNoteAPIData?.lineItems?.[0] ? (
                                creditNoteAPIData?.lineItems.map((contest: any, idx: any) => {
                                  console.log("mmm", contest);

                                  return (
                                    <tr
                                      key={idx}>
                                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                        {idx + 1}
                                      </td>
                                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                        {contest?.itemName ? contest?.itemName : "--"}
                                      </td>
                                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                        {contest?.rateCardInfo?.rateCardName ? contest?.rateCardInfo?.rateCardName : "--"}
                                      </td>
                                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                        {contest?.status ? contest?.status : "--"}
                                      </td>
                                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                        {contest?.unitPrice ? contest?.unitPrice : 0}
                                      </td>
                                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                        {contest?.quantity ? contest?.quantity : 0}
                                      </td>
                                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                        {contest?.discountInfo?.discount ? contest?.discountInfo?.discount : 0}{"%"}
                                      </td>
                                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                        {contest?.price ? contest?.price : 0}
                                      </td>
                                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                        {contest?.priceAfterDiscount ? contest?.priceAfterDiscount : 0}
                                      </td>
                                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                        {contest?.taxAmount ? contest?.taxAmount : 0}
                                      </td>
                                      {creditNoteAPIData?.sponsorshipAmount ?
                                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                          {contest?.sponsorshipAmount ? contest?.sponsorshipAmount : 0}
                                        </td> : null
                                      }
                                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                        {contest?.netValue ? contest?.netValue : 0}
                                      </td>

                                    </tr>

                                  );
                                })
                              ) : null
                              }
                            </tbody>
                          </table>
                        </div>
                        {creditNoteAPIData?.depositId ? (
                          <div className="px-4 ">
                            <button
                              onClick={(e) => showSlider(e)}
                              // disabled={apiData?.status == MedexOrderStatus?.CLOSED}
                              className={"underline text-blue-800 mt-2 mr-2 cursor-pointer"}
                            >
                              Payment Details
                            </button>
                          </div>
                        ) : null}

                        {creditNoteAPIData?.orderId ? (
                          <div className="px-4 ">
                            <button
                              onClick={(e) => showSlider(e)}
                              // disabled={apiData?.status == MedexOrderStatus?.CLOSED}
                              className={"underline text-blue-800 mt-2 mr-2 cursor-pointer"}
                            >
                              Payment Details
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </>
                : null
            }
            {creditNoteAPIData?.patientDepositId ? (
              <div className="px-4 ">
                <button
                  onClick={(e) => showSlider(e)}
                  // disabled={apiData?.status == MedexOrderStatus?.CLOSED}
                  className={"underline text-blue-800 mt-2 mr-2 cursor-pointer"}
                >
                  Payment Details
                </button>
              </div>
            ) : null}
          </div>


          <div className="p-4 bg-surface font-semibold my-5 text-center">Account Details</div>
          <div className="border-b border-gray-200 px-4 py-6">
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">

              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Account Name
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>
                    {accountDetails?.accountName
                      ? accountDetails?.accountName
                      : "--"}
                  </a>
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Account No
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>
                    {accountDetails?.accountNo
                      ? accountDetails?.accountNo
                      : "--"}
                  </a>
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  IFSC
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>
                    {accountDetails?.ifsc
                      ? accountDetails?.ifsc
                      : "--"}
                  </a>
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Bank Name
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>
                    {accountDetails?.bankName
                      ? accountDetails?.bankName
                      : "--"}
                  </a>
                </dd>
              </div>

            </div>
          </div>

        </div>
        {console.log("getRefundAmountForCombinePaymentMode", getRefundAmountForCombinePaymentMode)}
        {
          creditNoteAPIData?.status !== "refunded" ?

            <div>
              <div className="p-4 bg-surface  font-semibold my-5 text-center">Enter Refund Details</div>
              <>

                {isCombinedPaymentDone ?
                  <div className="border-b border-gray-200 px-4 py-6">
                    <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2 mb-7">
                      <input
                        type="text"

                        value="NEFT"
                        disabled={true}
                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="Refund Amount"
                      />
                      <input
                        type="number"
                        onChange={handleRefundAmountForCombinePaymentMode}
                        value={getRefundAmountForCombinePaymentMode}
                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="Refund Amount"
                      // defaultValue={defaultValue }
                      />
                      <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <div className="flex justify-between w-full">
                          <div className="flex-col">
                            <label
                              htmlFor="date-of-birth"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              Refund Date
                              <span className="text-red-700">*</span>
                            </label>

                            <Controller
                              render={({ field }) => {
                                return (
                                  <input
                                    {...field}
                                    type="datetime-local"
                                    name="refundDate"
                                    min={new Date(creditNoteAPIData?.metaInfo?.updatedAt * 1000).toISOString().slice(0, 16)}
                                    // min={new Date(new Date(creditNoteAPIData?.metaInfo?.updatedAt)).toLocaleString() }
                                    max={new Date(new Date().getTime()).toISOString().slice(0, 16)}
                                    value={refundDateForCombinePayementMode}
                                    id="dateEnd"
                                    onChange={(e) => handleRefundDateForCombinePayementMode(e)}
                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                );
                              }}
                              name="refundDate"
                              control={control}
                              rules={{ required: false }}
                            />

                            {errors.refundDate &&
                              errors.refundDate.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Refund Date is required
                                </p>
                              )}
                          </div>

                        </div>
                      </div>
                      <input
                        type="text"
                        onChange={(e) => handleTransactionIdForCombinePaymentMode(e)}
                        value={transactionIdForCombinePaymentMode}
                        name="transactionIdForCombinedPaymentMode"
                        id="transactionIdForCombinedPaymentMode"
                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="Transaction ID"
                      />
                    </div>

                    <input
                      type="text"
                      onChange={(e) => handleRemarkForCombinePaymentMode(e)}
                      value={remarkForCombinePaymentMode}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      placeholder="Remark"
                    />
                  </div>
                  : null}



                {paymentDetails?.map((payment: any, index: any) => {
                  return <div key={payment}>
                    {payment?.paymentMethod === "apollo_loyalty_points" && (
                      <div className="border-b border-gray-200 px-4 py-6">
                        <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2 mb-7">
                          <input
                            type="text"
                            value="Loyalty Points"
                            disabled={true}
                            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            placeholder="Refund Amount"
                          />
                          <input
                            type="number"
                            // disabled={true}
                            onChange={handleRefundAmountForLoyaltyPoint}
                            value={getRefundAmountForLoyaltyPoint}
                            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            placeholder="Refund Amount"
                            defaultValue={defaultValue}
                          />
                          <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                            <div className="flex justify-between w-full">
                              <div className="flex-col">
                                <label
                                  htmlFor="date-of-birth"
                                  className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                  Refund Date
                                  <span className="text-red-700">*</span>
                                </label>

                                <Controller
                                  render={({ field }) => {
                                    return (
                                      <input
                                        {...field}
                                        type="datetime-local"
                                        name="refundDate"
                                        max={new Date(new Date().getTime()).toISOString().slice(0, 16)}
                                        min={new Date(creditNoteAPIData?.metaInfo?.updatedAt * 1000).toISOString().slice(0, 16)}                                  // min={new Date(new Date(creditNoteAPIData?.metaInfo?.updatedAt)).toLocaleString() }
                                        value={refundDateForLoyaltyPoint}
                                        id="dateEnd"
                                        className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                      />
                                    );
                                  }}
                                  name="refundDate"
                                  control={control}
                                  rules={{ required: false }}
                                />

                                {errors.refundDate &&
                                  errors.refundDate.type === "required" && (
                                    <p
                                      role="alert"
                                      className="text-red-500 text-xs pt-1"
                                    >
                                      Refund Date is required
                                    </p>
                                  )}
                              </div>

                            </div>
                          </div>
                          <input
                            type="text"
                            onChange={(e) => handleTransactionIdForLoyaltyPoint(e)}
                            value={transactionIdForloyaltyPoint}
                            name="transactionIdForLoyaltyPoint"
                            id="transactionIdForLoyaltyPoint"
                            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            placeholder="Transaction ID"
                          />
                        </div>
                        <input
                          type="text"
                          onChange={(e) => handleRemarkForLoyaltyPoint(e)}
                          value={remarkForLoyaltyPoint}
                          className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          placeholder="Remark"
                        />
                      </div>
                    )}

                    {payment?.paymentMethod === "medex_patientDeposit" && (
                      <div className="border-b border-gray-200 px-4 py-6">
                        <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2 mb-7">
                          <input
                            type="text"
                            value="Patient Deposit"
                            disabled={true}
                            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            placeholder="Refund Amount"
                          />
                          <input
                            type="number"
                            // disabled={true}
                            // defaultValue={depositPaymentAmount / 100}
                            onChange={handleRefundAmountForDeposit}
                            value={getRefundAmountForDeposit}
                            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            placeholder="Refund Amount"
                          />
                          <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                            <div className="flex justify-between w-full">
                              <div className="flex-col">
                                <label
                                  htmlFor="date-of-birth"
                                  className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                  Refund Date
                                  <span className="text-red-700">*</span>
                                </label>

                                <Controller
                                  render={({ field }) => {
                                    return (
                                      <input
                                        {...field}
                                        type="datetime-local"
                                        name="refundDate"
                                        max={new Date(new Date().getTime()).toISOString().slice(0, 16)}
                                        min={new Date(creditNoteAPIData?.metaInfo?.updatedAt * 1000).toISOString().slice(0, 16)}                                  // min={new Date(new Date(creditNoteAPIData?.metaInfo?.updatedAt)).toLocaleString() }
                                        onChange={(e: any) => handleRefundDateForDeposit(e)}
                                        value={refundDateForDeposit}
                                        className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                      />
                                    );
                                  }}
                                  name="refundDate"
                                  control={control}
                                  rules={{ required: false }}
                                />

                                {errors.refundDate &&
                                  errors.refundDate.type === "required" && (
                                    <p
                                      role="alert"
                                      className="text-red-500 text-xs pt-1"
                                    >
                                      Refund Date is required
                                    </p>
                                  )}
                              </div>

                            </div>
                          </div>
                          <input
                            type="text"
                            onChange={(e) => handleTransactionIdForDeposit(e)}
                            value={transactionIdForDeposit}
                            name="transactionIdForDeposit"
                            id="transactionIdForDeposit"
                            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            placeholder="Transaction ID"
                          />
                        </div>
                        <input
                          type="text"
                          onChange={(e) => handleRemarkForDeposit(e)}
                          value={remarkForDeposit}
                          className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          placeholder="Remark"
                        />
                      </div>
                    )}
                  </div>
                })}

              </>


            </div> : null}

        {
          creditNoteAPIData?.status !== "refunded" ?

            <>
              {
                ((refundDateForCombinePayementMode && transactionIdForCombinePaymentMode && remarkForCombinePaymentMode)
                  || (refundDateForDeposit && transactionIdForDeposit && remarkForDeposit)
                  || (transactionIdForloyaltyPoint && remarkForLoyaltyPoint && refundDateForLoyaltyPoint))
                  ?
                  <div className="mt-5 bg-white px-4 py-5 sm:rounded-lg sm:p-2 justify-end flex ">
                    <button
                      type="button"
                      onClick={handleSubmitToAPI}
                      className="mb-10 inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-green-800 hover:bg-green-750 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-800"
                    >
                      Submit
                    </button>
                  </div> :
                  <div className="mt-5 bg-white px-4 py-5 sm:rounded-lg sm:p-2 justify-end flex ">
                  </div>
              }
            </>
            :
            <div className="mt-5 bg-white px-4 py-5 sm:rounded-lg sm:p-2 justify-end flex ">
            </div>
        }
        <Slider show={show} setShow={setShow} depositId={creditNoteAPIData?.depositId} creditNoteAPIData={creditNoteAPIData} />

        <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
        <DailogBox
          open={openDialog}
          setOpen={setOpenDialog}
          titleDataValue={titleDataValue}
          router={route}
        />
      </div>
    </div>
  );
};
export default RefundModel;
