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
  DISCOUNT_TYPES,
  RefundTypes,
  ApprovalFlowTypes,
  truncateToFixed,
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
import { PAYMENT_MODES, PREFERENCE_TYPES } from "../../constants";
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
import Model from "./model";
import { Sku_Category, Sku_Type } from "../../models/MedexSku";
import { Status } from "../../constants/orders.constants";
import phleboservice from "../../services/phlebo.service";
import Loader from "./Loader";
import OrderStatus from "./OrdersStatus";
import { visitTypes } from "../../schemaFiles/consultation";
import StatusBadge from "../../common/Status/StatusBadge";
import PrintDropdownAction from "../../common/Print-Formats/BillInvoice";
import PrintInvoiceButton from "../../common/Print-Formats/Dropdown-btn";
import { Breadcrumb, Button } from "antd";
import Link from "next/link";

class CheckoutType {
  static CHECKOUT = "Checkout";
  static PARTIAL_CHECKOUT = "Partial Checkout";
  static EMI_APPROVAL = "EMI Approval";
  static SELF_CREDIT = 'Self_Credit';
}

const apiSchemaFormat = ordersSchema;
const checkoutOptions = [
  {
    title: CheckoutType.CHECKOUT,
    description: "Make a one-time payment to settle the entire due amount in a single transaction.",
    current: true,
  },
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
  setItemSelectedForValueTransfer,
  approvalsList,
  setApprovalsList,
  hideBillActions,
  setApprovalHirarchyIdForDiscount,
  // getApprovalAuthorityForDiscount,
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
  selectedAgreement,
  discountApprover,
  // setDiscountApprover,
  onlyRegFeeIsPresent,
  commanApproval,
  resetButtonDisable,
  buttonDisable, remarks,
  checkOutButtonDisbale,
  setCheckOutButtonDisbale,
  cleardiscountButtonDisbale,
  setCleardiscountButtonDisbale,
  setDiscountInfo,
  itemsFromRateCard,
  setItemsFromRateCard,
  serviceWiseDiscount
}: any) => {
  const [apiSchemaData, setApiSchemaData] = useState(apiSchemaFormat);
  const [billInstructions, setBillInstructions] = useState("");
  const [defaultFormat, setDefaultFormat] = useState<any>("A5 landscape");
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
  const [openModal, setOpenModal] = useState(false);
  const [printEstimateRoutingStatus, setPrintEstimateRoutingStatus] =
    useState(false);
  const [cancellationDays, setCancellationDays] = useState<any>();
  const [showPopupEstimate, setShowPopupEstimate] = useState(false);
  const [estimateData, setEstimateData] = useState<any>("");
  const [customPriceRemarks, setCustomPriceRemarks] = useState("");
  const [collectRefundDetails, setCollectRefundDetails] = useState(false);
  const [cancelRequestedCount, setCancelRequestedCount] = useState(0);
  // const [approvalListIA]
  const [currentApprover, setCurrentApprover] = useState<any>({});
  const [checkoutOption, setCheckoutOption] = useState<any[]>([...checkoutOptions]);
  const { authToken }: any = useRouter().query;
  const [facilityInfo, setFacilityInfo] = useState<any>();

  const customPriceMessage = (e: any) => {
    setCustomPriceRemarks(e.target.value);
    ApiData.customPriceRemarks = e.target.value;
    setApiSchemaData(ApiData);
  };
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  const [disableCreateOrder, setDisableCreateOrder] = useState(false)
  // const [checkOutButtonDisbale, setCheckOutButtonDisbale] = useState(false);
  const [refundDetailsBank, setRefundDetailsBank] = useState<any>({
    accountName: "",
    accountNo: "",
    ifsc: "",
    bankName: "",
    refundRemarks: "",
    accountType: "",
    paymentMode: "neft",
    refundMode: "",
    documents: [],
  });

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences, itemSelectedForValueTrnasfer, ApiData?.visitDisplayId]);
  // console.log(itemSelectedForValueTrnasfer, "itemSelectedForValueTrnasfer")
  const getAhllAppScopes = async () => {
    // debugger;
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      let selfCreditPreferences = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.IS_CREDITBILL_REQUIRED
      );

      const printScopes = userPreferences?.find(
        (AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.INVOICE_PRINTER_CONFIG);
      setDefaultFormat(printScopes?.preferenceInfo?.printerFormat);
      if ((ApiData?.orderType === MedexOrderType?.RETAIL && (selfCreditPreferences?.preferenceInfo?.isRetailBillCreditRequired && preferneces?.preferenceInfo?.billing?.billingPage?.config?.isSelfCreditBillEnable)) && (ApiData?.orderCategory !== "Self_Credit" && ApiData?.visitDisplayId !== null)) {
        setCheckoutOption((prevVal: any) => {
          if (prevVal?.some((option: any) => option?.title === CheckoutType.SELF_CREDIT)) {
            return prevVal; // If it already exists, return the previous state
          }
          return [
            ...prevVal,
            {
              title: CheckoutType.SELF_CREDIT,
              description: "Flexibly pay the due amount in multiple transactions at your convenience.",
              current: false,
            },
          ];
        });

      } else if ((ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT && (selfCreditPreferences?.preferenceInfo?.isCorporateBillCreditRequired && preferneces?.preferenceInfo?.billing?.billingPage?.config?.isSelfCreditBillEnable)) && (ApiData?.orderCategory !== "Self_Credit" && ApiData?.visitDisplayId !== null)) {

        setCheckoutOption((prevVal: any) => {
          if (prevVal?.some((option: any) => option?.title === CheckoutType.SELF_CREDIT)) {
            return prevVal; // If it already exists, return the previous state
          }
          return [
            ...prevVal,
            {
              title: CheckoutType.SELF_CREDIT,
              description: "Flexibly pay the due amount in multiple transactions at your convenience.",
              current: false,
            },
          ];
        });

      } else {
        setCheckoutOption([checkoutOptions[0]])
      }
      // debugger
      setOneHubUserPreferences(preferneces);
    }
  };
  console.log(facilityInfo, "facilityInfofacilityInfofacilityInfo");
  useEffect(() => {
    if (!loggedInUser?.decodedTokenInfo?.facility?.facilityId) return; // Don't call until userId is defined

    const fetchData = async () => {
      try {
        let facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
        const objFacility = await iamService
          .getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken);
        // debugger;
        if (objFacility) {
          setFacilityInfo(objFacility?.data?.facility);
        } else {
          console.log(`facility is not found against the - ${facilityId}`);
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
      }
    };

    fetchData();
  }, [loggedInUser?.decodedTokenInfo]);



  var windowUrl: any;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  // console.log(
  //   loggedInUser,
  //   tableItemData,
  //   `loggedInUserloggedInUserloggedInUserloggedInUser`
  // );
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);
  useEffect(() => {
    if (ApiData?.status === MedexOrderStatus?.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED || ApiData?.status === MedexOrderStatus?.CANCELLED) {
      // debugger;
      creditNoteData();
      data();

    }
    // getCancellationDateFun();
  }, [router?.query?.orderId, ApiData?.orderId, getScopes?.length]);


  useEffect(() => {
    if (checkOutButtonDisbale === true) {
      setLoading(() => true);
    } else {
      setLoading(() => false);
    }

  }, [checkOutButtonDisbale])

  // const getCancellationDateFun = async () => {
  //   if (getScopes?.length > 0) {
  //     const scopesFromPreference = getScopes?.filter(
  //       (AllScopes: any) =>
  //         AllScopes?.preferenceType ===
  //         PREFERENCE_TYPES?.ORDER_CANCEL_ALLOWED_DAYS
  //     );

  //     setCancellationDays(
  //       scopesFromPreference?.[0]?.preferenceInfo?.numberOfDays
  //     );
  //   }
  // };

  const cancelbillHandler = async () => {
    const medexOrder = await ordersService
      .getOrderByOrderId(
        ApiData?.orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      )

    if (medexOrder?.data?.order?.metaInfo?.updatedAt !== ApiData?.metaInfo?.updatedAt) {

      setTitleDatavalue("Please Refresh Page");
      setOpen(true)
    }
    else {
      // alert('hi');
      // console.log((medexOrder?.data?.order?.closedInfo?.closedAt + ((Number(medexOrder?.data?.order?.orderCancellationDays) - 1) * 86400)), moment().tz('Asia/Kolkata').unix(), "moment().tz('Asia/Kolkata').unix()");
      if ((medexOrder?.data?.order?.status === MedexOrderStatus?.CLOSED || medexOrder?.data?.order?.status === MedexOrderStatus?.PARTIALLY_CANCELLED) && medexOrder?.data?.order?.orderType === MedexOrderType?.RETAIL && (Number(medexOrder?.data?.order?.orderCancellationDays) - 1) >= 0) {

        let newDateTimestamp = medexOrder?.data?.order?.closedInfo?.closedAt + ((Number(medexOrder?.data?.order?.orderCancellationDays) - 1) * 86400);
        let newDate = new Date(newDateTimestamp * 1000);
        newDate.setHours(23, 59, 59, 999);
        let endOfDayTimestamp = Math.floor(newDate.getTime() / 1000);
        // console.log("End of day timestamp:", endOfDayTimestamp);
        if (endOfDayTimestamp < moment().endOf('day').tz('Asia/Kolkata').unix()) {
          setAlertMessage("Cancellation duration is exceeded.Please check with IT Team...!!");
          setAlertMessageStatus(true);
          return;
        }
      }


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

      // const unixTimestamp = invoiceApiData?.createdAt;
      // const date = new Date(unixTimestamp * 1000);
      // const dt = date.getDate();

      // let todayDate = new Date().getDate();
      // if (todayDate - dt > cancellationDays) {
      //   setAlertMessage("Can not cancel this bill");
      //   setAlertMessageStatus(true);
      //   return;
      // }
      setHideCancel(true);
      // setPrintInvoice(false);
    }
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
    setOpenModal(() => true);
    if (!tableItemData?.some((objItems: any) => objItems?.status === LineItemStatus?.CANCEL_REQUESTED) || cancelledItems?.length === 0) {
      setAlertMessage("Please Select Items For Cancelling...");
      setAlertMessageStatus(true);
      setOpenModal(() => false);
      return;
    }

    let validation: any = [];
    tableItemData?.map((items: any) => {
      if (items?.status === LineItemStatus?.CANCEL_REQUESTED) {
        validation.push(items);
      }

      // Iterate through the JSON data and count line items with the status "cancel_requested"
      let selectedCancelRequestedCount: any = 0;
      tableItemData?.forEach((lineItem) => {
        if (lineItem.status === LineItemStatus?.CANCEL_REQUESTED) {
          selectedCancelRequestedCount++;
        }
      });
      setCancelRequestedCount(() => Number(selectedCancelRequestedCount));

    });

    if (
      cancelledItems?.filter(
        (items: any) => items?.status === LineItemStatus?.CANCEL_REQUESTED
      ).length > 0
    ) {
      MedexOrderStatus.HIDDEN = true;
      setOpenCancelRemarks(true);
      setPrintInvoice(false);
    } else {
      setAlertMessage("Please Select Items For Cancelling...");
      setAlertMessageStatus(true);
      setOpenModal(() => false);
      return;
    }
    setOpenModal(() => false);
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
  const depositServicePrint = (depositId: any) => {
    window.open(`/print/depositServicePrint?depositId=${depositId}&&authToken=${localStorage.getItem("exchangeToken")}`)
  }

  const PrintEstimateFun = () => {
    // console.log(ApiData?.referralInfo?.referralTypeId, "PrintEstimateFun")

    if (ApiData?.referralInfo?.referralTypeId === "" || ApiData?.referralInfo?.referralTypeId === null || ApiData?.referralInfo?.referralTypeId === undefined) {
      setAlertMessage('Please Select Referral Type');
      setAlertMessageStatus(true);
      setLoading(false);
      return;
    }
    if (ApiData?.referralInfo?.referralTypeId !== "Self" && ApiData?.referralInfo?.referralTypeId !== "") {
      if (ApiData?.referralInfo?.referralName?.length === 0 || ApiData?.referralInfo?.referralName === null) {
        setAlertMessage('Please Enter Referral Name');
        setAlertMessageStatus(true);
        setLoading(false);
        return;
      }
    }
    ApiData.remarks = remarks;
    if (router?.query?.orderId) {
      updateHandler();
      window.open(
        `/print/estimatePdf?orderID=${orderId}&authToken=${exchangeToken}`
      );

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

  const routeValueTransferredOrder = () => {
    setLoading(true);
    let newURL: any;
    newURL = `${window.location.origin}${window.location.pathname}?orderId=${ApiData?.valueTransferredOrderId}`,
      window.location.replace(newURL);

    setLoading(false);
  };

  const data = () => {
    ordersService
      .getInvoiceByOrderIdwithToken(orderId, authToken)
      .then((response: any) => {
        setInvoiceApiData({ ...response?.data?.invoice });
      })
      .catch((err) => {
        // console.log(err);
      });
  };

  const creditNoteData = () => {
    if ((orderId !== null && orderId !== undefined) || (creditNoteID !== null && creditNoteID !== undefined)) {
      // console.log(orderId, creditNoteID, "orderId,creditNoteID");
      // debugger;
      creditNoteService.creditnoteByOrderId(
        orderId ? orderId : creditNoteID,
        // loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        authToken
      )
        .then((response) => {
          setCreditNote([...response?.data?.CreditNote]);
        });
    }
  };

  const netAmountToPay = totalAmount - cancelledAmount - paidAmount;
  // console.log(apiSchemaData, "cancelOrderWithoutApproval-123456");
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
      cancelledBy: loggedInUser?.resourceId,
      cancelReason: reason ? reason : "",
      description: "cancelled with out approval",
      cancelledReqestedAt: moment(new Date()).unix(),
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
      Number(dueAmountForEmail) === 0 &&
      orderItemsLength !== cancelledItemsLength
    ) {
      tempApiData.status = MedexOrderStatus?.CLOSED;
      let changeLogForClosed: any = {
        emailId: loggedInUser?.email,
        status: MedexOrderStatus?.CLOSED,
        updatedAt: moment(new Date()).unix(),
        updatedBy: loggedInUser?.resourceId,
      };
      changeLog.push(changeLogForClosed);
    } else if (dueAmountForEmail > 0) {
      if (tempApiData?.orderCategory === MedexOrderStatus?.SELFCREDIT) {
        tempApiData.status = MedexOrderStatus?.SELFCREDIT;
        let changeLogForClosed: any = {
          emailId: loggedInUser?.email,
          status: MedexOrderStatus?.SELFCREDIT,
          updatedAt: moment(new Date()).unix(),
          updatedBy: loggedInUser?.resourceId,
        };
        changeLog.push(changeLogForClosed);
      } else {
        tempApiData.status = MedexOrderStatus?.PENDING;
        let changeLogForClosed: any = {
          emailId: loggedInUser?.email,
          status: MedexOrderStatus?.PENDING,
          updatedAt: moment(new Date()).unix(),
          updatedBy: loggedInUser?.resourceId,
        };
        changeLog.push(changeLogForClosed);
      }

    }
    tempApiData.totalAmount = ApiData?.totalAmount;
    tempApiData.totalAfterDiscount = ApiData?.totalAfterDiscount;
    tempApiData.dueAmount = dueAmountForEmail;
    tempApiData.lineItems = tempTableItemData;
    setTableItemData(() => tempTableItemData);
    setApiSchemaData({ ...tempApiData });

    // console.log(tempApiData, "cancelOrderWithoutApproval");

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

    const facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;

    /* ---------------- Direct Cancel ---------------- */

    if (
      refundableAmountForEmail <= 0 &&
      apiSchemaData?.status === MedexOrderStatus?.PENDING
    ) {
      cancelOrderWithoutApproval();
      return;
    }

    /* ---------------- Reason Validation ---------------- */

    if (!reason) {
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      return;
    }

    ApiData.status = MedexOrderStatus?.CANCELLATION_IN_PROGRESS;
    ApiData.amountPaid = paidAmount / 100;

    /* ---------------- Line Item Validation ---------------- */

    const cancelRequestedItems = cancelledItems.filter(
      (item: any) => item.status === LineItemStatus?.CANCEL_REQUESTED
    );

    if (
      cancelRequestedItems.length <= 0 &&
      ApiData.orderType !== MedexOrderType?.CORPORATE_AGREEMENT
    ) {
      setAlertMessage("Please select items before submitting....!");
      setAlertMessageStatus(true);
      return;
    }

    /* ---------------- Update Line Item Status ---------------- */

    ApiData.lineItems.forEach((item: any) => {

      const matchedItem = cancelRequestedItems.find(
        (cancelItem: any) =>
          cancelItem?.itemId === item?.itemId &&
          cancelItem?.rateCardInfo?.rateCardId ===
          item?.rateCardInfo?.rateCardId
      );

      if (matchedItem) {
        item.status = matchedItem.status;
      }

    });

    /* ---------------- Cancel Info ---------------- */

    ApiData.cancelInfo = {
      cancelledReqestedAt: moment(new Date()).unix(),
      cancelledBy: "",
      cancelReason: reason,
      description: "",
    };

    /* ---------------- Approval Type Selection ---------------- */

    const refundMode = ApiData?.refundInfo?.refundMode;
    const orderType = ApiData?.orderType;

    const approvalMap: any = {
      [MedexOrderType?.RETAIL]: {
        [RefundTypes?.REFUNDABLE]: ApprovalFlowTypes?.RETAIL_REFUNDABLE,
        [RefundTypes?.NON_REFUNDABLE]: ApprovalFlowTypes?.RETAIL_NON_REFUNDABLE,
        [RefundTypes?.CANCEL_WITH_OUT_REFUNDABLE]:
          ApprovalFlowTypes?.RETAIL_CANCEL_WITH_OUT_REFUNDABLE,
        DEFAULT: ApprovalFlowTypes?.RETAIL_ZERO_REFUND,
      },

      [MedexOrderType?.CORPORATE_AGREEMENT]: {
        [RefundTypes?.REFUNDABLE]: ApprovalFlowTypes?.CORPORATE_REFUNDABLE,
        [RefundTypes?.NON_REFUNDABLE]:
          ApprovalFlowTypes?.CORPORATE_NON_REFUNDABLE,
        [RefundTypes?.CANCEL_WITH_OUT_REFUNDABLE]:
          ApprovalFlowTypes?.CORPORATE_CANCEL_WITH_OUT_REFUNDABLE,
        DEFAULT: ApprovalFlowTypes?.CORPORATE_ZERO_REFUND,
      },
    };

    const orderApprovalType =
      approvalMap?.[orderType]?.[refundMode] ||
      approvalMap?.[orderType]?.DEFAULT;

    /* ---------------- Approval Log ---------------- */

    const approvalLog = {
      sourceId: ApiData?.orderId,
      approvalType: orderApprovalType,
      facilityId,
      sourceInfo: ApiData,
    };

    /* ---------------- Fetch Approval Hierarchy ---------------- */

    const approvalRes = await iamService.getApprovalAuthorityList(
      ApiData?.facilityInfo?.facilityId,
      orderApprovalType
    );

    if (!approvalRes?.data?.list?.hierarchyList?.length) {

      setAlertMessage(
        "Please add approval heirarchy before performing order cancellation"
      );
      setAlertMessageStatus(true);
      return;
    }

    approvalRes?.data?.list?.hierarchyList?.forEach((authority: any) => {

      authority.status = "Pending";

      if (authority?.level === 1) {
        setCurrentApprover(authority);
      }

    });

    setApprovalsList(approvalRes?.data?.list);
    setOpenModal(false);

    /* ---------------- Create Approval Log ---------------- */

    const res = await ordersService.createApprovallog({ approvalLog });

    setTitleDatavalue(res?.data?.approvalHierarchyLog?.message);
    setOpen(true);

    /* ---------------- Navigation ---------------- */

    const pathname =
      orderType === MedexOrderType?.CORPORATE_AGREEMENT
        ? "/billing/corporatebill"
        : "/billing/retailBill";

    router.push({
      pathname,
      query: { orderId: ApiData?.orderId },
    });

    setOpenCancelRemarks(false);
  };

  const handleChange = async (e: any) => {

    setOpenModal(true);

    const referralInfo = ApiData?.referralInfo;
    const facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;

    /* ---------------- Referral Validation ---------------- */

    if (!referralInfo?.referralTypeId) {
      setAlertMessage("Please Select Referral Type");
      setAlertMessageStatus(true);
      setLoading(false);
      setOpenModal(false);
      return;
    }

    if (
      referralInfo?.referralTypeId !== "Self" &&
      (!referralInfo?.referralName || referralInfo?.referralName?.length === 0)
    ) {
      setAlertMessage("Please Enter Referral Name");
      setAlertMessageStatus(true);
      setLoading(false);
      setOpenModal(false);
      return;
    }

    /* ---------------- Amount Validation ---------------- */

    const lineItemsTotal = tableItemData?.reduce(
      (sum: number, item: any) => sum + Number(item?.totalAfterDiscount || 0),
      0
    );

    const orderTotal = Number(truncateToFixed(Number(ApiData?.totalAfterDiscount), 2));
    const itemsTotal = Number(truncateToFixed(Number(lineItemsTotal), 2));

    if (
      orderTotal !== itemsTotal &&
      ApiData?.orderCategory !== MedexOrderStatus?.SELFCREDIT
    ) {
      setAlertMessage("Amount is not matched.Please try again....!!!");
      setAlertMessageStatus(true);
      setLoading(false);
      setOpenModal(false);
      setCheckOutButtonDisbale(false);
      return;
    }

    setCheckOutButtonDisbale(true);

    /* ---------------- Order Refresh Validation ---------------- */

    const navigateToBill = (order: any) => {
      const pathname =
        order?.orderType === MedexOrderType?.CORPORATE_AGREEMENT
          ? "/billing/corporatebill"
          : "/billing/retailBill";

      router.push({
        pathname,
        query: {
          orderId: order?.orderId || apiSchemaData?.orderId,
        },
      });
    };
    // debugger;
    if (ApiData?.orderId) {

      const medexOrder = await ordersService.getOrderByOrderId(
        router?.query?.orderId || ApiData?.orderId,
        facilityId
      );
      // debugger;
      setApiSchemaData((schemaData: any) => ({
        ...schemaData,
        visitId: medexOrder?.data?.order?.visitId,
        checkoutId: medexOrder?.data?.order?.checkoutId,
      }));

      if (
        medexOrder?.data?.order &&
        medexOrder?.data?.order?.metaInfo?.updatedAt !==
        ApiData?.metaInfo?.updatedAt
      ) {
        setTitleDatavalue("Please Refresh Page");
        setOpen(true);
        navigateToBill(medexOrder?.data?.order);
        return;
      }
    }
    else if (ApiData?.visitId) {

      const medexVisit = await ordersService.getOrderByVisitId(
        router?.query?.visitId || ApiData?.visitId,
        facilityId,
        ApiData?.orderDisplayId
      );

      setApiSchemaData((schemaData: any) => ({
        ...schemaData,
        visitId: medexVisit?.data?.order?.visitId,
        checkoutId: medexVisit?.data?.order?.checkoutId,
      }));

      if (
        medexVisit?.data?.order &&
        medexVisit?.data?.order?.metaInfo?.updatedAt !==
        ApiData?.metaInfo?.updatedAt
      ) {
        setTitleDatavalue("Please Refresh Page");
        setOpen(true);
        navigateToBill(medexVisit?.data?.order);
        return;
      }
    }

    setLoading(true);
    setSelectedCheckout(e);

    if (e.title === CheckoutType?.EMI_APPROVAL) {
      setOpenEmiDialog(true);
    }

    /* ---------------- Document Validation ---------------- */

    const billInstructionsRequired = billInstructionsForValidation?.filter(
      (instruction: any) => instruction?.isDocumentRequired
    );

    const validateDocuments = () => {
      if (billInstructionsRequired?.length > 0) {

        if (ApiData?.supportedDocuments?.length === 0) {
          return false;
        }

        const validDocs = billInstructionsRequired.filter((instruction: any) =>
          ApiData?.supportedDocuments?.some(
            (doc: any) =>
              doc?.documentFor === instruction?.title && doc?.url !== null
          )
        );

        return billInstructionsRequired.length === validDocs.length;
      }

      return true;
    };

    /* ---------------- Checkout Permission ---------------- */

    let checkOut = false;

    if (getScopes?.length > 0) {
      const scope = getScopes?.find(
        (s: any) =>
          s?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );

      if (
        scope?.preferenceInfo?.billing?.billingPage?.config?.isCheckoutEnable
      ) {
        checkOut = true;
      }
    }

    /* ---------------- CHECKOUT ---------------- */

    if (e.title === CheckoutType?.CHECKOUT) {

      if (!validateDocuments()) {
        setAlertMessageStatus(true);
        setAlertMessage("Please upload the supported documents....!");
        setLoading(false);
        setOpenModal(false);
        setCheckOutButtonDisbale(false);
        return;
      }

      ApiData.remarks = remarks;
      ApiData.lineItems = tableItemData;

      if (checkOut) {
        return partialPayHandler();
      } else {
        setAlertMessage("Not authorised to go for checkout");
        setAlertMessageStatus(true);
        setOpenModal(false);
      }
    }

    /* ---------------- SELF CREDIT ---------------- */

    if (e.title === CheckoutType?.SELF_CREDIT) {

      if (orderTotal !== itemsTotal) {
        setAlertMessage("Amount is not matched.Please try again....!!!");
        setAlertMessageStatus(true);
        setLoading(false);
        setOpenModal(false);
        setCheckOutButtonDisbale(false);
        return;
      }

      if (!validateDocuments()) {
        setAlertMessageStatus(true);
        setAlertMessage("Please upload the supported documents....!");
        setLoading(false);
        setOpenModal(false);
        setCheckOutButtonDisbale(false);
        return;
      }

      ApiData = {
        ...ApiData,
        remarks,
        lineItems: tableItemData,
        orderCategory: CheckoutType?.SELF_CREDIT,
        status: MedexOrderStatus?.SELFCREDIT,
      };

      const result: any = await ordersService.createOrdersData(ApiData);

      if (!ApiData?.orderId) {

        router.replace({
          pathname: "/billing/retailBill",
          query: {
            orderId: result?.data?.orderId || ApiData?.orderId,
          },
        }).then(() => window.location.reload());

      } else {
        router.reload();
      }

      setOpenModal(false);
      setSelectedCheckout(checkoutOptions[0]);
      setCheckoutOption(checkoutOptions);
    }
  };

  function isNullOrEmpty(value?: string | null): boolean {
    return value === null || value === undefined || value.trim() === "";
  }

  const discountApprovalHandler = async () => {
    setLoading(true);
    setCleardiscountButtonDisbale(true);

    const { discountInfo, referralInfo, orderType, orderId, visitId } = ApiData;
    const facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;

    const isDiscretionary =
      discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount ||
      discountInfo?.planCategory === DiscountApplyingAs?.ServiceWise_Discount;
    // debugger;
    try {

      /* ---------- Discretionary Validation ---------- */

      if (isDiscretionary) {
        ApiData.customerToPay = ApiData?.totalAfterDiscount;

        if (!authorityApproverForDiscretionary?.email) {
          setAlertMessage("Please select Approver for discount");
          setAlertMessageStatus(true);
          setLoading(flase);
          return;
        }

        /* ---------- Discount Category ---------- */

        if (isNullOrEmpty(discountInfo?.discCategoryType)) {
          setAlertMessage("Please Select Discount Category Type");
          setAlertMessageStatus(true);
          setLoading(flase);
          return;
        }
      }

      /* ---------- Referral Validation ---------- */

      if (!referralInfo?.referralTypeId) {
        setAlertMessage("Please Select Referral Type");
        setAlertMessageStatus(true);
        setLoading(flase);
        return;
      }

      if (
        referralInfo?.referralTypeId !== "Self" &&
        (!referralInfo?.referralName || referralInfo?.referralName?.length === 0)
      ) {
        setAlertMessage("Please Enter Referral Name");
        setAlertMessageStatus(true);
        setLoading(flase);
        return;
      }



      /* ---------- Order Refresh Validation ---------- */

      const medexOrder = await ordersService.getOrderByOrderId(orderId, facilityId);

      if (
        medexOrder?.data?.order &&
        medexOrder?.data?.order?.metaInfo?.updatedAt !== ApiData?.metaInfo?.updatedAt
      ) {
        setAlertMessage("Please Refresh the page");
        setAlertMessageStatus(true);

        if (medexOrder?.data?.order?.orderType === MedexOrderType?.RETAIL) {
          window.location.href = `/billing/retailBill?orderId=${contest?.orderId}`;
        }

        if (
          medexOrder?.data?.order?.orderType ===
          MedexOrderType?.CORPORATE_AGREEMENT
        ) {
          window.location.href = `/billing/corporatebill?orderId=${contest?.orderId}`;
        }

        return;
      }

      /* ---------- Document Validation ---------- */

      if (
        discountInfo?.isDocumentsRequired &&
        !discountInfo?.documentsForDiscount
      ) {
        setAlertMessageStatus(true);
        setAlertMessage("Please Upload The Documents");
        setLoading(flase);
        return;
      }

      /* ---------- Approval Hierarchy ---------- */

      let objApproval;
      // debugger;
      if (isDiscretionary) {
        objApproval = await iamService.getApprovalAuthorityList(
          ApiData?.facilityInfo?.facilityId,
          ApprovalType?.DISCRETIONARY_DISCOUNT,
          discountInfo?.discountInfo?.discountValue
        );

        if (!objApproval?.data?.list?.length) {
          setAlertMessageStatus(true);
          setAlertMessage("Please add approval(s) before applying discount");
          setLoading(flase);
          return;
        }

      } else {

        objApproval = await iamService.getDiscountApprovalAutohrityList(
          ApiData?.facilityInfo?.facilityId,
          discountInfo?.planId
        );

        if (!objApproval?.data?.list?.hierarchyList?.length) {
          setAlertMessageStatus(true);
          setAlertMessage("Please add approval heirarchy before applying discount");
          setLoading(flase);
          return;
        }
      }

      /* ---------- Prepare API Data ---------- */

      ApiData.remarks = remarks;
      ApiData.status = MedexOrderStatus.DISCOUNT_PENDING;
      ApiData.lineItems = tableItemData;

      ApiData.metaInfo = {
        createdAt: moment(new Date()).unix(),
        createdBy: loggedInUser,
      };

      /* ---------- Approval Log ---------- */

      let approvalLog: any;

      if (isDiscretionary) {

        ApiData.discountInfo.discountMode = serviceWiseDiscount?.discountMode;
        ApiData.discountInfo.approverInfo = discountApprover;

        approvalLog = {
          sourceId: orderId,
          approvalType: ApprovalType?.DISCRETIONARY_DISCOUNT,
          facilityId,
          sourceInfo: ApiData,
          approverInfo: discountApprover,
        };

      } else {

        approvalLog = {
          sourceId: orderId,
          approvalType: ApprovalType?.DISCOUNT_APPROVAL,
          facilityId,
          sourceInfo: ApiData,
        };
      }

      /* ---------- Create Approval Log ---------- */

      const res: any = await ordersService.createApprovallog({ approvalLog });

      setTitleDatavalue(res?.data?.approvalHierarchyLog?.message);
      setOpen(true);

      /* ---------- Navigation ---------- */

      const refId =
        ApiData?.orderId || res?.data?.approvalHierarchyLog?.referenceId;

      if (orderType === MedexOrderType?.RETAIL) {

        router.push({
          pathname: "/billing/retailBill",
          query: refId
            ? { orderId: refId }
            : { visitId },
        });

      }

      if (orderType === MedexOrderType?.CORPORATE_AGREEMENT) {

        router.push({
          pathname: "/billing/corporatebill",
          query: refId
            ? { orderId: refId }
            : { visitId },
        });

      }

    } catch (error) {
      console.error("Discount Approval Error:", error);
    }

    setLoading(false);
    setCleardiscountButtonDisbale(false);
  };

  const goToApprove = async () => {

    const discountInfo = ApiData?.discountInfo;
    const facilityId = ApiData?.facilityInfo?.facilityId;

    const isDiscretionary =
      discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount ||
      discountInfo?.planCategory === DiscountApplyingAs?.ServiceWise_Discount;

    /* ---------- Discretionary Validation ---------- */

    if (isDiscretionary) {
      ApiData.customerToPay = ApiData?.totalAfterDiscount;

      if (!authorityApproverForDiscretionary?.email) {
        setAlertMessage("Please select Approver for discount");
        setAlertMessageStatus(true);
        return;
      }
    }

    /* ---------- Document Validation ---------- */

    if (discountInfo?.isDocumentsRequired && !discountInfo?.documentsForDiscount) {
      setAlertMessageStatus(true);
      setAlertMessage("Please Upload The Documents");
      return;
    }

    setSendingOrderIdForTemplate(true);

    let currentAuthorityApprover: any;

    try {

      /* ---------- Fetch Approval Hierarchy ---------- */

      const approvalType = isDiscretionary
        ? ApprovalType?.DISCRETIONARY_DISCOUNT
        : ApprovalType?.DISCOUNT_APPROVAL;

      const discountValue = discountInfo?.discountInfo?.discountValue;

      const res = await iamService.getApprovalAuthorityList(
        facilityId,
        approvalType,
        discountValue
      );

      if (!res?.data?.list) {
        setAlertMessage(
          "Please configure the approval hierarchy before applying discount"
        );
        setAlertMessageStatus(true);
        return;
      }

      const hierarchyList = res?.data?.list?.hierarchyList || [];

      hierarchyList.forEach((authorityInfo: any) => {
        authorityInfo.status = ApprovalStatus.PENDING;

        if (authorityInfo?.level === 1) {
          currentAuthorityApprover = authorityInfo;
        }
      });

      if (!isDiscretionary) {
        setApprovalsList(() => res?.data?.list);
      }

      /* ---------- Continue Approval Flow ---------- */

      if (currentAuthorityApprover) {
        await updateHandler();
      }

    } catch (error) {
      console.error("Approval Fetch Error:", error);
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

        let approvalLog = {
          sourceId: res?.data?.orderId,
          approvalType: ApprovalType?.EMI_APPROVAL,
          facilityId: ApiData?.facilityInfo?.facilityId,
        };
        await ordersService.createApprovallog({ approvalLog }).then((res) => {
          // console.log(res, `createApprovallog`);
          setTitleDatavalue(res?.data?.approvalHierarchyLog?.message);
          setOpen(true);
        });
      });
    }
  };
  // console.log(ApiData, "validatevalidatevalidate-111");
  const createCorporateOrder = async () => {
    setLoading(true);
    setDisableCreateOrder(true);

    if (router?.query?.visitId) {
      const medexOrder = await ordersService
        .getOrderByVisitId(
          router?.query?.visitId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId, ApiData?.orderDisplayId
        );
      // console.log(medexOrder,"medexOrdermedexOrdermedexOrdermedexOrder")
      if (medexOrder?.data?.order) {
        setAlertMessageStatus(true);
        setAlertMessage(`Already requested by ${medexOrder?.data?.order?.orderBillId ? medexOrder?.data?.order?.orderBillId : medexOrder?.data?.order?.orderDisplayId}`);
        setDisableCreateOrder(() => false);
        return;
      }
    }
    if (ApiData?.referralInfo?.referralTypeId === "" || ApiData?.referralInfo?.referralTypeId === null || ApiData?.referralInfo?.referralTypeId === undefined) {
      setAlertMessage('Please Select Referral Type');
      setAlertMessageStatus(true);
      setLoading(false);
      setDisableCreateOrder(() => false);
      return;
    }
    if (ApiData?.referralInfo?.referralTypeId !== "Self" && ApiData?.referralInfo?.referralTypeId !== "") {
      if (ApiData?.referralInfo?.referralName?.length === 0 || ApiData?.referralInfo?.referralName === null) {
        setAlertMessage('Please Enter Referral Name');
        setAlertMessageStatus(true);
        setLoading(false);
        setDisableCreateOrder(() => false);
        return;
      }
    }

    // setPrintInvoice(false);
    const billInstructionsRequired = billInstructionsForValidation?.filter(
      (instruction: any) => instruction?.isDocumentRequired === true
    );

    if (
      billInstructionsRequired?.length > 0 &&
      ApiData?.supportedDocuments?.length === 0
    ) {
      // console.log(billInstructionsRequired, ApiData?.supportedDocuments, 'validatevalidatevalidate-123')
      setAlertMessageStatus(true);
      setAlertMessage("Please upload the supported documents....!");
      setLoading(false);
      setDisableCreateOrder(false);
      return;
    } else if (
      billInstructionsRequired?.length > 0 &&
      ApiData?.supportedDocuments?.length > 0
    ) {
      const validate = billInstructionsRequired?.filter((instructions: any) =>
        ApiData?.supportedDocuments?.some(
          (docs: any) => docs?.documentFor === instructions?.title && docs?.url !== null
        )
      );
      // console.log(billInstructionsRequired, ApiData?.supportedDocuments, 'validatevalidatevalidate')
      if (validate?.length === 0) {
        setAlertMessageStatus(true);
        setAlertMessage("Please upload the supported documents....!");
        setLoading(false);
        setDisableCreateOrder(false);
        return;
      }
      if (billInstructionsRequired?.length !== validate?.length) {
        setAlertMessageStatus(true);
        setAlertMessage("Please upload the supported documents....!");
        setLoading(false);
        setDisableCreateOrder(false);
        return;
      }
    }
    console.log(ApiData?.discountInfo, "ApiData?.discountInfoApiData?.discountInfo");
    let validateOrder = false;
    if (tableItemData?.length > 0) {
      if ((tableItemData?.some((objitem: any) => objitem?.itemType === Sku_Type?.REGISTRATION && objitem?.isWaivedOff === false) || tableItemData?.some((objitem: any) => objitem?.itemType === Sku_Type?.CONSULTATION && objitem?.careProviderInfo?.visitType === visitTypes?.REVIEW && objitem?.totalAfterDiscount > 0)) && tableItemData?.length === 1) {
        validateOrder = true;
      } else if (tableItemData?.some((objitem: any) => objitem?.itemType !== Sku_Type?.REGISTRATION && (Number(objitem?.totalAfterDiscount) || Number(ApiData?.customerToPay) > 0))) {
        validateOrder = true;
        // alert('hello')
      }
    }
    if (validateOrder === true && ((ApiData?.agreementInfo?.sponsorshipPercent === "" || ApiData?.agreementInfo?.sponsorshipPercent === " " || ApiData?.agreementInfo?.sponsorshipPercent === null || ApiData?.agreementInfo?.sponsorshipPercent === undefined))) {
      setAlertMessageStatus(true);
      setAlertMessage("Please make payment before proceeding....!");
      setLoading(false);
      setDisableCreateOrder(false);
      (false);
      return;
    }
    ApiData.remarks = remarks;
    setOpenModal(() => true);
    let openDate = moment(new Date()).unix();
    (ApiData.openInfo.openedAt = openDate),
      (ApiData.status = MedexOrderStatus?.CLOSED),
      (ApiData.orderType = ApiData?.orderType
        ? ApiData?.orderType
        : MedexOrderType?.CORPORATE_AGREEMENT);
    (ApiData.closedInfo.closedAt = moment(new Date()).unix()),
      (ApiData.closedInfo.closedBy = loggedInUser?.resourceId);
    ApiData.lineItems = tableItemData;
    ApiData.customerToPay =
      Number(ApiData?.totalAfterDiscount.toFixed(2)) -
      Number(ApiData?.employerToPay.toFixed(2));
    //setApiSchemaData(ApiData);
    for (const itemData of tableItemData) {
      apiSchemaData.taxAfterDiscount =
        Number(
          apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0
        ) + Number(itemData?.taxAfterDiscount);
    }
    // console.log(ApiData, "tempApiSchemaDatatempApiSchemaData");
    // return;
    ordersService.createOrdersData(ApiData).then((res) => {
      // console.log("ApiData9887878", res?.data);
      if (res?.data?.status == "Success") {
        if (res?.data?.result) {
          // setAlertMessage(res?.data?.result);
          // setAlertMessageStatus(true);
          setTitleDatavalue(res?.data?.result);
          setOpen(true);
          setLoading(false);
          setOpenModal(false);
          return;
        } else {
          setTitleDatavalue("Updated Successfully");
          setOpen(true);

          ApiData.orderId = res?.data?.orderId;
          setApiSchemaData({ ...ApiData });
          ;
          setLoading(false);
          // Use window.location.replace to reload the page with the new URL
          let newURL: any;
          newURL = `${window.location.origin}${window.location.pathname}?orderId=${res?.data?.orderId}`,
            window.location.replace(newURL);
        }
      }
    });

  };
  const reloadfnc = () => {
    location.reload();
  };

  const popupModel = () => {
    setShowPopup(true);
  };

  const printInvoiceFun = async () => {
    windowUrl = window.open(apiSchemaData?.invoiceBlobUrl);
  };

  const valueTransferItem = async () => {

    if (!apiSchemaData?.valueTransferInfo?.lineItems?.length) {
      setAlertMessage("Add package for value transfer");
      setAlertMessageStatus(true);
      return;
    }

    let isApproverAvailable = true;

    const approvalRes = await iamService.getApprovalAuthorityList(
      ApiData?.facilityInfo?.facilityId,
      ApprovalType.VALUE_TRANSFER
    );

    if (!approvalRes?.data?.list?.hierarchyList) {
      isApproverAvailable = false;
    }

    if (!isApproverAvailable) {
      setAlertMessage("Cant Value Transfer, No Approver Selected In Master");
      setAlertMessageStatus(true);
      return;
    }

    const selectedPackages =
      apiSchemaData?.valueTransferInfo?.lineItems?.length;

    const requestedPackages = tableItemData.filter(
      (i: any) =>
        i.valueTransfer === ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
    ).length;

    if (requestedPackages !== selectedPackages) {
      setAlertMessage(
        `Please select ${requestedPackages} packages for value transfer`
      );
      setAlertMessageStatus(true);
      return;
    }

    const tempApiData: any = { ...apiSchemaData };

    const metaInfo = {
      sub: loggedInUser?.resourceId,
      azp: loggedInUser?.clientId,
      createdBy: loggedInUser?.resourceId,
      updatedBy: loggedInUser?.resourceId,
      emailId: loggedInUser?.email,
      role: loggedInUser?.role,
      user_metadata: loggedInUser?.user_metadata,
      facility: loggedInUser?.facilities?.[0],
      userName: loggedInUser?.userName,
    };

    tempApiData.valueTransferInfo.metaInfo = metaInfo;

    const getCreditNotes = await creditNoteService
      .creditnoteByOrderId(apiSchemaData?.orderId)
      .then((res: any) => res?.data?.CreditNote);

    let creditNoteFromValueTransfer = 0;

    if (getCreditNotes?.length) {
      creditNoteFromValueTransfer = getCreditNotes.reduce(
        (acc: number, item: any) => {
          if (item.creditFor === CreditFor.VALUETRANSFER) {
            acc += item.creditAmount;
          }
          return acc;
        },
        0
      );
    }

    let reqDocCount = 0;

    if (billInstructions?.length) {
      billInstructions.forEach((doc: any) => {
        if (doc?.isDocumentRequired) reqDocCount++;
      });
    }

    if (
      reqDocCount !== 0 &&
      reqDocCount !== ApiData?.supportedDocuments?.length
    ) {
      setAlertMessage("Documents Required");
      setAlertMessageStatus(true);
      return;
    }

    const openDate = moment(new Date()).unix();

    tempApiData.openInfo.openedAt = openDate;
    tempApiData.status = MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING;
    tempApiData.lineItems = tableItemData;

    let employerToPay = 0;
    let totalAmount = 0;
    let customerToPayNextOrder = 0;

    const combinedLineItems = tableItemData
      .filter(
        (item: any) =>
          item.valueTransfer !==
          ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      )
      .concat(tempApiData?.valueTransferInfo?.lineItems);

    combinedLineItems.forEach((item: any) => {

      employerToPay +=
        (Number(item?.netValue) *
          Number(item?.sponsorshipInfo?.sponsorship)) /
        100;

      totalAmount += Number(item?.netValue);

      if (reqDocCount === 0) {
        customerToPayNextOrder +=
          Number(item?.netValue) -
          (Number(item?.netValue) *
            Number(item?.sponsorshipInfo?.sponsorship)) /
          100;
      } else {
        customerToPayNextOrder += Number(item?.customerAmount);
      }
    });

    employerToPay = Number(truncateToFixed(employerToPay, 2));
    totalAmount = Number(truncateToFixed(totalAmount, 2));
    customerToPayNextOrder = Number(
      truncateToFixed(customerToPayNextOrder, 2)
    );

    let valueTransferRequestedAmount = 0;
    let valueTransferToBeAmount = 0;

    tableItemData.forEach((line: any, idx: number) => {

      if (
        line.valueTransfer ===
        ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      ) {

        line.customerToPay =
          line.netValue -
          (line.netValue * line.sponsorshipInfo?.sponsorship) / 100;

        line.customerToPay = Number(
          truncateToFixed(line.customerToPay, 2)
        );

        line.sponsorshipAmount =
          (line.netValue * line.sponsorshipInfo?.sponsorship) /
          100;

        line.sponsorshipAmount = Number(
          truncateToFixed(line.sponsorshipAmount, 2)
        );

        line.index = idx + 1;

        valueTransferRequestedAmount +=
          reqDocCount === 0
            ? Number(line.customerToPay)
            : Number(line.customerAmount);
      }
    });

    tempApiData?.valueTransferInfo?.lineItems?.forEach(
      (line: any, idx: number) => {

        line.index = idx + 1;

        valueTransferToBeAmount += Number(
          truncateToFixed(Number(line.customerToPay), 2)
        );
      }
    );

    const refundableAmount = Number(
      truncateToFixed(
        valueTransferRequestedAmount - valueTransferToBeAmount,
        2
      )
    );

    if (refundableAmount <= 0) {
      tempApiData.valueTransferInfo.dueAmount = Number(
        truncateToFixed(-refundableAmount, 2)
      );
    } else {
      tempApiData.valueTransferInfo.refundAmount = Number(
        truncateToFixed(refundableAmount, 2)
      );
    }

    tempApiData.valueTransferInfo.customerToPay =
      customerToPayNextOrder;

    tempApiData.valueTransferInfo.employerToPay = employerToPay;

    tempApiData.valueTransferInfo.totalAmount = totalAmount;

    const approvalLog = {
      sourceId: ApiData?.orderId,
      approvalType: ApprovalType.VALUE_TRANSFER,
      facilityId: ApiData?.facilityInfo?.facilityId,
      sourceInfo: tempApiData,
    };

    const res = await ordersService.createApprovallog({
      approvalLog,
    });

    setTitleDatavalue(res?.data?.approvalHierarchyLog?.message);
    setOpen(true);

    setValueTransferModal(false);

    if (ApiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT) {
      router.push({
        pathname: "/billing/corporatebill",
        query: { orderId: ApiData?.orderId },
      });
    } else if (ApiData?.orderType === MedexOrderType.RETAIL) {
      router.push({
        pathname: "/billing/retailBill",
        query: { orderId: ApiData?.orderId },
      });
    }
  };

  const retailValueTransferItem = async () => {
    apiSchemaData.totalAmount = ApiData?.totalAmount;
    apiSchemaData.totalAfterDiscount = ApiData?.totalAfterDiscount;

    const selectedPackages =
      apiSchemaData?.valueTransferInfo?.lineItems?.length || 0;

    let valueTransferRequested = 0;

    const tempMetaInfo = {
      sub: loggedInUser?.resourceId,
      azp: loggedInUser?.clientId,
      createdBy: loggedInUser?.resourceId,
      updatedBy: loggedInUser?.resourceId,
      emailId: loggedInUser?.email,
      role: loggedInUser?.role,
      user_metadata: loggedInUser?.user_metadata,
      facility: loggedInUser?.facilities?.[0],
      userName: loggedInUser?.userName,
    };

    apiSchemaData.valueTransferInfo.metaInfo = tempMetaInfo;

    tableItemData?.forEach((item: any) => {
      if (
        item?.valueTransfer ===
        ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      ) {
        valueTransferRequested++;
      }
    });

    if (valueTransferRequested !== selectedPackages) {
      setAlertMessage(`Please select ${valueTransferRequested}`);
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

    let ValueTransferRequestedAmount = 0;
    let ValueTransferToBeAmount = 0;

    const newOrderLineItems: any[] = [];

    if (tempApiData?.lineItems?.length > 0) {

      tableItemData.forEach((lineItem: any, idx: number) => {

        if (
          lineItem.valueTransfer ===
          ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
        ) {

          lineItem.customerToPay = Number(lineItem?.totalAfterDiscount);
          lineItem.index = idx + 1;

          ValueTransferRequestedAmount += Number(lineItem?.totalAfterDiscount);

        } else {

          newOrderLineItems.push(lineItem);

        }

      });

      tempApiData?.valueTransferInfo?.lineItems?.forEach(
        (lineItem: any, idx: number) => {

          lineItem.customerToPay = Number(lineItem?.totalAfterDiscount).toFixed(2);
          lineItem.index = idx + 1;

          newOrderLineItems.push(lineItem);

          ValueTransferToBeAmount += Number(lineItem?.totalAfterDiscount);

        }
      );
    }

    let tempCustomerToPay = 0;
    let tempTotalAfterDiscount = 0;
    let tempTotalAmount = 0;

    newOrderLineItems.forEach((item: any) => {

      tempCustomerToPay += Number(item?.totalAfterDiscount);
      tempTotalAfterDiscount += Number(item?.totalAfterDiscount);
      tempTotalAmount += Number(item?.netValue);

    });

    tempApiData.valueTransferInfo.totalAfterDiscount = Number(
      truncateToFixed(tempTotalAfterDiscount, 2)
    );

    tempApiData.valueTransferInfo.customerToPay = Number(
      truncateToFixed(tempCustomerToPay, 2)
    );

    tempApiData.valueTransferInfo.totalAmount = Number(
      truncateToFixed(tempTotalAmount, 2)
    );

    const tempRefundableAmount =
      Number(ValueTransferRequestedAmount) -
      Number(ValueTransferToBeAmount);

    if (tempRefundableAmount <= 0) {

      tempApiData.valueTransferInfo.dueAmount = -Number(
        truncateToFixed(tempRefundableAmount, 2)
      );

    } else {

      tempApiData.valueTransferInfo.refundAmount = Number(
        truncateToFixed(tempRefundableAmount, 2)
      );

    }

    const approvalLog = {
      sourceId: ApiData?.orderId,
      approvalType: ApprovalType?.VALUE_TRANSFER,
      facilityId: ApiData?.facilityInfo?.facilityId,
      sourceInfo: tempApiData,
    };

    const res = await ordersService.createApprovallog({ approvalLog });

    if (res?.data?.approvalHierarchyLog?.message) {
      setTitleDatavalue(res?.data?.approvalHierarchyLog?.message);
      setOpen(true);
    }
  };

  const valueTransfer = () => {
    ApiData.status = MedexOrderStatus?.CANCELLED;
  };

  const openModel = () => {
    setCreditNoteModelPopup(true);
  };

  const saveAsDraft = async () => {

    if (router?.query?.visitId) {
      const medexOrder = await ordersService
        .getOrderByVisitId(
          router?.query?.visitId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId, ApiData?.orderDisplayId
        );

      if (medexOrder?.data?.order) {
        setAlertMessageStatus(true);
        setAlertMessage(`Already requested by ${medexOrder?.data?.order?.orderBillId ? medexOrder?.data?.order?.orderBillId : medexOrder?.data?.order?.orderDisplayId}`);
        return;
      }
    }
    if (ApiData?.referralInfo?.referralTypeId === "" || ApiData?.referralInfo?.referralTypeId === null || ApiData?.referralInfo?.referralTypeId === undefined) {
      setAlertMessage('Please Select Referral Type');
      setAlertMessageStatus(true);
      setLoading(false);
      return;
    }
    if (ApiData?.referralInfo?.referralTypeId !== "Self" && ApiData?.referralInfo?.referralTypeId !== "") {
      if (ApiData?.referralInfo?.referralName?.length === 0 || ApiData?.referralInfo?.referralName === null) {
        setAlertMessage('Please Enter Referral Name');
        setAlertMessageStatus(true);
        setLoading(false);
        return;
      }
    }
    ApiData.remarks = remarks;
    setOpenModal(() => true);
    if (ApiData.orderType === MedexOrderType?.RETAIL) {
      saveOrderAsDraft();
      return;
    }
    updateHandler();
    setOpenModal(() => false);
  };

  const openRefundReceiptPopup = () => {
    setRefundReceiptShowPopup(true);
  };

  const cancelOrder = async () => {
    let tempApiData = { ...ApiData };
    // console.log("tempApiDatatempApiData", tempApiData)

    const medexOrder = await ordersService
      .getOrderByOrderId(
        ApiData?.orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      )
      .then((res) =>
        res?.data?.order
      );
    // console.log("Rajajajajajjaja", medexOrder)
    if (medexOrder?.status === MedexOrderStatus?.OPEN) {
      if (medexOrder.metaInfo?.updatedAt !== ApiData?.metaInfo?.updatedAt) {
        setTitleDatavalue("Please Refresh Page")
        setOpen(true);
      } else {
        setOpenModal(() => true);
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
        setLoading(false);
      }

      //}
    }
    else {
      setTitleDatavalue("Order doesn't cancelled at this moment.....!.Please check it once.")
      setOpen(true);
    }

  };

  // console.log("approval reset preference", oneHubUserPreferences?.preferenceInfo?.approvals?.config?.isApprovalResetEnable)
  const approvalReset = async () => {
    setOpenModal(() => true);
    const medexOrder = await ordersService
      .getOrderByOrderId(
        ApiData?.orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      )
    // console.log("medexOrdermedexOrdermedexOrder", medexOrder?.data?.order, ApiData)
    if (medexOrder?.data?.order?.metaInfo?.updatedAt != ApiData?.metaInfo?.updatedAt) {
      setTitleDatavalue("Please Refresh Page")
      setOpen(true)
      setOpenModal(() => false);
    } else {
      if (ApiData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS
        || ApiData?.status === MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING ||
        ApiData?.status === MedexOrderStatus.DISCOUNT_PENDING
      ) {
        try {
          await ordersService.resetApprovals(ApiData?.orderId, loggedInUser?.email, ApiData?.status).then((res: any) => {
            setOpenModal(() => false);
            location.reload()
          })
        } catch (error: any) {
          location.reload()
        }

      } else {
        location.reload()
      }
    }

    // console.log("ApiDataApiDataApiDataApiDataApiData", ApiData)
  }


  const approvalHierarchyCheck = async () => {
    // debugger;
    const WorkFlowStatus = await ordersService.getWorkFlowStatusByOrderId(apiSchemaData?.orderId);
    // debugger;
    console.log(WorkFlowStatus, "WorkFlowStatus");
    if (WorkFlowStatus?.data?.status?.name !== 'COMPLETED') {
      setAlertMessage(
        `Fulfillments are in progress. Please wait...`
      );
      setAlertMessageStatus(true);
      return;
    }
    await iamService
      .getApprovalAuthorityList(
        ApiData?.facilityInfo?.facilityId,
        ApprovalType.VALUE_TRANSFER
      )
      .then((res) => {
        if (!res?.data?.list) {
          setTitleDatavalue(
            "Please configure the approval hierarchy before performing value transfer"
          );
          setOpen(true);
          return;
        } else {
          setRetialValueTransferModal(true);
        }
      });
  };
  // { console.log(ApiData?.discountInfo, "ApiData?.discountInfo") }

  function PrintSelfCreditFun() {
    router.push(`${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/billInvoice?orderId=${orderId}&authToken=${exchangeToken}&facilityId=${facilityInfo.facilityId}`)
  };

  const isFacilityDisabled =
    facilityInfo?.isActive === false ||
    facilityInfo?.isDeleted === true ||
    !facilityInfo;

  const isOrderClosed =
    ApiData?.status === MedexOrderStatus?.CLOSED ||
    ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED;

  const isOrderEditable =
    ApiData?.status === MedexOrderStatus?.NEW ||
    ApiData?.status === MedexOrderStatus?.OPEN;

  const hasPayments = !!ApiData?.payments;
  const hasItems = tableItemData?.length > 0;

  const canCancelOrder =
    ApiData?.status === MedexOrderStatus?.OPEN &&
    !resetButtonDisable &&
    !checkOutButtonDisbale;

  return (
    <>
      <div>
        <Model onClose={() => setOpenModal(false)} show={openModal} />
      </div>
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
            <h5 className="text-base m-0 leading-6 font-semibold text-gray-900 flex justify-start">
              View Log Details
            </h5>
          </div>
          <div className="flex flex-col lg:h-[17rem] overflow-x-scroll">
            <div className="overflow-x-auto">
              <div className="inline-block min-w-full align-middle">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5">
                  <table className=" min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-100">
                      <tr>
                        <th
                          scope="col"
                          className="text-center text-sm font-semibold text-gray-900 p-3"
                        >
                          Order Status
                        </th>
                        <th
                          scope="col"
                          className="text-center text-sm font-semibold text-gray-900 p-3"
                        >
                          Updated By
                        </th>
                        <th
                          scope="col"
                          className="text-center text-sm font-semibold text-gray-900 p-3"
                        >
                          Comments
                        </th>
                        <th
                          scope="col"
                          className="text-center text-sm font-semibold text-gray-900 p-3"
                        >
                          Updated At
                        </th>
                      </tr>
                    </thead>
                    <tbody className=" divide-y divide-gray-200 bg-onPrimary">
                      {ApiData?.changelog?.map((log: any, idx: any) => (
                        <tr key={idx}>
                          <td className="whitespace-nowrap text-center text-sm font-medium text-gray-500 p-3">
                            <StatusBadge status={log?.status} />
                          </td>
                          <td className="whitespace-nowrap text-center p-3 text-sm text-gray-700">
                            {log?.emailId}
                          </td>
                          <td className="whitespace-normal break-words text-center p-3 text-sm text-gray-700">
                            {log?.remarks ? log?.remarks : "--"}
                          </td>
                          <td className="whitespace-nowrap text-center p-3 text-sm text-gray-700">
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
            setDiscountInfo={setDiscountInfo}
            discountInfo={discountInfo}
            itemsFromRateCard={itemsFromRateCard}
            setItemsFromRateCard={setItemsFromRateCard}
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
        <div className="flex justify-between items-center rounded-md border bg-blue-50 shadow-md py-2 px-2 mb-1">
          <div className="flex gap-2 items-center">
            <Breadcrumb className="font-semibold">
              <Breadcrumb.Item key={"home"}>
                <Link href={"/home"}>
                  <span className="cursor-pointer">Home</span>
                </Link>
              </Breadcrumb.Item>
              <Breadcrumb.Item key={ApiData?.customerInfo?.medexUID}>
                {medexOrderTypeDisplayName(ApiData?.orderType)} Order

              </Breadcrumb.Item>
              <Breadcrumb.Item key={ApiData?.customerInfo?.appUserDisplayId}>{ApiData?.visitDisplayId || "--"}</Breadcrumb.Item>
            </Breadcrumb>
            <StatusBadge status={ApiData?.status} />
          </div>
          {
            ApiData?.orderId ?
              <Button id="viewLogBtn" type="text" onClick={() => setShowModal(true)} className="font-semibold italic p-0 m-0 text-blue-500">View Log</Button> : null
          }

          {((ApiData?.status === MedexOrderStatus?.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED || ApiData?.status === MedexOrderStatus?.PENDING || ApiData?.status === MedexOrderStatus?.SELFCREDIT) ||
            ApiData?.payments) ? (
            <div>
              {showPrintInvoice ? (
                <div className="flex flex-col gap-1">
                  <label htmlFor="billId" className="text-xs font-semibold">Bill No.</label>
                  <div id="billId" className="text-blue-500 font-semibold italic">{ApiData?.orderBillId ? ApiData?.orderBillId : "--"}</div>
                </div>

              ) : null}
            </div>
          ) : null}

          {loading ? (
            <Loader loading={loading} />
          ) : (
            <div className="flex justify-end gap-1">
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
                  <div className="flex-auto flex gap-2 items-center justify-end">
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

                    {ApiData?.status === MedexOrderStatus?.OPEN && resetButtonDisable === false &&
                      checkOutButtonDisbale === false ? (
                      <div>
                        <Button
                          disabled={isFacilityDisabled || disableCreateOrder}
                          onClick={() => cancelOrder()}
                          className="bg-red-500 text-white font-semibold border-0 rounded-md"
                        >
                          Cancel Order
                        </Button>
                      </div>
                    ) : null}
                    {oneHubUserPreferences?.preferenceInfo?.billing?.billingPage
                      ?.config?.isSaveAsDraftEnable ? (
                      (ApiData?.status === MedexOrderStatus?.NEW ||
                        ApiData?.status === MedexOrderStatus?.OPEN) &&
                        (ApiData?.orderType ===
                          MedexOrderType?.CORPORATE_AGREEMENT ||
                          ApiData?.orderType === MedexOrderType?.RETAIL) &&
                        discountAdmin !== true &&
                        checkOutButtonDisbale === false ? (

                        <div>
                          <Button
                            onClick={saveAsDraft}
                            disabled={isFacilityDisabled}
                            style={{
                              pointerEvents: "initial",
                            }}
                            type="submit"
                            className="bg-gray-50 text-gray-900 border-gray-300 font-semibold rounded-md"
                          >
                            Save as Draft
                          </Button>
                        </div>
                      ) : null
                    ) : null}

                    {ApiData?.orderType === MedexOrderType?.CUSTOM &&
                      ApiData?.status === MedexOrderStatus?.NEW ? (
                      <div>
                        <Button
                          disabled={isFacilityDisabled}
                          onClick={() => { setOpenModal(() => true); updateHandler() }}
                          style={{
                            pointerEvents: "initial",
                          }}
                          type="submit"
                          className="bg-primary-600"
                        >
                          Proceed For Approval
                        </Button>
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
                          ApiData?.discountInfo?.discountStatus ===
                            DiscountStatus?.pending ? null : (ApiData?.status ===
                              MedexOrderStatus?.NEW ||
                              ApiData?.status === MedexOrderStatus?.OPEN ||
                              ApiData?.status === MedexOrderStatus?.PENDING || ApiData?.status === MedexOrderStatus?.SELFCREDIT) &&
                              !discountAdmin &&
                              !hidecancel ? (
                            <div className="flex-auto flex gap-x-4 items-center justify-end">

                              {checkOutButtonDisbale === false && !ApiData?.orderBillId ? (
                                oneHubUserPreferences?.preferenceInfo?.billing
                                  ?.billingPage?.config
                                  ?.isPrintEstimateEnable ? (
                                  <Button
                                    disabled={isFacilityDisabled}
                                    onClick={PrintEstimateFun}
                                    className="font-semibold border border-indigo-100 font-semibold rounded-md text-indigo-700 bg-indigo-100"
                                  >
                                    Print Estimate
                                  </Button>
                                ) : null
                              ) : null}
                              {(checkOutButtonDisbale === false) ? (
                                <Listbox
                                  value={selectedCheckout}
                                  disabled={isFacilityDisabled}
                                  onChange={(e) => handleChange(e)}
                                >
                                  {({ open }) => (
                                    <>
                                      <Listbox.Label className="sr-only">
                                        Change Checkout
                                      </Listbox.Label>
                                      <div className="relative">
                                        <div className="inline-flex shadow-sm rounded-md divide-x divide-primary-600">
                                          <div className="cursor-pointer relative z-0 inline-flex shadow-sm rounded-md divide-x divide-primary-500">
                                            <div
                                              onClick={() =>
                                                (isFacilityDisabled) ? null : handleChange(selectedCheckout)
                                              }
                                              className="relative inline-flex items-center bg-primary-500 py-2 pl-3 border border-transparent rounded-l-md shadow-sm text-white"
                                            >
                                              <CheckIcon
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                              />
                                              <p className="m-0 pr-1 text-sm font-medium">
                                                {selectedCheckout.title}
                                              </p>
                                            </div>

                                            <Listbox.Button className="relative inline-flex items-center bg-primary-500 p-2 rounded-l-none rounded-r-md text-sm font-medium text-white hover:bg-primary-600">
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
                                            {checkoutOption?.map(
                                              (option: any) => (
                                                <Listbox.Option
                                                  key={option.title}
                                                  disabled={isFacilityDisabled}
                                                  className={({ active }) =>
                                                    classNames(
                                                      active
                                                        ? "text-primary-900 bg-primary-50"
                                                        : "text-gray-900",
                                                      "cursor-default select-none relative p-2 text-sm"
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
                                                              ? "font-semibold text-base m-0"
                                                              : "font-normal text-base font-semibold m-0"
                                                          }
                                                        >
                                                          {option.title}
                                                        </p>

                                                      </div>
                                                      <p
                                                        className={classNames(
                                                          active
                                                            ? "text-primary-700"
                                                            : "text-gray-500",
                                                          "m-0"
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
                              ) : (
                                <div></div>
                              )}
                            </div>
                          ) : null
                        }
                      </div>
                    ) :

                      (
                        ((ApiData?.status === MedexOrderStatus?.OPEN || ApiData?.status === MedexOrderStatus?.NEW) &&
                          ((ApiData?.discountInfo?.isApprovalRequired === false || !ApiData?.discountInfo?.isApprovalRequired) || (ApiData?.discountInfo?.discountStatus === DiscountStatus?.approved
                            &&
                            (Number(truncateToFixed(Number(ApiData?.agreementInfo?.sponsorshipPercent, 2))) || (ApiData?.discountInfo?.discountInfo?.discountType === DiscountType?.PERCENTAGE && ApiData?.discountInfo?.discountStatus === DiscountStatus?.approved && (Number(truncateToFixed(Number(ApiData?.discountInfo?.discountInfo?.discountValue), 2)) || Number(truncateToFixed(Number(ApiData?.discountInfo?.discountInfo?.discount), 2)))) === 100)))
                          && tableItemData?.length > 0 && resetButtonDisable === false)
                        ||
                        ((parseInt(ApiData?.discountInfo?.discountInfo?.discountValue) === 100 || parseInt(ApiData?.discountInfo?.discountInfo?.discount) === 100 || ApiData?.totalAfterDiscount === 0) && tableItemData?.length > 0
                          &&
                          (ApiData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount || ApiData?.discountInfo?.planCategory === DiscountApplyingAs.ServiceWise_Discount)
                          && ApiData?.discountInfo?.discountStatus === DiscountStatus.approved && (ApiData?.status === MedexOrderStatus.OPEN || ApiData?.status === MedexOrderStatus.NEW))
                        ||
                        ((tableItemData?.length === 1 && !ApiData?.discountInfo?.discountStatus === DiscountStatus?.rejected && (tableItemData?.[0]?.isWaivedOff === true ||
                          (tableItemData?.some((cons: any) => cons?.itemType === Sku_Type?.CONSULTATION && cons?.totalAfterDiscount === 0)
                          )))
                          && (ApiData?.status === MedexOrderStatus?.OPEN || ApiData?.status === MedexOrderStatus?.NEW))
                      )
                        ? (
                          <div>
                            {/* {console.log("ApiData3434", tableItemData, ApiData)} */}
                            <button
                              onClick={createCorporateOrder}
                              disabled={isFacilityDisabled || disableCreateOrder}
                              className="relative inline-flex items-center bg-primary-600 py-2 pl-3 mr-2 pr-4 border border-transparent rounded-md shadow-sm text-white capitalize"
                            >
                              {" "}
                              create order{" "}
                            </button>
                          </div>
                        ) : null}

                    {commanApproval === false && discountAdmin && approvalStatus === false ? (
                      <div className="mx-2">
                        {
                          buttonDisable === false ? <button
                            onClick={approveDiscount}
                            disabled={isFacilityDisabled}
                            type="submit"
                            className="inline-flex mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                          >
                            Approve
                          </button> : null
                        }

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
                        ApiData?.status === MedexOrderStatus?.NEW) &&
                      !onlyRegFeeIsPresent ? (
                      <div>
                        {loading ? (
                          <Loader />
                        ) : (
                          <Button
                            onClick={discountApprovalHandler}
                            disabled={isFacilityDisabled}
                            type="submit"
                            className="bg-primary-600 text-white font-semibold rounded-md border-0"
                          >
                            Proceed For Approval
                          </Button>
                        )}

                      </div>
                    ) : null}
                    {oneHubUserPreferences?.preferenceInfo.billing.billingPage
                      .config.isCancelEnable ? (
                      (ApiData?.status === MedexOrderStatus?.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
                        ApiData?.status === MedexOrderStatus?.PENDING || ApiData?.status === MedexOrderStatus?.SELFCREDIT) &&
                        ApiData?.postBillDiscount?.discountStatus !==
                        DiscountStatus?.pending &&
                        !hidecancel &&
                        !hideBillActions &&
                        !discountAdmin ? (
                        tableItemData?.length === 1 &&
                          tableItemData?.some(
                            (objReg: any) =>
                              objReg?.itemName === "Registration_Fee"
                          ) ? null : (
                          <Button
                            id="btnCancel"
                            disabled={isFacilityDisabled}
                            onClick={cancelbillHandler}
                            type="submit"
                            className="bg-red-500 rounded-md border-0 text-white font-semibold"
                          >
                            Cancel
                          </Button>
                        )
                      ) : null
                    ) : null}
                    {resetButtonDisable ?
                      <>{oneHubUserPreferences?.preferenceInfo?.approvals?.config?.isApprovalResetEnable && (hidecancel || ApiData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS
                        || (ApiData?.status === MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING && !ApiData?.valueTransferredOrderId) ||
                        ApiData?.status === MedexOrderStatus.DISCOUNT_PENDING) && resetButtonDisable == false ? (
                        <button
                          onClick={() => approvalReset()}
                          disabled={isFacilityDisabled}
                          type="submit"
                          className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Reset
                        </button>
                      ) : null}</> :
                      <>{oneHubUserPreferences?.preferenceInfo?.approvals?.config?.isApprovalResetEnable && (hidecancel || ApiData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS
                        || (ApiData?.status === MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING && !ApiData?.valueTransferredOrderId) ||
                        ApiData?.status === MedexOrderStatus.DISCOUNT_PENDING) ? (
                        <button
                          onClick={() => approvalReset()}
                          disabled={isFacilityDisabled}
                          type="submit"
                          className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Reset
                        </button>
                      ) : null}</>}


                    {((ApiData?.status === MedexOrderStatus?.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED || ApiData?.status === MedexOrderStatus?.PENDING || ApiData?.status === MedexOrderStatus?.SELFCREDIT) ||
                      ApiData?.payments) ||
                      (ApiData?.orderType ===
                        MedexOrderType?.CORPORATE_AGREEMENT &&
                        (ApiData?.status == MedexOrderStatus?.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED)) ? (
                      <div className="flex-auto flex gap-x-1 items-center justify-end">

                        {ApiData?.orderBillId &&
                          oneHubUserPreferences?.preferenceInfo?.billing
                            ?.billingPage?.config?.isPrintInvoiceEnable ? (
                          <PrintInvoiceButton predefinedFormat={defaultFormat} orderId={orderId} authToken={exchangeToken} facilityId={facilityInfo?.facilityId} />

                        ) : null}

                      </div>
                    ) : null}

                    {hidecancel &&
                      (ApiData?.status === MedexOrderStatus?.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED || ApiData?.status === MedexOrderStatus.SELFCREDIT ||
                        ApiData?.status === MedexOrderStatus?.PENDING) ? (
                      <button
                        type="submit"
                        onClick={(e) => ReviewButtonHandler()}
                        disabled={isFacilityDisabled}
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
                        <Button
                          onClick={openModel}
                          disabled={isFacilityDisabled}
                          type="submit"
                          className="text-white bg-blue-700 rounded-md border-0 font-semibold"
                        >
                          {ApiData?.orderType ===
                            MedexOrderType?.CORPORATE_AGREEMENT
                            ? "Credit Notes"
                            : "Refund Notes"}
                        </Button>
                      ) : null
                    ) : null}
                  </div>
                ) : null
              ) : null}

              {(ApiData?.status === MedexOrderStatus?.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED) && ApiData?.depositId && ApiData?.payments?.some((objPays: any) => objPays?.paymentMethod === PAYMENT_MODES?.DEPOSITSERVICE) ? (
                <Button
                  onClick={(e) => depositServicePrint(ApiData?.depositId)}
                  disabled={isFacilityDisabled}
                  className="inline-flex items-center ml-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 border-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Deposit Service Print
                </Button>

              ) : null}

              {(ApiData?.status === MedexOrderStatus.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED) &&
                itemSelectedForValueTrnasfer &&
                ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT &&
                !hidecancel ? (
                <button
                  disabled={isFacilityDisabled}
                  onClick={() => setValueTransferModal(true)}
                  type="submit"
                  className="inline-flex items-center mx-1 px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Value Transfer
                </button>
              ) : null}

              {(ApiData?.status === MedexOrderStatus.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED) &&
                itemSelectedForValueTrnasfer &&
                ApiData.orderType === MedexOrderType.RETAIL &&
                !hidecancel ? (
                <button
                  onClick={() => approvalHierarchyCheck()}
                  disabled={isFacilityDisabled}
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
          cancelRequestedCount={cancelRequestedCount}
          disabled={false}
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
