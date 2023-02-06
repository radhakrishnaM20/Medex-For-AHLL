import react, { Fragment, useCallback, useEffect, useState } from "react";
import Modal from "./Modal";
import React from "react";
import TransactionHistory from "./TransactionHistory";
import {
  DiscountApplyingAs,
  DiscountStatus,
  DiscountType,
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import { useRouter } from "next/router";
import SpecialDiscount from "./SpecialDiscount";
import PostBillDiscountDetails from "./PostBillDiscountDetails";
import PostBillingDiscountPdf from "../Print/PostBillingDiscountPdf";
import PostBillingDiscountPopup from "../Utility/PostBillingDiscountPopup";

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
  setRefundableAmountForEmail,
  setAmountPaidForEmail,
  setTotalAmountForEmail,
  getApprovalAuthorityForDiscount
}: any) => {
  const [showModel, setShowModel] = useState(false);
  const [totalBillAmount, setTotalBillAmount] = useState(0);
  const [sponsorshipTotalAmount, setSponsorshipTotalAmount] = useState(0);
  const [totalPaidAmount, setTotalPaidAmount] = useState(0);
  const [totalDueAmount, setTotalDueAmount] = useState(0);
  const [totalPaidAfterPostBillDiscount,setTotalPaidAfterPostBillDiscount]=useState(0)
  const [refundAfterPostBill,setRefundAfterPostBill]=useState(0)
  // const [totalRefundableAmount, setTotalRefundableAmount] = useState(0);
  const [totalAfterDiscount, setTotalAfterDiscount] = useState(0);
  const [totalAfterDiscountAfterDiscretionary,setTotalAfterDiscountAfterDiscretionary]=useState(0)
  const router = useRouter();
  const [showPostDiscountModel,setShowPostDiscountModel]=useState(false)
  const [showPostBillingDiscountModel,setShowPostBillingDiscountModel] = useState(false);

  const openModel = () => {
    setShowModel(true);
  };
  console.log(tableItemData, mappedItems, `ApiDataApiData`);

  let localTotalBillAmount = 0;
  let localSponshipAmount = 0;
  let localTotalPaidAmount = 0;
  let localTotalDueAmount = 0;
  let localTotalRefundableAmount = 0;
  let localTotalRefundedAmount = 0;
  let localTotalRefundForPostBillDiscount=0;
  let localTotalAfterDiscount = 0;
  let locatTotalPaidAfterPostBillDiscount=0

  useEffect(() => {
    console.log(router,'router details')
    setTotalBillAmount(0)
    setTotalDueAmount(0)
    setTotalPaidAmount(0)
    setSponsorshipTotalAmount(0)
    if(router.pathname=='/billing/corporatebill'||router.pathname=='/billing/retailBill'||router.pathname=='/billing/viewCustomPage'){
    setTotalAmountForEmail(0)
    setTotalAfterDiscountForEmail(0)
    setDueAmountForEmail(0)
    setRefundableAmountForEmail(0)
    setAmountPaidForEmail(0)
    }
    console.log("Calculations Started ", tableItemData);
    console.log(
      apiSchemaData,
      localTotalAfterDiscount,
      localTotalDueAmount,
      "ApiData?.lineItems"
    );
    console.log(apiSchemaData?.orderId, "thisisapischemaorderid")
    console.log(apiSchemaData?.lineItems,localTotalBillAmount,"alert1");
    if (apiSchemaData && apiSchemaData?.lineItems?.length > 0) {
      localTotalBillAmount = apiSchemaData?.lineItems?.reduce(
        (accumulator: any, item: any) => {
          return (
            Number(accumulator) + Number(item?.netValue ? item?.netValue : 0)
          );
        },
        0
      );
      
      //alert(localTotalBillAmount);

      localTotalAfterDiscount = mappedItems?.reduce(
        (accumulator: any, item: any) => {
          return (
            Number(accumulator) +
            Number(item?.totalAfterDiscount ? item?.totalAfterDiscount : 0)
          );
        },
        0
      );
    }

    if(apiSchemaData?.discountInfo?.planCategory===DiscountApplyingAs.DiscretionaryDiscount &&( apiSchemaData.status==MedexOrderStatus.CLOSED) && apiSchemaData?.discountInfo?.discountStatus!==DiscountStatus.rejected ){
      if(apiSchemaData?.discountInfo?.discountInfo?.discountType===DiscountType.PERCENTAGE){
        // alert('percentage')
        localTotalAfterDiscount=apiSchemaData.totalAmount-(apiSchemaData?.totalAmount*apiSchemaData?.discountInfo?.discountInfo?.discountValue/100)
        console.log(apiSchemaData.totalAmount-(apiSchemaData?.totalAmount*apiSchemaData?.discountInfo?.discountInfo?.discountValue/100),'localsdkfjso')
      }if(apiSchemaData?.discountInfo?.discountInfo?.discountType===DiscountType.RUPEE){
        // alert('rupee')
        localTotalAfterDiscount=apiSchemaData.totalAmount-apiSchemaData?.discountInfo?.discountInfo?.discountValue
      }
    }

    //   localTotalAfterDiscount = apiSchemaData?.lineItems?.reduce(
    //     (accumulator: any, item: any) => {
    //       if (apiSchemaData?.discountInfo?.planId && item?.discountInfo?.isDiscountApplicable && apiSchemaData?.discountInfo?.discountStatus!=='Discount_Rejected') {
    //         if(apiSchemaData?.discountInfo?.discountInfo?.discountType==='PERCENTAGE'){
    //           const tempDiscount = Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)
    //           const totalAfterSelectingDiscount = Number(accumulator) +
    //             Number(item?.totalAfterDiscount ? item?.totalAfterDiscount - (item?.totalAfterDiscount * tempDiscount / 100) : 0)
    //           return totalAfterSelectingDiscount
    //         }
    //         if(apiSchemaData?.discountInfo?.discountInfo?.discountType==='RUPEE'){
    //           const tempDiscount = Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)
    //           const totalAfterSelectingDiscount = Number(accumulator) +
    //             Number(item?.totalAfterDiscount  -  tempDiscount)
    //           return totalAfterSelectingDiscount
    //         }
    //       }
    //       return (
    //         Number(accumulator) +
    //         Number(item?.totalAfterDiscount ? item?.totalAfterDiscount : 0)
    //       );
    //     },
    //     0
    //   );
    // }
    else if (mappedItems && mappedItems?.length > 0) {
      localTotalBillAmount = mappedItems?.reduce(
        (accumulator: any, item: any) => {
          return (
            Number(accumulator) + Number(item?.netValue ? item?.netValue : 0)
          );
        },
        0
      );
      console.log(localTotalBillAmount,"alert2");
      //alert(localTotalBillAmount);
      localTotalAfterDiscount = mappedItems?.reduce(
        (accumulator: any, item: any) => {
          return (
            Number(accumulator) +
            Number(item?.totalAfterDiscount ? item?.totalAfterDiscount : 0)
          );
        },
        0
      );

      if(apiSchemaData?.discountInfo?.planCategory===DiscountApplyingAs.DiscretionaryDiscount && apiSchemaData?.payments?.length && apiSchemaData?.discountInfo?.discountStatus!==DiscountStatus.rejected ){
        if(apiSchemaData?.discountInfo?.discountInfo?.discountType===DiscountType.PERCENTAGE){
          // alert('percentage')
          localTotalAfterDiscount=apiSchemaData.totalAmount-(apiSchemaData?.totalAmount*apiSchemaData?.discountInfo?.discountInfo?.discountValue/100)
          console.log(apiSchemaData.totalAmount-(apiSchemaData?.totalAmount*apiSchemaData?.discountInfo?.discountInfo?.discountValue/100),'localsdkfjso')
        }if(apiSchemaData?.discountInfo?.discountInfo?.discountType===DiscountType.RUPEE){
          // alert('rupee')
          localTotalAfterDiscount=apiSchemaData.totalAmount-apiSchemaData?.discountInfo?.discountInfo?.discountValue
        }
      }

    
      // localTotalAfterDiscount = mappedItems?.reduce(
      //   (accumulator: any, item: any) => {
      //     if (apiSchemaData?.discountInfo?.planId && item?.discountInfo?.isDiscountApplicable) {
      //       let tempSchemaData = { ...apiSchemaData }
      //       if(apiSchemaData?.discountInfo?.discountInfo?.discountType=='PERCENTAGE'){
      //         const tempDiscount = Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)
      //         console.log(item,'items for calculation')
      //         const totalAfterSelectingDiscount = Number(accumulator) +
      //           Number(item?.totalAfterDiscount ? item?.totalAfterDiscount - (item?.totalAfterDiscount * tempDiscount / 100) : 0)
      //         tempSchemaData.totalAfterDiscount = totalAfterSelectingDiscount
      //         setApiSchemaData(tempSchemaData)
      //         return (
      //           totalAfterSelectingDiscount
      //         );
      //       }
      //       if(apiSchemaData?.discountInfo?.discountInfo?.discountType=='RUPEE'){
      //         const tempDiscount = Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)
      //         console.log(item,'items for calculation')
      //         const totalAfterSelectingDiscount = Number(accumulator) +
      //           Number(item?.totalAfterDiscount  - tempDiscount)
      //         tempSchemaData.totalAfterDiscount = totalAfterSelectingDiscount
      //         setApiSchemaData(tempSchemaData)
      //         return (
      //           totalAfterSelectingDiscount
      //         );
      //       }
      //     }
      //     return (
      //       Number(accumulator) +
      //       Number(item?.totalAfterDiscount ? item?.totalAfterDiscount : 0)
      //     );
      //   },
      //   0
      // );
    }
    else {
      localTotalBillAmount = 0;
      localTotalAfterDiscount = 0;
      console.log(localTotalBillAmount, localTotalAfterDiscount, "localTotalAfterDiscount");
    }

    if (apiSchemaData?.payments?.length>0) {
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

    console.log(apiSchemaData, tableItemData, "due amount");
    //  apiSchemaData.employerToPay = localSponshipAmount;

    if (apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
      localTotalDueAmount =
        (apiSchemaData?.totalAmount
          ? apiSchemaData?.totalAmount
          : tableItemData?.reduce(function (accumulator: any, item: any) {
            return Number(accumulator) + Number(item?.netValue);
          }, 0)) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
          (localTotalPaidAmount ? localTotalPaidAmount : 0) -
          tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCELLED ||
              item?.status === LineItemStatus.CANCEL_REQUESTED
              ? Number(accumulator) + Number(item?.netValue)
              : Number(accumulator) + Number(0);
          }, 0) >=
          0
          ? (apiSchemaData?.totalAmount
            ? apiSchemaData?.totalAmount
            : tableItemData?.reduce(function (accumulator: any, item: any) {
              return Number(accumulator) + Number(item?.netValue);
            }, 0)) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
          (localTotalPaidAmount ? localTotalPaidAmount : 0) -
          tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCELLED ||
              item?.status === LineItemStatus.CANCEL_REQUESTED
              ? Number(accumulator) + Number(item?.netValue)
              : Number(accumulator) + Number(0);
          }, 0)
          : 0;
      console.log(
        "localtotaldueamount corporate",
        localTotalDueAmount,
        apiSchemaData?.totalAmount
          ? apiSchemaData?.totalAmount
          : tableItemData?.reduce(function (accumulator: any, item: any) {
            return Number(accumulator) + Number(item?.netValue);
          }, 0),
        apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0,
        tableItemData?.reduce(function (accumulator: any, item: any) {
          return item?.status === LineItemStatus.CANCELLED ||
            item?.status === LineItemStatus.CANCEL_REQUESTED
            ? Number(accumulator) + Number(item?.netValue)
            : Number(accumulator) + Number(0);
        }, 0)
      );
    } else {
      console.log(localTotalAfterDiscount,'localTotalAfterDiscount in transactions')
      localTotalDueAmount =
        (apiSchemaData?.totalAmount
          ? localTotalAfterDiscount < 0
            ? apiSchemaData?.totalAmount
            : localTotalAfterDiscount
          : tableItemData?.reduce(function (accumulator: any, item: any) {
            return Number(accumulator) + Number(item?.netValue);
          }, 0)) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
          (localTotalPaidAmount ? localTotalPaidAmount : 0) -
          tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCELLED ||
              item?.status === LineItemStatus.CANCEL_REQUESTED
              ? Number(accumulator) + Number(item?.netValue)
              : Number(accumulator) + Number(0);
          }, 0) >=
          0
          ? (apiSchemaData?.totalAmount
            ? localTotalAfterDiscount < 0
              ? apiSchemaData?.totalAmount
              : localTotalAfterDiscount
            : tableItemData?.reduce(function (accumulator: any, item: any) {
              return Number(accumulator) + Number(item?.netValue);
            }, 0)) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
          (localTotalPaidAmount ? localTotalPaidAmount : 0) -
          tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCELLED ||
              item?.status === LineItemStatus.CANCEL_REQUESTED
              ? Number(accumulator) + Number(item?.netValue)
              : Number(accumulator) + Number(0);
          }, 0)
          : 0;


      console.log(localTotalDueAmount, "totalRefundableAmount109");
    }

    if (apiSchemaData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT) {
      console.log(tableItemData, "corporate calculate");

      localTotalRefundableAmount =
        apiSchemaData?.totalAmount -
          (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
          tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCEL_REQUESTED
              ? Number(accumulator) + Number(item?.netValue)
              : Number(accumulator) + Number(0);
          }, 0) <
          0
          ? -(
            (apiSchemaData?.totalAmount
              ? Math.round(apiSchemaData?.totalAmount)
              : tableItemData?.reduce(function (accumulator: any, item: any) {
                return Number(accumulator) + Number(item?.netValue);
              }, 0)) -
            (apiSchemaData?.employerToPay
              ? apiSchemaData?.employerToPay
              : 0) -
            (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
            tableItemData?.reduce(function (accumulator: any, item: any) {
              return item?.status === LineItemStatus.CANCEL_REQUESTED
                ? Number(accumulator) + Number(item?.totalAfterDiscount)
                : Number(accumulator) + Number(0);
            }, 0)
          )
          : 0;

      console.log(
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

      console.log(tableItemData, "corporate calculate11");
      if (
        totalAfterDiscount ===
        localTotalPaidAmount + apiSchemaData?.employerToPay
      ) {
        localTotalRefundableAmount = tableItemData?.reduce(function (
          accumulator: any,
          item: any
        ) {
          return item?.status === LineItemStatus.CANCEL_REQUESTED
            ? Number(accumulator) + Number(item?.totalAfterDiscount)
            : Number(accumulator) + Number(0);
        },
          0);
        console.log(
          localTotalRefundableAmount,
          localTotalPaidAmount,
          apiSchemaData?.employerToPay,
          "localTotalRefundableAmount123"
        );
      } else {
        localTotalRefundableAmount =
          localTotalAfterDiscount -
            (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
            (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
            tableItemData?.reduce(function (accumulator: any, item: any) {
              return item?.status === LineItemStatus.CANCEL_REQUESTED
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
                return item?.status === LineItemStatus.CANCEL_REQUESTED
                  ? Number(accumulator) + Number(item?.totalAfterDiscount)
                  : Number(accumulator) + Number(0);
              }, 0)
            )
            : 0;
      }
    } else {
      console.log("corporate calculate12",localTotalPaidAmount)
      localTotalRefundableAmount =
        localTotalAfterDiscount -
          (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
          tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCEL_REQUESTED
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
              return item?.status === LineItemStatus.CANCEL_REQUESTED
                ? Number(accumulator) + Number(item?.totalAfterDiscount)
                : Number(accumulator) + Number(0);
            }, 0)
          )
          : 0;

      console.log(
        localTotalRefundableAmount,
        localTotalPaidAmount,
        apiSchemaData?.employerToPay,
        "localTotalRefundableAmount12"
      );
    }



 

    // console.log(totalRefundableAmount, "totalRefundableAmount");

    if (apiSchemaData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT) {
      console.log(tableItemData, "corporate calculate");

      localTotalRefundedAmount =
        apiSchemaData?.totalAmount -
          (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
          tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCELLED
              ? Number(accumulator) + Number(item?.netValue)
              : Number(accumulator) + Number(0);
          }, 0) <
          0
          ? -(
            (apiSchemaData?.totalAmount
              ? Math.round(apiSchemaData?.totalAmount)
              : tableItemData?.reduce(function (accumulator: any, item: any) {
                return Number(accumulator) + Number(item?.netValue);
              }, 0)) -
            (apiSchemaData?.employerToPay
              ? apiSchemaData?.employerToPay
              : 0) -
            (localTotalPaidAmount ? Math.round(localTotalPaidAmount) : 0) -
            tableItemData?.reduce(function (accumulator: any, item: any) {
              return item?.status === LineItemStatus.CANCELLED
                ? Number(accumulator) + Number(item?.totalAfterDiscount)
                : Number(accumulator) + Number(0);
            }, 0)
          )
          : 0;


          

      console.log(
        tableItemData?.reduce(function (accumulator: any, item: any) {
          return item?.status === LineItemStatus.CANCELLED
            ? Number(accumulator) + Number(item?.totalAfterDiscount)
            : Number(accumulator) + Number(0);
        }, 0),
        "localTotalRefundableAmount"
      );
    } else if (
      apiSchemaData?.status == MedexOrderStatus.CANCELLATION_IN_PROGRESS
    ) {
      console.log(tableItemData, "corporate calculate11");
      if (
        totalAfterDiscount ===
        localTotalPaidAmount + apiSchemaData?.employerToPay
      ) {
        localTotalRefundedAmount = tableItemData?.reduce(function (
          accumulator: any,
          item: any
        ) {
          return item?.status === LineItemStatus.CANCELLED
            ? Number(accumulator) + Number(item?.totalAfterDiscount)
            : Number(accumulator) + Number(0);
        },
          0);
        console.log(
          localTotalRefundedAmount,
          localTotalRefundableAmount,
          localTotalPaidAmount,
          apiSchemaData?.employerToPay,
          "localTotalRefundableAmount123"
        );
      } else {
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
                  ? Number(accumulator) + Number(item?.totalAfterDiscount)
                  : Number(accumulator) + Number(0);
              }, 0)
            )
            : 0;
      }
    } else {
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
                ? Number(accumulator) + Number(item?.totalAfterDiscount)
                : Number(accumulator) + Number(0);
            }, 0)
          )
          : 0;


        

      console.log(
        localTotalRefundedAmount,
        localTotalRefundableAmount,
        localTotalPaidAmount,
        apiSchemaData?.employerToPay,
        "localTotalRefundableAmount12"
      );
    }  

    if(apiSchemaData?.postBillDiscount?.discountInfo){
      if(apiSchemaData?.postBillDiscount?.discountInfo?.discountType===DiscountType.RUPEE){
        locatTotalPaidAfterPostBillDiscount=localTotalPaidAmount- apiSchemaData?.postBillDiscount?.discountInfo?.discountValue
        setTotalPaidAfterPostBillDiscount(locatTotalPaidAfterPostBillDiscount)

        let tempRefundAfterPostBill=apiSchemaData?.postBillDiscount?.discountInfo?.discountValue
        
        setRefundAfterPostBill(tempRefundAfterPostBill)

        console.log(locatTotalPaidAfterPostBillDiscount,'locatTotalPaidAfterPostBillDiscount')
      }
      if(apiSchemaData?.postBillDiscount?.discountInfo?.discountType===DiscountType.PERCENTAGE){


        let tempPassLocalPaidAmount=localTotalPaidAmount
        let isAnyItemCancelled=false

        tableItemData?.map((item:any)=>{
          if(item.status=='cancelled'){
          isAnyItemCancelled=true
          tempPassLocalPaidAmount=tempPassLocalPaidAmount-item.netValue
        }})
   
        locatTotalPaidAfterPostBillDiscount=tempPassLocalPaidAmount- (tempPassLocalPaidAmount*apiSchemaData?.postBillDiscount?.discountInfo?.discountValue/100)
        setTotalPaidAfterPostBillDiscount(locatTotalPaidAfterPostBillDiscount)
        let tempRefundAfterPostBill=(tempPassLocalPaidAmount*apiSchemaData?.postBillDiscount?.discountInfo?.discountValue/100)
        setRefundAfterPostBill(tempRefundAfterPostBill)

        console.log(tempPassLocalPaidAmount,'tempLocalPaidAfterCancel')
        console.log(locatTotalPaidAfterPostBillDiscount,'locatTotalPaidAfterPostBillDiscount')
      }
}

        if (
          apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus.approved &&
          Number(apiSchemaData?.postBillDiscount?.discountInfo?.discountValue) > 0
        ) {
          localTotalRefundForPostBillDiscount = locatTotalPaidAfterPostBillDiscount;
          setTotalRefundForPostBillDiscount(locatTotalPaidAfterPostBillDiscount);
        }

        console.log(totalRefundForPostBillDiscount,'totalRefundForPostBillDiscount')

    console.log(
 
      locatTotalPaidAfterPostBillDiscount,
      "ApiData?.lineItems1"
    );

    apiSchemaData.totalAmount = Math.round(localTotalBillAmount);
    apiSchemaData.totalPaidAmount = localTotalPaidAmount;
    if (apiSchemaData.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
      apiSchemaData.totalAfterDiscount = apiSchemaData.totalAmount;
    } else {
      console.log(localTotalAfterDiscount,'localTotalAfterDiscount localTotalAfterDiscount')
      apiSchemaData.totalAfterDiscount = localTotalAfterDiscount
        ? Math.round(localTotalAfterDiscount)
        : Math.round(localTotalDueAmount);
    }


    apiSchemaData.customerToPay = localTotalDueAmount;
    apiSchemaData.employerToPay = localSponshipAmount;
    // apiSchemaData.refundedAmount = localTotalRefundedAmount;
    apiSchemaData.refundableAmount = Math.round(localTotalRefundableAmount);

    setApiSchemaData(apiSchemaData);
    setTotalBillAmount(Math.round(localTotalBillAmount));
    setTotalPaidAmount(localTotalPaidAmount);
    setSponsorshipTotalAmount(localSponshipAmount);
    setTotalDueAmount(localTotalDueAmount);
    // setTotalDueAmount((val:any)=>(Number(val)+Number(localTotalDueAmount)));
    setTotalRefundableAmount(localTotalRefundableAmount);
    setTotalRefundedAmount(localTotalRefundedAmount);
    setTotalAfterDiscount(localTotalAfterDiscount);
    
    let localTotalAfterDiscretionary=0
    console.log(apiSchemaData,'apiSchemaDataapiSchemaData')
    if(apiSchemaData?.discountInfo?.planCategory==DiscountApplyingAs.DiscretionaryDiscount
      && apiSchemaData?.discountInfo?.discountStatus!==DiscountStatus.rejected
       && (apiSchemaData.status==MedexOrderStatus.NEW || apiSchemaData.status==MedexOrderStatus.OPEN || apiSchemaData.status==MedexOrderStatus.DISCOUNT_PENDING) ){
     
      if(apiSchemaData?.discountInfo?.discountInfo?.discountType==DiscountType.PERCENTAGE){
        // alert('coming in percentage')
        localTotalAfterDiscretionary=localTotalAfterDiscount-
        (localTotalAfterDiscount*Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)/100)
        
        localTotalAfterDiscount=Math.round(localTotalAfterDiscretionary)
        localTotalDueAmount=Math.round(localTotalAfterDiscretionary)
        setTotalDueAmount(Math.round(localTotalAfterDiscretionary))
        setTotalAfterDiscountForEmail(Math.round(localTotalAfterDiscretionary))
        setTotalAfterDiscount(Math.round(localTotalAfterDiscretionary))
        apiSchemaData.customerToPay=Math.round(localTotalAfterDiscretionary)
        // setTotalAfterDiscountAfterDiscretionary(localTotalAfterDiscretionary)

        apiSchemaData.totalAfterDiscount=Math.round(localTotalAfterDiscretionary)
        setApiSchemaData(apiSchemaData)

      }
      if(apiSchemaData?.discountInfo?.discountInfo?.discountType==DiscountType.RUPEE){
        localTotalAfterDiscretionary=localTotalAfterDiscount-apiSchemaData?.discountInfo?.discountInfo?.discountValue
        localTotalAfterDiscount=Math.round(localTotalAfterDiscretionary)
        localTotalDueAmount=Math.round(localTotalAfterDiscretionary)
        setTotalDueAmount(Math.round(localTotalAfterDiscretionary))
        setTotalAfterDiscountForEmail(Math.round(localTotalAfterDiscretionary))

        setTotalAfterDiscount(Math.round(localTotalAfterDiscretionary))
        // setTotalAfterDiscountAfterDiscretionary(Math.round(localTotalAfterDiscretionary))

        apiSchemaData.totalAfterDiscount=Math.round(localTotalAfterDiscretionary)
        apiSchemaData.customerToPay=Math.round(localTotalAfterDiscretionary)
        setApiSchemaData(apiSchemaData)

      }
    }

    if(router.pathname=='/billing/corporatebill'||router.pathname=='/billing/retailBill'||router.pathname=='/billing/viewCustomPage'){
    setTotalAfterDiscountForEmail(localTotalAfterDiscount)
    setRefundableAmountForEmail(localTotalRefundableAmount)
    setDueAmountForEmail(localTotalDueAmount)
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
    // setTotalRefundableAmount((refundAmount:any) =>refundAmount= localTotalRefundableAmount);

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

  const totalBillData = useCallback(() => {
    setApiSchemaData(apiSchemaData);
    setTotalBillAmount(Math.round(localTotalBillAmount));
    setTotalPaidAmount(localTotalPaidAmount);
    setSponsorshipTotalAmount(localSponshipAmount);
    setTotalDueAmount(localTotalDueAmount);
    // setTotalDueAmount((val:any)=>(Number(val)+Number(localTotalDueAmount)));
    setTotalRefundableAmount(localTotalRefundableAmount);
    setTotalRefundedAmount(localTotalRefundedAmount);
    setTotalAfterDiscount(localTotalAfterDiscount);
  }, [tableItemData, cancelledItems, mappedItems]);

  if (totalDueAmount > 0) {
    setCheckoutHide(true);
  } else {
    setCheckoutHide(false);
  }

  const displayPostDiscountModel=()=>{
    setShowPostDiscountModel(true)
  }

  const PostBillingRefundNoteFun = () => {
    setShowPostBillingDiscountModel(true)
  }

  return (
    <>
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
                  {console.log(totalBillAmount,'totalBillAmount')}
                  {totalBillAmount
                    ? Math.round(totalBillAmount)
                    : Math.round(apiSchemaData?.totalAmount)}
                </div>
              </dd>
            </div>
          </div>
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
                  {console.log(totalAfterDiscount,apiSchemaData?.totalAmount,'totalAfterDiscount')}
                  {totalAfterDiscount>=0 
                    ? Math.round(totalAfterDiscount)
                    :apiSchemaData?.totalAfterDiscount?
                    apiSchemaData?.totalAfterDiscount
                    : apiSchemaData?.totalAmount}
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
                  {Math.round(sponsorshipTotalAmount)}
                </div>
              </dd>
            </div>
          ) : null}

          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Amount Paid</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                {totalPaidAmount}
              </div>
              <div className="ml-6 ">

              {totalPaidAmount > 0 ? (
                <div
                  onClick={openModel}
                  className="underline cursor-pointer inline-flex items-baseline  rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                >
                  View Transactions
                </div>
              ) : null}
               {apiSchemaData.status===MedexOrderStatus.CLOSED && MedexOrderType.RETAIL && !apiSchemaData?.postBillDiscount?.discountStatus &&  apiSchemaData?.totalPaidAmount>0 ? (
                <div
                  className="underline cursor-pointer inline-flex items-baseline  rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                >
                  <SpecialDiscount 
                  discountFromOrder={apiSchemaData} 
                  setDiscountForOrder={setApiSchemaData}
                  updateHandler={updateHandler}
                  getApprovalAuthorityForDiscount={getApprovalAuthorityForDiscount}
                  tableItemData={tableItemData}
                  />
                </div>
              ) : null}
              {console.log(apiSchemaData, "qwertyuiopdgg")}
              {totalRefundForPostBillDiscount>0?(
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

          {console.log((apiSchemaData.status== MedexOrderStatus.NEW ||apiSchemaData.status== MedexOrderStatus.OPEN) ,apiSchemaData.status, isSelectedDiscretionaryDiscount,'(apiSchemaData.orderStatus== MedexOrderStatus.NEW || apiSchemaData.orderStatus== MedexOrderStatus.OPEN) && isSelectedDiscretionaryDiscount')
          }

          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Amount Due</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                {(apiSchemaData.status== MedexOrderStatus.NEW || apiSchemaData.status== MedexOrderStatus.OPEN) && isSelectedDiscretionaryDiscount ?
                apiSchemaData?.totalAfterDiscount :
                Math.round(totalDueAmount)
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
          <div className="flex justify-between">
            {apiSchemaData?.status === MedexOrderStatus.CLOSED && apiSchemaData?.postBillDiscount?.discountInfo ? 
            
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">{apiSchemaData?.postBillDiscount?.discountStatus===DiscountStatus.pending ?'Refundable Amount' : 'Refunded Amount'} </dt>
            <div className="text-sm text-gray-400">
            Post billing discount
            </div>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                {console.log(locatTotalPaidAfterPostBillDiscount,'locatTotalPaidAfterPostBillDiscount')}
                {apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus.rejected ? 0 : Math.round(refundAfterPostBill)}
              </div>
            </dd>
          </div>:null
          }
         

            {totalRefundedAmount > 0 ? (
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
                  Refunded Amount
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>

                    {Math.round(totalRefundedAmount)}
                  </div>
                </dd>
              </div>
            ) : null}
            {totalRefundableAmount > 0 ? (
              <div className="ml-4 px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
                  Refundable Amount
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>

                    {Math.round(totalRefundableAmount)}
                  </div>
                </dd>
              </div>
            ) : null}
            
          </div>
          <div className="flex justify-between">
            {apiSchemaData?.status === MedexOrderStatus.CLOSED && apiSchemaData?.postBillDiscount?.discountInfo ? 
            
          <div className="ml-24 sm:p-6">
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
         
{/* 
            {totalRefundedAmount > 0 ? (
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
                  Refunded Amount
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>

                    {Math.round(totalRefundedAmount)}
                  </div>
                </dd>
              </div>
            ) : null} */}
            {/* {totalRefundableAmount > 0 ? (
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
                  Refundable Amount
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>

                    {Math.round(totalRefundableAmount)}
                  </div>
                </dd>
              </div>
            ) : null} */}
          </div>
        </dl>
      
      </div>
      {apiSchemaData?.discountInfo?.planId ? <div className="mb-2 ml-4 flex justify-start font-serif font-semiBold">Note: Discount is only applied for discount applicable items</div>:null}
      

      <Modal
        title="AddItem"
        onClose={() => setShowModel(false)}
        show={showModel}
      >
        <TransactionHistory apiSchemaData={apiSchemaData} />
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
