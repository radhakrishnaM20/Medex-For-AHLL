//@ts-nocheck

import { useState } from "react";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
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
  DISCOUNT_TYPES
} from "../../models/MedexOrder";
import BillAddItem, { SearchItemFrom } from "./BillAddItem";
import BillActionCenter from "./BillActionCenter";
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

const RetailBill = () => {
  const router = useRouter();
  const queryId: any = router.query?.visitId;
  let objOrderId: any = router.query.orderId;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const apiSchemaFormat = ordersSchema;
  (apiSchemaFormat.clientId = loggedInUser?.clientId),
    (apiSchemaFormat.orderId = objOrderId ? objOrderId : null),
    (apiSchemaFormat.facilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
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

  let estimateRoutingStatus = false;
  let creditNoteID;
  // let getDiscountStatus;

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);

  const getData = async () => {
    apiSchemaFormat.visitDisplayId = null;
    apiSchemaFormat.orderBillId = null;
    setTableItemData([]);
    setMappedItems([]);
    apiSchemaData.lineItems = [];
    apiSchemaData.payments = [];
    apiSchemaData.status = "";
    let amountPaid = 0;
    try {
      if (router?.query?.orderId) {
        const medexOrder = await ordersService
          .getOrderByOrderId(
            objOrderId,
            loggedInUser?.decodedTokenInfo?.facility?.facilityId
          )
          .then((res) => res?.data?.order);

        if (medexOrder?.discountInfo?.planId != ""
        ) {
          await iamService.getDiscountPlanInfo(medexOrder?.discountInfo?.planId).then((planInfo: any) => {
            setDiscountInfo(planInfo?.data?.discountPlan)
          })
        }
        else {
          setDiscountInfo([])
        }
        // setDiscountInfo({ ...medexOrder?.discountInfo });
        amountPaid = Number(medexOrder?.amountPaid);
        //localStorage.setItem("orderId", objOrderId);
        const tempDiscountInfo = medexOrder?.discountInfo;
        apiSchemaFormat.changelog = medexOrder?.changelog;
        apiSchemaFormat.orderId = objOrderId;
        apiSchemaFormat.checkoutId = medexOrder?.checkoutId;
        paymentOrderCreate.orderRefId = objOrderId;

        (apiSchemaFormat.orderBillId = medexOrder?.orderBillId),
          (apiSchemaFormat.orderDisplayId = medexOrder?.orderDisplayId),
          (apiSchemaFormat.orderId = medexOrder?.orderId);
        apiSchemaFormat.status = medexOrder?.status;
        apiSchemaFormat.customerInfo.medexUID =
          medexOrder?.customerInfo.medexUID;
        apiSchemaFormat.customerInfo.appUserId =
          medexOrder?.customerInfo?.appUserId;
        apiSchemaFormat.customerInfo.appUserDisplayId =
          medexOrder?.customerInfo?.appUserDisplayId;
        apiSchemaFormat.customerInfo.fullName =
          medexOrder?.customerInfo?.fullName;
        apiSchemaFormat.customerInfo.phone = medexOrder?.customerInfo?.phone;
        apiSchemaFormat.customerInfo.email = medexOrder?.customerInfo?.email;
        apiSchemaFormat.customerInfo.dobInEpoch =
          medexOrder?.customerInfo?.dobInEpoch;
        apiSchemaFormat.customerInfo.ahllDobInEpoch =
          medexOrder?.customerInfo?.ahllDobInEpoch;
        apiSchemaFormat.customerInfo.gender = medexOrder?.customerInfo?.gender;
        apiSchemaFormat.customerInfo.address =
          medexOrder?.customerInfo?.address;
        apiSchemaFormat.customerInfo.appUserInfo =
          medexOrder?.customerInfo?.appUserInfo;
        // apiSchemaFormat.customerInfo.appUserInfo.identificationDetails =
        // medexOrder?.customerInfo.appUserInfo.identificationDetails
        // apiSchemaFormat.customerInfo.fdeFeedback = medexOrder?.customerInfo?.fdeFeedback;

        apiSchemaFormat.rateCardInfo.rateCardId =
          medexOrder?.rateCardInfo?.rateCardId;
        apiSchemaFormat.rateCardInfo.rateCardName =
          medexOrder?.rateCardInfo?.rateCardName;

        apiSchemaFormat.referralInfo.referralId =
          medexOrder?.referralInfo?.referralId;
        apiSchemaFormat.referralInfo.referralType =
          medexOrder?.referralInfo?.referralType;
        apiSchemaFormat.referralInfo.referralTypeId =
          medexOrder?.referralInfo?.referralTypeId;
        apiSchemaFormat.referralInfo.referralName =
          medexOrder?.referralInfo?.referralName;
        apiSchemaFormat.referralInfo.clientId =
          medexOrder?.referralInfo?.clientId;
        apiSchemaFormat.referralInfo.contactInfo.phoneNumber =
          medexOrder?.referralInfo?.contactInfo?.phoneNumber;
        apiSchemaFormat.referralInfo.contactInfo.email =
          medexOrder?.referralInfo?.contactInfo?.email;
        apiSchemaFormat.referralInfo.contactInfo.address =
          medexOrder?.referralInfo?.contactInfo?.address;
        apiSchemaFormat.refundableAmount = medexOrder?.refundableAmount;
        apiSchemaFormat.refundAmount = medexOrder?.refundAmount
          ? medexOrder?.refundAmount
          : 0;
        // apiSchemaFormat.employerInfo =
        //   medexOrder?.data?.ahllVisit?.employerInfo;

        apiSchemaFormat.employerInfo.employerId =
          medexOrder?.employerInfo?.employerId;
        apiSchemaFormat.employerInfo.employerName =
          medexOrder?.employerInfo?.employerName;
        apiSchemaFormat.employerInfo.documents =
          medexOrder?.employerInfo?.documents; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
        apiSchemaFormat.employerInfo.employerAddress =
          medexOrder?.employerInfo?.employerAddress;
        apiSchemaFormat.employerInfo.employeeId =
          medexOrder?.employerInfo?.employeeId;
        // if(medexOrder?.genericDocumentsUpload?.length>0){
        //   apiSchemaData.genericDocumentsUpload.push(medexOrder?.genericDocumentsUpload);
        // }
        apiSchemaFormat.genericDocumentsUpload =
          medexOrder?.genericDocumentsUpload;
        apiSchemaFormat.agreementInfo = medexOrder?.agreementInfo;
        // apiSchemaFormat.agreementInfo.agreementId =
        //   medexOrder?.agreementInfo?.agreementId;
        // apiSchemaFormat.agreementInfo.agreementName =
        //   medexOrder?.agreementInfo?.agreementName;
        // apiSchemaFormat.agreementInfo.sponsorshipPercent =
        //   medexOrder?.agreementInfo?.sponsorshipPercent;
        apiSchemaFormat.lineItems = medexOrder?.lineItems;
        apiSchemaFormat.discountInfo = medexOrder?.discountInfo;
        apiSchemaFormat.postBillDiscount = medexOrder?.postBillDiscount;
        apiSchemaFormat.totalAmount = medexOrder?.totalAmount;
        apiSchemaFormat.dueAmount = medexOrder?.dueAmount;
        apiSchemaFormat.employerToPay = medexOrder?.employerToPay;
        apiSchemaFormat.customerToPay = medexOrder?.customerToPay;
        apiSchemaFormat.amountPaid = amountPaid;

        // apiSchemaFormat.discountInfo = tempDiscountInfo;

        apiSchemaFormat.openInfo.openedAt = medexOrder?.openInfo?.openedAt;
        apiSchemaFormat.openInfo.openedBy = medexOrder?.openInfo?.openedBy;
        apiSchemaFormat.openInfo.description =
          medexOrder?.openInfo?.description;
        apiSchemaFormat.invoiceInfo = medexOrder?.invoiceInfo;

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
        apiSchemaFormat.refundInfo = medexOrder?.refundInfo;
        apiSchemaFormat.prescribedInfo.doctorId =
          medexOrder?.prescribedInfo?.doctorId;
        apiSchemaFormat.prescribedInfo.doctorName =
          medexOrder?.prescribedInfo?.doctorName;

        apiSchemaFormat.sourceOfAwareness = medexOrder?.sourceOfAwareness;

        apiSchemaFormat.refundPatientDepositInfo =
          medexOrder?.refundPatientDepositInfo;

        apiSchemaFormat.payments = medexOrder?.payments;
        apiSchemaFormat.supportedDocuments = medexOrder?.supportedDocuments;
        apiSchemaFormat.orderType = medexOrder?.orderType;
        apiSchemaFormat.sponsorInfo = medexOrder?.sponsorInfo;
        apiSchemaFormat.isComingFromValueTransfer =
          medexOrder?.isComingFromValueTransfer
            ? medexOrder?.isComingFromValueTransfer
            : false;
        apiSchemaFormat.valueTransferredOrderId =
          medexOrder?.valueTransferredOrderId;
        if (medexOrder?.valueTransferInfo) {
          apiSchemaFormat.valueTransferInfo = medexOrder?.valueTransferInfo;
        }
        apiSchemaFormat.valueTransferOrderId =
          medexOrder?.valueTransferOrderId;
        if (medexOrder?.valueTransferOrderId) {
          apiSchemaFormat.previousOrderPaidAmount =
            medexOrder?.previousOrderPaidAmount;
        }
        if (
          !medexOrder?.valueTransferInfo &&
          apiSchemaFormat.valueTransferInfo
        ) {
          apiSchemaFormat.valueTransferInfo = {};
        }
        apiSchemaFormat.valueTransferRefundedAmount =
          medexOrder?.valueTransferRefundedAmount;
        apiSchemaFormat.totalAfterDiscount = medexOrder?.totalAfterDiscount;
        apiSchemaFormat.visitDisplayId = medexOrder?.visitDisplayId;
        apiSchemaFormat.invoiceInfo = medexOrder?.invoiceInfo;
        apiSchemaFormat.refundAmount = medexOrder?.refundAmount;
        apiSchemaFormat.valueTransferedOrderCount =
          medexOrder?.valueTransferedOrderCount;
        apiSchemaFormat.invoiceBlobUrl = medexOrder?.invoiceBlobUrl;
        setTableItemData(() => medexOrder?.lineItems);
        //apiSchemaData.push(apiSchemaFormat)
        setApiSchemaData({ ...apiSchemaFormat });
        let preferneces = getScopes?.find(
          (AllScopes: any) =>
            AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
        );
        setOneHubUserPreferences(preferneces);
        if (medexOrder?.discountInfo?.approverInfo) {
          setDiscountApprover(() => medexOrder?.discountInfo?.approverInfo);
        }
        setGetDiscountStatus(() =>
          getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType === PREFERENCE_TYPES?.BILLING
          )?.[0]?.preferenceInfo?.isDiscountEnabled &&
          medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT
        );
        setEmailConfiguration(
          getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType ===
              PREFERENCE_TYPES?.BILLAHLL_APPROVAL_AUTHORITIESING
          )?.[0]
        );
      }

      else if (router?.query?.leadId) {
        const getLead = await leadsService.getlead(router?.query?.leadId);
        const medexOrder = await usersService.getMedexUser(
          getLead?.data?.lead?.customerInfo?.medexUID
        );

        //getLead?.data?.lead?.lineItems

        if (
          medexOrder?.data?.ahllVisit?.registrationInfo &&
          medexOrder?.data?.ahllVisit?.registrationInfo
            ?.registrationFeeStatus === "PENDING_PAYMENT"
        ) {
          let lineItemsSchema = {
            aggrementInfo: {
              aggrementId: "",
              aggrementName: "",
            },
            cancelRequestRaised: "",
            cancellationInfo: {
              approvedAmount: 0,
              approverId: "",
              isApproved: "",
              processedAt: "",
              remarks: "",
            },
            discountInfo: {
              discount: 0,
              discountType: "",
              isDiscountApplicable: "",
              discountStatus: "",
            },
            group: {
              groupId: "",
              groupName: "",
            },
            inclusions: [],
            itemCode: "",
            itemDescription: "Registration",
            itemId: `regFee|${uuidv4()}`,
            itemName: "Registration_Fee",
            itemType: "Registration",
            maxCustomPrice: 0,
            netValue: Number(
              medexOrder?.data?.registrationInfo?.registrationFee
            ),
            orderId: "",
            price: Number(medexOrder?.data?.registrationInfo?.registrationFee),
            quantity: 1,
            rateCardInfo: {
              rateCardId: "",
              rateCardName: "",
            },
            remarks: "",
            sponsorshipInfo: {
              sponsorship: 0,
              sponsorshipType: "",
            },
            status: LineItemStatus.CREATED,
            statusLog: [],
            subGroup: {
              subGroupId: "",
              subGroupName: "",
            },
            targetFacilityInfo: {
              facilityId: "",
              facilityName: "",
            },
            taxAfterDiscount: 0,
            taxAmount: 0,
            taxGroupInfo: {
              taxGroupId: "",
              taxGroupName: "",
            },
            totalAfterDiscount: Number(
              medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee
            ),
            unitPrice: Number(
              medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee
            ),
          };
          tableItemData.push(lineItemsSchema);
          setTableItemData([...tableItemData]);
        }
        apiSchemaFormat.orderDisplayId = null;
        // apiSchemaData.changelog = [];
        apiSchemaFormat.customerInfo.medexUID =
          getLead?.data?.lead?.customerInfo?.medexUID;
        apiSchemaFormat.prescribedInfo.doctorId =
          apiSchemaFormat.prescribedInfo?.doctorId;
        apiSchemaFormat.prescribedInfo.doctorName =
          apiSchemaFormat.prescribedInfo?.doctorName;

        apiSchemaFormat.customerInfo.appUserId =
          getLead?.data?.lead?.customerInfo?.appUserId;

        apiSchemaFormat.customerInfo.appUserDisplayId =
          getLead?.data?.lead?.customerInfo?.appUserDisplayId;

        apiSchemaFormat.customerInfo.fullName =
          getLead?.data?.lead?.customerInfo?.fullName;
        apiSchemaFormat.customerInfo.phone =
          medexOrder?.appUserInfo?.mobileNumber;
        apiSchemaFormat.customerInfo.appUserInfo =
          medexOrder?.appUserInfo?.appUserInfo;
        apiSchemaFormat.customerInfo.email =
          getLead?.data?.lead?.customerInfo?.email;
        apiSchemaFormat.customerInfo.dobInEpoch =
          getLead?.data?.lead?.customerInfo?.dobInEpoch;
        apiSchemaFormat.customerInfo.gender =
          getLead?.data?.lead?.customerInfo?.gender;
        apiSchemaFormat.postBillDiscount = {};
        apiSchemaFormat.employerInfo.employerId =
          medexOrder?.data?.employerInfo?.employerId;
        apiSchemaFormat.employerInfo.employerName =
          medexOrder?.data?.employerInfo?.employerName;
        apiSchemaFormat.employerInfo.documents =
          medexOrder?.data?.employerInfo?.documents; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
        apiSchemaFormat.employerInfo.employerAddress =
          medexOrder?.data?.employerInfo?.employerAddress;
        apiSchemaFormat.employerInfo.employeeId =
          medexOrder?.data?.employerInfo?.employeeId;
        apiSchemaFormat.customerInfo.address =
          getLead?.data?.lead?.customerInfo?.address;
        apiSchemaFormat.rateCardInfo.rateCardId = "";
        apiSchemaFormat.rateCardInfo.rateCardName = "";
        apiSchemaFormat.referralInfo.referralId = "";

        apiSchemaFormat.referralInfo.referralType = "";
        apiSchemaFormat.referralInfo.referralName = "";
        apiSchemaFormat.referralInfo.clientId = "";
        apiSchemaFormat.referralInfo.contactInfo.address = "";
        apiSchemaFormat.referralInfo.contactInfo.email = "";
        apiSchemaFormat.referralInfo.contactInfo.phoneNumber = "";
        apiSchemaFormat.referralInfo.referralTypeId = "";

        apiSchemaFormat.employerInfo = medexOrder?.data?.employerInfo;
        let refundInfoSchema = {
          accountName: "",
          accountNo: "",
          ifsc: "",
          bankName: "",
          refundRemarks: "",
          accountType: "",
          refundMode: "",
          documents: [],
        };

        apiSchemaFormat.discountInfo = {};
        apiSchemaFormat.refundInfo = refundInfoSchema;
        apiSchemaFormat.agreementInfo.agreementId = "";
        apiSchemaFormat.agreementInfo.agreementName = "";
        apiSchemaFormat.agreementInfo.sponsorshipPercent = "";
        apiSchemaFormat.lineItems = [];
        apiSchemaFormat.totalAmount = 0;
        apiSchemaFormat.employerToPay = 0;
        apiSchemaFormat.customerToPay = 0;
        apiSchemaFormat.amountPaid = 0;
        apiSchemaFormat.totalAfterDiscount = 0;
        apiSchemaFormat.dueAmount = medexOrder?.dueAmount;
        apiSchemaFormat.totalPaidAmount = 0;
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
        apiSchemaFormat.sourceOfAwareness = ordersSchema.sourceOfAwareness;
        apiSchemaFormat.payments = [];
        apiSchemaFormat.checkoutId = null;
        apiSchemaFormat.supportedDocuments = [];
        apiSchemaFormat.orderType = MedexOrderType.RETAIL;
        apiSchemaFormat.status = MedexOrderStatus.NEW; //MedexOrderStatus.OPEN;
        apiSchemaFormat.visitDisplayId = medexOrder?.data?.visitDisplayId;
        apiSchemaFormat.invoiceInfo = null;
        apiSchemaFormat.orderBillId = null;
        apiSchemaFormat.refundPatientDepositInfo = [];
        apiSchemaFormat.valueTransferRefundedAmount = 0;
        apiSchemaFormat.refundAmount = 0;
        apiSchemaFormat.valueTransferedOrderCount = 0;
        apiSchemaFormat.valueTransferOrderId =
          medexOrder?.data?.valueTransferOrderId;
        apiSchemaFormat.valueTransferInfo = {
          lineItems: [],
          rejectInfo: {
            rejectedAt: 0,
            rejectedBy: "",
            rejectedReason: "",
            description: "",
          },
        };
        apiSchemaFormat.invoiceBlobUrl = "";
        // apiSchemaFormat.refundAmount=0;
        setApiSchemaData({ ...apiSchemaFormat });
        setDiscountInfo(() => { });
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
        const newSkuSchema: any = [];
        skuFromRateCards?.data?.rateCards?.map((item: any) => {
          item?.skus?.map((sku: any) => {
            const skuSchema = {
              clientId: item?.clientId,
              targetFacilityInfo: item?.fulfillFacilityInfo,
              clientName: item?.clientName,
              effectiveFrom: item?.effectiveFrom,
              effectiveTo: item?.effectiveTo,
              isActive: item?.isActive,
              rateCardId: item?.rateCardId,
              rateCardName: item?.rateCardName,
              sku: sku,
            };
            newSkuSchema.push(skuSchema);
          });
        });

        newSkuSchema?.filter((items: any) =>
          getLead?.data?.lead?.lineItems.forEach((res: any) => {
            if (
              // items?.rateCardId === res?.rateCardInfo?.rateCardId &&
              items?.sku?.skuId === res?.skuId ||
              items?.sku?.skuId === res?.itemId
            ) {
              onItemSelected(items);
            }
          })
        );
        setGetDiscountStatus(() =>
          getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType === PREFERENCE_TYPES?.BILLING
          )?.[0]?.preferenceInfo?.isDiscountEnabled &&
          medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT
        );
        setEmailConfiguration(
          getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType ===
              PREFERENCE_TYPES?.BILLAHLL_APPROVAL_AUTHORITIESING
          )?.[0]
        );
      }
      else if (queryId) {
        // let tempApiSchemaData={...ordersSchema}
        // setApiSchemaData(tempApiSchemaData)
        const medexOrder = await ordersService.getPDetailsByVisit(
          queryId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );
        console.log("medexOrder45454", medexOrder)

        //**************** Date Handler Function From reUsble Function Component starts  ******************/

        if (
          medexOrder?.data?.ahllVisit?.registrationInfo &&
          medexOrder?.data?.ahllVisit?.registrationInfo
            ?.registrationFeeStatus === "PENDING_PAYMENT" &&
          tableItemData.length === 0
        ) {
          let lineItemsSchema = {
            aggrementInfo: {
              aggrementId: "",
              aggrementName: "",
            },
            cancelRequestRaised: "",
            cancellationInfo: {
              approvedAmount: 0,
              approverId: "",
              isApproved: "",
              processedAt: "",
              remarks: "",
            },
            discountInfo: {
              discount: 0,
              discountType: "",
              isDiscountApplicable: "",
              discountStatus: "",
            },
            group: {
              groupId: medexOrder?.data?.ahllVisit?.skuGroup?.skuGroupId ? medexOrder?.data?.ahllVisit?.skuGroup?.skuGroupId : "",
              groupName: medexOrder?.data?.ahllVisit?.skuGroup?.skuGroupName ? medexOrder?.data?.ahllVisit?.skuGroup?.skuGroupName : "",
            },
            inclusions: [],
            itemCode: "",
            itemDescription: "Registration",
            itemId: `regFee|${uuidv4()}`,
            itemName: "Registration_Fee",
            itemType: "Registration",
            maxCustomPrice: 0,
            netValue: Number(
              medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee
            ),
            orderId: "",
            price: Number(
              medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee
            ),
            quantity: 1,
            rateCardInfo: {
              rateCardId: "",
              rateCardName: "",
            },
            remarks: "",
            sponsorshipInfo: {
              sponsorship: 0,
              sponsorshipType: "",
            },
            status: LineItemStatus.CREATED,
            statusLog: [],
            subGroup: {
              subGroupId: medexOrder?.data?.ahllVisit?.skuSubGroup?.skuSubGroupId ? medexOrder?.data?.ahllVisit?.skuSubGroup?.skuSubGroupId : "",
              subGroupName: medexOrder?.data?.ahllVisit?.skuSubGroup?.skuSubGroupName ? medexOrder?.data?.ahllVisit?.skuSubGroup?.skuSubGroupName : "",
            },
            targetFacilityInfo: {
              facilityId: "",
              facilityName: "",
            },
            taxAfterDiscount: 0,
            taxAmount: 0,
            taxGroupInfo: {
              taxGroupId: "",
              taxGroupName: "",
            },
            totalAfterDiscount: Number(
              medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee
            ),
            unitPrice: Number(
              medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee
            ),
            chargeHeadInfo: {
              chargeHeadId: medexOrder?.data?.ahllVisit?.chargeHeadInfo?.chargeHeadId,
              chargeHeadName: medexOrder?.data?.ahllVisit?.chargeHeadInfo?.chargeHeadName
            }
          };
          tableItemData.push(lineItemsSchema);
          setTableItemData([...tableItemData]);
        } else {
        }
        apiSchemaFormat.status = MedexOrderStatus?.NEW;
        apiSchemaFormat.orderDisplayId = null;
        apiSchemaFormat.changelog = [];
        apiSchemaFormat.customerInfo.medexUID =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.medexUID;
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
        apiSchemaFormat.customerInfo.dobInEpoch =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.dobInEpoch;
        apiSchemaFormat.customerInfo.gender =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.gender;
        apiSchemaFormat.customerInfo.address =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.address;
        apiSchemaFormat.customerInfo.appUserInfo =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserInfo;
        apiSchemaFormat.prescribedInfo.doctorId = "";
        apiSchemaFormat.prescribedInfo.doctorName = "";
        apiSchemaFormat.discountInfo = {};
        apiSchemaFormat.rateCardInfo.rateCardId = "";
        apiSchemaFormat.rateCardInfo.rateCardName = "";

        apiSchemaFormat.referralInfo.referralId = "";
        apiSchemaFormat.referralInfo.referralType = "";
        apiSchemaFormat.referralInfo.referralName = "";
        apiSchemaFormat.referralInfo.clientId = "";
        apiSchemaFormat.referralInfo.referralTypeId = "";
        apiSchemaFormat.referralInfo.contactInfo.address = "";
        apiSchemaFormat.referralInfo.contactInfo.email = "";
        apiSchemaFormat.referralInfo.contactInfo.phoneNumber = 0;

        apiSchemaFormat.genericDocumentsUpload = [];
        apiSchemaFormat.employerInfo =
          medexOrder?.data?.ahllVisit?.employerInfo;
        let refundInfoSchema = {
          accountName: "",
          accountNo: "",
          ifsc: "",
          bankName: "",
          accountType: "",
          refundMode: "",
          documents: [],
        };
        apiSchemaFormat.refundInfo = refundInfoSchema;
        apiSchemaFormat.employerInfo.employerId =
          medexOrder?.data?.ahllVisit?.employerInfo?.employerId;
        apiSchemaFormat.employerInfo.employerName =
          medexOrder?.data?.ahllVisit?.employerInfo?.employerName;

        apiSchemaFormat.employerInfo.documents =
          medexOrder?.data?.ahllVisit?.employerInfo?.documents; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
        apiSchemaFormat.employerInfo.employerAddress =
          medexOrder?.data?.ahllVisit?.employerInfo?.employerAddress;

        let agreementSchema = {
          agreementId: "",
          agreementName: "",
          sponsorshipPercent: "",
        };
        apiSchemaFormat.agreementInfo = agreementSchema;

        apiSchemaFormat.lineItems = [];
        apiSchemaFormat.postBillDiscount = {};

        apiSchemaFormat.totalAmount = 0;
        apiSchemaFormat.employerToPay = 0;
        apiSchemaFormat.customerToPay = 0;
        apiSchemaFormat.amountPaid = 0;
        apiSchemaFormat.totalAfterDiscount = 0;
        apiSchemaFormat.totalPaidAmount = 0;
        apiSchemaFormat.dueAmount = 0;

        apiSchemaFormat.openInfo.openedAt = "";
        apiSchemaFormat.openInfo.openedBy = "";
        apiSchemaFormat.openInfo.description = "";

        apiSchemaFormat.closedInfo.closedAt = "";
        apiSchemaFormat.closedInfo.closedBy = "";
        apiSchemaFormat.closedInfo.description = "";
        apiSchemaFormat.sourceOfAwareness = {
          awarenessSourceName: "",
          awarenessSourceId: "",
        };
        apiSchemaFormat.cancelInfo.cancelledAt = "";
        apiSchemaFormat.cancelInfo.cancelledBy = "";
        apiSchemaFormat.cancelInfo.cancelReason = "";
        apiSchemaFormat.cancelInfo.description = "";
        apiSchemaFormat.checkoutId = null;
        apiSchemaFormat.payments = [];
        apiSchemaFormat.supportedDocuments = [];
        apiSchemaFormat.orderBillId = null;
        apiSchemaFormat.orderType = medexOrder?.data?.ahllVisit?.orderType;
        //"New Visit"; //MedexOrderStatus.OPEN;
        apiSchemaFormat.valueTransferInfo = {
          lineItems: [],
          rejectInfo: {
            rejectedAt: 0,
            rejectedBy: "",
            rejectedReason: "",
            description: "",
          },
        };
        apiSchemaFormat.visitDisplayId =
          medexOrder?.data?.ahllVisit?.visitDisplayId;
        apiSchemaFormat.invoiceInfo = null;
        apiSchemaFormat.refundPatientDepositInfo = [];
        apiSchemaFormat.valueTransferRefundedAmount = 0;
        apiSchemaFormat.refundAmount = 0;
        apiSchemaFormat.valueTransferedOrderCount = 0;
        apiSchemaFormat.valueTransferOrderId =
          medexOrder?.data?.ahllVisit?.valueTransferOrderId;
        apiSchemaFormat.invoiceBlobUrl = "";
        setApiSchemaData({ ...apiSchemaFormat });

        setGetDiscountStatus(() =>
          getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType === PREFERENCE_TYPES?.BILLING
          )?.[0]?.preferenceInfo?.isDiscountEnabled &&
          medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT
        );
        setEmailConfiguration(
          getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType ===
              PREFERENCE_TYPES?.BILLAHLL_APPROVAL_AUTHORITIESING
          )?.[0]
        );
      }
      getCreditNoteByPatientId();
    } catch (error: any) { }
  };
  //====================================Create order ===============================

  const CreateOrdersData = async () => {
    let openDate = moment(new Date()).unix();
    apiSchemaData.openInfo.openedAt = openDate;
    // apiSchemaData.status = MedexOrderStatus.OPEN;
    apiSchemaData.orderType = MedexOrderType.RETAIL;

    apiSchemaData.genericDocumentsUpload = [];

    // if (isDiscountCleared) {
    //   apiSchemaData.discountInfo = {};
    // }

    if (
      apiSchemaData?.discountInfo?.planCategory ===
      DiscountApplyingAs.DiscretionaryDiscount &&
      (apiSchemaData.status == MedexOrderStatus.NEW ||
        apiSchemaData.status == MedexOrderStatus.OPEN)
    ) {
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
    for (const itemData of tempTableItemData) {
      apiSchemaData.taxAfterDiscount = Number(apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0) + Number(itemData?.taxAfterDiscount)
    }
    setTableItemData([...tempTableItemData]);

    // apiSchemaData.totalAfterDiscount = apiSchemaData.totalAfterDiscount * 100;

    await ordersService.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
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

  const sendingOrderIdToTemplateHandler = async (
    currentAuthorityApproverEmail: any,
    approvalsList: any,
    approvalHierarchyId: any,
    orderId: any
  ) => {
    let approvalLogList = approvalsList;
    let approverEmailId = currentAuthorityApproverEmail;
    // let approverEmailId ='nitesh.t@hng.co.in';

    setSendingOrderIdForTemplate(false);
    const source = `<!DOCTYPE html>
    <html>
    <script>
        function approve(url) {
            window.open(url);
        }
        function reject(url) {
            window.open(url);
        }
    </script>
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
        <p style="font-size: 20px;">Dear Authorizer, Discount approval is required for the following order. Kindly do the
            needful.</p>
        <br />
    
        <div class="customerInfo">
            <h5 style="font-size:16px">Customer Details:</h5>
            <table style="width: 100%;">
                <thead>
                    <tr>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Info:</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Identifier(UHID):
                        </th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Contact Info: </th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Address: </th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerName}},
                            {{customerGender}}</td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerUhid}}</td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerMobile}},
                            {{customerEmail}}</td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerAddress}}</td>
                    </tr>
                </tbody>
            </table>
            <h5 style="font-size:16px">Additional Information:</h5>
            <table style="width: 100%;">
                <thead>
                    <tr>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Order ID</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Discount Plan Category </th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Discount Plan Name </th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Discount </th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.orderDisplayID}}</td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">
                            {{orderInfo.discountPlanCategory}}</td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.discountName}}</td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.discount}}</td>
    
                    </tr>
                </tbody>
            </table> <table style="margin-top:20px; width:100%">
            <thead>
                <tr>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Details</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Rate Card</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Discount</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Tax Amount</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
                </tr>
            </thead>
            <tbody>
                {{#each orderInfo.lineItems}}
                <tr>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{rateCardInfo.rateCardName}} </td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{priceAfterDiscount}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{taxAfterDiscount}}</td>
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
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Due</th>
    
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.totalAmount}}
                        </td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR.
                            {{orderInfo.afterDiscountAmount}}</td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountPaid}}
                        </td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountDue}}
                        </td>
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

    const data: any = {
      customerName: apiSchemaData?.customerInfo?.fullName,
      // customerAge: apiSchemaData?.customerInfo?.age
      //   ? apiSchemaData?.customerInfo?.age
      //   : apiSchemaData?.customerInfo?.dobInEpoch,
      customerGender: apiSchemaData?.customerInfo?.gender,
      customerUhid: apiSchemaData?.customerInfo?.appUserDisplayId,
      customerMobile: apiSchemaData?.customerInfo?.phone,
      customerEmail: apiSchemaData?.customerInfo?.email,
      customerAddress: apiSchemaData?.customerInfo?.address,
      email: approverEmailId,
      approvalHierarchyId: approvalHierarchyId,
      approvalLog: approvalLogList?.hierarchyList,
      baseUrlRoute: "",

      orderInfo: {
        orderDisplayID: apiSchemaData?.orderDisplayId,
        orderID: apiSchemaData?.orderDisplayId,
        billNo: apiSchemaData?.orderBillId,
        emiSponsor: "",
        remarks: "",
        emiReqRaisedAt: "",
        amountDue: Number(dueAmountForEmail).toFixed(2),
        lineItems: tableItemData,

        discountName: apiSchemaData?.discountInfo?.planName,
        discountPlanCategory: apiSchemaData?.discountInfo?.planCategory,
        discount:
          apiSchemaData?.discountInfo?.discountInfo?.discountType ===
            DiscountType.PERCENTAGE
            ? `${apiSchemaData?.discountInfo?.discountInfo?.discountValue}%`
            : `${apiSchemaData?.discountInfo?.discountInfo?.discountValue}₹`,

        totalAmount:
          apiSchemaData?.totalAmount > 0
            ? apiSchemaData?.totalAmount
            : totalAmountForEmail,
        afterDiscountAmount: Number(totalAfterDiscountForEmail).toFixed(2),
        amountPaid: apiSchemaData?.totalPaidAmount,
        discountInfo: {
          discountInfo: {
            discountType:
              apiSchemaData?.discountInfo?.discountInfo?.discountType ? apiSchemaData?.discountInfo?.discountInfo?.discountType : "--",
            discountValue:
              apiSchemaData?.discountInfo?.discountInfo?.discountValue ? apiSchemaData?.discountInfo?.discountInfo?.discountValue : "--",
          },
          discountStatus: apiSchemaData?.discountInfo?.discountStatus,
          isApprovalRequired: apiSchemaData?.discountInfo?.isApprovalRequired,
          isDocumentsRequired: apiSchemaData?.discountInfo?.isDocumentsRequired,
          planId: apiSchemaData?.discountInfo?.planId,
          planName: apiSchemaData?.discountInfo?.planName,
        },
        // amountDue: apiSchemaData?.customerToPay,
      },
    };
    data.baseUrlRoute = "approvalEmail.html";

    if (data?.orderInfo?.lineItems?.length > 0) {
      data?.orderInfo?.lineItems?.map((item: any, idx: any) => {
        item.index = idx + 1;
      });
    }

    const template: any = Handlebars.compile(source);
    let finalTemplateData: any = template(data);

    // let emailBody = {
    //   emails: [
    //     {
    //       userReferenceId: apiSchemaData?.customerInfo?.medexUID,
    //       templateId: "ahll_discount_approval",
    //       email: approverEmailId,
    //       // email: `nitesh.t@hng.co.in`,
    //       subject: `${apiSchemaData?.customerInfo?.fullName} order needs your approval`,
    //       content: String(finalTemplateData),
    //     },
    //   ],
    // };

    let emailBody = {
      emails: [
        {
          templateId: "email_trigger",
          email: approverEmailId,
          subject: `${apiSchemaData?.customerInfo?.fullName} order needs your approval`,
          templateData: String(finalTemplateData),
        },
      ],
    };

    await ordersService
      .approvalEmailTriggering(emailBody?.emails)
      .then((res: any) => {
      });
  };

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
    customerInfo: {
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
      address: apiSchemaData?.customerInfo?.address,
      phoneNumber: apiSchemaData?.customerInfo?.phone,
    },
    checkoutAmount: partialAmount
      ? apiSchemaData?.customerToPay * 100
      : apiSchemaData?.totalAfterDiscount * 100,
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

  const updateOpenOrder = () => {
    let tempApiSchemaData = { ...apiSchemaData };
    // if (isDiscountCleared) {
    //   tempApiSchemaData.discountInfo = {};
    //   apiSchemaData.discountInfo = {};
    // }
    if (
      tempApiSchemaData?.discountInfo?.planCategory ===
      DiscountApplyingAs.DiscretionaryDiscount &&
      (tempApiSchemaData?.status === MedexOrderStatus.NEW ||
        tempApiSchemaData?.status === MedexOrderStatus.OPEN)
    ) {
      tempApiSchemaData.discountInfo.approverInfo = discountApprover;
      tempApiSchemaData.customerToPay = tempApiSchemaData?.totalAfterDiscount;
    }

    tempApiSchemaData?.lineItems?.map((lineItem: any) => {
      if (lineItem?.priceAfterDiscount) {
        lineItem.priceAfterDiscount = returnNumberInDecimal(
          lineItem?.priceAfterDiscount
        );
      }
      tempApiSchemaData.taxAfterDiscount = Number(apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0) + Number(lineItem?.taxAfterDiscount)
    });

    setApiSchemaData({ ...tempApiSchemaData });

    ordersService.createOrdersData(tempApiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.orderId = res?.data?.orderId;
        apiSchemaData.orderDisplayId = res?.data?.orderDisplayId;
        setApiSchemaData(apiSchemaData);
        if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
        } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./openBill");
        }
        if (estimateRoutingStatus) {
          setEstimateOrderId(res?.data?.orderId);
          setShowPopupEstimate(true);
          // router.push({
          //   pathname: "/print/estimatePdf",
          //   query: { orderId: res?.data?.orderId, authToken: exchangeToken },
          // });
          // window.open(`/print/estimatePdf?orderId=${apiSchemaData.orderId}`);
        }
        getData();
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

  // const createPaymentOrder = async () => {
  //   let openDate = moment(new Date()).unix();
  //   if (queryId) {
  //     apiSchemaData.openInfo.openedAt = openDate;
  //     apiSchemaData.status = MedexOrderStatus.OPEN;
  //     apiSchemaData.orderType = MedexOrderType.RETAIL;
  //     apiSchemaData.lineItems = tableItemData;
  //     setApiSchemaData(apiSchemaData);
  //     ordersService.createOrdersData(apiSchemaData).then((res) => {
  //       paymentOrderCreate.medexOrderId = res?.data?.orderId;
  //       let paymetOrder = paymentOrderCreate;
  //       paymetOrder.medexOrderId = res?.data?.orderId;
  //       ordersService.paymentCheckoutCreate(paymentOrderCreate).then((res) => {
  //         if (res?.data?.checkoutId) {
  //           let razorpayLink = ordersService.connectRazorpaygateway(
  //             res?.data?.checkoutId,
  //             apiSchemaData?.customerInfo?.phone,
  //             apiSchemaData?.customerInfo?.email,
  //             apiSchemaData?.customerInfo?.appUserId
  //           );
  //           router.push(razorpayLink);
  //         }
  //       });
  //     });
  //   } else {
  //     ordersService.paymentCheckoutCreate(paymentOrderCreate).then((res) => {
  //       if (res?.data?.checkoutId) {
  //         let razorpayLink = ordersService.connectRazorpaygateway(
  //           res?.data?.checkoutId,
  //           apiSchemaData?.customerInfo?.phone,
  //           apiSchemaData?.customerInfo?.email,
  //           apiSchemaData?.customerInfo?.appUserId
  //         );
  //         router.push(razorpayLink);
  //       }
  //     });
  //   }
  // };

  const createPaymentOrder = () => {
    let openDate = moment(new Date()).unix();
    apiSchemaData.lineItems = tableItemData;
    if (router.query?.visitId) {
      apiSchemaData.openInfo.openedAt = openDate;
      apiSchemaData.status = MedexOrderStatus.OPEN;
      apiSchemaData.orderType = MedexOrderType.RETAIL;
      const tempTableItemData = tableItemData;

      tempTableItemData?.map((lineItemsData: any, idx: any) => {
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

      apiSchemaData.lineItems = tempTableItemData;
      for (const itemData of tempTableItemData) {
        apiSchemaData.taxAfterDiscount = Number(apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0) + Number(itemData?.taxAfterDiscount)
      }
      setApiSchemaData({ ...apiSchemaData });

      ordersService.createOrdersData(apiSchemaData).then((res) => {
        let orderId = res?.data?.orderId;
        paymentOrderCreate.orderRefId = orderId;
        (paymentOrderCreate.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}`),
          (paymentOrderCreate.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}&print=no`),
          (paymentOrderCreate.checkoutAmount =
            partialAmount > 0
              ? partialAmount * 100
              : apiSchemaData?.totalAfterDiscount * 100);

        if (!apiSchemaData?.checkoutId) {
          checkoutService
            .paymentCheckoutCreate(paymentOrderCreate)
            .then((res) => {
              if (res?.data?.status === "Success") {
                apiSchemaData.checkoutId = res?.data?.checkoutId;
                //  router.reload(`window.location/?orderId=${apiSchemaData?.orderId}`);
                ordersService
                  .updateCheckoutIdByOrderId(orderId, apiSchemaData.checkoutId)
                  .then((res) => {
                    if (res?.data?.status === "Success") {
                      //apiSchemaData.checkoutId = res?.data?.checkoutId;
                      let razorpayLink = checkoutService.connectRazorpaygateway(
                        apiSchemaData?.checkoutId,
                        apiSchemaData?.customerInfo?.phone,
                        apiSchemaData?.customerInfo?.email,
                        apiSchemaData?.customerInfo?.appUserId,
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
          checkoutService
            .paymentCheckoutCreate(paymentOrderCreate)
            .then((res) => {
              if (res?.data?.status === "Success") {
                apiSchemaData.checkoutId = res?.data?.checkoutId;

                ordersService
                  .updateCheckoutIdByOrderId(orderId, apiSchemaData.checkoutId)
                  .then((res) => {
                    if (res?.data?.status === "Success") {
                      //apiSchemaData.checkoutId = res?.data?.checkoutId;
                      let razorpayLink = checkoutService.connectRazorpaygateway(
                        apiSchemaData?.checkoutId,
                        apiSchemaData?.customerInfo?.phone,
                        apiSchemaData?.customerInfo?.email,
                        apiSchemaData?.customerInfo?.appUserId,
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
    } else if (router.query?.leadId) {
      apiSchemaData.openInfo.openedAt = openDate;
      apiSchemaData.status = MedexOrderStatus.OPEN;
      apiSchemaData.orderType = MedexOrderType.RETAIL;
      apiSchemaData.lineItems = tableItemData;
      for (const itemData of tempTableItemData) {
        apiSchemaData.taxAfterDiscount = Number(apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0) + Number(itemData?.taxAfterDiscount)
      }
      setApiSchemaData(apiSchemaData);
      ordersService.createOrdersData(apiSchemaData).then((res) => {
        let orderId = res?.data?.orderId;
        const convertOrder = {
          orderId: orderId,
          orderCreatedAt: openDate,
        };
        leadsService.convertLead(convertOrder, router.query?.leadId);
        paymentOrderCreate.orderRefId = orderId;
        (paymentOrderCreate.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}`),
          (paymentOrderCreate.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}`),
          (paymentOrderCreate.checkoutAmount =
            partialAmount > 0
              ? partialAmount * 100
              : apiSchemaData?.totalAfterDiscount * 100);

        if (!apiSchemaData?.checkoutId) {
          checkoutService
            .paymentCheckoutCreate(paymentOrderCreate)
            .then((res) => {
              if (res?.data?.status === "Success") {
                apiSchemaData.checkoutId = res?.data?.checkoutId;
                //  router.reload(`window.location/?orderId=${apiSchemaData?.orderId}`);
                ordersService
                  .updateCheckoutIdByOrderId(orderId, apiSchemaData.checkoutId)
                  .then((res) => {
                    if (res?.data?.status === "Success") {
                      //apiSchemaData.checkoutId = res?.data?.checkoutId;
                      let razorpayLink = checkoutService.connectRazorpaygateway(
                        apiSchemaData?.checkoutId,
                        apiSchemaData?.customerInfo?.phone,
                        apiSchemaData?.customerInfo?.email,
                        apiSchemaData?.customerInfo?.appUserId,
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
          checkoutService
            .paymentCheckoutCreate(paymentOrderCreate)
            .then((res) => {
              if (res?.data?.status === "Success") {
                apiSchemaData.checkoutId = res?.data?.checkoutId;

                ordersService
                  .updateCheckoutIdByOrderId(orderId, apiSchemaData.checkoutId)
                  .then((res) => {
                    if (res?.data?.status === "Success") {
                      //apiSchemaData.checkoutId = res?.data?.checkoutId;
                      let razorpayLink = checkoutService.connectRazorpaygateway(
                        apiSchemaData?.checkoutId,
                        apiSchemaData?.customerInfo?.phone,
                        apiSchemaData?.customerInfo?.email,
                        apiSchemaData?.customerInfo?.appUserId,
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
    }
    else if (
      apiSchemaData?.status === MedexOrderStatus.OPEN &&
      apiSchemaData?.checkoutId
    ) {
      apiSchemaData.lineItems = tableItemData;
      for (const itemData of tableItemData) {
        apiSchemaData.taxAfterDiscount = Number(apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0) + Number(itemData?.taxAfterDiscount)
      }
      paymentOrderCreate.checkoutAmount =
        partialAmount > 0
          ? apiSchemaData?.customerToPay * 100
          : apiSchemaData?.totalAfterDiscount * 100;
      let checkout = paymentOrderCreate;
      ordersService.createOrdersData(apiSchemaData).then((res) => {
        if (res?.data?.status === "Success") {
          checkoutService
            .updateCheckOutByCheckoutId(apiSchemaData?.checkoutId, {
              checkout,
            })
            .then((res) => {
              if (res?.data?.status === "Success") {
                //apiSchemaData.checkoutId = res?.data?.checkoutId;
                let razorpayLink = checkoutService.connectRazorpaygateway(
                  apiSchemaData?.checkoutId,
                  apiSchemaData?.customerInfo?.phone,
                  apiSchemaData?.customerInfo?.email,
                  apiSchemaData?.customerInfo?.appUserId,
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
      apiSchemaData.lineItems = tableItemData;
      for (const itemData of tableItemData) {
        apiSchemaData.taxAfterDiscount = Number(apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0) + Number(itemData?.taxAfterDiscount)
      }
      let checkoutAmount = apiSchemaData?.customerToPay * 100;

      if (apiSchemaData?.valueTransferOrderId) {
        checkoutAmount =
          (apiSchemaData?.customerToPay -
            (apiSchemaData?.previousOrderPaidAmount -
              refundAfterValueTransfer)) *
          100;
      }
      paymentOrderCreate.checkoutAmount = checkoutAmount;
      ordersService.createOrdersData(apiSchemaData).then((res) => {
        let checkout = paymentOrderCreate;
        if (!apiSchemaData?.checkoutId) {
          checkoutService
            .paymentCheckoutCreate(paymentOrderCreate)
            .then((res) => {
              if (res?.data?.status === "Success") {
                apiSchemaData.checkoutId = res?.data?.checkoutId;
                // router.reload(`window.location/?orderId=${apiSchemaData?.orderId}`);
                ordersService
                  .updateCheckoutIdByOrderId(
                    apiSchemaData?.orderId,
                    apiSchemaData?.checkoutId
                  )
                  .then((res) => {
                    if (res?.data?.status === "Success") {
                      //apiSchemaData.checkoutId = res?.data?.checkoutId;

                      let razorpayLink = checkoutService.connectRazorpaygateway(
                        apiSchemaData?.checkoutId,
                        apiSchemaData?.customerInfo?.phone,
                        apiSchemaData?.customerInfo?.email,
                        apiSchemaData?.customerInfo?.appUserId,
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
        } else
          checkoutService
            .updateCheckOutByCheckoutId(apiSchemaData?.checkoutId, {
              checkout,
            })
            .then((res) => {
              if (res?.data?.status === "Success") {
                //apiSchemaData.checkoutId = res?.data?.checkoutId;
                let razorpayLink = checkoutService.connectRazorpaygateway(
                  apiSchemaData?.checkoutId,
                  apiSchemaData?.customerInfo?.phone,
                  apiSchemaData?.customerInfo?.email,
                  apiSchemaData?.customerInfo?.appUserId,
                  apiSchemaData?.customerInfo?.appUserId
                );
                router.push(razorpayLink);
              }
            });
      });
    }
  };

  //=====================================update order ===================
  const updateOrderDetails = () => {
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
    if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
      UpdateOrdersData();
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      router.push("./openBill");
    }

    if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
      // createPaymentOrder();
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      CreateOrdersData();
    }
  };

  const updateHandler = async () => {
    apiSchemaData.lineItems = tableItemData;
    console.log(apiSchemaData, "discount Info updated")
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

  const [creditNoteId, setCreditNoteId] = useState<any>();
  const getCreditNoteByPatientId = async () => {
    const creditnote = await creditNoteService.getCreditnoteByPatientId(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      apiSchemaData?.customerInfo?.appUserId
    );

    creditnote?.data?.CreditNote?.map((creditNoteData: any) => {
      if (router?.query?.orderId === creditNoteData?.orderId) {
        setCreditNoteId(creditNoteData?.creditNoteId);
      }
      creditNoteID = creditNoteData?.creditNoteId;
      //setCreditNotePopup(true);
    });
  };

  const canceRefund = () => {
    setCreditNoteModelPopup(true);
  };

  useEffect(() => {
    getData();
    // if (router?.query?.leadId) {
    //   (async () => {
    //     // const getLead = await leadsService.getlead(router?.query?.leadId);

    //   })();
    // }
  }, [
    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    orderId,
    router?.query?.leadId,
    queryId,
    getScopes?.length,
  ]);

  useEffect(() => {
    (async () => {
      // if (
      //   router?.query?.print === "yes" &&
      //   apiSchemaData?.status == MedexOrderStatus?.CLOSED
      // ) {
      //   window.open(
      //     `/print/invoicePdf?orderId=${objOrderId}&authToken=${exchangeToken}`
      //   )
      //   let windowUrl = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/invoicePdf?orderId=${orderId}&authToken=${exchangeToken}`;

      //   // const updateOrderInvoice = await ordersService.updateOrderInvoiceUrl(objOrderId, windowUrl);

      //   localStorage.setItem("orderIdForPayments", objOrderId),
      //     router.replace({
      //       query: `orderId=${objOrderId}`,
      //     });
      // } else 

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

  const applyDiscountForDiscretionaryDiscount = async (discount, lineItems) => {
    let tempApiData = { ...apiSchemaData };
    const updatedTableItemData = [];
    let registrationFee = 0;
    let tempTotalAfterDiscount = 0

    for (let presentItem of lineItems) {

      if (presentItem.itemType !== Sku_Type.REGISTRATION) {
        setIsSelectedDiscretionaryDisocunt(true);
        const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
          presentItem?.rateCardInfo?.rateCardId,
          presentItem?.itemId
        );

        const updatedItem = getSkuData?.data?.ratecardSku;

        if (
          updatedItem?.sku?.isDiscountApplicable &&
          updatedItem?.sku?.discountPercent >= 0
        ) {
          presentItem.discountInfo.discountType = DiscountType.PERCENTAGE;
          presentItem.discountInfo.discount = updatedItem.sku.discountPercent;
          presentItem.priceAfterDiscount =
            (presentItem.unitPrice * presentItem.quantity) -
            ((presentItem.unitPrice *
              presentItem.quantity *
              updatedItem.sku.discountPercent) /
              100);
          presentItem.totalAfterDiscount =
            presentItem?.priceAfterDiscount + presentItem?.taxAmount;

          // presentItem.totalAfterDiscretionary =
          //   presentItem.totalAfterDiscount -
          //   (presentItem.totalAfterDiscount * Number(discount?.discountInfo?.discountValue)) / 100;
        }

        // tempTotalAfterDiscount = Number(tempTotalAfterDiscount) + Number(presentItem?.priceAfterDiscount)

        tempTotalAfterDiscount =
          apiSchemaData?.totalAfterDiscount -
          (apiSchemaData?.totalAfterDiscount *
            discount?.discountInfo?.discountValue) /
          100;
        tempApiData.totalAfterDiscount = tempTotalAfterDiscount ? Number(tempTotalAfterDiscount.toFixed(2)) : tempTotalAfterDiscount;
        tempApiData.discountInfo = discount;

        if (discount?.isApprovalRequired === true) {
          discount.discountStatus = DiscountStatus.pending;
          tempApiData.discountInfo.discountStatus = DiscountStatus.pending;
        } else {
          discount.discountStatus = DiscountStatus.canProceed;
          tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
        }
        setDiscountInfo({ ...discount });
        // setApiSchemaData({ ...tempApiData });
      }
      else {
        apiSchemaData.totalAfterDiscount = apiSchemaData?.totalAfterDiscount - (presentItem?.unitPrice * presentItem?.quantity)
        presentItem.discountInfo = {}
        registrationFee = Number(presentItem?.unitPrice) * Number(presentItem?.quantity);
      }
      console.log("lineItems?.length === 1", lineItems?.length === 1)
      if (lineItems?.length === 1 && presentItem.itemType === Sku_Type.REGISTRATION) {
        setOnlyRegFeeIsPresent(true)
        tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed
      }
      else {
        setOnlyRegFeeIsPresent(false)
        tempApiData.discountInfo = discount
        if (discount?.isApprovalRequired === true) {
          discount.discountStatus = DiscountStatus.pending;
          tempApiData.discountInfo.discountStatus = DiscountStatus.pending;
        } else {
          discount.discountStatus = DiscountStatus.canProceed;
          tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
        }
      }
      updatedTableItemData.push({ ...presentItem });
    }
    tempApiData.totalAfterDiscount = tempTotalAfterDiscount + registrationFee;
    apiSchemaData.lineItems = updatedTableItemData
    setTableItemData([...updatedTableItemData]);
    setApiSchemaData({ ...tempApiData })
  };

  // const applyDiscountForDiscretionaryDiscount = async (discount) => {
  //   console.log("disc disco",tableItemData, discount,apiSchemaData)


  //   let tempApiData = { ...apiSchemaData };

  //   for (let presentItem of tableItemData) {

  //     const updatedTableItemData = [];

  //    console.log("presentItem.itemType !== Sku_Type.REGISTRATION", presentItem.itemType !== Sku_Type.REGISTRATION)
  //     if (presentItem.itemType !== Sku_Type.REGISTRATION) {
  //       setIsSelectedDiscretionaryDisocunt(true);
  //       const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
  //         presentItem?.rateCardInfo?.rateCardId,
  //         presentItem?.itemId
  //       );

  //       const updatedItem = getSkuData?.data?.ratecardSku;

  //       if (
  //         updatedItem?.sku?.isDiscountApplicable &&
  //         updatedItem?.sku?.discountPercent >= 0
  //       ) {
  //         presentItem.discountInfo.discountType = DiscountType.PERCENTAGE;
  //         presentItem.discountInfo.discount = updatedItem.sku.discountPercent;
  //         presentItem.priceAfterDiscount =
  //           (presentItem.unitPrice * presentItem.quantity) -
  //           ((presentItem.unitPrice *
  //             presentItem.quantity *
  //             updatedItem.sku.discountPercent) /
  //             100);
  //         presentItem.totalAfterDiscount =
  //           presentItem.priceAfterDiscount + presentItem.taxAmount;

  //         presentItem.totalAfterDiscretionary =
  //           presentItem.totalAfterDiscount -
  //           (presentItem.totalAfterDiscount * Number(discount?.discountInfo?.discountValue)) / 100;
  //       }

  //       let tempTotalAfterDiscount =
  //       apiSchemaData?.totalAfterDiscount -
  //       (apiSchemaData?.totalAfterDiscount *
  //         discount?.discountInfo?.discount) /
  //         100;
  //       tempApiData.totalAfterDiscount = tempTotalAfterDiscount ? Number(tempTotalAfterDiscount.toFixed(2)) : 0;
  //       tempApiData.discountInfo = discount;

  //       if (discount?.isApprovalRequired === true) {
  //         discount.discountStatus = DiscountStatus.pending;
  //         tempApiData.discountInfo.discountStatus = DiscountStatus.pending;
  //       } else {
  //         discount.discountStatus = DiscountStatus.canProceed;
  //         tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
  //       }
  //       setDiscountInfo({ ...discount });
  //       setApiSchemaData({ ...tempApiData });
  //     }
  //     else {
  //       tempApiData.discountInfo = {}
  //       setApiSchemaData({...tempApiData})
  //     }
  //     console.log("presentItem", presentItem)
  //     updatedTableItemData.push({...presentItem});
  //     console.log("updated line items disc disco", updatedTableItemData)
  //     setTableItemData([...updatedTableItemData]);
  //   }




  // };

  // const applyDiscount = (item: any) => {
  //   // alert(`${JSON.stringify(item)}`);
  //   let isAvailableDiscountItems = false;
  //   let isTableItemDataEmpty = false;

  //   if (tableItemData.length == 0) {
  //     isTableItemDataEmpty = true;
  //   }

  //   if (isTableItemDataEmpty) {
  //     setAlertMessageForDisocunt("Please add items ");
  //     setAlertMessageStatusForDisocunt(true);
  //     document.getElementsByName("randomComboBoxUnique")[0].value = "";
  //     return;
  //   }

  //   if (item?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
  //     applyDiscountForDiscretionaryDiscount(item);
  //     return;
  //   }

  //   tableItemData?.map((items) => {
  //     if (items?.discountInfo?.isDiscountApplicable) {
  //       isAvailableDiscountItems = true;
  //     }
  //   });

  //   if (item?.planCategory == DiscountApplyingAs.DiscretionaryDiscount) {
  //     let tempTotalAfterDiscount = apiSchemaData?.totalAfterDiscount;
  //     let tempApiSchemaData = { ...apiSchemaData };
  //     tempApiSchemaData.discountInfo = {
  //       planId: discount?.planId,
  //       planCategory: discount?.planCategory,
  //       planName: discount?.planName,
  //       discountInfo: {
  //         discountType: discount?.discountInfo?.discountType,
  //         discountValue: discount?.discountInfo?.discountValue,
  //       },
  //       isApprovalRequired: discount?.isApprovalRequired,
  //       isDocumentsRequired: discount?.isDocumentsRequired,
  //       // discountRules:item?.discountRules
  //     };
  //     // setIsSelectedDiscretionaryDisocunt(true);

  //     if (discount?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
  //       tempTotalAfterDiscount =
  //         apiSchemaData?.totalAfterDiscount -
  //         (apiSchemaData?.totalAfterDiscount *
  //           discount?.discountInfo?.discountValue) /
  //           100;
  //     }
  //     if (discount?.discountInfo?.discountType === DiscountType.RUPEE) {
  //       tempTotalAfterDiscount =
  //         apiSchemaData?.totalAfterDiscount - discount?.discountInfo?.discountValue;
  //     }

  //     if (discount?.isApprovalRequired === true) {
  //       discount.discountStatus = DiscountStatus.pending;
  //       tempApiSchemaData.discountInfo.discountStatus = DiscountStatus.pending;
  //     } else {
  //       discount.discountStatus = DiscountStatus.canProceed;
  //       tempApiSchemaData.discountInfo.discountStatus =
  //         DiscountStatus.canProceed;
  //     }

  //     let tempTableItemData = [...tableItemData];

  //     tempTableItemData?.map((items: any) => {
  //       if (items?.discountInfo?.discount) {
  //         items.discountInfo.discount = 0;
  //         items.priceAfterDiscount =
  //           Number(items?.unitPrice) * Number(items?.quantity);
  //         items.totalAfterDiscount = Number(
  //           (items?.unitPrice * items?.quantity) + items?.taxAmount
  //         ).toFixed(2);
  //       }
  //     });

  //     tempApiSchemaData.totalAfterDiscount = tempTotalAfterDiscount;
  //     tempApiSchemaData.customerToPay = tempTotalAfterDiscount;
  //     tempApiSchemaData.lineItems = tempTableItemData;
  //     setDiscountInfo({ ...item });
  //     setTableItemData([...tempTableItemData]);
  //     setApiSchemaData({ ...tempApiSchemaData });
  //   }
  //   // else {
  //   if (isAvailableDiscountItems === false) {
  //     setAlertMessageForDisocunt(
  //       "None of the items is applicable for discounts"
  //     );
  //     setAlertMessageStatusForDisocunt(true);
  //     document.getElementsByName("randomComboBoxUnique")[0].value = "";
  //     return;
  //   }

  //   setDiscountInfo({ ...item });
  //   let tempTableItemData = [...tableItemData];

  //   // tempTableItemData?.map((res) => {

  //   //   if (
  //   //     res?.discountInfo?.isDiscountApplicable &&
  //   //     res?.discountInfo?.discountPercent
  //   //   ) {
  //   //     res.priceAfterDiscount = res.unitPrice;
  //   //     res.discountInfo.discountPercent = 0;
  //   //   }
  //   // });

  //   let priceOfItemLessThanDiscount = false;

  //   tempTableItemData = tableItemData?.map((res) => {
  //     if (res?.discountInfo?.isDiscountApplicable) {
  //       res.discountInfo.discountType = item?.discountInfo?.discountType;
  //       res.discountInfo.discount = item?.discountInfo?.discountValue;
  //       if (item?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
  //         res.priceAfterDiscount =
  //           res?.unitPrice * res?.quantity -
  //           (res?.unitPrice *
  //             res?.quantity *
  //             item?.discountInfo?.discountValue) /
  //           100;
  //         setTableItemData([...tempTableItemData]);
  //       } else if (item?.discountInfo?.discountType === DiscountType.RUPEE) {
  //         let tempPriceAfterDiscount =
  //           res.unitPrice * res.quantity - item?.discountInfo?.discountValue;

  //         if (tempPriceAfterDiscount < 0) {
  //           itemsFromRateCard?.map((rateCardItem: any) => {
  //             if (
  //               rateCardItem?.sku?.skuId == res.itemId &&
  //               rateCardItem?.rateCardId == res?.rateCardInfo?.rateCardId
  //             ) {
  //               res.discountInfo.discount = rateCardItem?.sku?.discountPercent;
  //               res.discountInfo.discountType = DiscountType.PERCENTAGE;
  //               res.priceAfterDiscount = rateCardItem?.sku?.discountPercent
  //                 ? rateCardItem?.sku?.skuPrice *
  //                 rateCardItem?.sku?.skuQuantity -
  //                 (rateCardItem?.sku?.skuPrice *
  //                   rateCardItem?.sku?.skuQuantity *
  //                   rateCardItem?.sku?.discountPercent) /
  //                 100
  //                 : rateCardItem?.sku?.skuPrice;
  //             }
  //           });
  //           priceOfItemLessThanDiscount = true;
  //         } else {
  //           res.priceAfterDiscount = tempPriceAfterDiscount;
  //           priceOfItemLessThanDiscount = false;
  //         }

  //         setTableItemData([...tempTableItemData]);
  //       }
  //     }
  //   });
  //   if (!priceOfItemLessThanDiscount) {
  //     apiSchemaData.discountInfo = {
  //       planId: item?.planId,
  //       planCategory: item?.planCategory,
  //       planName: item?.planName,
  //       discountInfo: {
  //         discountType: item?.discountInfo?.discountType,
  //         discountValue: item?.discountInfo?.discountValue,
  //       },
  //       isApprovalRequired: item?.isApprovalRequired,
  //       isDocumentsRequired: item?.isDocumentsRequired,
  //     };
  //     setDiscountInfo({ ...item });
  //   }

  //   if (priceOfItemLessThanDiscount) {
  //     setAlertMessageForDisocunt(
  //       "Discount not applicable for items which has less price than discount"
  //     );
  //     setAlertMessageStatusForDisocunt(true);
  //     setDiscountInfo({ ...{} });
  //     apiSchemaData.discountInfo = {};
  //   }
  //   if (item?.isApprovalRequired === true) {
  //     item.discountStatus = DiscountStatus.pending;
  //     apiSchemaData.discountInfo.discountStatus = DiscountStatus.pending;
  //   } else {
  //     item.discountStatus = DiscountStatus.canProceed;
  //     apiSchemaData.discountInfo.discountStatus = DiscountStatus.canProceed;
  //   }
  //   console.log(apiSchemaData, item, "applyDiscount Information");
  //   setApiSchemaData({ ...apiSchemaData });
  //     // setDiscountInfo({ ...item });

  //     // console.log("disco info after adding disc disco", tempApiSchemaData)
  //     setTableItemData([...tempTableItemData]);
  //     setApiSchemaData({ ...tempApiSchemaData });
  //   }
  // setApiSchemaData({ ...tempApiData });


  // useEffect(() => {
  //   (async () => {
  //     applyDiscount(discountInfo)
  //   })()
  // }, [discountInfo,tableItemData]);

  const getDiscounntValue = (itemData: any, item: any) => {
    // console.log("updating lineitem disc info acc to rules",itemData, item )
    const sortedDiscountRules = item?.discountRules?.sort(
      (a, b) => b?.priority - a?.priority
    );
    let discountType: any;
    let discountValue = 0;
    let discountRule = {};

    const discObject = sortedDiscountRules
      ?.filter(
        (obj: any) =>
          obj.applicableToId === itemData?.chargeHeadInfo?.chargeHeadId ||
          obj.applicableToId === itemData?.group?.groupId ||
          obj.applicableToId === itemData?.itemId
      )
      ?.sort((a, b) => b?.priority - a?.priority);

    if (discObject?.length === 0) {
      return {
        discountType: DiscountType?.PERCENTAGE,
        discountValue: 0,
      };
    }
    for (let j = 0; j < discObject?.length; j++) {
      if (
        discObject?.[j]?.applicableType ===
        DISCOUNT_APPLICABLE_TYPE.CHARGEHEAD &&
        itemData?.chargeHeadInfo?.chargeHeadId ===
        discObject?.[j]?.applicableToId
      ) {
        discountValue = discObject?.[j]?.discountValue;
        discountType = discObject?.[j]?.discountType;
        discountRule = discObject?.[j];

        console.log("item-ChargeHead", discObject?.[j]);
      } else if (
        discObject?.[j]?.applicableType ===
        DISCOUNT_APPLICABLE_TYPE.SKU_GROUP &&
        itemData?.group?.groupId === discObject?.[j]?.applicableToId
      ) {
        discountValue = discObject?.[j]?.discountValue;
        discountType = discObject?.[j]?.discountType;
        discountRule = discObject?.[j];

        console.log("item-SkuGroup", discObject?.[j]);
      } else if (
        discObject?.[j]?.applicableType === DISCOUNT_APPLICABLE_TYPE.SKU &&
        itemData?.itemId === discObject?.[j]?.applicableToId
      ) {
        discountValue = discObject?.[j]?.discountValue;
        discountType = discObject?.[j]?.discountType;
        discountRule = discObject?.[j];

        console.log("item-SKU", discObject?.[j]);
      }
      if (discObject?.length === j + 1) {
        console.log(discountType, discountValue, discountRule, "adding item to open order with disc.")
        return {
          discountType: discountType,
          discountValue: discountValue,
          discountRule: discObject?.[j]
        };
      }
    }
  };

  const applyDiscountPlan = async (discountPlanInfo, lineItems) => {

    console.log(discountPlanInfo, lineItems, "input data while applying disc plan")
    let tempTableItemData = [...lineItems];
    setTableItemData([...lineItems]);
    if (discountPlanInfo?.planId !== undefined && discountPlanInfo?.planCategory !== DiscountApplyingAs?.DiscretionaryDiscount) {
      for (const lineItem of tempTableItemData) {
        if (lineItem?.discountInfo?.isDiscountApplicable === true) {
          const { discountType, discountValue, discountRule } = await getDiscounntValue(
            lineItem,
            discountInfo
          );

          lineItem.discountInfo.discountType = discountType
            ? discountType
            : DiscountType?.PERCENTAGE;
          lineItem.discountInfo.discount = discountValue ? discountValue : 0;
          lineItem.discountInfo.discountRule = discountRule
        }
        // console.log("lineItems after updating discounts", tempTableItemData)
      }
      let appliedDiscountRuleCount = 0
      tempTableItemData.forEach((item: any) => {
        item?.discountInfo?.discountRule ? appliedDiscountRuleCount = appliedDiscountRuleCount + 1 : appliedDiscountRuleCount = appliedDiscountRuleCount
      })
      // console.log("appliedDiscountRuleCount344343", appliedDiscountRuleCount)
      if (appliedDiscountRuleCount) {
        let priceOfItemLessThanDiscount = false;
        tempTableItemData?.map((res) => {
          if (res?.discountInfo?.isDiscountApplicable) {
            if (res?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
              res.priceAfterDiscount =
                res?.unitPrice * res?.quantity -
                (res?.unitPrice * res?.quantity * res?.discountInfo?.discount) /
                100;
              res.priceAfterDiscount = returnNumberInDecimal(
                res?.priceAfterDiscount
              );
            } else if (item?.discountInfo?.discountType === DiscountType.RUPEE) {
              let tempPriceAfterDiscount =
                res.unitPrice * res.quantity - res?.discountInfo?.discount;

              if (tempPriceAfterDiscount < 0) {
                itemsFromRateCard?.map((rateCardItem: any) => {
                  if (
                    rateCardItem?.sku?.skuId == res.itemId &&
                    rateCardItem?.rateCardId == res?.rateCardInfo?.rateCardId
                  ) {
                    res.discountInfo.discount = rateCardItem?.sku?.discountPercent;
                    res.discountInfo.discountType = DiscountType.PERCENTAGE;
                    res.priceAfterDiscount = rateCardItem?.sku?.discountPercent
                      ? rateCardItem?.sku?.skuPrice *
                      rateCardItem?.sku?.skuQuantity -
                      (rateCardItem?.sku?.skuPrice *
                        rateCardItem?.sku?.skuQuantity *
                        rateCardItem?.sku?.discountPercent) /
                      100
                      : rateCardItem?.sku?.skuPrice;
                    res.priceAfterDiscount = returnNumberInDecimal(res?.priceAfterDiscount)
                  }
                });
                priceOfItemLessThanDiscount = true;
              } else {
                priceOfItemLessThanDiscount = false;
              }
            }
          }
        });


        if (!priceOfItemLessThanDiscount) {
          let tempDiscInfo = {
            planId: discountPlanInfo?.planId,
            planCategory: discountPlanInfo?.planCategory,
            planName: discountPlanInfo?.planName,
            isApprovalRequired: discountPlanInfo?.isApprovalRequired,
            isDocumentsRequired: discountPlanInfo?.isDocumentsRequired,
          };
          if (discountPlanInfo?.isApprovalRequired === true) {
            tempDiscInfo.discountStatus = DiscountStatus.pending;
          } else {
            tempDiscInfo.discountStatus = DiscountStatus.canProceed;
          }
          apiSchemaData.discountInfo = tempDiscInfo
          console.log("tempTableItemData999", tempTableItemData, apiSchemaData)
          setTableItemData([...tempTableItemData]);
          setApiSchemaData(apiSchemaData)
        }
        else if (priceOfItemLessThanDiscount) {
          setAlertMessageForDisocunt(
            "Discount not applicable for items which has less price than discount"
          );
          setAlertMessageStatusForDisocunt(true);
          setDiscountInfo({ ...{} });
        }
        setApiSchemaData({ ...apiSchemaData });
      }
      else {
        setDiscountInfo({})
        apiSchemaData.discountInfo = {}
        setApiSchemaData({ ...apiSchemaData })
        setAlertMessageForDisocunt("disocunt plan is not applicable to any of the items")
        setAlertMessageStatusForDisocunt(true);

      }
    }
    else {
      applyDiscountForDiscretionaryDiscount(discountPlanInfo);
    }

  }

  // const applyDiscount = async (item: any) => {

  //   console.log("discInfo from open order", item)
  //   let isAvailableDiscountItems = false;
  //   let isTableItemDataEmpty = false;

  //   // if (tableItemData?.length === 0) {
  //   //   isTableItemDataEmpty = true;
  //   // }

  //   // if (isTableItemDataEmpty) {
  //   //   setAlertMessageForDisocunt("Please add items ");
  //   //   setAlertMessageStatusForDisocunt(true);
  //   //   // document.getElementsByName("randomComboBoxUnique")[0].value = "";
  //   //   return;
  //   // }

  //   // if (item?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
  //   //   applyDiscountForDiscretionaryDiscount(item);
  //   //   return;
  //   // }

  //   // tableItemData?.map((items) => {
  //   //   if (items?.discountInfo?.isDiscountApplicable) {
  //   //     isAvailableDiscountItems = true;
  //   //   }
  //   // });

  //   // if (item?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
  //   //   let tempTotalAfterDiscount = apiSchemaData?.totalAfterDiscount;
  //   //   let tempApiSchemaData = { ...apiSchemaData };
  //   //   tempApiSchemaData.discountInfo = {
  //   //     planId: item?.planId,
  //   //     planCategory: item?.planCategory,
  //   //     planName: item?.planName,
  //   //     discountInfo: {
  //   //       discountType: item?.discountInfo?.discountType,
  //   //       discountValue: item?.discountInfo?.discountValue,
  //   //     },
  //   //     isApprovalRequired: item?.isApprovalRequired,
  //   //     isDocumentsRequired: item?.isDocumentsRequired,
  //   //     // discountRules:item?.discountRules
  //   //   };
  //   //   setIsSelectedDiscretionaryDisocunt(true);

  //   //   if (item?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
  //   //     tempTotalAfterDiscount =
  //   //       apiSchemaData?.totalAfterDiscount -
  //   //       (apiSchemaData?.totalAfterDiscount *
  //   //         item?.discountInfo?.discountValue) /
  //   //         100;
  //   //   }
  //   //   if (item?.discountInfo?.discountType === DiscountType.RUPEE) {
  //   //     tempTotalAfterDiscount =
  //   //       apiSchemaData?.totalAfterDiscount - item?.discountInfo?.discountValue;
  //   //   }

  //   //   if (item?.isApprovalRequired === true) {
  //   //     item.discountStatus = DiscountStatus.pending;
  //   //     tempApiSchemaData.discountInfo.discountStatus = DiscountStatus.pending;
  //   //   } else {
  //   //     item.discountStatus = DiscountStatus.canProceed;
  //   //     tempApiSchemaData.discountInfo.discountStatus =
  //   //       DiscountStatus.canProceed;
  //   //   }

  //   //   let tempTableItemData = [...tableItemData];

  //   //   tempTableItemData?.map((items: any) => {
  //   //     if (items?.discountInfo?.discount) {
  //   //       items.discountInfo.discount = 0;
  //   //       items.priceAfterDiscount =
  //   //         Number(items?.unitPrice) * Number(items?.quantity);
  //   //       items.totalAfterDiscount = Number(
  //   //         items?.unitPrice * items?.quantity + items?.taxAmount
  //   //       ).toFixed(2);
  //   //     }
  //   //   });

  //   //   tempApiSchemaData.totalAfterDiscount = tempTotalAfterDiscount;
  //   //   tempApiSchemaData.customerToPay = tempTotalAfterDiscount;
  //   //   tempApiSchemaData.lineItems = tempTableItemData;
  //   //   // setDiscountInfo({ ...item });
  //   //   setTableItemData([...tempTableItemData]);
  //   //   setApiSchemaData({ ...tempApiSchemaData });
  //   // }

  //   // else {

  //   //updating discounts info for line items according to discounts priority

  //   // if(apiSchemaData?.discountInfo?.planId){
  //     for(const lineItem of tableItemData) {
  //       if (lineItem?.discountInfo?.isDiscountApplicable === true) {
  //         const { discountType, discountValue, discountRule } = await getDiscounntValue(
  //           lineItem,
  //           discountInfo
  //         );
  //         console.log(
  //           discountType,
  //           discountValue,
  //           discountRule,
  //           "discountValuediscountValuediscountValuediscountValue"
  //         );
  //         lineItem.discountInfo.discountType = discountType
  //           ? discountType
  //           : DiscountType?.PERCENTAGE;
  //         lineItem.discountInfo.discount = discountValue ? discountValue : 0;
  //         lineItem.discountInfo.discountRule = discountRule
  //       }
  //       setTableItemData([...tableItemData]);
  //     }
  //     if (isAvailableDiscountItems === false) {
  //       setAlertMessageForDisocunt(
  //         "None of the items is applicable for discounts"
  //       );
  //       setAlertMessageStatusForDisocunt(true);
  //       // document.getElementsByName("randomComboBoxUnique")[0].value = "";
  //       return;
  //     }
  //   // }

  //   // setDiscountInfo({ ...item });
  //   let tempTableItemData = [...tableItemData];


  //   // tempTableItemData?.map((res) => {

  //   //   if (
  //   //     res?.discountInfo?.isDiscountApplicable &&
  //   //     res?.discountInfo?.discountPercent
  //   //   ) {
  //   //     res.priceAfterDiscount = res.unitPrice;
  //   //     res.discountInfo.discountPercent = 0;
  //   //   }
  //   // });

  //   let priceOfItemLessThanDiscount = false;

  //   tempTableItemData = tableItemData?.map((res) => {
  //     if (res?.discountInfo?.isDiscountApplicable) {
  //       // res.discountInfo.discountType = item?.discountInfo?.discountType;
  //       // res.discountInfo.discount = item?.discountInfo?.discountValue;
  //       console.log("reshggfhdsg", res);
  //       if (res?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
  //         res.priceAfterDiscount =
  //           res?.unitPrice * res?.quantity -
  //           (res?.unitPrice * res?.quantity * res?.discountInfo?.discount) /
  //             100;
  //         res.priceAfterDiscount = returnNumberInDecimal(
  //           res?.priceAfterDiscount
  //         );
  //         console.log("987886876", res?.priceAfterDiscount);
  //         setTableItemData([...tempTableItemData]);
  //       } else if (item?.discountInfo?.discountType === DiscountType.RUPEE) {
  //         let tempPriceAfterDiscount =
  //           res.unitPrice * res.quantity - res?.discountInfo?.discount;

  //         if (tempPriceAfterDiscount < 0) {
  //           itemsFromRateCard?.map((rateCardItem: any) => {
  //             if (
  //               rateCardItem?.sku?.skuId == res.itemId &&
  //               rateCardItem?.rateCardId == res?.rateCardInfo?.rateCardId
  //             ) {
  //               res.discountInfo.discount = rateCardItem?.sku?.discountPercent;
  //               res.discountInfo.discountType = DiscountType.PERCENTAGE;
  //               res.priceAfterDiscount = rateCardItem?.sku?.discountPercent
  //                 ? rateCardItem?.sku?.skuPrice *
  //                     rateCardItem?.sku?.skuQuantity -
  //                   (rateCardItem?.sku?.skuPrice *
  //                     rateCardItem?.sku?.skuQuantity *
  //                     rateCardItem?.sku?.discountPercent) /
  //                     100
  //                 : rateCardItem?.sku?.skuPrice;
  //             }
  //           });
  //           priceOfItemLessThanDiscount = true;
  //         } else {
  //           // res.priceAfterDiscount = returnNumberInDecimal(tempPriceAfterDiscount);
  //           priceOfItemLessThanDiscount = false;
  //         }

  //         setTableItemData([...tempTableItemData]);
  //       }
  //     }
  //   });

  //   console.log("item778999", tempTableItemData, tableItemData);
  //   if (!priceOfItemLessThanDiscount) {
  //     apiSchemaData.discountInfo = {
  //       planId: item?.planId,
  //       planCategory: item?.planCategory,
  //       planName: item?.planName,
  //       discountInfo: {
  //         discountType: item?.discountInfo?.discountType,
  //         discountValue: item?.discountInfo?.discountValue,
  //       },
  //       isApprovalRequired: item?.isApprovalRequired,
  //       isDocumentsRequired: item?.isDocumentsRequired,
  //       // discountRules:item?.discountRules
  //     };
  //     setDiscountInfo({ ...item });
  //   }

  //   if (priceOfItemLessThanDiscount) {
  //     setAlertMessageForDisocunt(
  //       "Discount not applicable for items which has less price than discount"
  //     );
  //     setAlertMessageStatusForDisocunt(true);
  //     setDiscountInfo({ ...{} });
  //     apiSchemaData.discountInfo = {};
  //   }

  //   if (item?.isApprovalRequired === true) {
  //     item.discountStatus = DiscountStatus.pending;
  //     apiSchemaData.discountInfo.discountStatus = DiscountStatus.pending;
  //   } else {
  //     // item.discountStatus = DiscountStatus.canProceed;
  //     apiSchemaData.discountInfo.discountStatus = DiscountStatus.canProceed;
  //   }
  //   console.log(apiSchemaData, item, "applyDiscount Information");
  //   setApiSchemaData({ ...apiSchemaData });
  // };
  // };
  const approveDiscount = () => {
    apiSchemaData.discountInfo.discountStatus = DiscountStatus.approved;
    setApiSchemaData({ ...apiSchemaData });
    updateHandler();

    // ordersService.updateApproval(approvalLogId, loggedInUser.email, ApprovalStatus.APPROVED).then((res) =>{
    // })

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

    // ordersService.updateApproval(approvalLogId, loggedInUser.email, ApprovalStatus.REJECTED).then((res) =>{
    // })
    updateHandler();
    Router.push({
      pathname: "../billing/pendingDiscountOrders",
    });
  };

  // useEffect(() => {
  //   if (apiSchemaData?.discountInfo || apiSchemaData?.discountInfo?.planName != ""){
  //     applyDiscount(discountInfo)
  //   }
  // }, [tableItemData])

  const onItemSelected = async (items: any) => {
    // alert(`${JSON.stringify(discountInfo)}`);
    items.skuPrice = 0;
    const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
      items.rateCardId,
      items?.sku?.skuId
    ); //await axios.get(`${process.env.NEXT_PUBLIC_MEDEX_IAM}/${items.rateCardId}/sku/${items?.sku?.skuId}`)
    console.log(getSkuData, "getSkuData-123");
    items.sku = getSkuData?.data?.ratecardSku?.sku;
    let itemStatus: boolean = false;
    let compareId: any;

    if (items?.sku?.skuType === Sku_Type.SCM_PACKAGE) {
      let filters = {};
      filters["location_id"] =
        loggedInUser?.decodedTokenInfo?.facility?.facilityId;
      let scm_item_ids: any = [];
      items?.sku?.consumptionItems.map((scm: any) => {
        scm_item_ids.push(scm.item_variant_id);
      });
      if (scm_item_ids?.length > 0)
        filters["item_variant_id"] = scm_item_ids.toString();
      filters["departmentId"] = items?.sku?.departmentInfo?.departmentId
      console.log(filters, `filtersfiltersfilters`)

      try {
        await scmService.availableQuantity(filters);
      } catch (error) {
        console.log(error)
      }
    }

    // if (disco)

    let discountApplicableInfo = {
      isDiscountApplicable: items?.sku?.isDiscountApplicable
        ? items?.sku?.isDiscountApplicable
        : false,
      discountType: DiscountType.PERCENTAGE,
      discount: items?.sku?.discountPercent ? items?.sku?.discountPercent : 0,
    };

    if (!itemStatus) {
      if (items?.sku?.parameters?.length > 0) {
        items?.sku?.parameters?.map((params: any) => {
          let objparamsSchema = {
            parameterType: params,
            parameterValue: "",
          };
          parameters.push(objparamsSchema);
          objparamsSchema = {
            parameterType: "",
            parameterValue: "",
          };
        });
        setParameters(parameters);
      }

      if (items?.sku?.attachments?.length > 0) {
        items?.sku?.attachments?.map((params: any) => {
          let objAttachsSchema = {
            documentType: params,
            documentUrl: "",
          };
          attachmentInfo.push(objAttachsSchema);
          objAttachsSchema = {
            documentType: "",
            documentUrl: "",
          };
        });
        setAttachementInfo(attachmentInfo);
      }
      const group: any = {
        groupId: items?.skuGroup?.skuGroupId
          ? items?.skuGroup?.skuGroupId
          : items?.sku?.skuGroup?.skuGroupId,
        groupName: items?.skuGroup?.skuGroupName
          ? items?.skuGroup?.skuGroupName
          : items?.sku?.skuGroup?.skuGroupName
            ? items?.sku?.skuGroup?.skuGroupName
            : "Consultation",
        sacNumber: items?.sku?.skuGroup?.sacNumber,
      };

      const subGroup = {
        subGroupId: items?.skuSubGroup?.skuSubGroupId
          ? items?.skuSubGroup?.skuSubGroupId
          : items?.sku?.skuSubGroup?.skuSubGroupId,
        subGroupName: items?.skuSubGroup?.skuSubGroupName
          ? items?.skuSubGroup?.skuSubGroupName
          : items?.sku?.skuSubGroup?.skuSubGroupName
            ? items?.sku?.skuSubGroup?.skuSubGroupName
            : items?.speciality,
      };

      if (!apiSchemaData?.discountInfo?.planId) {
      }
      const targetFacilityInfo = items?.targetFacilityInfo?.facilityId
        ? items?.targetFacilityInfo
        : {
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          facilityName:
            loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        };
      const chargeHeadInfo = {
        chargeHeadId: items?.sku?.chargeHeadInfo?.chargeHeadId ? items?.sku?.chargeHeadInfo?.chargeHeadId : items?.chargeHeadInfo?.chargeHeadId,
        chargeHeadName: items?.sku?.chargeHeadInfo?.chargeHeadName ? items?.sku?.chargeHeadInfo?.chargeHeadName : items?.chargeHeadInfo?.chargeHeadName,
      };
      const careProviderInfo = {
        careProviderId: items?.doctorId,
        careProviderName: items?.doctorName,
        specialityInfo: {
          specialityId: items?.specialityInfo?.specialityId,
          specialityName: items?.specialityInfo?.specialityName
            ? items?.specialityInfo?.specialityName
            : items?.speciality,
        },
        visitType: items?.typeOfVisit,
      };

      let lineItemsSchema = {
        rateCardInfo: {
          rateCardId: items?.rateCardId,
          rateCardName: items?.rateCardName,
        },

        itemId: items?.skuId
          ? items?.skuId
          : items?.sku?.skuId
            ? items?.sku?.skuId
            : items?.doctorId,
        itemName: items?.skuName
          ? items?.skuName
          : items?.sku?.skuName
            ? items?.sku?.skuName
            : items?.doctorName,
        itemCode: items?.skuCode ? items?.skuCode : items?.sku?.skuCode,
        isIncrementAllowed: items?.isIncrementAllowed
          ? items?.isIncrementAllowed
          : items?.sku?.isIncrementAllowed,
        isDecrementAllowed: items?.isDecrementAllowed
          ? items?.isDecrementAllowed
          : items?.sku?.isDecrementAllowed,
        consumptionItems: items?.sku?.consumptionItems,
        itemDescription: items?.skuDescription
          ? items?.skuDescription
          : items?.sku?.skuDescription,
        itemType: items?.sku?.skuType ? items?.sku?.skuType : items?.skuType,
        serviceType: items?.sku?.serviceType
          ? items?.sku?.serviceType
          : items?.serviceType,
        chargeHeadInfo: chargeHeadInfo,
        sampleTypeInfo: {
          sampleTypeId: items?.sku?.sampleTypeInfo?.sampleTypeId
            ? items?.sku?.sampleTypeInfo?.sampleTypeId
            : items?.sampleTypeInfo?.sampleTypeId,
          sampleTypeName: items?.sku?.sampleTypeInfo?.sampleTypeName
            ? items?.sku?.sampleTypeInfo?.sampleTypeName
            : items?.sampleTypeInfo?.sampleTypeName,
        },
        departmentInfo: {
          departmentId: items?.sku?.departmentInfo?.departmentId
            ? items?.sku?.departmentInfo?.departmentId
            : items?.departmentInfo?.departmentId,
          departmentName: items?.sku?.departmentInfo?.departmentName
            ? items?.sku?.departmentInfo?.departmentName
            : items?.departmentInfo?.departmentName,
        },
        contrast: items?.sku?.contrast,
        requiredFilms: items?.sku?.requiredFilms,
        suggestedScmItems: items?.sku?.suggestedScmItems,
        filmsUsed: items?.sku?.filmsUsed,
        isHomeCollectionApplicable: items?.sku?.isHomeCollectionApplicable,
        isConsentRequired: items?.sku?.isConsentRequired,
        isCombinedTest: items?.sku?.isCombinedTest,
        careProviderInfo: careProviderInfo,
        status: LineItemStatus.CREATED,
        cancelRequestRaised: false,
        parameters: parameters,
        attachments: attachmentInfo,
        inclusions: items?.sku?.inclusions
          ? items?.sku?.inclusions
          : items?.inclusions
            ? items?.inclusions
            : [],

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
              : items?.visitCharge * 1
                ? items?.visitCharge * 1
                : items?.skuPrice,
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
        priceAfterDiscount:
          items?.sku?.isDiscountApplicable &&
            items?.sku?.discountPercent &&
            !apiSchemaData?.discountInfo?.planId
            ? items?.sku?.skuPrice * items?.sku?.skuQuantity -
            (items?.sku?.skuPrice *
              items?.sku?.skuQuantity *
              items?.sku?.discountPercent) /
            100
            : items?.sku?.skuPrice
              ? items?.sku?.skuPrice
              : items?.visitCharge,
        discountInfo: discountApplicableInfo,
        targetFacilityInfo: targetFacilityInfo,
        remarks: "",
        isCancelledAfterPostBill: false,
        taxAmount: 0,
        taxAfterDiscount: 0,
        sponsorshipAmount: 0,
      };
      if (lineItemsSchema.isIncrementAllowed === true) {
        lineItemsSchema.minimumUnitPrice = lineItemsSchema?.unitPrice;
      }
      if (lineItemsSchema.isDecrementAllowed === true) {
        lineItemsSchema.maximumUnitPrice = lineItemsSchema?.unitPrice;
      }
      if (consultationData?.sku?.skuType === Sku_Type.CONSULTATION) {
        lineItemsSchema.itemType = consultationData?.sku?.skuType;
        lineItemsSchema.itemId = consultationData?.sku?.skuId;
        lineItemsSchema.itemName = consultationData?.sku?.skuName;
      }

      if (items?.sku?.skuType === Sku_Type.PACKAGE) {
        let inclusions: any = [];
        for (let j = 0; j < items?.sku?.inclusions?.length; j++) {
          let objInclusionsSchema = {};

          objInclusionsSchema.itemId = items?.sku?.inclusions?.[j]?.skuId;
          objInclusionsSchema.itemName = items?.sku?.inclusions?.[j]?.skuName;
          objInclusionsSchema.itemCode = items?.sku?.inclusions?.[j]?.skuCode;
          objInclusionsSchema.isCombinedTest =
            items?.sku?.inclusions?.[j]?.isCombinedTest;
          objInclusionsSchema.isConsentRequired =
            items?.sku?.inclusions?.[j]?.isConsentRequired;
          objInclusionsSchema.chargeHeadInfo =
            items?.sku?.inclusions?.[j]?.chargeHeadInfo;
          objInclusionsSchema.itemDescription =
            items?.sku?.inclusions?.[j]?.skuDescription;
          objInclusionsSchema.itemType = items?.sku?.inclusions?.[j]?.skuType;
          objInclusionsSchema.status = LineItemStatus.CREATED;
          (objInclusionsSchema.cancelRequestRaised = false),
            (objInclusionsSchema.statusLog = []);
          objInclusionsSchema.unitPrice = items?.sku?.inclusions?.[j]?.skuPrice;
          objInclusionsSchema.quantity = items?.sku?.inclusions?.[j]?.quantity
            ? items?.sku?.inclusions?.[j]?.quantity
            : 1;
          objInclusionsSchema.price = items?.sku?.inclusions?.[j]?.skuPrice * 1;
          objInclusionsSchema.group = {
            groupId: items?.sku?.inclusions?.[j]?.skuGroup?.skuGroupId,
            groupName: items?.sku?.inclusions?.[j]?.skuGroup?.skuGroupName,
          };
          objInclusionsSchema.subGroup = {
            subGroupId: items?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupId,
            subGroupName:
              items?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
          };

          objInclusionsSchema.taxGroupInfo = items?.sku?.inclusions?.[j]
            .taxGroup
            ? items?.sku?.inclusions?.[j].taxGroup
            : "";
          (objInclusionsSchema.serviceType = items?.sku?.inclusions?.[j]
            ?.serviceType
            ? items?.sku?.inclusions?.[j]?.serviceType
            : items?.inclusions?.[j].serviceType),
            (objInclusionsSchema.sampleTypeInfo = {
              sampleTypeId: items?.sku?.inclusions?.[j]?.sampleTypeInfo
                ?.sampleTypeId
                ? items?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeId
                : items?.inclusions?.[j].sampleTypeInfo?.sampleTypeId,
              sampleTypeName: items?.sku?.inclusions?.[j]?.sampleTypeInfo
                ?.sampleTypeName
                ? items?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeName
                : items?.inclusions?.[j].sampleTypeInfo?.sampleTypeName,
            }),
            (objInclusionsSchema.departmentInfo = {
              departmentId: items?.sku?.inclusions?.[j]?.departmentInfo
                ?.departmentId
                ? items?.sku?.inclusions?.[j]?.departmentInfo?.departmentId
                : items?.inclusions?.[j].departmentInfo?.departmentId,
              departmentName: items?.sku?.inclusions?.[j]?.departmentInfo
                ?.departmentName
                ? items?.sku?.inclusions?.[j]?.departmentInfo?.departmentName
                : items?.inclusions?.[j].departmentInfo?.departmentName,
            }),
            (objInclusionsSchema.taxGroupInfo = items?.sku?.inclusions?.[j]
              .taxGroup
              ? items?.sku?.inclusions?.[j].taxGroup
              : "");
          inclusions.push(objInclusionsSchema);
        }

        lineItemsSchema.inclusions = inclusions;
      }

      //#region
      // let lineItem = {
      //   rateCardId: items?.rateCardId ? items?.rateCardId : items?.planId,
      //   rateCardName: items?.rateCardName
      //     ? items?.rateCardName
      //     : items?.planName,
      //   itemId: items?.skuId ? items?.skuId : items?.sku?.skuId,
      //   itemName: items?.skuName
      //     ? items?.skuName
      //     : items?.sku?.skuName
      //     ? items?.sku?.skuName
      //     : items?.doctorName,
      //   itemCode: items?.skuCode ? items?.skuCode : items?.sku?.skuCode,
      //   itemDescription: items?.skuDescription
      //     ? items?.skuDescription
      //     : items?.sku?.skuDescription,
      //   itemType: items?.skuType ? items?.skuType : items?.sku?.skuType,
      //   inclusions: items?.inclusions ? items?.inclusions : [],
      //   unitPrice:
      //     // items?.skuPrice === 0 || items?.skuPrice
      //     //   ? items?.skuPrice
      //     //   : items?.sku?.itemPrice,
      //     items?.sku?.skuPrice ||
      //     (items?.newVisitTariff &&
      //       apiSchemaData?.orderType !== MedexOrderType.CUSTOM &&
      //       items?.visitCharge &&
      //       apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
      //       ? items?.sku?.skuPrice
      //         ? items?.sku?.skuPrice
      //         : items?.visitCharge
      //       : items?.skuPrice,
      //   quantity: items?.skuQuantity ? items?.sku?.itemQuantity : 1,
      //   price:
      //     items?.skuPrice * (items?.quantity ? items?.quantity : 1)
      //       ? items?.skuPrice * (items?.quantity ? items?.quantity : 1)
      //       : items?.sku?.skuPrice
      //       ? items?.sku?.skuPrice *
      //         (items?.sku?.quantity ? items?.sku?.quantity : 1)
      //       : items?.visitCharge * 1,
      //   taxInfo: items?.sku?.taxGroup?.taxGroupId
      //     ? items?.sku?.taxGroup?.taxGroupId
      //     : items?.taxGroup?.taxGroupId,
      //   group: group,
      //   subGroup: subGroup,
      //   discountInfo: discountApplicableInfo,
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
      //#endregion

      setConsultationData({});

      //#region 

      // if (
      //   apiSchemaData?.discountInfo?.planId &&
      //   apiSchemaData?.discountInfo?.planCategory ==
      //   DiscountApplyingAs.DiscretionaryDiscount &&
      //   discountApplicableInfo?.isDiscountApplicable
      // ) {
      //   apiSchemaData.rateCardInfo.rateCardName = items?.rateCardName;
      //   apiSchemaData.rateCardInfo.rateCardId = items?.rateCardId;
      //   setApiSchemaData({...apiSchemaData});
      //   // tableItemData.push(lineItemsSchema);
      // } else if (
      //   (apiSchemaData?.discountInfo?.planId &&
      //     discountApplicableInfo?.isDiscountApplicable) ||
      //   (apiSchemaData?.discountInfo?.planId &&
      //     apiSchemaData?.discountInfo?.discountInfo?.discountType ==
      //     DiscountType.RUPEE &&
      //     apiSchemaData?.discountInfo?.discountInfo?.discountValue <
      //     items?.sku?.skuPrice &&
      //     discountApplicableInfo?.isDiscountApplicable)
      // ) {
      //   (discountApplicableInfo.discountType =
      //     apiSchemaData?.discountInfo?.discountInfo?.discountType),
      //     (discountApplicableInfo.discount =
      //       !apiSchemaData?.discountInfo?.planId ||
      //         apiSchemaData?.discountInfo?.discountStatus ==
      //         DiscountStatus.rejected
      //         ? items?.sku?.discountPercent
      //         : apiSchemaData?.discountInfo?.discountInfo?.discountValue);
      //   lineItemsSchema.priceAfterDiscount =
      //     lineItemsSchema.unitPrice * lineItemsSchema.quantity -
      //     (lineItemsSchema.unitPrice *
      //       lineItemsSchema.quantity *
      //       apiSchemaData?.discountInfo?.discountInfo?.discountValue) /
      //     100;
      // } else if (!apiSchemaData?.discountInfo?.planId) {
      //   (discountApplicableInfo.discountType = DiscountType.PERCENTAGE),
      //     (discountApplicableInfo.discount = items?.sku?.discountPercent
      //       ? items?.sku?.discountPercent
      //       : 0);
      // }
      // if (
      //   apiSchemaData?.discountInfo?.planId &&
      //   discountApplicableInfo?.isDiscountApplicable &&
      //   apiSchemaData?.discountInfo?.discountInfo?.discountType ==
      //   DiscountType.RUPEE &&
      //   apiSchemaData?.discountInfo?.discountInfo?.discountValue >
      //   items?.sku?.skuPrice
      // ) {
      //   (discountApplicableInfo.discountType = DiscountType.PERCENTAGE),
      //     (discountApplicableInfo.discount = items?.sku?.discountPercent);
      // }

      // if (
      //   apiSchemaData?.discountInfo?.planId &&
      //   apiSchemaData?.discountInfo?.discountStatus ==
      //   !DiscountStatus.rejected &&
      //   discountApplicableInfo?.isDiscountApplicable
      // ) {
      //   if (
      //     apiSchemaData?.discountInfo?.discountInfo?.discountType ===
      //     DiscountType.PERCENTAGE
      //   ) {
      //     lineItemsSchema.discountInfo.discountType =
      //       apiSchemaData?.discountInfo?.discountInfo?.discountType;
      //     lineItemsSchema.discountInfo.discount =
      //       apiSchemaData?.discountInfo?.discountInfo?.discountValue;
      //     lineItemsSchema.priceAfterDiscount =
      //       lineItemsSchema.unitPrice * lineItemsSchema.quantity -
      //       (lineItemsSchema.unitPrice *
      //         lineItemsSchema.quantity *
      //         apiSchemaData?.discountInfo?.discountInfo?.discountValue) /
      //       100;
      //     // if(lineItemsSchema.priceAfterDiscount<0){lineItemsSchema.priceAfterDiscount=0}
      //   } else if (
      //     apiSchemaData?.discountInfo?.discountInfo?.discountType ===
      //     DiscountType.RUPEE
      //   ) {
      //     lineItemsSchema.discountInfo.discountType =
      //       apiSchemaData?.discountInfo?.discountInfo?.discountType;
      //     lineItemsSchema.discountInfo.discount =
      //       apiSchemaData?.discountInfo?.discountInfo?.discountValue;
      //     const tempPriceAfterDiscount =
      //       lineItemsSchema.unitPrice * lineItemsSchema.quantity -
      //       apiSchemaData?.discountInfo?.discountInfo?.discountValue;
      //     if (tempPriceAfterDiscount < 0) {
      //       lineItemsSchema.priceAfterDiscount = 0;
      //       // lineItemsSchema.price=0
      //       // lineItemsSchema.netValue=0
      //     } else {
      //       lineItemsSchema.priceAfterDiscount = tempPriceAfterDiscount;
      //     }
      //   }
      // }
      //#endregion

      apiSchemaData.rateCardInfo.rateCardName = items?.rateCardName;
      apiSchemaData.rateCardInfo.rateCardId = items?.rateCardId;

      setApiSchemaData({ ...apiSchemaData });
      tableItemData.push({ ...lineItemsSchema });
    }
    setTableItemData([...tableItemData]);
    // console.log("apiSchemaData9876543", apiSchemaData?.discountInfo?.planName, discountInfo)

    // if (
    //   (discountInfo?.discountInfo?.planId !== undefined ) 
    //   //  || (apiSchemaData?.orderId !== null || apiSchemaData?.orderId !== undefined)
    // ) {
    // alert("hi")

    // applyDiscountPlan(discountInfo, tableItemData)
    console.log(apiSchemaData?.discountInfo, discountInfo, "discountInfodiscountInfo")
    if (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
      console.log("applying disc disc")
      applyDiscountForDiscretionaryDiscount(apiSchemaData?.discountInfo, tableItemData)
    }
    else if ((discountInfo?.planId)) {
      console.log("applying line item wise disc")
      applyDiscountPlan(discountInfo, tableItemData)
    }
    // applyDiscount(discountInfo);
    // }
    return tableItemData;
  };

  const orderData = async (objOrderId) => {
    setFulfillmentData(() => []);
    const data = await fulfillmentService.getFulfillmentByOrderId(objOrderId);
    setFulfillmentData([...data?.data?.fullfillmentData]);
  };

  useEffect(() => {
    orderData(objOrderId);
  }, [objOrderId]);

  const getApprovalAuthorityForDiscount = async (orderId: any) => {
    console.log("apiSchemaData getApprovalAuthorityForDiscount", apiSchemaData)
    if (
      apiSchemaData?.discountInfo?.planCategory ==
      DiscountApplyingAs.DiscretionaryDiscount
    ) {
      console.log("getApprovalAuthorityForDiscount")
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
          console.log(res, `createApprovallog`)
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
    sendingOrderIdToTemplateHandler(
      currentAuthorityApprover?.email,
      approvalsList,
      approvalHierarchyId,
      orderId
    );
  };

  const saveOrderAsDraft = () => {

    // console.log(isDiscountCleared, apiSchemaData, "api info disc applied")
    // if (isDiscountCleared) {
    //   apiSchemaData.discountInfo = {};
    // }
    const tempTableItemData = tableItemData;
    tempTableItemData?.map((lineItemsData: any, idx: any) => {
      if (
        lineItemsData?.discountInfo?.discountType === DiscountType.PERCENTAGE &&
        Number(lineItemsData?.discountInfo?.discount) > 0
        && !isDiscountCleared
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
    let openDate = moment(new Date()).unix();
    apiSchemaData.openInfo.openedAt = openDate;
    // apiSchemaData.status = MedexOrderStatus.OPEN;
    apiSchemaData.orderType = MedexOrderType.RETAIL;
    apiSchemaData.lineItems = tempTableItemData;
    apiSchemaData.status = MedexOrderStatus.OPEN;

    if (
      apiSchemaData?.discountInfo?.planCategory ===
      DiscountApplyingAs.DiscretionaryDiscount &&
      !isDiscountCleared &&
      (apiSchemaData.status == MedexOrderStatus.NEW ||
        apiSchemaData.status == MedexOrderStatus.OPEN)
    ) {
      apiSchemaData.discountInfo.approverInfo=discountApprover;
      apiSchemaData.customerToPay = apiSchemaData.totalAfterDiscount;
      apiSchemaData.dueAmount = apiSchemaData.totalAfterDiscount;
    }
    for (const itemData of tempTableItemData) {
      apiSchemaData.taxAfterDiscount = Number(apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0) + Number(itemData?.taxAfterDiscount)
    }
    console.log(apiSchemaData, "saveOrderAsDraft");
    ordersService.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        setOrderId(res?.data?.orderId);
        let tempApiData = { ...apiSchemaData };
        apiSchemaData.orderId = res?.data?.orderId;
        paymentOrderCreate.orderRefId = res?.data?.orderId;
        setEstimateOrderId(res?.data?.orderId);

        if (estimateRoutingStatus) {
          setShowPopupEstimate(true);
        }
        setTitleDatavalue("Created Successfully");
        setOpen(true);
      } else {
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    });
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
      </div>
      <div>
        {alertMessageForDiscount && (
          <AlertMesseages
            open={alertMessageStatusForDisocunt}
            setOpen={setAlertMessageStatusForDisocunt}
            message={alertMessageForDiscount}
          />
        )}
      </div>

      <div>
        <DownloadPopupEstimate
          orderID={estimateOrderId}
          open={showPopupEstimate}
          setOpen={setShowPopupEstimate}
          printEstimate={printEstimate}
          setPrintEstimate={setPrintEstimate}
        />
      </div>

      <div>
        <CreditNotePopup
          creditNoteID={creditNoteId}
          open={creditNotePopup}
          setOpen={setCreditNotePopup}
        />
      </div>
      {/* <div>
        {alertMessageStatus ? (
          <AlertMesseages
            open={alertMessageStatus}
            setOpen={setAlertMessageStatus}
            message={alertMessage}
          />
        ) : null}

      </div> */}

      <div className="flex flex-col h-screen">
        <div className="border-b">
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
            orderID={apiSchemaData.orderId}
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
            // setDiscountApprover = {setDiscountApprover}
            onlyRegFeeIsPresent={onlyRegFeeIsPresent}
          />
        </div>
        <div className="border-b">
          <BillCustomerInfo customerDetails={apiSchemaData} />
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-hide overflow-x-hidden mb-12">
          {apiSchemaData?.employerInfo?.employerId === null ||
            apiSchemaData?.employerInfo?.employerId === undefined ||
            apiSchemaData?.employerInfo?.employerId === "" ? null : (
            <BillSponsorInfo sponsorInfo={apiSchemaData?.employerInfo} />
          )}
          <div className="flex">
            <Reffered
              ApiData={apiSchemaData}
              setApiSchemaData={setApiSchemaData}
            />
          </div>
          {apiSchemaData?.status === MedexOrderStatus.CLOSED ? (
            <GenericDocUpload
              ApiData={apiSchemaData}
              setApiSchemaData={setApiSchemaData}
            />
          ) : null}

          <div className="flex">
            <PrescribedDoctor
              ApiData={apiSchemaData}
              setApiSchemaData={setApiSchemaData}
            />
          </div>

          <div>
            {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
              apiSchemaData?.status === MedexOrderStatus.NEW) &&
              apiSchemaData?.discountInfo?.discountStatus !==
              DiscountStatus?.approved
              ? (
                <BillAddItem
                  searchItemFrom={SearchItemFrom.RATE_CARD}
                  apiSchemaData={apiSchemaData?.customerInfo}
                  rateCardId={apiSchemaData?.rateCardInfo?.rateCardId}
                  onItemSelected={onItemSelected}
                  orderType={apiSchemaData?.orderType}
                  itemsFromRateCard={itemsFromRateCard}
                  setItemsFromRateCard={setItemsFromRateCard}
                  tableItemData={tableItemData}
                  setTableItemData={setTableItemData}
                // apiData = {apiSchemaData}
                />
              ) : null}
          </div>
          <div>
            {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
              apiSchemaData?.status === MedexOrderStatus.NEW) &&
              apiSchemaData?.discountInfo?.discountStatus !==
              DiscountStatus.approved ? (
              <BillAddDoctors
                searchItemFrom={SearchItemFrom.RATE_CARD}
                rateCardId={apiSchemaData?.rateCardInfo?.rateCardId}
                onItemSelected={onItemSelected}
                consultationData={consultationData}
                orderType={apiSchemaData?.orderType}
                ApiData={apiSchemaData}
                itemsFromRateCard={itemsFromRateCard}
                setItemsFromRateCard={setItemsFromRateCard}
                open={openConsultation}
                setOpen={setOpenConsultation}
                open={openConsultation}
                tableItemData={tableItemData}
              />
            ) : null}
          </div>
          {/* <VisitDetails /> */}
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
            applyDiscountPlan={applyDiscountPlan}
            discountInfo={discountInfo}
            applyDiscountForDiscretionaryDiscount={applyDiscountForDiscretionaryDiscount}
          />

          {getDiscountStatus && tableItemData?.length > 0 ? (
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
              applyDiscountForDiscretionaryDiscount={applyDiscountForDiscretionaryDiscount}
              isSelectedDiscretionaryDiscount={isSelectedDiscretionaryDiscount}
              setIsSelectedDiscretionaryDisocunt={setIsSelectedDiscretionaryDisocunt}
              discountApprover={discountApprover}
              setDiscountApprover={setDiscountApprover}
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
          />

          <ConsultationForm
            open={openConsultation}
            setOpen={setOpenConsultation}
            consultationData={consultationData}
            onItemSelected={onItemSelected}
            ApiData={apiSchemaData}
          />
          {apiSchemaData?.status === MedexOrderStatus.NEW ||
            apiSchemaData.status === MedexOrderStatus.OPEN ||
            (apiSchemaData?.status === MedexOrderStatus.PENDING &&
              !apiSchemaData?.isComingFromValueTransfer) ? null : (
            <TableList
              fulfillmentData={fulfillmentData}
              orderData={orderData}
              orderId={objOrderId}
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
