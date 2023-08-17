//@ts-noCheck

import { Listbox, Transition } from "@headlessui/react";
import {
  MedexOrderStatus,
  MedexOrderType,
  DiscountStatus,
  medexOrderTypeDisplayName,
  medexOrderStatusDisplayName,
  LineItemStatus,
  ApprovalType,
  ApprovalStatus,
  DiscountType,
  DiscountApplyingAs,
  ValueTransferItemStatus,
  CreditFor,
  
} from "../../models/MedexOrder";
import { Fragment, useEffect, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/outline";
import { dateNew, returnNumberInDecimal } from "./ReUsableFunctions";
import Modal from "./Modal";
import ValueTransferModal from "./ValueTransferModal";
import router, { Router, useRouter } from "next/router";
import moment from "moment";
import DailogBox from "./DailogBox";
import CancelRemarksDialogBox from "./CancelRemarks";
import AlertMesseages from "./AlertMesseages";
import EmiSupportDialogBox from "./EmiSupportDialogbox";
import DownloadPopup from "../Utility/DownloadPopup";
import { useAppSelector } from "../../redux/hooks";
import * as Handlebars from "handlebars";
import communicationService from "../../services/communication.service";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import ordersService from "../../services/orders.service";
import ValueTransferBillInfo from "./ValueTransferBillCoorporate";
import { ordersSchema } from "../../schemaFiles/orders";
import CreditNoteModel from "../Print/CreditNoteModel";
import EachCreditNote from "../Print/EachCreditNote";
import creditNoteService from "../../services/creditNote.service";
import RefundReceiptPopup from "../Utility/RefundReceiptPopup";
import RefeundReceiptmodel from "../Print/RefundReceiptmodel";
import EachRefundReceipt from "../Print/EachRefundReceipt";
import RetailValueTransferModal from "./RetialVallueTransferModal";
import RetailValueTransferBillInfo from "./RetailValueTransferBillInfo";
import { Sku_Type } from "../../models/MedexSku";
import { Status } from "../../constants/orders.constants";
import phleboservice from "../../services/phlebo.service";
import Loader from "./Loader";

class CheckoutType {
  static CHECKOUT = "Checkout";
  static PARTIAL_CHECKOUT = "Partial Checkout";
  static EMI_APPROVAL = "EMI Approval";
}

const apiSchemaFormat = ordersSchema;
const checkoutOptions = [
  {
    title: CheckoutType.CHECKOUT,
    description: "Pay due amount at in single transaction.",
    current: true,
  },

  // {
  //   title: CheckoutType.PARTIAL_CHECKOUT,
  //   description: "Split payment for due amount into multiple transactions.",
  //   current: false,
  // },
  // {
  //   title: CheckoutType.EMI_APPROVAL,
  //   description: "Payment for due amount through EMI.",
  //   current: true,
  // },
];

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}

const BillActionCenter = ({
  ApiData,
  updateHandler,
  EstimateHandler,
  creditNoteID,
  ApiOrderId,
  setShowEstimateModal,
  partialAmountChange,
  canceRefund,
  partialPayHandler,
  hidecancel,
  setHideCancel,
  tableItemData,
  setTableItemData,
  approveDiscount,
  rejectDiscount,
  discountAdmin,
  setOpenCommentBox,
  approveCustomOrder,
  checkoutHide,
  onClose,
  documentsRequired,
  setDocumentsRequired,
  orderID,
  cancelledItems,
  setCancelledItems,
  totalRefundedAmount,
  setSendingOrderIdForTemplate,
  emailConfiguration,
  invoiceApiData,
  setInvoiceApiData,
  itemSelectedForValueTrnasfer,
  approvalsList,
  setApprovalsList,
  hideBillActions,
  setApprovalHirarchyIdForDiscount,
  getApprovalAuthorityForDiscount,
  dueAmountForEmail,
  totalAfterDiscountForEmail,
  refundableAmountForEmail,
  amountPaidForEmail,
  totalAmountForEmail,
  billInstructionsForValidation,
  authorityApproverForDiscretionary,
  actionDisabled,
  discountInfo,
  saveOrderAsDraft,
  setApiData,
  fulfillmentData,
  loading,
  setLoading,
  approvalStatus,
  selectedAgreement
}: any) => {

  const [apiSchemaData, setApiSchemaData] = useState(apiSchemaFormat);
  const [billInstructions, setBillInstructions] = useState("");
  // const [selectedAgreement, setSelectedAgreement] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [openEmiDialog, setOpenEmiDialog] = useState(false);
  const [printInvoicePdf, setPrintInvoicePdf] = useState<any>(false);
  const [creditNoteModelPopup, setCreditNoteModelPopup] = useState(false);
  const [refundReceiptShowPopup, setRefundReceiptShowPopup] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [valueTransferModal, setValueTransferModal] = useState(false);
  const [retialValueTransferModal, setRetialValueTransferModal] =
    useState(false);
  const [open, setOpen] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [showPrintInvoice, setPrintInvoice] = useState(true);
  const [openCancelRemarks, setOpenCancelRemarks] = useState(false);
  const [reason, setReason] = useState("");
  const [printEstimateStatus, setPrintEstimateStatus] = useState(false);
  const [creditNote, setCreditNote] = useState<any>([]);
  const [printEstimateRoutingStatus, setPrintEstimateRoutingStatus] =
    useState(false);
  const [cancellationDays, setCancellationDays] = useState<any>();
  const [showPopupEstimate, setShowPopupEstimate] = useState(false);
  const [estimateData, setEstimateData] = useState<any>("");
  const [customPriceRemarks, setCustomPriceRemarks] = useState("");
  const [collectRefundDetails, setCollectRefundDetails] = useState(false)
  const [disableSubmitButton, setDisableSubmitButton] = useState(false)

  // const [approvalListIA]
  const [currentApprover, setCurrentApprover] = useState<any>({});
  const { authToken }: any = useRouter().query;
  const customPriceMessage = (e: any) => {
    setCustomPriceRemarks(e.target.value);
    ApiData.customPriceRemarks = e.target.value;
    setApiSchemaData(ApiData);
  };
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  const [checkOutButtonDisbale, setCheckOutButtonDisbale] = useState(false);
  const [refundDetailsBank, setRefundDetailsBank] = useState<any>({
    accountName: "",
    accountNo: "",
    ifsc: "",
    bankName: "",
    refundRemarks: "",
    accountType: "",
    refundMode: "",
    documents: [],
  });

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

  var windowUrl: any;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);
  useEffect(() => {
    data();
    creditNoteData();
    getCancellationDateFun();
  }, [router?.query?.orderId, ApiData?.orderId, getScopes?.length]);

  const getCancellationDateFun = async () => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType ===
          PREFERENCE_TYPES?.ORDER_CANCEL_ALLOWED_DAYS
      );

      setCancellationDays(
        scopesFromPreference?.[0]?.preferenceInfo?.numberOfDays
      );
    }
  };

  console.log("ApiDataApiDatat4326tr2673t786t35", ApiData)

  const cancelbillHandler = () => {
    let tempTableItemData = tableItemData?.map((item: any) => {
      if (
        item.valueTransfer === ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      ) {
        delete item.valueTransfer;
      }
      return item;
    });
    setTableItemData(tempTableItemData);

    MedexOrderStatus.HIDDEN = true;

    const unixTimestamp = invoiceApiData?.createdAt;
    const date = new Date(unixTimestamp * 1000);
    const dt = date.getDate();

    let todayDate = new Date().getDate();
    if (todayDate - dt > cancellationDays) {
      setAlertMessage("Can not cancel this bill");
      setAlertMessageStatus(true);
      return;
    }
    setHideCancel(true);
    // setPrintInvoice(false);
  };

  getScopes = useAppSelector((state: any) => state?.preferences);

  const getPreferenceInfo = async () => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType ===
          PREFERENCE_TYPES?.AHLL_APPROVAL_AUTHORITIES
      );
      return scopesFromPreference?.[0];
    }
  };

  const ReviewButtonHandler = async () => {
    let validation: any = [];
    tableItemData?.map((items: any) => {
      if (items?.status === LineItemStatus?.CANCEL_REQUESTED) {
        validation.push(items);
      }
    });

    await iamService
      .getApprovalAuthorityList(
        ApiData?.facilityInfo?.facilityId,
        ApprovalType?.ORDERS_APPROVAL
      )
      .then((res) => {
        if (res?.data?.list?.hierarchyList?.length > 0) {
          res?.data?.list?.hierarchyList?.map((authorityInfo: any) => {
            authorityInfo.status = "Pending";
            if (authorityInfo?.level == 1) {
              setCurrentApprover(authorityInfo);
            }
          });
          setApprovalsList(res?.data?.list);
          if (
            cancelledItems.filter(
              (items: any) => items?.status === LineItemStatus?.CANCEL_REQUESTED
            ).length > 0
          ) {
            MedexOrderStatus.HIDDEN = true;
            setOpenCancelRemarks(true);
            setPrintInvoice(false);
          } else {
            setTitleDatavalue("Please Select Items For Cancelling...");
            setOpen(true);
            return;
          }
        } else {
          setTitleDatavalue("Please add approval heirarchy and try again.");
          setOpen(true);
        }
      });
  };

  const exchangeToken = localStorage.getItem("exchangeToken");

  const [selectedCheckout, setSelectedCheckout] = useState(checkoutOptions[0]);

  let refund: any;
  let paidAmount: any;

  paidAmount = ApiData?.payments
    ? ApiData?.payments?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator) + Number(item?.paymentAmount) / 100;
    }, 0)
    : 0;

  let cancelledAmount = ApiData?.lineItems?.reduce(function (
    accumulator: any,
    item: any
  ) {
    return item?.status === LineItemStatus?.CANCEL_REQUESTED
      ? Number(accumulator) +
      Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
      : Number(accumulator) + Number(0);
  },
    0);

  let totalAmount = tableItemData?.reduce(function (
    accumulator: any,
    item: any
  ) {
    return (
      Number(accumulator) +
      Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
    );
  },
    0);

  refund =
    ApiData?.totalAmount -
      (paidAmount ? paidAmount / 100 : 0) -
      cancelledAmount <
      0
      ? -(
        ApiData?.totalAmount -
        (paidAmount ? paidAmount / 100 : 0) -
        cancelledAmount
      )
      : 0;

  const { orderId } = useRouter().query;

  const PrintEstimatePdf = () => {
    EstimateHandler();
    //updateHandler()
    // router.push({
    // pathname: "/print/estimatePdf",
    // query: { orderId: orderId },
    // });
  };

  const PrintEstimateFun = () => {
    if (router?.query?.orderId) {
      window.open(
        `/print/estimatePdf?orderID=${orderId}&authToken=${exchangeToken}`
      );
      updateHandler();
    } else {
      setPrintEstimateRoutingStatus(true);
      updateHandler();
    }
  };

  useEffect(() => {
    if (printEstimateRoutingStatus) {
      window.open(
        `/print/estimatePdf?orderID=${router?.query?.orderId}&authToken=${exchangeToken}`
      );
    }
  }, [router?.query?.orderId]);
  // useEffect(() => {

  //   const objOrderPackages = ApiData?.lineItems?.filter((objItem)=>objItem?.itemType===Sku_Type?.PACKAGE);

  //   objOrderPackages?.map((packages : any)=>{
  //     packages?.inclusions?.map((ins,idx)=>{
  //       const objitemStatus= fulfillmentData?.filter((objfull)=>objfull?.itemInfo?.itemId===ins?.itemId)
  //       packages?.inclusions?.splice(idx,objitemStatus?.length,...objitemStatus);
  //     })
  //   })

  //   objOrderPackages?.map((packages: any) => {
  //     let createdCount = 0;
  //     let inProgressCount = 0;
  //     let cancelledCount = 0;
  //     let fulfilledCount = 0;
  //     packages?.inclusions?.map((inc: any) => {
  //       if(inc?.status === Status?.CREATED ){
  //         createdCount++;
  //       }
  //       else if(inc?.status === Status?.IN_PROGRESS){
  //         inProgressCount++;
  //       }
  //       else if (inc?.status === Status?.FULFILLED){
  //         fulfilledCount++;
  //       }
  //       else if (inc?.status === Status?.CANCELLED){
  //         cancelledCount++;
  //       }
  //     })
  //     packages.createdCount = createdCount;
  //     packages.inProgressCount = inProgressCount;
  //     packages.fulfilledCount = fulfilledCount;
  //     packages.cancelledCount = cancelledCount;
  //   })

  //   console.log("packages for cancel", objOrderPackages)

  //   },[ApiData?.lineItems])

  const routeValueTransferredOrder = () => {
    setLoading(true);
    let timeout;
    // console.log("order987654re", ApiData)
    if (ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
      router.push({
        pathname: "/billing/corporatebill",
        query: { orderId: ApiData?.valueTransferredOrderId },
      });
      timeout = setTimeout(reloadfnc, 2000);
    } else if (ApiData?.orderType === MedexOrderType?.RETAIL) {
      router.push({
        pathname: "/billing/retailBill",
        query: { orderId: ApiData?.valueTransferredOrderId },
      });
      timeout = setTimeout(reloadfnc, 1000);
    }
    setLoading(false);
  };

  const data = () => {
    ordersService
      .getInvoiceByOrderIdwithToken(orderId, authToken)
      .then((response: any) => {
        setInvoiceApiData({ ...response?.data?.invoice });
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const creditNoteData = () => {
    creditNoteService
      .creditnoteByOrderId(
        orderId ? orderId : creditNoteID,
        // loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        authToken
      )
      .then((response) => {
        console.log(response?.data?.CreditNote, "response for credit not id");
        setCreditNote([...response?.data?.CreditNote]);
      });
  };

  const netAmountToPay = totalAmount - cancelledAmount - paidAmount;

  const cancelOrderWithoutApproval = async () => {
    let tempApiData = apiSchemaData;
    let changeLog: any = apiSchemaData?.changelog;

    const orderItemsLength = tableItemData?.length;
    let cancelledItemsLength = 0;

    const tempTableItemData = tableItemData?.map((item: any) => {
      if (item.status == LineItemStatus?.CANCEL_REQUESTED) {
        cancelledItemsLength = cancelledItemsLength + 1;
        item.status = LineItemStatus?.CANCELLED;
      }
      return item;
    });

    let cancelInfo = {
      cancelledAt: moment(new Date()).unix(),
      cancelledBy: "",
      cancelReason: reason ? reason : "",
      description: "",
    };

    tempApiData.cancelInfo = cancelInfo;

    if (orderItemsLength == cancelledItemsLength) {
      tempApiData.status = MedexOrderStatus?.CANCELLED;
      let changeLogForCancel: any = {
        emailId: loggedInUser?.email,
        status: MedexOrderStatus?.CANCELLED,
        updatedAt: moment(new Date()).unix(),
        updatedBy: loggedInUser?.resourceId,
      };
      changeLog.push(changeLogForCancel);
    } else if (
     Number(dueAmountForEmail.toFixed(2)) == 0 &&
      orderItemsLength !== cancelledItemsLength
    ) {
      tempApiData.status = MedexOrderStatus?.CLOSED;
      let changeLogForClosed: any = {
        emailId: loggedInUser?.email,
        status: MedexOrderStatus?.CLOSED,
        updatedAt: moment(new Date()).unix(),
        updatedBy: loggedInUser?.resourceId
      }
      changeLog.push(changeLogForClosed)
    } else if (dueAmountForEmail > 0) {
      tempApiData.status = MedexOrderStatus?.PENDING
      let changeLogForClosed: any = {
        emailId: loggedInUser?.email,
        status: MedexOrderStatus?.PENDING,
        updatedAt: moment(new Date()).unix(),
        updatedBy: loggedInUser?.resourceId
      }
      changeLog.push(changeLogForClosed)

    }
    tempApiData.totalAmount = ApiData?.totalAmount;
    tempApiData.totalAfterDiscount = ApiData?.totalAfterDiscount;
    tempApiData.dueAmount = dueAmountForEmail;
    tempApiData.lineItems = tempTableItemData;
    setTableItemData(() => tempTableItemData)
    setApiSchemaData({ ...tempApiData })
    console.log(dueAmountForEmail, tempApiData, "apisSchema Data while cancelling at pending stage")
    await ordersService.createOrdersData(tempApiData).then((res) => {
      if (res?.data?.status == "Success") {
        setTitleDatavalue("Updated Successfully");
        setOpen(true);
        setOpenCancelRemarks(false);
        setHideCancel(false);
        setPrintInvoicePdf(true);
        setReason("");
      }
    });
  };

  const cancelPackage = async (e: any) => {
    if (
      refundableAmountForEmail <= 0 &&
      apiSchemaData?.orderType === MedexOrderType?.RETAIL &&
      apiSchemaData?.status === MedexOrderStatus?.PENDING
    ) {
      cancelOrderWithoutApproval();
      return;
    }
    if (reason === "" || reason === null) {
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      return;
    }
    ApiData.status = MedexOrderStatus?.CANCELLATION_IN_PROGRESS;
    ApiData.amountPaid = paidAmount / 100;
    if (
      cancelledItems.filter(
        (items: any) => items.status === LineItemStatus?.CANCEL_REQUESTED
      ).length <= 0 &&
      ApiData.orderType !== MedexOrderType?.CORPORATE_AGREEMENT
    ) {
      setTitleDatavalue("Please select items before submitting....!");
      setOpen(true);
      return;
    }

    ApiData.lineItems.map((items: any) => {
      const objLineItem = cancelledItems.filter(
        (cancelItem: any) =>
          cancelItem?.itemId === items?.itemId &&
          cancelItem?.rateCardInfo?.rateCardId ===
          items?.rateCardInfo?.rateCardId &&
          cancelItem?.status === LineItemStatus?.CANCEL_REQUESTED
      );
      if (objLineItem.length > 0) {
        items.status = objLineItem?.[0]?.status;
      }
    });

    //#region 

    // const creditNoteShema = {
    //   invoiceId: "",
    //   orderId: ApiData?.orderId,
    //   clientId: ApiData?.clientId,
    //   status: "initiated",
    //   customerInfo: {
    //     medexUID: ApiData?.customerInfo?.medexUID,
    //     appUserId: ApiData?.customerInfo?.appUserId,
    //     appUserDisplayId: ApiData?.customerInfo?.appUserDisplayId,
    //     fullName: ApiData?.customerInfo?.fullName,
    //     dobInEpoch: ApiData?.customerInfo?.dobInEpoch
    //       ? ApiData?.customerInfo?.dobInEpoch
    //       : "",
    //     gender: ApiData?.customerInfo?.gender
    //       ? ApiData?.customerInfo?.gender
    //       : "",
    //     email: ApiData?.customerInfo?.email,
    //     phone: ApiData?.customerInfo?.phone,
    //     address: ApiData?.customerInfo?.address,
    //     uhid: "",
    //   },
    //   employerInfo: {
    //     employerId: ApiData?.employerInfo?.employerId
    //       ? ApiData?.employerInfo?.employerId
    //       : "",
    //     employerName: ApiData?.employerInfo?.employerName
    //       ? ApiData?.employerInfo?.employerName
    //       : "",
    //     employeeIdentityDocuments: ["", ""],
    //   },
    //   facilityInfo: {
    //     facilityId: ApiData?.facilityInfo?.facilityId,
    //     facilityName: ApiData?.facilityInfo?.facilityName,
    //     facilityType: "",
    //   },
    //   lineItems: ApiData?.lineItems.filter(
    //     (items: any) => items.status === LineItemStatus?.CANCEL_REQUESTED
    //   ),
    //   rateCardInfo: ApiData?.rateCardInfo,
    //   creditAmount: refund,
    //   creditTo: {
    //     name: ApiData?.customerInfo?.fullName,
    //     address: ApiData?.customerInfo?.address,
    //     clientType: "",
    //     refundMode: "",
    //     bankDetails: {
    //       accountName: "", //creditAt?.accountName,
    //       accountNo: "", //creditAt?.accountNo,
    //       ifsc: "", //creditAt?.ifsc
    //     },
    //   },
    //   templateInfo: { templateId: "", templateName: "" },
    //   notes: ApiData?.cancelInfo?.cancelReason,
    //   metaInfo: ApiData?.metaInfo,
    // };
    //#endregion

    let cancelInfo = {
      cancelledAt: moment(new Date()).unix(),
      cancelledBy: "",
      cancelReason: reason,
      description: "",
    };

    ApiData.cancelInfo = cancelInfo;

    const orderSchema = {
      ApiData,
      //   creditNote: creditNoteShema,
    };

    let approvalLogList: any;

    let approvalLogBody = {
      clientId: ApiData?.clientId,
      status: ApprovalStatus?.PENDING,
      approvalType: approvalsList?.approvalType,
      sourceId: ApiData?.orderId,
      currentApproverInfo: currentApprover,
      changeLog: approvalsList?.hierarchyList,
    };
    approvalLogList = approvalsList?.hierarchyList;

    let approvalHierarchyId: any = "";

    await ordersService
      .createApprovallog(approvalLogBody)
      .then((approvalInfo) => {
        approvalHierarchyId = approvalInfo?.data?.approvalHierarchyLog;
      });

    const objOrderPackages = ApiData?.lineItems?.filter(
      (objItem) => objItem?.itemType === Sku_Type?.PACKAGE
    );

    objOrderPackages?.map((packages: any) => {
      packages?.inclusions?.map((ins, idx) => {
        const objitemStatus = fulfillmentData?.filter(
          (objfull) => objfull?.itemInfo?.itemId === ins?.itemId
        );
        packages?.inclusions?.splice(
          idx,
          objitemStatus?.length,
          ...objitemStatus
        );
      });
    });

    objOrderPackages?.map((packages: any) => {
      let createdCount = 0;
      let inProgressCount = 0;
      let cancelledCount = 0;
      let fulfilledCount = 0;
      packages?.inclusions?.map((inc: any) => {
        if (inc?.status === Status?.CREATED) {
          createdCount++;
        } else if (inc?.status === Status?.IN_PROGRESS) {
          inProgressCount++;
        } else if (inc?.status === Status?.FULFILLED) {
          fulfilledCount++;
        } else if (inc?.status === Status?.CANCELLED) {
          cancelledCount++;
        }
      });
      packages.createdCount = createdCount;
      packages.inProgressCount = inProgressCount;
      packages.fulfilledCount = fulfilledCount;
      packages.cancelledCount = cancelledCount;
    });

    var data: any = {
      customerName: ApiData?.customerInfo?.fullName,
      // customerAge: ApiData?.customerInfo?.age,
      customerGender: ApiData?.customerInfo?.gender,
      customerUhid: ApiData?.customerInfo?.appUserDisplayId,
      customerMobile: ApiData?.customerInfo?.phone,
      customerEmail: ApiData?.customerInfo?.email,
      customerAdress: ApiData?.customerInfo?.address,
      email: currentApprover?.email,
      approvalHierarchyId: approvalHierarchyId,
      approvalLog: [],
      baseUrlRoute: "",
      objOrderPackages: objOrderPackages,

      orderInfo: {
        // discountInfo: ApiData?.discountInfo,
        orderID: ApiData?.orderId,
        orderDisplayID: ApiData?.orderDisplayId,
        orderType: ApiData?.orderType,
        orderStatus: ApiData?.status,
        //billNo: ApiData?.invoiceInfo?.invoiceDisplayId ? ApiData?.invoiceInfo?.invoiceDisplayId : invoiceApiData?.invoiceDisplayId,
        billNo: ApiData?.orderBillId,

        cancellationReason: ApiData?.cancelInfo?.cancelReason,
        cancelReqRaisedAt: dateNew(ApiData?.cancelInfo?.cancelledAt),

        cancelledLineItems: [],

        lineItems: [],

        totalAmount:
          ApiData?.totalAmount > 0 ? ApiData?.totalAmount : totalAmountForEmail,
        afterDiscountAmount:
          ApiData?.totalAfterDiscount > 0
            ? ApiData?.totalAfterDiscount
            : totalAfterDiscountForEmail,
        amountSponsored: ApiData?.employerToPay,
        amountPaid:
          ApiData?.totalPaidAmount > 0
            ? ApiData?.totalPaidAmount
            : amountPaidForEmail,
        amountDue:
          ApiData?.customerToPay > 0
            ? ApiData?.customerToPay
            : dueAmountForEmail,
        refundableAmount:
          ApiData?.refundableAmount > 0
            ? ApiData?.refundableAmount
            : refundableAmountForEmail <= 0
              ? 0
              : refundableAmountForEmail,
      },
      fulfillmentInfo: fulfillmentData,
    };

    data.baseUrlRoute = "approvalEmail.html";

    let phlebodata: any[];
    let filter: any = {};
    filter["orderDisplayId"] = ApiData?.orderDisplayId;

    await phleboservice.labSampleCollection(filter).then((res) => {
      phlebodata = res?.data?.sampleCollectionItems;
    });

    data?.fulfillmentInfo?.map((fulfillment: any) => {
      phlebodata?.map((item: any) => {
        if (fulfillment?.fulfillmentId === item?.fulfillmentId) {
          fulfillment.subStatus = item?.status;
        }
      });
    });

    let objCancelledIndex = 0;
    if (tableItemData?.length > 0) {
      tableItemData?.map((lineItemsData: any, idx: any) => {
        if (
          lineItemsData?.discountInfo?.discountType ===
          DiscountType.PERCENTAGE &&
          Number(lineItemsData?.discountInfo?.discount) > 0
        ) {
          let tempDiscountInRupees =
            (lineItemsData?.price *
              lineItemsData?.quantity *
              Number(lineItemsData?.discountInfo?.discount)) /
            100;
          lineItemsData.discountInRupees = returnNumberInDecimal(
            Number(tempDiscountInRupees)
          );
        } else if (
          lineItemsData?.discountInfo?.discountType === DiscountType?.RUPEE &&
          Number(lineItemsData?.discountInfo?.discount) > 0
        ) {
          lineItemsData.discountInRupees = Number(
            lineItemsData?.discountInfo?.discount
          );
        } else {
          lineItemsData.discountInRupees = 0;
        }
        lineItemsData.index = idx + 1;
        data?.orderInfo?.lineItems.push(lineItemsData);
        if (lineItemsData?.status === LineItemStatus?.CANCEL_REQUESTED) {
          objCancelledIndex = objCancelledIndex + 1;
          lineItemsData.cancelledIndex = objCancelledIndex;
          data?.orderInfo?.cancelledLineItems?.push(lineItemsData);
        }
      });
    }

    data?.fulfillmentInfo?.map(
      (fulfillment: any, index: any) => (fulfillment.index = Number(index) + 1)
    );

    if (approvalLogList?.length > 0) {
      approvalLogList?.map((item: any) => {
        data?.approvalLog.push(item);
      });
    }

    ApiData.lineItems = tableItemData;
    // ApiData.customerToPay=ApiData?.customerToPay;
    ApiData.totalAmount = ApiData?.totalAmount;

    ordersService.createOrdersData(ApiData).then((res) => {
      if (res?.data?.status === "Success") {
        console.log(
          cancelledItems?.filter(
            (itemstatus: any) =>
              itemstatus?.status === LineItemStatus?.CANCEL_REQUESTED
          ),
          "cancelleditemsstatus"
        );

        setTitleDatavalue("Updated Successfully");
        setOpen(true);
        setOpenCancelRemarks(false);
      }
    });

    var retailSource = ` <!DOCTYPE html>
    <html>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  
  <body>
  <div style="float: right; margin-right:10px; margin-top:20px">
  <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN
      }/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI
      }" style="background-color: #4caf50;
  border: none;
   color: white;
   padding: 10px 25px;
   text-align: center;
   text-decoration: none;
   display: inline-block;
   font-size: 16px;
   border-radius: 10px;
   margin: 4px 2px;
   cursor: pointer;">Take Action</a>
      </div>
    <p style="font-size: 20px";>Dear Authoriser, please find the details of line items for which cancellation has been requested. Kindly do the needful. </p>
    <br />
    <div>
    <hr>
    <div>
    
      <h5 style="font-size:16px">Customer Details:</h5>
      
      <table style="width: 100%;">
      <thead>
        <tr>
            <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Info:</th>
            <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Identifier(UHID): </th>
            <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Contact Info: </th>
            <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Address: </th>
        </tr>
      </thead>
      <tbody>
        <tr>
            <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerName}}, {{customerGender}}</td>
            <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerUhid}}</td>
            <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerMobile}}, {{customerEmail}}</td>
            <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerAdress}}</td>
        </tr>
      </tbody>
      </table>
      <h5 style="font-size:16px">Additional Information:</h5>
      <table style="width: 100%;">
        <thead>
          <tr>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Order Id:</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Bill No.:</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Cancellation reason:</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Cancellation Req. Raised At:</th>
            
          </tr>
        </thead>
      <tbody>
          <tr>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.orderDisplayID}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.billNo}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.cancellationReason}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.cancelReqRaisedAt}}</td>
          </tr>
        </tbody>
    </table>
    
      <h5 style="font-size:16px">Cancellation Requested:</h5>
      <table style="width: 100%;">
              <thead>
                  <tr>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Details</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Rate Card</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Tax Amount</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Gross Value</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Discount</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
                  </tr>
              </thead>
              <tbody>
                  {{#each orderInfo.cancelledLineItems}}
                  <tr>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{cancelledIndex}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}, {{group.groupName}} {{subGroup.subGroupName}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{rateCardInfo.rateCardName}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{taxAfterDiscount}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{netValue}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{discountInRupees}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{totalAfterDiscount}}</td>
                  </tr>
                  {{/each}}
              </tbody>
          </table>
          <h5 style="font-size:16px">Order Line Items: </h5>
          <table style="width: 100%;">
              <thead>
                  <tr>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Details</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Rate Card</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Tax Amount</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Gross Value</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Discount</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
                  </tr>
              </thead>
              <tbody>
                  {{#each orderInfo.lineItems}}
                  <tr>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}},{{group.groupName}} {{subGroup.subGroupName}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{rateCardInfo.rateCardName}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{taxAfterDiscount}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{netValue}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{discountInRupees}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{totalAfterDiscount}}</td>
                  </tr>
                  {{/each}}
              </tbody>
          </table>
      <table style="width: 100%;">
        <thead>
          <tr>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Total Amount</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">After Discount Amount</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Paid</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Refundable Amount</th>
            
          </tr>
        </thead>
      <tbody>
          <tr>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.totalAmount}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.afterDiscountAmount}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountPaid}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.refundableAmount}}</td>
          </tr>
        </tbody>
      </table>
      <h5 style="font-size:16px">Fulfillment Details: </h5>
      ${data?.objOrderPackages?.length <= 0
        ? ""
        : `<table style="width: 100%;">
      <thead>
          <tr>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Details</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Created Count</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">In Progress Count</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Fulfilled Count</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Cancelled Count</th>
          </tr>
      </thead>
      <tbody>
          {{#each objOrderPackages}}
          <tr>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{createdCount}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{inProgressCount}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{fulfilledCount}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{cancelledCount}}</td>

          </tr>

          {{/each}}
      </tbody>
  </table>`
      }
      
          <table style="width: 100%;">
              <thead>
                  <tr>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Details</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Inclusion Details</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Fulfillment Status</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Fulfillment Sub Status</th>
                  </tr>
              </thead>
              <tbody>
                  {{#each fulfillmentInfo}}
                  <tr>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{lineItemInfo.lineItemName}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemInfo.itemName}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{subStatus}}</td>
                  </tr>
                  {{/each}}
              </tbody>
          </table>

      <h5 style="font-size:16px">Approval Information:</h5>
      <table style="width: 100%;">
          <thead>
              <tr>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Level</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Approver Name</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Role</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Status</th>
                
              </tr>
          </thead>
          <tbody>
                        {{#each approvalLog}}

              <tr>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{level}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{name}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{role}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}}</td>
                </tr>
              {{/each}}
              
          </tbody>
      </table>
      <div style="float: right; margin-right:10px; margin-top:20px">
      <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN
      }/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI
      }" style="background-color: #4caf50;
      border: none;
       color: white;
       padding: 10px 25px;
       text-align: center;
       text-decoration: none;
       display: inline-block;
       font-size: 16px;
       border-radius: 10px;
       margin: 4px 2px;
       cursor: pointer;">Take Action</a>
      </div>
  </body>
  
    </html>`;

    var corporateSource = ` <!DOCTYPE html>
        <html>
          <script>
            function approve(url) {
                window.open(url);
            }
            function reject(url) {
                window.open(url);
            }
          // window.addEventListener("load", fill_template);
            // alert("hello")
        
          </script>
          <!-- <script src="./orderApprovalTemplate-variables.js"></script> -->
          <script src="https://cdn.jsdelivr.net/npm/handlebars@4.7.7/dist/handlebars.min.js"></script>
        
          <!-- <script src="https://cdnjs.cloudflare.com/ajax/libs/handlebars.js/4.7.7/handlebars.min.js" integrity="sha512-RNLkV3d+aLtfcpEyFG8jRbnWHxUqVZozacROI4J2F1sTaDqo1dPQYs01OMi1t1w9Y2FdbSCDSQ2ZVdAC8bzgAg==" crossorigin="anonymous" referrerpolicy="no-referrer"></script> -->
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        
        <body>
        <div style="float: right; margin-right:10px; margin-top:20px">
        <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN
      }/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI
      }" style="background-color: #4caf50;
        border: none;
         color: white;
         padding: 10px 25px;
         text-align: center;
         text-decoration: none;
         display: inline-block;
         font-size: 16px;
         border-radius: 10px;
         margin: 4px 2px;
         cursor: pointer;">Take Action</a>
          </div>
          <p style="font-size: 20px";>Dear Authoriser, please find the details of line items for which cancellation has been requested. Kindly do the needful. </p>
          <br />
          <div>
          <hr>
          <div>
          
            <h5 style="font-size:16px">Customer Details:</h5>
            <table style="width: 100%;">
            <thead>
              <tr>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Info:</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Identifier(UHID): </th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Contact Info: </th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Address: </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerName}}, {{customerGender}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerUhid}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerMobile}}, {{customerEmail}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerAdress}}</td>
              </tr>
            </tbody>
          </table
            <h5 style="font-size:16px">Additional Information:</h5>
            <table style="width: 100%;">
            <thead>
              <tr>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Order Id:</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Bill No.:</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Cancellation reason:</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Cancellation Req. Raised At:</th>
                
              </tr>
            </thead>
          <tbody>
              <tr>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.orderDisplayID}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.billNo}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.cancellationReason}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.cancelReqRaisedAt}}</td>
              </tr>
            </tbody>
          </table>
          
            
            <h5 style="font-size:16px">Cancellation Requested:</h5>
            <table style="width: 100%;">
                <thead>
                    <tr>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Package Name</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Sponsored Amount</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Tax Amount</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
                    </tr>
                </thead>
                <tbody>
                    {{#each orderInfo.cancelledLineItems}}
                    <tr>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{cancelledIndex}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{sponsorshipAmount}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{taxAmount}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{totalAfterDiscount}}</td>
                    </tr>
                    {{/each}}
                </tbody>
            </table>
            <h5 style="font-size:16px">Order Line Items: </h5>
            <table style="width: 100%;">
                <thead>
                <tr>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Package Name/th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Sponsored Amount</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Tax Amount</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
            </tr>
                </thead>
                <tbody>
                    {{#each orderInfo.lineItems}}
                    <tr>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{sponsorshipAmount}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{taxAmount}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{totalAfterDiscount}}</td>
                    </tr>
                    {{/each}}
                </tbody>
            </table>
            <table style="width: 100%;">
              <thead>
                <tr>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Total Amount</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Sponsored</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Paid</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Refundable Amount</th>
                
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.totalAmount}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountSponsored}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountPaid}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.refundableAmount}}</td>
                </tr>
              </tbody>
            </table>
            <h5 style="font-size:16px">Fulfillment Details: </h5>
            <table style="width: 100%;">
            ${data?.objOrderPackages?.length > 0
        ? ``
        : `
            <table style="width: 100%;">
            <thead>
                <tr>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Details</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Created Count</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">In Progress Count</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Fulfilled Count</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Cancelled Count</th>
                </tr>
            </thead>
            <tbody>
                {{#each objOrderPackages}}
                <tr>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{createdCount}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{inProgressCount}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{fulfilledCount}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{cancelledCount}}</td>
      
                </tr>
      
                {{/each}}
            </tbody>
        </table>
            `
      }
            
          <table style="width: 100%;">
              <thead>
                  <tr>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Details</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Inclusion Details</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Fulfillment Status</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Fulfillment Sub Status</th>
                  </tr>
              </thead>
              <tbody>
                  {{#each fulfillmentInfo}}
                  <tr>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{lineItemInfo.lineItemName}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemInfo.itemName}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}}</td>
                      <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{subStatus}}</td>
                  </tr>
                  {{/each}}
              </tbody>
          </table>

            <h5 style="font-size:16px">Approval Information:</h5>
            <table style="width: 100%;">
                  <thead>
                      <tr>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Level</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Approver Name</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Role</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Status</th>
                        
                      </tr>
                  </thead>
                  <tbody>
                                {{#each approvalLog}}

                      <tr>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{level}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{name}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{role}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}}</td>
                        </tr>
                      {{/each}}
                      
                  </tbody>
              </table>
            <div style="float: right; margin-right:10px; margin-top:20px">
            <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN
      }/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI
      }" style="background-color: #4caf50;
            border: none;
             color: white;
             padding: 10px 25px;
             text-align: center;
             text-decoration: none;
             display: inline-block;
             font-size: 16px;
             border-radius: 10px;
             margin: 4px 2px;
             cursor: pointer;">Take Action</a>
            </div>
        </body>
        
        </html>`;

    var template: any;
    if (ApiData.orderType === MedexOrderType?.RETAIL) {
      template = Handlebars.compile(retailSource);
    } else if (ApiData.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
      template = Handlebars.compile(corporateSource);
    }

    let finalTemplateData: any = template(data);
    let emailBody = {
      emails: [
        {
          templateId: "email_trigger",
          email: currentApprover?.email,
          subject: "Order cancellation approval requested",
          templateData: String(finalTemplateData),
        },
      ],
    };

    await ordersService
      .approvalEmailTriggering(emailBody.emails)
      .then((res: any) => {
        console.log(finalTemplateData, res, "ResponseMail");
      });
    if (ApiData?.orderType === MedexOrderType?.RETAIL) {
      router.push({
        pathname: "/billing/retailBill",
        query: { orderId: ApiData?.orderId },
      });
    } else if (ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
      router.push({
        pathname: "/billing/corporatebill",
        query: { orderId: ApiData?.orderId },
      });
    } else if (ApiData?.orderType === MedexOrderType?.CUSTOM) {
      router.push({
        pathname: "/billing/viewCustomPage",
        query: { orderId: ApiData?.orderId },
      });
    }
  };

  const handleChange = async (e: any) => {
    setCheckOutButtonDisbale(() => true);
    setSelectedCheckout(e);
    if (e.title === CheckoutType?.EMI_APPROVAL) {
      setOpenEmiDialog(true);
    }
    let checkOut = false;
    if (e.title === CheckoutType?.CHECKOUT) {
      if (getScopes?.length > 0) {
        const scopesFromPreference = getScopes?.filter(
          (AllScopes: any) =>
            AllScopes?.preferenceType === PREFERENCE_TYPES?.MEDEX_CHECKOUT
        );
        if (scopesFromPreference?.[0]) checkOut = true;
      }
      if (checkOut) {
        if (
          apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT &&
          apiSchemaData?.status === MedexOrderStatus?.OPEN
        ) {
          apiSchemaData.lineItems = tableItemData;
          await ordersService.createOrdersData(apiSchemaData);
        }
        const checkOutPayments = await ordersService.cashRestrictByPatientId(
          apiSchemaData?.customerInfo?.medexUID
        );
        // console.log(checkOutPayments,"checkOutPayments");
        let totalCashPerDay = 0;
        checkOutPayments?.data?.orders?.map((orderData: any) => {
          totalCashPerDay = orderData?.payments?.reduce(function (
            accumulator: any,
            item: any
          ) {
            return item?.paymentGateway === "Cash"
              ? Number(accumulator) +
              Number(totalCashPerDay) +
              Number(item?.paymentAmount ? item?.paymentAmount / 100 : 0)
              : Number(accumulator) + Number(totalCashPerDay);
          },
            0);
        });
        return partialPayHandler();
        // no need to restrict the user before going to checkout as per business requirements --- Radhakrishna M

        // const getCancellationDate: any =
        //   await iamService.getPreferenceByPreferenceType(
        //     PREFERENCE_TYPES.CASH_LIMIT_PER_DAY
        //   );

        // //  alert(`${totalCashPerDay}-${getCancellationDate?.preferenceInfo?.limit}`);

        // if (
        //   Number(totalCashPerDay) <=
        //   Number(getCancellationDate?.preferenceInfo?.limit)
        // ) {
        //   return partialPayHandler();
        // } else {
        //   setAlertMessage(
        //     "Sorry, User should not pay more then 2 lacs in cash mode"
        //   );
        //   setAlertMessageStatus(true);
        // }

        // upto here
      } else {
        setAlertMessage("Not authorised to go for checkout");
        setAlertMessageStatus(true);
      }
    }
    // setCheckOutButtonDisbale(()=>false);
  };

  const goToApprove = async () => {
    if (
      ApiData?.discountInfo?.planCategory ===
      DiscountApplyingAs?.DiscretionaryDiscount
    ) {
      ApiData.customerToPay = ApiData?.totalAfterDiscount;
      if (!authorityApproverForDiscretionary?.email) {
        setAlertMessage("Please select the approver for discount");
        setAlertMessageStatus(true);
        return;
      }
    }
    if (
      (ApiData?.discountInfo?.isDocumentsRequired &&
        ApiData?.discountInfo?.documentsForDiscount == null) ||
      (ApiData?.discountInfo?.isDocumentsRequired &&
        ApiData?.discountInfo?.documentsForDiscount == undefined)
    ) {
      setAlertMessageStatus(true);
      setAlertMessage("Please Upload The Documents");
    } else {
      setSendingOrderIdForTemplate(true);
      let currentAuthorityApprover: any;
      if (
        apiSchemaData?.discountInfo?.planCategory ==
        DiscountApplyingAs.DiscretionaryDiscount
      ) {
        const tempAuthorityApprover = {
          email: authorityApproverForDiscretionary,
        };
        await iamService
          .getApprovalAuthorityList(
            apiSchemaData?.facilityInfo?.facilityId,
            ApprovalType?.DISCRETIONARY_DISCOUNT,
            apiSchemaData?.discountInfo?.discountInfo?.discountValue
          )
          .then((res) => {
            if (!res?.data?.list) {
              setAlertMessage(
                "Please configure the approval hierarchy before applying discount"
              );
              setAlertMessageStatus(true);
              return;
            } else {
              res.data.list.hierarchyList[0].status = ApprovalStatus.PENDING;
              // createApprovalLog(orderId, res?.data?.list, authorityApproverForDiscretionary)
            }
          });
      } else {
        await iamService
          .getApprovalAuthorityList(
            apiSchemaData?.facilityInfo?.facilityId,
            ApprovalType.DISCOUNT_APPROVAL
          )
          .then((res) => {
            if (!res?.data?.list) {
              setAlertMessage(
                "Please configure the approval hierarchy before applying discount"
              );
              setAlertMessageStatus(true);
              return;
            } else {
              res?.data?.list?.hierarchyList?.map((authorityInfo: any) => {
                authorityInfo.status = ApprovalStatus.PENDING;
                if (authorityInfo?.level == 1) {
                  currentAuthorityApprover = authorityInfo;
                }
              });
              console.log(
                res?.data?.list?.hierarchyList,
                "approvalsListapprovalsListapprovalsList-123"
              );
              setApprovalsList(() => res?.data?.list);
              // createApprovalLog(orderId, res?.data?.list, currentAuthorityApprover)
            }
          });
      }
      console.log(approvalsList, "approvalsListapprovalsListapprovalsList");

      if (currentAuthorityApprover) {
        await updateHandler();
        let approvalLogBody = {
          clientId: ApiData?.clientId,
          status: ApprovalStatus.PENDING,
          approvalType: ApprovalType.DISCOUNT_APPROVAL,
          sourceId: ApiData?.orderId,
          currentApproverInfo: currentAuthorityApprover,
          changeLog: approvalsList?.hierarchyList,
        };
        if (
          apiSchemaData?.discountInfo?.planCategory ===
          DiscountApplyingAs.DiscretionaryDiscount
        ) {
          approvalLogBody.isDiscretionary = true;
        }
        let approvalHierarchyId;
        await ordersService.createApprovallog(approvalLogBody).then((res) => {
          setApprovalHirarchyIdForDiscount(res?.data?.approvalHierarchyLog);
          approvalHierarchyId = res?.data?.approvalHierarchyLog;
        });
        // sendingOrderIdToTemplateHandler(currentAuthorityApprover?.email, approvalsList, approvalHierarchyId, ApiData?.orderId);
      }
    }
  };

  const sponsorApprove = async () => {
    let approvalLogBody = {};
    if (
      !ApiData?.sponsorInfo?.sponsorName ||
      ApiData?.sponsorInfo?.emiDocuments?.length === 0 ||
      !ApiData?.sponsorInfo?.instructions
    ) {
      setAlertMessageStatus(true);
      setAlertMessage("Please Submit all the details");
    } else {
      ApiData.lineItems = tableItemData;
      ApiData.status = MedexOrderStatus?.EMI_APPROVAL_IN_PROGRESS;
      let approverEmailId = "";

      await ordersService.createOrdersData(ApiData).then(async (res) => {
        if (res?.data?.status === "Success") {
          setTitleDatavalue("Updated Successfully");
          ApiData?.orderId === res?.data?.orderId;
          setApiSchemaData(ApiData);

          let approvalHierarchyId: any = "";
          let approvalLogList: any;

          await iamService
            .getApprovalAuthorityList(
              ApiData?.facilityInfo?.facilityId,
              ApprovalType?.EMI_APPROVAL
            )
            .then((approvalRes) => {
              // console.log(approvalRes, "get approver details for order cancellation2")
              approvalRes.data.list.hierarchyList.map((authorityInfo: any) => {
                authorityInfo.status = ApprovalStatus?.PENDING;
                if (authorityInfo.level == 1) {
                  setCurrentApprover(authorityInfo);
                  approverEmailId = authorityInfo?.email;

                  approvalLogBody = {
                    status: ApprovalStatus?.PENDING,
                    approvalType: ApprovalType?.EMI_APPROVAL,
                    sourceId: res?.data?.orderId,
                    currentApproverInfo: authorityInfo,
                    changeLog: approvalRes?.data?.list?.hierarchyList,
                  };
                  approvalLogList = approvalRes?.data?.list?.hierarchyList;
                }
              });
              setApprovalsList(approvalRes?.data?.list);
            });

          await ordersService.createApprovallog(approvalLogBody).then((res) => {
            // console.log(res,approvalLogBody, "approval log creation emi")
            approvalHierarchyId = res?.data?.approvalHierarchyLog;
          });

          var source = `<!DOCTYPE html>
          <html>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">  
           <body>
           <div style="float: right; margin-right:10px; margin-top:20px">
           <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI}" style="background-color: #4caf50;
           border: none;
            color: white;
            padding: 10px 25px;
            text-align: center;
            text-decoration: none;
            display: inline-block;
            font-size: 16px;
            border-radius: 10px;
            margin: 4px 2px;
            cursor: pointer;">Take Action</a>
              </div>  
                <p style="font-size: 20px";>Dear Authoriser, EMI approval is required for the following order. Kindly do the needful. </p>
                <br />
                
                <div class="customerInfo">
                  <h5 style="font-size:16px">Customer Details:</h5>
                  <table style="width: 100%;">
        <thead>
          <tr>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Info:</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Identifier(UHID): </th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Contact Info: </th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Address: </th>
          </tr>
        </thead>
       <tbody>
          <tr>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerName}}, {{customerGender}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerUhid}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerMobile}}, {{customerEmail}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerAdress}}</td>
          </tr>
        </tbody>
        </table>
                    <h5 style="font-size:16px">Additional Information:</h5>
                    <table style="width: 100%;">
                    <thead>
                      <tr>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Order ID: </th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Order Type: </th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Sponsor Name: </th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">EMI Request Raised At: </th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Remarks: </th>
                        
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;"> {{orderInfo.orderDisplayID}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;"> {{orderInfo.orderType}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.emiSponsor}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.emiReqRaisedAt}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.remarks}}</td>
                      </tr>
                    </tbody>
                  </table>
         
                    <table style="margin-top:20px; width: 100%; ">
                        <thead>
                            <tr>
                                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
                                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Details</th>
                                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
                                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
                            </tr>
                        </thead>
                        <tbody>
                          {{#each orderInfo.lineItems}}
                            <tr>
                                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
                                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}
                                    {{groupName}}
                                    {{subGroupName}}</td>
                                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
                                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{totalAfterDiscount}}</td>
                            </tr>
                            {{/each}}
                        </tbody>
                        </table>
                        <table style="width: 100%;">
                          <thead>
                            <tr>
                                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Total Amount</th>
                                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Due</th>
                                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Paid</th>
                                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Sponsored Amount</th>
                              
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.totalAmount}}</td>
                                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.customerToPay}}</td>
                                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountPaid}}</td>
                                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.sponsorInfo.sponsorAmount}}</td>
                            </tr>
                          </tbody>
                        </table>
                        <h5 style="font-size:16px">Approval Information:</h5>
                        <table style="width: 100%;">
                        <thead>
                            <tr>
                                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Level</th>
                                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Approver Name</th>
                                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Role</th>
                                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Status</th>
                               
                            </tr>
                        </thead>
                        <tbody>
                                      {{#each approvalLog}}
              
                            <tr>
                                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{level}}</td>
                                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{name}}</td>
                                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{role}}</td>
                                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}}</td>
                               </tr>
                                        {{/each}}
                            
                        </tbody>
                    </table>
                     <div style="float: right; margin-right:10px; margin-top:20px">
                     <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI}" style="background-color: #4caf50;
                        border: none;
                        color: white;
                        padding: 10px 25px;
                        text-align: center;
                        text-decoration: none;
                        display: inline-block;
                        font-size: 16px;
                        border-radius: 10px;
                        margin: 4px 2px;
                        cursor: pointer;">Take Action
                      </a>
              </div>   
            </body>
          </html>`;

          // var source = "";

          var data: any = {
            customerName: ApiData?.customerInfo?.fullName,
            // customerAge: ApiData?.customerInfo?.age,
            customerGender: ApiData?.customerInfo?.gender,
            customerUhid: ApiData?.customerInfo?.appUserDisplayId,
            customerMobile: ApiData?.customerInfo?.phone,
            customerEmail: ApiData?.customerInfo?.email,
            customerAdress: ApiData?.customerInfo?.address,
            email: approverEmailId,
            approvalHierarchyId: approvalHierarchyId,
            approvalLog: [],
            baseUrlRoute: "",

            orderInfo: {
              orderID: res?.data?.orderId,
              orderType: ApiData?.orderType,
              orderDisplayID: ApiData?.orderDisplayId,
              orderStatus: ApiData?.status,
              emiSponsor: ApiData?.sponsorInfo?.sponsorName,
              remarks: ApiData?.sponsorInfo?.instructions,
              emiReqRaisedAt: dateNew(ApiData?.sponsorInfo?.raisedAt),
              lineItems: [],
              totalAmount: ApiData?.totalAmount,
              afterDiscountAmount: ApiData?.totalAfterDiscount,
              amountSponsored: ApiData?.employerToPay,
              amountPaid: ApiData?.totalPaidAmount,
              customerToPay: ApiData?.customerToPay,
              // refundedAmount: 0,
              // refundableAmount: 0,
              sponsorInfo: {
                instructions: ApiData?.sponsorInfo?.instructions,
                raisedAt: dateNew(ApiData?.sponsorInfo?.raisedAt),
                sponsorAmount: ApiData?.sponsorInfo?.sponsorAmount,
              },
            },
          };
          data.baseUrlRoute = "approvalEmail.html";

          if (ApiData?.lineItems.length > 0) {
            ApiData?.lineItems?.map((lineItemsData: any, idx: any) => {
              lineItemsData.index = idx + 1;
              data?.orderInfo?.lineItems.push(lineItemsData);
            });
          }

          if (approvalLogList?.length > 0) {
            approvalLogList?.map((item: any) => {
              data.approvalLog.push(item);
            });
          }
          var template: any = Handlebars.compile(source);
          let finalTemplateData: any = template(data);

          // let emailBody = {
          //   emails: [
          //     {
          //       userReferenceId: ApiData?.customerInfo?.medexUID,
          //       templateId: "ahll_discount_approval",
          //       email: approverEmailId,
          //       subject: "Sample Email",
          //       content: String(finalTemplateData),
          //     },
          //   ],
          // };
          // console.log(emailBody,data, "emi approval email")
          // await communicationService.sendEmail(emailBody);

          let emailBody = {
            emails: [
              {
                templateId: "email_trigger",
                email: approverEmailId,
                subject: "EMI email approval",
                // content: String(finalTemplateData),
                templateData: finalTemplateData,
              },
            ],
          };

          await ordersService
            .approvalEmailTriggering(emailBody?.emails)
            .then((res: any) => {
              console.log(res, emailBody?.emails, "emi email response");
            });

          setOpen(true);
          setOpenCancelRemarks(false);
          setOpenEmiDialog(false);
          if (ApiData?.orderType === MedexOrderType?.RETAIL) {
            router.push({
              pathname: "/billing/retailBill",
              query: { orderId: res?.data?.orderId },
            });
          } else if (
            ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT
          ) {
            router.push({
              pathname: "/billing/corporatebill",
              query: { orderId: res?.data?.orderId },
            });
          } else if (ApiData?.orderType === MedexOrderType?.CUSTOM) {
            router.push({
              pathname: "/billing/viewCustomPage",
              query: { orderId: res?.data?.orderId },
            });
          }
        }
      });
    }
  };

  const customApproveHandler = () => {
    // ApiData.status = MedexOrderStatus.CUSTOM_APPROVAL_IN_PROGRESS
    // setApiSchemaData(ApiData);
    updateHandler();
  };

  const fullFillmentModel = () => {
    console.log("Popup window");
  };

  const createCorporateOrder = () => {
    const billInstructionsRequired = billInstructionsForValidation?.filter(
      (instruction: any) => instruction?.isDocumentRequired === true
    );

    if (
      billInstructionsRequired?.length > 0 &&
      apiSchemaData?.supportedDocuments?.length === 0
    ) {
      setAlertMessageStatus(true);
      setAlertMessage("Please upload the supported documents....!");
      return;
    } else if (
      billInstructionsRequired?.length > 0 &&
      apiSchemaData?.supportedDocuments?.length > 0
    ) {
      const validate = billInstructionsRequired.filter((instructions: any) =>
        apiSchemaData?.supportedDocuments?.some(
          (docs: any) => docs?.documentFor === instructions?.title
        )
      );
      if (validate.length === 0) {
        setAlertMessageStatus(true);
        setAlertMessage("Please upload the supported documents....!");
        return;
      }
      if (billInstructionsRequired?.length !== validate?.length) {
        setAlertMessageStatus(true);
        setAlertMessage("Please upload the supported documents....!");
        return;
      }
    }

    let openDate = moment(new Date()).unix();
    (ApiData.openInfo.openedAt = openDate),
      (ApiData.status = MedexOrderStatus?.CLOSED),
      (ApiData.orderType = MedexOrderType?.CORPORATE_AGREEMENT);
    (ApiData.closedInfo.closedAt = moment(new Date()).unix()),
      (ApiData.closedInfo.closedBy = loggedInUser?.resourceId);
    ApiData.lineItems = tableItemData;
    ApiData.customerToPay =
      Number(ApiData?.totalAmount.toFixed(2)) - Number(ApiData?.employerToPay.toFixed(2));
    //setApiSchemaData(ApiData);
    // console.log(ApiData);
    ordersService.createOrdersData(ApiData).then((res) => {
      if (res?.data?.status == "Success") {
        setTitleDatavalue("Updated Successfully");
        setOpen(true);

        ApiData.orderId = res?.data?.orderId;
        setApiSchemaData(ApiData);
        router.push({
          pathname: "/billing/corporatebill",
          query: { orderId: res?.data?.orderId },
        });
        // router.push(`/billing/corporatebill?orderId=${res?.data?.orderId}`);
      }
    });
    let timeout;
    timeout = setTimeout(reloadfnc, 2000);

    // if(ApiData?.orderId) {
    //   location.reload()
    // }
    // location.reload
    // router.push(`/billing/corporatebill?orderId=${ApiData?.orderId}`);
  };
  const reloadfnc = () => {
    location.reload();
  };

  const popupModel = () => {
    setShowPopup(true);
  };

  const printInvoiceFun = async () => {
    windowUrl = window.open(
      `/print/invoicePdf?orderId=${orderId}&authToken=${exchangeToken}`
    );
    //setPrintInvoicePdf(true)
    // window.print()
    //windowUrl?.print();
  };

  const printCreditNote = () => {
    window.open(
      //`https://ahll.play.medeintegra.app/print/creditNotePdf?orderId=${orderId}&authToken=${exchangeToken}&creditNoteId=${creditNoteID}`
      `/print/creditNotePdf?orderId=${orderId}&authToken=${exchangeToken}`
    );
  };

  const valueTransferItem = async () => {
    if (!apiSchemaData?.valueTransferInfo?.lineItems?.length) {
      setAlertMessage("Add package for value transfer");
      setAlertMessageStatus(true);
      return;
    }

    let isApproverAvailable = true;

    await iamService
      .getApprovalAuthorityList(
        ApiData?.facilityInfo?.facilityId,
        ApprovalType?.VALUE_TRANSFER
      )
      .then((approvalRes) => {
        if (!approvalRes?.data?.list?.hierarchyList) {
          isApproverAvailable = false;
        }
      });

    if (!isApproverAvailable) {
      setAlertMessage("Cant Value Transfer, No Approver Selected In Master");
      setAlertMessageStatus(true);
      return;
    }

    let valueTransferRequested = 0;
    let packageSelectedForValueTransfer =
      apiSchemaData?.valueTransferInfo?.lineItems?.length;

    let tempMetaInfo = {
      sub: loggedInUser?.resourceId,
      azp: loggedInUser?.clientId,
      createdBy: loggedInUser?.resourceId,
      updatedBy: loggedInUser?.resourceId,
      emailId: loggedInUser?.email,
      role: loggedInUser?.role,
      user_metadata: loggedInUser?.user_metadata,
      facility: loggedInUser?.facilities[0],
    };

    apiSchemaData.valueTransferInfo.metaInfo = tempMetaInfo;
    tableItemData?.map((item: any) => {
      if (
        item.valueTransfer === ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      ) {
        valueTransferRequested = valueTransferRequested + 1;
      }
    });

    if (valueTransferRequested !== packageSelectedForValueTransfer) {
      setAlertMessage(
        `Please select ${valueTransferRequested} packages for value transfer`
      );
      setAlertMessageStatus(true);
      return;
    }
    let tempApiData = { ...ApiData };


    const getCreditNotes = await creditNoteService
      .creditnoteByOrderId(apiSchemaData?.orderId)
      .then((res: any) => res?.data?.CreditNote);

    //document condition
    if (
      documentsRequired === true &&
      tempApiData?.supportedDocuments?.length > 0
    ) {
      let openDate = moment(new Date()).unix();

      let employerToPay = 0;
      let totalAmount = 0;
      let customerToPayInNextorder;
      let amountDueForNextOrder = 0;
      let refundableAmountForNextOrder = 0;
      let creditNoteFromValueTransfer = 0;
      let ValueTransferRequestedAmount = 0;
      let ValueTransferToBeAmount = 0;
      if (getCreditNotes?.length) {
        const creditedAmountFromValueTransfer = getCreditNotes?.reduce(
          (acc: number, item: any) => {
            if (item.creditFor === CreditFor.VALUETRANSFER) {
              acc += item.creditAmount;
            }
            return acc;
          },
          0
        );
        creditNoteFromValueTransfer = creditedAmountFromValueTransfer;
      }

      let tempValueTransferLineItem = tableItemData?.filter(
        (item: any) =>
          item.valueTransfer !==
          ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      );
      tempValueTransferLineItem = tempValueTransferLineItem.concat(
        tempApiData?.valueTransferInfo?.lineItems
      );
      for (let i = 0; i < tempValueTransferLineItem?.length; i++) {
        employerToPay =
          employerToPay +
          (tempValueTransferLineItem[i]?.netValue *
            tempValueTransferLineItem[i]?.sponsorshipInfo?.sponsorship) /
          100;
        employerToPay = Number(employerToPay.toFixed(2))
        totalAmount = totalAmount + tempValueTransferLineItem[i]?.netValue;
        totalAmount = Number(totalAmount.toFixed(2))
        customerToPayInNextorder =
          customerToPayInNextorder +
          (tempValueTransferLineItem[i]?.netValue -
            (tempValueTransferLineItem[i]?.netValue *
              tempValueTransferLineItem[i]?.sponsorshipInfo?.sponsorship) /
            100);
        customerToPayInNextorder = Number(customerToPayInNextorder.toFixed(2))
      }

      if (
        customerToPayInNextorder >
        apiSchemaData?.amountPaid - creditNoteFromValueTransfer
      ) {
        amountDueForNextOrder =
          customerToPayInNextorder -
          (apiSchemaData?.amountPaid - creditNoteFromValueTransfer);
        amountDueForNextOrder = Number(amountDueForNextOrder.toFixed(2))
      } else if (
        customerToPayInNextorder <
        apiSchemaData?.amountPaid - creditNoteFromValueTransfer
      ) {
        refundableAmountForNextOrder =
          apiSchemaData?.amountPaid -
          creditNoteFromValueTransfer -
          customerToPayInNextorder;
        refundableAmountForNextOrder = Number(refundableAmountForNextOrder.toFixed)
      }

      tempApiData.status = MedexOrderStatus?.VALUE_TRANSFER_APPROVAL_PENDING;
      tempApiData.lineItems = tableItemData;

      let approvalHierarchyId: any = "";
      let approvalLogList: any;
      let approvalLogBody = {};
      let approverEmailId = "";

      console.log(tempApiData, "tempApiDatatempApiDatatempApiData");

      await iamService
        .getApprovalAuthorityList(
          ApiData?.facilityInfo?.facilityId,
          ApprovalType?.VALUE_TRANSFER
        )
        .then((approvalRes) => {
          approvalRes.data.list.hierarchyList.map((authorityInfo: any) => {
            authorityInfo.status = ApprovalStatus?.PENDING;
            if (authorityInfo.level == 1) {
              setCurrentApprover(authorityInfo);
              approverEmailId = authorityInfo.email;

              approvalLogBody = {
                status: ApprovalStatus?.PENDING,
                approvalType: ApprovalType?.VALUE_TRANSFER,
                sourceId: ApiData.orderId,
                currentApproverInfo: authorityInfo,
                changeLog: approvalRes?.data?.list?.hierarchyList,
              };
              approvalLogList = approvalRes?.data?.list?.hierarchyList;
            }
          });
          setApprovalsList(approvalRes.data.list);
        });

      await ordersService.createApprovallog(approvalLogBody).then((res) => {
        approvalHierarchyId = res?.data?.approvalHierarchyLog;
      });

      var data: any = {
        customerName: ApiData?.customerInfo?.fullName,
        customerAge: ApiData?.customerInfo?.age,
        customerGender: ApiData?.customerInfo?.gender,
        customerUhid: ApiData?.customerInfo?.appUserDisplayId,
        customerMobile: ApiData?.customerInfo?.phone,
        customerEmail: ApiData?.customerInfo?.email,
        customerAdress: ApiData?.customerInfo?.address,
        email: approverEmailId,
        approvalHierarchyId: approvalHierarchyId,
        approvalLog: [],

        orderInfo: {
          orderID: ApiData?.orderId,
          orderDisplayID: ApiData?.orderDisplayId,
          orderType: ApiData?.orderType,
          orderStatus: ApiData?.status,
          billNo: ApiData?.orderBillId,

          cancellationReason: ApiData?.cancelInfo?.cancelReason,
          cancelReqRaisedAt: dateNew(ApiData?.cancelInfo?.cancelledAt),
          refundableAmount: Number(refundableAmountForNextOrder.toFixed(2)),
          amountDue: Number(amountDueForNextOrder.toFixed(2)),

          valueTransferLineItems: [],

          lineItems: [],

          totalAmount: Number(newOrderTotalAmount.toFixed(2)),
          afterDiscountAmount: Number(ApiData?.totalAfterDiscount.toFixed(2)),
          amountSponsored: Number(employerToPay.toFixed(2)),
          amountPaid: Number(ApiData?.totalPaidAmount.toFixed(2)),
          taxAmount: ApiData?.taxAfterDiscount
            ? ApiData?.taxAfterDiscount
            : ApiData?.taxAmount
              ? ApiData?.taxAmount
              : 0,
        },
      };

      data.baseUrlRoute = "approvalEmail.html";

      if (tempApiData?.lineItems?.length > 0) {
        tableItemData?.map((lineItemsData: any, idx: any) => {
          if (
            lineItemsData.valueTransfer ===
            ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
          ) {
            lineItemsData.customerToPay =
              lineItemsData?.netValue -
              (lineItemsData?.netValue *
                lineItemsData?.sponsorshipInfo?.sponsorship) /
              100;
            lineItemsData.customerToPay = Number((lineItemsData?.customerToPay).toFixed(2))
            lineItemsData.sponsorshipAmount =
              (lineItemsData?.netValue *
                lineItemsData?.sponsorshipInfo?.sponsorship) /
              100;
            lineItemsData.sponsorshipAmount = Number((lineItemsData.sponsorshipAmount).toFixed(2))
            lineItemsData.index = idx + 1;
            data?.orderInfo?.lineItems.push(lineItemsData);
            ValueTransferRequestedAmount = Number(ValueTransferRequestedAmount.toFixed(2)) +
              (Number((lineItemsData?.totalAfterDiscount).toFixed(2)) - Number((lineItemsData?.sponsorshipAmount).toFixed(2)))
          }
        });
        console.log(tempApiData?.valueTransferInfo?.lineItems, "tempApiData?.valueTransferInfo?.lineItems");

        tempApiData?.valueTransferInfo?.lineItems?.map(
          (lineItemsData: any, idx: any) => {
            lineItemsData.customerToPay =
              lineItemsData?.netValue -
              (lineItemsData?.netValue *
                lineItemsData?.sponsorshipInfo?.sponsorship) /
              100;
              lineItemsData.customerToPay = Number((lineItemsData?.customerToPay).toFixed(2))
            lineItemsData.sponsorshipAmount =
              (lineItemsData?.netValue *
                lineItemsData?.sponsorshipInfo?.sponsorship) /
              100;
            lineItemsData.sponsorshipAmount = Number((lineItemsData?.sponsorshipAmount).toFixed(2))
            lineItemsData.totalAfterDiscount = Number((lineItemsData?.customerToPay).toFixed(2)) + Number((lineItemsData?.sponsorshipAmount).toFixed(2))
            // lineItemsData?.netValue -
            // (lineItemsData?.netValue *
            //   lineItemsData?.sponsorshipInfo?.sponsorship) /
            // 100;
            lineItemsData.index = idx + 1;
            data?.orderInfo?.valueTransferLineItems.push(lineItemsData);
            ValueTransferToBeAmount = Number(ValueTransferToBeAmount.toFixed(2)) +
              (Number((lineItemsData?.totalAfterDiscount).toFixed(2)) - Number((lineItemsData?.sponsorshipAmount).toFixed(2)))
          }
        );
      }

      let tempRefundableAmount = Number(ValueTransferRequestedAmount.toFixed(2)) - Number(ValueTransferToBeAmount.toFixed(2));

      if (tempRefundableAmount <= 0) {
        data.orderInfo.amountDue = Number(-(tempRefundableAmount).toFixed(2));
      } else {
        data.orderInfo.refundableAmount = Number(tempRefundableAmount.toFixed(2))
      }
      tempApiData.valueTransferInfo.employerToPay = Number(employerToPay.toFixed(2));
      tempApiData.valueTransferInfo.totalAmount = Number(totalAmount.toFixed(2));
      tempApiData.valueTransferInfo.refundAmount =
        Number((data?.orderInfo?.refundableAmount).toFixed(2));
      tempApiData.valueTransferInfo.amountDue = Number((data?.orderInfo?.amountDue).toFixed(2));

      console.log("vjdbfhvdf",tempApiData )


      if (approvalLogList?.length > 0) {
        // console.log("logggg1", approvalLogList,ApiData?.lineItems)
        approvalLogList?.map((item: any) => {
          data?.approvalLog?.push(item);
        });
      }

      let newOrderLineitems = tableItemData?.filter((item: any) => {
        if (
          item?.valueTransfer !==
          ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
        ) {
          return item;
        }
      });

      newOrderLineitems.push(tempApiData?.valueTransferInfo?.lineItems);

      console.log("kjfjbhjdfb", tempApiData, data)

      let valueTransferSource = ` <!DOCTYPE html>
      <html>
        <script>
          function approve(url) {
              window.open(url);
          }
          function reject(url) {
              window.open(url);
          }
         // window.addEventListener("load", fill_template);
          // alert("hello")
      
        </script>
        <!-- <script src="./orderApprovalTemplate-variables.js"></script> -->
        <script src="https://cdn.jsdelivr.net/npm/handlebars@4.7.7/dist/handlebars.min.js"></script>
      
        <!-- <script src="https://cdnjs.cloudflare.com/ajax/libs/handlebars.js/4.7.7/handlebars.min.js" integrity="sha512-RNLkV3d+aLtfcpEyFG8jRbnWHxUqVZozacROI4J2F1sTaDqo1dPQYs01OMi1t1w9Y2FdbSCDSQ2ZVdAC8bzgAg==" crossorigin="anonymous" referrerpolicy="no-referrer"></script> -->
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      
       <body>
       <div style="float: right; margin-right:10px; margin-top:20px">
       <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI}" style="background-color: #4caf50;
       border: none;
        color: white;
        padding: 10px 25px;
        text-align: center;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        border-radius: 10px;
        margin: 4px 2px;
        cursor: pointer;">Take Action</a>
         </div>
         <p style="font-size: 20px";>Dear Authoriser, please find the details of line items for which value transfer is requested. Kindly do the needful. </p>
        <br />
        <div>
        <hr>
         <div>
         
           <h5 style="font-size:16px">Customer Details:</h5>
           <table style="width: 100%;">
           <thead>
             <tr>
                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Info:</th>
                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Identifier(UHID): </th>
                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Contact Info: </th>
                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Address: </th>
             </tr>
           </thead>
          <tbody>
             <tr>
                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerName}}, {{customerAge}} ,{{customerGender}}</td>
                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerUhid}}</td>
                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerMobile}}, {{customerEmail}}</td>
                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerAdress}}</td>
             </tr>
           </tbody>
         </table>
          <h5 style="font-size:16px">Additional Information:</h5>
          <table style="width: 100%;">
          <thead>
            <tr>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Order Id:</th>
                
            </tr>
          </thead>
         <tbody>
            <tr>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px">{{orderInfo.orderDisplayID}}</td>
                
            </tr>
          </tbody>
        </table>
        
          <h5 style="font-size:16px">Value Transfer from Package: </h5>
          <table style="width: 100%;">
              <thead>
                  <tr>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Package Name</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Tax Amount</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Sponsored Amount</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer To Pay</th>
                  </tr>
              </thead>
              <tbody>
                  {{#each orderInfo.lineItems}}
                  <tr>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{taxAmount}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{netValue}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{sponsorshipAmount}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerToPay}}</td>

                  </tr>
                  {{/each}}
              </tbody>
          </table>
          <h5 style="font-size:16px">Value Transfer To Package: </h5>
          <table style="width: 100%;">
              <thead>
              <tr>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Package Name</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Tax Amount</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Sponsored Amount</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer To Pay</th>

          </tr>
              </thead>
              <tbody>
                  {{#each orderInfo.valueTransferLineItems}}
                  <tr>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{taxAmount}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{netValue}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{sponsorshipAmount}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerToPay}}</td>
                  </tr>
                  {{/each}}
              </tbody>
          </table>
          <table style="width: 100%;">
            <thead>
              <tr>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Total Amount</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Sponsored</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Paid</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Refundable Amount</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Due</th>
                
               
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.totalAmount}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountSponsored}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountPaid}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.refundableAmount}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountDue}}</td>
                
              </tr>
             </tbody>
          </table>

          <h5 style="font-size:16px">Approval Information:</h5>
          <table style="width: 100%;">
          <thead>
              <tr>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Level</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Approver Name</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Role</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Status</th>
                 
              </tr>
          </thead>
          <tbody>
                        {{#each approvalLog}}

              <tr>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{level}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{name}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{role}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}}</td>
                 </tr>
                          {{/each}}
              
          </tbody>
      </table>
        
          <div style="float: right; margin-right:10px; margin-top:20px">
          <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI}" style="background-color: #4caf50;
          border: none;
           color: white;
           padding: 10px 25px;
           text-align: center;
           text-decoration: none;
           display: inline-block;
           font-size: 16px;
           border-radius: 10px;
           margin: 4px 2px;
           cursor: pointer;">Take Action</a>
          </div>
       </body>
       
      </html>`;

      var template: any = Handlebars.compile(valueTransferSource);
      let finalTemplateData: any = template(data);

      let emailBody = {
        emails: [
          {
            templateId: "email_trigger",
            email: approverEmailId,
            // email: 'nitesh.t@hng.co.in',
            subject: "Corporate Value Transfer Approval Requested",
            templateData: finalTemplateData,
          },
        ],
      };

      

      await ordersService
        .approvalEmailTriggering(emailBody.emails)
        .then((res: any) => {
          console.log(res, emailBody?.emails, "emi email response");
        });

      ordersService.createOrdersData(tempApiData).then((res) => {
        if (res?.data?.status == "Success") {
          setTitleDatavalue("Updated Successfully");
          setOpen(true);

          router.push({
            pathname: "/billing/corporatebill",
            query: { orderId: res?.data?.orderId },
          });
          // router.push(`/billing/corporatebill?orderId=${res?.data?.orderId}`);
        }
      });

      setValueTransferModal(false);
    }
    else if (documentsRequired === false || undefined) {
      let openDate = moment(new Date()).unix();
      (tempApiData.openInfo.openedAt = openDate),
        (tempApiData.status =
          MedexOrderStatus?.VALUE_TRANSFER_APPROVAL_PENDING),
        (tempApiData.orderType = MedexOrderType?.CORPORATE_AGREEMENT);
      tempApiData.lineItems = tableItemData;

      let employerToPay = 0;
      let newOrderTotalAmount = 0;
      let customerToPayInNextorder = 0;
      let amountDueForNextOrder = 0;
      let refundableAmountForNextOrder = 0;
      let creditNoteFromValueTransfer = 0;

      if (getCreditNotes?.length) {
        const creditedAmountFromValueTransfer = getCreditNotes?.reduce(
          (acc: number, item: any) => {
            if (item.creditFor === CreditFor.VALUETRANSFER) {
              acc += item.creditAmount;
            }
            return acc;
          },
          0
        );
        creditNoteFromValueTransfer = creditedAmountFromValueTransfer;
      }

      let tempValueTransferLineItem = tableItemData?.filter(
        (item: any) =>
          item.valueTransfer !==
          ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      );

      tempValueTransferLineItem = tempValueTransferLineItem.concat(
        tempApiData?.valueTransferInfo?.lineItems
      );

      for (let i = 0; i < tempValueTransferLineItem?.length; i++) {
        employerToPay =
          employerToPay +
          (Number(tempValueTransferLineItem[i]?.netValue) *
            Number(tempValueTransferLineItem[i]?.sponsorshipInfo?.sponsorship)) /
          100;
        employerToPay = Number(employerToPay.toFixed(2))

        newOrderTotalAmount =
          newOrderTotalAmount + Number(tempValueTransferLineItem[i]?.netValue);
        newOrderTotalAmount = Number((newOrderTotalAmount).toFixed(2))
        customerToPayInNextorder =
          customerToPayInNextorder +
          (tempValueTransferLineItem[i]?.netValue -
            (tempValueTransferLineItem[i]?.netValue *
              tempValueTransferLineItem[i]?.sponsorshipInfo?.sponsorship) /
            100);
        customerToPayInNextorder = Number(customerToPayInNextorder.toFixed(2))
      }
      //#region commented By RK

      // if (
      //   customerToPayInNextorder >
      //   apiSchemaData?.amountPaid - creditNoteFromValueTransfer
      // ) {
      //   amountDueForNextOrder =
      //     customerToPayInNextorder -
      //     (apiSchemaData?.amountPaid - creditNoteFromValueTransfer);
      // } else if (
      //   customerToPayInNextorder <
      //   apiSchemaData?.amountPaid - creditNoteFromValueTransfer
      // ) {
      //   refundableAmountForNextOrder =
      //     apiSchemaData?.amountPaid -
      //     creditNoteFromValueTransfer -
      //     customerToPayInNextorder;
      // }

      //#endregion

      let approvalHierarchyId: any = "";
      let approvalLogList: any;
      let approvalLogBody = {};
      let approverEmailId = "";

      await iamService
        .getApprovalAuthorityList(
          ApiData?.facilityInfo?.facilityId,
          ApprovalType?.VALUE_TRANSFER
        )
        .then((approvalRes) => {
          approvalRes.data.list.hierarchyList.map((authorityInfo: any) => {
            authorityInfo.status = ApprovalStatus?.PENDING;
            if (authorityInfo.level == 1) {
              setCurrentApprover(authorityInfo);
              approverEmailId = authorityInfo.email;

              approvalLogBody = {
                status: ApprovalStatus?.PENDING,
                approvalType: ApprovalType?.VALUE_TRANSFER,
                sourceId: ApiData.orderId,
                currentApproverInfo: authorityInfo,
                changeLog: approvalRes?.data?.list?.hierarchyList,
              };
              approvalLogList = approvalRes?.data?.list?.hierarchyList;
            }
          });
          setApprovalsList(approvalRes.data.list);
        });

      await ordersService.createApprovallog(approvalLogBody).then((res) => {
        approvalHierarchyId = res?.data?.approvalHierarchyLog;
      });

      var data: any = {
        customerName: ApiData?.customerInfo?.fullName,
        customerAge: ApiData?.customerInfo?.age,
        customerGender: ApiData?.customerInfo?.gender,
        customerUhid: ApiData?.customerInfo?.appUserDisplayId,
        customerMobile: ApiData?.customerInfo?.phone,
        customerEmail: ApiData?.customerInfo?.email,
        customerAdress: ApiData?.customerInfo?.address,
        email: approverEmailId,
        approvalHierarchyId: approvalHierarchyId,
        approvalLog: [],

        orderInfo: {
          orderID: ApiData?.orderId,
          orderDisplayID: ApiData?.orderDisplayId,
          orderType: ApiData?.orderType,
          orderStatus: ApiData?.status,
          billNo: ApiData?.orderBillId,

          cancellationReason: ApiData?.cancelInfo?.cancelReason,
          cancelReqRaisedAt: dateNew(ApiData?.cancelInfo?.cancelledAt),
          refundableAmount: refundableAmountForNextOrder,
          amountDue: amountDueForNextOrder,

          valueTransferLineItems: [],

          lineItems: [],

          totalAmount: newOrderTotalAmount,
          afterDiscountAmount: ApiData?.totalAfterDiscount,
          amountSponsored: employerToPay,
          amountPaid: ApiData?.totalPaidAmount,
          taxAmount: ApiData?.taxAfterDiscount
            ? ApiData?.taxAfterDiscount
            : ApiData?.taxAmount
              ? ApiData?.taxAmount
              : 0,
        },
      };

      data.baseUrlRoute = "approvalEmail.html";
      let ValueTransferRequestedAmount = 0;
      let ValueTransferToBeAmount = 0;
      if (tempApiData?.lineItems?.length > 0) {
        tableItemData?.map((lineItemsData: any, idx: any) => {
          if (
            lineItemsData.valueTransfer ===
            ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
          ) {
            lineItemsData.customerToPay =
              lineItemsData?.netValue -
              (lineItemsData?.netValue *
                lineItemsData?.sponsorshipInfo?.sponsorship) /
              100;
            lineItemsData.customerToPay = Number((lineItemsData?.customerToPay).toFixed(2))
            lineItemsData.sponsorshipAmount =
              (lineItemsData?.netValue *
                lineItemsData?.sponsorshipInfo?.sponsorship) /
              100;
            lineItemsData.sponsorshipAmount = Number((lineItemsData?.sponsorshipAmount).toFixed(2))
            lineItemsData.index = idx + 1;
            data?.orderInfo?.lineItems.push(lineItemsData);
            ValueTransferRequestedAmount = Number(ValueTransferRequestedAmount) +
              Number(lineItemsData?.customerToPay)
          }
        });
        tempApiData?.valueTransferInfo?.lineItems?.map(
          (lineItemsData: any, idx: any) => {
            lineItemsData.customerToPay =
              lineItemsData?.netValue -
              (lineItemsData?.netValue *
                lineItemsData?.sponsorshipInfo?.sponsorship) /
              100;
            lineItemsData.customerToPay =  Number((lineItemsData?.customerToPay).toFixed(2))
            lineItemsData.sponsorshipAmount =
              (lineItemsData?.netValue *
                lineItemsData?.sponsorshipInfo?.sponsorship) /
              100;
            lineItemsData.sponsorshipAmount = Number((lineItemsData?.sponsorshipAmount).toFixed(2))
            // lineItemsData.totalAfterDiscount =
            // lineItemsData?.netValue -
            // (lineItemsData?.netValue *
            //   lineItemsData?.sponsorshipInfo?.sponsorship) /
            // 100;
            lineItemsData.index = idx + 1;
            data?.orderInfo?.valueTransferLineItems.push(lineItemsData);
            ValueTransferToBeAmount = Number(ValueTransferToBeAmount.toFixed(2)) + Number((lineItemsData?.customerToPay).toFixed(2))
          }
        );
      }
      let tempRefundableAmount = Number(ValueTransferRequestedAmount.toFixed(2)) - Number(ValueTransferToBeAmount.toFixed(2));

      if (tempRefundableAmount <= 0) {
        data.orderInfo.amountDue = Number(-(tempRefundableAmount).toFixed(2));
      } else {
        data.orderInfo.refundableAmount = Number(tempRefundableAmount.toFixed(2))
      }

      tempApiData.valueTransferInfo.employerToPay = Number((employerToPay)?.toFixed(2));
      tempApiData.valueTransferInfo.totalAmount = Number(Number(newOrderTotalAmount).toFixed(2))
      tempApiData.valueTransferInfo.refundAmount =
        Number((data?.orderInfo?.refundableAmount).toFixed(2));
      tempApiData.valueTransferInfo.amountDue = Number((data?.orderInfo?.amountDue)?.toFixed(2));

      if (approvalLogList?.length > 0) {
        approvalLogList?.map((item: any) => {
          data.approvalLog.push(item);
        });
      }

      let valueTransferSource = ` <!DOCTYPE html>
      <html>
        <script>
          function approve(url) {
              window.open(url);
          }
          function reject(url) {
              window.open(url);
          }
         // window.addEventListener("load", fill_template);
          // alert("hello")
      
        </script>
        <!-- <script src="./orderApprovalTemplate-variables.js"></script> -->
        <script src="https://cdn.jsdelivr.net/npm/handlebars@4.7.7/dist/handlebars.min.js"></script>
      
        <!-- <script src="https://cdnjs.cloudflare.com/ajax/libs/handlebars.js/4.7.7/handlebars.min.js" integrity="sha512-RNLkV3d+aLtfcpEyFG8jRbnWHxUqVZozacROI4J2F1sTaDqo1dPQYs01OMi1t1w9Y2FdbSCDSQ2ZVdAC8bzgAg==" crossorigin="anonymous" referrerpolicy="no-referrer"></script> -->
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      
       <body>
       <div style="float: right; margin-right:10px; margin-top:20px">
       <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI}" style="background-color: #4caf50;
       border: none;
        color: white;
        padding: 10px 25px;
        text-align: center;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        border-radius: 10px;
        margin: 4px 2px;
        cursor: pointer;">Take Action</a>
         </div>
         <p style="font-size: 20px";>Dear Authoriser, please find the details of line items for which value transfer is requested. Kindly do the needful. </p>
        <br />
        <div>
        <hr>
         <div>
         
           <h5 style="font-size:16px">Customer Details:</h5>
           <table style="width: 100%;">
           <thead>
             <tr>
                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Info:</th>
                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Identifier(UHID): </th>
                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Contact Info: </th>
                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Address: </th>
             </tr>
           </thead>
          <tbody>
             <tr>
                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerName}}, {{customerAge}} ,{{customerGender}}</td>
                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerUhid}}</td>
                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerMobile}}, {{customerEmail}}</td>
                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerAdress}}</td>
             </tr>
           </tbody>
         </table>
          <h5 style="font-size:16px">Additional Information:</h5>
          <table style="width: 100%;">
          <thead>
            <tr>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Order Id:</th>
                
            </tr>
          </thead>
         <tbody>
            <tr>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px">{{orderInfo.orderDisplayID}}</td>
                
            </tr>
          </tbody>
        </table>
        
          <h5 style="font-size:16px">Value Transfer from Package: </h5>
          <table style="width: 100%;">
              <thead>
                  <tr>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Package Name</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Tax Amount</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Sponsored Amount</th>
                      <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer To Pay</th>
                  </tr>
              </thead>
              <tbody>
                  {{#each orderInfo.lineItems}}
                  <tr>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{taxAmount}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{netValue}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{sponsorshipAmount}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerToPay}}</td>

                  </tr>
                  {{/each}}
              </tbody>
          </table>
          <h5 style="font-size:16px">Value Transfer To Package: </h5>
          <table style="width: 100%;">
              <thead>
              <tr>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Package Name</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Tax Amount</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Sponsored Amount</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer To Pay</th>

          </tr>
              </thead>
              <tbody>
                  {{#each orderInfo.valueTransferLineItems}}
                  <tr>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{taxAmount}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{netValue}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{sponsorshipAmount}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerToPay}}</td>
                  </tr>
                  {{/each}}
              </tbody>
          </table>
          <table style="width: 100%;">
            <thead>
              <tr>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Total Amount</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Sponsored</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Paid</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Refundable Amount</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Due</th>
                
               
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.totalAmount}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountSponsored}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountPaid}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.refundableAmount}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountDue}}</td>
                
              </tr>
             </tbody>
          </table>

          <h5 style="font-size:16px">Approval Information:</h5>
          <table style="width: 100%;">
          <thead>
              <tr>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Level</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Approver Name</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Role</th>
                  <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Status</th>
                 
              </tr>
          </thead>
          <tbody>
                        {{#each approvalLog}}

              <tr>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{level}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{name}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{role}}</td>
                  <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}}</td>
                 </tr>
                          {{/each}}
              
          </tbody>
      </table>
        
          <div style="float: right; margin-right:10px; margin-top:20px">
          <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI}" style="background-color: #4caf50;
          border: none;
           color: white;
           padding: 10px 25px;
           text-align: center;
           text-decoration: none;
           display: inline-block;
           font-size: 16px;
           border-radius: 10px;
           margin: 4px 2px;
           cursor: pointer;">Take Action</a>
          </div>
       </body>
       
      </html>`;

      var template: any = Handlebars.compile(valueTransferSource);
      let finalTemplateData: any = template(data);

      console.log("gnfdgh",tempApiData, data)

      let emailBody = {
        emails: [
          {
            templateId: "email_trigger",
            email: approverEmailId,
            // email: "nitesh.t@hng.co.in",
            subject: "Corporate Value Transfer Email Approval",
            templateData: finalTemplateData,
          },
        ],
      };

      await ordersService
        .approvalEmailTriggering(emailBody?.emails)
        .then((res: any) => {
        });

        console.log(tempApiData,"tempApiData for value Transfer");
      ordersService.createOrdersData(tempApiData).then((res) => {
        if (res?.data?.status == "Success") {
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push({
            pathname: "/billing/corporatebill",
            query: { orderId: res?.data?.orderId },
          });
         
        }
      });

      setValueTransferModal(false);
    } else {
      setAlertMessage("Documents Required");
      setAlertMessageStatus(true);
      setValueTransferModal(false);
    }
  };

  const retailValueTransferItem = async () => {
    apiSchemaData.totalAmount = ApiData?.totalAmount;
    apiSchemaData.totalAfterDiscount = ApiData?.totalAfterDiscount;
    let valueTransferRequested = 0;
    let packageSelectedForValueTransfer =
      apiSchemaData?.valueTransferInfo?.lineItems?.length;

    let tempMetaInfo = {
      sub: loggedInUser?.resourceId,
      azp: loggedInUser?.clientId,
      createdBy: loggedInUser?.resourceId,
      updatedBy: loggedInUser?.resourceId,
      emailId: loggedInUser?.email,
      role: loggedInUser?.role,
      user_metadata: loggedInUser?.user_metadata,
      facility: loggedInUser?.facilities[0],
    };

    apiSchemaData.valueTransferInfo.metaInfo = tempMetaInfo;

    tableItemData?.map((item: any) => {
      if (
        item.valueTransfer === ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      ) {
        valueTransferRequested = valueTransferRequested + 1;
      }
    });

    if (valueTransferRequested !== packageSelectedForValueTransfer) {
      setAlertMessage(
        `Please select ${valueTransferRequested} packages for value transfer`
      );
      setAlertMessageStatus(true);
      return;
    }

    let isApproverSelected = true;
    if (!isApproverSelected) {
      setAlertMessage("Cant Value Transfer, No Approver Selected In Master");
      setAlertMessageStatus(true);
      return;
    }

    const tempApiData: any = { ...apiSchemaData };
    tempApiData.lineItems = tableItemData;
    tempApiData.status = MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING;
    setApiData({ ...tempApiData });
    setApiSchemaData({ ...tempApiData });
    setRetialValueTransferModal(false);

    let approvalHierarchyId: any = "";
    let approvalLogList: any;
    let approvalLogBody = {};
    let approverEmailId = "";

    await iamService
      .getApprovalAuthorityList(
        ApiData?.facilityInfo?.facilityId,
        ApprovalType?.VALUE_TRANSFER
      )
      .then((approvalRes) => {
        if (!approvalRes?.data?.list?.hierarchyList) {
          isApproverSelected = false;
          return;
        }
        approvalRes?.data?.list?.hierarchyList.map((authorityInfo: any) => {
          authorityInfo.status = ApprovalStatus?.PENDING;
          if (authorityInfo?.level == 1) {
            setCurrentApprover(authorityInfo);
            approverEmailId = authorityInfo?.email;

            approvalLogBody = {
              status: ApprovalStatus?.PENDING,
              approvalType: ApprovalType?.VALUE_TRANSFER,
              sourceId: ApiData?.orderId,
              currentApproverInfo: authorityInfo,
              changeLog: approvalRes?.data?.list?.hierarchyList,
            };
            approvalLogList = approvalRes?.data?.list?.hierarchyList;
          }
        });
        setApprovalsList(approvalRes?.data?.list);
      });

    await ordersService.createApprovallog(approvalLogBody).then((res) => {
      // console.log(res,approvalLogBody, "approval log creation emi")
      approvalHierarchyId = res?.data?.approvalHierarchyLog;
    });

    var data: any = {
      customerName: ApiData?.customerInfo?.fullName,
      customerAge: ApiData?.customerInfo?.age,
      customerGender: ApiData?.customerInfo?.gender,
      customerUhid: ApiData?.customerInfo?.appUserDisplayId,
      customerMobile: ApiData?.customerInfo?.phone,
      customerEmail: ApiData?.customerInfo?.email,
      customerAdress: ApiData?.customerInfo?.address,
      email: approverEmailId,
      approvalHierarchyId: approvalHierarchyId,
      approvalLog: [],

      orderInfo: {
        orderID: ApiData?.orderId,
        orderDisplayID: ApiData?.orderDisplayId,
        orderType: ApiData?.orderType,
        orderStatus: ApiData?.status,
        billNo: ApiData?.orderBillId,

        valueTransferLineItems: [],

        lineItems: [],

        totalAmount: 0,
        afterDiscountAmount: Number(ApiData?.totalAfterDiscount).toFixed(2),
        amountPaid: Number(ApiData?.totalPaidAmount).toFixed(2),
        amountDue: 0,
        customerToPay: 0,
        refundAmount: 0,
        taxAmount: Number(ApiData?.taxAfterDiscount)
          ? Number(ApiData?.taxAfterDiscount).toFixed(2)
          : Number(ApiData?.taxAmount).toFixed(2)
            ? Number(ApiData?.taxAmount).toFixed(2)
            : 0,
      },
    };

    let newOrderLineItems: any = [];

    data.baseUrlRoute = "approvalEmail.html";

    let ValueTransferRequestedAmount = 0;
    let ValueTransferToBeAmount = 0;
    if (tempApiData?.lineItems?.length > 0) {
      tableItemData?.map((lineItemsData: any, idx: any) => {
        if (
          lineItemsData.valueTransfer ==
          ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
        ) {
          lineItemsData.customerToPay = Number(lineItemsData?.totalAfterDiscount)
          // Number(
          //   Number(lineItemsData?.totalAfterDiscount).toFixed(2)
          // );

          console.log(lineItemsData, "line items data for order item");
          lineItemsData.index = idx + 1;
          data?.orderInfo?.lineItems?.push(lineItemsData);
          ValueTransferRequestedAmount = Number(ValueTransferRequestedAmount) + Number(lineItemsData?.totalAfterDiscount)
        } else {
          newOrderLineItems?.push(lineItemsData);
        }
      });
      tempApiData?.valueTransferInfo?.lineItems?.map(
        (lineItemsData: any, idx: any) => {
          console.log(
            lineItemsData,
            Number(lineItemsData?.totalAfterDiscount),
            "line item data for customer to pay"
          );
          lineItemsData.customerToPay = Number(
            lineItemsData?.totalAfterDiscount
          ).toFixed(2);
          // data.orderInfo.customerToPay=data?.orderInfo?.customerToPay+Number(lineItemsData?.totalAfterDiscount)
          lineItemsData.index = idx + 1;
          data?.orderInfo?.valueTransferLineItems?.push(lineItemsData);
          newOrderLineItems?.push(lineItemsData);
          ValueTransferToBeAmount = Number(ValueTransferToBeAmount) + Number(lineItemsData?.totalAfterDiscount);
        }
      );
    }
    let tempCustomerToPay = 0;

    newOrderLineItems?.map((item: any) => {
      tempCustomerToPay =
        Number(tempCustomerToPay) +
        Number(Number(item?.totalAfterDiscount).toFixed(2));
      data.orderInfo.customerToPay = Number(
        (
          Number(data?.orderInfo?.customerToPay) +
          Number(item?.totalAfterDiscount)
        ).toFixed(2)
      );
      data.orderInfo.totalAfterDiscount = Number(
        (Number(data?.orderInfo?.customerToPay) +
          Number(item?.totalAfterDiscount)).toFixed(2));
      data.orderInfo.totalAmount =
        Number(data?.orderInfo?.totalAmount) + Number(item?.netValue);
    });

    if (
      tempApiData?.discountInfo?.planCategory ===
      DiscountApplyingAs.DiscretionaryDiscount && (tempApiData?.discountInfo?.discountStatus === DiscountStatus.canProceed || tempApiData?.discountInfo?.discountStatus === DiscountStatus.approved)
    ) {
      let tempTotalAfterDiscount = Number(data?.orderInfo?.totalAmount);
      let discountValue =
        tempApiData?.discountInfo?.discountInfo?.discountValue;
      let discountIn = tempApiData?.discountInfo?.discountInfo?.discountType;

      if (discountValue > 0 && discountIn === DiscountType.PERCENTAGE) {
        tempTotalAfterDiscount =
          Number(tempTotalAfterDiscount) -
          (Number(tempTotalAfterDiscount) * Number(discountValue)) / 100;
      } else if (
        Number(discountValue) > 0 &&
        discountIn === DiscountType.RUPEE &&
        Number(discountValue) < Number(data?.orderInfo?.totalAfterDiscount)
      ) {
        tempTotalAfterDiscount =
          Number(data?.orderInfo?.totalAfterDiscount) - Number(discountValue);
      }
      data.orderInfo.totalAfterDiscount = Number(
        Number(tempTotalAfterDiscount).toFixed(2)
      );
      data.orderInfo.customerToPay = Number(
        Number(tempTotalAfterDiscount).toFixed(2)
      );
    }

    //#region commented By RK
    // if (
    //   Number(data?.orderInfo?.customerToPay) < Number(tempApiData?.amountPaid)
    // ) {
    //   let tempRefundableAmount =
    //     Number(tempApiData?.amountPaid) -
    //     Number(data?.orderInfo?.customerToPay) - Number(tempApiData?.valueTransferRefundedAmount ? tempApiData?.valueTransferRefundedAmount : 0);
    //   data.orderInfo.refundAmount = tempRefundableAmount > 0 ? Math.round(tempRefundableAmount) : 0;
    // }
    // if (
    //   Number(data?.orderInfo?.customerToPay) > Number(tempApiData?.amountPaid)
    // ) {
    //   data.orderInfo.amountDue =
    //     Number(data?.orderInfo?.customerToPay) -
    //     Number(tempApiData?.amountPaid) + Number(tempApiData?.valueTransferRefundedAmount ? tempApiData?.valueTransferRefundedAmount : 0);
    // }
    //#endregion

    let tempRefundableAmount = Number(ValueTransferRequestedAmount) - Number(ValueTransferToBeAmount);

    if (tempRefundableAmount <= 0) {
      data.orderInfo.amountDue = -Number(tempRefundableAmount.toFixed(2));
    } else {
      data.orderInfo.refundAmount = Number(tempRefundableAmount.toFixed(2));
    }

    // data.orderInfo.amountDue = data.orderInfo.amountDue > 0 ? Number(
    //   Number(data.orderInfo.amountDue).toFixed(2)
    // ) : 0;

    if (approvalLogList?.length > 0) {
      // console.log("logggg1", approvalLogList,ApiData?.lineItems)
      approvalLogList?.map((item: any) => {
        data?.approvalLog?.push(item);
      });
    }

    tempApiData.valueTransferInfo.customerToPay = Number(
      Number(data?.orderInfo?.customerToPay).toFixed(2)
    );
    tempApiData.valueTransferInfo.refundAmount = Number(
      Number(data?.orderInfo?.refundAmount).toFixed(2)
    );
    tempApiData.valueTransferInfo.amountDue = Number(
      Number(data?.orderInfo?.amountDue).toFixed(2)
    );
    console.log("valuesfromdatashiiii7", data);
    let valueTransferSource = ` <!DOCTYPE html>
    <html>
      <script>
        function approve(url) {
            window.open(url);
        }
        function reject(url) {
            window.open(url);
        }
       // window.addEventListener("load", fill_template);
        // alert("hello")
    
      </script>
      <!-- <script src="./orderApprovalTemplate-variables.js"></script> -->
      <script src="https://cdn.jsdelivr.net/npm/handlebars@4.7.7/dist/handlebars.min.js"></script>
    
      <!-- <script src="https://cdnjs.cloudflare.com/ajax/libs/handlebars.js/4.7.7/handlebars.min.js" integrity="sha512-RNLkV3d+aLtfcpEyFG8jRbnWHxUqVZozacROI4J2F1sTaDqo1dPQYs01OMi1t1w9Y2FdbSCDSQ2ZVdAC8bzgAg==" crossorigin="anonymous" referrerpolicy="no-referrer"></script> -->
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    
     <body>
     <div style="float: right; margin-right:10px; margin-top:20px">
     <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI}" style="background-color: #4caf50;
     border: none;
      color: white;
      padding: 10px 25px;
      text-align: center;
      text-decoration: none;
      display: inline-block;
      font-size: 16px;
      border-radius: 10px;
      margin: 4px 2px;
      cursor: pointer;">Take Action</a>
       </div>
       <p style="font-size: 20px";>Dear Authoriser, please find the details of line items for which value transfer is requested. Kindly do the needful. </p>
      <br />
      <div>
      <hr>
       <div>
       
         <h5 style="font-size:16px">Customer Details:</h5>
         <table style="width: 100%;">
         <thead>
           <tr>
               <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Info:</th>
               <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Identifier(UHID): </th>
               <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Contact Info: </th>
               <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Address: </th>
           </tr>
         </thead>
        <tbody>
           <tr>
               <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerName}}, {{customerAge}} ,{{customerGender}}</td>
               <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerUhid}}</td>
               <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerMobile}}, {{customerEmail}}</td>
               <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerAdress}}</td>
           </tr>
         </tbody>
       </table>
        <h5 style="font-size:16px">Additional Information:</h5>
        <table style="width: 100%;">
        <thead>
          <tr>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Order Id:</th>
              
          </tr>
        </thead>
       <tbody>
          <tr>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px">{{orderInfo.orderDisplayID}}</td>
              
          </tr>
        </tbody>
      </table>
      
        <h5 style="font-size:16px">Value Transfer from Package: </h5>
        <table style="width: 100%;">
            <thead>
                <tr>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Package Name</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Tax Amount</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer To Pay</th>
                </tr>
            </thead>
            <tbody>
                {{#each orderInfo.lineItems}}
                <tr>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{taxAmount}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{netValue}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{totalAfterDiscount}}</td>

                </tr>
                {{/each}}
            </tbody>
        </table>
        <h5 style="font-size:16px">Value Transfer To Package: </h5>
        <table style="width: 100%;">
            <thead>
            <tr>
            <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
            <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Package Name</th>
            <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
            <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
            <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
            <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Tax Amount</th>
            <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
            <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer To Pay</th>

        </tr>
            </thead>
            <tbody>
                {{#each orderInfo.valueTransferLineItems}}
                <tr>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{taxAmount}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{netValue}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{totalAfterDiscount}}</td>
                </tr>
                {{/each}}
            </tbody>
        </table>
        <table style="width: 100%;">
          <thead>
            <tr>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Total Amount</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer To Pay</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Paid</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Refundable Amount</th>
              <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Due</th>
              
             
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.totalAmount}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.customerToPay}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountPaid}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.refundAmount}}</td>
              <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountDue}}</td>
              
            </tr>
           </tbody>
        </table>

        <h5 style="font-size:16px">Approval Information:</h5>
        <table style="width: 100%;">
        <thead>
            <tr>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Level</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Approver Name</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Role</th>
                <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Status</th>
               
            </tr>
        </thead>
        <tbody>
                      {{#each approvalLog}}

            <tr>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{level}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{name}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{role}}</td>
                <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}}</td>
               </tr>
                        {{/each}}
            
        </tbody>
    </table>
      
        <div style="float: right; margin-right:10px; margin-top:20px">
        <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI}" style="background-color: #4caf50;
        border: none;
         color: white;
         padding: 10px 25px;
         text-align: center;
         text-decoration: none;
         display: inline-block;
         font-size: 16px;
         border-radius: 10px;
         margin: 4px 2px;
         cursor: pointer;">Take Action</a>
        </div>
     </body>
     
    </html>`;

    var template: any = Handlebars.compile(valueTransferSource);
    let finalTemplateData: any = template(data);

    let emailBody = {
      emails: [
        {
          templateId: "email_trigger",
          email: approverEmailId,
          // email: "nitesh.t@hng.co.in",
          subject: "Retail Value Transfer Email Approval",
          templateData: finalTemplateData,
        },
      ],
    };

    await ordersService
      .approvalEmailTriggering(emailBody?.emails)
      .then((res: any) => {
        console.log(res, emailBody?.emails, "emi email response");
      });

    await ordersService.createOrdersData(tempApiData).then(() => {
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
    });
  };

  const valueTransfer = () => {
    ApiData.status = MedexOrderStatus?.CANCELLED;
  };

  const openModel = () => {
    setCreditNoteModelPopup(true);
  };

  const saveAsDraft = () => {
    if (apiSchemaData.orderType === MedexOrderType?.RETAIL) {
      saveOrderAsDraft();
      return;
    }
    updateHandler();
  };

  const openRefundReceiptPopup = () => {
    setRefundReceiptShowPopup(true);
  };

  const cancelOrder = async () => {
    let tempApiData = { ...ApiData };

    tempApiData.status = MedexOrderStatus?.CANCELLED;
    const tempTableItemData = tableItemData?.map((item: any) => {
      item.status = LineItemStatus?.CANCELLED;
      return item;
    });

    tempApiData.lineItems = tempTableItemData;

    setApiSchemaData(tempApiData);
    setApiData(tempApiData);
    setTableItemData(tempTableItemData);

    await ordersService.createOrdersData(tempApiData).then((res) => {
      if (res?.data?.status == "Success") {
        setTitleDatavalue("Updated Successfully");
        setOpen(true);
      }
    });
  };

  return (
    <>
      <DailogBox
        open={open}
        setOpen={setOpen}
        titleDataValue={titleDataValue}
      />

      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
      {/******************* View Log Model Starts From ReUsable modal Component*********************/}
      <Modal
        title="Estimate"
        onClose={() => setShowModal(false)}
        show={showModal}
      >
        <div className="shadow overflow-scroll sm:rounded-lg -mt-11 -mx-6">
          <div className="px-4 py-4 bg-surface">
            <h5 className="text-md leading-6 font-medium text-gray-900">
              View Log Details
            </h5>
          </div>
          <div className="flex flex-col lg:h-[17rem] overflow-x-scroll">
            <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="inline-block min-w-full align-middle md:px-6 lg:px-8">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5">
                  <table className=" min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-100">
                      <tr>
                        <th
                          scope="col"
                          className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                        >
                          Order Status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                        >
                          Updated By
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                        >
                          Comments
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                        >
                          Updated At
                        </th>
                      </tr>
                    </thead>
                    <tbody className=" divide-y divide-gray-200 bg-onPrimary">
                      {ApiData?.changelog?.map((log: any, idx: any) => (
                        <tr key={idx}>
                          <td className="whitespace-nowrap text-left py-4 pl-4 pr-3 text-sm font-medium text-gray-500 sm:pl-6">
                            {log?.status}
                          </td>
                          <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                            {log?.emailId}
                          </td>
                          {log?.status !==
                            MedexOrderStatus?.CANCELLATION_IN_PROGRESS ? (
                            <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                              --
                            </td>
                          ) : (
                            <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                              {ApiData?.cancelInfo?.cancelReason}
                            </td>
                          )}
                          <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                            {dateNew(log?.updatedAt)}{" "}
                            <span>
                              {" "}
                              {moment(new Date(log?.updatedAt * 1000))
                                .utc(true)
                                .format("hh:mm:ss A")}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            {/* </div> */}
          </div>
        </div>
      </Modal>

      <ValueTransferModal
        title="ValueTransfer"
        onClose={() => setValueTransferModal(false)}
        show={valueTransferModal}
        valueTransferItem={valueTransferItem}
        apiData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        refundDetailsBank={refundDetailsBank}
        setRefundDetailsBank={setRefundDetailsBank}
        collectRefundDetails={collectRefundDetails}
        setCollectRefundDetails={setCollectRefundDetails}
      >
        <div className="bg-background shadow overflow-scroll sm:rounded-lg">
          <div className="px-4 py-4">
            <h2 className="text-md leading-6 font-large  text-gray-900">
              Select Correct Agreement and Package
            </h2>
          </div>

          <ValueTransferBillInfo
            apiData={ApiData}
            setTableItemData={setTableItemData}
            tableItemData={tableItemData}
            // setSelectedAgreement={setSelectedAgreement}
            selectedAgreement={selectedAgreement}
            setApiSchemaData={setApiSchemaData}
            documentsRequired={documentsRequired}
            setDocumentsRequired={setDocumentsRequired}
            setBillInstructions={setBillInstructions}
            billInstructions={billInstructions}
            refundDetailsBank={refundDetailsBank}
            setRefundDetailsBank={setRefundDetailsBank}
            collectRefundDetails={collectRefundDetails}
            setCollectRefundDetails={setCollectRefundDetails}
          />
        </div>
      </ValueTransferModal>

      <RetailValueTransferModal
        title="ValueTransfer"
        onClose={() => setRetialValueTransferModal(false)}
        show={retialValueTransferModal}
        apiData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        retailValueTransferItem={retailValueTransferItem}
        refundDetailsBank={refundDetailsBank}
        setRefundDetailsBank={setRefundDetailsBank}
        collectRefundDetails={collectRefundDetails}
        setCollectRefundDetails={setCollectRefundDetails}
      >
        <div className="bg-background shadow overflow-scroll overflow-x-hidden sm:rounded-lg">
          <div className="px-4 py-4">
            <h2 className="text-md leading-6 font-large font-bold text-gray-900">
              Select Package For Value Transfer
            </h2>
          </div>

          {
            <RetailValueTransferBillInfo
              tableItemData={tableItemData}
              setTableItemData={setTableItemData}
              apiData={apiSchemaData}
              setApiData={setApiSchemaData}
              refundDetailsBank={refundDetailsBank}
              setRefundDetailsBank={setRefundDetailsBank}
              collectRefundDetails={collectRefundDetails}
              setCollectRefundDetails={setCollectRefundDetails}
            />
          }
        </div>
      </RetailValueTransferModal>
      {/******************* View Log Model Starts From ReUsable modal Component*********************/}

      <div className="w-full">
        <div className="px-4 py-5 sm:px-6 flex gap-x-4 flex justify-between text-sm place-items-center">
          <div className="sm:col-span-1">
            <dt className="text-sm font-medium text-gray-500 capitalize">
              {" "}
              {medexOrderTypeDisplayName(ApiData?.orderType)} Order
            </dt>
            <dd className="mt-1 w-full text-sm text-gray-900 inline-flex">
              <div
                className={
                  ApiData?.status === MedexOrderStatus?.OPEN
                    ? "bg-openStatus text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                    : ApiData?.status === MedexOrderStatus?.PENDING
                      ? "bg-pendingStatus text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                      : ApiData?.status === MedexOrderStatus?.CLOSED
                        ? "bg-closedStatus text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                        : ApiData?.status === MedexOrderStatus?.CANCELLED
                          ? "bg-cancelledStatus text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                          : ApiData?.status ===
                            MedexOrderStatus?.CANCELLATION_IN_PROGRESS
                            ? "bg-cancelledStatus text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                            : ApiData?.status ===
                              MedexOrderStatus?.VALUE_TRANSFER_APPROVAL_PENDING
                              ? "bg-valueTransferStatus text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                              : ApiData?.status ===
                                MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER
                                ? "bg-cancelledStatus text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                : "bg-valueTransferStatus text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                }
              >
                {ApiData?.status
                  ? ApiData?.status === ""
                    ? MedexOrderStatus?.OPEN
                    : // : medexOrderStatusDisplayName(ApiData?.status)
                    medexOrderStatusDisplayName(ApiData?.status)
                  : MedexOrderStatus?.NEW}
              </div>
            </dd>
          </div>

          {ApiData?.visitDisplayId ? (
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-gray-500"> Visit Id</dt>
              <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                <a>
                  {ApiData?.visitDisplayId ? ApiData?.visitDisplayId : null}
                </a>
              </dd>
            </div>
          ) : null}

          {ApiData?.payments ? (
            // ApiData?.status === MedexOrderStatus?.CLOSED || ApiData?.status === MedexOrderStatus?.CANCELLED_WITH_VALUE_TRANSFER  &&
            <div>
              {showPrintInvoice ? (
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">
                    Bill No.
                  </dt>
                  <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                    <a>{ApiData?.orderBillId ? ApiData?.orderBillId : "--"}</a>
                  </dd>
                </div>
              ) : null}
            </div>
          ) : null}

          {ApiData?.orderId ? (
            <div
              className="-mb-4 ml-4 relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
              data-tip="View log Details"
            >
              <a
                className="mt-1 max-w-2xl text-sm underline text-blue-800 cursor-pointer "
                onClick={() => setShowModal(true)}
              >
                View Log
              </a>
            </div>
          ) : null}

          {loading ? (
            <Loader loading={loading} />
          ) : (
            <div className="flex justify-end ">
              {ApiData?.valueTransferredOrderId ? (
                <div
                  className="-mb-4 ml-4 relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                  data-tip="Go To Value Transferred Order"
                >
                  <a
                    className="mt-1 max-w-2xl text-sm underline text-blue-800 cursor-pointer "
                    onClick={() => routeValueTransferredOrder()}
                  >
                    Value Transferred Order
                  </a>
                </div>
              ) : null}
              {!actionDisabled ? (
                tableItemData?.length > 0 ? (
                  <div className="flex-auto flex gap-x-4 items-center justify-end">
                    {ApiData?.orderType === MedexOrderType?.CUSTOM &&
                      ApiData?.status === MedexOrderStatus?.NEW ? (
                      <form className=" sm:flex">
                        <input
                          id="priceApproval-Remarks"
                          name="text"
                          type="text"
                          className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-onPrimary hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                          placeholder="Approval Remarks"
                          onChange={customPriceMessage}
                          value={customPriceRemarks}
                        />
                      </form>
                    ) : null}

                    {ApiData?.status === MedexOrderStatus?.OPEN && checkOutButtonDisbale === false? (
                      <div>
                        <button
                          onClick={() => cancelOrder()}
                          className="inline-flex items-center py-2 px-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Cancel Order
                        </button>
                      </div>
                    ) : null}
                    {oneHubUserPreferences?.preferenceInfo?.billing?.billingPage
                      ?.config?.isSaveAsDraftEnable ? (
                      (ApiData?.status === MedexOrderStatus?.NEW ||
                        ApiData?.status === MedexOrderStatus?.OPEN) &&
                        (ApiData?.orderType ===
                          MedexOrderType?.CORPORATE_AGREEMENT ||
                          ApiData?.orderType === MedexOrderType?.RETAIL) &&
                        discountAdmin !== true && checkOutButtonDisbale === false ? (
                        // (ApiData?.status !== MedexOrderStatus.OPEN &&
                        //   ApiData?.orderType !== MedexOrderType?.CUSTOM &&
                        //   ApiData?.status !== MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS &&
                        //   ApiData?.status !== MedexOrderStatus.CANCELLATION_IN_PROGRESS &&
                        //   ApiData?.status !== MedexOrderStatus.CANCELLED
                        //     )
                        <div>
                          <button
                            onClick={saveAsDraft}
                            style={{
                              pointerEvents: "initial",
                            }}
                            type="submit"
                            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-onPrimary hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                          >
                            Save as draft
                          </button>
                        </div>
                      ) : null
                    ) : null}

                    {ApiData?.orderType === MedexOrderType?.CUSTOM &&
                      ApiData?.status === MedexOrderStatus?.NEW ? (
                      <div>
                        <button
                          onClick={updateHandler}
                          style={{
                            pointerEvents: "initial",
                          }}
                          type="submit"
                          className="inline-flex items-center rounded-md border border-transparent bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                        >
                          Proceed For Approval
                        </button>
                      </div>
                    ) : null}

                    {netAmountToPay > 0 &&
                      selectedCheckout?.title ===
                      CheckoutType?.PARTIAL_CHECKOUT && (
                        <div>
                          <div>
                            <input
                              onChange={(e) => partialAmountChange(e)}
                              type="text"
                              name="partialAmount"
                              placeholder="Amount to Checkout"
                              className="max-w-lg block focus:ring-primary-500 focus:border-primary-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            />
                          </div>
                        </div>
                      )}
                    {checkoutHide === true ? (
                      <div>
                        {

                          // ApiData?.status === MedexOrderStatus?.CLOSED ||
                          //   ApiData?.status === MedexOrderStatus?.CANCELLED ||
                          //   ApiData?.status ===
                          //   MedexOrderStatus?.CANCELLATION_IN_PROGRESS ||
                          //   ApiData?.status ===
                          //   MedexOrderStatus?.EMI_APPROVAL_IN_PROGRESS ||
                          //   (ApiData?.status === MedexOrderStatus?.NEW &&
                          //     ApiData?.orderType === MedexOrderType?.CUSTOM) ||
                          //   ApiData?.status ===
                          //   MedexOrderStatus?.CUSTOM_APPROVAL_IN_PROGRESS ||
                          //   ApiData?.discountInfo?.discountStatus ===
                          //   DiscountStatus?.pending ||
                          //   (discountAdmin &&
                          //     ApiData?.orderType === MedexOrderType?.RETAIL) ||
                          //   hidecancel 
                          // ? null : (
                          ApiData?.status === MedexOrderStatus?.NEW || ApiData?.status === MedexOrderStatus?.OPEN || ApiData?.status === MedexOrderStatus?.PENDING ? (
                            <div className="flex-auto flex gap-x-4 items-center justify-end">
                              {
                                checkOutButtonDisbale === false ? (
                                  oneHubUserPreferences?.preferenceInfo.billing
                                    .billingPage.config.isPrintEstimateEnable ? (
                                    <button
                                      onClick={PrintEstimateFun}
                                      className="inline-flex items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                    >
                                      Print Estimate
                                    </button>
                                  ) : null
                                ) : null
                              }
                              {checkOutButtonDisbale === false ? (
                                <Listbox
                                  value={selectedCheckout}
                                  onChange={(e) => handleChange(e)}
                                >
                                  {({ open }) => (
                                    <>
                                      <Listbox.Label className="sr-only">
                                        Change Checkout
                                      </Listbox.Label>
                                      <div className="relative">
                                        <div className="inline-flex shadow-sm rounded-md divide-x divide-primary-600">
                                          <div className="cursor-pointer relative z-0 inline-flex shadow-sm rounded-md divide-x divide-primary-600">
                                            <div
                                              onClick={() =>
                                                handleChange(selectedCheckout)
                                              }
                                              className="relative inline-flex items-center bg-primary-600 py-2 pl-3 border border-transparent rounded-l-md shadow-sm text-white"
                                            >
                                              <CheckIcon
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                              />
                                              <p className="ml-2 text-sm font-medium">
                                                {selectedCheckout.title}
                                              </p>
                                            </div>

                                            <Listbox.Button className="relative inline-flex items-center bg-primary-600 p-2 rounded-l-none rounded-r-md text-sm font-medium text-white hover:bg-primary-600 focus:outline-none focus:z-10 focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 focus:ring-primary-500">
                                              <span className="sr-only">
                                                Change Checkout
                                              </span>
                                              <ChevronDownIcon
                                                className="h-5 w-5 mr-2 text-white"
                                                aria-hidden="true"
                                              />
                                            </Listbox.Button>
                                          </div>
                                        </div>

                                        <Transition
                                          show={open}
                                          as={Fragment}
                                          leave="transition ease-in duration-100"
                                          leaveFrom="opacity-100"
                                          leaveTo="opacity-0"
                                        >
                                          <Listbox.Options className="origin-top-right absolute z-10 right-0 mt-2 w-72 rounded-md shadow-lg overflow-hidden bg-onPrimary divide-y divide-gray-200 ring-1 ring-black ring-opacity-5 focus:outline-none">
                                            {checkoutOptions?.map(
                                              (option: any) => (
                                                <Listbox.Option
                                                  key={option.title}
                                                  className={({ active }) =>
                                                    classNames(
                                                      active
                                                        ? "text-white bg-primary-500"
                                                        : "text-gray-900",
                                                      "cursor-default select-none relative p-4 text-sm"
                                                    )
                                                  }
                                                  value={option}
                                                >
                                                  {({ selected, active }) => (
                                                    <div className="flex flex-col">
                                                      <div className="flex justify-between">
                                                        <p
                                                          className={
                                                            selected
                                                              ? "font-semibold"
                                                              : "font-normal"
                                                          }
                                                        >
                                                          {option.title}
                                                        </p>
                                                        {selected ? (
                                                          <span
                                                            className={
                                                              active
                                                                ? "text-white"
                                                                : "text-primary-500"
                                                            }
                                                          >
                                                            <CheckIcon
                                                              className="h-5 w-5"
                                                              aria-hidden="true"
                                                            />
                                                          </span>
                                                        ) : null}
                                                      </div>
                                                      <p
                                                        className={classNames(
                                                          active
                                                            ? "text-primary-200"
                                                            : "text-gray-500",
                                                          "mt-2"
                                                        )}
                                                      >
                                                        {option.description}
                                                      </p>
                                                    </div>
                                                  )}
                                                </Listbox.Option>
                                              )
                                            )}
                                          </Listbox.Options>
                                        </Transition>
                                      </div>
                                    </>
                                  )}
                                </Listbox>
                              ) : <div></div>}
                            </div>
                          ) : null}
                      </div>
                    ) : (ApiData?.status === MedexOrderStatus?.OPEN &&
                      ApiData?.orderType ===
                      MedexOrderType?.CORPORATE_AGREEMENT) ||
                      (ApiData?.status === MedexOrderStatus?.NEW &&
                        ApiData?.orderType ===
                        MedexOrderType?.CORPORATE_AGREEMENT) ? (
                      <div>
                        <button
                          onClick={createCorporateOrder}
                          className="relative inline-flex items-center bg-primary-600 py-2 pl-3 mr-2 pr-4 border border-transparent rounded-md shadow-sm text-white capitalize"
                        >
                          {" "}
                          create order{" "}
                        </button>
                      </div>
                    ) : <div></div>}

                    {(discountAdmin && approvalStatus === false && disableSubmitButton===false ) ? (
                      <div className="mx-4">
                        
                        <button
                          onClick={approveDiscount}
                          type="submit"
                          className="inline-flex mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => {
                            setOpenCommentBox(true);
                          }}
                          type="submit"
                          className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Reject
                        </button>
                      </div>
                    ) : ApiData?.discountInfo?.discountStatus ===
                      DiscountStatus?.pending &&
                      (ApiData?.status === MedexOrderStatus?.OPEN ||
                        ApiData?.status === MedexOrderStatus?.NEW) ? (
                      <button
                        onClick={goToApprove}
                        type="submit"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                      >
                        Go To Approve
                      </button>
                    ) : null}
                    {oneHubUserPreferences?.preferenceInfo.billing.billingPage
                      .config.isCancelEnable ? (
                      (ApiData?.status === MedexOrderStatus?.CLOSED ||
                        ApiData?.status === MedexOrderStatus?.PENDING) &&
                        ApiData?.postBillDiscount?.discountStatus !==
                        DiscountStatus?.pending &&
                        !hidecancel &&
                        !hideBillActions &&
                        !discountAdmin ? (
                        <button
                          onClick={cancelbillHandler}
                          type="submit"
                          className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Cancel
                        </button>
                      ) : null
                    ) : null}

                    {hidecancel ? (
                      <button
                        onClick={() => location.reload()}
                        type="submit"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                      >
                        Reset
                      </button>
                    ) : null}

                    {(ApiData?.status === MedexOrderStatus?.CLOSED &&
                      ApiData?.payments) ||
                      (ApiData?.orderType ===
                        MedexOrderType?.CORPORATE_AGREEMENT &&
                        ApiData?.status == MedexOrderStatus?.CLOSED) ? (
                      <div className="flex-auto flex gap-x-1 items-center justify-end">
                        {/* {showPrintInvoice ? (
                      oneHubUserPreferences?.preferenceInfo.billing.billingPage.config.isDownLoadInvoiceEnable ?
                        <button
                          onClick={() => popupModel()}
                          type="submit"
                          className="inline-flex items-center px-2 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          Download Invoice
                        </button> : null
                    ) : null} */}
                        {showPrintInvoice && !hideBillActions ? (
                          oneHubUserPreferences?.preferenceInfo.billing
                            .billingPage.config.isPrintInvoiceEnable ? (
                            <button
                              onClick={() => printInvoiceFun()}
                              type="submit"
                              className="inline-flex ml-6 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                              Print Invoice
                            </button>
                          ) : null
                        ) : null}
                      </div>
                    ) : null}

                    {hidecancel &&
                      (ApiData?.status === MedexOrderStatus?.CLOSED ||
                        ApiData?.status === MedexOrderStatus?.PENDING) ? (
                      <button
                        type="submit"
                        onClick={(e) => ReviewButtonHandler()}
                        className={
                          "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        }
                      >
                        Review
                      </button>
                    ) : null}
                    {oneHubUserPreferences?.preferenceInfo.billing.billingPage
                      .config.isRefundNotesEnable ? (
                      totalRefundedAmount > 0 &&
                        ApiData?.status !==
                        MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER ? (
                        <button
                          onClick={openModel}
                          type="submit"
                          className="inline-flex items-center px-2 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          {ApiData?.orderType ===
                            MedexOrderType?.CORPORATE_AGREEMENT
                            ? "Credit Notes"
                            : "Refund Notes"}
                        </button>
                      ) : null
                    ) : null}

                    {/* {creditNote?.length && ApiData?.status !== MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER ? (
                  <button
                    className="underline cursor-pointer text-xs text-gray-800"
                    type="submit"
                    onClick={() => openRefundReceiptPopup()}
                  >
                    Refund Receipt
                  </button>
                ) : null} */}
                  </div>
                ) : null
              ) : null}

              {ApiData?.status === MedexOrderStatus.CLOSED &&
                itemSelectedForValueTrnasfer &&
                ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT &&
                !hidecancel ? (
                <button
                  onClick={() => setValueTransferModal(true)}
                  type="submit"
                  className="inline-flex items-center mx-1 px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Value Transfer
                </button>
              ) : ApiData?.status === MedexOrderStatus.CLOSED &&
                itemSelectedForValueTrnasfer &&
                ApiData.orderType === MedexOrderType.RETAIL &&
                !hidecancel ? (
                <button
                  onClick={() => setRetialValueTransferModal(true)}
                  type="submit"
                  className="inline-flex items-center mx-1 px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Value Transfer
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>

      <div>
        <DailogBox
          open={open}
          setOpen={setOpen}
          titleDataValue={titleDataValue}
        />
      </div>
      <div>
        <DownloadPopup
          open={showPopup}
          setOpen={setShowPopup}
          ApiData={ApiData}
        />
      </div>
      <div>
        {/* <RefundReceiptPopup
        open={refundReceiptShowPopup}
        setOpen={setRefundReceiptShowPopup}
        creditNoteData={creditNote} 
        creditNoteID={creditNoteID}
        /> */}
      </div>
      <div>
        <RefeundReceiptmodel
          title="AddItem"
          onClose={() => setRefundReceiptShowPopup(false)}
          show={refundReceiptShowPopup}
        >
          <EachRefundReceipt creditNote={creditNote} />
        </RefeundReceiptmodel>
      </div>
      <div>
        <CreditNoteModel
          title="AddItem"
          onClose={() => setCreditNoteModelPopup(false)}
          show={creditNoteModelPopup}
        >
          <EachCreditNote creditNote={creditNote} />
        </CreditNoteModel>
      </div>
      <div>
        <CancelRemarksDialogBox
          openCancelRemarks={openCancelRemarks}
          setOpenCancelRemarks={setOpenCancelRemarks}
          ApiData={ApiData}
          setApiSchemaData={setApiSchemaData}
          cancelPackage={cancelPackage}
          reason={reason}
          setReason={setReason}
        />
      </div>
      <div>
        <EmiSupportDialogBox
          openEmiDialog={openEmiDialog}
          setOpenEmiDialog={setOpenEmiDialog}
          ApiData={ApiData}
          sponsorApprove={sponsorApprove}
        />
      </div>
    </>
  );
};

export default BillActionCenter;
