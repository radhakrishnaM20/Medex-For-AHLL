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
import creditNoteService from "../../services/creditNote.service";
import { useAppSelector } from "../../redux/hooks";
import { dateHandlerfunction } from "./ReUsableFunctions";
import ahllbillingPrefernceService from "../../services/preferenceService";
import { DiscountType } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import Router from "next/router";

import Reffered from "./Reffered";
import TransactionHistory from "./TransactionHistory";
import {
  EstimationInvoicePdf,
  EstimationInvoice,
} from "../InvoiceTemplates/templates";

import BillRetail from "./BillRetail";
import BillCoorporate from "./BillCoorporate";
import {
  MedexOrderStatus,
  MedexOrderType,
  LineItemStatus,
} from "../../models/MedexOrder";
import BillAddItem, { SearchItemFrom } from "./BillAddItem";
import BillActionCenter from "./BillActionCenter";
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
import DownloadPopupEstimate from "../Utility/DownloadPopupEstimate";
import CreditNotePopup from "../Utility/CreditNotePopup";
import BillSponsorInfo from "./BillSponsorInfo";
import { lineItemsSchema } from "../../schemaFiles/orderLineItems";

const initialValues = {
  clientType: "",
  refundMode: "",
  accountName: "",
  accountNo: "",
  ifsc: "",
};

const ViewCustomPage = () => {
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
  const [checkoutHide, setCheckoutHide] = useState(false);
  const [apiSchemaData, setApiSchemaData] = useState(apiSchemaFormat);
  const [creditAt, setCreditAt] = useState(initialValues);
  const [showModal, setShowModal] = useState(false);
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
  const [showEstimatePopup, setShowEstimatePopup] = useState(false);
  const [creditNotePopup, setCreditNotePopup] = useState(false);
  const [creditNoteId, setCreditNoteId] = useState<any>();
  const [totalAmount, setTotalAmoiunt] = useState(0);
  const [estimateOrderId, setEstimateOrderId] = useState("");
  const [totalRefundableAmount, setTotalRefundableAmount] = useState(0);

  let estimateRoutingStatus = false;

  var creditNoteID;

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
        apiSchemaData.changelog = medexOrder?.changelog;
        (apiSchemaFormat.orderDisplayId = medexOrder?.orderDisplayId),
          (apiSchemaFormat.orderId = medexOrder?.orderId);
        apiSchemaFormat.status = medexOrder?.status;
        apiSchemaFormat.checkoutId = medexOrder?.checkoutId;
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
        apiSchemaFormat.customerInfo.age = medexOrder?.customerInfo?.age;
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

        apiSchemaFormat.employerInfo =
          medexOrder?.data?.ahllVisit?.employerInfo;

        // apiSchemaFormat.employerInfo.employerId =
        //   medexOrder?.employerInfo?.employerId;
        // apiSchemaFormat.employerInfo.employerName =
        //   medexOrder?.employerInfo?.employerName;
        // apiSchemaFormat.employerInfo.employeeIdentityDocuments =
        //   medexOrder?.employerInfo?.employeeIdentityDocuments; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
        // apiSchemaFormat.employerInfo.employerAddress =
        //   medexOrder?.employerInfo?.employerAddress;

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

        setTableItemData(medexOrder?.lineItems);
        //apiSchemaData.push(apiSchemaFormat)
        setApiSchemaData(apiSchemaFormat);
        console.log(
          apiSchemaFormat,
          medexOrder,
          "apiSchemaFormat order in order id func"
        );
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
      }
      console.log(amountPaid, "amount paid variable");
      if (queryId) {
        vistId = queryId;
        const medexOrder = await AHLLBilling.getPDetailsByVisit(
          queryId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );
        //**************** Date Handler Function From reUsble Function Component starts  ******************/
        const dateHandler = await dateHandlerfunction(medexOrder?.data.orders);
        console.log(medexOrder?.data?.ahllVisit, "medexOrder for visit");

        if (
          medexOrder?.data?.ahllVisit?.preferenceInfo &&
          medexOrder?.data?.ahllVisit?.preferenceInfo
            ?.isRegistrationFeeRequired === true
        ) {
          let regLineItems = {
            rateCardInfo: {
              rateCardId: "",
              rateCardName: "",
            },
            discountInfo: {
              discount: 0,
              discountType: "",
              isDiscountApplicable: "",
            },
            taxAmount: 0,
            netValue:
              medexOrder?.data?.ahllVisit?.preferenceInfo?.registrationFee,
            itemId: "",
            itemName:
              medexOrder?.data?.ahllVisit?.preferenceInfo?.preferenceType,
            itemCode: "",
            itemDescription: "",
            itemType:
              medexOrder?.data?.ahllVisit?.preferenceInfo?.preferenceType,
            status: "",
            inclusions: "",
            unitPrice:
              medexOrder?.data?.ahllVisit?.preferenceInfo?.registrationFee,
            price: medexOrder?.data?.ahllVisit?.preferenceInfo?.registrationFee,
            quantity: 1,
          };
          console.log(regLineItems, "RegLineItemsData");
          // console.log(medexOrder, "RegLineItemsData")

          tableItemData.push(regLineItems);
          setTableItemData([...tableItemData]);
        }

        apiSchemaFormat.orderDisplayId = "";
        apiSchemaFormat.customerInfo.medexUid =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.medexUid;
        apiSchemaData.changelog = [];
        apiSchemaFormat.customerInfo.appUserId =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserId;
        apiSchemaFormat.customerInfo.appUserDisplayId =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserDisplayId;
        apiSchemaFormat.customerInfo.fullName =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.patientName;
        apiSchemaFormat.customerInfo.phone =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.mobileNo;
        apiSchemaFormat.customerInfo.email =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.emailId;
        apiSchemaFormat.customerInfo.age =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.age;
        apiSchemaFormat.customerInfo.gender =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.gender;
        apiSchemaFormat.customerInfo.address =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.address;

        apiSchemaFormat.rateCardInfo.rateCardId = "";
        apiSchemaFormat.rateCardInfo.rateCardName = "";

        apiSchemaFormat.referralInfo.referrerId = "";
        apiSchemaFormat.referralInfo.referrerType = "";
        apiSchemaFormat.referralInfo.referrerName = "";
        apiSchemaFormat.referralInfo.referrerNameId = "";

        apiSchemaFormat.employerInfo =
          medexOrder?.data?.ahllVisit?.employerInfo;

        // apiSchemaFormat.employerInfo.employerId =
        //   medexOrder?.data?.ahllVisit?.employerInfo?.employerId;
        // apiSchemaFormat.employerInfo.employerName =
        //   medexOrder?.data?.ahllVisit?.employerInfo?.employerName;
        // apiSchemaFormat.employerInfo.employeeIdentityDocuments =
        //   medexOrder?.data?.ahllVisit?.employerInfo?.employeeIdentityDocuments; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
        // apiSchemaFormat.employerInfo.employerAddress =
        //   medexOrder?.data?.ahllVisit?.employerInfo?.employerAddress;

        apiSchemaFormat.agreementInfo.agreementId = "";
        apiSchemaFormat.agreementInfo.agreementName = "";
        apiSchemaFormat.agreementInfo.sponsorshipPercent = "";
        apiSchemaFormat.lineItems = [];

        apiSchemaFormat.totalAmount = 0;
        apiSchemaFormat.employerToPay = 0;
        apiSchemaFormat.customerToPay = 0;
        apiSchemaFormat.amountPaid = 0;

        apiSchemaFormat.openInfo.openedAt = "";
        apiSchemaFormat.openInfo.openedBy = "";
        apiSchemaFormat.openInfo.description = "";

        apiSchemaFormat.closedInfo.closedAt = "";
        apiSchemaFormat.closedInfo.closedBy = "";
        apiSchemaFormat.closedInfo.description = "";

        apiSchemaFormat.cancelInfo.cancelledAt = "";
        apiSchemaFormat.cancelInfo.cancelledBy = "";
        apiSchemaFormat.cancelInfo.cancelReason = "";
        apiSchemaFormat.cancelInfo.description = "";

        apiSchemaFormat.payments = [];
        apiSchemaFormat.supportedDocuments = [];
        apiSchemaFormat.orderType = medexOrder?.data?.ahllVisit?.orderType;
        apiSchemaFormat.status = "New Visit"; // MedexOrderStatus.OPEN;

        // setTableItemData([]);
        //apiSchemaData.push(apiSchemaFormat)
        setApiSchemaData(apiSchemaFormat);
        console.log(
          apiSchemaFormat,
          apiSchemaData,
          "apiSchemaFormat-apiSchemaData"
        );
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
            console.log(
              getDiscStatus,
              res?.preferenceInfo?.isDiscountEnabled &&
                medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT,
              "disc status"
            );
          }
        });
      }
      console.log("calling preference");
      getCreditNoteByPatientId();
    } catch (error: any) {
      console.log(error.message);
    }
  };

  console.log(apiSchemaData, "api schema data first");
  console.log(getDiscountStatus, "is discount enabled");

  // const getCreditNoteByPatientId = async () => {
  //   console.log(loggedInUser, "loggedinUser in po");
  //   console.log("first");
  //   const creditnote = await creditNoteService.getCreditnoteByPatientId(
  //     loggedInUser?.decodedTokenInfo?.facility?.facilityId,
  //     apiSchemaData?.customerInfo?.appUserId
  //   );
  //   console.log(creditnote,"credite note first");

  //   creditnote?.data?.CreditNote?.map((creditNoteData: any) => {
  //     if (router?.query?.orderId === creditNoteData?.orderId) {
  //       console.log(creditNoteData, "creditNoteData");
  //       setCreditNoteId(creditNoteData?.creditNoteId);
  //     }
  //     creditNoteID = creditNoteData?.creditNoteId;

  //     console.log("1cn",creditNoteID);
  //     console.log("cn",creditNoteData);
  //   });
  //   //setCreditNotePopup(true);
  //  console.log("2cn",creditNoteID);

  // };
  // console.log("3cn",creditNoteID);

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
        setEstimateOrderId(res?.data?.orderId);
        //localStorage.setItem("orderId", apiSchemaData.orderId);
        if (estimateRoutingStatus) {
          setShowEstimatePopup(true);
          // router.push({
          //   pathname: "/print/estimatePdf",
          //   query: { orderId: res?.data?.orderId, authToken: exchangeToken },
          // });
        }
        if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
        } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
          alert("Updated successfully");
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./openBill");
        } else if (apiSchemaData?.status == "finalized") {
          alert("Updated successfully");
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

  let cancelledAmount = tableItemData?.reduce(function (
    accumulator: any,
    item: any
  ) {
    return item?.status === LineItemStatus.cancel_requested ||
      item?.status === LineItemStatus.CANCELLED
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
  const objPackageList: any = [];
  tableItemData?.map((items: any) => {
    const packageschema = {
      itemId: items?.itemId,
      itemName: items?.itemName,
      unitPrice: items?.unitPrice,
      quantity: items?.quantity,
    };
    objPackageList.push(packageschema);
  });

  const paymentOrderCreate = {
    clientId: apiSchemaData?.clientId,
    facilityInfo: apiSchemaData?.facilityInfo,
    orderRefId: apiSchemaData?.orderId ? apiSchemaData?.orderId : "",
    lineItems: tableItemData, //objPackageList,
    successCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/viewCustomPage?orderId=${apiSchemaData?.orderId}`,
    failureCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/viewCustomPage?orderId=${apiSchemaData?.orderId}`,
    webhookUrl: AHLLBilling.ordersWebhookURL(),
    customerInfo: {
      customerId: apiSchemaData?.customerInfo?.appUserId,
      firstName:
        apiSchemaData?.customerInfo?.fullName?.split(" ").length > 0
          ? apiSchemaData?.customerInfo?.fullName?.split(" ")[0]
          : apiSchemaData?.customerInfo?.fullName,
      lastName:
        apiSchemaData?.customerInfo?.fullName?.split(" ").length > 1
          ? apiSchemaData?.customerInfo?.fullName?.split(" ")[1]
          : apiSchemaData?.customerInfo?.fullName,
      email: apiSchemaData?.customerInfo?.email,
      phoneNumber: apiSchemaData?.customerInfo?.phone,
    },
    checkoutAmount: tableItemData?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return Number(accumulator) + Number(item?.totalAfterDiscount * 100);
    },
    0),
    checkoutStatus: "initiated",
    isAllowPartialPayment: true,
    totalDisocuntAmount: tableItemData?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return Number(accumulator) + Number(item?.totalAfterDiscount);
    },
    0),
    totalGstAmount: tableItemData?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return Number(accumulator) + Number(item?.taxAmount);
    },
    0),
  };
  console.log(paymentOrderCreate, apiSchemaData, `paymentOrderCreate`);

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
          setEstimateOrderId(res?.data?.orderId);
          // setShowPopupEstimate(true)
          setShowEstimatePopup(true);
          console.log("jncjd");
          // router.push({
          //   pathname: "/print/estimatePdf",
          //   query: { orderId: res?.data?.orderId, authToken: exchangeToken },
          // });
          //window.open(`/print/estimatePdf?orderId=${res?.data?.orderId}`)
          window.close();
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
      apiSchemaData.orderType = MedexOrderType.CORPORATE_AGREEMENT;
      apiSchemaData.lineItems = tableItemData;
      apiSchemaData.customerToPay =
        apiSchemaData?.totalAmount - apiSchemaData?.employerToPay;
      setApiSchemaData(apiSchemaData);

      AHLLBilling.createOrdersData(apiSchemaData).then((res) => {
        let orderId = res?.data?.orderId;
        paymentOrderCreate.orderRefId = orderId;
        (paymentOrderCreate.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/viewCustomPage?orderId=${apiSchemaData?.orderId}`),
          (paymentOrderCreate.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/viewCustomPage?orderId=${apiSchemaData?.orderId}`),
          (paymentOrderCreate.checkoutAmount =
            apiSchemaData.totalAfterDiscount * 100);
        console.log(apiSchemaData?.checkoutId, "checkoutId ");
        console.log(paymentOrderCreate, "paymentOrderCreate");
        if (!apiSchemaData?.checkoutId) {
          AHLLBilling.paymentCheckoutCreate(paymentOrderCreate).then((res) => {
            if (res?.data?.status === "Success") {
              console.log(res, "OrderCreate res");

              apiSchemaData.checkoutId = res?.data?.checkoutId;

              AHLLBilling.updateCheckoutIdByOrderId(
                orderId,
                apiSchemaData.checkoutId
              )
                .then((res) => {
                  if (res?.data?.status === "Success") {
                    apiSchemaData.checkoutId = res?.data?.checkoutId;
                    let razorpayLink = AHLLBilling.connectRazorpaygateway(
                      apiSchemaData?.checkoutId,
                      apiSchemaData?.customerInfo?.phone,
                      apiSchemaData?.customerInfo?.email,
                      apiSchemaData?.customerInfo?.appUserId
                    );
                    router.push(razorpayLink);
                  }
                })
                .catch((err) => {
                  console.log(err);
                });
            }
          });
        }
      });
    } else {
      if (!apiSchemaData?.checkoutId) {
        console.log(paymentOrderCreate, "paymentOrderCreate123");
        AHLLBilling.paymentCheckoutCreate(paymentOrderCreate).then((res) => {
          if (res?.data?.status === "Success") {
            console.log(res, "OrderCreate res");
            apiSchemaData.checkoutId = res?.data?.checkoutId;

            AHLLBilling.updateCheckoutIdByOrderId(
              apiSchemaData?.orderId,
              apiSchemaData?.checkoutId
            )
              .then((res) => {
                if (res?.data?.status === "Success") {
                  console.log(res, `updateCheckoutIdByOrderId`);
                  apiSchemaData.checkoutId = res?.data?.order?.checkoutId;
                  let razorpayLink = AHLLBilling.connectRazorpaygateway(
                    apiSchemaData?.checkoutId,
                    apiSchemaData?.customerInfo?.phone,
                    apiSchemaData?.customerInfo?.email,
                    apiSchemaData?.customerInfo?.appUserId
                  );
                  router.push(razorpayLink);
                }
              })
              .catch((err) => {
                console.log(err);
              });
          }
        });
      } else {
        let razorpayLink = AHLLBilling.connectRazorpaygateway(
          apiSchemaData?.checkoutId,
          apiSchemaData?.customerInfo?.phone,
          apiSchemaData?.customerInfo?.email,
          apiSchemaData?.customerInfo?.appUserId
        );
        router.push(razorpayLink);
      }
    }
  };
  //=====================================update order ===================
  const updateOrderDetails = () => {
    if (apiSchemaData?.status === MedexOrderStatus.NEW) {
      apiSchemaData.status = MedexOrderStatus.OPEN;
    }

    if (
      apiSchemaData.status === MedexOrderStatus.OPEN ||
      apiSchemaData.status === MedexOrderStatus.PENDING
    ) {
      if (router?.query?.visitId) {
        CreateOrdersData();
        if (!estimateRoutingStatus) {
          setTitleDatavalue("Created Successfully");
          setOpen(true);
          router.push(
            `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/viewCustomPage?orderId=${apiSchemaData?.orderId}`
          );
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
    // console.log(apiSchemaData, "ApischemaData");
    // window.open(`localhost:3000/print/creditNote?${apiSchemaData?.orderId}`);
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
  console.log(apiSchemaData, "SchemaData hakshkda");

  const getCreditNoteByPatientId = async () => {
    console.log(loggedInUser, "loggedinUser in po");
    console.log("first");
    const creditnote = await creditNoteService.getCreditnoteByPatientId(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      apiSchemaData?.customerInfo?.appUserId
    );
    console.log(creditnote, "credite note first");

    creditnote?.data?.CreditNote?.map((creditNoteData: any) => {
      if (router?.query?.orderId === creditNoteData?.orderId) {
        console.log(creditNoteData, "creditNoteData");
        setCreditNoteId(creditNoteData?.creditNoteId);
      }
      creditNoteID = creditNoteData?.creditNoteId;

      console.log("1cn", creditNoteID);
      console.log("cn", creditNoteData);
    });
    //setCreditNotePopup(true);
    console.log("2cn", creditNoteID);
  };
  console.log("3cn", creditNoteID);

  const canceRefund = () => {
    //let orderId = apiSchemaData?.orderId;
    setCreditNotePopup(true);
    console.log("printcreditnote");
    // Router.push({
    //   pathname: "creditNote",
    //   query: { orderId },
    // });
  };

  useEffect(() => {
    getData();
    setApiSchemaData(apiSchemaFormat);
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  const onItemSelected = async (items: any) => {
    items.skuPrice = 0;
    let compareId: any;
    console.log("items1223", items);
    let indx = 0;
    let itemStatus: boolean = false;
    tableItemData
      ? tableItemData.map((res: any, idx: any) => {
          compareId = res?.itemId;
          if (
            res?.itemId === items?.sku?.skuId &&
            res?.rateCardInfo?.rateCardId === items?.rateCardId &&
            apiSchemaData?.orderType === MedexOrderType.RETAIL
          ) {
            itemStatus = true;
            setAlertMessageStatus(true);
            setAlertMessage("Are you sure want to Add Another Item");
            tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
          } else if (
            res?.itemId === items?.sku?.skuId &&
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

      const discountApplicableInfo = {
        isDiscountApplicable: items?.sku?.discountInfo?.isDiscountApplicable,
        // discountType: items?.sku?.discountInfo?.discountType,
        // maxDiscountCap: items?.sku?.discountInfo?.maxDiscountCap,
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

      // lineItemsSchema.rateCardInfo.rateCardId = items?.rateCardId
      //   ? items?.rateCardId
      //   : items?.planId;
      // lineItemsSchema.rateCardInfo.rateCardName = items?.rateCardName
      //   ? items?.rateCardName
      //   : items?.planName;
      // lineItemsSchema.itemId = items?.skuId ? items?.skuId : items?.sku?.skuId;
      // lineItemsSchema.itemName = items?.skuName
      //   ? items?.skuName
      //   : items?.sku?.skuName
      //   ? items?.sku?.skuName
      //   : items?.doctorInfo?.doctorName;
      // lineItemsSchema.itemCode = items?.skuCode
      //   ? items?.skuCode
      //   : items?.sku?.skuCode;
      // lineItemsSchema.itemDescription = items?.skuDescription
      //   ? items?.skuDescription
      //   : items?.sku?.skuDescription;
      // lineItemsSchema.itemType = items?.skuType ? items?.skuType : "item";
      // lineItemsSchema.status = LineItemStatus.CREATED;
      // lineItemsSchema.inclusions = items?.inclusions ? items?.inclusions : [];
      // lineItemsSchema.unitPrice =
      //   items?.sku?.skuPrice ||
      //   (items?.newVisitTariff &&
      //     apiSchemaData?.orderType !== MedexOrderType.CUSTOM &&
      //     items?.visitCharge &&
      //     apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
      //     ? items?.sku?.skuPrice
      //       ? items?.sku?.skuPrice
      //       : items?.visitCharge
      //     : items?.skuPrice;
      // lineItemsSchema.quantity = items?.skuQuantity
      //   ? items?.sku?.itemQuantity
      //   : 1;
      // lineItemsSchema.price =
      //   items?.skuPrice * (items?.quantity ? items?.quantity : 1)
      //     ? items?.skuPrice * (items?.quantity ? items?.quantity : 1)
      //     : items?.sku?.skuPrice
      //     ? items?.sku?.skuPrice *
      //       (items?.sku?.quantity ? items?.sku?.quantity : 1)
      //     : items?.visitCharge * 1;
      // lineItemsSchema.group = group;
      // lineItemsSchema.subGroup = subGroup;
      // lineItemsSchema.taxGroupInfo.taxGroupId = items?.sku?.taxGroup?.taxGroupId
      //   ? items?.sku?.taxGroup?.taxGroupId
      //   : items?.taxGroup?.taxGroupId;
      // lineItemsSchema.taxGroupInfo.taxGroupName = items?.sku?.taxGroup
      //   ?.taxGroupName
      //   ? items?.sku?.taxGroup?.taxGroupName
      //   : items?.taxGroup?.taxGroupName;
      // lineItemsSchema.discountInfo = discountApplicableInfo;

      // lineItemsSchema.targetFacilityInfo = targetFacilityInfo;
      // lineItemsSchema.remarks = "";
      let lineItemsSchema = {
        rateCardInfo: {
          rateCardId: items?.rateCardId ? items?.rateCardId : items?.planId,
          rateCardName: items?.rateCardName
            ? items?.rateCardName
            : items?.planName,
        },

        itemId: items?.skuId ? items?.skuId : items?.sku?.skuId,
        itemName: items?.skuName
          ? items?.skuName
          : items?.sku?.skuName
          ? items?.sku?.skuName
          : items?.doctorInfo?.doctorName,
        itemCode: items?.skuCode ? items?.skuCode : items?.sku?.skuCode,
        itemDescription: items?.skuDescription
          ? items?.skuDescription
          : items?.sku?.skuDescription,
        itemType: items?.skuType ? items?.skuType : items?.sku?.skuType,
        status: LineItemStatus.CREATED,
        cancelRequestRaised: false,
        inclusions: items?.inclusions ? items?.inclusions : [],
        unitPrice:
          items?.sku?.skuPrice ||
          (items?.newVisitTariff &&
            apiSchemaData?.orderType !== MedexOrderType.CUSTOM &&
            items?.visitCharge &&
            apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
            ? items?.sku?.skuPrice
              ? items?.sku?.skuPrice
              : items?.visitCharge
            : items?.skuPrice,
        quantity: items?.skuQuantity ? items?.sku?.itemQuantity : 1,
        price:
          items?.skuPrice * (items?.quantity ? items?.quantity : 1)
            ? items?.skuPrice * (items?.quantity ? items?.quantity : 1)
            : items?.sku?.skuPrice
            ? items?.sku?.skuPrice *
              (items?.sku?.quantity ? items?.sku?.quantity : 1)
            : items?.visitCharge * 1,
        group: group,
        subGroup: subGroup,
        taxGroupInfo: {
          taxGroupId: items?.sku?.taxGroup?.taxGroupId
            ? items?.sku?.taxGroup?.taxGroupId
            : items?.taxGroup?.taxGroupId,
          taxGroupName: items?.sku?.taxGroup?.taxGroupName
            ? items?.sku?.taxGroup?.taxGroupName
            : items?.taxGroup?.taxGroupName,
        },

        discountInfo: discountApplicableInfo,
        targetFacilityInfo: targetFacilityInfo,
        remarks: "",
      };

      console.log("line item updated schema", lineItemsSchema);

      // let lineItem = {
      //   rateCardId: items?.rateCardId,
      //   rateCardName: items?.rateCardName,
      //   itemId: items?.skuId ? items?.skuId : items?.itemInfo?.itemId,
      //   itemName: items?.skuName ? items?.skuName : items?.itemInfo?.itemName,
      //   itemCode: items?.skuCode ? items?.skuCode : items?.itemInfo?.itemCode,
      //   itemDescription: items?.skuDescription
      //     ? items?.skuDescription
      //     : items?.itemInfo?.itemDescription,
      //   itemType: items?.skuType ? items?.skuType : items?.itemInfo?.itemType,
      //   inclusions: items?.inclusions ? items?.inclusions : [],
      //   unitPrice:
      //     // items?.skuPrice === 0 || items?.skuPrice
      //     //   ? items?.skuPrice
      //     //   : items?.itemInfo?.itemPrice,
      //     items?.itemInfo?.itemPrice &&
      //     apiSchemaData?.orderType !== MedexOrderType.CUSTOM
      //       ? items?.itemInfo?.itemPrice
      //       : items?.skuPrice,
      //   quantity: items?.skuQuantity ? items?.itemInfo?.itemQuantity : 1,
      //   price:
      //     items?.skuPrice * (items?.quantity ? items?.quantity : 1)
      //       ? items?.skuPrice * (items?.quantity ? items?.quantity : 1)
      //       : items?.itemInfo?.itemPrice *
      //         (items?.itemInfo?.quantity ? items?.itemInfo?.quantity : 1),
      //   taxInfo: items?.itemInfo?.taxGroup?.taxGroupId
      //     ? items?.itemInfo?.taxGroup?.taxGroupId
      //     : items?.taxGroup?.taxGroupId,
      //   group: group,
      //   subGroup: subGroup,
      //   discountInfo: discountInfo,
      //   targetFacilityInfo: targetFacilityInfo,
      //   remarks: "",
      //   isCancelled: false,
      // };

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

      // console.log(lineItem, "line items data in custom");
      tableItemData.push(lineItemsSchema);
    }
    setTableItemData([...tableItemData]);
    console.log(tableItemData, "tableItemData while adding");
    return tableItemData;
  };

  return (
    <>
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
      <div>
        <CreditNotePopup
          creditNoteID={creditNoteId}
          open={creditNotePopup}
          setOpen={setCreditNotePopup}
        />
      </div>
      <div>
        <DownloadPopupEstimate
          orderID={estimateOrderId}
          open={showEstimatePopup}
          setOpen={setShowEstimatePopup}
        />
      </div>
      <div className="flex border-b">
        <BillActionCenter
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
          checkoutHide={checkoutHide}
        />
        {loading ? <Loader loading={loading} /> : null}
      </div>
      <div>
        <BillCustomerInfo customerDetails={apiSchemaData} />
      </div>
      {apiSchemaData?.employerInfo?.employerId === null ||
      apiSchemaData?.employerInfo?.employerId === undefined ||
      apiSchemaData?.employerInfo?.employerId === "" ? null : (
        <BillSponsorInfo sponsorInfo={apiSchemaData?.employerInfo} />
      )}
      <div>
        <Reffered ApiData={apiSchemaData} setApiSchemaData={setApiSchemaData} />
      </div>
      {apiSchemaData?.rejectInfo?.rejectedReason ? (
        <div style={{ marginTop: "10%" }}>
          <CustomCancelApprovalInfo
            ApiData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
          />
        </div>
      ) : null}

      <div>
        {/* {apiSchemaData?.orderType === MedexOrderType.RETAIL || apiSchemaData?.rateCardInfo?.rateCardId ? ( */}
        {apiSchemaData.status === MedexOrderStatus.NEW ? (
          <BillAddItem
            searchItemFrom={SearchItemFrom.SKU}
            rateCardId={apiSchemaData?.rateCardInfo?.rateCardId}
            onItemSelected={onItemSelected}
          />
        ) : null}
      </div>
      {/* <div>
        {
          ((apiSchemaData?.orderType === MedexOrderType.RETAIL && apiSchemaData?.status === MedexOrderStatus.PENDING) || (apiSchemaData?.orderType === MedexOrderType.CORPORATE_AGREEMENT  && apiSchemaData?.status === MedexOrderStatus?.CLOSED)) ?
            <Message apiSchemaData={apiSchemaData} setApiSchemaData={setApiSchemaData}
              creditAt={creditAt} setCreditAt={setCreditAt} /> : null}
      </div> */}

      <div>
        <ItemsList
          ApiData={apiSchemaData}
          setApiSchemaData={setApiSchemaData}
          setTableItemData={setTableItemData}
          tableItemData={tableItemData}
          setHideCancel={setHideCancel}
          hidecancel={hidecancel}
          mappedItems={mappedItems}
          setMappedItems={setMappedItems}
          // isDiscountEnabled={getDiscountStatus}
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
    </>
  );
};
export default ViewCustomPage;
