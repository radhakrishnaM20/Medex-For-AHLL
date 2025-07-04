import react, { Fragment, useCallback, useEffect, useRef, useState, useReducer } from "react";
import Modal from "./Modal";
import React from "react";
import TransactionHistory from "./TransactionHistory";
import {
  ApprovalType,
  CreditedTo,
  CreditFor,
  DISCOUNT_TYPES,
  DiscountApplyingAs,
  DiscountStatus,
  DiscountType,
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
  OrderType,
} from "../../models/MedexOrder";
import { useRouter } from "next/router";
import SpecialDiscount from "./SpecialDiscount";
import PostBillDiscountDetails from "./PostBillDiscountDetails";
import PostBillingDiscountPdf from "../Print/PostBillingDiscountPdf";
import PostBillingDiscountPopup from "../Utility/PostBillingDiscountPopup";
import { Sku_Type } from "../../models/MedexSku";
import creditNoteService from "../../services/creditNote.service";
import OrdersService from "../../services/orders.service";
import ordersService from "../../services/orders.service";
import DailogBox from "./DailogBox";
import Loader from "./Loader";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import OrderStatus from "./OrdersStatus";

const BillTotal = ({
  tableItemData,
  apiSchemaData,
  hidecancel,
  selectedAgreement,
  setApiSchemaData,
  mappedItems,
  isDiscountEnabled,
  ApiData,
  setTotalAmount,
  setCheckoutHide,
  totalRefundableAmount,
  setTotalRefundableAmount,
  totalRefundedAmount,
  setTotalRefundedAmount,
  totalRefundForPostBillDiscount,
  setTotalRefundForPostBillDiscount,
  cancelledItems,
  updateHandler,
  isSelectedDiscretionaryDiscount,
  setTotalAfterDiscountForEmail,
  setDueAmountForEmail,
  dueAmountForEmail,
  setRefundableAmountForEmail,
  refundableAmountForEmail,
  setAmountPaidForEmail,
  setTotalAmountForEmail,
  getApprovalAuthorityForDiscount,
  discountInfo,
  setHideCancel,
  setRefundAfterValueTransfer,
  creditNoteId,
  VALUE_TRANSFER_APPROVAL_PENDING,
  setCheckOutButtonDisbale
}: any) => {
  const [showModel, setShowModel] = useState(false);
  const [totalBillAmount, setTotalBillAmount] = useState(0);
  const [sponsorshipTotalAmount, setSponsorshipTotalAmount] = useState(0);
  const [totalPaidAmount, setTotalPaidAmount] = useState(0);
  const [totalDueAmount, setTotalDueAmount] = useState(0);
  const [totalPaidAfterPostBillDiscount, setTotalPaidAfterPostBillDiscount] =
    useState(0);
  const [refundAfterPostBill, setRefundAfterPostBill] = useState(0);

  const [totalAfterDiscount, setTotalAfterDiscount] = useState(0);

  const [cancelledTotalAmt, setCancelledTotalAmt] = useState(0);
  const [
    totalAfterDiscountAfterDiscretionary,
    setTotalAfterDiscountAfterDiscretionary,
  ] = useState(0);
  const router = useRouter();
  const [showPostDiscountModel, setShowPostDiscountModel] = useState(false);
  const [showPostBillingDiscountModel, setShowPostBillingDiscountModel] =
    useState(false);
  const [totalRefundForSponsor, setTotalRefundForSponsor] = useState(0);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [refundOnCancel, setRefundOnCancel] = useState(0);
  const [refundOnPostBill, setRefundOnPostBill] = useState(0);
  const [refundedToSponsor, setRefundedToSponsor] = useState(0);

  const openModel = () => {
    setShowModel(true);
  };
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  // console.log(apiSchemaData, "apiSchemaData-123456");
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

  const getCheckoutTransactionsByCheckoutId = async () => {
    // setLoading(()=>true);
    setLoading(true);
    const getAllTransactions: any = await ordersService.getPaymentsByCheckoutId(
      apiSchemaData?.checkoutId
    );
    if (getAllTransactions?.data?.medexOrder?.transactions?.length > 0) {
      const missedTrans =
        getAllTransactions?.data?.medexOrder?.transactions?.filter(
          (trans: any) =>
            !apiSchemaData?.payments?.some(
              (pays: any) => pays?.paymentDisplayId === trans?.paymentDisplayId
            )
        );
      if (missedTrans?.length > 0) {
        try {
          const obj = await ordersService.getOrdersWebhookForMissedTransactions(
            apiSchemaData?.checkoutId,
            apiSchemaData?.facilityInfo?.facilityId
          );

          // console.log(obj, "objjjjjjjjjjjjjjj");
          setShowAlert(true);
          setAlertMessage("Updated Successfully");
        } catch (error: any) {
          // console.log(error, "objjjjjjjjjjjjjjj");
          // setShowAlert(true)
          // setAlertMessage(error?.message);
        }
        if (apiSchemaData?.orderType === MedexOrderType?.RETAIL) {
          // alert('Hi');
          router.push(
            `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${apiSchemaData?.orderId}`
          );
        }
        if (apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
          router.push(
            `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/corporatebill?orderId=${apiSchemaData?.orderId}`
          );
        }
        // window.location.reload();
      } else {
        setShowAlert(true);
        setAlertMessage("There is no missed transaction yet.");
        setLoading(false);
        return;
      }

    } else {
      setShowAlert(true);
      setAlertMessage("No records found...! ");
      setLoading(false);
      return;
    }
    // setLoading(()=>false);
    setLoading(false);
  };
  let localTotalBillAmount = 0;
  let localSponshipAmount = 0;
  let localCustomerToPayAmount = 0;
  let localTotalPaidAmount = 0;
  let localTotalDueAmount = 0;
  let localTotalRefundableAmount = 0;
  let localRefundToSponsor = 0;
  let localRefundedToSponsor = 0;
  let localTotalRefundedAmount = 0;
  let localTotalRefundForPostBillDiscount = 0;
  let localTotalAfterDiscount = 0;
  let locatTotalPaidAfterPostBillDiscount = 0;
  let localTotalReundableToPatient = 0;
  let localTotalRegistrationFee = 0;
  let localTotalRegistrationFeeWaiveOff = 0;

  // useEffect(() => {

  //   let isAnyItemSelectedForCancel = false;

  //   tableItemData?.filter((item: any) => {
  //     if (item?.status == LineItemStatus.CANCEL_REQUESTED) {
  //       isAnyItemSelectedForCancel = true;
  //     }
  //   });
  //   setTotalBillAmount((totalBillAmount) => 0);

  //   setTotalPaidAmount((totalPaidAmount) => 0);
  //   setSponsorshipTotalAmount((sponsorshipTotalAmount) => 0);

  //   if (apiSchemaData && apiSchemaData?.lineItems?.length > 0) {
  //     localTotalBillAmount = apiSchemaData?.lineItems?.reduce(
  //       (accumulator: any, item: any) => {
  //         return (
  //           Number(accumulator) +
  //           Number(item?.unitPrice * item?.quantity) +
  //           Number(item?.taxAmount)
  //         );
  //       },
  //       0
  //     );

  //     //alert(localTotalBillAmount);

  //     localTotalAfterDiscount = mappedItems?.reduce(
  //       (accumulator: any, item: any) => {
  //         return (
  //           Number(accumulator) +
  //           Number(item?.totalAfterDiscount ? item?.totalAfterDiscount : 0)
  //         );
  //       },
  //       0
  //     );

  //   }
  //   localTotalRegistrationFee = mappedItems?.reduce(
  //     (accumulator: any, item: any) => {
  //       return item?.itemType === Sku_Type?.REGISTRATION
  //         ? Number(accumulator) +
  //         Number(item?.totalAfterDiscount ? item?.totalAfterDiscount : 0)
  //         : Number(accumulator);
  //     },
  //     0
  //   );


  //   localTotalRegistrationFeeWaiveOff = mappedItems?.reduce(
  //     (accumulator: any, item: any) => {
  //       return (item?.itemType === Sku_Type?.REGISTRATION ?
  //         Number(accumulator) +
  //         Number(item?.isDiscountApplicable === true ? (item?.price * item?.quantity) : 0) : Number(accumulator)
  //       );
  //     },
  //     0
  //   );
  //   // console.log(localTotalRegistrationFee,localTotalRegistrationFeeWaiveOff, "localTotalRegistrationFee123");

  //   if (
  //     apiSchemaData?.discountInfo?.planCategory ===
  //     DiscountApplyingAs.DiscretionaryDiscount &&
  //     apiSchemaData.status === MedexOrderStatus.CLOSED &&
  //     apiSchemaData?.discountInfo?.discountStatus !== DiscountStatus.rejected
  //   ) {
  //     if (
  //       apiSchemaData?.discountInfo?.discountInfo?.discountType ===
  //       DiscountType.PERCENTAGE
  //     ) {
  //       localTotalAfterDiscount =
  //         apiSchemaData.totalAmount -
  //         Number(localTotalRegistrationFeeWaiveOff > 0 ? localTotalRegistrationFeeWaiveOff : localTotalRegistrationFee) -
  //         ((apiSchemaData?.totalAmount - Number(localTotalRegistrationFeeWaiveOff > 0 ? localTotalRegistrationFeeWaiveOff : localTotalRegistrationFee)) *
  //           apiSchemaData?.discountInfo?.discountInfo?.discountValue) /
  //         100;
  //       localTotalAfterDiscount =
  //         Number(localTotalAfterDiscount) + Number(localTotalRegistrationFee);

  //     }
  //     if (
  //       apiSchemaData?.discountInfo?.discountInfo?.discountType ===
  //       DiscountType.RUPEE
  //     ) {
  //       localTotalAfterDiscount =
  //         apiSchemaData.totalAmount -
  //         Number(localTotalRegistrationFee) -
  //         apiSchemaData?.discountInfo?.discountInfo?.discountValue;
  //       localTotalAfterDiscount =
  //         Number(localTotalAfterDiscount) + Number(localTotalRegistrationFee);
  //     }
  //   } else if (mappedItems && mappedItems?.length > 0) {
  //     localTotalBillAmount = mappedItems?.reduce(
  //       (accumulator: any, item: any) => {
  //         return (
  //           Number(accumulator) +
  //           Number(item?.unitPrice * item?.quantity) +
  //           Number(item?.taxAmount)
  //         );
  //       },
  //       0
  //     );
  //     localTotalAfterDiscount = mappedItems?.reduce(
  //       (accumulator: any, item: any) => {
  //         return (
  //           Number(accumulator) +
  //           Number(item?.totalAfterDiscount ? item?.totalAfterDiscount : 0)
  //         );
  //       },
  //       0
  //     );
  //     // console.log(localTotalAfterDiscount, "localTotalAfterDiscount2");
  //     if (
  //       apiSchemaData?.discountInfo?.planCategory ===
  //       DiscountApplyingAs.DiscretionaryDiscount &&
  //       apiSchemaData?.payments?.length &&
  //       apiSchemaData?.discountInfo?.discountStatus !== DiscountStatus.rejected
  //     ) {
  //       if (
  //         apiSchemaData?.discountInfo?.discountInfo?.discountType ===
  //         DiscountType.PERCENTAGE
  //       ) {
  //         localTotalAfterDiscount =
  //           apiSchemaData.totalAmount -
  //           Number(localTotalRegistrationFee) -
  //           ((apiSchemaData?.totalAmount - Number(localTotalRegistrationFee)) *
  //             apiSchemaData?.discountInfo?.discountInfo?.discountValue) /
  //           100;
  //         localTotalAfterDiscount =
  //           Number(localTotalAfterDiscount) + Number(localTotalRegistrationFee);
  //         // console.log(localTotalAfterDiscount, "localTotalAfterDiscount3")
  //         // console.log(apiSchemaData.totalAmount - (apiSchemaData?.totalAmount * discountInfo?.discountInfo?.discountValue / 100), 'localsdkfjso')
  //       }
  //       if (
  //         apiSchemaData?.discountInfo?.discountInfo?.discountType ===
  //         DiscountType.RUPEE
  //       ) {
  //         localTotalAfterDiscount =
  //           apiSchemaData.totalAmount -
  //           Number(localTotalRegistrationFee) -
  //           apiSchemaData?.discountInfo?.discountInfo?.discountValue;
  //         localTotalAfterDiscount =
  //           Number(localTotalAfterDiscount) + Number(localTotalRegistrationFee);
  //         // console.log(localTotalAfterDiscount, "localTotalAfterDiscount4")
  //       }
  //     }
  //   } else {
  //     localTotalBillAmount = 0;
  //     localTotalAfterDiscount = 0;
  //   }

  //   if (apiSchemaData?.payments?.length > 0) {
  //     localTotalPaidAmount = apiSchemaData?.payments?.reduce(
  //       (accumulator: any, item: any) => {
  //         return Number(accumulator) + Number(item?.paymentAmount / 100);
  //       },
  //       0
  //     );
  //   } else {
  //     localTotalPaidAmount = 0;
  //   }
  //   localSponshipAmount =
  //     apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT
  //       ? tableItemData?.reduce((accumulator: any, item: any) => {
  //         return (
  //           Number(accumulator) +
  //           Number(item?.sponsorshipAmount ? item?.sponsorshipAmount : 0)
  //         );
  //       }, 0)
  //       : 0;

  //   //  apiSchemaData.employerToPay = localSponshipAmount;
  //   if (apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
  //     localTotalDueAmount =
  //       (apiSchemaData?.totalAmount
  //         ? apiSchemaData?.totalAmount
  //         : tableItemData?.reduce(function (accumulator: any, item: any) {
  //           return Number(accumulator) + Number(item?.netValue);
  //         }, 0)) -
  //         (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
  //         (localTotalPaidAmount ? localTotalPaidAmount : 0) -
  //         (tableItemData?.reduce(function (accumulator: any, item: any) {
  //           return item?.status === LineItemStatus.CANCELLED ||
  //             item?.status === LineItemStatus.CANCEL_REQUESTED
  //             ? Number(accumulator) + Number(item?.netValue)
  //             : Number(accumulator) + Number(0);
  //         }, 0) -
  //           tableItemData?.reduce(function (accumulator: any, item: any) {
  //             return item?.status === LineItemStatus.CANCELLED ||
  //               item?.status === LineItemStatus.CANCEL_REQUESTED
  //               ? Number(accumulator) + Number(item?.sponsorshipAmount)
  //               : Number(accumulator) + Number(0);
  //           }, 0)) +
  //         (apiSchemaData?.valueTransferRefundedAmount
  //           ? apiSchemaData?.valueTransferRefundedAmount
  //           : 0) >=
  //         0
  //         ? (apiSchemaData?.totalAmount
  //           ? apiSchemaData?.totalAmount
  //           : tableItemData?.reduce(function (accumulator: any, item: any) {
  //             return Number(accumulator) + Number(item?.netValue);
  //           }, 0)) -
  //         (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
  //         (localTotalPaidAmount ? localTotalPaidAmount : 0) -
  //         (tableItemData?.reduce(function (accumulator: any, item: any) {
  //           return item?.status === LineItemStatus.CANCELLED ||
  //             item?.status === LineItemStatus.CANCEL_REQUESTED
  //             ? Number(accumulator) + Number(item?.netValue)
  //             : Number(accumulator) + Number(0);
  //         }, 0) -
  //           tableItemData?.reduce(function (accumulator: any, item: any) {
  //             return item?.status === LineItemStatus.CANCELLED ||
  //               item?.status === LineItemStatus.CANCEL_REQUESTED
  //               ? Number(accumulator) + Number(item?.sponsorshipAmount)
  //               : Number(accumulator) + Number(0);
  //           }, 0)) +
  //         (apiSchemaData?.valueTransferRefundedAmount
  //           ? apiSchemaData?.valueTransferRefundedAmount
  //           : 0)
  //         : 0;
  //     console.log(localTotalDueAmount, "localTotalDueAmountlocalTotalDueAmountlocalTotalDueAmount-11111");
  //     localTotalDueAmount = Number(localTotalDueAmount.toFixed(2));
  //   } else {
  //     let DiscretionaryPercentage = 0;
  //     if (
  //       apiSchemaData?.discountInfo?.planCategory ===
  //       DiscountApplyingAs.DiscretionaryDiscount &&
  //       (apiSchemaData?.discountInfo?.discountStatus ===
  //         DiscountStatus?.approved ||
  //         apiSchemaData?.discountInfo?.discountStatus === DiscountStatus?.pending)
  //     ) {
  //       if (
  //         apiSchemaData?.discountInfo?.discountInfo?.discountType ===
  //         DiscountType?.PERCENTAGE
  //       ) {
  //         DiscretionaryPercentage =
  //           apiSchemaData?.discountInfo?.discountInfo?.discountValue;
  //       } else if (
  //         apiSchemaData?.discountInfo?.discountInfo?.discountType ===
  //         DiscountType?.RUPEE
  //       ) {
  //         DiscretionaryPercentage = Number(
  //           (apiSchemaData?.discountInfo?.discountInfo?.discountValue /
  //             apiSchemaData?.totalAfterDiscount) *
  //           100
  //         );
  //       }
  //     }
  //     localTotalDueAmount =
  //       (apiSchemaData?.totalAmount
  //         ? localTotalAfterDiscount < 0
  //           ? apiSchemaData?.totalAmount
  //           : localTotalAfterDiscount
  //         : tableItemData?.reduce(function (accumulator: any, item: any) {
  //           return Number(accumulator) + Number(item?.totalAfterDiscount);
  //         }, 0)) -
  //         (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
  //         (localTotalPaidAmount ? localTotalPaidAmount : 0) -
  //         tableItemData?.reduce(function (accumulator: any, item: any) {
  //           return item?.status === LineItemStatus.CANCELLED
  //             || item?.status === LineItemStatus.CANCEL_REQUESTED
  //             ? Number(accumulator) + ((100 - DiscretionaryPercentage) / 100) * Number(item?.totalAfterDiscount)
  //             : Number(accumulator) + Number(0);
  //         }, 0) >=
  //         0
  //         ? (apiSchemaData?.totalAmount
  //           ? localTotalAfterDiscount < 0
  //             ? apiSchemaData?.totalAmount
  //             : localTotalAfterDiscount
  //           : tableItemData?.reduce(function (accumulator: any, item: any) {
  //             return Number(accumulator) + Number(item?.totalAfterDiscount);
  //           }, 0)) -
  //         (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
  //         (localTotalPaidAmount ? localTotalPaidAmount : 0) -
  //         tableItemData?.reduce(function (accumulator: any, item: any) {
  //           return item?.status === LineItemStatus.CANCELLED
  //             || item?.status === LineItemStatus.CANCEL_REQUESTED
  //             ? Number(accumulator) + ((100 - DiscretionaryPercentage) / 100) * Number(item?.totalAfterDiscount)
  //             : Number(accumulator) + Number(0);
  //         }, 0)
  //         : 0;
  //     localTotalDueAmount = Number(localTotalDueAmount?.toFixed(2));
  //     // console.log(localTotalDueAmount, "localTotalDueAmount-1")
  //   }

  //   let postBillDiscountForLineItemPercent = 0;
  //   let postBillDiscount = 0;

  //   if (
  //     Number(apiSchemaData?.postBillDiscount?.discountInfo?.discountValue) > 0
  //   ) {
  //     if (
  //       apiSchemaData?.postBillDiscount?.discountInfo?.discountType ===
  //       DiscountType.PERCENTAGE
  //     ) {
  //       postBillDiscount =
  //         apiSchemaData?.totalAfterDiscount -
  //         (apiSchemaData?.totalAfterDiscount *
  //           Number(
  //             apiSchemaData?.postBillDiscount?.discountInfo?.discountValue
  //           )) /
  //         100;
  //       // console.log(postBillDiscount, apiSchemaData?.totalAfterDiscount, 'sdfsfsfd')
  //       postBillDiscountForLineItemPercent = Number(
  //         apiSchemaData?.postBillDiscount?.discountInfo?.discountValue
  //       );
  //     } else if (
  //       apiSchemaData?.postBillDiscount?.discountInfo?.discountType ===
  //       DiscountType.RUPEE
  //     ) {
  //       postBillDiscount = Number(
  //         apiSchemaData?.postBillDiscount?.discountInfo?.discountValue
  //       );
  //       postBillDiscountForLineItemPercent =
  //         (Number(
  //           apiSchemaData?.postBillDiscount?.discountInfo?.discountValue
  //         ) /
  //           apiSchemaData?.totalAfterDiscount) *
  //         100;
  //     }
  //   }

  //   if (apiSchemaData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT) {
  //     if (apiSchemaData?.employerToPay) {
  //       localRefundToSponsor = tableItemData?.reduce(function (
  //         accumulator: any,
  //         item: any
  //       ) {
  //         return item?.status === LineItemStatus.CANCEL_REQUESTED //|| (isAnyItemSelectedForCancel && item?.status === LineItemStatus.CANCELLED)
  //           ? Number(accumulator) + Number(item?.sponsorshipAmount)
  //           : Number(accumulator) + Number(0);
  //       },
  //         0);
  //     }
  //   } else if (
  //     apiSchemaData?.status == MedexOrderStatus.CANCELLATION_IN_PROGRESS
  //   ) {
  //     if (
  //       totalAfterDiscount ===
  //       localTotalPaidAmount + apiSchemaData?.employerToPay
  //     ) {
  //     } else {
  //       //  console.log(localTotalRefundableAmount, 'comsing in se')
  //       // console.log(localTotalRefundableAmount, 'comsing in se....')
  //     }
  //   } else if (isAnyItemSelectedForCancel) {
  //   }

  //   let cancelledItemsBeforePostBill = 0;
  //   if (apiSchemaData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT) {
  //     localTotalRefundedAmount =
  //       apiSchemaData?.totalAmount -
  //         (localTotalPaidAmount ? Number(localTotalPaidAmount.toFixed(2)) : 0) -
  //         (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
  //         tableItemData?.reduce(function (accumulator: any, item: any) {
  //           return item?.status === LineItemStatus.CANCELLED
  //             ? Number(accumulator) +
  //             Number(item?.netValue) * Number(item?.quantity)
  //             : Number(accumulator) + Number(0);
  //         }, 0) <
  //         0
  //         ? -(
  //           (apiSchemaData?.totalAmount
  //             ? Number(apiSchemaData?.totalAmount.toFixed(2))
  //             : tableItemData?.reduce(function (accumulator: any, item: any) {
  //               return (
  //                 Number(accumulator) +
  //                 Number(item?.netValue) * Number(item?.quantity)
  //               );
  //             }, 0)) -
  //           (apiSchemaData?.employerToPay
  //             ? apiSchemaData?.employerToPay
  //             : 0) -
  //           (localTotalPaidAmount
  //             ? Number(localTotalPaidAmount.toFixed(2))
  //             : 0) -
  //           tableItemData?.reduce(function (accumulator: any, item: any) {
  //             return item?.status === LineItemStatus.CANCELLED
  //               ? item?.refundAmount
  //                 ? Number(accumulator) + Number(item?.refundAmount)
  //                 : Number(accumulator) +
  //                 Number(item?.totalAfterDiscount) -
  //                 Number(item?.sponsorshipAmount)
  //               : Number(accumulator) + Number(0);
  //           }, 0)
  //         )
  //         : 0;
  //   } else if (
  //     apiSchemaData?.status == MedexOrderStatus.CANCELLATION_IN_PROGRESS
  //   ) {
  //     // console.log(tableItemData, "corporate calculate11");
  //     if (
  //       totalAfterDiscount ===
  //       localTotalPaidAmount + apiSchemaData?.employerToPay
  //     ) {
  //       localTotalRefundedAmount = tableItemData?.reduce(function (
  //         accumulator: any,
  //         item: any
  //       ) {
  //         return item?.status === LineItemStatus.CANCELLED
  //           ? Number(accumulator) +
  //           Number(item?.totalAfterDiscount) -
  //           (Number(item?.totalAfterDiscount) *
  //             postBillDiscountForLineItemPercent) /
  //           100 -
  //           (apiSchemaData?.discountInfo?.planCategory ===
  //             DiscountApplyingAs.DiscretionaryDiscount
  //             ? apiSchemaData?.discountInfo?.discountInfo?.discountType ===
  //               DiscountType.PERCENTAGE
  //               ? (Number(item?.totalAfterDiscount) *
  //                 Number(
  //                   apiSchemaData?.discountInfo?.discountInfo
  //                     ?.discountValue
  //                 )) /
  //               100
  //               : Number(item?.totalAfterDiscount) -
  //               Number(
  //                 apiSchemaData?.discountInfo?.discountInfo?.discountValue
  //               )
  //             : 0)
  //           : Number(accumulator) + Number(0);
  //       },
  //         0);
  //       // console.log(localTotalAfterDiscount, 'local total refund case 1')
  //     } else {
  //       localTotalRefundedAmount =
  //         localTotalAfterDiscount -
  //           (localTotalPaidAmount
  //             ? Number(localTotalPaidAmount.toFixed(2))
  //             : 0) -
  //           (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
  //           tableItemData?.reduce(function (accumulator: any, item: any) {
  //             return item?.status === LineItemStatus.CANCELLED
  //               ? Number(accumulator) + Number(item?.totalAfterDiscount)
  //               : Number(accumulator) + Number(0);
  //           }, 0) <
  //           0
  //           ? -(
  //             (localTotalAfterDiscount
  //               ? Number(localTotalAfterDiscount.toFixed(2))
  //               : tableItemData?.reduce(function (
  //                 accumulator: any,
  //                 item: any
  //               ) {
  //                 return (
  //                   Number(accumulator) + Number(item?.totalAfterDiscount)
  //                 );
  //               },
  //                 0)) -
  //             (apiSchemaData?.employerToPay
  //               ? apiSchemaData?.employerToPay
  //               : 0) -
  //             (localTotalPaidAmount
  //               ? Number(localTotalPaidAmount.toFixed(2))
  //               : 0) -
  //             tableItemData?.reduce(function (accumulator: any, item: any) {
  //               return item?.status === LineItemStatus.CANCELLED
  //                 ? item?.refundAmount
  //                   ? Number(accumulator) + Number(item?.refundAmount)
  //                   : Number(accumulator) +
  //                   Number(item?.totalAfterDiscount) -
  //                   (apiSchemaData?.discountInfo?.planCategory ===
  //                     DiscountApplyingAs.DiscretionaryDiscount
  //                     ? apiSchemaData?.discountInfo?.discountInfo
  //                       ?.discountType === DiscountType.PERCENTAGE
  //                       ? (Number(item?.totalAfterDiscount) *
  //                         Number(
  //                           apiSchemaData?.discountInfo?.discountInfo
  //                             ?.discountValue
  //                         )) /
  //                       100
  //                       : Number(item?.totalAfterDiscount) -
  //                       Number(
  //                         apiSchemaData?.discountInfo?.discountInfo
  //                           ?.discountValue
  //                       )
  //                     : 0)
  //                 : Number(accumulator) + Number(0);
  //             }, 0)
  //           )
  //           : 0;
  //     }
  //   } else {
  //     cancelledItemsBeforePostBill = tableItemData?.reduce(function (
  //       accumulator: any,
  //       item: any
  //     ) {
  //       return item?.status === LineItemStatus.CANCELLED &&
  //         item?.isCancelledAfterPostBill === false
  //         ? Number(accumulator) + Number(item?.totalAfterDiscount)
  //         : Number(accumulator) + Number(0);
  //     },
  //       0);

  //     localTotalRefundedAmount =
  //       localTotalAfterDiscount -
  //         (localTotalPaidAmount ? Number(localTotalPaidAmount.toFixed(2)) : 0) -
  //         (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
  //         tableItemData?.reduce(function (accumulator: any, item: any) {
  //           return item?.status === LineItemStatus.CANCELLED
  //             ? Number(accumulator) + Number(item?.totalAfterDiscount)
  //             : Number(accumulator) + Number(0);
  //         }, 0) <
  //         0
  //         ? -(
  //           (localTotalAfterDiscount
  //             ? Number(localTotalAfterDiscount.toFixed(2))
  //             : tableItemData?.reduce(function (accumulator: any, item: any) {
  //               return (
  //                 Number(accumulator) + Number(item?.totalAfterDiscount)
  //               );
  //             }, 0)) -
  //           (apiSchemaData?.employerToPay
  //             ? apiSchemaData?.employerToPay
  //             : 0) -
  //           (localTotalPaidAmount
  //             ? Number(localTotalPaidAmount.toFixed(2))
  //             : 0) -
  //           tableItemData?.reduce(function (accumulator: any, item: any) {
  //             return item?.status === LineItemStatus.CANCELLED
  //               ? item?.refundAmount
  //                 ? Number(accumulator) + Number(item?.refundAmount)
  //                 : Number(accumulator) +
  //                 Number(item?.totalAfterDiscount) -
  //                 (Number(item?.totalAfterDiscount) *
  //                   postBillDiscountForLineItemPercent) /
  //                 100 -
  //                 (apiSchemaData?.discountInfo?.planCategory ===
  //                   DiscountApplyingAs.DiscretionaryDiscount
  //                   ? apiSchemaData?.discountInfo?.discountInfo
  //                     ?.discountType === DiscountType.PERCENTAGE
  //                     ? (Number(item?.totalAfterDiscount) *
  //                       Number(
  //                         apiSchemaData?.discountInfo?.discountInfo
  //                           ?.discountValue
  //                       )) /
  //                     100
  //                     : Number(item?.totalAfterDiscount) -
  //                     Number(
  //                       apiSchemaData?.discountInfo?.discountInfo
  //                         ?.discountValue
  //                     )
  //                   : 0)
  //               : Number(accumulator) + Number(0);
  //           }, 0)
  //         )
  //         : 0;

  //     // console.log(localTotalAfterDiscount, localTotalRefundedAmount, 'local total refund case 3')
  //   }
  //   let registrationFeeAmount = 0;

  //   if (
  //     apiSchemaData?.postBillDiscount?.discountInfo &&
  //     apiSchemaData?.discountInfo?.discountStatus !== DiscountStatus?.rejected
  //   ) {
  //     if (
  //       apiSchemaData?.postBillDiscount?.discountInfo?.discountType ===
  //       DiscountType.RUPEE
  //     ) {
  //       tableItemData?.map((item: any) => {
  //         if (item.itemType === Sku_Type.REGISTRATION) {
  //           registrationFeeAmount = item.netValue;
  //         }
  //       });

  //       locatTotalPaidAfterPostBillDiscount =
  //         localTotalPaidAmount -
  //         (apiSchemaData?.refundAmount ? apiSchemaData?.refundAmount : 0) -
  //         apiSchemaData?.postBillDiscount?.discountInfo?.discountValue -
  //         (apiSchemaData?.valueTransferRefundedAmount
  //           ? apiSchemaData?.valueTransferRefundedAmount
  //           : 0);
  //       setTotalPaidAfterPostBillDiscount(
  //         () => locatTotalPaidAfterPostBillDiscount
  //       );
  //       // if (localTotalRefundedAmount > 0) {
  //       //   tempRefundAfterPostBill = apiSchemaData?.postBillDiscount?.discountInfo?.discountValue - registrationFeeAmount - localTotalRefundedAmount
  //       // }

  //       // console.log(localTotalPaidAmount, apiSchemaData?.postBillDiscount?.discountInfo?.discountValue, registrationFeeAmount, (apiSchemaData?.valueTransferRefundedAmount ? apiSchemaData?.valueTransferRefundedAmount : 0), 'tempRefundAfterPostBill 2')

  //       setRefundAfterPostBill(
  //         () => apiSchemaData?.postBillDiscount?.discountInfo?.discountValue
  //       );
  //     }
  //     if (
  //       apiSchemaData?.postBillDiscount?.discountInfo?.discountType ===
  //       DiscountType.PERCENTAGE
  //     ) {
  //       let tempPassLocalPaidAmount = localTotalPaidAmount;
  //       tableItemData?.map((item: any) => {
  //         if (item?.itemType === Sku_Type.REGISTRATION) {
  //           registrationFeeAmount = item?.totalAfterDiscount;
  //         }

  //       });

  //       locatTotalPaidAfterPostBillDiscount =
  //         ((localTotalPaidAmount -
  //           (apiSchemaData?.refundAmount ? apiSchemaData?.refundAmount : 0) -
  //           (apiSchemaData?.valueTransferRefundedAmount
  //             ? apiSchemaData?.valueTransferRefundedAmount
  //             : 0)) *
  //           (100 -
  //             apiSchemaData?.postBillDiscount?.discountInfo?.discountValue)) /
  //         100;

  //       setTotalPaidAfterPostBillDiscount(
  //         () => locatTotalPaidAfterPostBillDiscount
  //       );

  //       let tempRefundAfterPostBill =
  //         ((localTotalPaidAmount -
  //           (apiSchemaData?.refundAmount ? apiSchemaData?.refundAmount : 0) -
  //           (apiSchemaData?.valueTransferRefundedAmount
  //             ? apiSchemaData?.valueTransferRefundedAmount
  //             : 0)) *
  //           apiSchemaData?.postBillDiscount?.discountInfo?.discountValue) /
  //         100;
  //       // console.log(
  //       //   localTotalPaidAmount,
  //       //   locatTotalPaidAfterPostBillDiscount,
  //       //   registrationFeeAmount,
  //       //   apiSchemaData?.refundAmount ? apiSchemaData?.refundAmount : 0,
  //       //   "localTotalPaidAmount in post bill"
  //       // );

  //       // // if (totalRefundedAmount > 0 && (apiSchemaData?.postBillDiscount?.discountStatus !== DiscountStatus.approved)) {
  //       // //   let amountPaidAfterRefunded = localTotalPaidAmount -cancelledItemsBeforePostBill- localTotalRefundedAmount
  //       // //   tempRefundAfterPostBill = (amountPaidAfterRefunded) - (amountPaidAfterRefunded - (amountPaidAfterRefunded * apiSchemaData?.postBillDiscount?.discountInfo?.discountValue / 100))
  //       // // }

  //       // if (allItemCancelled) {
  //       //   tempRefundAfterPostBill = (localTotalPaidAmount - registrationFeeAmount) * (apiSchemaData?.postBillDiscount?.discountInfo?.discountValue / 100)
  //       // }
  //       // // if(apiSchemaData?.postBillDiscount?.refundOnPostBill){
  //       // //   tempRefundAfterPostBill=apiSchemaData?.postBillDiscount?.refundOnPostBill
  //       // // }
  //       setRefundAfterPostBill(() => tempRefundAfterPostBill);
  //     }

  //     // if (apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus.approved) {
  //     //   getRefundedAmountOnOrder()
  //     // }
  //   }

  //   if (
  //     apiSchemaData?.postBillDiscount?.discountStatus ===
  //     DiscountStatus.approved &&
  //     Number(apiSchemaData?.postBillDiscount?.discountInfo?.discountValue) >
  //     0 &&
  //     setTotalRefundForPostBillDiscount
  //   ) {
  //     localTotalRefundForPostBillDiscount = locatTotalPaidAfterPostBillDiscount;
  //     setTotalRefundForPostBillDiscount(() => locatTotalPaidAfterPostBillDiscount);
  //   }

  //   // console.log(totalRefundForPostBillDiscount, 'totalRefundForPostBillDiscount')

  //   apiSchemaData.totalAmount = Number(localTotalBillAmount?.toFixed(2));
  //   apiSchemaData.totalPaidAmount = localTotalPaidAmount;
  //   if (apiSchemaData.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
  //     apiSchemaData.totalAfterDiscount = apiSchemaData?.totalAmount;
  //   } else {
  //     // console.log(localTotalAfterDiscount, 'localTotalAfterDiscount localTotalAfterDiscount')
  //     apiSchemaData.totalAfterDiscount = localTotalAfterDiscount
  //       ? Number(localTotalAfterDiscount?.toFixed(2))
  //       : Number(localTotalDueAmount?.toFixed(2));
  //   }

  //   if (
  //     apiSchemaData?.status === MedexOrderStatus.NEW ||
  //     apiSchemaData?.status === MedexOrderStatus.OPEN
  //   ) {
  //     apiSchemaData.customerToPay = Number(localTotalDueAmount?.toFixed(2));
  //   }
  //   apiSchemaData.employerToPay = Number(localSponshipAmount?.toFixed(2));
  //   setApiSchemaData(() => apiSchemaData);
  //   setTotalBillAmount(() => Number(localTotalBillAmount?.toFixed(2)));
  //   setTotalPaidAmount(() => localTotalPaidAmount);
  //   setSponsorshipTotalAmount(() => localSponshipAmount);

  //   // setTotalRefundableAmount(() => localTotalRefundableAmount);
  //   setTotalRefundForSponsor(localRefundToSponsor);
  //   // setTotalRefundedAmount(() => localTotalRefundedAmount);
  //   setTotalAfterDiscount(() => Number(localTotalAfterDiscount?.toFixed(2)));
  //   // console.log(localTotalAfterDiscount, localTotalDueAmount, "localTotalAfterDiscount-localTotalDueAmount")

  //   let localTotalAfterDiscretionary = 0;
  //   if (
  //     apiSchemaData?.discountInfo?.planCategory ===
  //     DiscountApplyingAs.DiscretionaryDiscount &&
  //     apiSchemaData?.discountInfo?.discountStatus !== DiscountStatus.rejected &&
  //     (apiSchemaData?.status == MedexOrderStatus.NEW ||
  //       apiSchemaData?.status == MedexOrderStatus.OPEN ||
  //       apiSchemaData?.status == MedexOrderStatus.DISCOUNT_PENDING)
  //   ) {
  //     if (
  //       apiSchemaData?.discountInfo?.discountInfo?.discountType ==
  //       DiscountType.PERCENTAGE
  //     ) {
  //       localTotalAfterDiscretionary =
  //         apiSchemaData.totalAmount -
  //         Number(localTotalRegistrationFeeWaiveOff > 0 ? localTotalRegistrationFeeWaiveOff : localTotalRegistrationFee) -
  //         ((apiSchemaData?.totalAmount - Number(localTotalRegistrationFeeWaiveOff > 0 ? localTotalRegistrationFeeWaiveOff : localTotalRegistrationFee)) *
  //           apiSchemaData?.discountInfo?.discountInfo?.discountValue) /
  //         100;
  //       localTotalAfterDiscretionary =
  //         Number(localTotalAfterDiscretionary) + Number(localTotalRegistrationFee);

  //       localTotalAfterDiscretionary =
  //         localTotalAfterDiscount -
  //         Number(localTotalRegistrationFee) -
  //         ((localTotalAfterDiscount - Number(localTotalRegistrationFee)) *
  //           Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)) /
  //         100;

  //       localTotalAfterDiscretionary =
  //         Number(localTotalAfterDiscretionary) +
  //         Number(localTotalRegistrationFee);
  //       localTotalAfterDiscount = Number(
  //         localTotalAfterDiscretionary.toFixed(2)
  //       );


  //       localTotalDueAmount = Number(localTotalAfterDiscretionary?.toFixed(2));
  //       // console.log(localTotalDueAmount, localTotalAfterDiscretionary, "localTotalDueAmount-2");
  //       setTotalAfterDiscountForEmail(() =>
  //         isFloat(localTotalAfterDiscretionary)
  //           ? Number(localTotalAfterDiscretionary).toFixed(2)
  //           : localTotalAfterDiscretionary + '.00'
  //       );
  //       setTotalAfterDiscount(Number(localTotalAfterDiscretionary.toFixed(2)));

  //       apiSchemaData.customerToPay = Number(
  //         localTotalAfterDiscretionary.toFixed(2)
  //       );

  //       apiSchemaData.totalAfterDiscount = Number(
  //         localTotalAfterDiscretionary.toFixed(2)
  //       );
  //       setApiSchemaData(() => apiSchemaData);

  //     }
  //     if (
  //       apiSchemaData?.discountInfo?.discountInfo?.discountType ==
  //       DiscountType.RUPEE
  //     ) {
  //       localTotalAfterDiscretionary =
  //         localTotalAfterDiscount -
  //         Number(localTotalRegistrationFeeWaiveOff > 0 ? localTotalRegistrationFeeWaiveOff : localTotalRegistrationFee) -
  //         apiSchemaData?.discountInfo?.discountInfo?.discountValue;
  //       localTotalAfterDiscount = Number(
  //         localTotalAfterDiscretionary.toFixed(2)
  //       );
  //       localTotalDueAmount = Number(localTotalAfterDiscretionary.toFixed(2));
  //       // console.log(localTotalDueAmount, "localTotalDueAmount-3");
  //       setTotalAfterDiscountForEmail(
  //         Number(localTotalAfterDiscretionary.toFixed(2))
  //       );

  //       setTotalAfterDiscount(Number(localTotalAfterDiscretionary.toFixed(2)));
  //       // setTotalAfterDiscountAfterDiscretionary(Math.round(localTotalAfterDiscretionary))

  //       apiSchemaData.totalAfterDiscount = Number(
  //         localTotalAfterDiscretionary.toFixed(2)
  //       );
  //       apiSchemaData.customerToPay = Number(
  //         localTotalAfterDiscretionary.toFixed(2)
  //       );
  //       setApiSchemaData(() => apiSchemaData);
  //     }
  //   }

  //   if (
  //     router.pathname == "/billing/corporatebill" ||
  //     router.pathname == "/billing/retailBill"
  //   ) {
  //     setTotalAfterDiscountForEmail(localTotalAfterDiscount);


  //     setDueAmountForEmail(() => Number(localTotalDueAmount.toFixed(2)));
  //     setAmountPaidForEmail(localTotalPaidAmount);
  //     setTotalAmountForEmail(Number(localTotalBillAmount.toFixed(2)));
  //     setTotalAmountForEmail(Number(localTotalBillAmount.toFixed(2)));
  //   }

  // }, [
  //   apiSchemaData,
  //   totalBillAmount,
  //   totalPaidAmount,
  //   totalDueAmount,
  //   sponsorshipTotalAmount,
  //   totalRefundableAmount,
  //   cancelledItems,
  //   mappedItems,
  //   tableItemData,
  //   router,
  // ]);

  useEffect(() => {
    getRefundedAmountOnOrder();
  }, [refundAfterPostBill, ApiData, tableItemData]);

  const getRefundedAmountOnOrder = async () => {
    let creditNoteArray: any;
    if (apiSchemaData?.orderId !== null && apiSchemaData?.orderId !== undefined) {
      const getCreditNoteByOrderId = await creditNoteService.creditnoteByOrderId(
        apiSchemaData?.orderId
      );
      creditNoteArray = getCreditNoteByOrderId?.data?.CreditNote;
      let refundedAmountFromCancel = creditNoteArray?.reduce(
        (acc: any, item: any) => acc + item?.creditAmount,
        0
      );
    }

    let refundOnCancel = 0;
    let refundOnPostBill = 0;
    let valueTrasnferedAmount = 0;
    if (creditNoteArray?.length > 0) {
      refundOnCancel = creditNoteArray?.reduce((acc: any, item: any) => {
        if (
          item?.creditFor !== CreditFor.POSTBILL &&
          item?.creditFor !== CreditFor?.VALUETRANSFER &&
          item?.creditTo?.clientType === CreditedTo.CUSTOMER
        ) {
          acc += parseFloat(item?.creditAmount);
        }
        return acc;
      }, 0);

      refundOnPostBill = creditNoteArray?.reduce((acc: any, item: any) => {
        if (item?.creditFor === CreditFor.POSTBILL) {
          acc += parseFloat(item?.creditAmount);
        }
        return acc;
      }, 0);
      valueTrasnferedAmount = creditNoteArray?.reduce((acc: any, item: any) => {
        if (item?.creditFor === CreditFor.VALUETRANSFER) {
          acc += parseFloat(item?.creditAmount);
        }
        return acc;
      }, 0);

      setRefundOnCancel(
        Number(refundOnCancel) +
        Number(valueTrasnferedAmount ? valueTrasnferedAmount : 0)
      );
      if (setRefundAfterValueTransfer) {
        setRefundAfterValueTransfer(
          valueTrasnferedAmount ? valueTrasnferedAmount : 0
        );
      }
      setRefundOnPostBill(() => refundOnPostBill);

      if (
        apiSchemaData?.postBillDiscount?.discountStatus ===
        DiscountStatus.approved
      ) {
        setRefundAfterPostBill(() => refundOnPostBill);
      }
    }
    setTotalRefundedAmount(
      () =>
        Number(refundOnCancel) +
        Number(valueTrasnferedAmount ? valueTrasnferedAmount : 0)
    );
    // console.log(refundOnCancel, (valueTrasnferedAmount ? valueTrasnferedAmount : 0), 'refundOnCancel on cancel in')
  };

  useEffect(() => {
    if (totalDueAmount > 0) {
      setCheckoutHide(true);
    } else {
      setCheckoutHide(false);
    }
  }, [totalDueAmount]);

  const displayPostDiscountModel = () => {
    setShowPostDiscountModel(true);
  };

  const PostBillingRefundNoteFun = () => {
    setShowPostBillingDiscountModel(true);
  };

  // console.log(tableItemData, "tableItem-data");

  useEffect(() => {
    getTotalAmount();
    getTotalSponsorShipAmount();
    getTotalAfterDiscountAmount();
    getTotalPaidAmount();
    getSponsorRefundableAmount();
    calculatRefundedSponsorAmount();
    calculatAmountDue();
    postBillDiscountAmount();
    getTotalCustomerToPayAmount();
    calculateCancelledAmt();
  }, [
    // apiSchemaData,
    totalBillAmount,
    totalPaidAmount,
    totalDueAmount,
    sponsorshipTotalAmount,
    cancelledTotalAmt,
    totalRefundableAmount,
    cancelledItems,
    mappedItems,
    tableItemData,
    router, discountInfo,
    VALUE_TRANSFER_APPROVAL_PENDING,
    ApiData?.valueTransferInfo?.lineItems
  ])


  useEffect(() => {
    setTotalBillAmount(() => localTotalBillAmount);
    setSponsorshipTotalAmount(() => localSponshipAmount);
    setTotalAfterDiscount(() => localTotalAfterDiscount);
    setTotalPaidAmount(() => localTotalPaidAmount / 100);
    setTotalRefundForSponsor(() => localRefundToSponsor);
    setRefundedToSponsor(() => localRefundedToSponsor);
    setRefundableAmountForEmail(() => localTotalRefundableAmount);
    setTotalRefundableAmount(() => localTotalRefundableAmount);
    setTotalDueAmount(() => localTotalDueAmount);
    setDueAmountForEmail(() => localTotalDueAmount);
    setRefundAfterPostBill(() => localTotalRefundForPostBillDiscount);

    setApiSchemaData((apiSchemaData: any) => ({
      ...apiSchemaData, totalAmount: localTotalBillAmount, customerToPay: Number(Number(Number(localCustomerToPayAmount))?.toFixed(2)), employerToPay: Number(localSponshipAmount?.toFixed(2)), totalAfterDiscount: Number(localTotalAfterDiscount?.toFixed(2)), dueAmount: localTotalDueAmount, totalPaidAmount: localTotalPaidAmount / 100,
      refundableAmount: localTotalRefundableAmount,
    }));
  }, [totalBillAmount,
    totalPaidAmount,
    totalDueAmount,
    sponsorshipTotalAmount,
    totalRefundableAmount,
    cancelledItems,
    mappedItems,
    tableItemData,
    router, discountInfo,
    VALUE_TRANSFER_APPROVAL_PENDING,
    ApiData?.valueTransferInfo?.lineItems, localTotalDueAmount
  ])


  const getTotalAmount = () => {
    localTotalBillAmount = tableItemData?.reduce((accumulator: any, item: any) => {
      const total = Number(item?.netValue) || 0
      return accumulator + total;
    }, 0);
  }
  // console.log(localSponshipAmount, "localSponshipAmount");
  const getTotalCustomerToPayAmount = () => {
    localCustomerToPayAmount = tableItemData?.reduce((accumulator: any, item: any) => {
      const total = Number(item?.customerAmount) || 0;
      return accumulator + total;
    }, 0);
  }
  // console.log(localSponshipAmount, "localSponshipAmount");
  const getTotalSponsorShipAmount = () => {
    localSponshipAmount = tableItemData?.reduce((accumulator: any, item: any) => {
      const total = Number(item?.sponsorshipAmount) || 0;
      if (item?.sponsorshipInfo?.sponsorship > 0) {
        return accumulator + total;
      } else {
        return accumulator;
      }
    }, 0);
  }


  const getTotalAfterDiscountAmount = () => {
    // debugger;
    localTotalAfterDiscount = tableItemData?.reduce((accumulator: any, item: any) => {
      const total = Number(item?.totalAfterDiscount?.toFixed(2)) || 0
      return accumulator + total;
    }, 0);

    // if (apiSchemaData?.discountInfo?.planCategory === DISCOUNT_TYPES?.DISCRETIONARY && apiSchemaData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
    //   if (apiSchemaData?.discountInfo?.discountInfo?.discountType === DiscountType?.PERCENTAGE) {
    //     localTotalAfterDiscount = Number(((Number(100 - apiSchemaData?.discountInfo?.discountInfo?.discountValue) * Number(localTotalAfterDiscount)) / 100)?.toFixed(2));
    //   }
    //   else if (apiSchemaData?.discountInfo?.discountInfo?.discountType === DiscountType?.RUPEE) {
    //     localTotalAfterDiscount = Number(localTotalAfterDiscount) - Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue) < 0 ? 0 : Number((Number(localTotalAfterDiscount) - Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue))?.toFixed(2))
    //   }
    // }
    // setTotalAfterDiscount(() => localTotalAfterDiscount);
    // setApiSchemaData((apiSchemaData: any) => ({ ...apiSchemaData, totalAfterDiscount: Number(localTotalAfterDiscount?.toFixed(2)) }));
  }

  const getTotalPaidAmount = () => {
    localTotalPaidAmount = apiSchemaData?.payments?.reduce((accumulator: any, item: any) => {
      const total = Number(item?.paymentAmount) || 0;
      return accumulator + total;
    }, 0);
    // setTotalPaidAmount(() => localTotalPaidAmount / 100);
  }

  const getTotalDueAmount = () => {
    localTotalDueAmount = tableItemData?.reduce((accumulator: any, item: any) => {
      const total = Number(item?.totalAfterDiscount) || 0;
      return accumulator + total;
    }, 0);
    setTotalDueAmount(() => localTotalDueAmount);
  }

  const getSponsorRefundableAmount = () => {

    localRefundToSponsor = tableItemData?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return item?.status === LineItemStatus.CANCEL_REQUESTED //|| (isAnyItemSelectedForCancel && item?.status === LineItemStatus.CANCELLED)
        ? Number(accumulator) + Number(item?.sponsorshipAmount)
        : Number(accumulator) + Number(0);
    },
      0);
    // setTotalRefundForSponsor(() => localRefundToSponsor);
  }


  const calculateRefundableToPatient = () => {
    let refundableOnCancel = 0;
    let paidAmount = 0;
    let postBillAmount = 0;
    let refundedAmount = 0;
    let postBillAndCancelAmount = 0;
    let postBillPercentage = 0;
    let activeLineItemSum = 0;
    let valueTransferedRefundedAmount = 0;
    activeLineItemSum = tableItemData?.reduce((acc: any, item: any) => {
      if (item.status === LineItemStatus.CREATED) {
        acc = acc + Number(item?.totalAfterDiscount);
      }
      return acc;
    }, 0);
    if (apiSchemaData?.orderType === OrderType?.CORPORATE_AGREEMENT) {
      activeLineItemSum = tableItemData?.reduce((acc: any, item: any) => {
        if (item.status === LineItemStatus.CREATED) {
          acc =
            acc +
            (Number(item?.totalAfterDiscount) -
              Number(item?.sponsorshipAmount));
        }
        return acc;
      }, 0);
    }

    let cancelledBeforePostBillSum = tableItemData?.reduce(
      (acc: any, item: any) => {
        if (
          !item.isCancelledAfterPostBill &&
          item.status === LineItemStatus.CANCELLED
        ) {
          acc = acc + Number(item.totalAfterDiscount);
        }
        return acc;
      },
      0
    );

    if (
      activeLineItemSum &&
      apiSchemaData?.discountInfo?.planCategory ===
      DiscountApplyingAs?.DiscretionaryDiscount &&
      (apiSchemaData?.discountInfo?.discountStatus ===
        DiscountStatus.canProceed ||
        apiSchemaData?.discountInfo?.discountStatus === DiscountStatus.approved)
    ) {
      let discountPercent = 0;
      if (
        apiSchemaData?.discountInfo?.discountInfo?.discountType ===
        DiscountType.PERCENTAGE
      ) {
        discountPercent =
          apiSchemaData?.discountInfo?.discountInfo?.discountValue;
      } else if (
        apiSchemaData?.discountInfo?.discountInfo?.discountType ===
        DiscountType.RUPEE
      ) {
        let discountedAmount =
          apiSchemaData?.totalAmount - apiSchemaData?.totalAfterDiscount;
        discountPercent = (discountedAmount / apiSchemaData?.totalAmount) * 100;
      }

      activeLineItemSum =
        activeLineItemSum - (discountPercent / 100) * activeLineItemSum;
    }

    if (
      cancelledBeforePostBillSum &&
      apiSchemaData?.discountInfo?.planCategory ===
      DiscountApplyingAs?.DiscretionaryDiscount &&
      (apiSchemaData?.discountInfo?.discountStatus ===
        DiscountStatus.canProceed ||
        apiSchemaData?.discountInfo?.discountStatus === DiscountStatus.approved)
    ) {
      let discountPercent = 0;

      if (
        apiSchemaData?.discountInfo?.discountInfo?.discountType ===
        DiscountType.PERCENTAGE
      ) {
        discountPercent =
          apiSchemaData?.discountInfo?.discountInfo?.discountValue;
      } else if (
        apiSchemaData?.discountInfo?.discountInfo?.discountType ===
        DiscountType.RUPEE
      ) {
        let discountedAmount =
          apiSchemaData?.totalAmount - apiSchemaData?.totalAfterDiscount;
        discountPercent = (discountedAmount / apiSchemaData?.totalAmount) * 100;
      }
      cancelledBeforePostBillSum =
        cancelledBeforePostBillSum -
        (discountPercent / 100) * cancelledBeforePostBillSum;
    }

    // checking here postbilling discount percentage
    if (
      apiSchemaData?.postBillDiscount?.discountStatus ===
      DiscountStatus?.approved
    ) {
      if (
        apiSchemaData?.postBillDiscount?.discountInfo?.discountType ===
        DiscountType?.PERCENTAGE
      ) {
        postBillPercentage =
          apiSchemaData?.postBillDiscount?.discountInfo?.discountValue;
      } else if (
        apiSchemaData?.postBillDiscount?.discountInfo?.discountType ===
        DiscountType?.RUPEE
      ) {
        postBillPercentage =
          (apiSchemaData?.postBillDiscount?.refundOnPostBill /
            apiSchemaData?.totalAfterDiscount) *
          100;
      }
    }

    // here we are checking how much amount given on post billing discount
    if (
      Number(apiSchemaData?.postBillDiscount?.refundOnPostBill) &&
      apiSchemaData?.postBillDiscount?.discountStatus ===
      DiscountStatus.approved
    ) {
      postBillAmount = Number(
        apiSchemaData?.postBillDiscount?.refundOnPostBill
      );
    }

    // console.log(apiSchemaData?.refundAmount, postBillPercentage, 'Number(apiSchemaData?.refundAmount)')
    if (Number(apiSchemaData?.refundAmount)) {
      refundedAmount = Number(apiSchemaData?.refundAmount);
    }
    if (
      apiSchemaData?.status === MedexOrderStatus?.CANCELLATION_IN_PROGRESS ||
      apiSchemaData?.status === VALUE_TRANSFER_APPROVAL_PENDING ||
      tableItemData?.filter(
        (items: any) => items?.status === LineItemStatus?.CANCEL_REQUESTED
      )
    )
      if (Number(apiSchemaData?.valueTransferRefundedAmount)) {
        valueTransferedRefundedAmount = Number(
          apiSchemaData?.valueTransferRefundedAmount
        );
      }

    paidAmount = apiSchemaData?.payments?.reduce((acc: any, item: any) => {
      return acc + item?.paymentAmount / 100;
    }, 0);

    //3400 2900 8567 0 2900 2084 'cancelledBeforePostBillSum'
    // if (postBillAmount) {
    //   postBillAndCancelAmount = postBillAmount - cancelledBeforePostBillSum
    // }

    refundableOnCancel =
      paidAmount -
      valueTransferedRefundedAmount -
      (postBillAmount ? postBillAmount : 0) -
      refundedAmount -
      (Number(activeLineItemSum) / 100) * (100 - postBillPercentage);
    if (apiSchemaData?.status === VALUE_TRANSFER_APPROVAL_PENDING) {
      refundableOnCancel = apiSchemaData?.valueTransferInfo?.refundAmount
        ? apiSchemaData?.valueTransferInfo?.refundAmount
        : 0;
    }

    localTotalRefundableAmount = Number(refundableOnCancel);

    if (localTotalRefundableAmount > 0) {
      setTotalRefundableAmount(Number(refundableOnCancel));
    }
  };

  const convertRupeesDiscountToPercentage = async (number: any) => {
    let paidAmount = apiSchemaData?.payments?.reduce((acc: any, item: any) => {
      return acc + item?.paymentAmount / 100;
    }, 0);
    const getCreditNoteByOrderId = await creditNoteService.creditnoteByOrderId(
      apiSchemaData.orderId
    );
    const creditNoteArray = getCreditNoteByOrderId?.data?.CreditNote;
    let refundedAmountFromCancel = creditNoteArray?.reduce(
      (acc: any, item: any) => acc + item?.creditAmount,
      0
    );

    if (refundedAmountFromCancel > 0) {
      paidAmount = paidAmount - refundedAmountFromCancel;
    }

    let percentage = (number / paidAmount) * 100;
    return percentage;
  };

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const calculateCancelledAmt = () => {
    const cancelledItemsSum = tableItemData?.reduce(function (
      accumulator: any,
      item: any,
    ) {
      return item?.status === LineItemStatus?.CANCELLED ? (
        Number(accumulator) +
        Number(item?.totalAfterDiscount) //+ Number(item?.sponsorshipAmount ? item?.sponsorshipAmount : 0)
      ) : (Number(accumulator) + 0)
    },
      0);
    setCancelledTotalAmt(() => cancelledItemsSum);
  }

  const calculatAmountDue = () => {
    setCheckOutButtonDisbale(true);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    let totalPaidAmount = apiSchemaData?.payments?.length
      ? Number(
        apiSchemaData?.payments
          ?.reduce(
            (acc: any, item: any) => acc + item?.paymentAmount / 100,
            0
          )
          ?.toFixed(2)
      )
      : 0;
    // debugger;
    let tempDueAmount = 0;
    let postBillPercentage = 0;
    let activeLineItemsSum = 0;
    let activeLineItemsRegSum = 0;
    let cancelledSponserShipLineItemsSum = 0;
    let DiscretionaryPercentage = 0;
    let DiscretionaryDiscountAmount = 0;
    let sponsorShipAmount = 0;

    if (apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus?.approved) {
      if (apiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType?.PERCENTAGE) {
        postBillPercentage = apiSchemaData?.postBillDiscount?.discountInfo?.discountValue;
      } else if (apiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType?.RUPEE) {
        postBillPercentage = (apiSchemaData?.postBillDiscount?.refundOnPostBill / (apiSchemaData?.amountPaid - (apiSchemaData?.refundAmount ? apiSchemaData?.refundAmount : 0))) * 100;
      }
    }
    if (
      apiSchemaData?.discountInfo?.planCategory ===
      DiscountApplyingAs?.DiscretionaryDiscount &&
      apiSchemaData?.discountInfo?.discountStatus !== DiscountStatus?.rejected
    ) {
      if (
        apiSchemaData?.discountInfo?.discountInfo?.discountType ===
        DiscountType?.PERCENTAGE
      ) {
        DiscretionaryPercentage =
          apiSchemaData?.discountInfo?.discountInfo?.discountValue;
      } else if (
        apiSchemaData?.discountInfo?.discountInfo?.discountType ===
        DiscountType?.RUPEE
      ) {
        DiscretionaryPercentage =
          (apiSchemaData?.discountInfo?.discountInfo?.discountValue /
            apiSchemaData?.totalAfterDiscount) *
          100;
      }
    }
    activeLineItemsSum = tableItemData?.reduce(function (
      accumulator: any,
      item: any,
    ) {
      return item?.status === LineItemStatus?.CREATED && item?.itemType !== Sku_Type?.REGISTRATION ? (
        Number(accumulator) +
        Number(item?.totalAfterDiscount?.toFixed(2)) //+ Number(item?.sponsorshipAmount ? item?.sponsorshipAmount : 0)
      ) : (Number(accumulator) + 0)
    },
      0);

    activeLineItemsRegSum = tableItemData?.reduce(function (
      accumulator: any,
      item: any,
    ) {
      return item?.status === LineItemStatus?.CREATED && item?.itemType === Sku_Type?.REGISTRATION ? (
        Number(accumulator) +
        Number(item?.totalAfterDiscount ? item?.totalAfterDiscount?.toFixed(2) : item?.priceAfterDiscount?.toFixed(2)) //+ Number(item?.sponsorshipAmount ? item?.sponsorshipAmount : 0)
      ) : (Number(accumulator) + 0)
    },
      0);

    sponsorShipAmount = tableItemData?.reduce(function (
      accumulator: any,
      item: any,
    ) {
      return item?.status === LineItemStatus?.CANCEL_REQUESTED && item?.itemType !== Sku_Type?.REGISTRATION ? (
        Number(accumulator) +
        Number(item?.totalAfterDiscount ? item?.totalAfterDiscount?.toFixed(2) : item?.priceAfterDiscount?.toFixed(2))
      ) : (Number(accumulator) + 0)
    },
      0);


    if (ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
      cancelledSponserShipLineItemsSum = tableItemData?.reduce(function (accumulator: number, item: any) {
        if (
          item?.status === LineItemStatus?.CANCELLED ||
          item?.status === LineItemStatus?.CANCEL_REQUESTED
        ) {
          const sponsorshipAmount = Number(item?.sponsorshipAmount);
          const totalAfterDiscount = Number(item?.totalAfterDiscount);

          const amountToAdd = sponsorshipAmount > 0
            ? sponsorshipAmount
            : totalAfterDiscount;

          return accumulator + (isNaN(amountToAdd) ? 0 : amountToAdd);
        }

        return accumulator;
      }, 0);
    }

    // debugger;

    // let DescritionaryLevelPercentage = (100 - (DiscretionaryPercentage ? Number(DiscretionaryPercentage) : 0));
    let postBillWisePercentage = (100 - (postBillPercentage ? Number(postBillPercentage) : 0));

    // let afterDiscretionary = Number(((activeLineItemsSum) * DescritionaryLevelPercentage) / 100);
    let afterDiscretionary = Number(activeLineItemsSum) + Number(activeLineItemsRegSum);
    let afterpostBill = Number(((afterDiscretionary * postBillWisePercentage) / 100)?.toFixed(2));

    console.log(postBillPercentage, DiscretionaryPercentage, afterpostBill, activeLineItemsRegSum, activeLineItemsSum, apiSchemaData?.employerToPay, apiSchemaData?.agreementInfo?.sponsorshipPercent, "DiscretionaryPercentageDiscretionaryPercentage")
    // console.log("tempDueAmount - 111", apiSchemaData?.previousOrderPaidAmount, totalPaidAmount, apiSchemaData?.valueTransferRefundedAmount, apiSchemaData?.postBillDiscount?.refundOnPostBill, afterpostBill);

    // tempDueAmount = Number(((Number(totalPaidAmount ? Number(totalPaidAmount?.toFixed(2)) : 0)) + Number(apiSchemaData?.employerToPay) - Number(sponsorShipReqAmount) - Number(apiSchemaData?.valueTransferRefundedAmount ? Number(apiSchemaData?.valueTransferRefundedAmount?.toFixed(2)) : 0) - Number(apiSchemaData?.refundAmount ? Number(apiSchemaData?.refundAmount?.toFixed(2)) : 0) - Number(postBillPercentage > 0 ? (apiSchemaData?.postBillDiscount?.refundOnPostBill ? Number(Number(apiSchemaData?.postBillDiscount?.refundOnPostBill)?.toFixed(2)) : 0) : 0) - Number(afterpostBill))?.toFixed(4));

    tempDueAmount = (Number(totalPaidAmount ? Number(totalPaidAmount?.toFixed(2)) : 0)) + Number(apiSchemaData?.employerToPay) - Number(cancelledSponserShipLineItemsSum?.toFixed(2)) - Number(apiSchemaData?.valueTransferRefundedAmount ? Number(apiSchemaData?.valueTransferRefundedAmount?.toFixed(2)) : 0) - Number(apiSchemaData?.refundAmount ? Number(apiSchemaData?.refundAmount?.toFixed(2)) : 0) - Number(postBillPercentage > 0 ? (apiSchemaData?.postBillDiscount?.refundOnPostBill ? Number(apiSchemaData?.postBillDiscount?.refundOnPostBill?.toFixed(2)) : 0) : 0) - Number(afterpostBill);

    if (apiSchemaData?.status === VALUE_TRANSFER_APPROVAL_PENDING) {
      tempDueAmount = apiSchemaData?.valueTransferInfo?.dueAmount
        ? -Number((apiSchemaData?.valueTransferInfo?.dueAmount).toFixed(2))
        : apiSchemaData?.valueTransferInfo?.refundAmount
          ? apiSchemaData?.valueTransferInfo?.refundAmount
          : 0;
    }
    console.log(tableItemData, tempDueAmount, "tempDueAmounttempDueAmount")
    if (isNaN(tempDueAmount)) {
      localTotalDueAmount = 0;
      localTotalRefundableAmount = 0;
    }
    else if (tempDueAmount < 0) {
      tempDueAmount = -Number(tempDueAmount);
      localTotalDueAmount = Number(tempDueAmount);
      localTotalRefundableAmount = 0;
    } else {
      tempDueAmount = Number(tempDueAmount);
      localTotalDueAmount = 0;
      localTotalRefundableAmount = Number(tempDueAmount);
      // if (apiSchemaData?.agreementInfo?.sponsorshipPercent > 0) {
      //   tempDueAmount = Number((100 - Number(apiSchemaData?.agreementInfo?.sponsorshipPercent)) / 100) * Number(tempDueAmount)
      //   localTotalRefundableAmount = Number(tempDueAmount?.toFixed(2));
      // } else
      //   localTotalRefundableAmount = Number(tempDueAmount);
    }
    timeoutRef.current = setTimeout(() => {
      setCheckOutButtonDisbale(false);
    }, 2000);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const postBillDiscountAmount = () => {
    if (apiSchemaData?.postBillDiscount?.discountStatus !== DiscountStatus?.rejected) {
      localTotalRefundForPostBillDiscount = apiSchemaData?.postBillDiscount?.refundOnPostBill;
    }
  }

  const calculatRefundedSponsorAmount = () => {
    localRefundedToSponsor = apiSchemaData?.lineItems?.reduce(
      (acc: any, item: any) => {
        if (item?.status === LineItemStatus.CANCELLED) {
          acc += Number(item?.sponsorshipAmount);
        }
        return acc;
      },
      0
    );

  };

  return (
    <>
      <div>
        <DailogBox
          open={showAlert}
          setOpen={setShowAlert}
          titleDataValue={alertMessage}
        />
        {loading === true ? <Loader /> : null}
      </div>
      <div className="border mb-4 border-b ">
        <dl
          className={
            "grid grid-cols-1 rounded-lg bg-white overflow-hidden shadow divide-y divide-gray-200 md:grid-cols-5 md:divide-y-0 md:divide-x"
          }
        >
          <div className="px-4 py-5 sm:p-6 flex justify-between">
            <div>
              <dt className="text-base font-normal text-gray-900">Total Amount</dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">INR</span>

                  {isFloat(totalBillAmount)
                    ? Number(totalBillAmount).toFixed(2)
                    : totalBillAmount + ".00"}
                </div>
              </dd>
            </div>
          </div>

          {apiSchemaData?.orderType === MedexOrderType.CORPORATE_AGREEMENT ? (
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">Amount Sponsored</dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                  {isFloat(sponsorshipTotalAmount)
                    ? Number(sponsorshipTotalAmount).toFixed(2)
                    : sponsorshipTotalAmount + ".00"}
                </div>
              </dd>
            </div>
          ) : null}

          {isDiscountEnabled ? (
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">Net Amount</dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                  {totalAfterDiscount >= 0
                    ? isFloat(totalAfterDiscount)
                      ? Number(totalAfterDiscount).toFixed(2)
                      : totalAfterDiscount + ".00"
                    : apiSchemaData?.totalAfterDiscount
                      ? isFloat(Number(apiSchemaData?.totalAfterDiscount))
                        ? Number(apiSchemaData?.totalAfterDiscount).toFixed(2)
                        : Number(apiSchemaData?.totalAfterDiscount) + ".00"
                      : isFloat(Number(apiSchemaData?.totalAmount))
                        ? Number(apiSchemaData?.totalAmount).toFixed(2)
                        : Number(apiSchemaData?.totalAmount) + ".00"}
                </div>
              </dd>
              <dt className="font-small text-orange-300">Cancelled Amount</dt>
              <dd>{isFloat(cancelledTotalAmt) ? Number(cancelledTotalAmt).toFixed(2)
                : cancelledTotalAmt + ".00"}</dd>
            </div>
          ) : null}

          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Amount Paid</dt>
            <dd>
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                {tableItemData?.length === 0 ? "0.00" : isFloat(totalPaidAmount)
                  ? Number(totalPaidAmount).toFixed(2)
                  : totalPaidAmount + ".00"}
              </div>
              {/* Additional logic for showing transaction buttons */}
              <div className="ml-6">
                {totalPaidAmount > 0 ? (
                  oneHubUserPreferences?.preferenceInfo.billing.billingPage
                    .config.isViewTransactionEnable ? (
                    <div
                      onClick={openModel}
                      className="underline cursor-pointer inline-flex items-baseline sm:mr-4 rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                    >
                      View Transactions
                    </div>
                  ) : null
                ) : null}
                {(apiSchemaData?.status === MedexOrderStatus?.PENDING ||
                  apiSchemaData?.status === MedexOrderStatus?.CLOSED || apiSchemaData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
                  apiSchemaData?.status === MedexOrderStatus?.SELFCREDIT ||
                  apiSchemaData?.status === MedexOrderStatus?.OPEN) &&
                  apiSchemaData?.checkoutId ? (
                  oneHubUserPreferences?.preferenceInfo.billing.billingPage
                    .config.isGetMissedTransactionsEnable ? (
                    <div
                      onClick={() => getCheckoutTransactionsByCheckoutId()}
                      className="underline cursor-pointer inline-flex items-baseline sm:mr-4 rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                    >
                      {/* {console.log(loading, "loadingloading")} */}
                      {loading === true ? <Loader /> : <p className="text-red-800">Get Missed Transactions</p>}

                    </div>
                  ) : null
                ) : null}

                {apiSchemaData.status === MedexOrderStatus.CLOSED &&
                  (!apiSchemaData?.postBillDiscount || apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus?.rejected)
                  && apiSchemaData?.totalPaidAmount > 0
                  ? (
                    <div className="underline cursor-pointer inline-flex items-baseline rounded-full text-sm font-medium md:mt-2 lg:mt-0">
                      <SpecialDiscount
                        apiSchemaData={apiSchemaData}
                        setApiSchemaData={setApiSchemaData}
                        updateHandler={updateHandler}
                        getApprovalAuthorityForDiscount={
                          getApprovalAuthorityForDiscount
                        }
                        tableItemData={tableItemData}
                        setHideCancel={setHideCancel}
                      />
                    </div>
                  ) : null}
                {refundOnPostBill > 0 ? (
                  <div
                    onClick={() => PostBillingRefundNoteFun()}
                    className="underline cursor-pointer inline-flex items-baseline  rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                  >
                    Post Billing Refund Note
                  </div>
                ) : null}
              </div>
            </dd>
          </div>

          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Due Amount</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                {
                  tableItemData?.length === 0 ? "0.00" :
                    isFloat(totalDueAmount)
                      ? Number(totalDueAmount).toFixed(2)
                      : totalDueAmount + ".00"
                  // apiSchemaData?.valueTransferInfo?.dueAmount > 0
                  //   ? isFloat(apiSchemaData?.valueTransferInfo?.dueAmount)
                  //     ? Number(apiSchemaData?.valueTransferInfo?.dueAmount).toFixed(2)
                  //     : "0.00"
                  //   : (apiSchemaData.status === MedexOrderStatus.NEW ||
                  //     apiSchemaData.status === MedexOrderStatus.OPEN) &&
                  //     isSelectedDiscretionaryDiscount
                  //     ? isFloat(apiSchemaData?.totalAfterDiscount)
                  //       ? Number(apiSchemaData?.totalAfterDiscount).toFixed(2)
                  //       : apiSchemaData?.totalAfterDiscount + ".00"
                  //     : isFloat(totalDueAmount)
                  //       ? Number(totalDueAmount).toFixed(2)
                  //       : totalDueAmount + ".00"
                }
              </div>
            </dd>
          </div>
        </dl>

        <dl
          className={
            "grid grid-cols-1 rounded-lg bg-white overflow-hidden shadow divide-y divide-gray-200 md:grid-cols-4 md:divide-y-0 md:divide-x"
          }
        >
          <div className="flex justify-between">
            {
              (apiSchemaData?.postBillDiscount?.discountInfo &&
                refundAfterPostBill > 0 &&
                apiSchemaData?.postBillDiscount?.discountStatus !==
                DiscountStatus.rejected ? (
                oneHubUserPreferences?.preferenceInfo.billing.billingPage.config
                  .isPostBillDiscountEnable ? (
                  <div className="px-4 py-5 sm:p-6">
                    <dt className="text-base font-normal text-gray-900">
                      {apiSchemaData?.postBillDiscount?.discountStatus ===
                        DiscountStatus.pending
                        ? "Refundable Amount"
                        : "Refunded Amount"}{" "}
                    </dt>
                    <div className="text-sm text-gray-400">
                      Post billing discount
                    </div>
                    <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                      <div className="flex items-baseline text-2xl font-semibold">
                        <span className="mr-2 text-sm font-medium text-gray-500">
                          INR
                        </span>
                        {apiSchemaData?.postBillDiscount?.discountStatus ===
                          DiscountStatus.rejected
                          ? 0
                          : isFloat(Number(refundAfterPostBill))
                            ? Number(refundAfterPostBill).toFixed(2)
                            : Number(refundAfterPostBill) + ".00"}
                      </div>
                    </dd>
                  </div>
                ) : null
              ) : null)}

            {refundOnCancel > 0 ? (
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
                  Refunded Amount
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>

                    {isFloat(refundOnCancel)
                      ? Number(refundOnCancel).toFixed(2)
                      : refundOnCancel + ".00"}
                  </div>
                </dd>
              </div>
            ) : null}

            {refundedToSponsor > 0 && apiSchemaData?.orderBillId &&
              !(
                apiSchemaData?.status ===
                MedexOrderStatus?.VALUE_TRANSFER_APPROVAL_PENDING ||
                apiSchemaData?.status ===
                MedexOrderStatus?.CANCELLED_WITH_VALUE_TRANSFER
              ) ? (
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
                  Refunded Amount To Sponsor
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>

                    {
                      isFloat(refundedToSponsor)
                        ? Number(refundedToSponsor).toFixed(2)
                        : refundedToSponsor + ".00"}
                  </div>
                </dd>
              </div>
            ) : null}
            {Number(totalRefundableAmount.toFixed(2)) > 0 &&
              (apiSchemaData?.status === VALUE_TRANSFER_APPROVAL_PENDING ||
                apiSchemaData?.status ===
                MedexOrderStatus.CANCELLATION_IN_PROGRESS ||
                tableItemData?.some(
                  (items: any) =>
                    items?.status === LineItemStatus?.CANCEL_REQUESTED
                )) ? (
              <div className="ml-4 px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
                  Refundable Amount To Patient
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>
                    {isFloat(Number(totalRefundableAmount))
                      ? Number(totalRefundableAmount).toFixed(2)
                      : Number(totalRefundableAmount) + ".00"}
                  </div>
                </dd>
              </div>
            ) : null}
            {totalRefundForSponsor > 0 &&
              apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT &&
              (apiSchemaData?.status ===
                MedexOrderStatus.CANCELLATION_IN_PROGRESS ||
                tableItemData?.some(
                  (items: any) =>
                    items?.status === LineItemStatus?.CANCEL_REQUESTED
                )) ? (
              <div className="ml-4 px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
                  Refundable Amount To Sponsor
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>
                    {isFloat(totalRefundForSponsor)
                      ? Number(totalRefundForSponsor).toFixed(2)
                      : totalRefundForSponsor + ".00"}
                  </div>
                </dd>
              </div>
            ) : null}

            {apiSchemaData?.valueTransferRefundedAmount > 0 ? (
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
                 Value Trasnferred Refunded Amount
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>

                    {isFloat(apiSchemaData?.valueTransferRefundedAmount)
                      ? Number(apiSchemaData?.valueTransferRefundedAmount).toFixed(2)
                      : apiSchemaData?.valueTransferRefundedAmount + ".00"}
                  </div>
                </dd>
              </div>
            ) : null}

            {apiSchemaData?.refundPatientDepositInfo?.reduce(
              (acc: any, item: any) => {
                acc += item?.refundPatientDepositAmount;
                return acc;
              },
              0
            ) > 0 ? (
              <div className="ml-4 px-4 py-5 sm:p-6">
                {/* <dt className="text-base font-normal text-gray-900">
                  Refunded To Patient Deposit
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>
                    {
                      (isFloat(apiSchemaData?.refundPatientDepositInfo?.reduce((acc: any, item: any) => {
                        acc += Number(item?.refundPatientDepositAmount)
                        return acc;
                      }, 0))
                        ? apiSchemaData?.refundPatientDepositInfo?.reduce((acc: any, item: any) => {
                          acc += Number(item?.refundPatientDepositAmount)
                          return acc;
                        }, 0).toFixed(2)
                        : apiSchemaData?.refundPatientDepositInfo?.reduce((acc: any, item: any) => {
                          acc += Number(item?.refundPatientDepositAmount)
                          return acc;
                        }, 0) + '.00')
                    }
                  </div>
                </dd> */}
              </div>
            ) : null}
          </div>
        </dl>
      </div>

      {apiSchemaData?.discountInfo?.planId ? (
        <div className="mb-2 ml-4 flex justify-start font-serif font-semiBold">
          Note: Discount is only applied for discount applicable items
        </div>
      ) : null}

      <Modal
        title="AddItem"
        onClose={() => setShowModel(false)}
        show={showModel}
      >
        <TransactionHistory
          apiSchemaData={apiSchemaData}
          creditNoteId={creditNoteId}
        />
      </Modal>

      <PostBillingDiscountPopup
        orderId={apiSchemaData?.orderId}
        open={showPostBillingDiscountModel}
        setOpen={setShowPostBillingDiscountModel}
      />
    </>
  );
};
export default BillTotal;
function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num);
}
function isDecimal(num: number) {
  return Number(num) === num && num % 1 !== 0;
}
