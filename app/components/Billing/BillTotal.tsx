import react, { Fragment, useCallback, useEffect, useState } from "react";
import Modal from "./Modal";
import React from "react";
import TransactionHistory from "./TransactionHistory";
import {
  ApprovalType,
  CreditedTo,
  CreditFor,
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
  setAmountPaidForEmail,
  setTotalAmountForEmail,
  getApprovalAuthorityForDiscount,
  discountInfo,
  setHideCancel,
  setRefundAfterValueTransfer,
  creditNoteId
}: any) => {
  const [showModel, setShowModel] = useState(false);
  const [totalBillAmount, setTotalBillAmount] = useState(0);
  const [sponsorshipTotalAmount, setSponsorshipTotalAmount] = useState(0);
  const [totalPaidAmount, setTotalPaidAmount] = useState(0);
  const [totalDueAmount, setTotalDueAmount] = useState(0);
  const [totalPaidAfterPostBillDiscount, setTotalPaidAfterPostBillDiscount] = useState(0)
  const [refundAfterPostBill, setRefundAfterPostBill] = useState(0)

  const [totalAfterDiscount, setTotalAfterDiscount] = useState(0);
  const [totalAfterDiscountAfterDiscretionary, setTotalAfterDiscountAfterDiscretionary] = useState(0)
  const router = useRouter();
  const [showPostDiscountModel, setShowPostDiscountModel] = useState(false)
  const [showPostBillingDiscountModel, setShowPostBillingDiscountModel] = useState(false);
  const [totalRefundForSponsor, setTotalRefundForSponsor] = useState(0)
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [refundOnCancel, setRefundOnCancel] = useState(0)
  const [refundOnPostBill, setRefundOnPostBill] = useState(0)
  const [refundedToSponsor, setRefundedToSponsor] = useState(0)

  const openModel = () => {
    setShowModel(true);
  };
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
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
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
      setOneHubUserPreferences(preferneces)
    }

  };
  const getCheckoutTransactionsByCheckoutId = async () => {
    // setLoading(()=>true);
    const getAllTransactions: any = await ordersService.getPaymentsByCheckoutId(apiSchemaData?.checkoutId);
    if (getAllTransactions?.data?.medexOrder?.transactions?.length > 0) {
      const missedTrans = getAllTransactions?.data?.medexOrder?.transactions?.filter((trans: any) => !apiSchemaData?.payments?.some((pays: any) => pays?.paymentDisplayId === trans?.paymentDisplayId));
      if (missedTrans?.length > 0) {
        try {
          const obj = await ordersService.getOrdersWebhookForMissedTransactions(apiSchemaData?.checkoutId, apiSchemaData?.facilityInfo?.facilityId);
          setShowAlert(true)
          setAlertMessage("Updated Successfully");
        }
        catch (error: any) {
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

      } else {
        setShowAlert(true)
        setAlertMessage("There is no missed transaction yet.")
        return;
      }

    } else {
      setShowAlert(true)
      setAlertMessage("No records found...! ");
      return;
    }
    // setLoading(()=>false);
  };
  let localTotalBillAmount = 0;
  let localSponshipAmount = 0;
  let localTotalPaidAmount = 0;
  let localTotalDueAmount = 0;
  let localTotalRefundableAmount = 0;
  let localRefundToSponsor = 0
  let localTotalRefundedAmount = 0;
  let localTotalRefundForPostBillDiscount = 0;
  let localTotalAfterDiscount = 0;
  let locatTotalPaidAfterPostBillDiscount = 0
  let localTotalReundableToPatient = 0

  useEffect(() => {
    calculateRefundableToPatient()
    let isAnyItemSelectedForCancel = false

    tableItemData?.filter((item: any) => {
      if (item.status == LineItemStatus.CANCEL_REQUESTED) {
        isAnyItemSelectedForCancel = true
      }
    })
    setTotalBillAmount((totalBillAmount) => 0)

    setTotalPaidAmount((totalPaidAmount) => 0)
    setSponsorshipTotalAmount((sponsorshipTotalAmount) => 0)
    // if(router.pathname=='/billing/corporatebill'||router.pathname=='/billing/retailBill'){
    // setTotalAmountForEmail(0)
    // setTotalAfterDiscountForEmail(0)
    // setDueAmountForEmail(0)
    // setRefundableAmountForEmail(0)
    // setAmountPaidForEmail(0)
    // }
    if (apiSchemaData && apiSchemaData?.lineItems?.length > 0) {
      localTotalBillAmount = apiSchemaData?.lineItems?.reduce(
        (accumulator: any, item: any) => {
          return (
            Number(accumulator) + Number(item?.unitPrice * item?.quantity) + Number(item?.taxAmount)
          );
        },
        0
      );

      //alert(localTotalBillAmount);

      localTotalAfterDiscount = mappedItems?.reduce(
        (accumulator: any, item: any) => {
          return (
            Number(accumulator) +
            (Number(item?.totalAfterDiscount ? item?.totalAfterDiscount : 0))
          );
        },
        0
      );
    }
    if (discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount && (apiSchemaData.status == MedexOrderStatus.CLOSED) && discountInfo?.discountStatus !== DiscountStatus.rejected) {
      if (discountInfo?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
        localTotalAfterDiscount = apiSchemaData.totalAmount - (apiSchemaData?.totalAmount * discountInfo?.discountInfo?.discountValue / 100)
      } if (discountInfo?.discountInfo?.discountType === DiscountType.RUPEE) {
        localTotalAfterDiscount = apiSchemaData.totalAmount - discountInfo?.discountInfo?.discountValue
      }
    }


    else if (mappedItems && mappedItems?.length > 0) {
      localTotalBillAmount = mappedItems?.reduce(
        (accumulator: any, item: any) => {
          return (
            Number(accumulator) + Number(item?.unitPrice * item?.quantity) + Number(item?.taxAmount)
          );
        },
        0
      );
      localTotalAfterDiscount = mappedItems?.reduce(
        (accumulator: any, item: any) => {
          return (
            Number(accumulator) +
            Number(item?.totalAfterDiscount ? item?.totalAfterDiscount : 0)
          );
        },
        0
      );

      if (discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount && apiSchemaData?.payments?.length && discountInfo?.discountStatus !== DiscountStatus.rejected) {
        if (discountInfo?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
          // alert('percentage')
          localTotalAfterDiscount = apiSchemaData.totalAmount - (apiSchemaData?.totalAmount * discountInfo?.discountInfo?.discountValue / 100)
          console.log(apiSchemaData.totalAmount - (apiSchemaData?.totalAmount * discountInfo?.discountInfo?.discountValue / 100), 'localsdkfjso')
        } if (discountInfo?.discountInfo?.discountType === DiscountType.RUPEE) {
          // alert('rupee')
          localTotalAfterDiscount = apiSchemaData.totalAmount - discountInfo?.discountInfo?.discountValue
        }
      }
    }
    else {
      localTotalBillAmount = 0;
      localTotalAfterDiscount = 0;
    }

    if (apiSchemaData?.payments?.length > 0) {
      localTotalPaidAmount = apiSchemaData?.payments?.reduce(
        (accumulator: any, item: any) => {
          return Number(accumulator) + Number(item?.paymentAmount / 100);
        },
        0
      );
    }
    else {
      localTotalPaidAmount = 0;
    }
    localSponshipAmount =
      apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT
        ? tableItemData?.reduce((accumulator: any, item: any) => {
          return (
            Number(accumulator) +
            Number(item?.sponsorshipAmount ? item?.sponsorshipAmount : 0)
          );
        }, 0)
        : 0;

    //  apiSchemaData.employerToPay = localSponshipAmount;
    console.log(localTotalDueAmount, "localTotalDueAmountlocalTotalDueAmount");
    if (apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {

      localTotalDueAmount =
        (apiSchemaData?.totalAmount
          ? apiSchemaData?.totalAmount
          : tableItemData?.reduce(function (accumulator: any, item: any) {
            return Number(accumulator) + Number(item?.netValue);
          }, 0)) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
          (localTotalPaidAmount ? localTotalPaidAmount : 0) -
          (tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCELLED ||
              item?.status === LineItemStatus.CANCEL_REQUESTED
              ? Number(accumulator) + Number(item?.netValue)
              : Number(accumulator) + Number(0);
          }, 0) - tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCELLED ||
              item?.status === LineItemStatus.CANCEL_REQUESTED
              ? Number(accumulator) + Number(item?.sponsorshipAmount)
              : Number(accumulator) + Number(0);
          }, 0)) + (apiSchemaData?.valueTransferRefundedAmount ? apiSchemaData?.valueTransferRefundedAmount : 0) >=
          0
          ? (apiSchemaData?.totalAmount
            ? apiSchemaData?.totalAmount
            : tableItemData?.reduce(function (accumulator: any, item: any) {
              return Number(accumulator) + Number(item?.netValue);
            }, 0)) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
          (localTotalPaidAmount ? localTotalPaidAmount : 0) -
          (tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCELLED ||
              item?.status === LineItemStatus.CANCEL_REQUESTED
              ? Number(accumulator) + Number(item?.netValue)
              : Number(accumulator) + Number(0);
          }, 0) - tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCELLED ||
              item?.status === LineItemStatus.CANCEL_REQUESTED
              ? Number(accumulator) + Number(item?.sponsorshipAmount)
              : Number(accumulator) + Number(0);
          }, 0)) + (apiSchemaData?.valueTransferRefundedAmount ? apiSchemaData?.valueTransferRefundedAmount : 0)
          : 0;

    } else {
      localTotalDueAmount =
        (apiSchemaData?.totalAmount
          ? localTotalAfterDiscount < 0
            ? apiSchemaData?.totalAmount
            : localTotalAfterDiscount
          : tableItemData?.reduce(function (accumulator: any, item: any) {
            return Number(accumulator) + Number(item?.totalAfterDiscount);
          }, 0)) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
          (localTotalPaidAmount ? localTotalPaidAmount : 0) -
          tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCELLED ||
              item?.status === LineItemStatus.CANCEL_REQUESTED
              ? Number(accumulator) + Number(item?.totalAfterDiscount)
              : Number(accumulator) + Number(0);
          }, 0) >=
          0
          ? (apiSchemaData?.totalAmount
            ? localTotalAfterDiscount < 0
              ? apiSchemaData?.totalAmount
              : localTotalAfterDiscount
            : tableItemData?.reduce(function (accumulator: any, item: any) {
              return Number(accumulator) + Number(item?.totalAfterDiscount);
            }, 0)) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
          (localTotalPaidAmount ? localTotalPaidAmount : 0) -
          tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCELLED ||
              item?.status === LineItemStatus.CANCEL_REQUESTED
              ? Number(accumulator) + Number(item?.totalAfterDiscount)
              : Number(accumulator) + Number(0);
          }, 0)
          : 0;
    }


    let postBillDiscountForLineItemPercent = 0
    let postBillDiscount = 0

    if (Number(apiSchemaData?.postBillDiscount?.discountInfo?.discountValue) > 0) {
      if (apiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
        postBillDiscount = apiSchemaData?.totalAfterDiscount - (apiSchemaData?.totalAfterDiscount * Number(apiSchemaData?.postBillDiscount?.discountInfo?.discountValue) / 100)
        console.log(postBillDiscount, tableItemData, 'sdfsfsfd')
        postBillDiscountForLineItemPercent = Number(apiSchemaData?.postBillDiscount?.discountInfo?.discountValue)

      } else if (apiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType.RUPEE) {
        postBillDiscount = Number(apiSchemaData?.postBillDiscount?.discountInfo?.discountValue)
        postBillDiscountForLineItemPercent = Number(apiSchemaData?.postBillDiscount?.discountInfo?.discountValue) / apiSchemaData?.totalAfterDiscount * 100
      }

    }

    console.log(postBillDiscountForLineItemPercent, 'postBillDiscountForLineItemPercent')

    if (apiSchemaData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT) {

      // localTotalRefundableAmount =
      //   apiSchemaData?.totalAmount -
      //     (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
      //     (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
      //     tableItemData?.reduce(function (accumulator: any, item: any) {
      //       return item?.status === LineItemStatus.CANCEL_REQUESTED 
      //       || (isAnyItemSelectedForCancel && item?.status === LineItemStatus.CANCELLED)
      //         ? Number(accumulator) + (Number(item?.netValue) -(item?.sponsorshipAmount?  Number(item?.sponsorshipAmount):0))
      //         : Number(accumulator) + Number(0);
      //     }, 0) <
      //     0
      //     ? -(
      //       (apiSchemaData?.totalAmount
      //         ? Math.round(apiSchemaData?.totalAmount)
      //         : tableItemData?.reduce(function (accumulator: any, item: any) {
      //           return Number(accumulator) + Number(item?.netValue)
      //         }, 0)) -
      //       (apiSchemaData?.employerToPay
      //         ? apiSchemaData?.employerToPay
      //         : 0) -
      //       (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
      //       tableItemData?.reduce(function (accumulator: any, item: any) {
      //         return item?.status === LineItemStatus.CANCEL_REQUESTED || (isAnyItemSelectedForCancel && item?.status === LineItemStatus.CANCELLED)
      //           ? Number(accumulator) + (Number(item?.netValue) -(item?.sponsorshipAmount?  Number(item?.sponsorshipAmount):0))
      //           : Number(accumulator) + Number(0);
      //       }, 0)
      //     )
      //     : 0;

      console.log(localTotalRefundableAmount, 'localTotalRefundableAmount for patient')

      if (apiSchemaData?.employerToPay) {
        localRefundToSponsor =
          tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCEL_REQUESTED   //|| (isAnyItemSelectedForCancel && item?.status === LineItemStatus.CANCELLED)
              ? Number(accumulator) + (Number(item?.sponsorshipAmount))
              : Number(accumulator) + Number(0);
          }, 0)

      }

      console.log(localRefundToSponsor, 'localRefundToSponsor')

      console.log(tableItemData, 'table item in corporate')
      console.log(
        tableItemData,
        tableItemData?.reduce(function (accumulator: any, item: any) {
          return item?.status === LineItemStatus.CANCEL_REQUESTED
            ? Number(accumulator) + Number(item?.totalAfterDiscount)
            : Number(accumulator) + Number(0);
        }, 0),
        "localTotalRefundableAmount"
      );
    } else if (
      apiSchemaData?.status == MedexOrderStatus.CANCELLATION_IN_PROGRESS
    ) {

      console.log(localTotalRefundableAmount, 'coming in else 12')

      if (
        totalAfterDiscount ===
        localTotalPaidAmount + apiSchemaData?.employerToPay
      ) {
        console.log(postBillDiscountForLineItemPercent, tableItemData, 'postBillDiscountForLineItemPercent12')
        // localTotalRefundableAmount = tableItemData?.reduce(function (
        //   accumulator: any,
        //   item: any
        // ) {
        //   console.log(item?.refundAmount,item?.totalAfterDiscount,(Number(item?.totalAfterDiscount) * postBillDiscountForLineItemPercent /100),"line item cancellation calculation")
        //   return item?.status === LineItemStatus.CANCEL_REQUESTED || item?.status === LineItemStatus.CANCELLED
        //     ? 
        //    (item?.refundAmount ?((Number(accumulator)+Number(item?.refundAmount))) :
        //     (Number(accumulator) +  Number(item?.totalAfterDiscount) - (Number(item?.totalAfterDiscount) * postBillDiscountForLineItemPercent /100))
        //     )
        //     : Number(accumulator) + Number(0);
        // },
        //   0);
        console.log(localTotalRefundableAmount, 'coming in else 12.1')
      } else {
        console.log(localTotalRefundableAmount, 'comsing in se')
        console.log(postBillDiscountForLineItemPercent / 100, "line item cancellation calculation1")
        // localTotalRefundableAmount =
        //   localTotalAfterDiscount -
        //     (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
        //     (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
        //     tableItemData?.reduce(function (accumulator: any, item: any) {
        //       return item?.status === LineItemStatus.CANCEL_REQUESTED || item?.status === LineItemStatus.CANCELLED 
        //         ? Number(accumulator) + Number(item?.totalAfterDiscount)
        //         : Number(accumulator) + Number(0);
        //     }, 0) <
        //     0
        //     ? -(
        //       (localTotalAfterDiscount
        //         ? Math.round(localTotalAfterDiscount)
        //         : tableItemData?.reduce(function (
        //           accumulator: any,
        //           item: any
        //         ) {
        //           return (
        //             Number(accumulator) + Number(item?.totalAfterDiscount)
        //           );
        //         },
        //           0)) -
        //       (apiSchemaData?.employerToPay
        //         ? apiSchemaData?.employerToPay
        //         : 0) -
        //       (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
        //       tableItemData?.reduce(function (accumulator: any, item: any) {
        //         return item?.status === LineItemStatus.CANCEL_REQUESTED || item?.status === LineItemStatus.CANCELLED 
        //           ? item?.refundAmount? Number(accumulator)+ Number(item?.refundAmount): Number(accumulator) + Number(item?.totalAfterDiscount)- (Number(item?.totalAfterDiscount) * postBillDiscountForLineItemPercent /100 )-


        //           ( apiSchemaData?.discountInfo?.planCategory===DiscountApplyingAs.DiscretionaryDiscount ?  
        //           apiSchemaData?.discountInfo?.discountInfo?.discountType===DiscountType.PERCENTAGE ? 
        //           (Number(item?.totalAfterDiscount)*Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)/100)
        //           : Number(item?.totalAfterDiscount)-Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)
        //           :0)
        //           : Number(accumulator) + Number(0);
        //       }, 0)
        //     )
        //     : 0;

        console.log(localTotalRefundableAmount, 'comsing in se....')
      }
    } else if (isAnyItemSelectedForCancel) {
      console.log('coming in else 10')
      // localTotalRefundableAmount =
      //   localTotalAfterDiscount -
      //     (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
      //     (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
      //     tableItemData?.reduce(function (accumulator: any, item: any) {
      //       return item?.status === LineItemStatus.CANCEL_REQUESTED || item?.status === LineItemStatus.CANCELLED
      //         ? Number(accumulator) + Number(item?.totalAfterDiscount)
      //         : Number(accumulator) + Number(0);
      //     }, 0) <
      //     0
      //     ? -(
      //       (localTotalAfterDiscount
      //         ? Math.round(localTotalAfterDiscount)
      //         : tableItemData?.reduce(function (accumulator: any, item: any) {
      //           return (33
      //             // Number(accumulator) + Number(item?.totalAfterDiscount)
      //           );
      //         }, 0)) -
      //       (apiSchemaData?.employerToPay
      //         ? apiSchemaData?.employerToPay
      //         : 0) -
      //       (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
      //       tableItemData?.reduce(function (accumulator: any, item: any) {
      //         return item?.status === LineItemStatus.CANCEL_REQUESTED || item?.status === LineItemStatus.CANCELLED
      //           ? 
      //             (item?.refundAmount ? Number(accumulator)+item?.refundAmount :     (Number(accumulator) +
      //             Number(item?.refundAmount)? Number(item?.refundAmount):
      //             Number(item?.totalAfterDiscount) - (Number(item?.totalAfterDiscount) * postBillDiscountForLineItemPercent /100))-


      //            ( apiSchemaData?.discountInfo?.planCategory===DiscountApplyingAs.DiscretionaryDiscount ?  
      //            apiSchemaData?.discountInfo?.discountInfo?.discountType===DiscountType.PERCENTAGE ? 
      //            (Number(item?.totalAfterDiscount)*Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)/100)
      //            : Number(item?.totalAfterDiscount)-Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)
      //            :0))

      //           : 
      //           Number(accumulator) + Number(0)
      //       }, 0)
      //     )
      //     : 0;



      console.log(localTotalRefundableAmount, totalRefundedAmount, 'coming in else 10')
    }
    // if(totalRefundedAmount>0){
    //   localTotalRefundableAmount=localTotalRefundableAmount-totalRefundedAmount
    // }
    let cancelledItemsBeforePostBill=0;
    if (apiSchemaData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT) {
      console.log('coming in corporate 1')
      localTotalRefundedAmount =
        apiSchemaData?.totalAmount -
          (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -

          tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCELLED
              ? Number(accumulator) + (Number(item?.netValue) * (Number(item?.quantity)))
              : Number(accumulator) + Number(0);
          }, 0) <
          0
          ? -(
            (apiSchemaData?.totalAmount
              ? Math.round(apiSchemaData?.totalAmount)
              : tableItemData?.reduce(function (accumulator: any, item: any) {
                return Number(accumulator) + (Number(item?.netValue) * (Number(item?.quantity)));
              }, 0)) -
            (apiSchemaData?.employerToPay
              ? apiSchemaData?.employerToPay
              : 0) -
            (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -

            tableItemData?.reduce(function (accumulator: any, item: any) {
              return item?.status === LineItemStatus.CANCELLED
                ? item?.refundAmount ? Number(accumulator) + Number(item?.refundAmount)
                  : Number(accumulator) + Number(item?.totalAfterDiscount) - Number(item?.sponsorshipAmount)
                : Number(accumulator) + Number(0);
            }, 0)
          )
          : 0;
      console.log('coming in else 900000', localTotalRefundedAmount)

    } else if (
      apiSchemaData?.status == MedexOrderStatus.CANCELLATION_IN_PROGRESS
    ) {
      console.log('coming in else 90')
      console.log(tableItemData, "corporate calculate11");
      if (
        totalAfterDiscount ===
        localTotalPaidAmount + apiSchemaData?.employerToPay
      ) {
        console.log('coming in else 5')
        console.log('coming in corporate 2')

        localTotalRefundedAmount = tableItemData?.reduce(function (
          accumulator: any,
          item: any
        ) {
          return item?.status === LineItemStatus.CANCELLED
            ? Number(accumulator) + Number(item?.totalAfterDiscount) - (Number(item?.totalAfterDiscount) * postBillDiscountForLineItemPercent / 100) -

            (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount ?
              apiSchemaData?.discountInfo?.discountInfo?.discountType === DiscountType.PERCENTAGE ?
                (Number(item?.totalAfterDiscount) * Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue) / 100)
                : Number(item?.totalAfterDiscount) - Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)
              : 0)
            : Number(accumulator) + Number(0);
        },
          0);
        console.log(localTotalAfterDiscount, 'local total refund case 1')
        console.log('coming in corporate 3')

        console.log(
          localTotalRefundedAmount,
          localTotalRefundableAmount,
          localTotalPaidAmount,
          apiSchemaData?.employerToPay,
          "localTotalRefundableAmount123"
        );
      } else {
        console.log('coming in else 3')
        console.log('coming in corporate 4')

        localTotalRefundedAmount =
          localTotalAfterDiscount -
            (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
            (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
            tableItemData?.reduce(function (accumulator: any, item: any) {
              return item?.status === LineItemStatus.CANCELLED
                ? Number(accumulator) + Number(item?.totalAfterDiscount)
                : Number(accumulator) + Number(0);
            }, 0) <
            0
            ? -(
              (localTotalAfterDiscount
                ? Math.round(localTotalAfterDiscount)
                : tableItemData?.reduce(function (
                  accumulator: any,
                  item: any
                ) {
                  return (
                    Number(accumulator) + Number(item?.totalAfterDiscount)
                  );
                },
                  0)) -
              (apiSchemaData?.employerToPay
                ? apiSchemaData?.employerToPay
                : 0) -
              (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
              tableItemData?.reduce(function (accumulator: any, item: any) {
                return item?.status === LineItemStatus.CANCELLED
                  ? item?.refundAmount ? Number(accumulator) + Number(item?.refundAmount) : Number(accumulator) + Number(item?.totalAfterDiscount) -


                    (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount ?
                      apiSchemaData?.discountInfo?.discountInfo?.discountType === DiscountType.PERCENTAGE ?
                        (Number(item?.totalAfterDiscount) * Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue) / 100)
                        : Number(item?.totalAfterDiscount) - Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)
                      : 0)
                  : Number(accumulator) + Number(0);
              }, 0)
            )
            : 0;

        console.log(localTotalAfterDiscount, 'local total refund case 2')
      }
    }
    else {
      console.log('coming in else 2', localTotalRefundableAmount)
      console.log('coming in corporate 5')
     

      cancelledItemsBeforePostBill=  tableItemData?.reduce(function (accumulator: any, item: any) {
        return item?.status === LineItemStatus.CANCELLED && item?.isCancelledAfterPostBill===false
          ? Number(accumulator) + Number(item?.totalAfterDiscount)
          : Number(accumulator) + Number(0);
      }, 0)

      localTotalRefundedAmount =
        localTotalAfterDiscount -
          (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
          tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCELLED
              ? Number(accumulator) + Number(item?.totalAfterDiscount)
              : Number(accumulator) + Number(0);
          }, 0) <
          0
          ? -(
            (localTotalAfterDiscount
              ? Math.round(localTotalAfterDiscount)
              : tableItemData?.reduce(function (accumulator: any, item: any) {
                return (
                  Number(accumulator) + Number(item?.totalAfterDiscount)
                );
              }, 0)) -
            (apiSchemaData?.employerToPay
              ? apiSchemaData?.employerToPay
              : 0) -
            (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
            tableItemData?.reduce(function (accumulator: any, item: any) {
              return item?.status === LineItemStatus.CANCELLED
                ? item?.refundAmount ? Number(accumulator) + Number(item?.refundAmount) : Number(accumulator) + Number(item?.totalAfterDiscount) - (Number(item?.totalAfterDiscount) * postBillDiscountForLineItemPercent / 100) -


                  (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount ?
                    apiSchemaData?.discountInfo?.discountInfo?.discountType === DiscountType.PERCENTAGE ?
                      (Number(item?.totalAfterDiscount) * Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue) / 100)
                      : Number(item?.totalAfterDiscount) - Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)
                    : 0)
                : Number(accumulator) + Number(0);
            }, 0)
          )
          : 0;

      console.log(localTotalAfterDiscount,localTotalRefundedAmount, 'local total refund case 3')


      console.log(
        localTotalRefundedAmount,
        localTotalRefundableAmount,
        localTotalPaidAmount,
        apiSchemaData?.employerToPay,
        "localTotalRefundableAmount12"
      );
    }
    let registrationFeeAmount = 0

    if (apiSchemaData?.postBillDiscount?.discountInfo) {
      if (apiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType.RUPEE) {
        locatTotalPaidAfterPostBillDiscount = localTotalPaidAmount -cancelledItemsBeforePostBill- apiSchemaData?.postBillDiscount?.discountInfo?.discountValue
        setTotalPaidAfterPostBillDiscount(locatTotalPaidAfterPostBillDiscount)

        tableItemData?.map((item: any) => {
          if (item.itemType === Sku_Type.REGISTRATION) {
            registrationFeeAmount = item.netValue
          }
        })

        let tempRefundAfterPostBill = apiSchemaData?.postBillDiscount?.discountInfo?.discountValue - registrationFeeAmount

        if (localTotalRefundedAmount > 0) {
          tempRefundAfterPostBill = apiSchemaData?.postBillDiscount?.discountInfo?.discountValue - registrationFeeAmount - localTotalRefundedAmount
        }

        console.log(tempRefundAfterPostBill, 'tempRefundAfterPostBill 2')

        setRefundAfterPostBill(tempRefundAfterPostBill)

        console.log(locatTotalPaidAfterPostBillDiscount, 'locatTotalPaidAfterPostBillDiscount')
      }
      if (apiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
        console.log('cpomin gin s sdofi')
        let tempPassLocalPaidAmount = localTotalPaidAmount
        let isAnyItemCancelled = false
        let allItemCancelled = true



        tableItemData?.map((item: any) => {
          if (item?.itemType === Sku_Type.REGISTRATION) {
            registrationFeeAmount = item?.netValue
          }
          if (item.status == 'cancelled') {
            isAnyItemCancelled = true
            tempPassLocalPaidAmount = tempPassLocalPaidAmount - item.netValue
          } else {
            allItemCancelled = false
          }
        })

        locatTotalPaidAfterPostBillDiscount = tempPassLocalPaidAmount - (tempPassLocalPaidAmount * apiSchemaData?.postBillDiscount?.discountInfo?.discountValue / 100)
        setTotalPaidAfterPostBillDiscount(locatTotalPaidAfterPostBillDiscount)


        let tempRefundAfterPostBill = (localTotalPaidAmount) - (localTotalPaidAmount - ((localTotalPaidAmount-cancelledItemsBeforePostBill) * apiSchemaData?.postBillDiscount?.discountInfo?.discountValue / 100))
        console.log(localTotalPaidAmount, tempRefundAfterPostBill, registrationFeeAmount,cancelledItemsBeforePostBill, 'localTotalPaidAmount in post bill')

        if (totalRefundedAmount > 0 && (apiSchemaData?.postBillDiscount?.discountStatus !== DiscountStatus.approved)) {
          let amountPaidAfterRefunded = localTotalPaidAmount -cancelledItemsBeforePostBill- localTotalRefundedAmount
          tempRefundAfterPostBill = (amountPaidAfterRefunded) - (amountPaidAfterRefunded - (amountPaidAfterRefunded * apiSchemaData?.postBillDiscount?.discountInfo?.discountValue / 100))
        }

        console.log(tempRefundAfterPostBill,localTotalPaidAmount,cancelledItemsBeforePostBill, 'totalRefundedAmount,tempPassLocalPaidAmount')

        if (allItemCancelled) {
          tempRefundAfterPostBill = (localTotalPaidAmount - registrationFeeAmount) * (apiSchemaData?.postBillDiscount?.discountInfo?.discountValue / 100)
        }
        console.log(tempRefundAfterPostBill, allItemCancelled, 'tempRefundAfterPostBill 1')
        // if(apiSchemaData?.postBillDiscount?.refundOnPostBill){
        //   tempRefundAfterPostBill=apiSchemaData?.postBillDiscount?.refundOnPostBill
        // }
        setRefundAfterPostBill(() => tempRefundAfterPostBill)
      }

      // if (apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus.approved) {
      //   getRefundedAmountOnOrder()
      // }
    }

    if (
      apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus.approved &&
      Number(apiSchemaData?.postBillDiscount?.discountInfo?.discountValue) > 0 && setTotalRefundForPostBillDiscount
    ) {
      localTotalRefundForPostBillDiscount = locatTotalPaidAfterPostBillDiscount;
      setTotalRefundForPostBillDiscount(locatTotalPaidAfterPostBillDiscount);
    }

    console.log(totalRefundForPostBillDiscount, 'totalRefundForPostBillDiscount')

    console.log(

      locatTotalPaidAfterPostBillDiscount,
      "ApiData?.lineItems1"
    );

    apiSchemaData.totalAmount = Math.round(localTotalBillAmount);
    apiSchemaData.totalPaidAmount = localTotalPaidAmount;
    if (apiSchemaData.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
      apiSchemaData.totalAfterDiscount = apiSchemaData.totalAmount;
    } else {
      console.log(localTotalAfterDiscount, 'localTotalAfterDiscount localTotalAfterDiscount')
      apiSchemaData.totalAfterDiscount = localTotalAfterDiscount
        ? Math.round(localTotalAfterDiscount)
        : Math.round(localTotalDueAmount);
    }

    if (apiSchemaData?.status === MedexOrderStatus.NEW || apiSchemaData?.status === MedexOrderStatus.OPEN) {
      apiSchemaData.customerToPay = localTotalDueAmount;
    }
    apiSchemaData.employerToPay = localSponshipAmount;
    // apiSchemaData.refundedAmount = localTotalRefundedAmount;
    apiSchemaData.refundableAmount = localTotalRefundableAmount > 0 ? Math.round(localTotalRefundableAmount) : 0;

    setApiSchemaData(() => apiSchemaData);
    setTotalBillAmount(() => Math.round(localTotalBillAmount));
    setTotalPaidAmount(() => localTotalPaidAmount);
    setSponsorshipTotalAmount(() => localSponshipAmount);

    setTotalRefundableAmount(() => localTotalRefundableAmount);
    setTotalRefundForSponsor(localRefundToSponsor)
    // setTotalRefundedAmount(() => localTotalRefundedAmount);
    setTotalAfterDiscount(() => Math.round(localTotalAfterDiscount));

    let localTotalAfterDiscretionary = 0
    if (discountInfo?.planCategory == DiscountApplyingAs.DiscretionaryDiscount
      && discountInfo?.discountStatus !== DiscountStatus.rejected
      && (apiSchemaData?.status == MedexOrderStatus.NEW || apiSchemaData?.status == MedexOrderStatus.OPEN || apiSchemaData?.status == MedexOrderStatus.DISCOUNT_PENDING)) {
      if (discountInfo?.discountInfo?.discountType == DiscountType.PERCENTAGE) {
        // alert('coming in percentage')
        localTotalAfterDiscretionary = localTotalAfterDiscount -
          (localTotalAfterDiscount * Number(discountInfo?.discountInfo?.discountValue) / 100)

        localTotalAfterDiscount = Math.round(localTotalAfterDiscretionary)
        localTotalDueAmount = Math.round(localTotalAfterDiscretionary)

        setTotalAfterDiscountForEmail(Math.round(localTotalAfterDiscretionary))
        setTotalAfterDiscount(Math.round(localTotalAfterDiscretionary))

        apiSchemaData.customerToPay = Math.round(localTotalAfterDiscretionary)
        // setTotalAfterDiscountAfterDiscretionary(localTotalAfterDiscretionary)

        apiSchemaData.totalAfterDiscount = Math.round(localTotalAfterDiscretionary)
        setApiSchemaData(apiSchemaData)

      }
      if (apiSchemaData?.discountInfo?.discountInfo?.discountType == DiscountType.RUPEE) {
        localTotalAfterDiscretionary = localTotalAfterDiscount - apiSchemaData?.discountInfo?.discountInfo?.discountValue
        localTotalAfterDiscount = Math.round(localTotalAfterDiscretionary)
        localTotalDueAmount = Math.round(localTotalAfterDiscretionary)

        setTotalAfterDiscountForEmail(Math.round(localTotalAfterDiscretionary))

        setTotalAfterDiscount(Math.round(localTotalAfterDiscretionary))
        // setTotalAfterDiscountAfterDiscretionary(Math.round(localTotalAfterDiscretionary))

        apiSchemaData.totalAfterDiscount = Math.round(localTotalAfterDiscretionary)
        apiSchemaData.customerToPay = Math.round(localTotalAfterDiscretionary)
        setApiSchemaData(apiSchemaData)

      }
    }

    if (router.pathname == '/billing/corporatebill' || router.pathname == '/billing/retailBill') {
      setTotalAfterDiscountForEmail(localTotalAfterDiscount)
      console.log(Math.round(localTotalRefundableAmount), 'localTotalRefundableAmount passsing to backend');
      if (localTotalRefundableAmount >= 0) {
        setRefundableAmountForEmail(Math.round(localTotalRefundableAmount))
      }
      else {
        setRefundableAmountForEmail(0);
      }

      setDueAmountForEmail(() => localTotalDueAmount)
      setAmountPaidForEmail(localTotalPaidAmount)
      setTotalAmountForEmail(Math.round(localTotalBillAmount))
      setTotalAmountForEmail(Math.round(localTotalBillAmount))
    }

    // totalBillData();
    // setApiSchemaData((schema:any) =>{
    //   schema.customerToPay = localTotalDueAmount,
    //   schema.employerToPay = localSponshipAmount,
    //   schema.totalAmount = Math.round(localTotalBillAmount),
    //   schema.totalPaidAmount = localTotalPaidAmount,
    //   schema.totalAfterDiscount = apiSchemaData.orderType === MedexOrderType?.CORPORATE_AGREEMENT?apiSchemaData.totalAmount:localTotalAfterDiscount
    //   ? Math.round(localTotalAfterDiscount)
    //   : Math.round(localTotalDueAmount)
    // });

    //


    console.log("updated Calculations ");
  }, [
    apiSchemaData,
    totalBillAmount,
    totalPaidAmount,
    totalDueAmount,
    sponsorshipTotalAmount,
    totalRefundableAmount,
    cancelledItems, mappedItems,
    tableItemData,
    router,

  ]);

  console.log(totalDueAmount, localTotalDueAmount, dueAmountForEmail, "totalDueAmount-localTotalDueAmount");
  useEffect(() => {
    getRefundedAmountOnOrder()
  }, [refundAfterPostBill, ApiData, tableItemData])

  const getRefundedAmountOnOrder = async () => {
    const getCreditNoteByOrderId = await creditNoteService.creditnoteByOrderId(apiSchemaData?.orderId)
    const creditNoteArray = getCreditNoteByOrderId?.data?.CreditNote
    let refundedAmountFromCancel = creditNoteArray?.reduce((acc: any, item: any) => acc + item?.creditAmount, 0)

    let refundOnCancel = 0;
    let refundOnPostBill = 0;
    let valueTrasnferedAmount = 0;
    if (creditNoteArray?.length > 0) {
      refundOnCancel = creditNoteArray?.reduce((acc: any, item: any) => {
        if (item?.creditFor !== CreditFor.POSTBILL && item?.creditFor !== CreditFor?.VALUETRANSFER && item?.creditTo?.clientType === CreditedTo.CUSTOMER) {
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

      console.log(refundOnCancel, refundOnPostBill, valueTrasnferedAmount, creditNoteArray, "Refunded Values");
      setRefundOnCancel(Number(refundOnCancel) + Number((valueTrasnferedAmount ? valueTrasnferedAmount : 0)))
      if (setRefundAfterValueTransfer) {
        setRefundAfterValueTransfer((valueTrasnferedAmount ? valueTrasnferedAmount : 0))
      }
      setRefundOnPostBill(refundOnPostBill)

      if (apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus.approved) {
        setRefundAfterPostBill(refundOnPostBill)
      }
    }
    setTotalRefundedAmount(() => Number(refundOnCancel) + Number((valueTrasnferedAmount ? valueTrasnferedAmount : 0)));
    console.log(refundOnCancel, (valueTrasnferedAmount ? valueTrasnferedAmount : 0), 'refundOnCancel on cancel in')

  }


  // const totalBillData = useCallback(() => {
  //   setApiSchemaData(apiSchemaData);
  //   setTotalBillAmount(Math.round(localTotalBillAmount));
  //   setTotalPaidAmount(localTotalPaidAmount);
  //   setSponsorshipTotalAmount(localSponshipAmount);


  //   setTotalRefundedAmount(localTotalRefundedAmount);
  //   setTotalAfterDiscount(localTotalAfterDiscount);
  // }, [tableItemData, cancelledItems, mappedItems]);

  if (totalDueAmount > 0) {
    setCheckoutHide(true);
  } else {
    setCheckoutHide(false);
  }

  const displayPostDiscountModel = () => {
    setShowPostDiscountModel(true)
  }

  const PostBillingRefundNoteFun = () => {
    setShowPostBillingDiscountModel(true)
  }

  const calculateRefundableToPatient = () => {

    let refundableOnCancel = 0
    let paidAmount = 0
    let postBillAmount = 0
    let refundedAmount = 0
    let postBillAndCancelAmount = 0
    let postBillPercentage = 0;
    let activeLineItemSum = 0;
    let valueTransferedRefundedAmount = 0;
    activeLineItemSum = tableItemData?.reduce((acc: any, item: any) => {
      if (item.status === LineItemStatus.CREATED) {
        acc = acc + Number(item?.totalAfterDiscount)
      }
      return acc
    }, 0)
    if (apiSchemaData?.orderType === OrderType?.CORPORATE_AGREEMENT) {
      activeLineItemSum = tableItemData?.reduce((acc: any, item: any) => {
        if (item.status === LineItemStatus.CREATED) {
          acc = acc + (Number(item?.totalAfterDiscount) - Number(item?.sponsorshipAmount))
        }
        return acc
      }, 0)
    }

    let cancelledBeforePostBillSum = tableItemData?.reduce((acc: any, item: any) => {
      if (!item.isCancelledAfterPostBill && item.status === LineItemStatus.CANCELLED) {
        acc = acc + Number(item.totalAfterDiscount)
      }
      return acc
    }, 0)


    if (activeLineItemSum && apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount) {
      let discountPercent = 0
      if (apiSchemaData?.discountInfo?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
        discountPercent = apiSchemaData?.discountInfo?.discountInfo?.discountValue
      } else if (apiSchemaData?.discountInfo?.discountInfo?.discountType === DiscountType.RUPEE) {
        let discountedAmount = apiSchemaData?.totalAmount - apiSchemaData?.totalAfterDiscount;
        discountPercent = (discountedAmount / apiSchemaData?.totalAmount) * 100;
      }

      activeLineItemSum = activeLineItemSum - ((discountPercent / 100) * activeLineItemSum)
    }

    if (cancelledBeforePostBillSum && apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount) {
      let discountPercent = 0

      if (apiSchemaData?.discountInfo?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
        discountPercent = apiSchemaData?.discountInfo?.discountInfo?.discountValue
      } else if (apiSchemaData?.discountInfo?.discountInfo?.discountType === DiscountType.RUPEE) {
        let discountedAmount = apiSchemaData?.totalAmount - apiSchemaData?.totalAfterDiscount;
        discountPercent = (discountedAmount / apiSchemaData?.totalAmount) * 100;
      }
      cancelledBeforePostBillSum = cancelledBeforePostBillSum - ((discountPercent / 100) * cancelledBeforePostBillSum)
    }

    // checking here postbilling discount percentage
    if (apiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType?.PERCENTAGE) {
      postBillPercentage = apiSchemaData?.postBillDiscount?.discountInfo?.discountValue;
    } else if (apiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType?.RUPEE) {
      postBillPercentage = ((apiSchemaData?.postBillDiscount?.refundOnPostBill / apiSchemaData?.totalAfterDiscount) * 100);
    }

    // here we are checking how much amount given on post billing discount
    if (Number(apiSchemaData?.postBillDiscount?.refundOnPostBill) && apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus.approved) {
      postBillAmount = Number(apiSchemaData?.postBillDiscount?.refundOnPostBill)
    }

    console.log(apiSchemaData?.refundAmount, postBillPercentage, 'Number(apiSchemaData?.refundAmount)')
    if (Number(apiSchemaData?.refundAmount)) {
      refundedAmount = Number(apiSchemaData?.refundAmount)
    }
    if (apiSchemaData?.status === MedexOrderStatus?.CANCELLATION_IN_PROGRESS || apiSchemaData?.status === MedexOrderStatus?.VALUE_TRANSFER_APPROVAL_PENDING || tableItemData?.filter((items: any) => items?.status === LineItemStatus?.CANCEL_REQUESTED))
      if (Number(apiSchemaData?.valueTransferRefundedAmount)) {
        valueTransferedRefundedAmount = Number(apiSchemaData?.valueTransferRefundedAmount)
      }

    paidAmount = apiSchemaData?.payments?.reduce((acc: any, item: any) => {
      return acc + (item?.paymentAmount / 100)
    }, 0)


    console.log(postBillAmount, valueTransferedRefundedAmount, cancelledBeforePostBillSum, paidAmount, postBillAndCancelAmount, refundedAmount, (((activeLineItemSum) / 100) * (100 - postBillPercentage)), postBillPercentage, 'cancelledBeforePostBillSum')
    //3400 2900 8567 0 2900 2084 'cancelledBeforePostBillSum'
    // if (postBillAmount) {
    //   postBillAndCancelAmount = postBillAmount - cancelledBeforePostBillSum
    // }

    refundableOnCancel = paidAmount - valueTransferedRefundedAmount - (postBillAmount ? postBillAmount : 0) - refundedAmount - ((Math.round(activeLineItemSum) / 100) * (100 - postBillPercentage));


    localTotalRefundableAmount = Math.round(refundableOnCancel)


    if (localTotalRefundableAmount > 0) {
      setTotalRefundableAmount(Math.round(refundableOnCancel))
    }


    console.log(refundableOnCancel, paidAmount, postBillAmount, cancelledBeforePostBillSum, refundedAmount, localTotalDueAmount, (((activeLineItemSum) / 100) * (100 - postBillPercentage)), 'calculation on cancel function')












    // if (apiSchemaData?.orderType === MedexOrderType.RETAIL) {
    //   cancelledAmount = tableItemData?.reduce((acc: any, item: any) => {
    //     if (item.status == LineItemStatus.CANCELLED) {
    //       return acc + item.totalAfterDiscount
    //     } else {
    //       return acc
    //     }
    //   }, 0)

    //   cancelRequestedAmount = tableItemData?.reduce((acc: any, item: any) => {
    //     if (item.status === LineItemStatus.CANCEL_REQUESTED) {
    //       let result = 0;
    //       if (
    //         apiSchemaData?.discountInfo?.planCategory ===
    //         DiscountApplyingAs.DiscretionaryDiscount
    //       ) {
    //         if (
    //           apiSchemaData?.discountInfo?.discountInfo?.discountType ==
    //           DiscountType.PERCENTAGE
    //         ) {
    //           result =
    //             acc +
    //             (item.totalAfterDiscount -
    //               (item.totalAfterDiscount *
    //                 apiSchemaData?.discountInfo?.discountInfo?.discountValue) /
    //               100);
    //         } else if (
    //           apiSchemaData?.discountInfo?.discountInfo?.discountType ==
    //           DiscountType.RUPEE
    //         ) {
    //           let discountPercent: any = convertRupeesDiscountToPercentage(
    //             apiSchemaData?.discountInfo?.discountInfo?.discountValue
    //           );
    //           result =
    //             acc +
    //             (item.totalAfterDiscount -
    //               (item.totalAfterDiscount * discountPercent) / 100);
    //         }
    //       } else {
    //         result = acc + item.totalAfterDiscount;
    //       }

    //       return result;
    //     } else {
    //       return acc;
    //     }
    //   }, 0);


    //   if (Number(apiSchemaData?.postBillDiscount?.discountInfo?.discountValue) > 0) {
    //     let result = 0;
    //     let tempRefundAmount=tableItemData?.reduce((acc:any,item:any)=>{
    //       if(item.refundAmount && item.status===LineItemStatus.CANCEL_REQUESTED){
    //         acc=acc+item.refundAmount
    //       }
    //       return acc
    //     },0)

    //     console.log(tempRefundAmount,'on post bill cancel')
    //     cancelRequestedAmount=tempRefundAmount

    //     // cancelRequestedAmount = tableItemData?.reduce((acc: any, item: any) => {
    //     //   if (item.status === LineItemStatus.CANCEL_REQUESTED) {
    //     //     if (apiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
    //     //       result = acc + (item.totalAfterDiscount -
    //     //         (item.totalAfterDiscount *
    //     //           apiSchemaData?.postBillDiscount?.discountInfo?.discountValue) /
    //     //         100);
    //     //     } else if (apiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType.RUPEE) {
    //     //       let discountPercent: any = convertRupeesDiscountToPercentage(
    //     //         Number(apiSchemaData?.postBillDiscount?.discountInfo?.discountValue)
    //     //       );
    //     //       console.log(discountPercent, Number(apiSchemaData?.postBillDiscount?.discountInfo?.discountValue), 'discountPercent in data')
    //     //       result = acc +
    //     //         (item.totalAfterDiscount -
    //     //           (item.totalAfterDiscount * discountPercent) / 100);
    //     //       console.log(result, 'result in data')
    //     //     }
    //     //   } else {
    //     //     result = acc
    //     //   }
    //     //   return result
    //     // }, 0)
    //   }


    // } else if (apiSchemaData?.orderType === MedexOrderType.CORPORATE_AGREEMENT) {
    //   cancelRequestedAmount = tableItemData?.reduce((acc: any, item: any) => {
    //     if (item.status === LineItemStatus.CANCEL_REQUESTED) {
    //       return acc + item?.netValue - item?.sponsorshipAmount
    //     } else {
    //       return acc
    //     }
    //   }, 0)
    //   console.log(cancelRequestedAmount, 'cancelRequestedAmount')
    // }



    // if (cancelRequestedAmount > 0 || apiSchemaData.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS) {
    //   let tempRefund = totalAmount - paidAmount - cancelledAmount - cancelRequestedAmount - employerAmount
    //   if (tempRefund < 0) {
    //     refundableAmount = -(tempRefund)
    //   } else {
    //     refundableAmount = 0
    //   }
    // }
    // localTotalRefundableAmount = cancelRequestedAmount;//refundableAmount
    // setTotalRefundableAmount(()=>cancelRequestedAmount)//refundableAmount
    // console.log(Math.round(refundableAmount), cancelRequestedAmount, 'refundableAmount in function of function')
  }

  const convertRupeesDiscountToPercentage = async (number: any) => {
    let paidAmount = apiSchemaData?.payments?.reduce((acc: any, item: any) => {
      return acc + (item?.paymentAmount / 100)
    }, 0)
    const getCreditNoteByOrderId = await creditNoteService.creditnoteByOrderId(apiSchemaData.orderId)
    const creditNoteArray = getCreditNoteByOrderId?.data?.CreditNote
    console.log(creditNoteArray, 'creditNoteArray in convertRupeesDiscountToPercentage')
    let refundedAmountFromCancel = creditNoteArray?.reduce((acc: any, item: any) => acc + item?.creditAmount, 0)


    if (refundedAmountFromCancel > 0) {
      paidAmount = paidAmount - refundedAmountFromCancel
    }

    console.log(paidAmount, 'paid amount on cancellation')

    let percentage = (number / paidAmount) * 100
    console.log(refundedAmountFromCancel, 'sdfsdflksjkf')
    return percentage

  }
  const calculatAmountDue = () => {
    let tempDueAmount = 0
    let totalPaidAmount = apiSchemaData?.payments?.length ? apiSchemaData?.payments?.reduce((acc: any, item: any) => acc + (item?.paymentAmount / 100), 0) : 0
    const cancellingItems = tableItemData?.reduce((acc: any, item: any) => {
      if (item?.status === LineItemStatus.CANCELLED) {
        acc += (Number(item.totalAfterDiscount) - Number(item.sponsorshipAmount ? item.sponsorshipAmount : 0));
      }
      return acc;
    }, 0);

    const cancelRequestedAmount = tableItemData?.reduce((acc: any, item: any) => {
      if (item?.status === LineItemStatus.CANCEL_REQUESTED) {
        acc += (Number(item.totalAfterDiscount)-Number(item.sponsorshipAmount?item.sponsorshipAmount:0));
      }
      return acc;
    }, 0);

    console.log(apiSchemaData.totalAfterDiscount, apiSchemaData?.amountPaid, cancellingItems,cancelRequestedAmount, apiSchemaData?.employerToPay, apiSchemaData?.valueTransferRefundedAmount, totalPaidAmount, 'cancellingItems')
    // console.log(apiSchemaData?.totalAfterDiscount, totalPaidAmount, refundOnCancel, 'all values to check')
    tempDueAmount = Number(apiSchemaData.totalAfterDiscount) - Number(apiSchemaData?.employerToPay) - Number(apiSchemaData?.amountPaid) + Number(apiSchemaData?.valueTransferRefundedAmount?apiSchemaData?.valueTransferRefundedAmount:0)- Number(cancelRequestedAmount)-Number(cancellingItems);

    // if (apiSchemaData?.orderType == OrderType.RETAIL) {
    //   if (apiSchemaData?.isComingFromValueTransfer && refundOnCancel > 0) {
    //     tempDueAmount = Math.round(apiSchemaData?.totalAfterDiscount - cancelRequestedAmount) - Math.round(totalPaidAmount)
    //   }
    //   else {
    //     tempDueAmount = Math.round(apiSchemaData?.totalAfterDiscount - cancellingItems) - Math.round(totalPaidAmount)
    //   }
    // }
    // if (apiSchemaData?.orderType == OrderType.CORPORATE_AGREEMENT) {

    //   tempDueAmount = (Number(apiSchemaData?.customerToPay) ? Number(apiSchemaData?.customerToPay) : Number(apiSchemaData?.totalAmount) - Number(apiSchemaData?.employerToPay)) - Math.round(totalPaidAmount);
    //   tempDueAmount = tempDueAmount - cancelRequestedAmount;
    // }

    if (tempDueAmount < 0) {
      tempDueAmount = 0
    }
    setTotalDueAmount(() => tempDueAmount)
    localTotalDueAmount = tempDueAmount;
    apiSchemaData.dueAmount = tempDueAmount;
    console.log(tempDueAmount, apiSchemaData, 'tempDueAmount')
    // if (apiSchemaData.dueAmount > 0 && !(apiSchemaData?.status === MedexOrderStatus.NEW || apiSchemaData?.status === MedexOrderStatus.OPEN)) {
    //   setTotalDueAmount(()=>apiSchemaData.dueAmount)
    //   console.log(tempDueAmount, 'tempDueAmount')
    // } else {
    //   setTotalDueAmount(() => tempDueAmount)
    // }
    // if (apiSchemaData?.status === MedexOrderStatus.NEW || apiSchemaData?.status === MedexOrderStatus.OPEN) {
    //   apiSchemaData.dueAmount = tempDueAmount
    // }

  }

  const calculatRefundedSponsorAmount = () => {

    let refundedSponsorAmount = apiSchemaData?.lineItems?.reduce((acc: any, item: any) => {
      if (item?.status === LineItemStatus.CANCELLED) {
        acc += Number(item.sponsorshipAmount);
      }
      return acc;
    }, 0)
    setRefundedToSponsor(() => refundedSponsorAmount);
  }

  useEffect(() => {
    calculatAmountDue()
    calculatRefundedSponsorAmount()
  }, [refundOnCancel, apiSchemaData?.totalAfterDiscount, apiSchemaData?.payments, cancelledItems])

  console.log(totalDueAmount, apiSchemaData?.lineItems, 'totalDueAmount after func')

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
            "grid grid-cols-1 rounded-lg bg-white overflow-hidden shadow divide-y divide-gray-200 md:grid-cols-4 md:divide-y-0 md:divide-x"
          }
        >
          <div className="px-4 py-5 sm:p-6 flex justify-between">
            <div>
              <dt className="text-base font-normal text-gray-900">
                Total Amount
              </dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>
                  {console.log(totalBillAmount, 'totalBillAmount')}
                  {/* {totalBillAmount
                    ? Math.round(totalBillAmount)
                    : Math.round(apiSchemaData?.totalAmount)} */}
                  {isFloat(totalBillAmount)
                    ? Number(totalBillAmount).toFixed(2)
                    : totalBillAmount + '.00'}
                </div>
              </dd>
            </div>
          </div>
          {console.log("isdiscountenabled111", isDiscountEnabled, discountInfo)}
          {isDiscountEnabled ? (
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">
                After Discount Amount
              </dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>
                  {console.log(totalAfterDiscount, apiSchemaData?.totalAmount, 'totalAfterDiscount')}
                  {totalAfterDiscount >= 0
                    ? isFloat(totalAfterDiscount)
                      ? Number(totalAfterDiscount).toFixed(2)
                      : totalAfterDiscount + '.00'
                    : apiSchemaData?.totalAfterDiscount ?
                      isFloat(Number(apiSchemaData?.totalAfterDiscount))
                        ? Number(apiSchemaData?.totalAfterDiscount).toFixed(2)
                        : Number(apiSchemaData?.totalAfterDiscount) + '.00'
                      :
                      isFloat(Number(apiSchemaData?.totalAmount))
                        ? Number(apiSchemaData?.totalAmount).toFixed(2)
                        : Number(apiSchemaData?.totalAmount) + '.00'}
                </div>
              </dd>
            </div>
          ) : null}
          {apiSchemaData?.orderType === MedexOrderType.CORPORATE_AGREEMENT ? (
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">
                Amount Sponsored
              </dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>
                  {/* {Math.round(sponsorshipTotalAmount)
                  } */}
                  {isFloat(sponsorshipTotalAmount)
                    ? Number(sponsorshipTotalAmount).toFixed(2)
                    : sponsorshipTotalAmount + '.00'}
                </div>
              </dd>
            </div>
          ) : null}

          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Amount Paid</dt>
            <dd >
              {/* className="mt-1 flex justify-between items-baseline md:block lg:flex" */}
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                { }
                {isFloat(totalPaidAmount)
                  ? Number(totalPaidAmount).toFixed(2)
                  : totalPaidAmount + '.00'}
              </div>
              <div className="ml-6">

                {totalPaidAmount > 0 ? (
                  oneHubUserPreferences?.preferenceInfo.billing.billingPage.config.isViewTransactionEnable ?
                    <div
                      onClick={openModel}
                      className="underline cursor-pointer inline-flex items-baseline sm:mr-4 rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                    >
                      View Transactions
                    </div>
                    : null
                ) : null}
                {(apiSchemaData?.status === MedexOrderStatus?.PENDING || apiSchemaData?.status === MedexOrderStatus?.CLOSED || apiSchemaData?.status === MedexOrderStatus?.OPEN) && (apiSchemaData?.checkoutId) ? (
                  oneHubUserPreferences?.preferenceInfo.billing.billingPage.config.isGetMissedTransactionsEnable ?

                    <div
                      onClick={() => getCheckoutTransactionsByCheckoutId()}
                      className="underline cursor-pointer inline-flex items-baseline sm:mr-4 rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                    >
                      <p className="text-red-800">Get Missed Transactions</p>
                    </div> : null
                ) : null}

                {apiSchemaData.status === MedexOrderStatus.CLOSED &&
                  apiSchemaData?.orderType === MedexOrderType.RETAIL &&
                  (apiSchemaData?.postBillDiscount?.discountStatus !== DiscountStatus.approved && apiSchemaData?.postBillDiscount?.discountStatus !== DiscountStatus.pending) && apiSchemaData?.totalPaidAmount > 0 ? (
                  <div
                    className="underline cursor-pointer inline-flex items-baseline rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                  >
                    <SpecialDiscount
                      apiSchemaData={apiSchemaData}
                      setApiSchemaData={setApiSchemaData}
                      updateHandler={updateHandler}
                      getApprovalAuthorityForDiscount={getApprovalAuthorityForDiscount}
                      tableItemData={tableItemData}
                      setHideCancel={setHideCancel}
                    />
                  </div>
                ) : null}
                {console.log(refundOnPostBill, "qwertyuiopdgg")}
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

          {console.log(totalDueAmount, 'totalDueAmount12345')
          }

          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Amount Due</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                {(apiSchemaData.status === MedexOrderStatus.NEW || apiSchemaData.status === MedexOrderStatus.OPEN) && isSelectedDiscretionaryDiscount ?
                  isFloat(apiSchemaData?.totalAfterDiscount)
                    ? Number(apiSchemaData?.totalAfterDiscount)?.toFixed(2)
                    : apiSchemaData?.totalAfterDiscount + '.00' :
                  isFloat(totalDueAmount)
                    ? Number(totalDueAmount)?.toFixed(2)
                    : totalDueAmount + '.00'
                }
              </div>
            </dd>
          </div>
          {/* {hidecancel ||
          apiSchemaData?.status === MedexOrderStatus.CANCELLED ||
          (apiSchemaData?.status === MedexOrderStatus.CLOSED &&
            totalRefundableAmount > 0) ||
          apiSchemaData?.status ===
            MedexOrderStatus.CANCELLATION_IN_PROGRESS ? ( */}


          {/* <div className="flex justify-between">
            {apiSchemaData?.status === MedexOrderStatus.CLOSED && apiSchemaData?.postBillDiscount?.discountInfo ? 
            
          <div className="-mt-2 sm:p-6">
            <dt className="text-base font-normal text-gray-900">{apiSchemaData?.postBillDiscount?.discountStatus===DiscountStatus.pending ?'Final Payable Amount' : 'Final Paid Amount'} </dt>
            <div className="text-sm text-gray-400">
            Post billing discount
            </div>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                {console.log(locatTotalPaidAfterPostBillDiscount,'locatTotalPaidAfterPostBillDiscount')}
                {apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus.rejected ? Math.round(totalPaidAmount) : Math.round(totalPaidAfterPostBillDiscount)}
              </div>
            </dd>
          </div>:null
          }
         
          </div> */}
        </dl>
        <dl
          className={
            "grid grid-cols-1 rounded-lg bg-white overflow-hidden shadow divide-y divide-gray-200 md:grid-cols-4 md:divide-y-0 md:divide-x"
          }
        >
          <div className="flex justify-between">
            {console.log(refundAfterPostBill, (apiSchemaData?.postBillDiscount?.discountInfo && refundAfterPostBill > 0 && apiSchemaData?.postBillDiscount?.discountStatus !== DiscountStatus.rejected), oneHubUserPreferences?.preferenceInfo.billing.billingPage.config.isPostBillDiscountEnable, 'refundAfterPostBill, refundAfterPostBill')}
            {apiSchemaData?.postBillDiscount?.discountInfo && refundAfterPostBill > 0 && apiSchemaData?.postBillDiscount?.discountStatus !== DiscountStatus.rejected ?
              oneHubUserPreferences?.preferenceInfo.billing.billingPage.config.isPostBillDiscountEnable ?
                <div className="px-4 py-5 sm:p-6">
                  <dt className="text-base font-normal text-gray-900">{apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus.pending ? 'Refundable Amount' : 'Refunded Amount'} </dt>
                  <div className="text-sm text-gray-400">
                    Post billing discount
                  </div>
                  <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                    <div className="flex items-baseline text-2xl font-semibold">
                      <span className="mr-2 text-sm font-medium text-gray-500">
                        INR
                      </span>
                      {/* {console.log(refundAfterPostBill, 'locatTotalPaidAfterPostBillDiscount')} */}
                      {apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus.rejected ? 0 : isFloat(refundAfterPostBill)
                        ? Number(refundAfterPostBill).toFixed(2)
                        : refundAfterPostBill + '.00'}
                    </div>
                  </dd>
                </div>
                : null
              : null
            }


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
                      : refundOnCancel + '.00'}
                  </div>
                </dd>
              </div>
            ) : null}

            {refundedToSponsor > 0 ? (
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
                  Refunded Amount To Sponsor
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>

                    {isFloat(refundedToSponsor)
                      ? Number(refundedToSponsor).toFixed(2)
                      : refundedToSponsor + '.00'}
                  </div>
                </dd>
              </div>
            ) : null}
            {Math.round(totalRefundableAmount) > 0 && (apiSchemaData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS || tableItemData?.some((items: any) => items?.status === LineItemStatus?.CANCEL_REQUESTED)) ? (
              <div className="ml-4 px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
                  Refundable Amount To Patient
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>
                    {/* {console.log(totalRefundableAmount, 'totalRefundableAmount')} */}
                    {isFloat(totalRefundableAmount)
                      ? Math.round(totalRefundableAmount).toFixed(2)
                      : totalRefundableAmount + '.00'}
                  </div>
                </dd>
              </div>
            ) : null}
            {totalRefundForSponsor > 0 && apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT && (apiSchemaData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS || tableItemData?.some((items: any) => items?.status === LineItemStatus?.CANCEL_REQUESTED)) ? (
              <div className="ml-4 px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
                  Refundable Amount To Sponsor
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>
                    {/* {console.log(totalRefundForSponsor, 'totalRefundForSponsor')} */}
                    {isFloat(totalRefundForSponsor)
                      ? Number(totalRefundForSponsor).toFixed(2)
                      : totalRefundForSponsor + '.00'}
                  </div>
                </dd>
              </div>
            ) : null}

            {/* {console.log(apiSchemaData?.refundPatientDepositInfo?.reduce((acc: any, item: any) => {
               acc += item?.refundPatientDepositAmount
               return (isFloat(acc)
                ? acc.toFixed(2)
                : acc + '.00');
            }, 0), 'totalRefundForSponsor')} */}
            {apiSchemaData?.refundPatientDepositInfo?.reduce((acc: any, item: any) => {
              acc += item?.refundPatientDepositAmount
              return acc;
            }, 0) > 0 ? (
              <div className="ml-4 px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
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
                </dd>
              </div>
            ) : null}

          </div>
        </dl>
      </div>

      {apiSchemaData?.discountInfo?.planId ? <div className="mb-2 ml-4 flex justify-start font-serif font-semiBold">Note: Discount is only applied for discount applicable items</div> : null}


      <Modal
        title="AddItem"
        onClose={() => setShowModel(false)}
        show={showModel}
      >
        <TransactionHistory apiSchemaData={apiSchemaData}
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
  return typeof num === "number" && !Number.isInteger(num)
}
function isDecimal(num: number) {
  console.log(Number(num) === num && num % 1 !== 0, "isDecimallllll");
  return Number(num) === num && num % 1 !== 0;
}
