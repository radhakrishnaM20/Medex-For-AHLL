//@ts-nocheck
import CustomerInfo from "./CustomerInfo";
import jsPDF from "jspdf";
import Modal from "../Billing/Modal";
import Link from "next/link";
import { useState } from "react";
import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import { dateHandlerfunction } from "./ReUsableFunctions";
import ahllbillingPrefernceService from "../../services/preferenceService";
import { DiscountType, LineItemStatus } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import Router from "next/router";
import CustomPriceRemarks from "./CustomPriceRemarks";

import Reffered from "./Reffered";
import TransactionHistory from "./TransactionHistory";
import {
  EstimationInvoicePdf,
  EstimationInvoice,
} from "../InvoiceTemplates/templates";

import BillRetail from "./BillRetail";
import BillCoorporate from "./BillCoorporate";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import BillAddItem, { SearchItemFrom } from "./BillAddItem";
// import BillActionCenter from "./BillActionCenter";
import CustomApprovalAction from "./CustomApprovalAction";
import Message from "./Message";
import BillCustomerInfo from "./BillCustomerInfo";
import { ChevronRightIcon } from "@heroicons/react/outline";
import { CreditCardOutline } from "heroicons-react";
import DailogBox from "./DailogBox";
import { ordersSchema } from "../../schemaFiles/orders";
import { parse } from "node:path/win32";
import moment from "moment";
import AlertMesseages from "./AlertMesseages";
import Loader from "./Loader";
import { CustomCancelApprovalInfo } from "./CustomCancelApprovalInfo";
import BillSponsorInfo from "./BillSponsorInfo";
import CustomItemsList from "./ItemLists/CustomItemsList";

const initialValues = {
  clientType: "",
  refundMode: "",
  accountName: "",
  accountNo: "",
  ifsc: "",
};

const CustomApproval = () => {
  const router = useRouter();
  const queryId: any = router.query?.visitId;
  let vistId: any;
  let objOrderId: any = router.query.orderId;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(loggedInUser, "loggedInUser");

  const exchangeToken = localStorage.getItem("exchangeToken");

  const apiSchemaFormat = ordersSchema;
  (apiSchemaFormat.clientId = loggedInUser?.appId),
    (apiSchemaFormat.orderId = objOrderId ? objOrderId : null),
    (apiSchemaFormat.facilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    });

  const [apiSchemaData, setApiSchemaData] = useState(apiSchemaFormat);
  const [partialAmount, setpartialAmount] = useState(0);
  const [tableItemData, setTableItemData] = useState([]);
  const [hidecancel, setHideCancel] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [mappedItems, setMappedItems] = useState<any>();
  const [getDiscountStatus, setGetDiscountStatus] = useState(false);
  const [rejectRemarks, setRejectRemarks] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [checkoutHide, setCheckoutHide] = useState(false);
  const [totalRefundableAmount, setTotalRefundableAmount] = useState(0);
  const [cancelledItems, setCancelledItems] = useState<any>([]);
  const [totalRefundedAmount, setTotalRefundedAmount] = useState(0);


  let estimateRoutingStatus = false;

  console.log(apiSchemaFormat, "Main Api Data With All Data ");

  const approveCustomOrder = () => {
    // apiSchemaData.status = MedexOrderStatus.CUSTOM_APPROVED
    apiSchemaData.status = MedexOrderStatus.OPEN;
    // setApiSchemaData(apiSchemaData);
    console.log(apiSchemaData, "api datain approve custom");
    updateOpenOrder();
    setTimeout(() => {
      getData();
    }, 2000);
    //router.push(`/billing/viewCustomPage?orderId=${objOrderId}`);
    router.push("/cancellation/cancellationDashboard");
  };

  const onClickRejectionHandler = () => {
    if (
      rejectRemarks === undefined ||
      rejectRemarks === null ||
      rejectRemarks === ""
    ) {
      setTitleDatavalue("Please Enter Remarks");
      setOpen(true);
    } else {
      let rejectSchema = {
        rejectedAt: moment(new Date()).unix(),
        rejectedReason: rejectRemarks,
        description: "",
      };
      apiSchemaData.status = MedexOrderStatus.CANCELLED;
      apiSchemaData.lineItems.map((items:any)=>(
        items.status = LineItemStatus.CANCELLED
      ))
      // router.push(`/billing/viewCustomPage?orderId=${objOrderId}`);
      
      apiSchemaData.rejectInfo = rejectSchema;
        setShowRejectModal(false);
        router.push("/cancellation/cancellationDashboard");
    }

    console.log(apiSchemaData, "api data in reject custom");
    updateOpenOrder();
    setTimeout(() => {
      getData();
    }, 2000);
  };

  const getData = async () => {
    let amountPaid = 0;
    try {
      if (router.query.orderId) {
        const medexOrder = await AHLLBilling.getOrderByOrderId(
          objOrderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        ).then((res) => res.data?.order);
        amountPaid = Number(medexOrder?.amountPaid);
        localStorage.setItem("orderId", objOrderId);
        paymentOrderCreate.medexOrderId = objOrderId;
        console.log(medexOrder, "apiSchemaFormat1");
        (apiSchemaFormat.orderDisplayId = medexOrder?.orderDisplayId),
          (apiSchemaFormat.orderId = medexOrder?.orderId);
        apiSchemaFormat.status = medexOrder?.status;
        apiSchemaFormat.customerInfo.medexUid =
          medexOrder?.customerInfo.medexUid;
        apiSchemaFormat.customerInfo.appUserId =
          medexOrder?.customerInfo?.appUserId;
        apiSchemaFormat.customerInfo.appUserDisplayId =
          medexOrder?.customerInfo?.appUserDisplayId;
        apiSchemaFormat.customerInfo.fullName =
          medexOrder?.customerInfo?.fullName;
        apiSchemaFormat.customerInfo.phone = medexOrder?.customerInfo?.phone;
        apiSchemaFormat.customerInfo.email = medexOrder?.customerInfo?.email;
        apiSchemaFormat.customerInfo.dobInEpoch = medexOrder?.customerInfo?.dobInEpoch;
        apiSchemaFormat.customerInfo.gender = medexOrder?.customerInfo?.gender;
        apiSchemaFormat.customerInfo.address =
          medexOrder?.customerInfo?.address;

        apiSchemaFormat.rateCardInfo.rateCardId =
          medexOrder?.rateCardInfo?.rateCardId;
        apiSchemaFormat.rateCardInfo.rateCardName =
          medexOrder?.rateCardInfo?.rateCardName;

        apiSchemaFormat.referralInfo.referrerId =
          medexOrder?.referralInfo?.referrerId;
        apiSchemaFormat.referralInfo.referrerType =
          medexOrder?.referralInfo?.referrerType;
        apiSchemaFormat.referralInfo.referrerName =
          medexOrder?.referralInfo?.referrerName;
        apiSchemaFormat.referralInfo.referrerNameId =
          medexOrder?.referralInfo?.referrerNameId;

        setTableItemData(medexOrder?.lineItems);
        const callingPreference =
          await ahllbillingPrefernceService.getPreferences();

        callingPreference?.data?.preferences?.map((res) => {
          if (res?.preferenceType === "BILLING") {
            let getDiscStatus =
              res?.preferenceInfo?.isDiscountEnabled &&
              medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT
                ? true
                : false;
            setGetDiscountStatus(getDiscStatus ? true : false);
          }
        });

        apiSchemaFormat.agreementInfo.agreementId =
          medexOrder?.agreementInfo?.agreementId;
        apiSchemaFormat.agreementInfo.agreementName =
          medexOrder?.agreementInfo?.agreementName;
        apiSchemaFormat.agreementInfo.sponsorshipPercent =
          medexOrder?.agreementInfo?.sponsorshipPercent;
        apiSchemaFormat.lineItems = medexOrder?.lineItems;

        apiSchemaFormat.totalAmount = medexOrder?.totalAmount;
        apiSchemaFormat.employerToPay = medexOrder?.employerToPay;
        apiSchemaFormat.customerToPay = medexOrder?.customerToPay;
        apiSchemaFormat.amountPaid = amountPaid;

        apiSchemaFormat.openInfo.openedAt = medexOrder?.openInfo?.openedAt;
        apiSchemaFormat.openInfo.openedBy = medexOrder?.openInfo?.openedBy;
        apiSchemaFormat.openInfo.description =
          medexOrder?.openInfo?.description;

        apiSchemaFormat.closedInfo.closedAt = medexOrder?.closedInfo?.closedAt;
        apiSchemaFormat.closedInfo.closedBy = medexOrder?.closedInfo?.closedBy;
        apiSchemaFormat.closedInfo.description =
          medexOrder?.closedInfo?.description;

        apiSchemaFormat.cancelInfo.cancelledAt =
          medexOrder?.cancelInfo?.cancelledAt;
        apiSchemaFormat.cancelInfo.cancelledBy =
          medexOrder?.cancelInfo?.cancelledBy;
        apiSchemaFormat.cancelInfo.cancelReason =
          medexOrder?.cancelInfo?.cancelReason;
        apiSchemaFormat.cancelInfo.description =
          medexOrder?.cancelInfo?.description;

        apiSchemaFormat.payments = medexOrder?.payments;
        apiSchemaFormat.supportedDocuments = medexOrder?.supportedDocuments;
        apiSchemaFormat.orderType = medexOrder?.orderType;

        apiSchemaFormat.customPriceRemarks = "";

        apiSchemaFormat.employerInfo.employerId =
          medexOrder?.employerInfo?.employerId;
        apiSchemaFormat.employerInfo.employerName =
          medexOrder?.employerInfo?.employerName;
        apiSchemaFormat.employerInfo.documents =
          medexOrder?.employerInfo?.documents; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
          apiSchemaFormat.employerInfo.employeeId =
          medexOrder?.employerInfo?.employeeId;
          // apiSchemaFormat.employerInfo.employerAddress =
          // medexOrder?.employerInfo?.employerAddress;

        //apiSchemaData.push(apiSchemaFormat)
        setApiSchemaData(apiSchemaFormat);
        console.log(
          apiSchemaFormat,
          medexOrder,
          "apiSchemaFormat order in order id func"
        );
      }
      console.log(amountPaid, "amount paid variable");

      // if (queryId) {
      //   vistId = queryId;
      //   const medexOrder = await AHLLBilling.getPDetailsByVisit(
      //     queryId,
      //     loggedInUser?.decodedTokenInfo?.facility?.facilityId
      //   );
      //   //**************** Date Handler Function From reUsble Function Component starts  ******************/
      //   const dateHandler = await dateHandlerfunction(medexOrder?.data.orders);
      //   console.log(medexOrder?.data?.ahllVisit, "edexOrder?.data?.ahllVisit");
      //   apiSchemaFormat.orderDisplayId = "";
      //   apiSchemaFormat.customerInfo.medexUid =
      //     medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.medexUid;
      //   apiSchemaFormat.customerInfo.appUserId =
      //     medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserId;
      //   apiSchemaFormat.customerInfo.appUserDisplayId =
      //     medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserDisplayId;
      //   apiSchemaFormat.customerInfo.fullName =
      //     medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.patientName;
      //   apiSchemaFormat.customerInfo.phone =
      //     medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.mobileNo;
      //   apiSchemaFormat.customerInfo.email =
      //     medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.emailId;
      //   apiSchemaFormat.customerInfo.age =
      //     medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.age;
      //   apiSchemaFormat.customerInfo.gender =
      //     medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.gender;
      //   apiSchemaFormat.customerInfo.address =
      //     medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.address;

      //   apiSchemaFormat.rateCardInfo.rateCardId = "";
      //   apiSchemaFormat.rateCardInfo.rateCardName = "";

      //   apiSchemaFormat.referralInfo.referrerId = "";
      //   apiSchemaFormat.referralInfo.referrerType = "";
      //   apiSchemaFormat.referralInfo.referrerName = "";
      //   apiSchemaFormat.referralInfo.referrerNameId = "";

      //   apiSchemaFormat.employerInfo.employerId =
      //     medexOrder?.data?.ahllVisit?.employerInfo?.employerId;
      //   apiSchemaFormat.employerInfo.employerName =
      //     medexOrder?.data?.ahllVisit?.employerInfo?.employerName;
      //   apiSchemaFormat.employerInfo.employeeIdentityDocuments =
      //     medexOrder?.data?.ahllVisit?.employerInfo?.employeeIdentityDocuments; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
      //   apiSchemaFormat.employerInfo.employerAddress =
      //     medexOrder?.data?.ahllVisit?.employerInfo?.employerAddress;

      //   apiSchemaFormat.agreementInfo.agreementId = "";
      //   apiSchemaFormat.agreementInfo.agreementName = "";
      //   apiSchemaFormat.agreementInfo.sponsorshipPercent = "";
      //   apiSchemaFormat.lineItems = [];

      //   apiSchemaFormat.totalAmount = 0;
      //   apiSchemaFormat.employerToPay = 0;
      //   apiSchemaFormat.customerToPay = 0;
      //   apiSchemaFormat.amountPaid = 0;

      //   apiSchemaFormat.openInfo.openedAt = "";
      //   apiSchemaFormat.openInfo.openedBy = "";
      //   apiSchemaFormat.openInfo.description = "";

      //   apiSchemaFormat.closedInfo.closedAt = "";
      //   apiSchemaFormat.closedInfo.closedBy = "";
      //   apiSchemaFormat.closedInfo.description = "";

      //   apiSchemaFormat.cancelInfo.cancelledAt = "";
      //   apiSchemaFormat.cancelInfo.cancelledBy = "";
      //   apiSchemaFormat.cancelInfo.cancelReason = "";
      //   apiSchemaFormat.cancelInfo.description = "";

      //   apiSchemaFormat.payments = [];
      //   apiSchemaFormat.supportedDocuments = [];
      //   apiSchemaFormat.orderType = medexOrder?.data?.ahllVisit?.orderType;
      //   apiSchemaFormat.status = "New Visit"; // MedexOrderStatus.OPEN;

      //   apiSchemaFormat.customPriceRemarks = "";

      //  // setTableItemData([]);
      //   //apiSchemaData.push(apiSchemaFormat)
      //   setApiSchemaData(apiSchemaFormat);
      //   console.log(
      //     apiSchemaFormat,
      //     apiSchemaData,
      //     "apiSchemaFormat-apiSchemaData"
      //   );
      //   const callingPreference =
      //     await ahllbillingPrefernceService.getPreferences();
      //   callingPreference?.data?.preferences?.map((res) => {
      //     if (res?.preferenceType === "BILLING") {
      //       let getDiscStatus =
      //         res?.preferenceInfo?.isDiscountEnabled &&
      //         medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT
      //           ? true
      //           : false;
      //       setGetDiscountStatus(getDiscStatus ? true : false);
      //       console.log(
      //         getDiscStatus,
      //         res?.preferenceInfo?.isDiscountEnabled &&
      //           medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT,
      //         "disc status"
      //       );
      //     }
      //   });
      // }

    } catch (error: any) {
      console.log(error.message);
    }
  };

  console.log(apiSchemaData, "api schema data first in custom approval");
  console.log(getDiscountStatus, "is discount enabled");
  //====================================Create order ===============================
  const CreateOrdersData = () => {
    let openDate = moment(new Date()).unix();
    apiSchemaData.openInfo.openedAt = openDate;
    apiSchemaData.orderType = MedexOrderType.CUSTOM;
    apiSchemaData.status = MedexOrderStatus.CUSTOM_APPROVAL_IN_PROGRESS;
    apiSchemaData.lineItems = tableItemData;
    setApiSchemaData(apiSchemaData);

    console.log(apiSchemaData, "api schema in create order");
    AHLLBilling.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.orderId = res?.data?.orderId;
        console.log(apiSchemaData.orderId, "apiSchemaData.orderId");
        localStorage.setItem("orderId", apiSchemaData.orderId);
        if (estimateRoutingStatus) {
          router.push({
            pathname: "/print/estimatePdf",
            query: { orderId: res?.data?.orderId, authToken: exchangeToken },
          });
        }
        if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
        } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
          // alert("Updated successfully");
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./openBill");
        } else if (apiSchemaData?.status == "finalized") {
          // alert("Updated successfully");
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./openBill");
        }
      } else {
        // alert("something went wrong");
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    });
  };

  //=====================================update order by orderId===============================
  let paidAmount = apiSchemaData?.payments
    ? apiSchemaData?.payments?.reduce(function (accumulator: any, item: any) {
        return Number(accumulator) + Number(item?.paymentAmount);
      }, 0)
    : 0;

  // let dueAmount =
  //   apiSchemaData?.totalAmount -
  //     apiSchemaData?.employerToPay -
  //     (paidAmount ? paidAmount : 0) / 100 -
  //     tableItemData?.reduce(function (accumulator: any, item: any) {
  //       return item?.isCancelled
  //         ? Number(accumulator) +
  //             Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
  //         : Number(accumulator) + Number(0);
  //     }, 0) >
  //   0
  //     ? apiSchemaData?.totalAmount -
  //       apiSchemaData?.employerToPay -
  //       (paidAmount ? paidAmount : 0) / 100 -
  //       tableItemData.reduce(function (accumulator: any, item: any) {
  //         return item?.isCancelled
  //           ? Number(accumulator) +
  //               Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
  //           : Number(accumulator) + Number(0);
  //       }, 0)
  //     : 0;

  let cancelledAmount = tableItemData?.reduce(function (
    accumulator: any,
    item: any
  ) {
    return item?.status === LineItemStatus.cancel_requested
      ? Number(accumulator) + Number(item?.netValue)
      : Number(accumulator) + Number(0);
  },
  0);

  const dueAmount =
    tableItemData?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator) + Number(item?.totalAfterDiscount);
    }, 0) -
    Number(paidAmount) / 100 -
    cancelledAmount;

  const paymentOrderCreate = {
    clientId: apiSchemaData?.clientId,
    facilityInfo: apiSchemaData?.facilityInfo,
    medexOrderId: apiSchemaData?.orderId,
    merchantId: process.env.NEXT_PUBLIC_MERCHANT_ID, //"GPuff1BvjdrgN8",
    lineItems: tableItemData,
    redirectUrl: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/paymentsuccess`,
    referenceId: apiSchemaData?.customerInfo?.appUserId,
    extraInfo: partialAmount
      ? partialAmount * 100
      : dueAmount > 0
      ? Math.round(dueAmount) * 100
      : 0,
    finalAmount: partialAmount
      ? partialAmount * 100
      : dueAmount > 0
      ? Math.round(dueAmount) * 100
      : 0,
  };

  const updateOpenOrder = () => {
    // alert("calling update function")
    AHLLBilling.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.orderId = res?.data?.orderId;
        if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
        } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
        } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
          // alert("Updated successfully");
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./openBill");
        } else if (apiSchemaData?.status == "finalized") {
          // alert("Updated successfully");
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./openBill");
        }
        if (estimateRoutingStatus) {
          router.push({
            pathname: "/print/estimatePdf",
            query: { orderId: res?.data?.orderId, authToken: exchangeToken },
          });
        }
      } else {
        // alert("something went wrong");
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    });
  };

  const UpdateOrdersData = () => {
    AHLLBilling.updateOrdersData(apiSchemaData, apiSchemaData.orderId).then(
      (res) => {
        if (res?.data?.status == "Success") {
          if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
          } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
          } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
            // alert("Updated successfully");
            setTitleDatavalue("Updated Successfully");
            setOpen(true);
            router.push("./cancelledBill");
          } else if (apiSchemaData?.status == "finalized") {
            // alert("Updated successfully");
            setTitleDatavalue("Updated Successfully");
            setOpen(true);
            router.push("./finalisedBill");
          }
        } else {
          // alert("something went wrong");
          setTitleDatavalue("something went wrong");
          setOpen(true);
        }
      }
    );
  };

  const createPaymentOrder = async () => {
    let openDate = moment(new Date()).unix();
    if (queryId) {
      apiSchemaData.openInfo.openedAt = openDate;
      apiSchemaData.status = MedexOrderStatus.OPEN;
      apiSchemaData.orderType = MedexOrderType.CUSTOM;
      apiSchemaData.lineItems = tableItemData;
      setApiSchemaData(apiSchemaData);
      AHLLBilling.createOrdersData(apiSchemaData).then((res) => {
        paymentOrderCreate.medexOrderId = res?.data?.orderId;
        let paymetOrder = paymentOrderCreate;
        paymetOrder.medexOrderId = res?.data?.orderId;
        // AHLLBilling.paymentCheckoutCreate(paymentOrderCreate).then((res) => {
        //   if (res?.data?.checkoutId) {
        //     let razorpayLink = AHLLBilling.connectRazorpaygateway(
        //       res?.data?.checkoutId,
        //       apiSchemaData?.customerInfo?.phone,
        //       apiSchemaData?.customerInfo?.email,
        //       apiSchemaData?.customerInfo?.appUserId
        //     );
        //     router.push(razorpayLink);
        //   }
        // });
      });
    } else {
      // AHLLBilling.paymentCheckoutCreate(paymentOrderCreate).then((res) => {
      //   if (res?.data?.checkoutId) {
      //     let razorpayLink = AHLLBilling.connectRazorpaygateway(
      //       res?.data?.checkoutId,
      //       apiSchemaData?.customerInfo?.phone,
      //       apiSchemaData?.customerInfo?.email,
      //       apiSchemaData?.customerInfo?.appUserId
      //     );
      //     router.push(razorpayLink);
      //   }
      // });
    }
  };

  //=====================================update order ===================
  const updateOrderDetails = () => {
    if (apiSchemaData?.status === MedexOrderStatus.NEW) {
      apiSchemaData.status = MedexOrderStatus.OPEN;
    }

    if (apiSchemaData.status === MedexOrderStatus.OPEN) {
      if (router?.query?.visitId) {
        CreateOrdersData();
        if (!estimateRoutingStatus) {
          setTitleDatavalue("Created Successfully");
          setOpen(true);
        }
      } else {
        // UpdateOrdersData();
        updateOpenOrder();
        // alert("Updated successfully");
        if (!estimateRoutingStatus) {
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
        }
      }
      // setTitleDatavalue("Updated Successfully");
      // setOpen(true);

      // router.push("./openBill");
    }
    if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
      UpdateOrdersData();
      // alert("Updated successfully");
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      router.push("./openBill");
    }
    if (apiSchemaData?.status == "finalized") {
      UpdateOrdersData();
      // alert("Updated successfully");
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      router.push("./openBill");
    }
    if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
      createPaymentOrder();
      // alert("Updated successfully");
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      //router.push("./openBill");
    }
  };

  const updateHandler = async () => {
    let count = 0;
    apiSchemaData.lineItems = tableItemData;
    console.log(apiSchemaData, "apiSchemaData in update handler");
    if (
      apiSchemaData?.status == MedexOrderStatus.CANCELLED &&
      cancelReason == ""
    ) {
      setAlertMessageStatus(true);
      setAlertMessage("Please say the reason for cancel");
      return;
    }

    // if (queryId && apiSchemaData?.totalAmount === 0) {
    //   alert("bill amount cant be zero");
    //   return;
    // }
    if (tableItemData !== null && tableItemData?.length === 0) {
      setAlertMessageStatus(true);
      setAlertMessage("Please add Services against the order ...!");
      return;
    }
    if (tableItemData === null) {
      setAlertMessageStatus(true);
      setAlertMessage("Please add Services against the order ...!");
      return;
    }
    tableItemData.forEach((item) => {
      if (item?.unitPrice === 0) {
        count++;
      }
    });
    if (count > 0) {
      setAlertMessageStatus(true);
      setAlertMessage("Please add price to item");
      return;
    }
    updateOrderDetails();
  };

  const EstimateHandler = () => {
    estimateRoutingStatus = true;
    /*
    if (apiSchemaData.status == "cancelled" && cancelReason == "") {
      alert("Please say the reason for cancel");
      return;
    }

    if (tableItemData !== null && tableItemData.length === 0) {
      alert("Please add Service(s) against the order ...!");
      return;
    }
    if (tableItemData === null) {
      alert("Please add Service(s) against the order ...!");
      return;
    }
    if (apiSchemaData?.status === MedexOrderStatus.NEW) {
      apiSchemaData.status = "open";
    }

    if (apiSchemaData.status === "open") {
      if (router?.query?.visitId) {
        CreateOrdersData();
      } else {
        updateOpenOrder();
      }
    }
    */
    updateHandler();
  };

  const partialPayHandler = async () => {
    if (apiSchemaData?.totalAmount >= partialAmount) {
      if (!tableItemData.length) {
        setAlertMessageStatus(true);
        setAlertMessage("Please add services against the order ...!");
      } else {
        setLoading(true);
        createPaymentOrder();
      }
    } else {
      setAlertMessageStatus(true);
      setAlertMessage("paid amount is greater then total amount...!");
    }
  };
  const partialAmountChange = async (e: any) => {
    setpartialAmount(e.target.value);
  };
  const canceRefund = () => {
    Router.push({
      pathname: "creditNote",
      query: { orderId },
    });
  };

  useEffect(() => {
    getData();
    setApiSchemaData(apiSchemaFormat);
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);
  useEffect(() => {
    setMappedItems(apiSchemaData?.lineItems);
    setTableItemData(apiSchemaData?.lineItems);
  }, [apiSchemaData]);

  const onItemSelected = async (items: any) => {
    items.skuPrice = 0;
    let compareId: any;
    console.log("items1223", items);
    console.log("items in addfilter", items);
    let indx = 0;
    let itemStatus: boolean = false;
    tableItemData
      ? tableItemData.map((res: any, idx: any) => {
          compareId = res?.itemId;
          if (
            res?.itemId === items?.itemInfo?.itemId &&
            res?.rateCardId === items?.rateCardId &&
            apiSchemaData?.orderType === MedexOrderType.RETAIL
          ) {
            itemStatus = true;
            setAlertMessageStatus(true);
            setAlertMessage("Are you sure want to Add Another Item");
            tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
          } else if (
            res?.itemId === items?.itemInfo?.itemId &&
            apiSchemaData?.orderType !== MedexOrderType.RETAIL
          ) {
            itemStatus = true;
            setAlertMessageStatus(true);
            setAlertMessage("Are you sure want to Add Another Item");
            tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
          } else if (
            res?.itemId === items?.skuId &&
            apiSchemaData?.orderType === MedexOrderType.CUSTOM
          ) {
            itemStatus = true;
            setAlertMessageStatus(true);
            setAlertMessage("Are you sure want to Add Another Item");
            tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
          }
        })
      : null;

    if (!itemStatus) {
      const group: any = {
        groupId: items?.skuGroup?.skuGroupId
          ? items?.skuGroup?.skuGroupId
          : items?.itemInfo?.group?.groupId,
        groupName: items?.skuGroup?.skuGroupName
          ? items?.skuGroup?.skuGroupName
          : items?.itemInfo?.group?.groupName,
      };

      const subGroup = {
        subGroupId: items?.skuSubGroup?.skuSubGroupId
          ? items?.skuSubGroup?.skuSubGroupId
          : items?.itemInfo?.subGroup?.subGroupId,
        subGroupName: items?.skuSubGroup?.skuSubGroupName
          ? items?.skuSubGroup?.skuSubGroupName
          : items?.itemInfo?.subGroup?.subGroupName,
      };

      const discountInfo = {
        isDiscountApplicable: items?.discountInfo?.isDiscountApplicable,
        discountType: items?.discountInfo?.discountType,
        maxDiscountCap: items?.discountInfo?.maxDiscountCap,
      };
      const targetFacilityInfo = {
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      };
      let lineItem = {
        rateCardId: items?.rateCardId,
        rateCardName: items?.rateCardName,
        itemId: items?.skuId ? items?.skuId : items?.itemInfo?.itemId,
        itemName: items?.skuName ? items?.skuName : items?.itemInfo?.itemName,
        itemCode: items?.skuCode ? items?.skuCode : items?.itemInfo?.itemCode,
        itemDescription: items?.skuDescription
          ? items?.skuDescription
          : items?.itemInfo?.itemDescription,
        itemType: items?.skuType ? items?.skuType : items?.itemInfo?.itemType,
        inclusions: items?.inclusions ? items?.inclusions : [],
        unitPrice:
          // items?.skuPrice === 0 || items?.skuPrice
          //   ? items?.skuPrice
          //   : items?.itemInfo?.itemPrice,
          items?.itemInfo?.itemPrice &&
          apiSchemaData?.orderType !== MedexOrderType.CUSTOM
            ? items?.itemInfo?.itemPrice
            : items?.skuPrice,
        quantity: items?.skuQuantity ? items?.itemInfo?.itemQuantity : 1,
        price:
          items?.skuPrice * (items?.quantity ? items?.quantity : 1)
            ? items?.skuPrice * (items?.quantity ? items?.quantity : 1)
            : items?.itemInfo?.itemPrice *
              (items?.itemInfo?.quantity ? items?.itemInfo?.quantity : 1),
        taxInfo: items?.itemInfo?.taxGroup?.taxGroupId
          ? items?.itemInfo?.taxGroup?.taxGroupId
          : items?.taxGroup?.taxGroupId,
        group: group,
        subGroup: subGroup,
        discountInfo: discountInfo,
        targetFacilityInfo: targetFacilityInfo,
        remarks: "",
        isCancelled: false,
      };

      //   itemId: items?.skuId,
      //   itemName: items?.skuName,
      //   itemCode: items?.skuCode,
      //   itemDescription: items?.skuDescription,
      //   itemType: items?.skuType,
      //   inclusions: items?.inclusions ? items?.inclusions : [],
      //   status: "", // will be added in fulfillments
      //   statusLog: [], // will be added in fulfillments
      //   unitPrice: items?.skuPrice,
      //   quantity: items?.skuQuantity
      //     ? items?.skuQuantity
      //     : 1,
      //   price:
      //     items?.skuPrice *
      //     (items?.quantity ? items?.quantity : 1),
      //   group: {
      //     groupId: items?.skuGroup?.skuGroupId,
      //     groupName: items?.skuGroup?.skuGroupName,
      //   },
      //   subGroup: {
      //     subGroupId: items?.skuSubGroup?.skuSubGroupId,
      //     subGroupName: items?.skuSubGroup?.skuSubGroupName,
      //   },
      //   remarks: "string",
      // };

      apiSchemaData.rateCardInfo.rateCardName = items?.rateCardName;
      apiSchemaData.rateCardInfo.rateCardId = items?.rateCardId;
      setApiSchemaData(apiSchemaData);

      console.log(lineItem, "line items data in custom");
      tableItemData.push(lineItem);
    }
    setTableItemData([...tableItemData]);
    console.log(tableItemData, "tableItemData while adding");
    return tableItemData;
  };
  console.log(apiSchemaData, "asdhakjhdkahsdhajksd");

  return (
    <>
      <div className="flex flex-col max-h-[47rem] pb-10 overflow-y-auto">
        <div>
          <DailogBox
            open={open}
            setOpen={setOpen}
            titleDataValue={titleDataValue}
          />
        </div>
        <div>
          {alertMessageStatus ? (
            <AlertMesseages
              open={alertMessageStatus}
              setOpen={setAlertMessageStatus}
              message={alertMessage}
            />
          ) : null}
        </div>
        <div className="flex">
          <CustomApprovalAction
            ApiData={apiSchemaData}
            updateHandler={updateHandler}
            EstimateHandler={EstimateHandler}
            partialAmountChange={partialAmountChange}
            canceRefund={canceRefund}
            partialPayHandler={partialPayHandler}
            hidecancel={hidecancel}
            setHideCancel={setHideCancel}
            tableItemData={tableItemData}
            setApiSchemaData={setApiSchemaData}
            approveCustomOrder={approveCustomOrder}
            onClickRejectionHandler={onClickRejectionHandler}
            rejectRemarks={rejectRemarks}
            setRejectRemarks={setRejectRemarks}
            showRejectModal={showRejectModal}
            setShowRejectModal={setShowRejectModal}
          />
          {loading ? <Loader loading={loading} /> : null}
        </div>
        <div>
          <BillCustomerInfo customerDetails={apiSchemaData} />
        </div>
        <div>
          <Reffered
            ApiData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
          />
        </div>
        {apiSchemaData?.employerInfo?.employerId === null ||
            apiSchemaData?.employerInfo?.employerId === undefined ||
            apiSchemaData?.employerInfo?.employerId === "" ? null : (
            <BillSponsorInfo sponsorInfo={apiSchemaData?.employerInfo} />
          )}
        <div>
          <CustomPriceRemarks
            ApiData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
          />
        </div>
        <div>
          {/* <CustomItemsList
          ApiData={apiSchemaData}
          setApiSchemaData={setApiSchemaData}
          setTableItemData={setTableItemData}
          tableItemData={tableItemData}
          setHideCancel={setHideCancel}
          hidecancel={hidecancel}
          mappedItems={mappedItems}
          setMappedItems={setMappedItems}
          updateHandler={updateHandler}
          cancelledItems={cancelledItems}
          setCancelledItems={setCancelledItems}
          /> */}
          <ItemsList
            ApiData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
            setTableItemData={setTableItemData}
            tableItemData={tableItemData}
            setHideCancel={setHideCancel}
            hidecancel={hidecancel}
            mappedItems={mappedItems}
            setMappedItems={setMappedItems}
            updateHandler={updateHandler}
            cancelledItems={cancelledItems}
            setCancelledItems={setCancelledItems}
          />
        </div>
        <div>
          <BillTotal
            apiSchemaData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
            tableItemData={tableItemData}
            hidecancel={hidecancel}
            ApiData={apiSchemaData}
            mappedItems={mappedItems}
            isDiscountEnabled={getDiscountStatus}
            setCheckoutHide={setCheckoutHide}
            totalRefundableAmount={totalRefundableAmount}
            setTotalRefundableAmount={setTotalRefundableAmount}
            totalRefundedAmount = {totalRefundedAmount}
            setTotalRefundedAmount = {setTotalRefundedAmount}
          />
        </div>

        <div>
          {alertMessageStatus ? (
            <AlertMesseages
              open={alertMessageStatus}
              setOpen={setAlertMessageStatus}
              message={alertMessage}
            />
          ) : null}
        </div>
      </div>
    </>
  );
};
export default CustomApproval;
