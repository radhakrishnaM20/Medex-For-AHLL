//@ts-nocheck

import { useState, Suspense } from "react";
import ItemsList from "./ItemsList";
// import BillTotal from "./BillTotal";
import { useEffect } from "react";
import { useRouter } from "next/router";
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import Router from "next/router";
import Handlebars from "handlebars";
import Reffered from "./Reffered";
import {
  MedexOrderStatus,
  MedexOrderType,
  DiscountType,
  DiscountStatus,
  LineItemStatus,
  ApprovalType,
  ApprovalStatus,
  DiscountApplyingAs,
  TransactionSource,
  DISCOUNT_TYPES,
  OrderType,
  truncateToFixed
} from "../../models/MedexOrder";
import BillAddItem, { SearchItemFrom } from "./BillAddItem";
// import BillActionCenter from "./BillActionCenter";
import BillCustomerInfo from "./BillCustomerInfo";
import DailogBox from "./DailogBox";
import { ordersSchema } from "../../schemaFiles/orders";
import moment from "moment";
import Loader from "./Loader";
import AlertMesseages from "./AlertMesseages";
import ApplyDiscount from "./ApplyDiscount";
import ConsultationForm from "./ConsultationForm";
import creditNoteService from "../../services/creditNote.service";
import DownloadPopupEstimate from "../Utility/DownloadPopupEstimate";
import CreditNotePopup from "../Utility/CreditNotePopup";
import { Sku_Type } from "../../models/MedexSku";
import BillSponsorInfo from "./BillSponsorInfo";
import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
import QantityPopup from "./QuantityPopup";
import { v4 as uuidv4 } from "uuid";
import communicationService from "../../services/communication.service";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import checkoutService from "../../services/checkout.service";
import fulfillmentService from "../../services/fulfillment.service";
import TableList from "../fullfillments/tableItems";
import leadsService from "../../services/lead.service";
import usersService from "../../services/users.service";
import ratecardService from "../../services/ratecards.service";
import PostBillDiscountDetails from "./PostBillDiscountDetails";
import BillAddDoctors from "../../components/Billing/BillAddDoctors";
import { PatientTypeTags } from "../../models/medexUser";
import CheckoutPrint from "../Print/CheckoutPrint";
import GenericDocUpload from "./GenericDocUpload";
import PrescribedDoctor from "./PrescribedDoctor";
import scmService from "../../services/scm.service";
import { returnNumberInDecimal } from "./ReUsableFunctions";
import { AsyncSubject } from "rxjs";
import { DISCOUNT_APPLICABLE_TYPE } from "../../models/MedexOrder";
import skuservice from "../../services/sku.service";
import OrderStatus from "./OrdersStatus";
import dynamic from "next/dynamic";
import { Button, Collapse } from "antd";
import { ILineItem, ISku } from "../../schemaFiles/orders/lineItems-sku-Schema.types";
// import { getRegistrationFeeItem } from "../../schemaFiles/orders/order.types";

const BillTotal = dynamic(() => import('./BillTotal'), {
  loading: () => { return (<p className="text-red-400">Data is loading.Please wait...</p>) },
  ssr: false
});
const BillActionCenter = dynamic(() => import('./BillActionCenter'), {
  loading: () => {
    return setTimeout(() => {
      (<p className="text-red-400">Action buttons are loading.Please wait...</p>)
    }, 10);
  },
  ssr: false
});

const RetailBill = () => {
  const { Panel } = Collapse;
  const router = useRouter();
  const queryId: any = router?.query?.visitId;
  let objOrderId: any = router?.query?.orderId;
  let commanApprovalStatus = router.query?.commanApproval;

  const [showActionCenter, setShowActionCenter] = useState(false);

  const [discretionaryPercentage, setDiscretionaryPercentage] =
    useState<any>(0);

  const [discretionaryDiscountable, setDiscretionaryDiscountable] =
    useState<any>(0);

  const [serviceWiseDiscount, setServiceWiseDiscount] = useState({ serviceWiseType: null, discountMode: null });

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [shown, setShown] = useState(false);
  const apiSchemaFormat = ordersSchema;
  (apiSchemaFormat.clientId = loggedInUser?.clientId),
    (apiSchemaFormat.orderId = objOrderId ? objOrderId : null),
    (apiSchemaFormat.facilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      facilityCode: loggedInUser?.decodedTokenInfo?.facility?.facilityCode,
      facilityDisplayId: loggedInUser?.decodedTokenInfo?.facility?.facilityDisplayId,
      facilityType: loggedInUser?.decodedTokenInfo?.facility?.facilityType,
    });
  const [showPopupEstimate, setShowPopupEstimate] = useState(false);
  const leadId = router?.query?.leadId;
  const [creditNotePopup, setCreditNotePopup] = useState(false);
  const [apiSchemaData, setApiSchemaData] = useState(apiSchemaFormat);
  const [partialAmount, setpartialAmount] = useState(0);
  const [tableItemData, setTableItemData] = useState([]);
  const [hidecancel, setHideCancel] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [totalAmount, setTotalAmount] = useState();
  const [mappedItems, setMappedItems] = useState<any>();
  const [getDiscountStatus, setGetDiscountStatus] = useState(false);
  const [discountInfo, setDiscountInfo] = useState({});
  const [discretionaryDiscountInfo, setDiscretionaryDiscountInfo] = useState({});
  const [openConsultation, setOpenConsultation] = useState(false);
  const [consultationData, setConsultationData] = useState({});
  const [regLineItemsData, setRegLineItemsData] = useState([]);
  const [quantity, setQuantity] = useState();
  const [orderId, setOrderId] = useState("");
  const [checkoutHide, setCheckoutHide] = useState(false);
  const [estimateOrderId, setEstimateOrderId] = useState("");
  const [cancelledItems, setCancelledItems] = useState<any>([]);
  const [totalRefundableAmount, setTotalRefundableAmount] = useState(0);
  const [totalRefundedAmount, setTotalRefundedAmount] = useState(0);
  const [totalRefundForPostBillDiscount, setTotalRefundForPostBillDiscount] =
    useState(0);
  const [printEstimate, setPrintEstimate] = useState(false);
  const [alertMessageForDiscount, setAlertMessageForDisocunt] = useState(false);
  const [paymentPrintPopup, setPaymentPrintPopup] = useState(false);
  const [alertMessageStatusForDisocunt, setAlertMessageStatusForDisocunt] =
    useState(false);
  const [itemsFromRateCard, setItemsFromRateCard] = useState([]);
  const [sendingOrderIdFortemplate, setSendingOrderIdForTemplate] =
    useState(false);
  const [emailConfiguration, setEmailConfiguration] = useState({});
  // let sendingOrderIdFortemplate=false;
  const [preferenceResponse, setPreferenceResponse] = useState([]);
  const [invoiceApiData, setInvoiceApiData] = useState<any>();
  const [fulfillmentData, setFulfillmentData] = useState([]);
  const [approvalsList, setApprovalsList] = useState([]);
  const [isSelectedDiscretionaryDiscount, setIsSelectedDiscretionaryDisocunt] =
    useState(false);
  const [approvalHierarchyIdForDiscount, setApprovalHirarchyIdForDiscount] =
    useState("");
  const [parameters, setParameters] = useState([]);
  const [
    authorityApproverForDiscretionary,
    setAuthorityApproverForDiscretionary,
  ] = useState("");
  const [totalAfterDiscountForEmail, setTotalAfterDiscountForEmail] =
    useState(0);
  const [dueAmountForEmail, setDueAmountForEmail] = useState(0);
  const [refundableAmountForEmail, setRefundableAmountForEmail] = useState(0);
  const [amountPaidForEmail, setAmountPaidForEmail] = useState(0);
  const [totalAmountForEmail, setTotalAmountForEmail] = useState(0);
  const [attachmentInfo, setAttachementInfo] = useState([]);
  const [actionDisabled, setActionDisabled] = useState(false);
  const [isDiscountCleared, setIsDiscountCleared] = useState(false);
  const [itemSelectedForValueTrnasfer, setItemSelectedForValueTransfer] =
    useState(false);
  const [refundAfterValueTransfer, setRefundAfterValueTransfer] = useState(0);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState();
  const [discountApprover, setDiscountApprover] = useState();
  const [onlyRegFeeIsPresent, setOnlyRegFeeIsPresent] = useState()
  const [loadingFulfilments, setLoadingFulfilments] = useState(false)
  const [remarks, setRemarks] = useState("");
  const [checkOutButtonDisbale, setCheckOutButtonDisbale] = useState(false);
  const [cleardiscountButtonDisbale, setCleardiscountButtonDisbale] = useState(false);
  const [orderCancellationDays, setOrderCancellationDays] = useState(0);
  let estimateRoutingStatus = false;
  let creditNoteID;
  const [selectedAgreement, setSelectedAgreement] = useState<any>();
  // let getDiscountStatus;

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);

  const [discretionaryDiscountApprovers, setDiscretionaryDiscountApprovers] =
    useState([]);

  const queryParams = new URLSearchParams(window.location.search);
  const isApprovalRequested = queryParams.get('commanApproval') === 'true';
  const [showButtons, setShowButtons] = useState(!isApprovalRequested);

  useEffect(() => {

    const timer = setTimeout(() => {
      setShowActionCenter(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setShowButtons(!isApprovalRequested);
  }, [isApprovalRequested]);

  // console.log(getScopes, "oneHubUserPreferences");


  //below code is commented for code optimization purpose, we will refer below function if we get any issues in new method
  // const getData = async () => {
  //   setLoading(true);

  //   apiSchemaFormat.supportedDocuments = [];
  //   apiSchemaFormat.visitDisplayId = null;
  //   apiSchemaFormat.orderBillId = null;
  //   setTableItemData([]);
  //   setMappedItems([]);
  //   apiSchemaFormat.lineItems = [];
  //   apiSchemaFormat.payments = [];
  //   apiSchemaFormat.status = "";
  //   apiSchemaFormat.discountInfo = {};
  //   apiSchemaFormat.orderType = OrderType?.RETAIL;
  //   let amountPaid = 0;
  //   try {

  //     if (router?.query?.orderId) {
  //       setShown(() => true);
  //       const medexOrder = await ordersService
  //         .getOrderByOrderId(
  //           objOrderId,
  //           loggedInUser?.decodedTokenInfo?.facility?.facilityId
  //         )
  //         .then((res) =>
  //           res?.data?.order
  //         );

  //       if (medexOrder?.discountInfo?.planId !== "" && medexOrder?.discountInfo?.planId !== undefined && medexOrder?.discountInfo?.planId !== null
  //       ) {
  //         await iamService.getDiscountPlanInfo(medexOrder?.discountInfo?.planId).then((planInfo: any) => {
  //           setDiscountInfo(planInfo?.data?.discountPlan)
  //         })
  //       }
  //       else {
  //         setDiscountInfo({})
  //       }

  //       amountPaid = Number(medexOrder?.amountPaid);
  //       //localStorage.setItem("orderId", objOrderId);
  //       const tempDiscountInfo = medexOrder?.discountInfo;
  //       apiSchemaFormat.changelog = medexOrder?.changelog;
  //       apiSchemaFormat.orderId = objOrderId;
  //       apiSchemaFormat.checkoutId = medexOrder?.checkoutId;
  //       paymentOrderCreate.orderRefId = objOrderId;

  //       (apiSchemaFormat.orderBillId = medexOrder?.orderBillId),
  //         (apiSchemaFormat.orderDisplayId = medexOrder?.orderDisplayId),
  //         (apiSchemaFormat.orderId = medexOrder?.orderId);
  //       apiSchemaFormat.status = medexOrder?.status;
  //       apiSchemaFormat.customerInfo.medexUID =
  //         medexOrder?.customerInfo.medexUID;
  //       apiSchemaFormat.customerInfo.appUserId =
  //         medexOrder?.customerInfo?.appUserId;
  //       apiSchemaFormat.customerInfo.appUserDisplayId =
  //         medexOrder?.customerInfo?.appUserDisplayId;
  //       apiSchemaFormat.customerInfo.fullName =
  //         medexOrder?.customerInfo?.fullName;
  //       apiSchemaFormat.customerInfo.phone = medexOrder?.customerInfo?.phone;
  //       apiSchemaFormat.customerInfo.email = medexOrder?.customerInfo?.email;
  //       apiSchemaFormat.customerInfo.dobInEpoch =
  //         medexOrder?.customerInfo?.dobInEpoch;
  //       apiSchemaFormat.customerInfo.ahllDobInEpoch =
  //         medexOrder?.customerInfo?.ahllDobInEpoch;
  //       apiSchemaFormat.customerInfo.gender = medexOrder?.customerInfo?.gender;
  //       apiSchemaFormat.customerInfo.address =
  //         medexOrder?.customerInfo?.address ? medexOrder?.customerInfo?.address : null;
  //       apiSchemaFormat.customerInfo.appUserInfo =
  //         medexOrder?.customerInfo?.appUserInfo;

  //       apiSchemaFormat.customerInfo.reg_Date =
  //         medexOrder?.customerInfo?.reg_Date;

  //       apiSchemaFormat.rateCardInfo.rateCardId =
  //         medexOrder?.rateCardInfo?.rateCardId;
  //       apiSchemaFormat.rateCardInfo.rateCardName =
  //         medexOrder?.rateCardInfo?.rateCardName;

  //       apiSchemaFormat.referralInfo.referralId =
  //         medexOrder?.referralInfo?.referralId;
  //       apiSchemaFormat.referralInfo.referralType =
  //         medexOrder?.referralInfo?.referralType;
  //       apiSchemaFormat.referralInfo.referralTypeId =
  //         medexOrder?.referralInfo?.referralTypeId;
  //       apiSchemaFormat.referralInfo.referralName =
  //         medexOrder?.referralInfo?.referralName;
  //       apiSchemaFormat.referralInfo.clientId =
  //         medexOrder?.referralInfo?.clientId;
  //       apiSchemaFormat.referralInfo.contactInfo.phoneNumber =
  //         medexOrder?.referralInfo?.contactInfo?.phoneNumber;
  //       apiSchemaFormat.referralInfo.contactInfo.email =
  //         medexOrder?.referralInfo?.contactInfo?.email;
  //       apiSchemaFormat.referralInfo.contactInfo.address =
  //         medexOrder?.referralInfo?.contactInfo?.address ? medexOrder?.referralInfo?.contactInfo?.address : null;
  //       apiSchemaFormat.refundableAmount = medexOrder?.refundableAmount;
  //       apiSchemaFormat.refundAmount = medexOrder?.refundAmount
  //         ? medexOrder?.refundAmount
  //         : 0;

  //       apiSchemaFormat.employerInfo.employerId =
  //         medexOrder?.employerInfo?.employerId;
  //       apiSchemaFormat.employerInfo.employerName =
  //         medexOrder?.employerInfo?.employerName;
  //       apiSchemaFormat.employerInfo.documents =
  //         medexOrder?.employerInfo?.documents; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
  //       apiSchemaFormat.employerInfo.employerAddress =
  //         medexOrder?.employerInfo?.employerAddress;
  //       apiSchemaFormat.employerInfo.employeeId =
  //         medexOrder?.employerInfo?.employeeId;

  //       apiSchemaFormat.genericDocumentsUpload =
  //         medexOrder?.genericDocumentsUpload;
  //       apiSchemaFormat.agreementInfo = medexOrder?.agreementInfo;

  //       apiSchemaFormat.lineItems = medexOrder?.lineItems;
  //       apiSchemaFormat.discountInfo = medexOrder?.discountInfo;
  //       apiSchemaFormat.postBillDiscount = medexOrder?.postBillDiscount;
  //       apiSchemaFormat.totalAmount = medexOrder?.totalAmount;
  //       apiSchemaFormat.dueAmount = medexOrder?.dueAmount;
  //       apiSchemaFormat.employerToPay = medexOrder?.employerToPay;
  //       apiSchemaFormat.customerToPay = medexOrder?.customerToPay;
  //       apiSchemaFormat.amountPaid = amountPaid;

  //       apiSchemaFormat.openInfo.openedAt = medexOrder?.openInfo?.openedAt;
  //       apiSchemaFormat.openInfo.openedBy = medexOrder?.openInfo?.openedBy;
  //       apiSchemaFormat.openInfo.description =
  //         medexOrder?.openInfo?.description;
  //       apiSchemaFormat.invoiceInfo = medexOrder?.invoiceInfo;
  //       apiSchemaFormat.visitId = medexOrder?.visitId;
  //       apiSchemaFormat.closedInfo.closedAt = medexOrder?.closedInfo?.closedAt;
  //       apiSchemaFormat.closedInfo.closedBy = medexOrder?.closedInfo?.closedBy;
  //       apiSchemaFormat.closedInfo.description =
  //         medexOrder?.closedInfo?.description;
  //       apiSchemaFormat.cancelInfo.cancelledAt =
  //         medexOrder?.cancelInfo?.cancelledAt;
  //       apiSchemaFormat.cancelInfo.cancelledBy =
  //         medexOrder?.cancelInfo?.cancelledBy;
  //       apiSchemaFormat.cancelInfo.cancelReason =
  //         medexOrder?.cancelInfo?.cancelReason;
  //       apiSchemaFormat.cancelInfo.description =
  //         medexOrder?.cancelInfo?.description;
  //       apiSchemaFormat.refundInfo = medexOrder?.refundInfo;
  //       apiSchemaFormat.prescribedInfo.doctorId =
  //         medexOrder?.prescribedInfo?.doctorId;
  //       apiSchemaFormat.prescribedInfo.doctorName =
  //         medexOrder?.prescribedInfo?.doctorName;
  //       apiSchemaFormat.prescribedInfo.doctorDisplayId =
  //         medexOrder?.prescribedInfo?.doctorDisplayId;

  //       apiSchemaFormat.sourceOfAwareness = medexOrder?.sourceOfAwareness;

  //       apiSchemaFormat.refundPatientDepositInfo =
  //         medexOrder?.refundPatientDepositInfo;

  //       apiSchemaFormat.payments = medexOrder?.payments;
  //       apiSchemaFormat.supportedDocuments = medexOrder?.supportedDocuments;
  //       apiSchemaFormat.orderType = medexOrder?.orderType;
  //       apiSchemaFormat.sponsorInfo = medexOrder?.sponsorInfo;
  //       apiSchemaFormat.isComingFromValueTransfer =
  //         medexOrder?.isComingFromValueTransfer
  //           ? medexOrder?.isComingFromValueTransfer
  //           : false;
  //       apiSchemaFormat.valueTransferredOrderId =
  //         medexOrder?.valueTransferredOrderId;
  //       if (medexOrder?.valueTransferInfo) {
  //         apiSchemaFormat.valueTransferInfo = medexOrder?.valueTransferInfo;
  //       }
  //       apiSchemaFormat.valueTransferOrderId =
  //         medexOrder?.valueTransferOrderId;
  //       if (medexOrder?.valueTransferOrderId) {
  //         apiSchemaFormat.previousOrderPaidAmount =
  //           medexOrder?.previousOrderPaidAmount;
  //       }
  //       if (
  //         !medexOrder?.valueTransferInfo &&
  //         apiSchemaFormat.valueTransferInfo
  //       ) {
  //         apiSchemaFormat.valueTransferInfo = {};
  //       }
  //       apiSchemaFormat.valueTransferRefundedAmount =
  //         medexOrder?.valueTransferRefundedAmount;
  //       apiSchemaFormat.totalAfterDiscount = medexOrder?.totalAfterDiscount;
  //       apiSchemaFormat.visitDisplayId = medexOrder?.visitDisplayId;
  //       apiSchemaFormat.invoiceInfo = medexOrder?.invoiceInfo;
  //       apiSchemaFormat.refundAmount = medexOrder?.refundAmount;
  //       apiSchemaFormat.valueTransferedOrderCount =
  //         medexOrder?.valueTransferedOrderCount;
  //       apiSchemaFormat.invoiceBlobUrl = medexOrder?.invoiceBlobUrl;
  //       apiSchemaFormat.billType = medexOrder?.billType;
  //       apiSchemaFormat.metaInfo = medexOrder?.metaInfo;
  //       apiSchemaFormat.capAppointmentId = null;
  //       apiSchemaFormat.remarks = medexOrder?.remarks;
  //       apiSchemaFormat.deletedLineItems = medexOrder?.deletedLineItems || [];
  //       apiSchemaFormat.depositId = medexOrder?.depositId;
  //       apiSchemaFormat.billDateInfo = medexOrder?.billDateInfo;
  //       setServiceWiseDiscount((objService: any) => ({ ...objService, serviceWiseType: medexOrder?.discountInfo?.planCategory, discountMode: medexOrder?.discountInfo?.discountMode }));
  //       setDiscretionaryDiscountable(() => medexOrder?.discountInfo?.discountInfo?.discountValue);
  //       setTableItemData(() => medexOrder?.lineItems);
  //       setRemarks(() => medexOrder?.remarks);
  //       apiSchemaFormat.orderCategory = medexOrder?.orderCategory;
  //       setApiSchemaData({ ...apiSchemaFormat });
  //       let preferneces = getScopes?.find(
  //         (AllScopes: any) =>
  //           AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
  //       );
  //       setOneHubUserPreferences(() => preferneces);
  //       // debugger;
  //       if (medexOrder?.discountInfo?.approverInfo && medexOrder?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
  //         setDiscountApprover(() => medexOrder?.discountInfo?.approverInfo);
  //       }
  //       setGetDiscountStatus(() =>
  //         getScopes?.filter(
  //           (AllScopes: any) =>
  //             AllScopes?.preferenceType === PREFERENCE_TYPES?.BILLING
  //         )?.[0]?.preferenceInfo?.isDiscountEnabled
  //       );
  //       // setEmailConfiguration(
  //       //   getScopes?.filter(
  //       //     (AllScopes: any) =>
  //       //       AllScopes?.preferenceType ===
  //       //       PREFERENCE_TYPES?.BILLAHLL_APPROVAL_AUTHORITIESING
  //       //   )?.[0]
  //       // );

  //     }

  //     else if (router?.query?.leadId) {
  //       const getLead = await leadsService.getlead(router?.query?.leadId);
  //       const medexOrder = await usersService.getMedexUser(
  //         getLead?.data?.lead?.customerInfo?.medexUID
  //       );

  //       let selectedItemData: any
  //       if (getScopes?.length > 0) {
  //         let skuDisplayId = getScopes?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.USER_REGISTRATION_FEE)?.preferenceInfo?.skuDisplayId
  //         selectedItemData =
  //           await skuservice.getRegistrationFeeInfo(skuDisplayId)
  //         // console.log("selectedItemData2222", selectedItemData)
  //       }

  //       if (
  //         medexOrder?.data?.ahllVisit?.registrationInfo &&
  //         medexOrder?.data?.ahllVisit?.registrationInfo
  //           ?.registrationFeeStatus === "PENDING_PAYMENT"
  //       ) {
  //         let lineItemsSchema = {
  //           agreementInfo: {
  //             agreementId: "",
  //             agreementName: "",
  //           },
  //           cancelRequestRaised: "",
  //           cancellationInfo: {
  //             approvedAmount: 0,
  //             approverId: "",
  //             isApproved: "",
  //             processedAt: "",
  //             remarks: "",
  //           },
  //           discountInfo: {
  //             discount: 0,
  //             discountType: "",
  //             isDiscountApplicable: "",
  //             discountStatus: "",
  //           },
  //           group: {
  //             groupId: "",
  //             groupName: "",
  //           },
  //           inclusions: [],
  //           itemCode: selectedItemData?.data?.sku?.skuCode,
  //           itemDescription: selectedItemData?.data?.sku?.skuDescription,  //"Registration",
  //           itemId: selectedItemData?.data?.sku?.skuId,  //`regFee|${uuidv4()}`,
  //           itemName: selectedItemData?.data?.sku?.skuName,
  //           itemType: "Registration",
  //           maxCustomPrice: 0,
  //           netValue: Number(
  //             medexOrder?.data?.registrationInfo?.registrationFee
  //           ),
  //           orderId: "",
  //           price: Number(medexOrder?.data?.registrationInfo?.registrationFee),
  //           quantity: 1,
  //           rateCardInfo: {
  //             rateCardId: "",
  //             rateCardName: "",
  //           },
  //           remarks: "",
  //           sponsorshipInfo: {
  //             sponsorship: 0,
  //             sponsorshipType: "",
  //           },
  //           status: LineItemStatus.CREATED,
  //           statusLog: [],
  //           group: {
  //             subGroupId: selectedItemData?.data?.sku?.skuGroup?.skuGroupId,
  //             subGroupName: selectedItemData?.data?.sku?.skuGroup?.skuGroupName,
  //           },
  //           subGroup: {
  //             subGroupId: selectedItemData?.data?.sku?.skuSubGroup?.skuSubGroupId,
  //             subGroupName: selectedItemData?.data?.sku?.skuSubGroup?.skuSubGroupName,
  //           },
  //           targetFacilityInfo: {
  //             facilityId: "",
  //             facilityName: "",
  //             facilityCode: "",
  //             facilityDisplayId: "",
  //             facilityType: "",
  //           },
  //           taxAfterDiscount: 0,
  //           taxAmount: 0,
  //           taxGroupInfo: {
  //             taxGroupId: "",
  //             taxGroupName: "",
  //           },
  //           totalAfterDiscount: Number(
  //             medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee
  //           ),
  //           unitPrice: Number(
  //             medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee
  //           ),
  //           chargeHeadInfo: {
  //             chargeHeadId: medexOrder?.data?.ahllVisit?.chargeHeadInfo?.chargeHeadId ? medexOrder?.data?.ahllVisit?.chargeHeadInfo?.chargeHeadId : selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadId ? selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadId : "",
  //             chargeHeadName: medexOrder?.data?.ahllVisit?.chargeHeadInfo?.chargeHeadName ? medexOrder?.data?.ahllVisit?.chargeHeadInfo?.chargeHeadName : selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadName ? selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadName : "",
  //           }
  //         };
  //         tableItemData.push(lineItemsSchema);
  //         setTableItemData([...tableItemData]);
  //       }
  //       apiSchemaData.orderId = null,
  //         apiSchemaFormat.orderDisplayId = null;
  //       // apiSchemaData.changelog = [];
  //       apiSchemaFormat.customerInfo.medexUID =
  //         getLead?.data?.lead?.customerInfo?.medexUID;
  //       apiSchemaFormat.prescribedInfo.doctorId =
  //         apiSchemaFormat.prescribedInfo?.doctorId;
  //       apiSchemaFormat.prescribedInfo.doctorName =
  //         apiSchemaFormat.prescribedInfo?.doctorName;
  //       apiSchemaFormat.prescribedInfo.doctorDisplayId =
  //         apiSchemaFormat.prescribedInfo?.doctorDisplayId;

  //       apiSchemaFormat.customerInfo.appUserId =
  //         getLead?.data?.lead?.customerInfo?.appUserId;

  //       apiSchemaFormat.customerInfo.appUserDisplayId =
  //         getLead?.data?.lead?.customerInfo?.appUserDisplayId;
  //       apiSchemaFormat.visitId = null;
  //       apiSchemaFormat.customerInfo.fullName =
  //         getLead?.data?.lead?.customerInfo?.fullName;
  //       apiSchemaFormat.customerInfo.phone =
  //         medexOrder?.appUserInfo?.mobileNumber;
  //       apiSchemaFormat.customerInfo.appUserInfo =
  //         medexOrder?.appUserInfo?.appUserInfo;
  //       apiSchemaFormat.customerInfo.email =
  //         getLead?.data?.lead?.customerInfo?.email;
  //       apiSchemaFormat.customerInfo.dobInEpoch =
  //         getLead?.data?.lead?.customerInfo?.dobInEpoch;
  //       apiSchemaFormat.customerInfo.gender =
  //         getLead?.data?.lead?.customerInfo?.gender;
  //       apiSchemaFormat.customerInfo.reg_Date =
  //         getLead?.data?.lead?.customerInfo?.reg_Date;
  //       apiSchemaFormat.postBillDiscount = {};
  //       apiSchemaFormat.employerInfo.employerId =
  //         medexOrder?.data?.employerInfo?.employerId;
  //       apiSchemaFormat.employerInfo.employerName =
  //         medexOrder?.data?.employerInfo?.employerName;
  //       apiSchemaFormat.employerInfo.documents =
  //         medexOrder?.data?.employerInfo?.documents; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
  //       apiSchemaFormat.employerInfo.employerAddress =
  //         medexOrder?.data?.employerInfo?.employerAddress;
  //       apiSchemaFormat.employerInfo.employeeId =
  //         medexOrder?.data?.employerInfo?.employeeId;
  //       apiSchemaFormat.customerInfo.address =
  //         getLead?.data?.lead?.customerInfo?.address ? getLead?.data?.lead?.customerInfo?.address : null;
  //       apiSchemaFormat.rateCardInfo.rateCardId = "";
  //       apiSchemaFormat.rateCardInfo.rateCardName = "";
  //       apiSchemaFormat.referralInfo.referralId = "";

  //       apiSchemaFormat.referralInfo.referralType = "";
  //       apiSchemaFormat.referralInfo.referralName = "";
  //       apiSchemaFormat.referralInfo.clientId = "";
  //       apiSchemaFormat.referralInfo.contactInfo.address = "";
  //       apiSchemaFormat.referralInfo.contactInfo.email = "";
  //       apiSchemaFormat.referralInfo.contactInfo.phoneNumber = "";
  //       apiSchemaFormat.referralInfo.referralTypeId = "";
  //       apiSchemaFormat.depositId = null;
  //       apiSchemaFormat.employerInfo = medexOrder?.data?.employerInfo;
  //       let refundInfoSchema = {
  //         accountName: "",
  //         accountNo: "",
  //         ifsc: "",
  //         bankName: "",
  //         refundRemarks: "",
  //         accountType: "",
  //         refundMode: "",
  //         documents: [],
  //         refundRemarks: ""
  //       };
  //       apiSchemaFormat.capAppointmentId = null;
  //       apiSchemaFormat.discountInfo = {};
  //       apiSchemaFormat.refundInfo = refundInfoSchema;
  //       apiSchemaFormat.agreementInfo.agreementId = "";
  //       apiSchemaFormat.agreementInfo.agreementName = "";
  //       apiSchemaFormat.agreementInfo.sponsorshipPercent = "";
  //       apiSchemaFormat.lineItems = [];
  //       apiSchemaFormat.totalAmount = 0;
  //       apiSchemaFormat.employerToPay = 0;
  //       apiSchemaFormat.customerToPay = 0;
  //       apiSchemaFormat.amountPaid = 0;
  //       apiSchemaFormat.totalAfterDiscount = 0;
  //       apiSchemaFormat.dueAmount = medexOrder?.dueAmount;
  //       apiSchemaFormat.totalPaidAmount = 0;
  //       apiSchemaFormat.openInfo.openedAt = "";
  //       apiSchemaFormat.openInfo.openedBy = "";
  //       apiSchemaFormat.openInfo.description = "";
  //       apiSchemaFormat.closedInfo.closedAt = "";
  //       apiSchemaFormat.closedInfo.closedBy = "";
  //       apiSchemaFormat.closedInfo.description = "";
  //       apiSchemaFormat.cancelInfo.cancelledAt = "";
  //       apiSchemaFormat.cancelInfo.cancelledBy = "";
  //       apiSchemaFormat.cancelInfo.cancelReason = "";
  //       apiSchemaFormat.cancelInfo.description = "";
  //       apiSchemaFormat.sourceOfAwareness = ordersSchema.sourceOfAwareness;
  //       apiSchemaFormat.payments = [];
  //       apiSchemaFormat.checkoutId = null;
  //       apiSchemaFormat.supportedDocuments = [];
  //       apiSchemaFormat.orderType = MedexOrderType.RETAIL;
  //       apiSchemaFormat.status = MedexOrderStatus.NEW; //MedexOrderStatus.OPEN;
  //       apiSchemaFormat.visitDisplayId = medexOrder?.data?.visitDisplayId;
  //       apiSchemaFormat.invoiceInfo = null;
  //       apiSchemaFormat.orderBillId = null;
  //       apiSchemaFormat.refundPatientDepositInfo = [];
  //       apiSchemaFormat.valueTransferRefundedAmount = 0;
  //       apiSchemaFormat.refundAmount = 0;
  //       apiSchemaFormat.valueTransferedOrderCount = 0;
  //       apiSchemaFormat.valueTransferOrderId = null;
  //       apiSchemaFormat.valueTransferredOrderId = null;
  //       apiSchemaFormat.valueTransferInfo = {
  //         lineItems: [],
  //         rejectInfo: {
  //           rejectedAt: 0,
  //           rejectedBy: "",
  //           rejectedReason: "",
  //           description: "",
  //         },
  //       };
  //       apiSchemaFormat.billType = '';
  //       apiSchemaFormat.invoiceBlobUrl = "";
  //       apiSchemaFormat.sponsorInfo = {};
  //       apiSchemaFormat.remarks = "";
  //       apiSchemaFormat.deletedLineItems = [];
  //       apiSchemaFormat.orderCategory = null;
  //       // apiSchemaFormat.refundAmount=0;
  //       // setDiscountApprover(()=>{})
  //       setApiSchemaData({ ...apiSchemaFormat });
  //       setDiscountInfo({});
  //       const collectRateCardId = [];
  //       if (getScopes?.length > 0) {
  //         const scopesFromPreference = getScopes?.filter(
  //           (AllScopes: any) =>
  //             AllScopes?.preferenceType === PREFERENCE_TYPES?.RATE_CARDS
  //         );

  //         scopesFromPreference?.[0]?.preferenceInfo?.rateCards?.map(
  //           (rateCardIds: any) => {
  //             if (rateCardIds?.doctorRateCardId) {
  //               collectRateCardId.push(rateCardIds?.doctorRateCardId);
  //             }
  //             if (rateCardIds?.rateCardId) {
  //               collectRateCardId.push(rateCardIds?.rateCardId);
  //             }
  //           }
  //         );
  //       }
  //       const skuFromRateCards = await ratecardService.allRateCardSkus(
  //         collectRateCardId
  //       );
  //       const newSkuSchema: any = [];
  //       skuFromRateCards?.data?.rateCards?.map((item: any) => {
  //         item?.skus?.map((sku: any) => {
  //           const skuSchema = {
  //             clientId: item?.clientId,
  //             targetFacilityInfo: item?.fulfillFacilityInfo,
  //             clientName: item?.clientName,
  //             effectiveFrom: item?.effectiveFrom,
  //             effectiveTo: item?.effectiveTo,
  //             isActive: item?.isActive,
  //             rateCardId: item?.rateCardId,
  //             rateCardName: item?.rateCardName,
  //             sku: sku,
  //           };
  //           newSkuSchema.push(skuSchema);
  //         });
  //       });

  //       newSkuSchema?.filter((items: any) =>
  //         getLead?.data?.lead?.lineItems.forEach((res: any) => {
  //           if (
  //             // items?.rateCardId === res?.rateCardInfo?.rateCardId &&
  //             items?.sku?.skuId === res?.skuId ||
  //             items?.sku?.skuId === res?.itemId
  //           ) {
  //             // onItemSelected(items);

  //           }
  //         })
  //       );

  //       setGetDiscountStatus(() =>
  //         getScopes?.filter(
  //           (AllScopes: any) =>
  //             AllScopes?.preferenceType === PREFERENCE_TYPES?.BILLING
  //         )?.[0]?.preferenceInfo?.isDiscountEnabled &&
  //         medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT
  //       );
  //       // setEmailConfiguration(
  //       //   getScopes?.filter(
  //       //     (AllScopes: any) =>
  //       //       AllScopes?.preferenceType ===
  //       //       PREFERENCE_TYPES?.BILLAHLL_APPROVAL_AUTHORITIESING
  //       //   )?.[0]
  //       // );
  //     }
  //     else if (queryId) {

  //       const medexOrder = await ordersService.getPDetailsByVisit(
  //         queryId,
  //         loggedInUser?.decodedTokenInfo?.facility?.facilityId
  //       );
  //       let selectedItemData: any
  //       if (getScopes?.length > 0) {
  //         let skuDisplayId = getScopes?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.USER_REGISTRATION_FEE)?.preferenceInfo?.skuDisplayId
  //         selectedItemData =
  //           await skuservice.getRegistrationFeeInfo(skuDisplayId);
  //       }
  //       //**************** Date Handler Function From reUsble Function Component starts  ******************/

  //       if (
  //         medexOrder?.data?.ahllVisit?.registrationInfo &&
  //         medexOrder?.data?.ahllVisit?.registrationInfo
  //           ?.registrationFeeStatus === "PENDING_PAYMENT" &&
  //         tableItemData.length === 0
  //       ) {
  //         let lineItemsSchema = {
  //           agreementInfo: {
  //             agreementId: "",
  //             agreementName: "",
  //           },
  //           cancelRequestRaised: "",
  //           cancellationInfo: {
  //             approvedAmount: 0,
  //             approverId: "",
  //             isApproved: "",
  //             processedAt: "",
  //             remarks: "",
  //           },
  //           discountInfo: {
  //             discount: 0,
  //             discountType: "",
  //             isDiscountApplicable: "",
  //             discountStatus: "",
  //           },
  //           group: {
  //             groupId: medexOrder?.data?.ahllVisit?.skuGroup?.skuGroupId ? medexOrder?.data?.ahllVisit?.skuGroup?.skuGroupId
  //               : selectedItemData?.data?.sku?.skuGroup?.skuGroupId ? selectedItemData?.data?.sku?.skuGroup?.skuGroupId : "",
  //             groupName: medexOrder?.data?.ahllVisit?.skuGroup?.skuGroupName ? medexOrder?.data?.ahllVisit?.skuGroup?.skuGroupName : selectedItemData?.data?.sku?.skuGroup?.skuGroupName ? selectedItemData?.data?.sku?.skuGroup?.skuGroupName : "",
  //           },
  //           inclusions: [],
  //           itemCode: selectedItemData?.data?.sku?.skuCode,
  //           itemDescription: selectedItemData?.data?.sku?.skuDescription,  //"Registration",
  //           itemId: selectedItemData?.data?.sku?.skuId,  //`regFee|${uuidv4()}`,
  //           itemName: selectedItemData?.data?.sku?.skuName, //"Registration_Fee",
  //           itemType: "Registration",//selectedItemData?.data?.sku?.skuType, //"Registration",
  //           maxCustomPrice: 0,
  //           netValue: Number(
  //             medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee
  //           ),
  //           orderId: "",
  //           price: Number(
  //             medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee
  //           ),
  //           quantity: 1,
  //           rateCardInfo: {
  //             rateCardId: "",
  //             rateCardName: "",
  //           },
  //           remarks: "",
  //           sponsorshipInfo: {
  //             sponsorship: 0,
  //             sponsorshipType: "",
  //           },
  //           status: LineItemStatus.CREATED,
  //           customerAmount: Number(
  //             medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee
  //           ),
  //           sponsorshipAmount: 0,
  //           statusLog: [],
  //           subGroup: {
  //             subGroupId: medexOrder?.data?.ahllVisit?.skuSubGroup?.skuSubGroupId ? medexOrder?.data?.ahllVisit?.skuSubGroup?.skuSubGroupId : selectedItemData?.data?.sku?.skuSubGroup?.skuSubGroupId ? selectedItemData?.data?.sku?.skuSubGroup?.skuSubGroupId : "",
  //             subGroupName: medexOrder?.data?.ahllVisit?.skuSubGroup?.skuSubGroupName ? medexOrder?.data?.ahllVisit?.skuSubGroup?.skuSubGroupName : selectedItemData?.data?.sku?.skuSubGroup?.skuSubGroupName ? selectedItemData?.data?.sku?.skuSubGroup?.skuSubGroupName : "",
  //           },
  //           targetFacilityInfo: {
  //             facilityId: "",
  //             facilityName: "",
  //             facilityDisplayId: "",
  //             facilityCode: "",
  //             facilityType: "",
  //           },
  //           taxAfterDiscount: 0,
  //           taxAmount: 0,
  //           taxGroupInfo: {
  //             taxGroupId: "",
  //             taxGroupName: "",
  //           },
  //           discountInfo: {
  //             isDiscountApplicable: true
  //           },
  //           totalAfterDiscount: Number(
  //             medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee
  //           ),
  //           unitPrice: Number(
  //             medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee
  //           ),
  //           chargeHeadInfo: {
  //             chargeHeadId: medexOrder?.data?.ahllVisit?.chargeHeadInfo?.chargeHeadId ? medexOrder?.data?.ahllVisit?.chargeHeadInfo?.chargeHeadId : selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadId ? selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadId : "",
  //             chargeHeadName: medexOrder?.data?.ahllVisit?.chargeHeadInfo?.chargeHeadName ? medexOrder?.data?.ahllVisit?.chargeHeadInfo?.chargeHeadName : selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadName ? selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadName : "",
  //           }
  //         };
  //         // console.log("lineItemsSchema333", lineItemsSchema)
  //         tableItemData.push(lineItemsSchema);
  //         setTableItemData([...tableItemData]);
  //       } else {
  //       }

  //       apiSchemaFormat.orderId = null,
  //         apiSchemaFormat.status = MedexOrderStatus?.NEW;
  //       apiSchemaFormat.orderDisplayId = null;
  //       apiSchemaFormat.changelog = [];
  //       apiSchemaFormat.prescribedInfo.doctorId = "";
  //       apiSchemaFormat.prescribedInfo.doctorName = "";
  //       apiSchemaFormat.prescribedInfo.doctorDisplayId = "";
  //       apiSchemaFormat.discountInfo = {};
  //       apiSchemaFormat.rateCardInfo.rateCardId = "";
  //       apiSchemaFormat.rateCardInfo.rateCardName = "";
  //       apiSchemaFormat.referralInfo.referralId = "";
  //       apiSchemaFormat.referralInfo.referralType = "";
  //       apiSchemaFormat.referralInfo.referralName = "";
  //       apiSchemaFormat.referralInfo.clientId = "";
  //       apiSchemaFormat.referralInfo.referralTypeId = "";
  //       apiSchemaFormat.referralInfo.contactInfo.address = "";
  //       apiSchemaFormat.referralInfo.contactInfo.email = "";
  //       apiSchemaFormat.referralInfo.contactInfo.phoneNumber = 0;
  //       apiSchemaFormat.depositId = null;
  //       apiSchemaFormat.genericDocumentsUpload = [];
  //       apiSchemaFormat.employerInfo =
  //         medexOrder?.data?.ahllVisit?.employerInfo;
  //       let refundInfoSchema = {
  //         accountName: "",
  //         accountNo: "",
  //         ifsc: "",
  //         bankName: "",
  //         accountType: "",
  //         refundMode: "",
  //         documents: [],
  //         refundRemarks: ""
  //       };
  //       apiSchemaFormat.capAppointmentId = null;
  //       apiSchemaFormat.refundInfo = refundInfoSchema;

  //       // apiSchemaFormat.employerInfo.employerId =
  //       //   medexOrder?.data?.ahllVisit?.employerInfo?.employerId;
  //       // apiSchemaFormat.employerInfo.employerName =
  //       //   medexOrder?.data?.ahllVisit?.employerInfo?.employerName;

  //       // apiSchemaFormat.employerInfo.documents =
  //       //   medexOrder?.data?.ahllVisit?.employerInfo?.documents; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
  //       // apiSchemaFormat.employerInfo.employerAddress =
  //       //   medexOrder?.data?.ahllVisit?.employerInfo?.employerAddress;

  //       let agreementSchema = {
  //         agreementId: "",
  //         agreementName: "",
  //         sponsorshipPercent: "",
  //       };
  //       apiSchemaFormat.agreementInfo = agreementSchema;

  //       apiSchemaFormat.lineItems = [];
  //       apiSchemaFormat.postBillDiscount = {};

  //       apiSchemaFormat.totalAmount = 0;
  //       apiSchemaFormat.employerToPay = 0;
  //       apiSchemaFormat.customerToPay = 0;
  //       apiSchemaFormat.amountPaid = 0;
  //       apiSchemaFormat.totalAfterDiscount = 0;
  //       apiSchemaFormat.totalPaidAmount = 0;
  //       apiSchemaFormat.dueAmount = 0;

  //       apiSchemaFormat.openInfo.openedAt = 0;
  //       apiSchemaFormat.openInfo.openedBy = "";
  //       apiSchemaFormat.openInfo.description = "";

  //       apiSchemaFormat.closedInfo.closedAt = 0;
  //       apiSchemaFormat.closedInfo.closedBy = "";
  //       apiSchemaFormat.closedInfo.description = "";
  //       apiSchemaFormat.sourceOfAwareness = {
  //         awarenessSourceName: "",
  //         awarenessSourceId: "",
  //       };

  //       apiSchemaFormat.cancelInfo.cancelledAt = 0;
  //       apiSchemaFormat.cancelInfo.cancelledBy = "";
  //       apiSchemaFormat.cancelInfo.cancelReason = "";
  //       apiSchemaFormat.cancelInfo.description = "";
  //       apiSchemaFormat.checkoutId = null;
  //       apiSchemaFormat.payments = [];
  //       apiSchemaFormat.supportedDocuments = [];
  //       apiSchemaFormat.orderBillId = null;
  //       apiSchemaFormat.orderType = medexOrder?.data?.ahllVisit?.orderType;
  //       //"New Visit"; //MedexOrderStatus.OPEN;
  //       apiSchemaFormat.valueTransferInfo = {
  //         lineItems: [],
  //         rejectInfo: {
  //           rejectedAt: 0,
  //           rejectedBy: "",
  //           rejectedReason: "",
  //           description: "",
  //         },
  //       };
  //       apiSchemaFormat.visitDisplayId =
  //         medexOrder?.data?.ahllVisit?.visitDisplayId;
  //       apiSchemaFormat.invoiceInfo = null;
  //       apiSchemaFormat.refundPatientDepositInfo = [];
  //       apiSchemaFormat.valueTransferRefundedAmount = 0;
  //       apiSchemaFormat.refundAmount = 0;
  //       apiSchemaFormat.valueTransferedOrderCount = 0;
  //       apiSchemaFormat.valueTransferOrderId = null;
  //       apiSchemaFormat.valueTransferredOrderId = null;
  //       apiSchemaFormat.invoiceBlobUrl = "";
  //       apiSchemaFormat.billType = '';
  //       apiSchemaFormat.visitId = queryId;

  //       apiSchemaFormat.customerInfo.medexUID =
  //         medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.medexUID;
  //       apiSchemaFormat.customerInfo.appUserId =
  //         medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserId;
  //       apiSchemaFormat.customerInfo.appUserDisplayId =
  //         medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserDisplayId;
  //       apiSchemaFormat.customerInfo.fullName =
  //         medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.patientName;
  //       apiSchemaFormat.customerInfo.phone =
  //         medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.mobileNo;
  //       apiSchemaFormat.customerInfo.email =
  //         medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.emailId;
  //       apiSchemaFormat.customerInfo.dobInEpoch =
  //         medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.dobInEpoch;
  //       apiSchemaFormat.customerInfo.gender =
  //         medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.gender;
  //       apiSchemaFormat.customerInfo.reg_Date =
  //         medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.reg_Date;

  //       apiSchemaFormat.customerInfo.address =
  //         medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.address ? medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.address : null;
  //       apiSchemaFormat.customerInfo.appUserInfo =
  //         medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserInfo;
  //       apiSchemaFormat.sponsorInfo = {};
  //       apiSchemaFormat.remarks = "";
  //       apiSchemaFormat.deletedLineItems = [];
  //       apiSchemaFormat.orderCategory = null;
  //       const numberofOrderCancelDays = getScopes?.find((pref: any) => pref?.preferenceType === PREFERENCE_TYPES?.ORDER_CANCEL_ALLOWED_DAYS);
  //       // console.log(numberofOrderCancelDays?.preferenceInfo?.numberOfDays, "numberofOrderCancelDays");
  //       apiSchemaFormat.orderCancellationDays = numberofOrderCancelDays?.preferenceInfo?.numberOfDays ? numberofOrderCancelDays?.preferenceInfo?.numberOfDays : 0;

  //       setApiSchemaData({ ...apiSchemaFormat });
  //       setGetDiscountStatus(() =>
  //         getScopes?.filter(
  //           (AllScopes: any) =>
  //             AllScopes?.preferenceType === PREFERENCE_TYPES?.BILLING
  //         )?.[0]?.preferenceInfo?.isDiscountEnabled &&
  //         medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT
  //       );
  //       // setEmailConfiguration(
  //       //   getScopes?.filter(
  //       //     (AllScopes: any) =>
  //       //       AllScopes?.preferenceType ===
  //       //       PREFERENCE_TYPES?.BILLAHLL_APPROVAL_AUTHORITIESING
  //       //   )?.[0]
  //       // );
  //     }

  //     if (apiSchemaData?.lineItems?.some((objItems: any) => objItems?.status === LineItemStatus?.CANCELLED)) {
  //       getCreditNoteByPatientId();
  //     }
  //   } catch (error: any) {
  //     setLoading(false);
  //   }
  //   setLoading(false);
  // };


  const isValid = (val: any) =>
    val !== undefined && val !== null && val !== "";

  const mapCustomerInfo = (target: any, source: any) => {
    if (!source) return;
    Object.assign(target, {
      medexUID: source?.medexUID,
      appUserId: source?.appUserId,
      appUserDisplayId: source?.appUserDisplayId,
      fullName: source?.fullName || source?.patientName,
      phone: source?.phone || source.mobileNo,
      email: source?.email || source.emailId,
      dobInEpoch: source?.dobInEpoch,
      ahllDobInEpoch: source?.ahllDobInEpoch,
      gender: source?.gender,
      address: source?.address || null,
      appUserInfo: source?.appUserInfo,
      reg_Date: source?.reg_Date,
      title: source?.title,
    });
  };
  const mapReferralInfo = (target: any, source: any) => {
    if (!source) return;
    Object.assign(target, {
      referralId: source?.referralId,
      referralType: source?.referralType,
      referralTypeId: source?.referralTypeId,
      referralName: source?.referralName,
      clientId: source?.clientId,
    });

    target.contactInfo = {
      phoneNumber: source?.contactInfo?.phoneNumber,
      email: source?.contactInfo?.email,
      address: source?.contactInfo?.address || null,
    };
  };

  const getRegistrationFeeItem = async (getScopes: any) => {
    try {
      if (!getScopes?.length) return null;

      const scope = getScopes.find(
        (s: any) =>
          s?.preferenceType === PREFERENCE_TYPES?.USER_REGISTRATION_FEE
      );

      const skuDisplayId = scope?.preferenceInfo?.skuDisplayId;

      if (!skuDisplayId) return null;

      const objSku = await skuservice.getRegistrationFeeInfo(skuDisplayId);
      // debugger;
      // console.log("API Response:", objSku);
      const context = {
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      };
      // debugger;
      let lineItem = await mapSkuToLineItem(objSku?.data, context);
      console.log("API Response:", lineItem);
      return lineItem;

    } catch (err) {
      console.error("Error in getRegistrationFeeItem:", err);
      return null;
    }
  };

  async function mapSkuToLineItem(
    items: any,
    context: any
  ) {
    // debugger;
    const sku: ISku = items?.sku || {};
    // debugger;
    const basePrice =
      sku?.skuPrice || items?.visitCharge || items?.skuPrice || 0;
    // debugger;
    const objLineItem: ILineItem = {
      //  Identity

      itemId: items?.skuId || sku?.skuId || items?.doctorId,
      itemName: items?.skuName || sku?.skuName || items?.doctorName,
      itemCode: items?.skuCode || sku?.skuCode,
      itemDescription: items?.skuDescription || sku?.skuDescription,
      itemDisplayId:
        items?.doctorDisplayId ||
        items?.skuDisplayId ||
        sku?.skuDisplayId,

      itemType: sku?.skuType || items?.skuType,
      serviceType: sku?.serviceType || items?.serviceType,
      discountInfo: {
        isDiscountApplicable: sku?.isDiscountApplicable
          ? sku?.isDiscountApplicable
          : false,
        discountType: DiscountType.PERCENTAGE,
        discount: sku?.discountPercent || 0
      },
      // Nested objects (SAFE MERGE)
      chargeHeadInfo: {
        ...(sku?.chargeHeadInfo || {}),
        ...(items?.chargeHeadInfo || {}),
      },

      targetFacilityInfo:
      {
        facilityId: items?.targetFacilityInfo?.facilityId
          ? items?.targetFacilityInfo?.facilityId
          : context?.facilityId,
        facilityName: items?.targetFacilityInfo?.facilityName
          ? items?.targetFacilityInfo?.facilityName
          : context?.facilityName
      },

      careProviderInfo: {
        careProviderId: items?.doctorId,
        careProviderName: items?.doctorName,
        careProviderDisplayId: items?.doctorDisplayId,
        specialityInfo: {
          ...items?.specialityInfo,
        },
        visitType: items?.typeOfVisit,
      },

      departmentInfo: {
        ...(sku?.departmentInfo || {}),
        ...(items?.departmentInfo || {}),
      },

      sampleTypeInfo: {
        ...(sku?.sampleTypeInfo || {}),
        ...(items?.sampleTypeInfo || {}),
      },

      taxGroupInfo: {
        ...(sku?.taxGroup || {}),
        ...(items?.taxGroup || {}),
      },
      group: {
        groupId: sku?.skuGroup?.skuGroupId || items?.skuGroup?.skuGroupId,
        groupName: sku?.skuGroup?.skuGroupName || items?.skuGroup?.skuGroupName,
        sacNumber: sku?.skuGroup?.sacNumber || items?.skuGroup?.sacNumber
      },
      subGroup: {
        subGroupIdgroupId: sku?.skuSubGroup?.skuSubGroupId || items?.skuSubGroup?.skuSubGroupId,
        subGroupName: sku?.skuSubGroup?.skuSubGroupName || items?.skuSubGroup?.skuSubGroupName,

      },
      // Pricing
      unitPrice: basePrice,
      price: basePrice,
      baseUnitPrice: basePrice,
      quantity: sku?.itemQuantity || 1,

      // Financial defaults
      discountAmount: 0,
      taxAmount: 0,
      taxAfterDiscount: 0,
      sponsorshipAmount: 0,

      // Arrays
      parameters:
        sku?.parameters?.map((p: any) => ({
          parameterType: p,
          parameterValue: "",
        })) || [],

      attachments:
        sku?.attachments?.map((a: any) => ({
          documentType: a,
          documentUrl: "",
        })) || [],

      inclusions: Array.isArray(sku?.inclusions || items?.inclusions)
        ? await Promise.all(
          (sku?.inclusions || items?.inclusions).map((inc: any) =>
            mapSkuToLineItem(inc, context)
          )
        )
        : [],
      status: LineItemStatus?.CREATED,
      isDecrementAllowed: sku?.isDecrementAllowed ?? false,
      isIncrementAllowed: sku?.isIncrementAllowed ?? false,
      isCombinedTest: sku?.isCombinedTestAllowed ?? false,
      isConsentRequired: sku?.isConsentRequired ?? false,
      isCancelledAfterPostBill: false,
      isHomeCollectionApplicable: sku?.isHomeCollectionApplicable ?? false,
      isZenApplicable: sku?.isZenApplicable ?? false,
      isDiscountEditable: sku?.isDiscountEditable ?? false,
      packageCategory: sku?.packageCategory || null,
    };
    return objLineItem
  };

  const getData = async () => {
    setLoading(true);

    try {
      //  Reset base schema
      Object.assign(apiSchemaFormat, {
        supportedDocuments: [],
        visitDisplayId: null,
        orderBillId: null,
        lineItems: [],
        payments: [],
        status: "",
        discountInfo: {},
        orderType: OrderType?.RETAIL,
        remarks: "",
        employerInfo: {},
        referralInfo: {
          referralId: "",
          referralType: "",
          referralTypeId: "",
          referralName: "",
          clientId: "",
          contactInfo: {
            phoneNumber: "",
            email: "",
            address: null,
          },
        },
      });

      setTableItemData([]);
      setMappedItems([]);
      let objRegItem: any = {};
      let amountPaid = 0;
      let medexOrder: any;
      // =====================================================
      //  ORDER FLOW
      // =====================================================
      if (router?.query?.orderId) {
        setShown(true);

        medexOrder =
          (await ordersService.getOrderByOrderId(
            objOrderId,
            loggedInUser?.decodedTokenInfo?.facility?.facilityId
          ))?.data?.order;

        if (!medexOrder) {
          setAlertMessage("No Data found against ", router?.query?.orderId)
          setAlertMessageStatus(true);
          return
        };
      }

      // =====================================================
      //  LEAD FLOW (kept same logic, cleaner)
      // =====================================================
      else if (router?.query?.leadId) {
        const leadRes = await leadsService.getlead(router.query.leadId);
        medexOrder = await usersService.getMedexUser(
          leadRes?.data?.lead?.customerInfo?.medexUID
        );

        let objItems = await getRegistrationFeeItem(getScopes);
        if (objItems) {
          objItems.itemType = Sku_Type?.REGISTRATION;
          objItems.unitPrice = Number(medexOrder?.registrationInfo?.registrationFee);
          objItems.price = Number(medexOrder?.registrationInfo?.registrationFee);
          objItems.totalAfterDiscount = Number(medexOrder?.registrationInfo?.registrationFee);
          objItems.netValue = Number(medexOrder?.registrationInfo?.registrationFee);
          objItems.baseUnitPrice = Number(medexOrder?.registrationInfo?.registrationFee);
          objItems.group = {
            groupId: medexOrder?.skuGroup?.skuGroupId ? medexOrder?.skuGroup?.skuGroupId : objItems?.group?.groupId,
            groupName: medexOrder?.skuGroup?.skuGroupName ? medexOrder?.skuGroup?.skuGroupName : objItems?.group?.groupName,
            sacNumber: medexOrder?.skuGroup?.sacNumber ? medexOrder?.skuGroup?.sacNumber : objItems?.group?.sacNumber
          }
          objItems.subGroup = {
            subGroupIdgroupId: medexOrder?.skuSubGroup?.skuSubGroupId ? medexOrder?.skuSubGroup?.skuSubGroupId : objItems?.subGroup?.subGroupIdgroupId,
            subGroupName: medexOrder?.skuSubGroup?.skuSubGroupName ? medexOrder?.skuSubGroup?.skuSubGroupName : objItems?.subGroup?.subGroupName,

          }
          objItems.chargeHeadInfo = {
            chargeHeadId: medexOrder?.chargeHeadInfo?.chargeHeadId ? medexOrder?.chargeHeadInfo?.chargeHeadId : objItems?.chargeHeadInfo?.chargeHeadId,
            chargeHeadName: medexOrder?.chargeHeadInfo?.chargeHeadName ? medexOrder?.chargeHeadInfo?.chargeHeadName : objItems?.chargeHeadInfo?.chargeHeadName,
          }
          // debugger;
          medexOrder.lineItems = [
            ...(medexOrder?.lineItems || []),
            objItems
          ]
        }

        const collectRateCardId = [];
        if (getScopes?.length > 0) {
          const scopesFromPreference = getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType === PREFERENCE_TYPES?.RATE_CARDS
          );

          scopesFromPreference?.[0]?.preferenceInfo?.rateCards?.map(
            (rateCardIds: any) => {
              if (rateCardIds?.doctorRateCardId) {
                collectRateCardId.push(rateCardIds?.doctorRateCardId);
              }
              if (rateCardIds?.rateCardId) {
                collectRateCardId.push(rateCardIds?.rateCardId);
              }
            }
          );
        }
        const skuFromRateCards = await ratecardService.allRateCardSkus(
          collectRateCardId
        );
        const rateCards = skuFromRateCards?.data?.rateCards || [];
        const leadLineItems = leadRes?.data?.lead?.lineItems || [];

        // Step 1: Flatten SKUs
        const allSkus = rateCards.flatMap((item: any) =>
          item?.skus?.map((sku: any) => ({
            clientId: item?.clientId,
            targetFacilityInfo: item?.fulfillFacilityInfo,
            clientName: item?.clientName,
            effectiveFrom: item?.effectiveFrom,
            effectiveTo: item?.effectiveTo,
            isActive: item?.isActive,
            rateCardId: item?.rateCardId,
            rateCardName: item?.rateCardName,
            sku,
          })) || []
        );

        // Step 2: Create lookup map (O(1) access)
        const skuMap = new Map();

        allSkus.forEach((item: any) => {
          const skuId = item?.sku?.skuId;
          if (skuId) {
            skuMap.set(skuId, item);
          }
        });

        // Step 3: Match + Transform
        const context = {
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        };

        const mappedLineItems = leadLineItems
          .map((res: any) => {
            const matchedSku =
              skuMap.get(res?.skuId) || skuMap.get(res?.itemId);

            if (!matchedSku) return null;

            return mapSkuToLineItem(matchedSku, context);
          })
          .filter(Boolean); // remove nulls

        //  Step 4: Assign once (no repeated mutation)
        medexOrder.lineItems = [
          ...(medexOrder?.lineItems || []),
          ...mappedLineItems,
        ];

      }

      // =====================================================
      //  VISIT FLOW
      // =====================================================
      else if (queryId && getScopes) {

        const visitRes = await ordersService.getPDetailsByVisit(queryId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        )
        // debugger;
        medexOrder = visitRes?.data?.ahllVisit;
        if (visitRes?.data?.ahllVisit?.registrationInfo?.registrationFeeStatus === "PENDING_PAYMENT") {

          let objItems = await getRegistrationFeeItem(getScopes);
          if (objItems) {
            objItems.itemType = Sku_Type?.REGISTRATION;
            objItems.unitPrice = Number(medexOrder?.registrationInfo?.registrationFee);
            objItems.price = Number(medexOrder?.registrationInfo?.registrationFee);
            objItems.totalAfterDiscount = Number(medexOrder?.registrationInfo?.registrationFee);
            objItems.netValue = Number(medexOrder?.registrationInfo?.registrationFee);
            objItems.baseUnitPrice = Number(medexOrder?.registrationInfo?.registrationFee);
            objItems.group = {
              groupId: medexOrder?.skuGroup?.skuGroupId ? medexOrder?.skuGroup?.skuGroupId : objItems?.group?.groupId,
              groupName: medexOrder?.skuGroup?.skuGroupName ? medexOrder?.skuGroup?.skuGroupName : objItems?.group?.groupName,
              sacNumber: medexOrder?.skuGroup?.sacNumber ? medexOrder?.skuGroup?.sacNumber : objItems?.group?.sacNumber
            }
            objItems.subGroup = {
              subGroupIdgroupId: medexOrder?.skuSubGroup?.skuSubGroupId ? medexOrder?.skuSubGroup?.skuSubGroupId : objItems?.subGroup?.subGroupIdgroupId,
              subGroupName: medexOrder?.skuSubGroup?.skuSubGroupName ? medexOrder?.skuSubGroup?.skuSubGroupName : objItems?.subGroup?.subGroupName,

            }
            objItems.chargeHeadInfo = {
              chargeHeadId: medexOrder?.chargeHeadInfo?.chargeHeadId ? medexOrder?.chargeHeadInfo?.chargeHeadId : objItems?.chargeHeadInfo?.chargeHeadId,
              chargeHeadName: medexOrder?.chargeHeadInfo?.chargeHeadName ? medexOrder?.chargeHeadInfo?.chargeHeadName : objItems?.chargeHeadInfo?.chargeHeadName,
            }
            // debugger;
            medexOrder.lineItems = [
              ...(medexOrder?.lineItems || []),
              objItems
            ]
          }

        }

      }

      //  Discount plan
      if (isValid(medexOrder?.discountInfo?.planId)) {
        const planInfo = await iamService.getDiscountPlanInfo(
          medexOrder.discountInfo.planId
        );
        setDiscountInfo(planInfo?.data?.discountPlan);
      } else {
        setDiscountInfo({});
      }

      amountPaid = Number(medexOrder?.amountPaid || 0);
      console.log("medexOrder?.lineItems", medexOrder?.lineItems || [])
      //  Basic mapping
      Object.assign(apiSchemaFormat, {
        changelog: medexOrder?.changelog,
        orderId: medexOrder?.orderId,
        checkoutId: medexOrder?.checkoutId,
        orderBillId: medexOrder?.orderBillId,
        orderDisplayId: medexOrder?.orderDisplayId,
        status: medexOrder?.status || MedexOrderStatus?.NEW,
        totalAmount: medexOrder?.totalAmount,
        dueAmount: medexOrder?.dueAmount,
        employerToPay: medexOrder?.employerToPay,
        customerToPay: medexOrder?.customerToPay,
        amountPaid,
        invoiceInfo: medexOrder?.invoiceInfo,
        visitId: medexOrder?.visitId,
        payments: medexOrder?.payments || [],
        supportedDocuments: medexOrder?.supportedDocuments,
        orderType: medexOrder?.orderType,
        remarks: medexOrder?.remarks,
        deletedLineItems: medexOrder?.deletedLineItems || [],
        refundableAmount: medexOrder?.refundableAmount,
        refundAmount: medexOrder?.refundAmount || 0,
        employerInfo: medexOrder?.employerInfo,
        agreementInfo: medexOrder?.agreementInfo,
        genericDocumentsUpload: medexOrder?.genericDocumentsUpload,
        sponsorInfo: medexOrder?.sponsorInfo,
        metaInfo: medexOrder?.metaInfo,
        billType: medexOrder?.billType,
        invoiceBlobUrl: medexOrder?.invoiceBlobUrl,
        depositId: medexOrder?.depositId,
        billDateInfo: medexOrder?.billDateInfo,
        orderCategory: medexOrder?.orderCategory,
        sourceOfAwareness: medexOrder?.sourceOfAwareness,
        refundPatientDepositInfo: medexOrder?.refundPatientDepositInfo,
        totalAfterDiscount: medexOrder?.totalAfterDiscount,
        visitDisplayId: medexOrder?.visitDisplayId,
        facilityInfo: medexOrder?.facilityInfo || loggedInUser?.decodedTokenInfo?.facility,
      });

      // Modular mappings
      mapCustomerInfo(apiSchemaFormat.customerInfo, medexOrder?.patientDetails?.length ? medexOrder?.patientDetails[0] : medexOrder?.customerInfo);
      mapReferralInfo(apiSchemaFormat.referralInfo, medexOrder?.referralInfo);

      apiSchemaFormat.lineItems = medexOrder?.lineItems;
      apiSchemaFormat.discountInfo = medexOrder?.discountInfo;
      apiSchemaFormat.postBillDiscount = medexOrder?.postBillDiscount;

      // Value transfer
      apiSchemaFormat.isComingFromValueTransfer =
        medexOrder?.isComingFromValueTransfer || false;
      apiSchemaFormat.valueTransferredOrderId =
        medexOrder?.valueTransferredOrderId;
      apiSchemaFormat.valueTransferInfo =
        medexOrder?.valueTransferInfo || {};
      apiSchemaFormat.valueTransferOrderId =
        medexOrder?.valueTransferOrderId;
      apiSchemaFormat.previousOrderPaidAmount =
        medexOrder?.previousOrderPaidAmount;
      apiSchemaFormat.valueTransferRefundedAmount =
        medexOrder?.valueTransferRefundedAmount;
      apiSchemaFormat.valueTransferedOrderCount =
        medexOrder?.valueTransferedOrderCount;

      // Status blocks
      apiSchemaFormat.openInfo = medexOrder?.openInfo || {};
      apiSchemaFormat.closedInfo = medexOrder?.closedInfo || {};
      apiSchemaFormat.cancelInfo = medexOrder?.cancelInfo || {};
      apiSchemaFormat.refundInfo = medexOrder?.refundInfo;

      // Prescribed info
      apiSchemaFormat.prescribedInfo = medexOrder?.prescribedInfo;

      // UI updates
      setTableItemData(medexOrder?.lineItems || []);
      setRemarks(medexOrder?.remarks);

      setServiceWiseDiscount({
        serviceWiseType: medexOrder?.discountInfo?.planCategory,
        discountMode: medexOrder?.discountInfo?.discountMode,
      });

      setDiscretionaryDiscountable(
        medexOrder?.discountInfo?.discountInfo?.discountValue
      );
      // debugger;
      setApiSchemaData({ ...apiSchemaFormat });

      // Preferences
      const billingPref = getScopes?.find(
        (s: any) => s?.preferenceType === PREFERENCE_TYPES?.BILLING
      );
      let preferneces = getScopes?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(() => preferneces);

      setGetDiscountStatus(
        billingPref?.preferenceInfo?.isDiscountEnabled
      );

      if (
        medexOrder?.discountInfo?.approverInfo &&
        medexOrder?.discountInfo?.discountStatus !==
        DiscountStatus?.rejected
      ) {
        setDiscountApprover(
          medexOrder?.discountInfo?.approverInfo
        );
      }

      // =====================================================
      //  COMMON POST LOGIC
      // =====================================================
      if (
        apiSchemaData?.lineItems?.some(
          (i: any) => i?.status === LineItemStatus?.CANCELLED
        )
      ) {
        getCreditNoteByPatientId();
      }
    } catch (error) {
      console.error("getData error:", error);
    } finally {
      setLoading(false);
    }
  };

  //====================================Create order ===============================

  console.log(apiSchemaData, "apiSchemaData?.discountInfo-1111222");

  const CreateOrdersData = async () => {
    let openDate = moment(new Date()).unix();
    apiSchemaData.openInfo.openedAt = openDate;
    // apiSchemaData.status = MedexOrderStatus.OPEN;
    apiSchemaData.orderType = MedexOrderType.RETAIL;

    apiSchemaData.genericDocumentsUpload = [];


    if (
      (apiSchemaData?.discountInfo?.planCategory ===
        DiscountApplyingAs.DiscretionaryDiscount || apiSchemaData?.discountInfo?.planCategory ===
        DiscountApplyingAs.ServiceWise_Discount) &&
      (apiSchemaData.status == MedexOrderStatus.NEW ||
        apiSchemaData.status == MedexOrderStatus.OPEN)
    ) {
      apiSchemaData.discountInfo.discountMode = serviceWiseDiscount?.discountMode;
      apiSchemaData.discountInfo.approverInfo = discountApprover;
      apiSchemaData.customerToPay = Number(
        apiSchemaData?.totalAfterDiscount?.toFixed(2)
      );
    }

    const tempTableItemData = tableItemData;

    // if(Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)>0){
    tempTableItemData?.map((lineItemsData: any, idx: any) => {
      if (
        lineItemsData?.discountInfo?.discountType === DiscountType.PERCENTAGE &&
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
        lineItemsData.priceAfterDiscount = returnNumberInDecimal(
          lineItemsData?.priceAfterDiscount
        );
      } else if (
        lineItemsData?.discountInfo?.discountType === DiscountType.RUPEE &&
        Number(lineItemsData?.discountInfo?.discount) > 0
      ) {
        lineItemsData.discountInRupees = Number(
          lineItemsData?.discountInfo?.discount
        );
      } else {
        lineItemsData.discountInRupees = 0;
      }
    });
    // }
    apiSchemaData.lineItems = tempTableItemData;
    // console.log("tempTableItemData5555", tempTableItemData, apiSchemaData)
    for (const itemData of tempTableItemData) {
      apiSchemaData.taxAfterDiscount = Number(apiSchemaData?.taxAfterDiscount) ? Number(apiSchemaData?.taxAfterDiscount) : 0 + Number(itemData?.taxAfterDiscount ? itemData?.taxAfterDiscount : 0)
    }
    setTableItemData([...tempTableItemData]);

    // apiSchemaData.totalAfterDiscount = apiSchemaData.totalAfterDiscount * 100;

    await ordersService.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status === "Success") {
        setOrderId(res?.data?.orderId);
        // let tempApiData = { ...apiSchemaData };
        apiSchemaData.orderId = res?.data?.orderId;
        apiSchemaData.orderDisplayId = res?.data?.orderDisplayId;
        setApiSchemaData({ ...apiSchemaData });
        paymentOrderCreate.orderRefId = res?.data?.orderId;
        setEstimateOrderId(res?.data?.orderId);
        // if (
        //   apiSchemaData?.discountInfo?.planId &&
        //   apiSchemaData?.discountInfo?.isApprovalRequired
        // ) {
        //   getApprovalAuthorityForDiscount(res?.data?.orderId);
        // }
        if (estimateRoutingStatus) {
          setShowPopupEstimate(true);
        }
      } else {
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
      router.push(`./retailBill?orderId=${res?.data?.orderId}`);
    });
  };

  // const sendingOrderIdToTemplateHandler = async (
  //   currentAuthorityApproverEmail: any,
  //   approvalsList: any,
  //   approvalHierarchyId: any,
  //   orderId: any
  // ) => {
  //   let approvalLogList = approvalsList;
  //   let approverEmailId = currentAuthorityApproverEmail;
  //   // let approverEmailId ='nitesh.t@hng.co.in';

  //   setSendingOrderIdForTemplate(false);
  //   const source = `<!DOCTYPE html>
  //   <html>
  //   <script>
  //       function approve(url) {
  //           window.open(url);
  //       }
  //       function reject(url) {
  //           window.open(url);
  //       }
  //   </script>
  //   <meta name="viewport" content="width=device-width, initial-scale=1.0">

  //   <body>
  //       <div style="float: right; margin-right:10px; margin-top:20px">
  //       <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI}" style="background-color: #4caf50;
  //           border: none;
  //            color: white;
  //            padding: 10px 25px;
  //            text-align: center;
  //            text-decoration: none;
  //            display: inline-block;
  //            font-size: 16px;
  //            border-radius: 10px;
  //            margin: 4px 2px;
  //            cursor: pointer;">Take Action</a>
  //       </div>
  //       <p style="font-size: 20px;">Dear Authorizer, Discount approval is required for the following order. Kindly do the
  //           needful.</p>
  //       <br />

  //       <div class="customerInfo">
  //           <h5 style="font-size:16px">Customer Details:</h5>
  //           <table style="width: 100%;">
  //               <thead>
  //                   <tr>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Info:</th>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Identifier(UHID):
  //                       </th>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Contact Info: </th>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Address: </th>
  //                   </tr>
  //               </thead>
  //               <tbody>
  //                   <tr>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerName}},
  //                           {{customerGender}}</td>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerUhid}}</td>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerMobile}},
  //                           {{customerEmail}}</td>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerAddress}}</td>
  //                   </tr>
  //               </tbody>
  //           </table>
  //           <h5 style="font-size:16px">Additional Information:</h5>
  //           <table style="width: 100%;">
  //               <thead>
  //                   <tr>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Order ID</th>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Discount Plan Category </th>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Discount Plan Name </th>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Discount </th>
  //                   </tr>
  //               </thead>
  //               <tbody>
  //                   <tr>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.orderDisplayID}}</td>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">
  //                           {{orderInfo.discountPlanCategory}}</td>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.discountName}}</td>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.discount}}</td>

  //                   </tr>
  //               </tbody>
  //           </table> <table style="margin-top:20px; width:100%">
  //           <thead>
  //               <tr>
  //                   <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
  //                   <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Details</th>
  //                   <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Rate Card</th>
  //                   <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
  //                   <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
  //                   <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
  //                   <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Discount</th>
  //                   <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Tax Amount</th>
  //                   <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
  //               </tr>
  //           </thead>
  //           <tbody>
  //               {{#each orderInfo.lineItems}}
  //               <tr>
  //                   <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
  //                   <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
  //                   <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{rateCardInfo.rateCardName}} </td>
  //                   <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
  //                   <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
  //                   <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
  //                   <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{priceAfterDiscount}}</td>
  //                   <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{taxAfterDiscount}}</td>
  //                   <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{totalAfterDiscount}}</td>
  //               </tr>
  //               {{/each}}
  //           </tbody>
  //           </table>

  //           <table style="width: 100%;">
  //               <thead>
  //                   <tr>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Total Amount</th>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">After Discount Amount</th>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Paid</th>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Due</th>

  //                   </tr>
  //               </thead>
  //               <tbody>
  //                   <tr>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.totalAmount}}
  //                       </td>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR.
  //                           {{orderInfo.afterDiscountAmount}}</td>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountPaid}}
  //                       </td>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountDue}}
  //                       </td>
  //                   </tr>
  //               </tbody>
  //           </table>
  //           <h5 style="font-size:16px">Approval Information:</h5>
  //               <table style="width: 100%;">
  //               <thead>
  //                   <tr>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Level</th>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Approver Name</th>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Role</th>
  //                       <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Status</th>

  //                   </tr>
  //               </thead>
  //               <tbody>
  //                             {{#each approvalLog}}

  //                   <tr>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{level}}</td>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{name}}</td>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{role}}</td>
  //                       <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}}</td>
  //                     </tr>
  //                               {{/each}}

  //               </tbody>
  //           </table>
  //           <div style="float: right; margin-right:10px; margin-top:20px">
  //           <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI}" style="background-color: #4caf50;
  //           border: none;
  //            color: white;
  //            padding: 10px 25px;
  //            text-align: center;
  //            text-decoration: none;
  //            display: inline-block;
  //            font-size: 16px;
  //            border-radius: 10px;
  //            margin: 4px 2px;
  //            cursor: pointer;">Take Action</a>
  //           </div>
  //   </body>

  //   </html>`;

  //   const data: any = {
  //     customerName: apiSchemaData?.customerInfo?.fullName,
  //     // customerAge: apiSchemaData?.customerInfo?.age
  //     //   ? apiSchemaData?.customerInfo?.age
  //     //   : apiSchemaData?.customerInfo?.dobInEpoch,
  //     customerGender: apiSchemaData?.customerInfo?.gender,
  //     customerUhid: apiSchemaData?.customerInfo?.appUserDisplayId,
  //     customerMobile: apiSchemaData?.customerInfo?.phone,
  //     customerEmail: apiSchemaData?.customerInfo?.email,
  //     customerAddress: apiSchemaData?.customerInfo?.address ? apiSchemaData?.customerInfo?.address : null,
  //     email: approverEmailId,
  //     approvalHierarchyId: approvalHierarchyId,
  //     approvalLog: approvalLogList?.hierarchyList,
  //     baseUrlRoute: "",

  //     orderInfo: {
  //       orderDisplayID: apiSchemaData?.orderDisplayId,
  //       orderID: apiSchemaData?.orderDisplayId,
  //       billNo: apiSchemaData?.orderBillId,
  //       emiSponsor: "",
  //       remarks: "",
  //       emiReqRaisedAt: "",
  //       amountDue: Number(dueAmountForEmail).toFixed(2),
  //       lineItems: tableItemData,

  //       discountName: apiSchemaData?.discountInfo?.planName,
  //       discountPlanCategory: apiSchemaData?.discountInfo?.planCategory,
  //       discount:
  //         apiSchemaData?.discountInfo?.discountInfo?.discountType ===
  //           DiscountType.PERCENTAGE
  //           ? `${apiSchemaData?.discountInfo?.discountInfo?.discountValue}%`
  //           : `${apiSchemaData?.discountInfo?.discountInfo?.discountValue}₹`,

  //       totalAmount:
  //         apiSchemaData?.totalAmount > 0
  //           ? apiSchemaData?.totalAmount
  //           : totalAmountForEmail,
  //       afterDiscountAmount: Number(totalAfterDiscountForEmail).toFixed(2),
  //       amountPaid: apiSchemaData?.totalPaidAmount,
  //       discountInfo: {
  //         discountInfo: {
  //           discountType:
  //             apiSchemaData?.discountInfo?.discountInfo?.discountType ? apiSchemaData?.discountInfo?.discountInfo?.discountType : "--",
  //           discountValue:
  //             apiSchemaData?.discountInfo?.discountInfo?.discountValue ? apiSchemaData?.discountInfo?.discountInfo?.discountValue : "--",
  //         },
  //         discountStatus: apiSchemaData?.discountInfo?.discountStatus,
  //         isApprovalRequired: apiSchemaData?.discountInfo?.isApprovalRequired,
  //         isDocumentsRequired: apiSchemaData?.discountInfo?.isDocumentsRequired,
  //         planId: apiSchemaData?.discountInfo?.planId,
  //         planName: apiSchemaData?.discountInfo?.planName,
  //       },
  //       // amountDue: apiSchemaData?.customerToPay,
  //     },
  //   };
  //   data.baseUrlRoute = "approvalEmail.html";

  //   if (data?.orderInfo?.lineItems?.length > 0) {
  //     data?.orderInfo?.lineItems?.map((item: any, idx: any) => {
  //       item.index = idx + 1;
  //     });
  //   }

  //   const template: any = Handlebars.compile(source);
  //   let finalTemplateData: any = template(data);

  //   // let emailBody = {
  //   //   emails: [
  //   //     {
  //   //       userReferenceId: apiSchemaData?.customerInfo?.medexUID,
  //   //       templateId: "ahll_discount_approval",
  //   //       email: approverEmailId,
  //   //       // email: `nitesh.t@hng.co.in`,
  //   //       subject: `${apiSchemaData?.customerInfo?.fullName} order needs your approval`,
  //   //       content: String(finalTemplateData),
  //   //     },
  //   //   ],
  //   // };

  //   let emailBody = {
  //     emails: [
  //       {
  //         templateId: "email_trigger",
  //         email: approverEmailId,
  //         subject: `${apiSchemaData?.customerInfo?.fullName} order needs your approval`,
  //         templateData: String(finalTemplateData),
  //       },
  //     ],
  //   };

  //   await ordersService
  //     .approvalEmailTriggering(emailBody?.emails)
  //     .then((res: any) => {
  //     });
  // };

  //=====================================update order by orderId===============================

  let paidAmount = apiSchemaData?.payments
    ? apiSchemaData?.payments?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator) + Number(item?.paymentAmount);
    }, 0)
    : 0;

  let cancelledAmount = 0;
  let dueAmount = 0;
  cancelledAmount = tableItemData?.reduce(function (
    accumulator: any,
    item: any
  ) {
    return item?.status === LineItemStatus.CANCEL_REQUESTED
      ? Number(accumulator) + Number(item?.netValue)
      : Number(accumulator) + Number(0);
  },
    0);

  dueAmount =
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
      netValue: items?.netValue,
    };
    objPackageList.push(packageschema);
  });


  const paymentOrderCreate = {
    clientId: apiSchemaData?.clientId,
    facilityInfo: apiSchemaData?.facilityInfo,
    transactionSource: TransactionSource?.ORDERS,
    orderRefId: apiSchemaData?.orderId ? apiSchemaData?.orderId : "",
    lineItems: tableItemData,
    successCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${apiSchemaData?.orderId}`,
    failureCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${apiSchemaData?.orderId}`,
    webhookUrl: ordersService.ordersWebhookURL(),
    billType: apiSchemaData?.billType,
    customerInfo: {
      appUserDisplayId: apiSchemaData?.customerInfo?.appUserDisplayId,
      customerId: apiSchemaData?.customerInfo?.appUserId,
      firstName:
        apiSchemaData?.customerInfo?.fullName?.split(" ").length >= 1
          ? `${apiSchemaData?.customerInfo?.fullName?.split(" ")[0]}${apiSchemaData?.customerInfo?.fullName?.split(" ")[1]
          }`
          : apiSchemaData?.customerInfo?.fullName,
      middleName:
        apiSchemaData?.customerInfo?.fullName?.split(" ").length > 3
          ? apiSchemaData?.customerInfo?.fullName?.split(" ")[2]
          : apiSchemaData?.customerInfo?.fullName,
      lastName:
        apiSchemaData?.customerInfo?.fullName?.split(" ").length >= 3
          ? apiSchemaData?.customerInfo?.fullName?.split(" ").length > 3
            ? apiSchemaData?.customerInfo?.fullName?.split(" ")[4]
            : apiSchemaData?.customerInfo?.fullName?.split(" ")[3]
          : apiSchemaData?.customerInfo?.fullName,
      email: apiSchemaData?.customerInfo?.email,
      age: apiSchemaData?.customerInfo?.dobInEpoch,
      gender: apiSchemaData?.customerInfo?.gender,
      address: apiSchemaData?.customerInfo?.address ? apiSchemaData?.customerInfo?.address : null,
      phoneNumber: apiSchemaData?.customerInfo?.phone,
    },
    checkoutAmount: apiSchemaData?.discountInfo?.discountStatus === DiscountStatus?.approved ? apiSchemaData?.customerToPay * 100 :
      Number((tableItemData?.reduce(function (
        accumulator: any,
        item: any
      ) {
        return Number(accumulator) + Number(item?.totalAfterDiscount * 100);
      },
        0))?.toFixed(2)),
    checkoutStatus: "initiated",
    isAllowPartialPayment: true,
    totalDisocuntAmount: Number((tableItemData?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return (
        Number(accumulator) +
        (Number(item?.price) - Number(item?.priceAfterDiscount))
      );
    },
      0))?.toFixed(2)),
    totalGstAmount: Number((tableItemData?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return Number(accumulator) + Number(item?.taxAfterDiscount);
    },
      0))?.toFixed(2)),
  };

  const exchangeToken = localStorage.getItem("exchangeToken");

  const updateOpenOrder = async () => {
    let tempApiSchemaData = { ...apiSchemaData };
    // debugger;
    if (
      (tempApiSchemaData?.discountInfo?.planCategory ===
        DiscountApplyingAs.DiscretionaryDiscount || tempApiSchemaData?.discountInfo?.planCategory ===
        DiscountApplyingAs.ServiceWise_Discount) &&
      (tempApiSchemaData?.status === MedexOrderStatus.NEW ||
        tempApiSchemaData?.status === MedexOrderStatus.OPEN)
    ) {
      tempApiSchemaData.discountInfo.discountMode = serviceWiseDiscount?.discountMode;
      tempApiSchemaData.discountInfo.approverInfo = discountApprover;
      tempApiSchemaData.customerToPay = tempApiSchemaData?.totalAfterDiscount;
    }

    tempApiSchemaData?.lineItems?.map((lineItem: any) => {
      if (lineItem?.priceAfterDiscount) {
        lineItem.priceAfterDiscount = returnNumberInDecimal(
          lineItem?.priceAfterDiscount
        );
      }
      tempApiSchemaData.taxAfterDiscount = Number(apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0) + Number(lineItem?.taxAfterDiscount ? lineItem?.taxAfterDiscount : 0)
    });

    setApiSchemaData({ ...tempApiSchemaData });
    // console.log(tempApiSchemaData, "tempApiSchemaDatatempApiSchemaDatatempApiSchemaData");

    await ordersService.createOrdersData(tempApiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.orderId = res?.data?.orderId;
        apiSchemaData.orderDisplayId = res?.data?.orderDisplayId;
        setApiSchemaData(apiSchemaData);
        if (apiSchemaData?.status === MedexOrderStatus.CLOSED) {
        } else if (apiSchemaData?.status === MedexOrderStatus.CANCELLED) {
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          // router.push("./openBill");
        }
        // else if(apiSchemaData?.status===MedexOrderStatus?.OPEN || apiSchemaData?.status=== MedexOrderStatus?.NEW){
        //   router.push(
        //     `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}`
        //   );
        // }
        if (estimateRoutingStatus) {
          setEstimateOrderId(res?.data?.orderId);
          setShowPopupEstimate(true);
          // router.push({
          //   pathname: "/print/estimatePdf",
          //   query: { orderId: res?.data?.orderId, authToken: exchangeToken },
          // });
          // window.open(`/print/estimatePdf?orderId=${apiSchemaData.orderId}`);
        }

        // getData();
      } else {
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    });
  };

  const UpdateOrdersData = () => {
    ordersService
      .updateOrdersData(apiSchemaData, apiSchemaData.orderId)
      .then((res) => {
        if (res?.data?.status == "Success") {
          if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
          } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
          } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
            // alert("Updated successfully");
            setTitleDatavalue("Updated Successfully");
            setOpen(true);
            router.push("./cancelledBill");
          } else if (apiSchemaData?.status == "finalized") {
            setTitleDatavalue("Updated Successfully");
            setOpen(true);
            router.push("./finalisedBill");
          }
        } else {
          setTitleDatavalue("something went wrong");
          setOpen(true);
        }
      });
  };

  const createPaymentOrder = async () => {
    let openDate = moment().unix();

    try {
      apiSchemaData.lineItems = [...tableItemData];

      //  Helpers
      const calculateDiscounts = (items: any[]) => {
        return items.map((item) => {
          let discountValue =
            item?.discountInfo?.discount ||
            item?.discountInfo?.discountValue ||
            0;

          if (
            item?.discountInfo?.discountType === DiscountType.PERCENTAGE &&
            discountValue > 0
          ) {
            item.discountInRupees = returnNumberInDecimal(
              (item.price * item.quantity * discountValue) / 100
            );
          } else if (
            item?.discountInfo?.discountType === DiscountType.RUPEE &&
            discountValue > 0
          ) {
            item.discountInRupees = Number(discountValue);
          } else {
            item.discountInRupees = 0;
          }

          return item;
        });
      };

      const calculateTax = (items: any[]) =>
        items.reduce(
          (sum, item) => sum + Number(item?.taxAfterDiscount || 0),
          0
        );

      const resetServiceDiscounts = (items: any[]) => {
        return items.map((item) => {
          item.serviceWiseAmount = 0;
          if (item?.discountInfo?.discount) item.discountInfo.discount = 0;
          if (item?.discountInfo?.discountRule)
            item.discountInfo.discountRule = 0;
          return item;
        });
      };

      const calculateCheckoutAmount = () => {
        const total = tableItemData.reduce(
          (sum, item) => sum + Number(item?.totalAfterDiscount || 0),
          0
        );

        if (
          apiSchemaData?.discountInfo?.discountStatus ===
          DiscountStatus?.approved
        ) {
          return (
            Number(truncateToFixed(Number(apiSchemaData?.customerToPay), 2)) *
            100
          );
        }

        return Number(truncateToFixed(total, 2)) * 100;
      };
      // debugger;
      const redirectToRazorpay = (checkoutId: string, key: string) => {
        // debugger;
        const link = checkoutService.connectRazorpaygateway(
          checkoutId,
          apiSchemaData?.customerInfo?.phone,
          apiSchemaData?.customerInfo?.email,
          apiSchemaData?.customerInfo?.appUserId,
          apiSchemaData?.customerInfo?.appUserId,
          "",
          key
        );
        router.push(link);
      };

      const handleCheckout = async (orderId: string) => {
        paymentOrderCreate.orderRefId = orderId;
        paymentOrderCreate.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}`;
        paymentOrderCreate.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}&print=no`;

        paymentOrderCreate.checkoutAmount = calculateCheckoutAmount();

        const checkoutRes =
          await checkoutService.paymentCheckoutCreate(
            paymentOrderCreate
          );

        if (checkoutRes?.data?.status !== "Success") return;

        const checkoutId = checkoutRes?.data?.checkoutId;
        apiSchemaData.checkoutId = checkoutId;

        await ordersService.updateCheckoutIdByOrderId(
          orderId,
          checkoutId
        );
        // debugger;
        const key =
          checkoutRes?.data?.data?.transactionKey ||
          checkoutRes?.data?.data?.checkoutId ||
          checkoutId;

        redirectToRazorpay(checkoutId, key);
      };

      // =====================================================
      //  COMMON PREPROCESS
      // =====================================================
      let items = calculateDiscounts([...tableItemData]);

      if (!apiSchemaData?.discountInfo?.planCategory) {
        items = resetServiceDiscounts(items);
      }

      apiSchemaData.lineItems = items;
      apiSchemaData.taxAfterDiscount = calculateTax(items);

      setApiSchemaData({ ...apiSchemaData });

      // =====================================================
      // FLOW HANDLING
      // =====================================================

      // -------- VISIT / LEAD --------
      if (router?.query?.visitId || router?.query?.leadId) {
        apiSchemaData.openInfo.openedAt = openDate;
        apiSchemaData.status = MedexOrderStatus.OPEN;
        apiSchemaData.orderType = MedexOrderType.RETAIL;

        const res = await ordersService.createOrdersData(apiSchemaData);
        const orderId = res?.data?.orderId;

        // Lead conversion
        if (router?.query?.leadId) {
          await leadsService.convertLead(
            { orderId, orderCreatedAt: openDate },
            router.query?.leadId
          );
        }

        await handleCheckout(orderId);
        return;
      }

      // -------- EXISTING ORDER --------
      if (
        apiSchemaData?.status === MedexOrderStatus.OPEN &&
        apiSchemaData?.checkoutId
      ) {
        paymentOrderCreate.checkoutAmount = calculateCheckoutAmount();

        await ordersService.createOrdersData({ ...apiSchemaData });

        const objcheckout = await checkoutService.updateCheckOutByCheckoutId(
          apiSchemaData.checkoutId,
          { checkout: paymentOrderCreate }
        );

        redirectToRazorpay(
          apiSchemaData.checkoutId,
          objcheckout?.data?.data?.transactionKey
        );
        return;
      }

      // -------- DEFAULT FLOW --------
      let checkoutAmount = calculateCheckoutAmount();

      if (apiSchemaData?.valueTransferOrderId) {
        checkoutAmount = apiSchemaData?.customerToPay * 100;
      }

      paymentOrderCreate.checkoutAmount = checkoutAmount;

      const res = await ordersService.createOrdersData(apiSchemaData);
      const orderId = res?.data?.orderId;

      if (!apiSchemaData?.checkoutId) {
        await handleCheckout(orderId);
      } else {
        const objCheckout = await checkoutService.updateCheckOutByCheckoutId(
          apiSchemaData.checkoutId,
          { checkout: paymentOrderCreate }
        );
        // debugger;
        redirectToRazorpay(
          apiSchemaData.checkoutId,
          objCheckout?.data?.data?.transactionKey
        );
      }
    } catch (err) {
      console.error("createPaymentOrder error:", err);
    }
  };

  // commented below function for optimization as we are creating order with open status and then updating it instead of creating order with new status and then updating it to open status
  // const createPaymentOrder = async () => {
  //   // debugger;
  //   // console.log(partialAmount,apiSchemaData?.totalAfterDiscount,"apiSchemaData?.totalAfterDiscountapiSchemaData?.totalAfterDiscount")
  //   let openDate = moment(new Date()).unix();
  //   apiSchemaData.lineItems = tableItemData;
  //   if (router?.query?.visitId) {
  //     apiSchemaData.openInfo.openedAt = openDate;
  //     apiSchemaData.status = MedexOrderStatus.OPEN;
  //     apiSchemaData.orderType = MedexOrderType.RETAIL;
  //     const tempTableItemData = tableItemData;

  //     tempTableItemData?.map((lineItemsData: any, idx: any) => {
  //       if (
  //         lineItemsData?.discountInfo?.discountType ===
  //         DiscountType.PERCENTAGE &&
  //         (Number(lineItemsData?.discountInfo?.discount) > 0 || Number(lineItemsData?.discountInfo?.discountValue) > 0)
  //       ) {
  //         let tempDiscountInRupees =
  //           (lineItemsData?.price *
  //             lineItemsData?.quantity *
  //             Number(lineItemsData?.discountInfo?.discount ? lineItemsData?.discountInfo?.discount : lineItemsData?.discountInfo?.discountValue ? lineItemsData?.discountInfo?.discountValue : 0)) /
  //           100;
  //         lineItemsData.discountInRupees = returnNumberInDecimal(
  //           Number(tempDiscountInRupees)
  //         );
  //       } else if (
  //         lineItemsData?.discountInfo?.discountType === DiscountType.RUPEE &&
  //         (Number(lineItemsData?.discountInfo?.discount) > 0 || Number(lineItemsData?.discountInfo?.discountValue) > 0)
  //       ) {
  //         lineItemsData.discountInRupees = Number(
  //           lineItemsData?.discountInfo?.discount ? lineItemsData?.discountInfo?.discount : lineItemsData?.discountInfo?.discountValue ? lineItemsData?.discountInfo?.discountValue : 0
  //         );
  //       } else {
  //         lineItemsData.discountInRupees = 0;
  //       }
  //     });
  //     // debugger;
  //     apiSchemaData.lineItems = tempTableItemData;
  //     for (const itemData of tempTableItemData) {
  //       apiSchemaData.taxAfterDiscount = Number(apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0) + Number(itemData?.taxAfterDiscount ? itemData?.taxAfterDiscount : 0)
  //     }
  //     if (apiSchemaData?.discountInfo?.planCategory === null || !apiSchemaData?.discountInfo?.planCategory) {
  //       for (const itemData of tempTableItemData) {
  //         itemData.serviceWiseAmount = 0;
  //         if (itemData?.discountInfo?.discount) {
  //           itemData.discountInfo.discount = 0;
  //         }
  //         if (itemData?.discountInfo?.discountRule) {
  //           itemData.discountInfo.discountRule = 0;
  //         }
  //       }
  //       apiSchemaData.lineItems = tempTableItemData;
  //     }

  //     setApiSchemaData({ ...apiSchemaData });

  //     await ordersService.createOrdersData(apiSchemaData).then((res) => {
  //       let orderId = res?.data?.orderId;
  //       paymentOrderCreate.orderRefId = orderId;
  //       paymentOrderCreate.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}`;
  //       paymentOrderCreate.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}&print=no`;
  //       let objCheckOutAmount: number = (tableItemData?.reduce(function (
  //         accumulator: any,
  //         item: any
  //       ) {
  //         // debugger;
  //         return Number(accumulator) + Number(item?.totalAfterDiscount);
  //       },
  //         0));
  //       paymentOrderCreate.checkoutAmount = apiSchemaData?.discountInfo?.discountStatus === DiscountStatus?.approved ? Number(truncateToFixed(Number(apiSchemaData?.customerToPay), 2)) * 100 :
  //         Number(truncateToFixed(objCheckOutAmount * 100, 2));

  //       if (!apiSchemaData?.checkoutId) {
  //         checkoutService
  //           .paymentCheckoutCreate(paymentOrderCreate)
  //           .then((res) => {
  //             if (res?.data?.status === "Success") {
  //               apiSchemaData.checkoutId = res?.data?.checkoutId;
  //               //  router.reload(`window.location/?orderId=${apiSchemaData?.orderId}`);
  //               ordersService
  //                 .updateCheckoutIdByOrderId(orderId, apiSchemaData.checkoutId)
  //                 .then((result) => {
  //                   if (result?.data?.status === "Success") {

  //                     let razorpayLink = checkoutService.connectRazorpaygateway(
  //                       apiSchemaData?.checkoutId,
  //                       apiSchemaData?.customerInfo?.phone,
  //                       apiSchemaData?.customerInfo?.email,
  //                       apiSchemaData?.customerInfo?.appUserId,
  //                       apiSchemaData?.customerInfo?.appUserId,
  //                       "",
  //                       res?.data?.data?.checkoutId ? res?.data?.data?.checkoutId : res?.data?.checkoutId
  //                     );
  //                     router.push(razorpayLink);
  //                   }
  //                 })
  //                 .catch((err) => {
  //                   // console.log(err);
  //                 });
  //             }
  //           });
  //       } else {
  //         // debugger;
  //         checkoutService
  //           .paymentCheckoutCreate(paymentOrderCreate)
  //           .then((res) => {
  //             if (res?.data?.status === "Success") {
  //               // debugger;
  //               apiSchemaData.checkoutId = res?.data?.checkoutId;
  //               ordersService
  //                 .updateCheckoutIdByOrderId(orderId, apiSchemaData.checkoutId)
  //                 .then((result) => {
  //                   if (result?.data?.status === "Success") {
  //                     // debugger
  //                     //apiSchemaData.checkoutId = res?.data?.checkoutId;
  //                     let razorpayLink = checkoutService.connectRazorpaygateway(
  //                       apiSchemaData?.checkoutId,
  //                       apiSchemaData?.customerInfo?.phone,
  //                       apiSchemaData?.customerInfo?.email,
  //                       apiSchemaData?.customerInfo?.appUserId,
  //                       apiSchemaData?.customerInfo?.appUserId,
  //                       "",
  //                       res?.data?.data?.transactionKey
  //                     );
  //                     router.push(razorpayLink);
  //                   }
  //                 })
  //                 .catch((err) => {
  //                   // console.log(err);
  //                 });
  //             }
  //           });
  //       }
  //     });
  //   } else if (router?.query?.leadId) {
  //     apiSchemaData.openInfo.openedAt = openDate;
  //     apiSchemaData.status = MedexOrderStatus.OPEN;
  //     apiSchemaData.orderType = MedexOrderType.RETAIL;
  //     apiSchemaData.lineItems = tableItemData;
  //     for (const itemData of tempTableItemData) {
  //       apiSchemaData.taxAfterDiscount = Number(apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0) + Number(itemData?.taxAfterDiscount ? itemData?.taxAfterDiscount : 0)
  //     }
  //     setApiSchemaData(apiSchemaData);
  //     await ordersService.createOrdersData(apiSchemaData).then((res) => {
  //       let orderId = res?.data?.orderId;
  //       const convertOrder = {
  //         orderId: orderId,
  //         orderCreatedAt: openDate,
  //       };
  //       leadsService.convertLead(convertOrder, router.query?.leadId);
  //       paymentOrderCreate.orderRefId = orderId;
  //       (paymentOrderCreate.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}`),
  //         (paymentOrderCreate.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}`),
  //         paymentOrderCreate.checkoutAmount = apiSchemaData?.discountInfo?.discountStatus === DiscountStatus?.approved ? apiSchemaData?.customerToPay * 100 :
  //           Number((tableItemData?.reduce(function (
  //             accumulator: any,
  //             item: any
  //           ) {
  //             return Number(accumulator) + Number(item?.totalAfterDiscount * 100);
  //           },
  //             0))?.toFixed(2));

  //       if (!apiSchemaData?.checkoutId) {
  //         checkoutService
  //           .paymentCheckoutCreate(paymentOrderCreate)
  //           .then((res) => {
  //             if (res?.data?.status === "Success") {
  //               apiSchemaData.checkoutId = res?.data?.checkoutId;
  //               //  router.reload(`window.location/?orderId=${apiSchemaData?.orderId}`);
  //               ordersService
  //                 .updateCheckoutIdByOrderId(orderId, apiSchemaData.checkoutId)
  //                 .then((result) => {
  //                   if (result?.data?.status === "Success") {
  //                     // debugger
  //                     //apiSchemaData.checkoutId = res?.data?.checkoutId;
  //                     let razorpayLink = checkoutService.connectRazorpaygateway(
  //                       apiSchemaData?.checkoutId,
  //                       apiSchemaData?.customerInfo?.phone,
  //                       apiSchemaData?.customerInfo?.email,
  //                       apiSchemaData?.customerInfo?.appUserId,
  //                       apiSchemaData?.customerInfo?.appUserId,
  //                       "",
  //                       res?.data?.data?.checkoutId ? res?.data?.data?.checkoutId : res?.data?.checkoutId
  //                     );
  //                     router.push(razorpayLink);
  //                   }
  //                 })
  //                 .catch((err) => {
  //                   // console.log(err);
  //                 });
  //             }
  //           });
  //       } else {
  //         checkoutService
  //           .paymentCheckoutCreate(paymentOrderCreate)
  //           .then((res) => {
  //             if (res?.data?.status === "Success") {
  //               apiSchemaData.checkoutId = res?.data?.checkoutId;

  //               ordersService
  //                 .updateCheckoutIdByOrderId(orderId, apiSchemaData.checkoutId)
  //                 .then((result) => {
  //                   if (result?.data?.status === "Success") {
  //                     // debugger
  //                     //apiSchemaData.checkoutId = res?.data?.checkoutId;
  //                     let razorpayLink = checkoutService.connectRazorpaygateway(
  //                       apiSchemaData?.checkoutId,
  //                       apiSchemaData?.customerInfo?.phone,
  //                       apiSchemaData?.customerInfo?.email,
  //                       apiSchemaData?.customerInfo?.appUserId,
  //                       apiSchemaData?.customerInfo?.appUserId,
  //                       "",
  //                       res?.data?.data?.checkoutId ? res?.data?.data?.checkoutId : res?.data?.checkoutId
  //                     );
  //                     router.push(razorpayLink);
  //                   }
  //                 })
  //                 .catch((err) => {
  //                   // console.log(err);
  //                 });
  //             }
  //           });
  //       }
  //     });
  //   }
  //   else if (
  //     apiSchemaData?.status === MedexOrderStatus.OPEN &&
  //     apiSchemaData?.checkoutId
  //   ) {
  //     // debugger;
  //     apiSchemaData.lineItems = tableItemData;
  //     for (const itemData of tableItemData) {
  //       apiSchemaData.taxAfterDiscount = Number(apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0) + Number(itemData?.taxAfterDiscount ? itemData?.taxAfterDiscount : 0)
  //     }
  //     if (apiSchemaData?.discountInfo?.planCategory === null || !apiSchemaData?.discountInfo?.planCategory) {
  //       for (const itemData of tableItemData) {
  //         itemData.serviceWiseAmount = 0;
  //         if (itemData?.discountInfo?.discount) {
  //           itemData.discountInfo.discount = 0;
  //         }
  //         if (itemData?.discountInfo?.discountRule) {
  //           itemData.discountInfo.discountRule = 0;
  //         }
  //       }
  //       apiSchemaData.lineItems = tableItemData;
  //     }
  //     paymentOrderCreate.checkoutAmount = apiSchemaData?.discountInfo?.discountStatus === DiscountStatus?.approved ? Number(truncateToFixed(Number(apiSchemaData?.customerToPay), 2)) * 100 :
  //       Number(truncateToFixed(Number((tableItemData?.reduce(function (
  //         accumulator: any,
  //         item: any
  //       ) {
  //         return Number(accumulator) + Number(item?.totalAfterDiscount);
  //       },
  //         0))), 2)) * 100;

  //     let checkout = paymentOrderCreate;

  //     await ordersService.createOrdersData({ ...apiSchemaData }).then((result) => {
  //       if (result?.data?.status === "Success") {
  //         checkoutService
  //           .updateCheckOutByCheckoutId(apiSchemaData?.checkoutId, {
  //             checkout,
  //           })
  //           .then((res) => {
  //             if (res?.data?.status === "Success") {
  //               //apiSchemaData.checkoutId = res?.data?.checkoutId;
  //               let razorpayLink = checkoutService.connectRazorpaygateway(
  //                 apiSchemaData?.checkoutId,
  //                 apiSchemaData?.customerInfo?.phone,
  //                 apiSchemaData?.customerInfo?.email,
  //                 apiSchemaData?.customerInfo?.appUserId,
  //                 apiSchemaData?.customerInfo?.appUserId,
  //                 "",
  //                 res?.data?.data?.transactionKey
  //               );
  //               router.push(razorpayLink);
  //             }
  //           })
  //           .catch((err) => {
  //             // console.log(err);
  //           });
  //       }
  //     });
  //   } else {
  //     // debugger;
  //     apiSchemaData.lineItems = tableItemData;
  //     for (const itemData of tableItemData) {
  //       apiSchemaData.taxAfterDiscount = Number(apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0) + Number(itemData?.taxAfterDiscount ? itemData?.taxAfterDiscount : 0)
  //     }
  //     let checkoutAmount = apiSchemaData?.discountInfo?.discountStatus === DiscountStatus?.approved ? Number(truncateToFixed(Number(apiSchemaData?.customerToPay), 2)) * 100 :
  //       Number(truncateToFixed(Number((tableItemData?.reduce(function (
  //         accumulator: any,
  //         item: any
  //       ) {
  //         return Number(accumulator) + Number(item?.totalAfterDiscount);
  //       },
  //         0)) * 100), 2)) //apiSchemaData?.customerToPay * 100;

  //     if (apiSchemaData?.valueTransferOrderId) {
  //       //sample like 2000-1650-450 =-100
  //       checkoutAmount = apiSchemaData?.customerToPay * 100; //Number(apiSchemaData?.amountPaid) - Number(apiSchemaData?.valueTransferRefundedAmount ? apiSchemaData?.valueTransferRefundedAmount : 0) - Number(apiSchemaData?.totalAfterDiscount) < 0 ? -(Number(apiSchemaData?.amountPaid) - Number(apiSchemaData?.valueTransferRefundedAmount ? apiSchemaData?.valueTransferRefundedAmount : 0) - Number(apiSchemaData?.totalAfterDiscount)) * 100 : 0
  //     }
  //     paymentOrderCreate.checkoutAmount = checkoutAmount;
  //     // console.log(apiSchemaData, "apiSchemaDataapiSchemaData")

  //     await ordersService.createOrdersData(apiSchemaData).then((res) => {
  //       let checkout = paymentOrderCreate;
  //       if (!apiSchemaData?.checkoutId) {
  //         checkoutService
  //           .paymentCheckoutCreate(paymentOrderCreate)
  //           .then((res) => {
  //             if (res?.data?.status === "Success") {
  //               // debugger
  //               apiSchemaData.checkoutId = res?.data?.checkoutId;
  //               // router.reload(`window.location/?orderId=${apiSchemaData?.orderId}`);
  //               ordersService
  //                 .updateCheckoutIdByOrderId(
  //                   apiSchemaData?.orderId,
  //                   apiSchemaData?.checkoutId
  //                 )
  //                 .then((result) => {
  //                   if (result?.data?.status === "Success") {
  //                     //apiSchemaData.checkoutId = res?.data?.checkoutId;
  //                     // debugger
  //                     let razorpayLink = checkoutService.connectRazorpaygateway(
  //                       apiSchemaData?.checkoutId,
  //                       apiSchemaData?.customerInfo?.phone,
  //                       apiSchemaData?.customerInfo?.email,
  //                       apiSchemaData?.customerInfo?.appUserId,
  //                       apiSchemaData?.customerInfo?.appUserId,
  //                       "",
  //                       res?.data?.data?.checkoutId ? res?.data?.data?.checkoutId : res?.data?.checkoutId
  //                     );
  //                     router.push(razorpayLink);
  //                   }
  //                 })
  //                 .catch((err) => {
  //                   // console.log(err);
  //                 });
  //             }
  //           });
  //       } else
  //         checkoutService
  //           .updateCheckOutByCheckoutId(apiSchemaData?.checkoutId, {
  //             checkout,
  //           })
  //           .then((res) => {
  //             if (res?.data?.status === "Success") {
  //               // debugger
  //               //apiSchemaData.checkoutId = res?.data?.checkoutId;
  //               let razorpayLink = checkoutService.connectRazorpaygateway(
  //                 apiSchemaData?.checkoutId,
  //                 apiSchemaData?.customerInfo?.phone,
  //                 apiSchemaData?.customerInfo?.email,
  //                 apiSchemaData?.customerInfo?.appUserId,
  //                 apiSchemaData?.customerInfo?.appUserId,
  //                 "",
  //                 res?.data?.data?.transactionKey
  //               );
  //               router.push(razorpayLink);
  //             }
  //           });
  //     });
  //   }
  // };

  //=====================================update order ===================


  const updateOrderDetails = async () => {
    if (apiSchemaData && apiSchemaData?.orderId) {
      const medexOrder = await ordersService
        .getOrderByOrderId(
          apiSchemaData?.orderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        )

      if (medexOrder?.data?.order?.metaInfo?.updatedAt !== apiSchemaData?.metaInfo?.updatedAt) {
        setTitleDatavalue("Please Refresh Page");
        setOpen(true)
        return;
      }
    }

    apiSchemaData.remarks = remarks;
    if (apiSchemaData?.status === MedexOrderStatus.NEW) {
      apiSchemaData.status = MedexOrderStatus.OPEN;
    }

    if (
      apiSchemaData?.discountInfo?.discountStatus === DiscountStatus.pending
    ) {
      apiSchemaData.status = MedexOrderStatus.DISCOUNT_PENDING;
    }

    if (
      apiSchemaData?.status === MedexOrderStatus.OPEN || apiSchemaData?.status === MedexOrderStatus.NEW ||
      apiSchemaData?.status === MedexOrderStatus.DISCOUNT_PENDING ||
      apiSchemaData?.status === MedexOrderStatus.PENDING
    ) {
      if (router?.query?.visitId) {
        CreateOrdersData();
        if (!estimateRoutingStatus) {
          setTitleDatavalue("Created Successfully");

          setOpen(true);
        }
      } else {
        updateOpenOrder();
        // if (
        //   apiSchemaData?.discountInfo?.planId &&
        //   apiSchemaData?.discountInfo?.isApprovalRequired
        //   //&&  apiSchemaData?.discountInfo?.discountStatus===MedexOrderStatus.DISCOUNT_PENDING
        // ) {
        //   getApprovalAuthorityForDiscount(apiSchemaData?.orderId);
        // }
        if (!estimateRoutingStatus) {
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
        }
      }

    }
    if (apiSchemaData?.status === MedexOrderStatus.CANCELLED) {
      UpdateOrdersData();
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      // router.push("./openBill");
    }

    if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
      // createPaymentOrder();
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      CreateOrdersData();
    }
  };

  const updateHandler = async () => {
    apiSchemaData.remarks = remarks;
    apiSchemaData.lineItems = tableItemData;
    // console.log(apiSchemaData, "discount Info updated")
    if (
      apiSchemaData?.status == MedexOrderStatus.CANCELLED &&
      cancelReason == ""
    ) {
      setAlertMessageStatus(true);
      setAlertMessage("Please say the reason for cancel");
      return;
    }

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
    if (apiSchemaData?.referralInfo?.referralTypeId !== "Self" && apiSchemaData?.referralInfo?.referralTypeId !== "") {
      if (apiSchemaData?.referralInfo?.referralName?.length === 0 || apiSchemaData?.referralInfo?.referralName === null) {
        setAlertMessage('Please Enter Referral Name');
        setAlertMessageStatus(true);
        setLoading(false);
        return;
      }
    }
    updateOrderDetails();
  };
  const EstimateHandler = async () => {
    await updateHandler();
    estimateRoutingStatus = true;
    //alert('hi');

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

    // alert(estimateOrderId+''+apiSchemaData.orderId);
  };

  const partialPayHandler = async () => {
    if (!tableItemData.length) {
      setAlertMessageStatus(true);
      setAlertMessage("Please add services against the order ...!");
    } else {
      setLoading(true);

      createPaymentOrder();
    }
  };
  const partialAmountChange = async (e: any) => {
    if (e.target.value > apiSchemaData?.customerToPay) {
      setAlertMessageStatus(true);
      setAlertMessage("You are paying more than net amount to pay!!!");
      e.target.value = apiSchemaData?.totalAfterDiscount;
      setpartialAmount(apiSchemaData?.totalAfterDiscount);
    } else {
      setpartialAmount(apiSchemaData?.totalAfterDiscount);
    }
  };

  // pit-fall
  const [creditNoteId, setCreditNoteId] = useState<any>();
  const getCreditNoteByPatientId = async () => {
    if (router?.query?.orderId) {
      const creditnote = await creditNoteService.creditnoteByOrderId(
        router?.query?.orderId,
        localStorage.getItem('exchangeToken')
      );

      creditnote?.data?.CreditNote?.map((creditNoteData: any) => {
        if (router?.query?.orderId === creditNoteData?.orderId) {
          setCreditNoteId(creditNoteData?.creditNoteId);
        }
        creditNoteID = creditNoteData?.creditNoteId;
        //setCreditNotePopup(true);
      });
    }
  };

  const canceRefund = () => {
    setCreditNoteModelPopup(true);
  };
  console.log(apiSchemaData?.discountInfo, "ApiData?.discountInfo?.planCategory --111")
  useEffect(() => {

    getData();

  }, [
    router?.query?.leadId,
    router?.query?.orderId,
    queryId,
    getScopes?.length
  ]);

  useEffect(() => {
    (async () => {
      if (
        router?.query?.print === "yes" &&
        apiSchemaData?.status == MedexOrderStatus?.PENDING
      ) {
        window.open(`/print/checkoutPrint?orderId=${objOrderId}`),
          localStorage.setItem("orderIdForPayments", objOrderId),
          router.replace({
            query: `orderId=${objOrderId}`,
          });
      }
    })();

  }, [apiSchemaData?.status]);


  useEffect(() => {
    if (router?.query?.visitId && orderId) {
      router.push(
        `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}`
      );
      router.query.orderId = orderId;
      router.query.visitId = null;
    }


  }, [orderId]);



  const approveDiscount = () => {
    apiSchemaData.discountInfo.discountStatus = DiscountStatus.approved;
    setApiSchemaData({ ...apiSchemaData });
    updateHandler();

    Router.push({
      pathname: "../billing/pendingDiscountOrders",
    });
  };


  const rejectDiscount = () => {
    let tempApiSchemaData = { ...apiSchemaData };
    tempApiSchemaData.discountInfo.discount = 0;
    tempApiSchemaData.discountInfo.discountStatus = DiscountStatus.rejected;
    tempApiSchemaData.totalAfterDiscount = tempApiSchemaData?.totalAmount;
    tempApiSchemaData.discountInfo.discountInfo.discountValue = 0;

    tempApiSchemaData?.lineItems?.map((item: any) => {
      (item.priceAfterDiscount = item?.price),
        (item.totalAfterDiscount = item?.netValue),
        (item.taxAfterDiscount = item?.taxAmount),
        (item.discount = 0);
    });
    setApiSchemaData({ ...tempApiSchemaData });

    updateHandler();
    Router.push({
      pathname: "../billing/pendingDiscountOrders",
    });
  };

  const getApprovalAuthorityForDiscount = async (orderId: any) => {
    // console.log("apiSchemaData getApprovalAuthorityForDiscount", apiSchemaData)
    if (
      apiSchemaData?.discountInfo?.planCategory ==
      DiscountApplyingAs.DiscretionaryDiscount
    ) {
      // console.log("getApprovalAuthorityForDiscount")
      const tempAuthorityApprover = {
        email: authorityApproverForDiscretionary,
      };
      await iamService
        .getApprovalAuthorityList(
          apiSchemaData?.facilityInfo?.facilityId,
          ApprovalType.DISCRETIONARY_DISCOUNT,
          apiSchemaData?.discountInfo?.discountInfo?.discountValue
        )
        .then((res) => {
          res.data.list.hierarchyList[0].status = ApprovalStatus.PENDING;
          createApprovalLog(
            orderId,
            res?.data?.list,
            authorityApproverForDiscretionary
          );
        });
    } else {

      let approvalLog = {
        sourceId: apiSchemaFormat.orderId,
        approvalType: ApprovalType?.DISCOUNT_APPROVAL,
        facilityId: apiSchemaData?.facilityInfo?.facilityId,
        sourceInfo: apiSchemaData
      };
      await ordersService
        .createApprovallog({ approvalLog })
        .then((res) => {
          // console.log(res, `createApprovallog`)
          setTitleDatavalue(res?.data?.approvalHierarchyLog?.message);
          setOpen(true);
        });

    }
    router.push(`./retailBill?orderId=${orderId}`);
  };

  const createApprovalLog = async (
    orderId: any,
    approvalsList: any,
    currentAuthorityApprover: any
  ) => {
    let approvalLogBody = {
      clientId: apiSchemaData?.clientId,
      status: ApprovalStatus.PENDING,
      approvalType: approvalsList?.approvalType,
      sourceId: orderId,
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
    // sendingOrderIdToTemplateHandler(
    //   currentAuthorityApprover?.email,
    //   approvalsList,
    //   approvalHierarchyId,
    //   orderId
    // );
  };

  const saveOrderAsDraft = async () => {
    try {
      apiSchemaData.remarks = remarks;

      const visitId =
        router?.query?.visitId || apiSchemaData?.visitId;

      const medexOrderRes = await ordersService.getOrderByVisitId(
        visitId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        apiSchemaData?.orderDisplayId
      );

      const latestOrder = medexOrderRes?.data?.order;

      //  Sync latest visit + checkout
      setApiSchemaData((prev: any) => ({
        ...prev,
        visitId: latestOrder?.visitId,
        checkoutId: latestOrder?.checkoutId,
      }));

      //  Conflict check
      if (
        latestOrder &&
        latestOrder?.metaInfo?.updatedAt !==
        apiSchemaData?.metaInfo?.updatedAt
      ) {
        setTitleDatavalue("Please Refresh Page");
        setOpen(true);

        router.push({
          pathname: "/billing/retailBill",
          query: {
            orderId: latestOrder?.orderId || apiSchemaData?.orderId,
          },
        });
        return;
      }

      // =====================================================
      //  Helpers
      // =====================================================

      const calculateDiscounts = (items: any[]) =>
        items.map((item) => {
          const discountValue =
            item?.discountInfo?.discount ||
            item?.discountInfo?.discountValue ||
            0;

          if (
            item?.discountInfo?.discountType ===
            DiscountType.PERCENTAGE &&
            discountValue > 0 &&
            !isDiscountCleared
          ) {
            item.discountInRupees = returnNumberInDecimal(
              (item.price * item.quantity * discountValue) / 100
            );
          } else if (
            item?.discountInfo?.discountType ===
            DiscountType.RUPEE &&
            discountValue > 0
          ) {
            item.discountInRupees = Number(discountValue);
          } else {
            item.discountInRupees = 0;
          }

          return item;
        });

      const resetServiceDiscounts = (items: any[]) =>
        items.map((item) => {
          item.serviceWiseAmount = 0;
          if (item?.discountInfo?.discount)
            item.discountInfo.discount = 0;
          if (item?.discountInfo?.discountRule)
            item.discountInfo.discountRule = 0;
          return item;
        });

      const calculateTax = (items: any[]) =>
        items.reduce(
          (sum, item) =>
            sum + Number(item?.taxAfterDiscount || 0),
          0
        );

      // =====================================================
      //  Prepare Data
      // =====================================================

      let items = calculateDiscounts([...tableItemData]);

      if (!apiSchemaData?.discountInfo?.planCategory) {
        items = resetServiceDiscounts(items);
      }

      const openDate = moment().unix();

      Object.assign(apiSchemaData, {
        openInfo: { ...apiSchemaData.openInfo, openedAt: openDate },
        orderType: MedexOrderType.RETAIL,
        status: MedexOrderStatus.OPEN,
        lineItems: items,
        taxAfterDiscount: calculateTax(items),
      });

      // =====================================================
      //  Discount Plan Handling
      // =====================================================

      const isValidDiscountPlan =
        [
          DiscountApplyingAs.DiscretionaryDiscount,
          DiscountApplyingAs.ServiceWise_Discount,
        ].includes(apiSchemaData?.discountInfo?.planCategory) &&
        !isDiscountCleared &&
        [MedexOrderStatus.NEW, MedexOrderStatus.OPEN].includes(
          apiSchemaData.status
        );

      if (isValidDiscountPlan) {
        Object.assign(apiSchemaData.discountInfo, {
          discountMode: serviceWiseDiscount?.discountMode,
          approverInfo: discountApprover,
        });

        apiSchemaData.customerToPay =
          apiSchemaData.totalAfterDiscount;
        apiSchemaData.dueAmount =
          apiSchemaData.totalAfterDiscount;
      }

      // =====================================================
      //  API CALL
      // =====================================================

      const res = await ordersService.createOrdersData(
        apiSchemaData
      );

      if (res?.data?.status === "Success") {
        const orderId = res?.data?.orderId;

        const updatedSchema = {
          ...apiSchemaData,
          orderId,
        };

        paymentOrderCreate.orderRefId = orderId;

        setEstimateOrderId(orderId);
        setApiSchemaData(updatedSchema);

        if (estimateRoutingStatus) {
          setShowPopupEstimate(true);
        }

        setTitleDatavalue("Created Successfully");
        setOpen(true);

        router.push({
          pathname: "/billing/retailBill",
          query: {
            orderId: apiSchemaData?.orderId || orderId,
          },
        });
      } else {
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    } catch (err) {
      console.error("saveOrderAsDraft error:", err);
      setTitleDatavalue("Something went wrong");
      setOpen(true);
    }
  };

  //below code is commented for optimization, to avoid multiple calls to backend when user click on save as draft multiple times, now we are calling update order details function which will check the order details updated or not and then decide to call update api or not
  // const saveOrderAsDraft = async () => {
  //   apiSchemaData.remarks = remarks;
  //   const medexOrder = await ordersService
  //     .getOrderByVisitId(
  //       router?.query?.visitId ? router?.query?.visitId : apiSchemaData?.visitId,
  //       loggedInUser?.decodedTokenInfo?.facility?.facilityId, apiSchemaData?.orderDisplayId
  //     );

  //   setApiSchemaData((schemaData: any) => ({ ...schemaData, visitId: medexOrder?.data?.order?.visitId, checkoutId: medexOrder?.data?.order?.checkoutId }));
  //   // console.log("medexOrdermedexOrder1111", router?.query?.visitId ? router?.query?.visitId : apiSchemaData?.visitId, medexOrder, apiSchemaData)
  //   if (medexOrder?.data?.order?.metaInfo?.updatedAt !== apiSchemaData?.metaInfo?.updatedAt && medexOrder?.data?.order !== null) {
  //     setTitleDatavalue("Please Refresh Page");
  //     setOpen(true);
  //     router.push({
  //       pathname: "/billing/retailBill",
  //       query: {
  //         orderId: medexOrder?.data?.order?.orderId
  //           ? medexOrder?.data?.order?.orderId
  //           : apiSchemaData?.orderId,
  //       },
  //     });
  //   }
  //   else {
  //     const tempTableItemData = tableItemData;
  //     tempTableItemData?.map((lineItemsData: any, idx: any) => {
  //       if (
  //         lineItemsData?.discountInfo?.discountType === DiscountType.PERCENTAGE &&
  //         (Number(lineItemsData?.discountInfo?.discount) > 0 || Number(lineItemsData?.discountInfo?.discountValue) > 0)
  //         && !isDiscountCleared
  //       ) {
  //         let tempDiscountInRupees =
  //           (lineItemsData?.price *
  //             lineItemsData?.quantity *
  //             Number(lineItemsData?.discountInfo?.discount ? lineItemsData?.discountInfo?.discount : lineItemsData?.discountInfo?.discountValue ? lineItemsData?.discountInfo?.discountValue : 0)) /
  //           100;
  //         lineItemsData.discountInRupees = returnNumberInDecimal(
  //           Number(tempDiscountInRupees)
  //         );
  //       } else if (
  //         lineItemsData?.discountInfo?.discountType === DiscountType.RUPEE &&
  //         (Number(lineItemsData?.discountInfo?.discount) > 0 || Number(lineItemsData?.discountInfo?.discountValue) > 0)
  //       ) {
  //         lineItemsData.discountInRupees = Number(
  //           lineItemsData?.discountInfo?.discount ? lineItemsData?.discountInfo?.discount : lineItemsData?.discountInfo?.discountValue ? lineItemsData?.discountInfo?.discountValue : 0
  //         );
  //       } else {
  //         lineItemsData.discountInRupees = 0;
  //       }
  //     });
  //     let openDate = moment(new Date()).unix();
  //     apiSchemaData.openInfo.openedAt = openDate;
  //     apiSchemaData.orderType = MedexOrderType.RETAIL;
  //     apiSchemaData.lineItems = tempTableItemData;
  //     apiSchemaData.status = MedexOrderStatus.OPEN;

  //     if (
  //       (apiSchemaData?.discountInfo?.planCategory ===
  //         DiscountApplyingAs.DiscretionaryDiscount || apiSchemaData?.discountInfo?.planCategory ===
  //         DiscountApplyingAs.ServiceWise_Discount) &&
  //       !isDiscountCleared &&
  //       (apiSchemaData.status == MedexOrderStatus.NEW ||
  //         apiSchemaData.status == MedexOrderStatus.OPEN)
  //     ) {
  //       apiSchemaData.discountInfo.discountMode = serviceWiseDiscount?.discountMode;
  //       apiSchemaData.discountInfo.approverInfo = discountApprover;
  //       apiSchemaData.customerToPay = apiSchemaData.totalAfterDiscount;
  //       apiSchemaData.dueAmount = apiSchemaData.totalAfterDiscount;
  //     }
  //     if (apiSchemaData?.discountInfo?.planCategory === null || !apiSchemaData?.discountInfo?.planCategory) {
  //       for (const itemData of tempTableItemData) {
  //         itemData.serviceWiseAmount = 0;
  //         if (itemData?.discountInfo?.discount) {
  //           itemData.discountInfo.discount = 0;
  //         }
  //         if (itemData?.discountInfo?.discountRule) {
  //           itemData.discountInfo.discountRule = 0;
  //         }
  //       }
  //     }
  //     for (const itemData of tempTableItemData) {
  //       apiSchemaData.taxAfterDiscount = Number(apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0) + Number(itemData?.taxAfterDiscount ? itemData?.taxAfterDiscount : 0)
  //     }


  //     await ordersService.createOrdersData(apiSchemaData).then((res) => {
  //       if (res?.data?.status == "Success") {
  //         // setOrderId(()=>res?.data?.orderId);
  //         let tempApiData = { ...apiSchemaData };
  //         tempApiData.orderId = res?.data?.orderId;
  //         paymentOrderCreate.orderRefId = res?.data?.orderId;
  //         setEstimateOrderId(res?.data?.orderId);
  //         setApiSchemaData({ ...tempApiData });
  //         if (estimateRoutingStatus) {
  //           setShowPopupEstimate(true);
  //         }
  //         setTitleDatavalue("Created Successfully");
  //         setOpen(true);

  //         router.push({
  //           pathname: "/billing/retailBill",
  //           query: {
  //             orderId: apiSchemaData?.orderId
  //               ? apiSchemaData?.orderId
  //               : res?.data?.orderId,
  //           },
  //         });
  //       } else {
  //         setTitleDatavalue("Something went wrong");
  //         setOpen(true);
  //       }
  //     });
  //   }
  // };

  const onChangeRemarksHandler = async (e: any) => {
    setRemarks(() => e?.target?.value);
    setApiSchemaData((objApi: any) => ({ ...objApi, remarks: e?.target?.value }));
  }
  const submitRemarksHandler = async (remarks: any) => {

    let objupdateRemarks = await ordersService.updateOrderRemarks(
      apiSchemaData?.orderId,
      remarks, apiSchemaData?.status
    );
    // debugger;
    if (objupdateRemarks?.data?.result?.modifiedCount === 1) {
      setTitleDatavalue("Submited Remarks Successfully");
      setOpen(true);

      router.push({
        pathname: "/billing/retailBill",
        query: {
          orderId: apiSchemaData?.orderId
        },
      });

    } else {
      setTitleDatavalue("this action is failed.Please try again once...!!!");
      setOpen(true);
    }

    // apiSchemaData.remarks = remarks;

    // ordersService.createOrdersData(apiSchemaData).then((res) => {
    //   if (res?.data?.status == "Success") {
    //     let tempApiData = { ...apiSchemaData };
    //     tempApiData.orderId = res?.data?.orderId;
    //     paymentOrderCreate.orderRefId = res?.data?.orderId;
    //     setEstimateOrderId(res?.data?.orderId);
    //     setApiSchemaData({ ...tempApiData });
    //     if (estimateRoutingStatus) {
    //       setShowPopupEstimate(true);
    //     }
    //     setTitleDatavalue("Submited Remarks Successfully");
    //     setOpen(true);

    //     router.push({
    //       pathname: "/billing/retailBill",
    //       query: {
    //         orderId: apiSchemaData?.orderId
    //           ? apiSchemaData?.orderId
    //           : res?.data?.orderId,
    //       },
    //     });
    //   } else {
    //     setTitleDatavalue("Something went wrong");
    //     setOpen(true);
    //   }
    // });
  }
  // Loader component
  const Loader = () => (
    <div>
      <p className="text-red-400">Loading...</p>
    </div>
  );

  console.log(apiSchemaData, "apiSchemaDataapiSchemaDataapiSchemaData")

  function renderHeader(data: any) {
    function routeToCustomerPage() {
      router.push(`/customer/${data?.customerInfo?.medexUID}`);
    }
    return (
      <div className="">
        <span className="">Customer Info: </span>
        <span className="font-semibold">{data?.customerInfo?.fullName} &nbsp;-&nbsp;</span>
        <Button onClick={() => routeToCustomerPage()} type="text" className="h-max p-0 m-0 text-blue-500 underline font-semibold">{data?.customerInfo?.appUserDisplayId}</Button>
      </div>
    )
  }

  function renderSponsorInfo() {
    return (
      <div className="flex items-center">
        <span>Sponsor Info: </span>
        <span className="text-md font-semibold">&nbsp;{apiSchemaData?.employerInfo?.employerName}</span>
      </div>
    )
  }

  return (
    <>
      <DailogBox
        open={open}
        setOpen={setOpen}
        titleDataValue={titleDataValue}
      />
      {alertMessageStatus && (
        <QantityPopup
          quantity={quantity}
          tableItemData={tableItemData}
          setTableItemData={setTableItemData}
          open={alertMessageStatus}
          setOpen={setAlertMessageStatus}
          message={alertMessage}
        />
      )}
      {alertMessageForDiscount && (
        <AlertMesseages
          open={alertMessageStatusForDisocunt}
          setOpen={setAlertMessageStatusForDisocunt}
          message={alertMessageForDiscount}
        />
      )}
      <DownloadPopupEstimate
        orderID={estimateOrderId}
        open={showPopupEstimate}
        setOpen={setShowPopupEstimate}
        printEstimate={printEstimate}
        setPrintEstimate={setPrintEstimate}
      />
      <CreditNotePopup
        creditNoteID={creditNoteId}
        open={creditNotePopup}
        setOpen={setCreditNotePopup}
      />
      <div className="flex flex-col bg-white shadow-md rounded-md h-max" style={{ height: "calc(100vh - 20px)" }}>
        <div className="sticky top-0 p-2 pb-2 bg-white border-b" style={{ zIndex: 7 }}>
          {
            showActionCenter && shown &&
            <Suspense fallback={<Loader />}>
              <BillActionCenter
                ApiData={apiSchemaData}
                setApiData={setApiSchemaData}
                setSendingOrderIdForTemplate={setSendingOrderIdForTemplate}
                creditNoteID={creditNoteId}
                EstimateHandler={EstimateHandler}
                updateHandler={updateHandler}
                partialAmountChange={partialAmountChange}
                canceRefund={canceRefund}
                partialPayHandler={partialPayHandler}
                hidecancel={hidecancel}
                setHideCancel={setHideCancel}
                setApiSchemaData={setApiSchemaData}
                tableItemData={tableItemData}
                setTableItemData={setTableItemData}
                discountInfo={discountInfo}
                approveDiscount={approveDiscount}
                rejectDiscount={rejectDiscount}
                checkoutHide={checkoutHide}
                orderID={apiSchemaData?.orderId}
                cancelledItems={cancelledItems}
                setCancelledItems={setCancelledItems}
                ApiOrderId={orderId}
                totalRefundedAmount={totalRefundedAmount}
                setTotalRefundedAmount={setTotalRefundedAmount}
                emailConfiguration={emailConfiguration}
                preferenceResponse={preferenceResponse}
                invoiceApiData={invoiceApiData}
                setInvoiceApiData={setInvoiceApiData}
                approvalsList={approvalsList}
                setApprovalsList={setApprovalsList}
                setApprovalHirarchyIdForDiscount={setApprovalHirarchyIdForDiscount}
                // getApprovalAuthorityForDiscount={getApprovalAuthorityForDiscount}
                dueAmountForEmail={dueAmountForEmail}
                totalAfterDiscountForEmail={totalAfterDiscountForEmail}
                refundableAmountForEmail={refundableAmountForEmail}
                amountPaidForEmail={amountPaidForEmail}
                totalAmountForEmail={totalAmountForEmail}
                authorityApproverForDiscretionary={
                  authorityApproverForDiscretionary
                }
                actionDisabled={actionDisabled}
                saveOrderAsDraft={saveOrderAsDraft}
                itemSelectedForValueTrnasfer={itemSelectedForValueTrnasfer}
                fulfillmentData={fulfillmentData}
                loading={loading}
                setLoading={setLoading}
                discountApprover={discountApprover}
                onlyRegFeeIsPresent={onlyRegFeeIsPresent}
                commanApproval={!showButtons}
                resetButtonDisable={false}
                remarks={remarks}
                setCheckOutButtonDisbale={setCheckOutButtonDisbale}
                checkOutButtonDisbale={checkOutButtonDisbale}
                setCleardiscountButtonDisbale={setCleardiscountButtonDisbale}
                cleardiscountButtonDisbale={cleardiscountButtonDisbale}
                serviceWiseDiscount={serviceWiseDiscount}
                setDiscountInfo={setDiscountInfo}
                discountInfo={discountInfo}
              />
            </Suspense>
          }

          <div
            className={`grid gap-1 ${apiSchemaData?.employerInfo?.employerId
              ? "grid-cols-1"
              : "grid-cols-1"
              }`}
          >
            {/* Customer */}
            <Collapse
              defaultActiveKey={["0"]}
              className="mt-1 customCollapse"
            >
              <Panel
                header={renderHeader(apiSchemaData)}
                key="1"
                className="bg-white"
              >
                <BillCustomerInfo customerDetails={apiSchemaData} />
              </Panel>
            </Collapse>

            {/* Sponsor (only if present) */}
            {apiSchemaData?.employerInfo?.employerId ? (
              <Collapse
                defaultActiveKey={["0"]}
                className="mb-1 customCollapse sponsorInfo"
              >
                <Panel
                  header={renderSponsorInfo()}
                  key="1"
                  className="bg-white"
                >
                  <BillSponsorInfo sponsorInfo={apiSchemaData?.employerInfo} />
                </Panel>
              </Collapse>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col p-2">
          <div className="flex gap-4 items-start">
            <Reffered
              ApiData={apiSchemaData}
              parentType={"orders"}
              setApiSchemaData={setApiSchemaData}
            />
            {apiSchemaData?.status === MedexOrderStatus.CLOSED ? (
              <GenericDocUpload
                ApiData={apiSchemaData}
                setApiSchemaData={setApiSchemaData}
              />
            ) : null}
          </div>

          <div className="flex">
            <PrescribedDoctor
              ApiData={apiSchemaData}
              setApiSchemaData={setApiSchemaData}
            />
          </div>
          {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
            apiSchemaData?.status === MedexOrderStatus.NEW || apiSchemaData?.status === "") &&
            (apiSchemaData?.discountInfo?.discountStatus !==
              DiscountStatus?.approved || apiSchemaData?.discountInfo?.discountStatus === "")
            ? (
              <BillAddItem
                searchItemFrom={SearchItemFrom.RATE_CARD}
                apiSchemaData={apiSchemaData}
                setApiSchemaData={setApiSchemaData}
                rateCardId={apiSchemaData?.rateCardInfo?.rateCardId}
                // onItemSelected={onItemSelected}
                orderType={OrderType?.RETAIL}
                itemsFromRateCard={itemsFromRateCard}
                setItemsFromRateCard={setItemsFromRateCard}
                tableItemData={tableItemData}
                setTableItemData={setTableItemData}
                discountApprover={discountApprover}
                setDiscretionaryDiscountApprovers={setDiscretionaryDiscountApprovers}
              // apiData = {apiSchemaData}
              />
            ) : null}
          {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
            apiSchemaData?.status === MedexOrderStatus.NEW || apiSchemaData?.status === "") &&
            (apiSchemaData?.discountInfo?.discountStatus !==
              DiscountStatus.approved || apiSchemaData?.discountInfo?.discountStatus === "") ? (
            <BillAddDoctors
              searchItemFrom={SearchItemFrom.RATE_CARD}
              rateCardId={apiSchemaData?.rateCardInfo?.rateCardId}
              // onItemSelected={onItemSelected}
              consultationData={consultationData}
              orderType={apiSchemaData?.orderType}
              ApiData={apiSchemaData}
              itemsFromRateCard={itemsFromRateCard}
              setItemsFromRateCard={setItemsFromRateCard}
              open={openConsultation}
              setOpen={setOpenConsultation}
              tableItemData={tableItemData}
              setTableItemData={setTableItemData}
              setApiData={setApiSchemaData}
              ApiData={apiSchemaData}
              setDiscountInfo={setDiscountInfo}
              discountInfo={discountInfo}
              discountApprover={discountApprover}
              setDiscountApprover={setDiscountApprover}
              setAuthorityApproverForDiscretionary={setAuthorityApproverForDiscretionary}
              setDiscretionaryDiscountApprovers={setDiscretionaryDiscountApprovers}
            />
          ) : null}

          <div className="py-2 flex flex-col gap-1 items-start content-center">
            <label
              htmlFor="txtRemarks"
              className="text-md font-semibold"
            >
              Remarks
            </label>

            <div className="flex flex-row items-center gap-2 w-full">
              <textarea
                id="txtRemarks"
                disabled={
                  apiSchemaData?.status === MedexOrderStatus?.OPEN ||
                    apiSchemaData?.status === MedexOrderStatus?.NEW ||
                    apiSchemaData?.status === MedexOrderStatus?.PENDING ||
                    apiSchemaData?.status === MedexOrderStatus?.SELFCREDIT ||
                    apiSchemaData?.status === MedexOrderStatus?.CLOSED
                    ? false
                    : true
                }
                style={{ resize: "none" }}
                name="txtRemarks"
                value={remarks ? remarks : apiSchemaData?.remarks}
                onChange={(e: any) => onChangeRemarksHandler(e)}
                placeholder="Enter Remarks"
                className="border pl-4 w-2/4 rounded-md border-gray-300 bg-white py-2 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
              />

              {(apiSchemaData?.status === MedexOrderStatus?.PENDING ||
                apiSchemaData?.status === MedexOrderStatus?.CLOSED || apiSchemaData?.status === MedexOrderStatus?.SELFCREDIT) && oneHubUserPreferences?.preferenceInfo?.billing?.billingPage?.config?.isEditBillRemarksEnable ? (
                <Button
                  id="submitRemarks"
                  onClick={() =>
                    submitRemarksHandler(
                      remarks ? remarks : apiSchemaData?.remarks
                    )
                  }
                  className="bg-primary-300 border-primary-300 px-4 h-8 text-white text-sm w-max font-semibold rounded-md"
                >
                  Submit Remarks
                </Button>
              ) : null}
            </div>
          </div>

          {/* <div className="py-2 flex flex-col gap-1 items-start content-center">
            <label htmlFor="txtRemarks" className="text-md font-semibold">Remarks</label>
            <textarea id="txtRemarks" disabled={apiSchemaData?.status === MedexOrderStatus?.OPEN || apiSchemaData?.status === MedexOrderStatus?.NEW || apiSchemaData?.status === MedexOrderStatus?.PENDING || apiSchemaData?.status === MedexOrderStatus?.CLOSED ? false : true} style={{ resize: 'none' }} name="txtRemarks" value={remarks ? remarks : apiSchemaData?.remarks} onChange={(e: any) => onChangeRemarksHandler(e)} placeholder="Enter Remarks" className="border pl-4 w-2/4 rounded-md mr-2 border-gray-300 bg-white py-2 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"></textarea>
            {
              apiSchemaData?.status === MedexOrderStatus?.PENDING || apiSchemaData?.status === MedexOrderStatus?.CLOSED ?
                <div className="flex flex-col items-start gap-1">
                  <label className="text-md font-semibold" htmlFor="submitRemarks">
                    &nbsp;
                  </label>
                  <Button
                    id="submitRemarks"
                    onClick={() => submitRemarksHandler(remarks ? remarks : apiSchemaData?.remarks)}
                    className="bg-primary-300 border-primary-300 px-4 h-8 text-white text-sm w-max font-semibold rounded-md"
                  >
                    Submit Remarks
                  </Button>
                </div>
                : null
            }

          </div> */}
          <ItemsList
            ApiData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
            setTableItemData={setTableItemData}
            tableItemData={tableItemData}
            setHideCancel={setHideCancel}
            hidecancel={hidecancel}
            mappedItems={mappedItems}
            setMappedItems={setMappedItems}
            isDiscountEnabled={getDiscountStatus}
            cancelledItems={cancelledItems}
            setCancelledItems={setCancelledItems}
            cancelApproval={true}
            approvalsList={approvalsList}
            setApprovalsList={setApprovalsList}
            setActionDisabled={setActionDisabled}
            actionDisabled={actionDisabled}
            setItemSelectedForValueTransfer={setItemSelectedForValueTransfer}
            // applyDiscountPlan={applyDiscountPlan}
            discountInfo={discountInfo}
            // applyDiscountForDiscretionaryDiscount={applyDiscountForDiscretionaryDiscount}
            setCheckOutButtonDisbale={setCheckOutButtonDisbale}
            setLoading={setLoading}
            setShown={setShown}
            serviceWiseDiscount={serviceWiseDiscount}
            discretionaryPercentage={discretionaryPercentage}
            setDiscretionaryPercentage={setDiscretionaryPercentage}
            discretionaryDiscountable={discretionaryDiscountable}
            setDiscretionaryDiscountable={setDiscretionaryDiscountable}
            discountApprover={discountApprover}
            setDiscountApprover={setDiscountApprover}
            setAuthorityApproverForDiscretionary={setAuthorityApproverForDiscretionary}
            discretionaryDiscountApprovers={discretionaryDiscountApprovers}
            setDiscretionaryDiscountApprovers={setDiscretionaryDiscountApprovers}
            setCleardiscountButtonDisbale={setCleardiscountButtonDisbale}
          />
          {getDiscountStatus && tableItemData?.length > 0 && apiSchemaData?.totalAmount > 0 ? (
            <ApplyDiscount
              // applyDiscount={applyDiscount}
              discountInfo={discountInfo}
              setDiscountInfo={setDiscountInfo}
              apiSchemaData={apiSchemaData}
              setApiSchemaData={setApiSchemaData}
              tableItemData={tableItemData}
              setTableItemData={setTableItemData}
              itemsFromRateCard={itemsFromRateCard}
              setItemsFromRateCard={setItemsFromRateCard}
              setAuthorityApproverForDiscretionary={setAuthorityApproverForDiscretionary}
              setIsDiscountCleared={setIsDiscountCleared}
              // applyDiscountForDiscretionaryDiscount={applyDiscountForDiscretionaryDiscount}
              isSelectedDiscretionaryDiscount={isSelectedDiscretionaryDiscount}
              setIsSelectedDiscretionaryDisocunt={setIsSelectedDiscretionaryDisocunt}
              discountApprover={discountApprover}
              setDiscountApprover={setDiscountApprover}
              setCheckOutButtonDisbale={setCheckOutButtonDisbale}
              setCleardiscountButtonDisbale={setCleardiscountButtonDisbale}
              cleardiscountButtonDisbale={cleardiscountButtonDisbale}
              setServiceWiseDiscount={setServiceWiseDiscount}
              serviceWiseDiscount={serviceWiseDiscount}
              discretionaryPercentage={discretionaryPercentage}
              setDiscretionaryPercentage={setDiscretionaryPercentage}
              discretionaryDiscountable={discretionaryDiscountable}
              setDiscretionaryDiscountable={setDiscretionaryDiscountable}
              discretionaryDiscountApprovers={discretionaryDiscountApprovers}
              setDiscretionaryDiscountApprovers={setDiscretionaryDiscountApprovers}
            />
          ) : null}

          {apiSchemaData?.postBillDiscount?.discountInfo?.discountValue > 0 ? (
            <PostBillDiscountDetails apiSchemaData={apiSchemaData} />
          ) : null}
          <BillTotal
            apiSchemaData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
            tableItemData={tableItemData}
            hidecancel={hidecancel}
            setTotalAmount={setTotalAmount}
            mappedItems={mappedItems}
            isDiscountEnabled={getDiscountStatus}
            setCheckoutHide={setCheckoutHide}
            totalRefundableAmount={totalRefundableAmount}
            setTotalRefundableAmount={setTotalRefundableAmount}
            totalRefundedAmount={totalRefundedAmount}
            totalRefundForPostBillDiscount={totalRefundForPostBillDiscount}
            setTotalRefundForPostBillDiscount={
              setTotalRefundForPostBillDiscount
            }
            setTotalRefundedAmount={setTotalRefundedAmount}
            cancelledItems={cancelledItems}
            updateHandler={updateHandler}
            isSelectedDiscretionaryDiscount={isSelectedDiscretionaryDiscount}
            setDueAmountForEmail={setDueAmountForEmail}
            dueAmountForEmail={dueAmountForEmail}
            setTotalAfterDiscountForEmail={setTotalAfterDiscountForEmail}
            setRefundableAmountForEmail={setRefundableAmountForEmail}
            setAmountPaidForEmail={setAmountPaidForEmail}
            setTotalAmountForEmail={setTotalAmountForEmail}
            getApprovalAuthorityForDiscount={getApprovalAuthorityForDiscount}
            discountInfo={discountInfo}
            setHideCancel={setHideCancel}
            setRefundAfterValueTransfer={setRefundAfterValueTransfer}
            creditNoteId={creditNoteId}
            VALUE_TRANSFER_APPROVAL_PENDING={null} // this is for applying condition for approval side,please re check it once before removing
            setCheckOutButtonDisbale={setCheckOutButtonDisbale}

          />
          {
            openConsultation === true ? <ConsultationForm
              open={openConsultation}
              setOpen={setOpenConsultation}
              consultationData={consultationData}
              onItemSelected={onItemSelected}
              ApiData={apiSchemaData}
            /> : null
          }

          {(apiSchemaData?.status === MedexOrderStatus.NEW ||
            apiSchemaData?.status === MedexOrderStatus.OPEN ||
            (apiSchemaData?.status === MedexOrderStatus.PENDING &&
              !apiSchemaData?.isComingFromValueTransfer && apiSchemaData?.orderCategory !== MedexOrderStatus?.SELFCREDIT)) ? null : (
            <TableList
              fulfillmentData={fulfillmentData}
              orderId={objOrderId}
              loading={loadingFulfilments}
              setLoading={setLoadingFulfilments}
              showUpdate={
                oneHubUserPreferences?.preferenceInfo.fullfillment
                  .fulfillmentPage.config.isUpdateFulfillmentEnable
              }
            />
          )}
        </div>
      </div>
    </>
  );
};
export default RetailBill;
