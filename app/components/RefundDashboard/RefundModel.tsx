import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import creditNoteService from "../../services/creditNote.service";
import { useRouter } from "next/router";
import { dateNew } from "../Billing/ReUsableFunctions";
import Router from "next/router";
import ordersService from "../../services/orders.service";
import AlertMesseages from "../Billing/AlertMesseages";
import { MedexOrderStatus, truncateToDecimals, truncateToFixed } from "../../models/MedexOrder";
import { useForm, Controller } from "react-hook-form";
import depositservice from "../../services/deposit.service";
import DailogBox from "../Billing/DailogBox";
import patientDepositService from "../../services/patientDeposit.service";
import moment from "moment";
import Slider from "./slider";
import { nanoid } from "nanoid";
import blobService from "../../services/blob.service";
import { HomeIcon, IdentificationIcon, MailIcon, PaperClipIcon, PhoneIcon } from "@heroicons/react/outline";
import {
  PAYMENT_MODES,
  PAYMENT_MODES_RESPONSE,
  PREFERENCE_TYPES,
} from "../../constants";
import TrackApprovalsSlider from "../Billing/TrackApprovalsSlider";
import { returnPaymentType, calculateAgeByDOB, getDetailedAgeFromEpoch } from "../../utilities/commons";
import { RootState } from "../../redux/store";
import { Tooltip } from "antd";
import "antd/dist/antd.css";

const RefundModel = ({}: any) => {
  const router = useRouter();
  const { authToken }: any = useRouter().query;
  // const orderId: any = router.query.orderId;
  const depositId: any = router.query.depositId;
  const creditNoteId: any = router.query.creditNoteId;
  const [customerDetails, setCusomerDetails] = useState<any>();
  const [creditNoteAPIData, setCreditNodeAPIData] = useState<any>();
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [route, setRoute] = useState("");
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [totalUpdatedAmount, setTotalUpdatedAMount] = useState(0);
  const [
    getRefundAmountForCombinePaymentMode,
    setRefundAmountForCombinePaymentMode,
  ] = useState<any>(0);
  const [getRefundAmountForLoyaltyPoint, setRefundAmountForLoyaltyPoint] =
    useState<any>(0);
  const [getRefundAmountForDeposit, setRefundAmountForDeposit] =
    useState<any>(0);
  const {
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm();

  const [show, setShow] = useState(false);
  const [paymentMode, setPaymentMode] = useState<any>("neft");
  const [paymentModesList, setPaymentModesList] = useState<any>([]);
  const [cardDetails, setCardDetails] = useState<any>({
    cardNo: "",
    cardType: "",
  });
  const [bankName, setBankName] = useState<any>("");
  const defaultValueForDate: any = new Date(new Date().setDate(14));
  const [approvalListOrders, setApprovalListOrders] = useState<any>();
  const [showApprovalsSlider, setShowApprovalsSlider] = useState(false);
  const [
    transactionIdForCombinePaymentMode,
    setTransactionIdForCombinePaymentMode,
  ] = useState<any>("");
  const [transactionIdForloyaltyPoint, setTransactionIdForloyaltyPoint] =
    useState<any>("");
  const [transactionIdForDeposit, setTransactionIdForDeposit] =
    useState<any>("");

  const [remarkForCombinePaymentMode, setRemarkCombinePaymentMode] =
    useState<any>();
  const [remarkForLoyaltyPoint, setRemarkLoyaltyPoint] = useState<any>();
  const [remarkForDeposit, setRemarkDeposit] = useState<any>();

  const [
    refundDateForCombinePayementMode,
    setRefundDateForCombinePayementMode,
  ] = useState<any>();
  const [refundDateForLoyaltyPoint, setRefundDateForLoyaltyPoint] =
    useState<any>();
  const [refundDateForDeposit, setRefundDateForDeposit] = useState<any>();

  const [disableSubmitButton, setDisableSubmitButton] = useState(false);
  const [defaultValueForCombine, setDefaultValueForCombine] = useState(0);
  const [defaultValueForDeposit, setDefaultValueForDeposit] = useState(0);
  const [defaultValueForLoyaltyPoint, setDefaultValueForLoyaltyPoint] =
    useState(0);

  const [paymentDetails, setPaymentDetails] = useState<any>([]);
  const [refundedInfoData, setRefundedInfoData] = useState<any>();
  const [paymentMethod, setPayementMethod] = useState<any>();
  const [accountDetails, setAccountDetails] = useState<any>();
  const [refundMode, setRefundMode] = useState<any>();
  const [alertMessage, setAlertMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [patientDepositAppUserId, setPatientDepositAppUserId] = useState();
  const [patientDepositData, setPatientDepositData] = useState<any>([]);
  const [openDialog, setOpenDialog] = useState(false);

  const [uploadDocForCombinePaymentMode, setUploadDocForCombinePaymentMode] =
    useState<any>();
  const [uploadDocForLoyaltyPoint, setUploadDocForLoyaltyPoint] =
    useState<any>();
  const [uploadDocForDeposit, setUploadDocForDeposit] = useState<any>();

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const getScopes: any = useAppSelector(
    (state: RootState) => state.preferences
  );
  // console.log("loggedInUser", loggedInUser);
  const [isCombinedPaymentDone, setIsCombinedPaymentDone] = useState(false);
  const cardTypeOptions: string[] = ["VISA", "MASTER", "RUPAY"];
  const bankNamesList: string[] = [
    "SBI",
    "ICICI",
    "HDFC",
    "IDFC",
    "PAYMENT GATEWAY",
    "OTHERS",
  ];

  let deduction = 0;
  let updatedRefundedAmount = 0;

  const getCreditNodeData = async () => {
    let getCreditNoteData: any;
    getCreditNoteData = await creditNoteService
      .getCreditNoteByCreditNoteId(router.query.creditNoteId, authToken)
      .then(async (res: any) => {
        setCreditNodeAPIData(() => res?.data?.CreditNote);
        let paymentPreferences: any[] = getScopes.filter(
          (preferences: any) =>
            preferences.preferenceType === PREFERENCE_TYPES?.PAYMENT_MODES
        );
        let availableModes: any[] =
          paymentPreferences[0]?.preferenceInfo?.gateways.filter(
            (item: any) => item.isEnabled
          );
        availableModes = availableModes.map((item: any) => {
          return {
            label: returnPaymentType(item.gatewayName),
            value: item.gatewayName,
          };
        });
        availableModes = availableModes.filter(
          (item: any) => item.label !== undefined
        );
        if (res?.data?.CreditNote?.patientDepositId) {
          availableModes = availableModes.filter(
            (item: any) => !(item.value === "patient_deposit")
          );
        }
        if (res?.data?.CreditNote?.orderType === "pharmacy") {
          availableModes = availableModes.filter((item: any) => item.value !== 'patient_deposit');
        }
        setPaymentModesList(availableModes);
        // console.log(" res?.data?.CreditNote", res?.data?.CreditNote)
        setCusomerDetails(() => res?.data?.CreditNote?.customerInfo);
        setAccountDetails(
          () =>
            res?.data?.CreditNote?.refundInfo || res?.data?.CreditNote?.creditTo
        );
        setPatientDepositAppUserId(
          () => res?.data?.CreditNote?.customerInfo?.appUserId
        );
        getDataForOrderIdORDepositId(res?.data?.CreditNote);
        if (
          res?.data?.CreditNote?.refundInfo?.paymentMode ||
          res?.data?.CreditNote?.creditTo?.paymentMode
        ) {
          setPaymentMode(
            res?.data?.CreditNote?.refundInfo?.paymentMode ||
              res?.data?.CreditNote?.creditTo?.paymentMode
          );
        }
        if (
          res?.data?.CreditNote?.refundInfo?.paymentMode?.includes("card") ||
          res?.data?.CreditNote?.creditTo?.paymentMode?.includes("card")
        ) {
          setCardDetails({
            cardType: res?.data?.CreditNote?.refundInfo?.cardType,
            cardNo: res?.data?.CreditNote?.refundInfo?.cardNo,
          });
        } else if (
          res?.data?.CreditNote?.refundInfo?.paymentMode?.includes("upi")
        ) {
        }
        const refundedInfo = res?.data?.CreditNote?.refundedInfo?.flatMap(
          (innerArray: any) => innerArray
        );
        setRefundedInfoData(refundedInfo);
      });
  };

  var updatedAt = creditNoteAPIData?.metaInfo.updatedAt;
  var dateValueUpdateAt = updatedAt
    ? new Date(updatedAt * 1000).toISOString().slice(0, 16)
    : "";

  const getDataForOrderIdORDepositId = async (data: any) => {
    let medexOrder: any;
    let loyaltyPointsAmount = 0;
    let medexDepositAmount = 0;
    let refundedLoyaltyPointsAmount = 0;
    let refundedMedexDepositAmount = 0;
    let NEFTAmount = 0;
    let refundedNEFTAmount = 0;

    refundedNEFTAmount = data?.refundedInfo?.length
      ? data?.refundedInfo?.reduce(function (accumulator: any, item: any) {
          if (
            item.refundedMode !== PAYMENT_MODES_RESPONSE?.LOYALTYPOINT &&
            item.refundedMode !== PAYMENT_MODES_RESPONSE?.DEPOSIT
          ) {
            return Number(accumulator) + Number(item?.refundedAmount);
          } else {
            return Number(accumulator);
          }
        }, 0)
      : 0;

    refundedLoyaltyPointsAmount = data?.refundedInfo?.length
      ? data?.refundedInfo?.reduce(function (accumulator: any, item: any) {
          if (item.refundedMode === PAYMENT_MODES_RESPONSE?.LOYALTYPOINT) {
            return Number(accumulator) + Number(item?.refundedAmount);
          } else {
            return Number(accumulator);
          }
        }, 0)
      : 0;
    refundedMedexDepositAmount = data?.refundedInfo?.length
      ? data?.refundedInfo?.reduce(function (accumulator: any, item: any) {
          if (item.refundedMode === PAYMENT_MODES_RESPONSE?.DEPOSIT) {
            return Number(accumulator) + Number(item?.refundedAmount);
          } else {
            return Number(accumulator);
          }
        }, 0)
      : 0;

    setTotalUpdatedAMount(
      Number(refundedNEFTAmount) +
        Number(refundedLoyaltyPointsAmount) +
        Number(refundedMedexDepositAmount)
    );

    if (data?.orderId) {
      medexOrder = await ordersService.getOrderByOrderId(
        data?.orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      );
      setPaymentDetails(() => medexOrder?.data?.order?.payments);
      if (data?.orderId) {
        setAccountDetails(medexOrder?.data?.order?.refundInfo);
      }
      // const paymentDoneWithoutLoyaltyAndDeposit = medexOrder?.data?.order?.payments?.filter((item: any) => {
      //   if (item.paymentMethod !== "medex_patientDeposit" && item.paymentMethod !== "apollo_loyalty_points") {
      //     return item
      //   }
      // })
      NEFTAmount = medexOrder?.data?.order?.payments?.reduce(function (
        accumulator: any,
        item: any
      ) {
        if (
          item.paymentMethod !== PAYMENT_MODES_RESPONSE?.LOYALTYPOINT &&
          item.paymentMethod !== PAYMENT_MODES_RESPONSE?.DEPOSIT
        ) {
          return Number(accumulator) + Number(item?.paymentAmount / 100);
        } else {
          return Number(accumulator);
        }
      },
      0);
      loyaltyPointsAmount = medexOrder?.data?.order?.payments?.reduce(function (
        accumulator: any,
        item: any
      ) {
        if (item.paymentMethod === PAYMENT_MODES_RESPONSE?.LOYALTYPOINT) {
          return Number(accumulator) + Number(item?.paymentAmount / 100);
        } else {
          return Number(accumulator);
        }
      },
      0);
      medexDepositAmount = medexOrder?.data?.order?.payments?.reduce(function (
        accumulator: any,
        item: any
      ) {
        if (item.paymentMethod === PAYMENT_MODES_RESPONSE?.DEPOSIT) {
          return Number(accumulator) + Number(item?.paymentAmount / 100);
        } else {
          return Number(accumulator);
        }
      },
      0);
    } else if (data?.depositId) {
      setPaymentDetails([]);
      medexOrder = await depositservice
        .depositHistoryByDepositId(data?.depositId)
        .then((res) => res.data?.depositData);
      setPatientDepositData(medexOrder);
      setPaymentDetails(() => medexOrder[0]?.payments);

      NEFTAmount = medexOrder[0]?.payments?.reduce(function (
        accumulator: any,
        item: any
      ) {
        if (
          item.paymentMethod !== PAYMENT_MODES_RESPONSE?.LOYALTYPOINT &&
          item.paymentMethod !== PAYMENT_MODES_RESPONSE?.DEPOSIT
        ) {
          return Number(accumulator) + Number(item?.paymentAmount / 100);
        } else {
          Number(accumulator);
        }
      },
      0);

      loyaltyPointsAmount = medexOrder[0]?.payments?.reduce(function (
        accumulator: any,
        item: any
      ) {
        if (item.paymentMethod === PAYMENT_MODES_RESPONSE?.LOYALTYPOINT) {
          return Number(accumulator) + Number(item?.paymentAmount / 100);
        } else {
          Number(accumulator);
        }
      },
      0);
      medexDepositAmount = medexOrder[0]?.payments?.reduce(function (
        accumulator: any,
        item: any
      ) {
        if (item.paymentMethod === PAYMENT_MODES_RESPONSE?.DEPOSIT) {
          return Number(accumulator) + Number(item?.paymentAmount / 100);
        } else {
          Number(accumulator);
        }
      },
      0);
    } else if (data?.patientDepositId) {
      medexOrder =
        await patientDepositService.getPatientDepositHistoryByAppUserId(
          data?.customerInfo?.appUserId
        );

      setPaymentDetails(() => medexOrder?.data?.getHistory?.[0]?.paymentInfo);
      const paymentDoneWithoutLoyaltyAndDeposit =
        medexOrder?.data?.getHistory?.[0]?.paymentInfo?.filter((item: any) => {
          if (
            item.paymentMethod !== PAYMENT_MODES_RESPONSE?.DEPOSIT &&
            item.paymentMethod !== PAYMENT_MODES_RESPONSE?.LOYALTYPOINT
          ) {
            return item;
          }
        });
      if (paymentDoneWithoutLoyaltyAndDeposit?.length) {
        setIsCombinedPaymentDone(true);
      }

      let patientDepositUpdatedSchema = {
        // "totalBalance": patientDepositData?.totalBalance - creditNoteAPIData?.totalAmount,
        transactionAmount: Number(data?.creditAmount),
        transactionType: "debit",
        holdFunds:
          Number(patientDepositData?.holdFunds) - Number(data?.creditAmount) > 0
            ? patientDepositData?.holdFunds - creditNoteAPIData?.creditAmount
            : 0,
      };

      // let updatedFundAmount = await patientDepositService.createPatientDeposit(
      //   patientDepositUpdatedSchema
      // );
    }

    if (
      Number(data?.creditAmount) -
        Number(refundedNEFTAmount) -
        Number(refundedLoyaltyPointsAmount) -
        Number(refundedMedexDepositAmount) >=
      0
    ) {
      setRefundAmountForCombinePaymentMode(
        () =>
          Number(data?.creditAmount) -
          Number(refundedNEFTAmount) -
          Number(refundedLoyaltyPointsAmount) -
          Number(refundedMedexDepositAmount)
      );

      if (data?.creditTo?.paymentMode !== "patient_deposit") {
        setDefaultValueForCombine(
          () =>
            Number(data?.creditAmount) -
            Number(refundedNEFTAmount) -
            Number(refundedLoyaltyPointsAmount) -
            Number(refundedMedexDepositAmount)
        );
      } else {
        setRefundAmountForDeposit(
          () => Number(medexDepositAmount) - Number(refundedMedexDepositAmount)
        );
      }
      setRefundAmountForLoyaltyPoint(
        () => Number(loyaltyPointsAmount) - Number(refundedLoyaltyPointsAmount)
      );
    }
  };

  useEffect(() => {
    getCreditNodeData();
    getDefaultDateTime();
  }, [router?.query?.creditNoteId, totalUpdatedAmount]);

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
      let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${
        monthAge == -1 ? 11 : monthAge
      }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
      return age;
    }
  };

  const handleTransactionIdForDeposit = (e: any) => {
    setTransactionIdForDeposit(e.target.value);
  };

  const handleTransactionIdForCombinePaymentMode = (e: any) => {
    setTransactionIdForCombinePaymentMode(e.target.value);
    setTransactionIdForDeposit(e.target.value);
    setTransactionIdForloyaltyPoint(e.target.value);
  };
  const handleTransactionIdForLoyaltyPoint = (e: any) => {
    setTransactionIdForloyaltyPoint(e.target.value);
  };

  const handleRemarkForCombinePaymentMode = (e: any) => {
    setRemarkCombinePaymentMode(e.target.value);
    setRemarkDeposit(e.target.value);
    setRemarkLoyaltyPoint(e.target.value);
  };

  const handleRemarkForLoyaltyPoint = (e: any) => {
    setRemarkLoyaltyPoint(e.target.value);
  };
  const handleRemarkForDeposit = (e: any) => {
    setRemarkDeposit(e.target.value);
  };

  const handleRefundDateForCombinePayementMode = (e: any) => {
    setRefundDateForCombinePayementMode(e.target.value);
    setRefundDateForLoyaltyPoint(e.target.value);
    setRefundDateForDeposit(e.target.value);
  };

  const handleRefundDateForLoyaltyPoint = (e: any) => {
    setRefundDateForLoyaltyPoint(e.target.value);
  };

  const handleRefundDateForDeposit = (e: any) => {
    setRefundDateForDeposit(e.target.value);
  };

  const handleRefundAmountForCombinePaymentMode = (e: any) => {
    // debugger;
    const deduction =
      Number(creditNoteAPIData?.creditAmount) -
      Number(totalUpdatedAmount) -
      Number(defaultValueForDeposit ? defaultValueForDeposit : 0) -
      Number(defaultValueForLoyaltyPoint ? defaultValueForLoyaltyPoint : 0);

    if (Number(truncateToFixed(Number(deduction),2)) >= e.target.value) {
      setDefaultValueForCombine(e.target.value);
      // setDefaultValueForDeposit(e.target.value);
    } else {
      setAlertMessage("Please enter correct value");
      setOpen(true);
      return;
    }
  };

  const handleRefundAmountForDeposit = (e: any) => {
    const deduction =
      Number(creditNoteAPIData?.creditAmount) -
      Number(totalUpdatedAmount) -
      (defaultValueForCombine ? defaultValueForCombine : 0) -
      (defaultValueForLoyaltyPoint ? defaultValueForLoyaltyPoint : 0);
    console.log(deduction, "deductiondeduction");
    if (deduction >= e.target.value) {
      setDefaultValueForDeposit(e.target.value);
    } else {
      setAlertMessage("Please Enter Correct Amount");
      setOpen(true);
      return;
    }
  };

  const handleRefundAmountForLoyaltyPoint = (e: any) => {
    const deduction =
      Number(creditNoteAPIData?.creditAmount) -
      Number(totalUpdatedAmount) -
      (defaultValueForCombine ? defaultValueForCombine : 0) -
      (defaultValueForDeposit ? defaultValueForDeposit : 0);
    // console.log("deduction222", getRefundAmountForLoyaltyPoint, deduction, defaultValueForCombine, defaultValueForDeposit)

    if (e.target.value <= getRefundAmountForLoyaltyPoint) {
      if (deduction >= e.target.value) {
        setDefaultValueForLoyaltyPoint(e.target.value);
      } else {
        setAlertMessage("Please enter correct value");
        setOpen(true);
        return;
      }
    } else {
      setAlertMessage("Please enter correct value");
      setOpen(true);
      return;
    }
  };

  const updateRefundInfo = () => {
    setAlertMessage("Updated Successfully");
    setOpen(true);
    setTimeout(() => {
      router.reload();
    }, 1000);
    // window.open(`${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/refundedReceiptPDF?creditNoteId=${creditNoteAPIData?.creditNoteId}&authToken=${exchangeToken}&creditNoteDownload=true`);
    // router.push(`/refundDashboard/refundDashboard`);
  };

  const openModel = () => {
    setShowModel(true);
  };

  const showSlider = (e: any) => {
    setShow(true);
  };
  const showTrackApprovalsSlider = async (e: any) => {
    let objapprovalListOrders: any = [];
    const getApprovalsList = await ordersService
      .trackApprovalLog(creditNoteAPIData?.orderId)
      .then((res) => {
        for (let i = 0; i < res?.data?.approvalList?.length; i++) {
          objapprovalListOrders.push(res?.data?.approvalList?.[i]);
          // console.log(res?.data?.approvalList?.[i], "res?.data?.approvalList");
          // for (let j = 0; j < res?.data?.approvalList?.[i]?.changeLog?.length; j++) {
          //   objapprovalListOrders.push(res?.data?.approvalList?.[i]?.changeLog?.[j]);
          // }
        }
        setApprovalListOrders(() => objapprovalListOrders);
      });
    setShowApprovalsSlider(true);
  };

  const fileHandlerForCombinePayment = async (event: any) => {
    const file = event.target.files;
    let reader = new FileReader();
    reader?.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
    };
    const formData = new FormData();
    formData.append("file", file[0]);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const uploadResult = await blobService.uploadBlob(data);
    let doc = {
      url: uploadResult?.data?.data?.blobUrl,
      documentName: uploadResult?.data?.data?.extraInfo?.fileOriginalName,
    };
    setUploadDocForCombinePaymentMode(doc);
    setUploadDocForDeposit(doc);
    setUploadDocForLoyaltyPoint(doc);
  };

  const fileHandlerForDeposit = async (event: any) => {
    const file = event.target.files;
    let reader = new FileReader();
    reader?.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
    };
    const formData = new FormData();
    formData.append("file", file[0]);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const uploadResult = await blobService.uploadBlob(data);
    let doc = {
      url: uploadResult?.data?.data?.blobUrl,
      documentName: uploadResult?.data?.data?.extraInfo?.fileOriginalName,
    };
    setUploadDocForDeposit(doc);
  };

  const fileHandlerForLoyaltyPoint = async (event: any) => {
    const file = event.target.files;
    let reader = new FileReader();
    reader?.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
    };
    const formData = new FormData();
    formData.append("file", file[0]);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const uploadResult = await blobService.uploadBlob(data);
    let doc = {
      url: uploadResult?.data?.data?.blobUrl,
      documentName: uploadResult?.data?.data?.extraInfo?.fileOriginalName,
    };
    setUploadDocForLoyaltyPoint(doc);
  };

  let totalRefundedAmount = 0; //= creditNoteAPIData?.refundedInfo?.length > 0 ? creditNoteAPIData?.refundedInfo?.reduce((total: number, mode: any) => total + mode.refundedAmount, 0) : 0;
  const handleSubmitToAPI = async () => {
    let tempRefundAmountArray: any = [];
    let refundAmontArray: any = [];
    if (
      defaultValueForCombine > 0 &&
      !(
        paymentMode?.includes("patient_deposit") ||
        paymentMode?.includes("one_apollo")
      )
    ) {
      if (!refundDateForCombinePayementMode) {
        setAlertMessage("NEFT Refund Date is required");
        setOpen(true);
        return;
      } else if (transactionIdForCombinePaymentMode.trim().length === 0) {
        setAlertMessage("Enter NEFT Transaction ID");
        setOpen(true);
        return;
      } else if (!remarkForCombinePaymentMode) {
        setAlertMessage("NEFT Remark is required");
        setOpen(true);
        return;
      } else if (!uploadDocForCombinePaymentMode) {
        setAlertMessage("NEFT Receipt is required");
        setOpen(true);
        return;
      } else {
        refundAmontArray = {
          refundedMode: returnPaymentType(paymentMode),
          refundedAmount: Number(defaultValueForCombine),
          transactionReferenceNo: transactionIdForCombinePaymentMode,
          transactionDate: Math.floor(
            new Date(refundDateForCombinePayementMode).getTime() / 1000
          ),
          refundedRemarks: remarkForCombinePaymentMode,
          uploadDoc: uploadDocForCombinePaymentMode,
          paymentGateway: returnPaymentType(paymentMode),
          paymentReceivedBy: loggedInUser?.metaInfo?.updatedBy,
        };
        tempRefundAmountArray.push({ ...refundAmontArray });
      }
    }

    if (patientDepositAppUserId && paymentMode === "patient_deposit") {
      const patientDepositFilter: any =
        await patientDepositService.getPatientDepositByAppUserId(
          patientDepositAppUserId
        );
      if (defaultValueForCombine > 0) {
        if (
          patientDepositFilter?.data?.singlePatientDepositData === null ||
          patientDepositFilter?.data?.singlePatientDepositData === undefined
        ) {
          setAlertMessage("Please Add Patient Deposit Before Process ");
          setOpen(true);
          return;
        } else if (!refundDateForDeposit) {
          setAlertMessage("Deposit Refund Date is required");
          setOpen(true);
          return;
        } else if (transactionIdForDeposit.trim().length === 0) {
          setAlertMessage("Enter Deposit Transaction ID");
          setOpen(true);
          return;
        } else if (!remarkForDeposit) {
          setAlertMessage("Deposit Remark is required");
          setOpen(true);
          return;
        } else if (!uploadDocForDeposit) {
          setAlertMessage("Deposit Receipt is required");
          setOpen(true);
          return;
        } else {
          refundAmontArray = {
            refundedMode: "medex_patientDeposit",
            // creditNoteAPIData?.patientDepositId
            //   ? PAYMENT_MODES?.SELF_REFUND
            //   : creditNoteAPIData?.orderId
            //   ? PAYMENT_MODES?.Bill_Credit
            //   : creditNoteAPIData?.depositId
            //   ? PAYMENT_MODES?.DEPOSIT_Credit
            //   : PAYMENT_MODES?.REFUND,
            paymentMode: "medex_patientDeposit",
            refundedAmount: Number(defaultValueForCombine),
            transactionReferenceNo: transactionIdForDeposit,
            transactionDate: Math.floor(
              new Date(refundDateForDeposit).getTime() / 1000
            ),
            refundedRemarks: remarkForDeposit,
            uploadDoc: uploadDocForDeposit,
            paymentGateway: PAYMENT_MODES_RESPONSE?.DEPOSIT,
            paymentReceivedBy: loggedInUser?.metaInfo?.updatedBy,
          };
          tempRefundAmountArray.push({ ...refundAmontArray });
        }
      }
    }

    if (defaultValueForCombine > 0 && paymentMode === "one_apollo") {
      if (!refundDateForLoyaltyPoint) {
        setAlertMessage("Loyalty Point Refund Date is required");
        setOpen(true);
        return;
      } else if (transactionIdForloyaltyPoint.trim().length === 0) {
        setAlertMessage("Enter Loyalty Point Transaction ID");
        setOpen(true);
        return;
      } else if (!remarkForLoyaltyPoint) {
        setAlertMessage("Loyalty Point Remark is required");
        setOpen(true);
        return;
      } else if (!uploadDocForLoyaltyPoint) {
        setAlertMessage("Loyalty Point Receipt is required");
        setOpen(true);
        return;
      } else {
        (refundAmontArray = {
          refundedMode: PAYMENT_MODES?.LOYALTYPOINT,
          paymentMode: PAYMENT_MODES?.LOYALTYPOINT,
          refundedAmount: Number(defaultValueForCombine),
          transactionReferenceNo: transactionIdForloyaltyPoint,
          transactionDate: Math.floor(
            new Date(refundDateForLoyaltyPoint).getTime() / 1000
          ),
          refundedRemarks: remarkForLoyaltyPoint,
          uploadDoc: uploadDocForLoyaltyPoint,
          paymentGateway: PAYMENT_MODES_RESPONSE?.LOYALTYPOINT,
          paymentReceivedBy: loggedInUser?.metaInfo?.updatedBy,
        }),
          tempRefundAmountArray.push({ ...refundAmontArray });
      }
    }
    setDisableSubmitButton(true);
    totalRefundedAmount =
      tempRefundAmountArray.length > 0
        ? totalRefundedAmount +
          tempRefundAmountArray?.reduce(
            (total: number, mode: any) => total + mode.refundedAmount,
            0
          )
        : 0;
    let CreditNotesData = {
      creditNoteId: creditNoteAPIData?.creditNoteId,
      invoiceId: creditNoteAPIData?.invoiceId,
      orderId: creditNoteAPIData?.orderId,
      depositId: creditNoteAPIData?.depositId,
      patientDepositId: creditNoteAPIData?.patientDepositId,
      clientId: creditNoteAPIData?.clientId,
      status:
        Number(creditNoteAPIData?.creditAmount) ===
        Number(totalUpdatedAmount) + Number(totalRefundedAmount)
          ? "refunded"
          : "partially refunded",
      creditNoteDisplayId: creditNoteAPIData?.creditNoteDisplayId,
      createdAt: creditNoteAPIData?.createdAt, // epoch time at which the credit note was created.
      customerInfo: creditNoteAPIData?.customerInfo,
      employerInfo: creditNoteAPIData?.employerInfo,
      refBillId: creditNoteAPIData?.refBillId,
      facilityInfo: creditNoteAPIData?.facilityInfo,

      lineItems: creditNoteAPIData?.lineItems, // items against refund

      rateCardInfo: creditNoteAPIData?.lineItems.rateCardInfo,

      totalAmount: creditNoteAPIData?.totalAmount,
      creditAmount: creditNoteAPIData?.creditAmount,
      creditTo: creditNoteAPIData?.creditTo,
      templateInfo: creditNoteAPIData?.templateInfo,

      notes: creditNoteAPIData?.notes, //short note for the credit note

      metaInfo: creditNoteAPIData?.metaInfo,
      refundInfo: {
        accountName: accountDetails?.accountName,
        accountNo: accountDetails?.accountNo,
        ifsc: accountDetails?.ifsc,
        bankName: accountDetails?.bankName,
        documents: accountDetails?.documents,
        paymentMode: paymentMode,
        cardDetails: {},
        upiDetails: {},
      },
      refundedInfo: tempRefundAmountArray,
    };

    if (paymentMode?.includes("card")) {
      CreditNotesData = {
        ...CreditNotesData,
        refundInfo: {
          ...CreditNotesData.refundInfo,
          cardDetails: {
            ...cardDetails,
          },
        },
      };
    } else if (paymentMode?.includes("upi")) {
      CreditNotesData = {
        ...CreditNotesData,
        refundInfo: {
          ...CreditNotesData.refundInfo,
          upiDetails: {
            bankType: bankName,
            upiId: "",
          },
        },
      };
    }
    let updateAhllCreditNote =
      await creditNoteService.updateAhllCreditNoteByCreditNoteId(
        CreditNotesData?.facilityInfo?.facilityId,
        CreditNotesData
      ); //loggedInUser?.decodedTokenInfo?.facility?.facilityId

    updateRefundInfo();
  };

  const getDefaultDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, "0");
    const day = now.getDate().toString().padStart(2, "0");
    const hours = now.getHours().toString().padStart(2, "0");
    const minutes = now.getMinutes().toString().padStart(2, "0");

    const currentDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;
    setRefundDateForCombinePayementMode(currentDateTime);
    setRefundDateForDeposit(currentDateTime);
    setRefundDateForLoyaltyPoint(currentDateTime);
  };

  function getSafeDefaultDateTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, "0");
    const day = now.getDate().toString().padStart(2, "0");
    const hours = now.getHours().toString().padStart(2, "0");
    const minutes = now.getMinutes().toString().padStart(2, "0");

    const currentDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;

    return currentDateTime;
  }

  function handlePaymentMode(e: React.ChangeEvent<HTMLSelectElement>) {
    setPaymentMode(e.target.value);
  }

  function getBankDetails(e: React.ChangeEvent<HTMLSelectElement>) {
    if (paymentMode?.includes("card")) {
      setCardDetails((prevVal: any) => ({
        ...prevVal,
        cardType: e.target.value,
      }));
    } else if (paymentMode?.includes("upi")) {
      setBankName(e.target.value);
    }
  }

  function handleValidation(): boolean {
    let result: boolean =
      ((refundDateForCombinePayementMode &&
        transactionIdForCombinePaymentMode &&
        remarkForCombinePaymentMode &&
        uploadDocForCombinePaymentMode) ||
        (refundDateForDeposit &&
          transactionIdForDeposit &&
          remarkForDeposit &&
          uploadDocForDeposit) ||
        (refundDateForLoyaltyPoint &&
          transactionIdForloyaltyPoint &&
          remarkForLoyaltyPoint &&
          uploadDocForLoyaltyPoint)) &&
      disableSubmitButton === false;
    if (paymentMode?.includes("card")) {
      if (cardDetails?.cardNo?.length <= 3 || cardDetails?.cardType?.length === 0) {
        return false;
      }
      return result;
    } else if (paymentMode?.includes("upi")) {
      if (bankName.length === 0) {
        return false;
      }
      return result;
    } else {
      return result;
    }
  }

  function handleCardNo(e: any) {
    // Remove non-numeric characters from the input value
    const numericValue = e.target.value.replace(/\D/g, "");
    // Update the state only if the resulting value is numeric
    if (/^[0-9]*$/.test(numericValue)) {
      setCardDetails((prevVal: any) => ({
        ...prevVal,
        cardNo: numericValue,
      }));
    }
  }

  console.log(customerDetails);

  return (
    <div className="w-full">
      <TrackApprovalsSlider
        show={showApprovalsSlider}
        setShow={setShowApprovalsSlider}
        approvalListOrders={approvalListOrders}
      />
      <div>
        <div className="border-b">
          {/* <div className="p-4 bg-surface mb-2  font-semibold text-center">Customer Details</div> */}
          <div className="bg-surface border-b">
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
              <div className="m-3 sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Customer
                </dt>
                <dd className="text-base flex flex-col text-secondary-900">
                  {customerDetails?.fullName}
                  <span className="text-xs">
                    ({customerDetails?.dob ? calculateAgeByDOB(customerDetails?.dobInEpoch) : calculateAgeByDOB(customerDetails?.dobInEpoch)} |{" "}
                    {customerDetails?.gender})
                  </span>
                </dd>
              </div>

              <div className="m-3 sm:col-span-1">
                <div className="">
                  <dt className="text-sm font-medium text-secondary-500">
                    Customer Identifier
                  </dt>
                    <dd className="m-0 mr-4 inline-flex font-semibold underline flex items-center gap-1 text-blue-900">
                      <IdentificationIcon width={20} height={20} />
                  <Tooltip title="Customer Dashboard">
                      <button
                        className="font-semibold text-md"
                        onClick={() =>
                          Router.push(`/customer/${customerDetails?.medexUID}`)
                        }
                      >
                        {customerDetails?.appUserDisplayId
                          ? customerDetails?.appUserDisplayId
                          : customerDetails?.uhid}
                      </button>
                  </Tooltip>
                    </dd>
                </div>
              </div>

              <div className="m-3 sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Contact Info
                </dt>
                <dd className="mt-1 text-sm text-secondary-900">
                  <span className="flex items-center gap-1">
                    <PhoneIcon width={16} height={16} /> {customerDetails?.phone}
                  </span>
                  <span></span>
                  <span className="lg:break-all flex items-center gap-1">
                   <MailIcon width={16} height={16} /> {customerDetails?.email}
                  </span>
                </dd>
              </div>

              <div className="m-3 sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Address
                </dt>
                <dd className="mt-1 text-sm flex items-start gap-1 text-secondary-900">
                  <HomeIcon width={20} height={20} />{customerDetails?.address
                    ? customerDetails?.address
                    : "Not Available"}
                </dd>
              </div>
            </div>
          </div>
          <div className="p-2 bg-surface font-semibold text-base text-center">
            Credit Note Detail
          </div>

          <div className="border-b border-gray-200 px-4 py-4">
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Status
                </dt>
                {creditNoteAPIData?.status ? (
                  <dd className="w-max border-green-500 border-2 bg-green-50 text-green-800 text-sm font-medium  px-2.5 py-0.5 rounded-md dark:bg-green-200 dark:text-green-900 capitalize">
                    <a className="text-gray-900 font-semibold">
                      {creditNoteAPIData?.status
                        ? creditNoteAPIData?.status
                        : null}
                    </a>
                  </dd>
                ) : null}
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Credit Note Id
                </dt>
                {creditNoteAPIData?.creditNoteDisplayId ? (
                  <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                    <a>
                      {creditNoteAPIData?.creditNoteDisplayId
                        ? creditNoteAPIData?.creditNoteDisplayId
                        : null}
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

              {creditNoteAPIData?.patientDepositId ? null : (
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
              )}
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Credit Amount
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>
                    {creditNoteAPIData?.creditAmount
                      ? isFloat(Number(creditNoteAPIData?.creditAmount))
                        ? Number(creditNoteAPIData?.creditAmount).toFixed(2)
                        : Number(creditNoteAPIData?.creditAmount) + ".00"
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
                      ? isFloat(Number(creditNoteAPIData?.totalAmount))
                        ? Number(creditNoteAPIData?.totalAmount).toFixed(2)
                        : Number(creditNoteAPIData?.totalAmount) + ".00"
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
                      ? /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(
                          creditNoteAPIData?.createdAt
                        )
                        ? new Date(
                            creditNoteAPIData?.createdAt
                          ).toLocaleString()
                        : new Date(
                            creditNoteAPIData?.createdAt * 1000
                          ).toLocaleString()
                      : "--"}
                  </a>
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Remarks
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>
                    {creditNoteAPIData?.notes ? creditNoteAPIData?.notes : "--"}
                  </a>
                </dd>
              </div>
            </div>
          </div>

          <div className="align-middle inline-block w-full">
            {creditNoteAPIData?.lineItems?.length > 0 ? (
              <>
                <div className="p-2 bg-surface text-base font-semibold text-center">
                  Package Details
                </div>
                <div className="border-b border-gray-200 px-4 py-2">
                  <div className="overflow-x-auto sm:-mx-6 lg:-mx-11">
                    <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
                      <div className="shadow overflow-hidden border-b border-gray-200 ">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-background">
                            <tr>
                              <th
                                scope="col"
                                className="px-4 py-3 text-center text-xs font-medium  tracking-wider"
                              >
                                S.NO
                              </th>
                              <th
                                scope="col"
                                className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                              >
                                ITEM NAME
                              </th>

                              <th
                                scope="col"
                                className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                              >
                                RATE CARD
                              </th>

                              <th
                                scope="col"
                                className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                              >
                                ITEM STATUS
                              </th>

                              <th
                                scope="col"
                                className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                              >
                                UNIT PRICE
                              </th>
                              <th
                                scope="col"
                                className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                              >
                                QUANTITY
                              </th>

                              <th
                                scope="col"
                                className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                              >
                                DISCOUNT
                              </th>

                              <th
                                scope="col"
                                className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                              >
                                GROSS VALUE
                              </th>

                              <th
                                scope="col"
                                className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                              >
                                DISCOUNTED GROSS VALUE
                              </th>

                              <th
                                scope="col"
                                className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                              >
                                TAX AMOUNT
                              </th>
                              {creditNoteAPIData?.sponsorshipAmount > 0 ? (
                                <th
                                  scope="col"
                                  className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                                >
                                  SPONSORED AMOUNT (%)
                                </th>
                              ) : null}

                              <th
                                scope="col"
                                className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                              >
                                NET VALUE
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-onPrimary divide-y divide-gray-200">
                            {creditNoteAPIData?.lineItems?.[0]
                              ? creditNoteAPIData?.lineItems.map(
                                  (contest: any, idx: any) => {
                                    return (
                                      <tr key={idx}>
                                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                          {idx + 1}
                                        </td>
                                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                          {contest?.itemName
                                            ? contest?.itemName
                                            : "--"}
                                        </td>
                                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                          {contest?.rateCardInfo?.rateCardName
                                            ? contest?.rateCardInfo
                                                ?.rateCardName
                                            : "--"}
                                        </td>
                                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                          {contest?.status
                                            ? contest?.status
                                            : "--"}
                                        </td>
                                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                          {contest?.unitPrice
                                            ? isFloat(
                                                Number(contest?.unitPrice)
                                              )
                                              ? Number(
                                                  contest?.unitPrice
                                                ).toFixed(2)
                                              : Number(contest?.unitPrice) +
                                                ".00"
                                            : "0.00"}
                                        </td>
                                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                          {contest?.quantity
                                            ? Number(contest?.quantity)
                                            : 0}
                                        </td>
                                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                          {contest?.discountInfo?.discount
                                            ? Number(
                                                contest?.discountInfo?.discount
                                              )
                                            : 0}
                                          {"%"}
                                        </td>
                                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                          {isNaN(contest?.price)
                                            ? "0.00"
                                            : isFloat(Number(contest?.price))
                                            ? Number(contest?.price).toFixed(2)
                                            : Number(contest?.price) + ".00"}
                                        </td>
                                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                          {isNaN(contest?.priceAfterDiscount)
                                            ? "0.00"
                                            : isFloat(
                                                Number(
                                                  contest?.priceAfterDiscount
                                                )
                                              )
                                            ? Number(
                                                contest?.priceAfterDiscount
                                              ).toFixed(2)
                                            : Number(
                                                contest?.priceAfterDiscount
                                              ) + ".00"}
                                        </td>
                                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                          {isNaN(contest?.taxAmount)
                                            ? "0.00"
                                            : isFloat(
                                                Number(contest?.taxAmount)
                                              )
                                            ? Number(
                                                contest?.taxAmount
                                              ).toFixed(2)
                                            : Number(contest?.taxAmount) +
                                              ".00"}
                                        </td>
                                        {creditNoteAPIData?.sponsorshipAmount ? (
                                          <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                            {isNaN(contest?.sponsorshipAmount)
                                              ? "0.00"
                                              : isFloat(
                                                  Number(
                                                    contest?.sponsorshipAmount
                                                  )
                                                )
                                              ? Number(
                                                  contest?.sponsorshipAmount
                                                ).toFixed(2)
                                              : Number(
                                                  contest?.sponsorshipAmount
                                                ) + ".00"}
                                          </td>
                                        ) : null}
                                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                          {/* {contest?.netValue ? contest?.netValue : 0} */}
                                          {contest.totalAfterDiscount
                                            ? isFloat(
                                                Number(
                                                  contest.totalAfterDiscount
                                                )
                                              )
                                              ? Number(
                                                  contest.totalAfterDiscount
                                                ).toFixed(2)
                                              : Number(
                                                  contest.totalAfterDiscount
                                                ) + ".00"
                                            : contest.netValue
                                            ? isFloat(Number(contest.netValue))
                                              ? Number(
                                                  contest.netValue
                                                ).toFixed(2)
                                              : Number(contest.netValue) + ".00"
                                            : "0.00"}
                                        </td>
                                      </tr>
                                    );
                                  }
                                )
                              : null}
                          </tbody>
                        </table>
                      </div>
                      {creditNoteAPIData?.depositId ? (
                        <div className="px-2 w-max">
                          <button
                            onClick={(e) => showSlider(e)}
                            // disabled={apiData?.status == MedexOrderStatus?.CLOSED}
                            className={
                              "underline text-blue-800 mt-2 cursor-pointer font-semibold"
                            }
                          >
                            Payment Details
                          </button>
                        </div>
                      ) : null}

                      {creditNoteAPIData?.orderId ? (
                        <div className="px-2 w-max">
                          <button
                            onClick={(e) => showSlider(e)}
                            // disabled={apiData?.status == MedexOrderStatus?.CLOSED}
                            className={
                              "underline text-blue-800 mt-2 cursor-pointer font-semibold"
                            }
                          >
                            Payment Details
                          </button>
                        </div>
                      ) : null}

                      {
                        <div className="px-2 float-right">
                          <button
                            onClick={(e) => showTrackApprovalsSlider(e)}
                            className="underline text-blue-800 font-semibold cursor-pointer"
                          >
                            Track Approval
                          </button>
                        </div>
                      }
                    </div>
                  </div>
                </div>
              </>
            ) : null}
            {creditNoteAPIData?.patientDepositId ? (
              <div className="px-2 w-max">
                <button
                  onClick={(e) => showSlider(e)}
                  // disabled={apiData?.status == MedexOrderStatus?.CLOSED}
                  className={"underline text-blue-800 mt-2 mr-2 w-max cursor-pointer font-semibold"}
                >
                  Payment Details
                </button>
              </div>
            ) : null}
          </div>
          {creditNoteAPIData?.creditTo?.clientType === "employer" ? (
            <>
              <div className="p-4 bg-surface font-semibold my-5 text-center">
                Sponsor Details
              </div>
              <div className="border-b border-gray-200 px-4 py-6">
                <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
                  <div className="md:col-span-1">
                    <dt className="text-sm font-medium text-secondary-500">
                      Sponsor Name
                    </dt>
                    <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                      <a>
                        {creditNoteAPIData?.creditTo?.name
                          ? creditNoteAPIData?.creditTo?.name
                          : "--"}
                      </a>
                    </dd>
                  </div>
                  <div className="md:col-span-1">
                    <dt className="text-sm font-medium text-secondary-500">
                      Client Type
                    </dt>
                    <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                      <a>
                        {creditNoteAPIData?.creditTo?.clientType
                          ? creditNoteAPIData?.creditTo?.clientType
                          : "--"}
                      </a>
                    </dd>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="p-2 text-base bg-surface font-semibold my-2 text-center">
                Account Details
              </div>
              <div className="border-b border-gray-200 px-4 py-6">
                <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
                  <div className="sm:col-span-1">
                    <dt className="text-sm font-medium text-secondary-500">
                      Account Holder Name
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
                        {accountDetails?.ifsc ? accountDetails?.ifsc : "--"}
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
            </>
          )}
        </div>
        {creditNoteAPIData?.creditTo?.clientType === "employer" ||
        creditNoteAPIData?.status === "cancel_without_refund" ? null : (
          <>
            {creditNoteAPIData?.status !== "refunded" ? (
              <div>
                <div className="p-2 text-base bg-surface  font-semibold my-2 text-center">
                  Enter Refund Details
                </div>
                <>
                  <div className="w-full border-b border-gray-200 px-4 py-6">
                    <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2 mb-3">
                      <div className="relative h-8 px-3 py-2">
                        <label
                          htmlFor="paymentMode"
                          className="absolute -top-2 inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                        >
                          Payment Mode
                          <span className="text-red-700">*</span>
                        </label>
                        <Controller
                          render={({ field }) => (
                            // <input
                            //   {...field}
                            //   type="text"
                            //   name="paymentMode"
                            //   id="paymentMode"
                            //   value={returnPaymentType(creditNoteAPIData?.creditTo?.paymentMode || creditNoteAPIData?.refundInfo?.paymentMode) || "NEFT"}
                            //   disabled={true}
                            //   className="relative h-8 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600"
                            //   // className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            //   placeholder="NEFT"
                            // />
                            <select
                              {...field}
                              value={paymentMode}
                              onChange={(
                                e: React.ChangeEvent<HTMLSelectElement>
                              ) => handlePaymentMode(e)}
                              className="h-10 w-60 rounded-md border border-gray-300 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600"
                              placeholder="Select Payment Mode"
                            >
                              <option value={""}>Select Payment Mode</option>
                              {paymentModesList.map((item: any) => (
                                <option value={item.value}>{item.label}</option>
                              ))}
                            </select>
                          )}
                          name="paymentMode"
                          control={control}
                          rules={{ required: true }}
                        />
                        {errors.paymentMode &&
                          errors.paymentMode.type === "required" && (
                            <p
                              role="alert"
                              className="text-red-500 text-xs pt-1"
                            >
                              Payment Mode is required
                            </p>
                          )}
                      </div>
                      <div className="relative px-3 py-2">
                        <label
                          htmlFor="paymentAmount"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                        >
                          Payment Amount
                          <span className="text-red-700">*</span>
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              type="number"
                              // name="paymentAmount"
                              id="paymentAmount"
                              min="0"
                              {...field}
                              onChange={handleRefundAmountForCombinePaymentMode}
                              defaultValue={truncateToFixed(Number(defaultValueForCombine),2)}
                              value={truncateToFixed(Number(defaultValueForCombine),2)}
                              className="relative col-span-6 h-8 md:col-span-6 rounded-md border border-gray-300 px-3 py-2"
                              // className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                              placeholder="Refund Amount"
                            />
                          )}
                          name="paymentAmount"
                          control={control}
                          rules={{ required: true }}
                        />
                        {errors.paymentAmount &&
                          errors.paymentAmount.type === "required" && (
                            <p
                              role="alert"
                              className="text-red-500 text-xs pt-1"
                            >
                              Payment Amount is required
                            </p>
                          )}
                      </div>
                      <div className="relative px-3 py-2">
                        <label
                          htmlFor="paymentAmount"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                        >
                          Payment Date
                          <span className="text-red-700">*</span>
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              type="datetime-local"
                              name="refundDate"
                              min={dateValueUpdateAt}
                              defaultValue={getSafeDefaultDateTime()}
                              // max={new Date(new Date().getTime() + 5000).toISOString().slice(0, 16)}
                              max={getSafeDefaultDateTime()}
                              value={refundDateForCombinePayementMode}
                              id="dateEnd"
                              onChange={(e) =>
                                handleRefundDateForCombinePayementMode(e)
                              }
                              className="relative col-span-6 h-8 md:col-span-6 rounded-md border border-gray-300 px-3 py-2 shadow-sm"
                              // className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                            />
                          )}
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
                      <div className="relative px-3 py-2">
                        <label
                          htmlFor="transactionIdForCombinePaymentMode"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                        >
                          Transaction ID
                          <span className="text-red-700">*</span>
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              onChange={(e) =>
                                handleTransactionIdForCombinePaymentMode(e)
                              }
                              value={transactionIdForCombinePaymentMode}
                              name="transactionIdForCombinedPaymentMode"
                              id="transactionIdForCombinedPaymentMode"
                              className="relative w-64 col-span-6 h-8 md:col-span-6 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600"
                              placeholder="Transaction ID"
                            />
                          )}
                          name="transactionIdForCombinedPaymentMode"
                          control={control}
                          rules={{ required: false }}
                        />

                        {errors.transactionIdForCombinedPaymentMode &&
                          errors.transactionIdForCombinedPaymentMode.type ===
                            "required" && (
                            <p
                              role="alert"
                              className="text-red-500 text-xs pt-1"
                            >
                              Transaction ID is required
                            </p>
                          )}
                      </div>
                    </div>
                    <div className="w-full">
                      <div className="flex w-full">
                        <div className="w-1/2 pl-1">
                          <div className="relative px-3 py-2">
                            <label
                              htmlFor="remark"
                              className=" absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                            >
                              Remark
                              <span className="text-red-700">*</span>
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="text"
                                  name="remark"
                                  id="remark"
                                  onChange={(e) =>
                                    handleRemarkForCombinePaymentMode(e)
                                  }
                                  value={remarkForCombinePaymentMode}
                                  className="relative w-full col-span-6 h-8 md:col-span-6 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600"
                                  placeholder="Remark"
                                />
                              )}
                              name="remark"
                              control={control}
                              rules={{ required: false }}
                            />

                            {errors.remark &&
                              errors.remark.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Remark is required
                                </p>
                              )}
                          </div>
                        </div>
                        <div className="w-1/2 pl-1">
                          <div className="relative px-3 py-2">
                            <label className="flex flex-col items-center bg-white text-blue shadow-sm tracking-wide uppercase border border-blue cursor-pointer">
                              <svg
                                className="w-6 h-6"
                                fill="currentColor"
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 20"
                              >
                                <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                              </svg>
                              <span className="mt-2 text-sm">
                                {" "}
                                Upload Payment Receipt{" "}
                                <span className="text-red-700">*</span>
                              </span>
                              <input
                                type="file"
                                className="hidden"
                                onChange={(e) =>
                                  fileHandlerForCombinePayment(e)
                                }
                              />
                              {uploadDocForCombinePaymentMode ? (
                                <a
                                  href={uploadDocForCombinePaymentMode?.url}
                                  className="underline text-blue-800"
                                  target="_blank"
                                >
                                  {uploadDocForCombinePaymentMode?.documentName}
                                </a>
                              ) : null}
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="w-full">
                      {paymentMode?.includes("card") && (
                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex flex-col">
                            <label htmlFor="cardType" className="font-semibold">
                              Card Type <span className="text-red-500">*</span>
                            </label>
                            <select
                              name="cardType"
                              id="cardType"
                              value={cardDetails?.cardType || null}
                              onChange={(
                                e: React.ChangeEvent<HTMLSelectElement>
                              ) => getBankDetails(e)}
                              className="w-full border rounded-md border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            >
                              <option value={""}>Select Card Type</option>
                              {cardTypeOptions.map(
                                (item: any, index: number) => (
                                  <option
                                    key={`${item}__${index}`}
                                    value={item}
                                  >
                                    {item}
                                  </option>
                                )
                              )}
                            </select>
                          </div>
                          <div className="flex flex-col">
                            <label htmlFor="cardNo" className="font-semibold">
                              Card No. <span className="text-red-500">*</span>
                            </label>
                            <input
                              value={cardDetails?.cardNo}
                              onChange={(e: any) => handleCardNo(e)}
                              id="cardNo"
                              maxLength={4}
                              type="text"
                              placeholder="Enter last 4 digits"
                              className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            />
                          </div>
                        </div>
                      )}
                      {paymentMode?.includes("upi") && (
                        <div className="flex flex-col">
                          <label className="font-semibold" htmlFor="selectBank">
                            Select Bank <span className="text-red-500">*</span>
                          </label>
                          <select
                            name="selectBank"
                            value={bankName || null}
                            onChange={(e) => getBankDetails(e)}
                            id="selectBank"
                            className="w-full border rounded-md border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                          >
                            <option value={""}>Select Bank Name</option>
                            {bankNamesList.map(
                              (item: string, index: number) => (
                                <option
                                  key={`${index}__${item}_${index}`}
                                  value={item}
                                >
                                  {item}
                                </option>
                              )
                            )}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                  {/* {
                          (creditNoteAPIData?.creditTo?.paymentMode || creditNoteAPIData?.refundInfo?.paymentMode) !== "patient_deposit" ?
                            :
                            creditNoteAPIData?.patientDepositId ? null : (
                              <>
                                <div className="border-b border-gray-200 px-4 py-6">
                                  <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2 mb-3">
                                    <div className="relative h-8 px-3 py-2">
                                      <label
                                        htmlFor="paymentMode"
                                        className="absolute -top-2 inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                                      >
                                        Payment Mode
                                        {defaultValueForDeposit > 0 ? <span className="text-red-700">*</span> : null}
                                      </label>
                                      <Controller
                                        render={({ field }) => (
                                          <input
                                            {...field}
                                            type="text"
                                            name="paymentMode"
                                            id="paymentMode"
                                            value="Patient Deposit"
                                            disabled={true}
                                            className="relative h-8 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600"
                                            // className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                            placeholder="Deposit"
                                          />
                                        )}
                                        name="paymentMode"
                                        control={control}
                                        rules={{ required: true }}
                                      />
                                      {errors.paymentMode &&
                                        errors.paymentMode.type === "required" && (
                                          <p
                                            role="alert"
                                            className="text-red-500 text-xs pt-1"
                                          >
                                            Payment Mode is required
                                          </p>
                                        )}

                                    </div>
                                    <div className="relative px-3 py-2">
                                      <label
                                        htmlFor="paymentAmount"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                                      >
                                        Payment Amount
                                        {defaultValueForDeposit > 0 ? <span className="text-red-700">*</span> : null}
                                      </label>
                                      <Controller
                                        render={({ field }) => (
                                          <input
                                            type="number"
                                            min="0"
                                            {...field}
                                            onChange={handleRefundAmountForDeposit}
                                            value={defaultValueForDeposit}
                                            className="relative col-span-6 h-8 md:col-span-6 rounded-md border border-gray-300 px-3 py-2"
                                            // className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                            placeholder="Refund Amount"

                                          />
                                        )}
                                        name="paymentAmount"
                                        control={control}
                                        rules={{ required: true }}
                                      />
                                      {errors.paymentAmount &&
                                        errors.paymentAmount.type === "required" && (
                                          <p
                                            role="alert"
                                            className="text-red-500 text-xs pt-1"
                                          >
                                            Payment Amount is required
                                          </p>
                                        )}

                                    </div>
                                    <div className="relative px-3 py-2">
                                      <label
                                        htmlFor="paymentAmount"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                                      >
                                        Payment Date
                                        {defaultValueForDeposit > 0 ? <span className="text-red-700">*</span> : null}
                                      </label>
                                      <Controller
                                        render={({ field }) => (
                                          <input
                                            {...field}
                                            type="datetime-local"
                                            name="refundDateForDeposit"
                                            min={dateValueUpdateAt}
                                            defaultValue={getSafeDefaultDateTime()}
                                            max={getSafeDefaultDateTime()}
                                            // max={new Date(new Date().getTime() + 5000).toISOString().slice(0, 16)}
                                            onChange={(e: any) => handleRefundDateForDeposit(e)}
                                            value={refundDateForDeposit}
                                            id="refundDateForDeposit"
                                            className="relative col-span-6 h-8 md:col-span-6 rounded-md border border-gray-300 px-3 py-2 shadow-sm"
                                          // className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                          />
                                        )}
                                        name="refundDateForDeposit"
                                        control={control}
                                        rules={{ required: false }}
                                      />

                                      {errors.refundDateForDeposit &&
                                        errors.refundDateForDeposit.type === "required" && (
                                          <p
                                            role="alert"
                                            className="text-red-500 text-xs pt-1"
                                          >
                                            Refund Date is required
                                          </p>
                                        )}
                                    </div>
                                    <div className="relative px-3 py-2">
                                      <label
                                        htmlFor="transactionIdForCombinePaymentMode"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                                      >
                                        Transaction ID
                                        {defaultValueForDeposit > 0 ? <span className="text-red-700">*</span> : null}
                                      </label>
                                      <Controller
                                        render={({ field }) => (
                                          <input
                                            {...field}
                                            type="text"
                                            onChange={(e) => handleTransactionIdForDeposit(e)}
                                            value={transactionIdForDeposit}
                                            name="transactionIdForDeposit"
                                            id="transactionIdForDeposit"
                                            className="relative w-64 col-span-6 h-8 md:col-span-6 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600"
                                            placeholder="Transaction ID"
                                          />
                                        )}
                                        name="transactionIdForDeposit"
                                        control={control}
                                        rules={{ required: false }}
                                      />

                                      {errors.transactionIdForDeposit &&
                                        errors.transactionIdForDeposit.type === "required" && (
                                          <p
                                            role="alert"
                                            className="text-red-500 text-xs pt-1"
                                          >
                                            Transaction ID is required
                                          </p>
                                        )}
                                    </div>


                                  </div>
                                  <div className="flex flex-row flex-col w-full lg:space-x-8 lg:space-y-0 space-x-0 space-y-2">
                                    <div className="flex w-full">
                                      <div className="w-1/2 pl-1">
                                        <div className="relative px-3 py-2">
                                          <label
                                            htmlFor="remark"
                                            className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                                          >
                                            Remark
                                            {defaultValueForDeposit > 0 ? <span className="text-red-700">*</span> : null}
                                          </label>
                                          <Controller
                                            render={({ field }) => (
                                              <input
                                                {...field}
                                                type="text"
                                                name="remark"
                                                id="remark"
                                                onChange={(e) => handleRemarkForDeposit(e)}
                                                value={remarkForDeposit}
                                                className="relative w-full col-span-6 h-8 md:col-span-6 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600"
                                                placeholder="Remark"
                                              />
                                            )}
                                            name="remark"
                                            control={control}
                                            rules={{ required: false }}
                                          />

                                          {errors.remark &&
                                            errors.remark.type === "required" && (
                                              <p
                                                role="alert"
                                                className="text-red-500 text-xs pt-1"
                                              >
                                                Remark is required
                                              </p>
                                            )}
                                        </div>
                                      </div>
                                      <div className="w-1/2 pl-1">
                                        <div className="relative px-3 py-2">
                                          <label className="flex flex-col items-center bg-white text-blue shadow-sm tracking-wide uppercase border border-blue cursor-pointer">
                                            <svg
                                              className="w-6 h-6"
                                              fill="currentColor"
                                              xmlns="http://www.w3.org/2000/svg"
                                              viewBox="0 0 20 20"
                                            >
                                              <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                            </svg>

                                            <span className="mt-2 text-sm"> Upload Deposit Receipt {defaultValueForDeposit > 0 ? <span className="text-red-700">*</span> : null}</span>
                                            <input
                                              type="file"
                                              className="hidden"
                                              onChange={(e) => fileHandlerForDeposit(e)}
                                            />
                                            {uploadDocForDeposit ? <a href={uploadDocForDeposit?.url} className="underline text-blue-800" target="_blank">
                                              {uploadDocForDeposit?.documentName}
                                            </a>
                                              : null}
                                          </label>

                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </>
                            )
                        } */}
                  {paymentDetails?.map((payment: any, index: any) => {
                    return (
                      <div key={payment}>
                        {payment?.paymentMethod === "one_apollo" && (
                          <div className="border-b border-gray-200 px-4 py-6">
                            <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2 mb-7">
                              <div className="relative h-8 px-3 py-2">
                                <label
                                  htmlFor="paymentMode"
                                  className="absolute -top-2 inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                                >
                                  Payment Mode
                                  {defaultValueForLoyaltyPoint > 0 ? (
                                    <span className="text-red-700">*</span>
                                  ) : null}
                                </label>
                                <Controller
                                  render={({ field }) => (
                                    <input
                                      {...field}
                                      type="text"
                                      name="paymentMode"
                                      id="paymentMode"
                                      value="Loyalty Points"
                                      disabled={true}
                                      className="relative h-8 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600"
                                      // className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                      placeholder="Loyalty Points"
                                    />
                                  )}
                                  name="paymentMode"
                                  control={control}
                                  rules={{ required: true }}
                                />
                                {errors.paymentMode &&
                                  errors.paymentMode.type === "required" && (
                                    <p
                                      role="alert"
                                      className="text-red-500 text-xs pt-1"
                                    >
                                      Payment Mode is required
                                    </p>
                                  )}
                              </div>
                              <div className="relative px-3 py-2">
                                <label
                                  htmlFor="paymentAmount"
                                  className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                                >
                                  Payment Amount
                                  {defaultValueForLoyaltyPoint > 0 ? (
                                    <span className="text-red-700">*</span>
                                  ) : null}
                                </label>
                                <Controller
                                  render={({ field }) => (
                                    <input
                                      type="number"
                                      // name="paymentAmount"
                                      id="paymentAmount"
                                      min="0"
                                      {...field}
                                      onChange={
                                        handleRefundAmountForLoyaltyPoint
                                      }
                                      defaultValue={truncateToFixed(Number(defaultValueForLoyaltyPoint),2)}
                                      value={truncateToFixed(Number(defaultValueForLoyaltyPoint),2)}
                                      className="relative col-span-6 h-8 md:col-span-6 rounded-md border border-gray-300 px-3 py-2"
                                      // className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                      placeholder="Refund Amount"
                                    />
                                  )}
                                  name="paymentAmount"
                                  control={control}
                                  rules={{ required: true }}
                                />
                                {errors.paymentAmount &&
                                  errors.paymentAmount.type === "required" && (
                                    <p
                                      role="alert"
                                      className="text-red-500 text-xs pt-1"
                                    >
                                      Payment Amount is required
                                    </p>
                                  )}
                              </div>
                              <div className="relative px-3 py-2">
                                <label
                                  htmlFor="paymentAmount"
                                  className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                                >
                                  Payment Date
                                  {defaultValueForLoyaltyPoint > 0 ? (
                                    <span className="text-red-700">*</span>
                                  ) : null}
                                </label>
                                <Controller
                                  render={({ field }) => (
                                    <input
                                      {...field}
                                      type="datetime-local"
                                      name="refundDate"
                                      min={dateValueUpdateAt}
                                      //
                                      defaultValue={getSafeDefaultDateTime()}
                                      max={getSafeDefaultDateTime()}
                                      // max={new Date(new Date().getTime() + 5000).toISOString().slice(0, 16)}
                                      value={refundDateForLoyaltyPoint}
                                      id="dateEnd"
                                      onChange={handleRefundDateForLoyaltyPoint}
                                      className="relative col-span-6 h-8 md:col-span-6 rounded-md border border-gray-300 px-3 py-2 shadow-sm"
                                    />
                                  )}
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
                              <div className="relative px-3 py-2">
                                <label
                                  htmlFor="transactionIdForCombinePaymentMode"
                                  className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                                >
                                  Transaction ID
                                  {defaultValueForLoyaltyPoint > 0 ? (
                                    <span className="text-red-700">*</span>
                                  ) : null}
                                </label>
                                <Controller
                                  render={({ field }) => (
                                    <input
                                      {...field}
                                      type="text"
                                      onChange={(e) =>
                                        handleTransactionIdForLoyaltyPoint(e)
                                      }
                                      value={transactionIdForloyaltyPoint}
                                      name="transactionIdForLoyaltyPoint"
                                      id="transactionIdForLoyaltyPoint"
                                      className="relative w-64 col-span-6 h-8 md:col-span-6 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600"
                                      placeholder="Transaction ID"
                                    />
                                  )}
                                  name="transactionIdForCombinedPaymentMode"
                                  control={control}
                                  rules={{ required: false }}
                                />

                                {errors.transactionIdForCombinedPaymentMode &&
                                  errors.transactionIdForCombinedPaymentMode
                                    .type === "required" && (
                                    <p
                                      role="alert"
                                      className="text-red-500 text-xs pt-1"
                                    >
                                      Transaction ID is required
                                    </p>
                                  )}
                              </div>
                            </div>
                            <div className="flex flex-row flex-col w-full lg:space-x-8 lg:space-y-0 space-x-0 space-y-2">
                              <div className="flex w-full">
                                <div className="w-1/2 pl-1">
                                  <div className="relative px-3 py-2">
                                    <label
                                      htmlFor="remark"
                                      className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                                    >
                                      Remark
                                      {defaultValueForLoyaltyPoint > 0 ? (
                                        <span className="text-red-700">*</span>
                                      ) : null}
                                    </label>
                                    <Controller
                                      render={({ field }) => (
                                        <input
                                          {...field}
                                          type="text"
                                          name="remark"
                                          id="remark"
                                          onChange={(e) =>
                                            handleRemarkForLoyaltyPoint(e)
                                          }
                                          value={remarkForLoyaltyPoint}
                                          className="relative w-full col-span-6 h-8 md:col-span-6 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600"
                                          placeholder="Remark"
                                        />
                                      )}
                                      name="remark"
                                      control={control}
                                      rules={{ required: false }}
                                    />

                                    {errors.remark &&
                                      errors.remark.type === "required" && (
                                        <p
                                          role="alert"
                                          className="text-red-500 text-xs pt-1"
                                        >
                                          Remark is required
                                        </p>
                                      )}
                                  </div>
                                </div>
                                <div className="w-1/2 pl-1">
                                  <div className="relative px-3 py-2">
                                    <label className="flex flex-col items-center bg-white text-blue shadow-sm tracking-wide uppercase border border-blue cursor-pointer">
                                      <svg
                                        className="w-6 h-6"
                                        fill="currentColor"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 20 20"
                                      >
                                        <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                      </svg>
                                      <span className="mt-2 text-sm">
                                        Upload Loyalty Point Receipt
                                      </span>
                                      <input
                                        type="file"
                                        className="hidden"
                                        onChange={(e) =>
                                          fileHandlerForLoyaltyPoint(e)
                                        }
                                      />
                                      {uploadDocForLoyaltyPoint ? (
                                        <a
                                          href={uploadDocForLoyaltyPoint?.url}
                                          className="underline text-blue-800"
                                          target="_blank"
                                        >
                                          {
                                            uploadDocForLoyaltyPoint?.documentName
                                          }
                                        </a>
                                      ) : null}
                                    </label>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </>
              </div>
            ) : null}

            {creditNoteAPIData?.status !== "refunded" ? (
              <>
                {handleValidation() ? (
                  <div className="mt-5 bg-white px-4 py-5 sm:rounded-lg sm:p-2 justify-end flex">
                    <button
                      type="button"
                      onClick={handleSubmitToAPI}
                      className="mb-10 inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-green-800 hover:bg-green-750 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-800"
                    >
                      Submit
                    </button>
                  </div>
                ) : (
                  <div className="mt-5 bg-white px-4 py-5 sm:rounded-lg sm:p-2 justify-end flex "></div>
                )}
              </>
            ) : (
              <div className="mt-5 bg-white px-4 py-5 sm:rounded-lg sm:p-2 justify-end flex "></div>
            )}
          </>
        )}

        <Slider
          show={show}
          setShow={setShow}
          depositId={creditNoteAPIData?.depositId}
          creditNoteAPIData={creditNoteAPIData}
        />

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
function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num);
}
