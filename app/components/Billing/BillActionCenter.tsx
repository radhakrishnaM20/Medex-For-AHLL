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
    if (router?.query?.orderId !== undefined || ApiData?.orderId) {
      data();
      creditNoteData();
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
      if (medexOrder?.data?.order?.status === MedexOrderStatus?.CLOSED && medexOrder?.data?.order?.orderType === MedexOrderType?.RETAIL && (Number(medexOrder?.data?.order?.orderCancellationDays) - 1) >= 0) {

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
    // let timeout;
    // if (ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
    //   router.push({
    //     pathname: "/billing/corporatebill",
    //     query: { orderId: ApiData?.valueTransferredOrderId },
    //   });

    //   // timeout = setTimeout(reloadfnc, 2000);
    // } else if (ApiData?.orderType === MedexOrderType?.RETAIL) {
    //   router.push({
    //     pathname: "/billing/retailBill",
    //     query: { orderId: ApiData?.valueTransferredOrderId },
    //   });
    //   // timeout = setTimeout(reloadfnc, 1000);
    // }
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
      creditNoteService
        .creditnoteByOrderId(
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
      tempApiData.status = MedexOrderStatus?.PENDING;
      let changeLogForClosed: any = {
        emailId: loggedInUser?.email,
        status: MedexOrderStatus?.PENDING,
        updatedAt: moment(new Date()).unix(),
        updatedBy: loggedInUser?.resourceId,
      };
      changeLog.push(changeLogForClosed);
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

    if (
      refundableAmountForEmail <= 0 && apiSchemaData?.status === MedexOrderStatus?.PENDING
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
      setAlertMessage("Please select items before submitting....!");
      setAlertMessageStatus(true);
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

    let cancelInfo = {
      cancelledReqestedAt: moment(new Date()).unix(),
      cancelledBy: "",
      cancelReason: reason,
      description: "",
    };

    ApiData.cancelInfo = cancelInfo;

    let approvalLogList: any;
    let orderApprovalType: any;
    if (ApiData?.orderType === MedexOrderType?.RETAIL) {
      if (ApiData?.refundInfo?.refundMode === RefundTypes?.REFUNDABLE) {
        orderApprovalType = ApprovalFlowTypes?.RETAIL_REFUNDABLE;
      }
      else if (ApiData?.refundInfo?.refundMode === RefundTypes?.NON_REFUNDABLE) {
        orderApprovalType = ApprovalFlowTypes?.RETAIL_NON_REFUNDABLE;
      }
      else if (ApiData?.refundInfo?.refundMode === RefundTypes?.CANCEL_WITH_OUT_REFUNDABLE) {
        orderApprovalType = ApprovalFlowTypes?.RETAIL_CANCEL_WITH_OUT_REFUNDABLE;
      }
      else  //if (ApiData?.refundInfo?.refundMode === "" || ApiData?.refundInfo?.refundMode === " ") 
      {
        orderApprovalType = ApprovalFlowTypes?.RETAIL_ZERO_REFUND
      }
    }

    if (ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
      if (ApiData?.refundInfo?.refundMode === RefundTypes?.REFUNDABLE) {
        orderApprovalType = ApprovalFlowTypes?.CORPORATE_REFUNDABLE;
      }
      else if (ApiData?.refundInfo?.refundMode === RefundTypes?.NON_REFUNDABLE) {
        orderApprovalType = ApprovalFlowTypes?.CORPORATE_NON_REFUNDABLE;
      }
      else if (ApiData?.refundInfo?.refundMode === RefundTypes?.CANCEL_WITH_OUT_REFUNDABLE) {
        orderApprovalType = ApprovalFlowTypes?.CORPORATE_CANCEL_WITH_OUT_REFUNDABLE;
      }
      else {
        orderApprovalType = ApprovalFlowTypes?.CORPORATE_ZERO_REFUND
      }
    }

    let approvalLog = {
      sourceId: ApiData?.orderId,
      approvalType: orderApprovalType,//ApiData?.orderType === "retail" ? ApprovalType?.ORDERS_APPROVAL : ApprovalType?.CORPORATE_APPROVAL,
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      sourceInfo: ApiData,
    };
    approvalLogList = approvalsList?.hierarchyList;

    let approvaltype = orderApprovalType; //ApiData?.orderType === "retail" ? ApprovalType?.ORDERS_APPROVAL : ApprovalType?.CORPORATE_APPROVAL
    await iamService.getApprovalAuthorityList(ApiData?.facilityInfo?.facilityId, approvaltype)
      .then((res) => {
        if (res?.data?.list?.hierarchyList?.length > 0) {
          res?.data?.list?.hierarchyList?.map((authorityInfo: any) => {
            authorityInfo.status = "Pending";
            if (authorityInfo?.level === 1) {
              setCurrentApprover(authorityInfo);
            }
          });
          setApprovalsList(res?.data?.list);
          // console.log("cancelledItems", cancelledItems)
        }
        else {
          setAlertMessage(
            "Please add approval heirarchy before performing order cancellation"
          );
          setAlertMessageStatus(true);
        }
        setOpenModal(() => false);
      });

    await ordersService.createApprovallog({ approvalLog }).then((res) => {
      // console.log(res, `createApprovallog`);
      setTitleDatavalue(res?.data?.approvalHierarchyLog?.message);
      setOpen(true);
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
      }
      setOpenCancelRemarks(false);
    });
  };

  const handleChange = async (e: any) => {
    // debugger;
    setOpenModal(() => true);
    if (ApiData?.referralInfo?.referralTypeId === "" || ApiData?.referralInfo?.referralTypeId === null || ApiData?.referralInfo?.referralTypeId === undefined) {
      setAlertMessage('Please Select Referral Type');
      setAlertMessageStatus(true);
      setLoading(false);
      setOpenModal(() => false);
      return;
    }
    if (ApiData?.referralInfo?.referralTypeId !== "Self" && ApiData?.referralInfo?.referralTypeId !== "") {
      if (ApiData?.referralInfo?.referralName?.length === 0 || ApiData?.referralInfo?.referralName === null) {
        setAlertMessage('Please Enter Referral Name');
        setAlertMessageStatus(true);
        setLoading(false);
        setOpenModal(() => false);
        return;
      }
    }
    // alert('hello');
    let objLineItemsTotalAfterDisocunt = tableItemData?.reduce((accumulator: any, item: any) => {
      const totalAfterDisc = Number(item?.totalAfterDiscount) || 0;
      return accumulator + totalAfterDisc;
    }, 0);

    console.log(Number(truncateToFixed(Number(ApiData?.totalAfterDiscount), 2)), Number(truncateToFixed(Number(objLineItemsTotalAfterDisocunt), 2)), ApiData?.totalAfterDiscount, objLineItemsTotalAfterDisocunt, "objLineItemsTotalAfterDisocunt");

    if ((Number(truncateToFixed(Number(ApiData?.totalAfterDiscount), 2)) > Number(truncateToFixed(Number(objLineItemsTotalAfterDisocunt), 2)) && ApiData?.orderCategory !== MedexOrderStatus?.SELFCREDIT) || (Number(truncateToFixed(Number(ApiData?.totalAfterDiscount), 2)) < Number(truncateToFixed(Number(objLineItemsTotalAfterDisocunt), 2)) && ApiData?.orderCategory !== MedexOrderStatus?.SELFCREDIT)) {
      setAlertMessage('Amount is not matched.Please try again....!!!');
      setAlertMessageStatus(true);
      setLoading(false);
      setOpenModal(() => false);
      setCheckOutButtonDisbale(() => false);
      return;
    }

    setCheckOutButtonDisbale(() => true);
    if (router?.query?.visitId) {
      const medexVisit = await ordersService
        .getOrderByVisitId(
          router?.query?.visitId ? router?.query?.visitId : apiSchemaData?.visitId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId, apiSchemaData?.orderDisplayId
        );

      setApiSchemaData((schemaData: any) => ({ ...schemaData, visitId: medexVisit?.data?.order?.visitId, checkoutId: medexVisit?.data?.order?.checkoutId }));
      // console.log("medexOrdermedexOrder1111", router?.query?.visitId ? router?.query?.visitId : apiSchemaData?.visitId, medexVisit, apiSchemaData)
      if (medexVisit?.data?.order?.metaInfo?.updatedAt !== apiSchemaData?.metaInfo?.updatedAt && medexVisit?.data?.order !== null) {
        setTitleDatavalue("Please Refresh Page");
        setOpen(true);
        if (medexVisit?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
          router.push({
            pathname: "/billing/corporatebill",
            query: {
              orderId: medexVisit?.data?.order?.orderId
                ? medexVisit?.data?.order?.orderId
                : apiSchemaData?.orderId,
            },
          });
        } else {
          router.push({
            pathname: "/billing/retailBill",
            query: {
              orderId: medexVisit?.data?.order?.orderId
                ? medexVisit?.data?.order?.orderId
                : apiSchemaData?.orderId,
            },
          });
        }

        return;
      }
    }

    if (router?.query?.orderId) {
      const medexOrder = await ordersService
        .getOrderByOrderId(
          router?.query?.orderId ? router?.query?.orderId : apiSchemaData?.orderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );

      setApiSchemaData((schemaData: any) => ({ ...schemaData, visitId: medexOrder?.data?.order?.visitId, checkoutId: medexOrder?.data?.order?.checkoutId }));
      // console.log("medexOrdermedexOrder1111", router?.query?.visitId ? router?.query?.visitId : apiSchemaData?.visitId, medexOrder, apiSchemaData)
      if (medexOrder?.data?.order?.metaInfo?.updatedAt !== apiSchemaData?.metaInfo?.updatedAt && medexOrder?.data?.order !== null) {
        setTitleDatavalue("Please Refresh Page");
        setOpen(true);
        if (medexOrder?.data?.order?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
          router.push({
            pathname: "/billing/corporatebill",
            query: {
              orderId: medexOrder?.data?.order?.orderId
                ? medexOrder?.data?.order?.orderId
                : apiSchemaData?.orderId,
            },
          });
        } else {
          router.push({
            pathname: "/billing/retailBill",
            query: {
              orderId: medexOrder?.data?.order?.orderId
                ? medexOrder?.data?.order?.orderId
                : apiSchemaData?.orderId,
            },
          });
        }
        return;
      }
    }

    setLoading(true);
    setSelectedCheckout(e);
    if (e.title === CheckoutType?.EMI_APPROVAL) {
      setOpenEmiDialog(true);
    }
    // console.log(getScopes, "getScopes");
    let checkOut = false;
    if (e.title === CheckoutType?.CHECKOUT) {

      // setOpenModal(() => true);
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
        setOpenModal(() => false);
        setCheckOutButtonDisbale(() => false);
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
          setCheckOutButtonDisbale(() => false);
          setOpenModal(() => false);
          return;
        }
        if (billInstructionsRequired?.length !== validate?.length) {
          setAlertMessageStatus(true);
          setAlertMessage("Please upload the supported documents....!");
          setLoading(false);
          setCheckOutButtonDisbale(() => false);
          setOpenModal(() => false);
          return;
        }
      }

      if (getScopes?.length > 0) {
        const scopesFromPreference = getScopes?.filter(
          (AllScopes: any) =>
            AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
        );
        if (
          scopesFromPreference?.[0]?.preferenceInfo?.billing?.billingPage
            ?.config?.isCheckoutEnable === true
        ) {
          checkOut = true;
        }
      }
      ApiData.remarks = remarks;
      ApiData.lineItems = tableItemData;
      if (checkOut) {
        if (
          ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT &&
          ApiData?.status === MedexOrderStatus?.OPEN
        ) {
          // console.log(`apiSchemaData=====>`, ApiData)
          await ordersService.createOrdersData(ApiData);
        }
        return partialPayHandler();
      } else {
        setAlertMessage("Not authorised to go for checkout");
        setAlertMessageStatus(true);
        setOpenModal(() => false);
      }
    }

    if (e.title === CheckoutType?.SELF_CREDIT) {

      // alert('hello');
      let objLineItemsTotalAfterDisocunt = tableItemData?.reduce((accumulator: any, item: any) => {
        const totalAfterDisc = Number(item?.totalAfterDiscount) || 0;
        return accumulator + totalAfterDisc;
      }, 0);

      // console.log(Number(ApiData?.totalAfterDiscount),Number(objLineItemsTotalAfterDisocunt),"objLineItemsTotalAfterDisocunt");

      if ((truncateToFixed(Number(ApiData?.totalAfterDiscount), 2) > Number(truncateToFixed(Number(objLineItemsTotalAfterDisocunt), 2))) || (Number(truncateToFixed(Number(ApiData?.totalAfterDiscount), 2)) < Number(truncateToFixed(Number(objLineItemsTotalAfterDisocunt), 2)))) {
        setAlertMessage('Amount is not matched.Please try again....!!!');
        setAlertMessageStatus(true);
        setLoading(false);
        setOpenModal(() => false);
        setCheckOutButtonDisbale(() => false);
        return;
      }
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
        setOpenModal(() => false);
        setCheckOutButtonDisbale(() => false);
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
          setCheckOutButtonDisbale(() => false);
          setOpenModal(() => false);
          return;
        }
        if (billInstructionsRequired?.length !== validate?.length) {
          setAlertMessageStatus(true);
          setAlertMessage("Please upload the supported documents....!");
          setLoading(false);
          setCheckOutButtonDisbale(() => false);
          setOpenModal(() => false);
          return;
        }
      }

      if (getScopes?.length > 0) {
        const scopesFromPreference = getScopes?.filter(
          (AllScopes: any) =>
            AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
        );
        if (
          scopesFromPreference?.[0]?.preferenceInfo?.billing?.billingPage
            ?.config?.isCheckoutEnable === true
        ) {
          checkOut = true;
        }
      }
      ApiData.remarks = remarks;
      ApiData.lineItems = tableItemData;
      ApiData = {
        ...ApiData,
        orderCategory: CheckoutType?.SELF_CREDIT,
        status: MedexOrderStatus?.SELFCREDIT
      };
      let result: any = await ordersService.createOrdersData(ApiData);
      if (!router?.query?.orderId) {
        router.replace({
          pathname: "/billing/retailBill",
          query: {
            orderId: result.data.orderId
              ? result.data.orderId
              : apiSchemaData?.orderId,
          },
        }).then(() => window.location.reload());
        // router.push(`/billing/retailBill?orderId=${result.data.orderId}`);
        setOpenModal(() => false);
        setSelectedCheckout(checkoutOptions[0]);
        setCheckoutOption(checkoutOptions);
      } else {
        router.reload();
        setOpenModal(() => false);
        setSelectedCheckout(checkoutOptions[0]);
        setCheckoutOption(checkoutOptions);
      }
    }
  };

  const discountApprovalHandler = async () => {
    // const medexOrder = await ordersService
    //   .getOrderByOrderId(
    //     ApiData?.orderId,
    //     loggedInUser?.decodedTokenInfo?.facility?.facilityId
    //   )

    // if (medexOrder?.data?.order && medexOrder?.data?.order?.metaInfo?.updatedAt !== ApiData?.metaInfo?.updatedAt) {
    //   setAlertMessage("Please Refresh the page");
    //   setAlertMessageStatus(true);
    //   setLoading(false);
    //   return;
    // }

    setLoading(true);
    setCleardiscountButtonDisbale(() => true);
    if (
      ApiData?.discountInfo?.planCategory ===
      DiscountApplyingAs?.DiscretionaryDiscount || ApiData?.discountInfo?.planCategory ===
      DiscountApplyingAs?.ServiceWise_Discount
    ) {
      ApiData.customerToPay = ApiData?.totalAfterDiscount;
      if (!authorityApproverForDiscretionary?.email) {
        setAlertMessage("Please select Approver for discount");
        setAlertMessageStatus(true);
        setLoading(false);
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
    const medexOrder = await ordersService
      .getOrderByOrderId(
        ApiData?.orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      )

    if (medexOrder?.data?.order) {
      if (medexOrder?.data?.order?.metaInfo?.updatedAt !== ApiData?.metaInfo?.updatedAt) {
        setAlertMessage("Please Refresh the page");
        setAlertMessageStatus(true);
        setLoading(false);
        if (medexOrder?.data?.order?.orderType === MedexOrderType?.RETAIL) {
          window.location.href = `/billing/retailBill?orderId=${contest?.orderId}`;
        }
        if (medexOrder?.data?.order?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
          window.location.href = `/billing/corporatebill?orderId=${contest?.orderId}`;
        }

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
      setLoading(false);
    } else {
      let objApproval: any = null
      if (
        ApiData?.discountInfo?.planCategory ===
        DiscountApplyingAs.DiscretionaryDiscount || ApiData?.discountInfo?.planCategory ===
        DiscountApplyingAs.ServiceWise_Discount
      ) {
        objApproval = await iamService.getApprovalAuthorityList(
          ApiData?.facilityInfo?.facilityId,
          ApprovalType?.DISCRETIONARY_DISCOUNT
          // ApprovalType?.DISCOUNT_APPROVAL
        );
      }
      else {
        objApproval = await iamService.getDiscountApprovalAutohrityList(ApiData?.facilityInfo?.facilityId, ApiData?.discountInfo?.planId);
        if (objApproval?.data?.list === null) {
          setTitleDatavalue(
            "Please add approval heirarchy before applying discount"
          );
          setOpen(true);
          setLoading(false);
          return;
        }
      }
      ApiData.remarks = remarks;
      // console.log(ApiData, "discount approval ahndler Button handler");
      let approvalLog = {};
      ApiData.status = MedexOrderStatus.DISCOUNT_PENDING;
      ApiData.lineItems = tableItemData;
      ApiData.metaInfo = {
        createdAt: moment(new Date()).unix(),
        createdBy: loggedInUser,
      };

      if (
        ApiData?.discountInfo?.planCategory ===
        DiscountApplyingAs.DiscretionaryDiscount || ApiData?.discountInfo?.planCategory ===
        DiscountApplyingAs.ServiceWise_Discount
      ) {
        ApiData.discountInfo.discountMode = serviceWiseDiscount?.discountMode;
        ApiData.discountInfo.approverInfo = discountApprover;
        approvalLog = {
          sourceId: ApiData?.orderId,
          approvalType: ApprovalType?.DISCRETIONARY_DISCOUNT,
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          sourceInfo: ApiData,
          approverInfo: discountApprover,
        };
        // console.log("discretionary disc approval log", approvalLog);
      } else {
        approvalLog = {
          sourceId: ApiData?.orderId,
          approvalType: ApprovalType?.DISCOUNT_APPROVAL,
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          sourceInfo: ApiData,
        };
      }
      // console.log("approvalLog discounts", approvalLog, ApiData);
      await ordersService
        .createApprovallog({ approvalLog })
        .then((res: any) => {
          // console.log(res, ApiData, `createApprovallog discounts`);
          setTitleDatavalue(res?.data?.approvalHierarchyLog?.message);
          setOpen(true);
          // debugger;
          if (ApiData?.orderType === MedexOrderType?.RETAIL) {
            if (res?.data?.approvalHierarchyLog?.referenceId || ApiData?.orderId) {
              router.push({
                pathname: "/billing/retailBill",
                query: {
                  orderId: ApiData?.orderId
                    ? ApiData?.orderId
                    : res?.data?.approvalHierarchyLog?.referenceId,
                },
              });
            } else {
              router.push({
                pathname: "/billing/retailBill",
                query: {
                  visitId: ApiData?.visitId
                },
              });
            }
          }
          if (ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
            if (ApiData?.orderId || res?.data?.approvalHierarchyLog?.referenceId) {
              router.push({
                pathname: "/billing/corporatebill",
                query: {
                  orderId: ApiData?.orderId
                    ? ApiData?.orderId
                    : res?.data?.approvalHierarchyLog?.referenceId,
                },
              });
            } else {
              router.push({
                pathname: "/billing/corporatebill",
                query: {
                  visitId: ApiData?.visitId
                },
              });
            }
          }

        });
    }
    setLoading(false);
  };

  const goToApprove = async () => {
    // console.log(ApiData, "goToApprove Button handler");
    if (
      ApiData?.discountInfo?.planCategory ===
      DiscountApplyingAs?.DiscretionaryDiscount || ApiData?.discountInfo?.planCategory ===
      DiscountApplyingAs?.ServiceWise_Discount
    ) {
      ApiData.customerToPay = ApiData?.totalAfterDiscount;
      if (!authorityApproverForDiscretionary?.email) {
        setAlertMessage("Please select Approver for discount");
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
        ApiData?.discountInfo?.planCategory ==
        DiscountApplyingAs.DiscretionaryDiscount
      ) {
        const tempAuthorityApprover = {
          email: authorityApproverForDiscretionary,
        };


        await iamService
          .getApprovalAuthorityList(
            ApiData?.facilityInfo?.facilityId,
            ApprovalType?.DISCRETIONARY_DISCOUNT,
            ApiData?.discountInfo?.discountInfo?.discountValue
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
            }
          });
      } else {
        // alert(`HI----${ApiData?.discountInfo?.planCategory}`);
        await iamService
          .getApprovalAuthorityList(
            ApiData?.facilityInfo?.facilityId,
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
              setApprovalsList(() => res?.data?.list);
              //  createApprovalLog(orderId, res?.data?.list, currentAuthorityApprover)
            }
          });
      }
      // console.log("currentAuthorityApprover", currentAuthorityApprover);

      if (currentAuthorityApprover) {
        await updateHandler();
        //#region
        // let approvalLogBody = {
        //   clientId: ApiData?.clientId,
        //   status: ApprovalStatus.PENDING,
        //   approvalType: ApiData?.discountInfo?.planCategory !== DiscountApplyingAs?.DiscretionaryDiscount ? ApprovalType.DISCOUNT_APPROVAL : ApprovalType?.DISCRETIONARY_DISCOUNT,
        //   sourceId: ApiData?.orderId,
        //   currentApproverInfo: currentAuthorityApprover,
        //   changeLog: approvalsList?.hierarchyList,
        //   isDiscretionary: false
        // };
        // if (
        //   ApiData?.discountInfo?.planCategory ===
        //   DiscountApplyingAs.DiscretionaryDiscount
        // ) {
        //   approvalLogBody.isDiscretionary = true;
        // }
        // let approvalHierarchyId;
        // await ordersService.createApprovallog(approvalLogBody).then((res) => {
        //   setApprovalHirarchyIdForDiscount(res?.data?.approvalHierarchyLog);
        //   approvalHierarchyId = res?.data?.approvalHierarchyLog;
        // });
        // router.push(`./retailBill?orderId=${ApiData?.orderId}`);
        // router.push(' router.push("./openBill");/ApiData?.orderId')
        // sendingOrderIdToTemplateHandler(currentAuthorityApprover?.email, approvalsList, approvalHierarchyId, ApiData?.orderId);
        //#endregion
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
        //   if (res?.data?.status === "Success") {
        //     setTitleDatavalue("Updated Successfully");
        //     ApiData?.orderId === res?.data?.orderId;
        //     setApiSchemaData(ApiData);

        //     let approvalHierarchyId: any = "";
        //     let approvalLogList: any;

        //     await iamService
        //       .getApprovalAuthorityList(
        //         ApiData?.facilityInfo?.facilityId,
        //         ApprovalType?.EMI_APPROVAL
        //       )
        //       .then((approvalRes) => {
        //         // approvalRes.data.list.hierarchyList.map((authorityInfo: any) => {
        //         //   authorityInfo.status = ApprovalStatus?.PENDING;
        //         //   if (authorityInfo.level == 1) {
        //         //     setCurrentApprover(authorityInfo);
        //         //     approverEmailId = authorityInfo?.email;

        //         //     approvalLogBody = {
        //         //       status: ApprovalStatus?.PENDING,
        //         //       approvalType: ApprovalType?.EMI_APPROVAL,
        //         //       sourceId: res?.data?.orderId,
        //         //       currentApproverInfo: authorityInfo,
        //         //       changeLog: approvalRes?.data?.list?.hierarchyList,
        //         //     };
        //         //     approvalLogList = approvalRes?.data?.list?.hierarchyList;
        //         //   }
        //         // });
        //         // setApprovalsList(approvalRes?.data?.list);
        //         let approvalLog = {
        //           sourceId: res?.data?.orderId,
        //           approvalType: ApprovalType?.DEPOSIT_APPROVAL,
        //           facilityId:  ApiData?.facilityInfo?.facilityId
        //         };
        //         await ordersService
        //         .createApprovallog({ approvalLog })
        //         .then((res) => {
        //           console.log(res, `createApprovallog`)
        //           setTitleDatavalue(res?.data?.approvalHierarchyLog);
        //           setOpen(true);
        //         });
        //       });

        //     // await ordersService.createApprovallog(approvalLogBody).then((res) => {
        //     //   approvalHierarchyId = res?.data?.approvalHierarchyLog;
        //     // });

        //     var source = `<!DOCTYPE html>
        //     <html>
        //       <meta name="viewport" content="width=device-width, initial-scale=1.0">
        //      <body>
        //      <div style="float: right; margin-right:10px; margin-top:20px">
        //      <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI}" style="background-color: #4caf50;
        //      border: none;
        //       color: white;
        //       padding: 10px 25px;
        //       text-align: center;
        //       text-decoration: none;
        //       display: inline-block;
        //       font-size: 16px;
        //       border-radius: 10px;
        //       margin: 4px 2px;
        //       cursor: pointer;">Take Action</a>
        //         </div>
        //           <p style="font-size: 20px";>Dear Authoriser, EMI approval is required for the following order. Kindly do the needful. </p>
        //           <br />

        //           <div class="customerInfo">
        //             <h5 style="font-size:16px">Customer Details:</h5>
        //             <table style="width: 100%;">
        //   <thead>
        //     <tr>
        //         <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Info:</th>
        //         <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Identifier(UHID): </th>
        //         <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Contact Info: </th>
        //         <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Address: </th>
        //     </tr>
        //   </thead>
        //  <tbody>
        //     <tr>
        //         <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerName}}, {{customerGender}}</td>
        //         <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerUhid}}</td>
        //         <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerMobile}}, {{customerEmail}}</td>
        //         <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerAdress}}</td>
        //     </tr>
        //   </tbody>
        //   </table>
        //               <h5 style="font-size:16px">Additional Information:</h5>
        //               <table style="width: 100%;">
        //               <thead>
        //                 <tr>
        //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Order ID: </th>
        //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Order Type: </th>
        //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Sponsor Name: </th>
        //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">EMI Request Raised At: </th>
        //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Remarks: </th>

        //                 </tr>
        //               </thead>
        //               <tbody>
        //                 <tr>
        //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;"> {{orderInfo.orderDisplayID}}</td>
        //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;"> {{orderInfo.orderType}}</td>
        //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.emiSponsor}}</td>
        //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.emiReqRaisedAt}}</td>
        //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.remarks}}</td>
        //                 </tr>
        //               </tbody>
        //             </table>

        //               <table style="margin-top:20px; width: 100%; ">
        //                   <thead>
        //                       <tr>
        //                           <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
        //                           <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Details</th>
        //                           <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
        //                           <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
        //                       </tr>
        //                   </thead>
        //                   <tbody>
        //                     {{#each orderInfo.lineItems}}
        //                       <tr>
        //                           <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
        //                           <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}
        //                               {{groupName}}
        //                               {{subGroupName}}</td>
        //                           <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
        //                           <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{totalAfterDiscount}}</td>
        //                       </tr>
        //                       {{/each}}
        //                   </tbody>
        //                   </table>
        //                   <table style="width: 100%;">
        //                     <thead>
        //                       <tr>
        //                           <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Total Amount</th>
        //                           <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Due</th>
        //                           <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Paid</th>
        //                           <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Sponsored Amount</th>

        //                       </tr>
        //                     </thead>
        //                     <tbody>
        //                       <tr>
        //                           <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.totalAmount}}</td>
        //                           <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.customerToPay}}</td>
        //                           <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountPaid}}</td>
        //                           <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.sponsorInfo.sponsorAmount}}</td>
        //                       </tr>
        //                     </tbody>
        //                   </table>
        //                   <h5 style="font-size:16px">Approval Information:</h5>
        //                   <table style="width: 100%;">
        //                   <thead>
        //                       <tr>
        //                           <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Level</th>
        //                           <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Approver Name</th>
        //                           <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Role</th>
        //                           <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Status</th>

        //                       </tr>
        //                   </thead>
        //                   <tbody>
        //                                 {{#each approvalLog}}

        //                       <tr>
        //                           <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{level}}</td>
        //                           <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{name}}</td>
        //                           <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{role}}</td>
        //                           <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}}</td>
        //                          </tr>
        //                                   {{/each}}

        //                   </tbody>
        //               </table>
        //                <div style="float: right; margin-right:10px; margin-top:20px">
        //                <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI}" style="background-color: #4caf50;
        //                   border: none;
        //                   color: white;
        //                   padding: 10px 25px;
        //                   text-align: center;
        //                   text-decoration: none;
        //                   display: inline-block;
        //                   font-size: 16px;
        //                   border-radius: 10px;
        //                   margin: 4px 2px;
        //                   cursor: pointer;">Take Action
        //                 </a>
        //         </div>
        //       </body>
        //     </html>`;

        //     // var source = "";

        //     var data: any = {
        //       customerName: ApiData?.customerInfo?.fullName,
        //       // customerAge: ApiData?.customerInfo?.age,
        //       customerGender: ApiData?.customerInfo?.gender,
        //       customerUhid: ApiData?.customerInfo?.appUserDisplayId,
        //       customerMobile: ApiData?.customerInfo?.phone,
        //       customerEmail: ApiData?.customerInfo?.email,
        //       customerAdress: ApiData?.customerInfo?.address,
        //       email: approverEmailId,
        //       approvalHierarchyId: approvalHierarchyId,
        //       approvalLog: [],
        //       baseUrlRoute: "",

        //       orderInfo: {
        //         orderID: res?.data?.orderId,
        //         orderType: ApiData?.orderType,
        //         orderDisplayID: ApiData?.orderDisplayId,
        //         orderStatus: ApiData?.status,
        //         emiSponsor: ApiData?.sponsorInfo?.sponsorName,
        //         remarks: ApiData?.sponsorInfo?.instructions,
        //         emiReqRaisedAt: dateNew(ApiData?.sponsorInfo?.raisedAt),
        //         lineItems: [],
        //         totalAmount: ApiData?.totalAmount,
        //         afterDiscountAmount: ApiData?.totalAfterDiscount,
        //         amountSponsored: ApiData?.employerToPay,
        //         amountPaid: ApiData?.totalPaidAmount,
        //         customerToPay: ApiData?.customerToPay,
        //         // refundedAmount: 0,
        //         // refundableAmount: 0,
        //         sponsorInfo: {
        //           instructions: ApiData?.sponsorInfo?.instructions,
        //           raisedAt: dateNew(ApiData?.sponsorInfo?.raisedAt),
        //           sponsorAmount: ApiData?.sponsorInfo?.sponsorAmount,
        //         },
        //       },
        //     };
        //     data.baseUrlRoute = "approvalEmail.html";

        //     if (ApiData?.lineItems.length > 0) {
        //       ApiData?.lineItems?.map((lineItemsData: any, idx: any) => {
        //         lineItemsData.index = idx + 1;
        //         data?.orderInfo?.lineItems.push(lineItemsData);
        //       });
        //     }

        //     if (approvalLogList?.length > 0) {
        //       approvalLogList?.map((item: any) => {
        //         data.approvalLog.push(item);
        //       });
        //     }
        //     var template: any = Handlebars.compile(source);
        //     let finalTemplateData: any = template(data);

        //     // let emailBody = {
        //     //   emails: [
        //     //     {
        //     //       userReferenceId: ApiData?.customerInfo?.medexUID,
        //     //       templateId: "ahll_discount_approval",
        //     //       email: approverEmailId,
        //     //       subject: "Sample Email",
        //     //       content: String(finalTemplateData),
        //     //     },
        //     //   ],
        //     // };
        //     // console.log(emailBody,data, "emi approval email")
        //     // await communicationService.sendEmail(emailBody);

        //     let emailBody = {
        //       emails: [
        //         {
        //           templateId: "email_trigger",
        //           email: approverEmailId,
        //           subject: "EMI email approval",
        //           // content: String(finalTemplateData),
        //           templateData: finalTemplateData,
        //         },
        //       ],
        //     };

        //     await ordersService
        //       .approvalEmailTriggering(emailBody?.emails)
        //       .then((res: any) => {
        //         console.log(res, emailBody?.emails, "emi email response");
        //       });

        //     setOpen(true);
        //     setOpenCancelRemarks(false);
        //     setOpenEmiDialog(false);
        //     if (ApiData?.orderType === MedexOrderType?.RETAIL) {
        //       router.push({
        //         pathname: "/billing/retailBill",
        //         query: { orderId: res?.data?.orderId },
        //       });
        //     } else if (
        //       ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT
        //     ) {
        //       router.push({
        //         pathname: "/billing/corporatebill",
        //         query: { orderId: res?.data?.orderId },
        //       });
        //     } else if (ApiData?.orderType === MedexOrderType?.CUSTOM) {
        //       router.push({
        //         pathname: "/billing/viewCustomPage",
        //         query: { orderId: res?.data?.orderId },
        //       });
        //     }
        //   }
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
      setCheckOutButtonDisbale(false);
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
    // console.log("apidata val tr", ApiData, apiSchemaData)
    if (!apiSchemaData?.valueTransferInfo?.lineItems?.length) {
      setAlertMessage("Add package for value transfer");
      setAlertMessageStatus(true);
      return;
    }

    let isApproverAvailable = true;
    // debugger;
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
      userName: loggedInUser?.userName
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

    let tempApiData = { ...apiSchemaData };

    const getCreditNotes = await creditNoteService
      .creditnoteByOrderId(apiSchemaData?.orderId)
      .then((res: any) => res?.data?.CreditNote);

    //document condition

    let reqDocCount = 0
    if (billInstructions?.length > 0) {
      billInstructions?.forEach((doc: any) => {
        if (doc?.isDocumentRequired === true) {
          reqDocCount = reqDocCount + 1
        }
      })
    }
    // debugger;
    if (
      reqDocCount ===
      ApiData?.supportedDocuments?.length
    ) {
      // debugger;
      let openDate = moment(new Date()).unix();
      // debugger;
      let employerToPay = 0;
      let totalAmount = 0;
      let customerToPayInNextorder = 0;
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
        employerToPay = Number(truncateToFixed(Number(employerToPay), 2));
        totalAmount = Number(totalAmount) + Number(tempValueTransferLineItem?.[i]?.netValue);
        totalAmount = Number(truncateToFixed(Number(totalAmount), 2));
        customerToPayInNextorder =
          Number(customerToPayInNextorder) + Number(tempValueTransferLineItem?.[i]?.customerAmount)

        customerToPayInNextorder = Number(truncateToFixed(Number(customerToPayInNextorder), 2));
      }

      if (
        customerToPayInNextorder >
        (Number(apiSchemaData?.amountPaid) - Number(creditNoteFromValueTransfer))
      ) {
        amountDueForNextOrder =
          Number(customerToPayInNextorder) -
          Number(apiSchemaData?.amountPaid) - Number(creditNoteFromValueTransfer);
        amountDueForNextOrder = Number(truncateToFixed(Number(amountDueForNextOrder), 2));
      } else if (
        customerToPayInNextorder <
        Number(apiSchemaData?.amountPaid) - Number(creditNoteFromValueTransfer)
      ) {
        refundableAmountForNextOrder =
          apiSchemaData?.amountPaid -
          creditNoteFromValueTransfer -
          customerToPayInNextorder;
        refundableAmountForNextOrder = Number(truncateToFixed(Number(
          refundableAmountForNextOrder), 2));
      }

      tempApiData.status = MedexOrderStatus?.VALUE_TRANSFER_APPROVAL_PENDING;
      tempApiData.lineItems = tableItemData;

      let approvalHierarchyId: any = "";
      let approvalLogList: any;
      let approvalLogBody = {};
      let approverEmailId = "";

      //#region
      // await iamService
      //   .getApprovalAuthorityList(
      //     ApiData?.facilityInfo?.facilityId,
      //     ApprovalType?.VALUE_TRANSFER
      //   )
      //   .then((approvalRes) => {
      //     approvalRes.data.list.hierarchyList.map((authorityInfo: any) => {
      //       authorityInfo.status = ApprovalStatus?.PENDING;
      //       if (authorityInfo.level == 1) {
      //         setCurrentApprover(authorityInfo);
      //         approverEmailId = authorityInfo.email;

      //         approvalLogBody = {
      //           status: ApprovalStatus?.PENDING,
      //           approvalType: ApprovalType?.VALUE_TRANSFER,
      //           sourceId: ApiData.orderId,
      //           currentApproverInfo: authorityInfo,
      //           changeLog: approvalRes?.data?.list?.hierarchyList,
      //         };
      //         approvalLogList = approvalRes?.data?.list?.hierarchyList;
      //       }
      //     });
      //     setApprovalsList(approvalRes.data.list);
      //   });

      // await ordersService.createApprovallog(approvalLogBody).then((res) => {
      //   approvalHierarchyId = res?.data?.approvalHierarchyLog;
      // });

      // var data: any = {
      //   customerName: ApiData?.customerInfo?.fullName,
      //   customerAge: ApiData?.customerInfo?.age,
      //   customerGender: ApiData?.customerInfo?.gender,
      //   customerUhid: ApiData?.customerInfo?.appUserDisplayId,
      //   customerMobile: ApiData?.customerInfo?.phone,
      //   customerEmail: ApiData?.customerInfo?.email,
      //   customerAdress: ApiData?.customerInfo?.address,
      //   email: approverEmailId,
      //   approvalHierarchyId: approvalHierarchyId,
      //   approvalLog: [],

      //   orderInfo: {
      //     orderID: ApiData?.orderId,
      //     orderDisplayID: ApiData?.orderDisplayId,
      //     orderType: ApiData?.orderType,
      //     orderStatus: ApiData?.status,
      //     billNo: ApiData?.orderBillId,

      //     cancellationReason: ApiData?.cancelInfo?.cancelReason,
      //     cancelReqRaisedAt: dateNew(ApiData?.cancelInfo?.cancelledAt),
      //     refundableAmount: Number(refundableAmountForNextOrder.toFixed(2)),
      //     amountDue: Number(amountDueForNextOrder.toFixed(2)),

      //     valueTransferLineItems: [],

      //     lineItems: [],

      //     totalAmount: Number(newOrderTotalAmount.toFixed(2)),
      //     afterDiscountAmount: Number(ApiData?.totalAfterDiscount.toFixed(2)),
      //     amountSponsored: Number(employerToPay.toFixed(2)),
      //     amountPaid: Number(ApiData?.totalPaidAmount.toFixed(2)),
      //     taxAmount: Number(ApiData?.taxAfterDiscount)
      //       ? Number(ApiData?.taxAfterDiscount)
      //       : Number(ApiData?.taxAmount)
      //         ? Number(ApiData?.taxAmount)
      //         : 0,
      //   },
      // };
      //data.baseUrlRoute = "approvalEmail.html";
      //#endregion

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
            lineItemsData.customerToPay = Number(truncateToFixed(
              Number(lineItemsData?.customerToPay), 2));
            lineItemsData.sponsorshipAmount =
              (lineItemsData?.netValue *
                lineItemsData?.sponsorshipInfo?.sponsorship) /
              100;
            lineItemsData.sponsorshipAmount = Number(truncateToFixed(Number(
              lineItemsData.sponsorshipAmount), 2));
            lineItemsData.index = idx + 1;
            // data?.orderInfo?.lineItems.push(lineItemsData);
            ValueTransferRequestedAmount = Number(truncateToFixed(
              Number(Number(ValueTransferRequestedAmount) + Number(lineItemsData?.customerAmount)), 2))

          }
        });

        tempApiData?.valueTransferInfo?.lineItems?.map(
          (lineItemsData: any, idx: any) => {
            // lineItemsData.customerToPay =
            //   lineItemsData?.netValue -
            //   (lineItemsData?.netValue *
            //     lineItemsData?.sponsorshipInfo?.sponsorship) /
            //   100;
            // lineItemsData.customerToPay = Number(
            //   (lineItemsData?.customerToPay).toFixed(2)
            // );
            // lineItemsData.sponsorshipAmount =
            //   (lineItemsData?.netValue *
            //     lineItemsData?.sponsorshipInfo?.sponsorship) /
            //   100;
            // lineItemsData.sponsorshipAmount = Number(
            //   (lineItemsData?.sponsorshipAmount).toFixed(2)
            // );
            // lineItemsData.totalAfterDiscount =
            //   Number((lineItemsData?.customerToPay).toFixed(2))

            lineItemsData.index = idx + 1;
            // data?.orderInfo?.valueTransferLineItems.push(lineItemsData);
            ValueTransferToBeAmount =
              Number(truncateToFixed(Number(Number(ValueTransferToBeAmount) + Number(lineItemsData?.customerToPay)), 2));
          }
        );

      }

      let tempRefundableAmount =
        Number(truncateToFixed((Number(ValueTransferRequestedAmount) -
          Number(ValueTransferToBeAmount)), 2));

      if (tempRefundableAmount <= 0) {
        tempApiData.valueTransferInfo.dueAmount = Number(truncateToFixed(Number(
          -tempRefundableAmount), 2));
      } else {
        tempApiData.valueTransferInfo.refundAmount =
          Number(truncateToFixed(Number(tempRefundableAmount), 2));

      }
      tempApiData.valueTransferInfo.customerToPay = Number(truncateToFixed(Number(customerToPayInNextorder), 2));

      tempApiData.valueTransferInfo.employerToPay = Number(truncateToFixed(Number(employerToPay), 2));
      tempApiData.valueTransferInfo.totalAmount = Number(truncateToFixed(Number(totalAmount), 2));

      let newOrderLineitems = tableItemData?.filter((item: any) => {
        if (
          item?.valueTransfer !==
          ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
        ) {
          return item;
        }
      });

      newOrderLineitems.push(tempApiData?.valueTransferInfo?.lineItems);

      let approvalLog = {
        sourceId: ApiData?.orderId,
        approvalType: ApprovalType?.VALUE_TRANSFER,
        facilityId: ApiData?.facilityInfo?.facilityId,
        sourceInfo: tempApiData,
      };
      await ordersService.createApprovallog({ approvalLog }).then((res) => {
        // console.log(res, `createApprovallog`);
        approvalHierarchyId = res?.data?.approvalHierarchyLog;
        if (res?.data?.approvalHierarchyLog?.message) {
          setTitleDatavalue(res?.data?.approvalHierarchyLog?.message);
          setOpen(true);
          // router.reload();
        }
      });

      setValueTransferModal(false);
    } else if (reqDocCount === 0) {
      // debugger;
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
            Number(
              tempValueTransferLineItem[i]?.sponsorshipInfo?.sponsorship
            )) /
          100;
        employerToPay = Number(truncateToFixed(Number(employerToPay), 2));

        newOrderTotalAmount =
          newOrderTotalAmount + Number(tempValueTransferLineItem[i]?.netValue);
        newOrderTotalAmount = Number(truncateToFixed(Number(newOrderTotalAmount), 2));
        customerToPayInNextorder =
          customerToPayInNextorder +
          (tempValueTransferLineItem[i]?.netValue -
            (tempValueTransferLineItem[i]?.netValue *
              tempValueTransferLineItem[i]?.sponsorshipInfo?.sponsorship) /
            100);
        customerToPayInNextorder = Number(truncateToFixed(Number(customerToPayInNextorder), 2));
      }

      let approvalHierarchyId: any = "";
      let approvalLogList: any;
      let approvalLogBody = {};
      let approverEmailId = "";

      //#region

      // var data: any = {
      //   customerName: ApiData?.customerInfo?.fullName,
      //   customerAge: ApiData?.customerInfo?.age,
      //   customerGender: ApiData?.customerInfo?.gender,
      //   customerUhid: ApiData?.customerInfo?.appUserDisplayId,
      //   customerMobile: ApiData?.customerInfo?.phone,
      //   customerEmail: ApiData?.customerInfo?.email,
      //   customerAdress: ApiData?.customerInfo?.address,
      //   email: approverEmailId,
      //   approvalHierarchyId: "",
      //   approvalLog: [],

      //   orderInfo: {
      //     orderID: ApiData?.orderId,
      //     orderDisplayID: ApiData?.orderDisplayId,
      //     orderType: ApiData?.orderType,
      //     orderStatus: ApiData?.status,
      //     billNo: ApiData?.orderBillId,

      //     cancellationReason: ApiData?.cancelInfo?.cancelReason,
      //     cancelReqRaisedAt: dateNew(ApiData?.cancelInfo?.cancelledAt),
      //     refundableAmount: refundableAmountForNextOrder,
      //     amountDue: amountDueForNextOrder,

      //     valueTransferLineItems: [],

      //     lineItems: [],

      //     totalAmount: newOrderTotalAmount,
      //     afterDiscountAmount: ApiData?.totalAfterDiscount,
      //     amountSponsored: employerToPay,
      //     amountPaid: ApiData?.totalPaidAmount,
      //     taxAmount: Number(ApiData?.taxAfterDiscount)
      //       ? Number(ApiData?.taxAfterDiscount)
      //       : Number(ApiData?.taxAmount)
      //         ? Number(ApiData?.taxAmount)
      //         : 0,
      //   },
      // };

      // data.baseUrlRoute = "approvalEmail.html";
      //#endregion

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
            lineItemsData.customerToPay = Number(truncateToFixed(Number(
              lineItemsData?.customerToPay), 2));
            lineItemsData.sponsorshipAmount =
              (lineItemsData?.netValue *
                lineItemsData?.sponsorshipInfo?.sponsorship) /
              100;
            lineItemsData.sponsorshipAmount = Number(truncateToFixed(Number(lineItemsData?.sponsorshipAmount), 2));
            lineItemsData.index = idx + 1;

            ValueTransferRequestedAmount =
              Number(ValueTransferRequestedAmount) +
              Number(lineItemsData?.customerToPay);
          }
        });
        tempApiData?.valueTransferInfo?.lineItems?.map(
          (lineItemsData: any, idx: any) => {
            // lineItemsData.customerToPay =
            //   lineItemsData?.netValue -
            //   (lineItemsData?.netValue *
            //     lineItemsData?.sponsorshipInfo?.sponsorship) /
            //   100;
            // lineItemsData.customerToPay = Number(
            //   (lineItemsData?.customerToPay).toFixed(2)
            // );
            // lineItemsData.sponsorshipAmount =
            //   (lineItemsData?.netValue *
            //     lineItemsData?.sponsorshipInfo?.sponsorship) /
            //   100;
            // lineItemsData.sponsorshipAmount = Number(
            //   (lineItemsData?.sponsorshipAmount).toFixed(2)
            // );
            // lineItemsData.totalAfterDiscount =
            // lineItemsData?.netValue -
            // (lineItemsData?.netValue *
            //   lineItemsData?.sponsorshipInfo?.sponsorship) /
            // 100;
            lineItemsData.index = idx + 1;
            // data?.orderInfo?.valueTransferLineItems.push(lineItemsData);
            ValueTransferToBeAmount =
              Number(truncateToFixed(Number(Number(ValueTransferToBeAmount) +
                Number(lineItemsData?.customerToPay)), 2));
          }
        );
      }
      let tempRefundableAmount =
        Number(truncateToFixed(Number(Number(ValueTransferRequestedAmount) - Number(ValueTransferToBeAmount)), 2));

      if (tempRefundableAmount <= 0) {
        tempApiData.valueTransferInfo.dueAmount = Number(truncateToFixed(Number(
          -tempRefundableAmount), 2));
      } else {
        tempApiData.valueTransferInfo.refundAmount = Number(truncateToFixed(
          Number(tempRefundableAmount), 2));
      }
      tempApiData.valueTransferInfo.customerToPay = Number(truncateToFixed(Number(
        customerToPayInNextorder), 2));
      tempApiData.valueTransferInfo.employerToPay = Number(truncateToFixed(Number(employerToPay), 2));
      tempApiData.valueTransferInfo.totalAmount = Number(truncateToFixed(Number(newOrderTotalAmount), 2));

      let approvalLog = {
        sourceId: ApiData.orderId,
        approvalType: ApprovalType?.VALUE_TRANSFER,
        facilityId: ApiData?.facilityInfo?.facilityId,
        sourceInfo: tempApiData,
      };
      await ordersService.createApprovallog({ approvalLog }).then((res) => {
        // console.log(res, `createApprovallog`);
        setTitleDatavalue(res?.data?.approvalHierarchyLog?.message);
        setOpen(true);
      });
      setValueTransferModal(false);

    } else {
      setAlertMessage("Documents Required");
      setAlertMessageStatus(true);
      // setValueTransferModal(false);
      return
    }
    if (ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
      router.push({
        pathname: "/billing/corporatebill",
        query: { orderId: ApiData?.orderId },
      });
    } else if (ApiData?.orderType === MedexOrderType?.RETAIL) {
      router.push({
        pathname: "/billing/retailBill",
        query: { orderId: ApiData?.orderId },
      });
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
      userName: loggedInUser?.userName
    };

    apiSchemaData.valueTransferInfo.metaInfo = tempMetaInfo;

    tableItemData?.map((item: any) => {
      if (
        item?.valueTransfer === ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      ) {
        valueTransferRequested = valueTransferRequested + 1;
      }
    });
    // console.log("packageSelectedForValueTransfer", packageSelectedForValueTransfer, valueTransferRequested)

    if (valueTransferRequested !== packageSelectedForValueTransfer) {
      setAlertMessage(
        `Please select ${valueTransferRequested} `
      );
      setAlertMessageStatus(true);
      return;
    }
    // debugger;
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

    let newOrderLineItems: any = [];

    let ValueTransferRequestedAmount = 0;
    let ValueTransferToBeAmount = 0;
    if (tempApiData?.lineItems?.length > 0) {
      tableItemData?.map((lineItemsData: any, idx: any) => {
        if (
          lineItemsData.valueTransfer ==
          ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
        ) {
          lineItemsData.customerToPay = Number(
            lineItemsData?.totalAfterDiscount
          );

          lineItemsData.index = idx + 1;

          ValueTransferRequestedAmount =
            Number(ValueTransferRequestedAmount) +
            Number(lineItemsData?.totalAfterDiscount);
        } else {
          newOrderLineItems?.push(lineItemsData);
        }
      });
      tempApiData?.valueTransferInfo?.lineItems?.map(
        (lineItemsData: any, idx: any) => {
          lineItemsData.customerToPay = Number(
            lineItemsData?.totalAfterDiscount
          ).toFixed(2);

          lineItemsData.index = idx + 1;

          newOrderLineItems?.push(lineItemsData);
          ValueTransferToBeAmount =
            Number(ValueTransferToBeAmount) +
            Number(lineItemsData?.totalAfterDiscount);
        }
      );
    }

    let tempCustomerToPay = 0;
    let tempTotalAfterDiscount = 0;
    let tempTotalAmount = 0;
    newOrderLineItems?.map((item: any) => {
      tempCustomerToPay = Number(
        (Number(tempCustomerToPay) + Number(item?.totalAfterDiscount))
      );
      tempTotalAfterDiscount = Number(
        (Number(tempTotalAfterDiscount) + Number(item?.totalAfterDiscount))
      );
      tempTotalAmount = Number(tempTotalAmount) + Number(item?.netValue);
    });

    // if (
    //   (tempApiData?.discountInfo?.planCategory ===
    //     DiscountApplyingAs.DiscretionaryDiscount || tempApiData?.discountInfo?.planCategory ===
    //     DiscountApplyingAs.ServiceWise_Discount) &&
    //   (tempApiData?.discountInfo?.discountStatus ===
    //     DiscountStatus.canProceed ||
    //     tempApiData?.discountInfo?.discountStatus === DiscountStatus.approved)
    // ) {
    //   tempTotalAfterDiscount = Number(tempTotalAmount);
    //   let discountValue =
    //     tempApiData?.discountInfo?.discountInfo?.discountValue;
    //   let discountIn = tempApiData?.discountInfo?.discountInfo?.discountType;

    //   if (discountValue > 0 && discountIn === DiscountType.PERCENTAGE) {

    //     ValueTransferToBeAmount = Number(ValueTransferToBeAmount) - (Number(ValueTransferToBeAmount) * Number(discountValue)) / 100
    //     // ValueTransferRequestedAmount = Number(ValueTransferRequestedAmount) - (Number(ValueTransferRequestedAmount) * Number(discountValue)) / 100

    //     // console.log("ValueTransferToBeAmount vt", ValueTransferToBeAmount, ValueTransferRequestedAmount)

    //     tempTotalAfterDiscount =
    //       Number(tempTotalAfterDiscount) -
    //       (Number(tempTotalAfterDiscount) * Number(discountValue)) / 100;

    //   } else if (
    //     Number(discountValue) > 0 &&
    //     discountIn === DiscountType.RUPEE &&
    //     Number(discountValue) < Number(tempTotalAfterDiscount)
    //   ) {
    //     tempTotalAfterDiscount =
    //       Number(tempTotalAfterDiscount) - Number(discountValue);
    //     ValueTransferToBeAmount = Number(ValueTransferToBeAmount) - Number(discountValue)
    //     if (ValueTransferToBeAmount <= 0) {
    //       ValueTransferToBeAmount = 0;
    //     }
    //   }
    // }

    tempApiData.valueTransferInfo.totalAfterDiscount = Number(truncateToFixed(
      Number(tempTotalAfterDiscount), 2)
    );
    tempApiData.valueTransferInfo.customerToPay = Number(truncateToFixed(
      Number(tempCustomerToPay), 2)
    );
    tempApiData.valueTransferInfo.totalAmount = Number(truncateToFixed(
      Number(tempTotalAmount), 2)
    );
    let tempRefundableAmount =
      Number(ValueTransferRequestedAmount) - Number(ValueTransferToBeAmount);

    if (tempRefundableAmount <= 0) {
      tempApiData.valueTransferInfo.dueAmount = -Number(truncateToFixed(
        Number(tempRefundableAmount), 2)
      );
    } else {
      tempApiData.valueTransferInfo.refundAmount = Number(truncateToFixed(Number(
        tempRefundableAmount), 2)
      );
    }

    if (approvalLogList?.length > 0) {
      approvalLogList?.map((item: any) => {
        data?.approvalLog?.push(item);
      });
    }

    // tempApiData.valueTransferInfo.customerToPay = Number(
    //   Number(data?.orderInfo?.customerToPay).toFixed(2)
    // );
    // tempApiData.valueTransferInfo.refundAmount = Number(
    //   Number(data?.orderInfo?.refundAmount).toFixed(2)
    // );
    // tempApiData.valueTransferInfo.amountDue = Number(
    //   Number(data?.orderInfo?.amountDue).toFixed(2)
    // );

    let approvalLog = {
      sourceId: ApiData?.orderId,
      approvalType: ApprovalType?.VALUE_TRANSFER,
      facilityId: ApiData?.facilityInfo?.facilityId,
      sourceInfo: tempApiData,
    };
    // console.log("tempApiData vt 111", tempApiData)
    await ordersService.createApprovallog({ approvalLog }).then((res) => {
      // console.log(res, `createApprovallog retail value transfer`);
      if (res?.data?.approvalHierarchyLog?.message) {
        setTitleDatavalue(res?.data?.approvalHierarchyLog?.message);
        setOpen(true);
        // router.reload();
      }
    });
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
    if (apiSchemaData.orderType === MedexOrderType?.RETAIL) {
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

  console.log(((ApiData?.status === MedexOrderStatus?.OPEN || ApiData?.status === MedexOrderStatus?.NEW) &&
    ((ApiData?.discountInfo?.isApprovalRequired === false || !ApiData?.discountInfo?.isApprovalRequired) || (ApiData?.discountInfo?.discountStatus === DiscountStatus?.approved
      &&
      (Number(truncateToFixed(Number(ApiData?.agreementInfo?.sponsorshipPercent, 2))) || Number(truncateToFixed(Number(ApiData?.discountInfo?.discountInfo?.discountValue), 2)) === 100)))
    && tableItemData?.length > 0 && resetButtonDisable === false)
    ||
    ((parseInt(ApiData?.discountInfo?.discountInfo?.discountValue) === 100 || parseInt(ApiData?.discountInfo?.discountInfo?.discount) === 100) && tableItemData?.length > 0
      &&
      (ApiData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount || ApiData?.discountInfo?.planCategory === DiscountApplyingAs.ServiceWise_Discount)
      && ApiData?.discountInfo?.discountStatus === DiscountStatus.approved && (ApiData?.status === MedexOrderStatus.OPEN || ApiData?.status === MedexOrderStatus.NEW))
    ||
    ((tableItemData?.length === 1 && !ApiData?.discountInfo?.discountStatus === DiscountStatus?.rejected && (tableItemData?.[0]?.isWaivedOff === true ||
      (tableItemData?.some((cons: any) => cons?.itemType === Sku_Type?.CONSULTATION && cons?.totalAfterDiscount === 0)
      )))
      && (ApiData?.status === MedexOrderStatus?.OPEN || ApiData?.status === MedexOrderStatus?.NEW)), "truncatedToFixedtruncatedToFixedtruncatedToFixed-truncatedToFixedtruncatedToFixed")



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
                          className="py-3.5 pl-4 pr-3 text-center text-sm font-semibold text-gray-900 sm:pl-6"
                        >
                          Order Status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900"
                        >
                          Updated By
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900"
                        >
                          Comments
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900"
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
                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                            {log?.emailId}
                          </td>
                          {/* {log?.status !==
                            MedexOrderStatus?.CANCELLATION_IN_PROGRESS ? (
                            <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                              --
                            </td>
                          ) : (
                            <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                              {ApiData?.cancelInfo?.cancelReason}
                            </td>
                          )} */}
                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                            {log?.remarks ? log?.remarks : "---"}
                          </td>
                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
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
        <div className="px-4 py-2 sm:px-6 flex gap-x-4 flex justify-between text-sm place-items-center shadow-md">
          <div className="sm:col-span-1">
            <dt className="text-sm font-medium text-gray-500 capitalize">
              {" "}
              {medexOrderTypeDisplayName(ApiData?.orderType)} Order
            </dt>
            <dd className="mt-1 w-full text-sm text-gray-900 inline-flex">
              <StatusBadge status={ApiData?.status} />
              {/* <div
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
              </div> */}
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

                    {ApiData?.status === MedexOrderStatus?.OPEN && resetButtonDisable === false &&
                      checkOutButtonDisbale === false ? (
                      <div>
                        <button
                          disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo || disableCreateOrder}
                          onClick={() => cancelOrder()}
                          className="inline-flex items-center py-2 px-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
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
                        discountAdmin !== true &&
                        checkOutButtonDisbale === false ? (
                        // (ApiData?.status !== MedexOrderStatus.OPEN &&
                        //   ApiData?.orderType !== MedexOrderType?.CUSTOM &&
                        //   ApiData?.status !== MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS &&
                        //   ApiData?.status !== MedexOrderStatus.CANCELLATION_IN_PROGRESS &&
                        //   ApiData?.status !== MedexOrderStatus.CANCELLED
                        //     )
                        <div>
                          <button
                            onClick={saveAsDraft}
                            disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                            style={{
                              pointerEvents: "initial",
                            }}
                            type="submit"
                            className="inline-flex font-semibold items-center px-4 py-2 border border-gray-300 shadow-md text-sm font-medium rounded-md text-gray-700 bg-onPrimary hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                          >
                            Save as Draft
                          </button>
                        </div>
                      ) : null
                    ) : null}

                    {ApiData?.orderType === MedexOrderType?.CUSTOM &&
                      ApiData?.status === MedexOrderStatus?.NEW ? (
                      <div>
                        <button
                          disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                          onClick={() => { setOpenModal(() => true); updateHandler() }}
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
                    {/* {
                      ApiData?.orderBillId &&
                        oneHubUserPreferences?.preferenceInfo?.billing
                          ?.billingPage?.config?.isPrintInvoiceEnable ?
                        <PrintDropdownAction printText={"Print Bill"} orderId={orderId} authToken={exchangeToken} facilityId={facilityInfo?.facilityId} />
                        : null} */}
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
                                  <button
                                    disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                                    onClick={PrintEstimateFun}
                                    className="inline-flex items-center font-semibold shadow-md px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200"
                                  >
                                    Print Estimate
                                  </button>
                                ) : null
                              ) : null}
                              {(checkOutButtonDisbale === false) ? (
                                <Listbox
                                  value={selectedCheckout}
                                  disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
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
                                                (facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo) ? null : handleChange(selectedCheckout)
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
                                                  disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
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
                                                        {/* {selected ? (
                                                          <span
                                                            className={
                                                              active
                                                                ? "text-blue-500"
                                                                : "text-white"
                                                            }
                                                          >
                                                            <CheckIcon
                                                              className="h-5 w-5"
                                                              aria-hidden="true"
                                                            />
                                                          </span>
                                                        ) : null} */}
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

                      (((ApiData?.status === MedexOrderStatus?.OPEN || ApiData?.status === MedexOrderStatus?.NEW) &&
                        ((ApiData?.discountInfo?.isApprovalRequired === false || !ApiData?.discountInfo?.isApprovalRequired) || (ApiData?.discountInfo?.discountStatus === DiscountStatus?.approved
                          &&
                          (Number(truncateToFixed(Number(ApiData?.agreementInfo?.sponsorshipPercent, 2))) || Number(truncateToFixed(Number(ApiData?.discountInfo?.discountInfo?.discountValue), 2)) === 100)))
                        && tableItemData?.length > 0 && resetButtonDisable === false)
                        ||
                        ((parseInt(ApiData?.discountInfo?.discountInfo?.discountValue) === 100 || parseInt(ApiData?.discountInfo?.discountInfo?.discount) === 100) && tableItemData?.length > 0
                          &&
                          (ApiData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount || ApiData?.discountInfo?.planCategory === DiscountApplyingAs.ServiceWise_Discount)
                          && ApiData?.discountInfo?.discountStatus === DiscountStatus.approved && (ApiData?.status === MedexOrderStatus.OPEN || ApiData?.status === MedexOrderStatus.NEW))
                        ||
                        ((tableItemData?.length === 1 && !ApiData?.discountInfo?.discountStatus === DiscountStatus?.rejected && (tableItemData?.[0]?.isWaivedOff === true ||
                          (tableItemData?.some((cons: any) => cons?.itemType === Sku_Type?.CONSULTATION && cons?.totalAfterDiscount === 0)
                          )))
                          && (ApiData?.status === MedexOrderStatus?.OPEN || ApiData?.status === MedexOrderStatus?.NEW)))
                        ? (
                          <div>
                            {/* {console.log("ApiData3434", tableItemData, ApiData)} */}
                            <button
                              onClick={createCorporateOrder}
                              disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo || disableCreateOrder}
                              className="relative inline-flex items-center bg-primary-600 py-2 pl-3 mr-2 pr-4 border border-transparent rounded-md shadow-sm text-white capitalize"
                            >
                              {" "}
                              create order{" "}
                            </button>
                          </div>
                        ) : <div>
                        </div>}

                    {commanApproval === false && discountAdmin && approvalStatus === false ? (
                      <div className="mx-4">
                        {
                          buttonDisable === false ? <button
                            onClick={approveDiscount}
                            disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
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
                          <button
                            onClick={discountApprovalHandler}
                            disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                            type="submit"
                            className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                          >
                            Proceed For Approval
                          </button>
                        )}

                      </div>
                    ) : null}
                    {oneHubUserPreferences?.preferenceInfo.billing.billingPage
                      .config.isCancelEnable ? (
                      (ApiData?.status === MedexOrderStatus?.CLOSED ||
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
                          <button
                            id="btnCancel"
                            disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                            onClick={cancelbillHandler}
                            type="submit"
                            className=" px-4 py-2 border border-transparent text-sm font-semibold rounded-md text-white bg-red-500"
                          >
                            Cancel
                          </button>
                        )
                      ) : null
                    ) : null}
                    {resetButtonDisable ?
                      <>{oneHubUserPreferences?.preferenceInfo?.approvals?.config?.isApprovalResetEnable && (hidecancel || ApiData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS
                        || (ApiData?.status === MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING && !ApiData?.valueTransferredOrderId) ||
                        ApiData?.status === MedexOrderStatus.DISCOUNT_PENDING) && resetButtonDisable == false ? (
                        <button
                          onClick={() => approvalReset()}
                          disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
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
                          disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                          type="submit"
                          className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Reset
                        </button>
                      ) : null}</>}


                    {((ApiData?.status === MedexOrderStatus?.CLOSED || ApiData?.status === MedexOrderStatus?.PENDING || ApiData?.status === MedexOrderStatus?.SELFCREDIT) &&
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
                        {ApiData?.orderBillId &&
                          oneHubUserPreferences?.preferenceInfo?.billing
                            ?.billingPage?.config?.isPrintInvoiceEnable ? (
                          <PrintInvoiceButton predefinedFormat={defaultFormat} orderId={orderId} authToken={exchangeToken} facilityId={facilityInfo?.facilityId} />
                          // <button
                          //   onClick={() => printInvoiceFun()}
                          //   type="submit"
                          //   className="inline-flex ml-6 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                          // >
                          //   Print Invoice
                          // </button>
                        ) : null}

                      </div>
                    ) : null}


                    {hidecancel &&
                      (ApiData?.status === MedexOrderStatus?.CLOSED || ApiData?.status === MedexOrderStatus.SELFCREDIT ||
                        ApiData?.status === MedexOrderStatus?.PENDING) ? (
                      <button
                        type="submit"
                        onClick={(e) => ReviewButtonHandler()}
                        disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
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
                          disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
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

              {ApiData?.status === MedexOrderStatus?.CLOSED && ApiData?.depositId && ApiData?.payments?.some((objPays: any) => objPays?.paymentMethod === PAYMENT_MODES?.DEPOSITSERVICE) ? (
                <button
                  onClick={(e) => depositServicePrint(ApiData?.depositId)}
                  disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                  className="inline-flex items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Deposit Service Print
                </button>

              ) : null}

              {ApiData?.status === MedexOrderStatus.CLOSED &&
                itemSelectedForValueTrnasfer &&
                ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT &&
                !hidecancel ? (
                <button
                  disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
                  onClick={() => setValueTransferModal(true)}
                  type="submit"
                  className="inline-flex items-center mx-1 px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Value Transfer
                </button>
              ) : null}

              {ApiData?.status === MedexOrderStatus.CLOSED &&
                itemSelectedForValueTrnasfer &&
                ApiData.orderType === MedexOrderType.RETAIL &&
                !hidecancel ? (
                <button
                  onClick={() => approvalHierarchyCheck()}
                  disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo}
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
