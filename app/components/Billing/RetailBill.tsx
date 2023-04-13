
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
import BillAddDoctors from '../../components/Billing/BillAddDoctors';
import { PatientTypeTags } from "../../models/medexUser";
import CheckoutPrint from "../Print/CheckoutPrint";
import GenericDocUpload from "./GenericDocUpload";
import PrescribedDoctor from "./PrescribedDoctor";
import scmService from "../../services/scm.service";
import { returnNumberInDecimal } from "./ReUsableFunctions";

const RetailBill = () => {
  const router = useRouter();
  const queryId: any = router.query?.visitId;
  let objOrderId: any = router.query.orderId;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );


  console.log(lineItemsSchema, "logged in user data");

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
  const [discountInfo, setDiscountInfo] = useState([]);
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
  const [totalRefundForPostBillDiscount, setTotalRefundForPostBillDiscount] = useState(0)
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
  const [isSelectedDiscretionaryDiscount, setIsSelectedDiscretionaryDisocunt] = useState(false)
  const [approvalHierarchyIdForDiscount, setApprovalHirarchyIdForDiscount] = useState("")
  const [parameters, setParameters] = useState([]);
  const [authorityApproverForDiscretionary, setAuthorityApproverForDiscretionary] = useState('')
  const [totalAfterDiscountForEmail, setTotalAfterDiscountForEmail] = useState(0)
  const [dueAmountForEmail, setDueAmountForEmail] = useState(0)
  const [refundableAmountForEmail, setRefundableAmountForEmail] = useState(0)
  const [amountPaidForEmail, setAmountPaidForEmail] = useState(0)
  const [totalAmountForEmail, setTotalAmountForEmail] = useState(0)
  const [attachmentInfo, setAttachementInfo] = useState([])
  const [actionDisabled, setActionDisabled] = useState(false)
  const [isDiscountCleared, setIsDiscountCleared] = useState(true)
  let estimateRoutingStatus = false;
  let creditNoteID;
  // let getDiscountStatus;

  const getData = async () => {
    setTableItemData([])
    setMappedItems([])
    // setApiSchemaData(apiSchemaFormat);
    apiSchemaData.lineItems = [];
    apiSchemaData.payments = [];
    apiSchemaData.status = "";
    let amountPaid = 0;
    try {
      if (router?.query?.orderId) {
        console.log('step 1 calling in orderId')
        const medexOrder = await ordersService
          .getOrderByOrderId(
            objOrderId,
            loggedInUser?.decodedTokenInfo?.facility?.facilityId
          )
          .then((res) => (
            res?.data?.order
          ));

        setDiscountInfo(medexOrder?.discountInfo);
        amountPaid = Number(medexOrder?.amountPaid);
        //localStorage.setItem("orderId", objOrderId);
        console.log(medexOrder, `medexOrdermedexOrder222`);
        const tempDiscountInfo = medexOrder?.discountInfo
        apiSchemaData.changelog = medexOrder?.changelog;
        apiSchemaFormat.orderId = objOrderId;
        apiSchemaFormat.checkoutId = medexOrder?.checkoutId;
        paymentOrderCreate.orderRefId = objOrderId;

        apiSchemaFormat.orderDisplayId = medexOrder?.orderDisplayId,
          apiSchemaFormat.orderId = medexOrder?.orderId;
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
        apiSchemaData.genericDocumentsUpload = medexOrder?.genericDocumentsUpload
        apiSchemaData.agreementInfo = medexOrder?.agreementInfo;
        // apiSchemaFormat.agreementInfo.agreementId =
        //   medexOrder?.agreementInfo?.agreementId;
        // apiSchemaFormat.agreementInfo.agreementName =
        //   medexOrder?.agreementInfo?.agreementName;
        // apiSchemaFormat.agreementInfo.sponsorshipPercent =
        //   medexOrder?.agreementInfo?.sponsorshipPercent;
        apiSchemaFormat.lineItems = medexOrder?.lineItems;
        apiSchemaData.discountInfo = medexOrder?.discountInfo;
        apiSchemaData.postBillDiscount = medexOrder?.postBillDiscount
        console.log(medexOrder, "apiSchemaFormat11");
        apiSchemaFormat.totalAmount = medexOrder?.totalAmount;
        apiSchemaFormat.employerToPay = medexOrder?.employerToPay;
        apiSchemaFormat.customerToPay = medexOrder?.customerToPay;
        apiSchemaFormat.amountPaid = amountPaid;

        apiSchemaFormat.discountInfo = tempDiscountInfo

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
        apiSchemaFormat.refundInfo = medexOrder?.refundInfo;
        apiSchemaFormat.prescribedInfo.doctorId = medexOrder?.prescribedInfo?.doctorId
        apiSchemaFormat.prescribedInfo.doctorName = medexOrder?.prescribedInfo?.doctorName
        apiSchemaFormat.refundPatientDepositInfo = medexOrder?.refunrefundPatientDepositInfo

        apiSchemaFormat.payments = medexOrder?.payments;
        apiSchemaFormat.supportedDocuments = medexOrder?.supportedDocuments;
        apiSchemaFormat.orderType = medexOrder?.orderType;
        apiSchemaFormat.sponsorInfo = medexOrder?.sponsorInfo;

        setTableItemData(() => medexOrder?.lineItems);
        //apiSchemaData.push(apiSchemaFormat)
        console.log(medexOrder?.discountInfo, apiSchemaFormat?.discountInfo, 'medexOrder?.discountInfo')
        console.log(apiSchemaFormat, 'setting api of order 1')
        setApiSchemaData(() => apiSchemaFormat);
        console.log(medexOrder, "apiSchemaFormat order in order id func");

        setGetDiscountStatus(
          (
            await iamService.getPreferenceByPreferenceType(
              PREFERENCE_TYPES.BILLING
            )
          )?.preferenceInfo?.isDiscountEnabled &&
          medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT
        );
        setEmailConfiguration(
          await iamService.getPreferenceByPreferenceType(
            PREFERENCE_TYPES.AHLL_APPROVAL_AUTHORITIES
          )
        );
        
      }
      if (router?.query?.leadId) {
        console.log(router?.query?.leadId, "lead id")
        const getLead = await leadsService.getlead(router?.query?.leadId);
        const medexOrder = await usersService.getMedexUser(
          getLead?.data?.lead?.customerInfo?.medexUID
        );
        console.log(getLead, medexOrder, "user while billing")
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
          console.log(lineItemsSchema, "testLineItemsSchema");
          tableItemData.push(lineItemsSchema);
          setTableItemData([...tableItemData]);
        }
        apiSchemaFormat.orderDisplayId = "";
        // apiSchemaData.changelog = [];
        apiSchemaFormat.customerInfo.medexUID =
          getLead?.data?.lead?.customerInfo?.medexUID;
        apiSchemaFormat.prescribedInfo.doctorId = apiSchemaFormat.prescribedInfo?.doctorId
        apiSchemaFormat.prescribedInfo.doctorName = apiSchemaFormat.prescribedInfo?.doctorName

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
        apiSchemaFormat.discountInfo = {};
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
          refundMode: "",
          refundAmount: 0,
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
        apiSchemaFormat.payments = [];
        apiSchemaFormat.supportedDocuments = [];
        apiSchemaFormat.orderType = MedexOrderType.RETAIL;
        apiSchemaFormat.status = MedexOrderStatus.NEW; //MedexOrderStatus.OPEN;
        setApiSchemaData(() => apiSchemaFormat);

        const rateCards: any = await iamService.getPreferenceByPreferenceType(
          PREFERENCE_TYPES.RATE_CARDS
        );
        const collectRateCardId: any = [];
        rateCards?.preferenceInfo?.rateCards?.map((rateCardIds: any) => {
          collectRateCardId.push(rateCardIds.rateCardId);
        });
        const skuFromRateCards = await ratecardService.allRateCardSkus(
          collectRateCardId
        );
        const newSkuSchema: any = [];
        skuFromRateCards?.data?.rateCards?.map((item: any) => {
          item?.skus?.map((sku: any) => {
            const skuSchema = {
              clientId: item?.clientId,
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

        newSkuSchema.filter((items: any) =>
          getLead?.data?.lead?.lineItems.forEach((res: any) => {
            console.log("line items from leads", res)
            if (
              // items?.rateCardId === res?.rateCardInfo?.rateCardId &&
              items?.sku?.skuId === res?.skuId || items?.sku?.skuId === res?.itemId
            ) {
              console.log(items, `itemsitemsitems`);
              onItemSelected(items);
            }
          })
        );
        setGetDiscountStatus(
          (
            await iamService.getPreferenceByPreferenceType(
              PREFERENCE_TYPES.BILLING
            )
          )?.preferenceInfo?.isDiscountEnabled &&
          medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT
        );
        setEmailConfiguration(
          await iamService.getPreferenceByPreferenceType(
            PREFERENCE_TYPES.AHLL_APPROVAL_AUTHORITIES
          )
        );
        
        console.log(
          apiSchemaFormat,
          apiSchemaData,
          medexOrder,
          tableItemData,
          "apiSchemaFormat-apiSchemaData123456"
        );
      }
      if (queryId) {
        const medexOrder = await ordersService.getPDetailsByVisit(
          queryId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );

        //**************** Date Handler Function From reUsble Function Component starts  ******************/
        console.log(medexOrder, "retailSchemaData");
        console.log(medexOrder?.data?.ahllVisit, "edexOrder?.data?.ahllVisit");

        if (
          medexOrder?.data?.ahllVisit?.registrationInfo &&
          medexOrder?.data?.ahllVisit?.registrationInfo
            ?.registrationFeeStatus === "PENDING_PAYMENT" && tableItemData.length === 0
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
          console.log(lineItemsSchema, "testLineItemsSchema");
          tableItemData.push(lineItemsSchema);
          setTableItemData([...tableItemData]);
        }
        else {

        }

        apiSchemaFormat.orderDisplayId = "";
        apiSchemaData.changelog = [];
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
        apiSchemaFormat.customerInfo.appUserInfo = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserInfo
        apiSchemaFormat.prescribedInfo.doctorId = ""
        apiSchemaFormat.prescribedInfo.doctorName = ""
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
          refundMode: "",
          refundAmount: 0,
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
        apiSchemaFormat.employerInfo.employeeId =
          medexOrder?.data?.ahllVisit?.employerInfo?.employeeId;


        apiSchemaFormat.agreementInfo.agreementId = "";
        apiSchemaFormat.agreementInfo.agreementName = "";
        apiSchemaFormat.agreementInfo.sponsorshipPercent = "";
        apiSchemaFormat.lineItems = [];
        apiSchemaData.postBillDiscount = {}

        apiSchemaFormat.totalAmount = 0;
        apiSchemaFormat.employerToPay = 0;
        apiSchemaFormat.customerToPay = 0;
        apiSchemaFormat.amountPaid = 0;
        apiSchemaFormat.totalAfterDiscount = 0;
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

        apiSchemaFormat.payments = [];
        apiSchemaFormat.supportedDocuments = [];
        apiSchemaFormat.orderType = medexOrder?.data?.ahllVisit?.orderType;
        apiSchemaFormat.status = MedexOrderStatus?.NEW //"New Visit"; //MedexOrderStatus.OPEN;
        console.log(apiSchemaFormat, 'setting api of order 2')
        setApiSchemaData(() => apiSchemaFormat);
        console.log(
          apiSchemaFormat,
          apiSchemaData,
          medexOrder,
          tableItemData,
          "apiSchemaFormat-apiSchemaData123"
        );

        setGetDiscountStatus(
          (
            await iamService.getPreferenceByPreferenceType(
              PREFERENCE_TYPES.BILLING
            )
          )?.preferenceInfo?.isDiscountEnabled &&
          medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT
        );
        setEmailConfiguration(
          await iamService.getPreferenceByPreferenceType(
            PREFERENCE_TYPES.AHLL_APPROVAL_AUTHORITIES
          )
        );
        
      }
      getCreditNoteByPatientId();
    } catch (error: any) {
      console.log(error.message);
    }
  };

  console.log(apiSchemaData, "api schema data first");
  console.log(tableItemData, `tableItemDatatableItemData`);
  //====================================Create order ===============================

  const CreateOrdersData = async () => {
    let openDate = moment(new Date()).unix();
    apiSchemaData.openInfo.openedAt = openDate;
    // apiSchemaData.status = MedexOrderStatus.OPEN;
    apiSchemaData.orderType = MedexOrderType.RETAIL;

    apiSchemaData.genericDocumentsUpload = [];

    if (isDiscountCleared) {
      apiSchemaData.discountInfo = {}
    }

    if (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount && (apiSchemaData.status == MedexOrderStatus.NEW || apiSchemaData.status == MedexOrderStatus.OPEN)) {
      apiSchemaData.customerToPay = apiSchemaData.totalAfterDiscount
    }

    const tempTableItemData = tableItemData

    // if(Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)>0){
    tempTableItemData?.map((lineItemsData: any, idx: any) => {
      if (
        lineItemsData?.discountInfo?.discountType ===
        DiscountType.PERCENTAGE &&
        Number(lineItemsData?.discountInfo?.discount) > 0
      ) {
        let tempDiscountInRupees = ((lineItemsData?.price * lineItemsData?.quantity) *
          Number(lineItemsData?.discountInfo?.discount)) /
          100;
        lineItemsData.discountInRupees =returnNumberInDecimal(Number(tempDiscountInRupees))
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
    setTableItemData(tempTableItemData)

    // apiSchemaData.totalAfterDiscount = apiSchemaData.totalAfterDiscount * 100;
    console.log(apiSchemaData, 'setting api of order 3')
    setApiSchemaData(apiSchemaData);

    console.log(apiSchemaData, "api schema in create order");
    ordersService.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        setOrderId(res?.data?.orderId);
        let tempApiData = { ...apiSchemaData }
        console.log(tempApiData, apiSchemaData, "api data after creating order")
        apiSchemaData.orderId = res?.data?.orderId;
        paymentOrderCreate.orderRefId = res?.data?.orderId;
        setEstimateOrderId(res?.data?.orderId);

        if (apiSchemaData?.discountInfo?.planId && apiSchemaData?.discountInfo?.isApprovalRequired) {
          getApprovalAuthorityForDiscount(res?.data?.orderId)
        }
        if (estimateRoutingStatus) {
          setShowPopupEstimate(true);
        }

      } else {
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    });
  };
  console.log(sendingOrderIdFortemplate, "sendingOrderIdFortemplate");

  const sendingOrderIdToTemplateHandler = async (currentAuthorityApproverEmail: any, approvalsList: any, approvalHierarchyId: any, orderId: any) => {
    console.log(currentAuthorityApproverEmail, 'approvalHierarchyIdForDiscount')
    console.log(approvalsList, 'approvalsList')
    console.log(approvalHierarchyId, 'approvalHierarchyId')
    let approvalLogList = approvalsList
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
        <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}" style="background-color: #4caf50;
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
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{discountInRupees}}</td>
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
            <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}" style="background-color: #4caf50;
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

    // let source = ""; 
    // await iamService.getPreferenceByPreferenceType(PREFERENCE_TYPES.DISCOUNT_APPROVAL_TEMPLATE).then(
    //   (res:any) => source = res?.preferenceInfo.template)
    console.log(apiSchemaData, 'api schema data while sending mail')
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
        billNo: invoiceApiData?.invoiceDisplayId,
        emiSponsor: "",
        remarks: "",
        emiReqRaisedAt: "",
        amountDue: Math.round(dueAmountForEmail),
        lineItems: tableItemData,

        discountName: apiSchemaData?.discountInfo?.planName,
        discountPlanCategory: apiSchemaData?.discountInfo?.planCategory,
        discount: apiSchemaData?.discountInfo?.discountInfo?.discountType === DiscountType.PERCENTAGE ? `${apiSchemaData?.discountInfo?.discountInfo?.discountValue}%` :
          `${apiSchemaData?.discountInfo?.discountInfo?.discountValue}₹`,

        totalAmount: apiSchemaData?.totalAmount > 0 ? apiSchemaData?.totalAmount : totalAmountForEmail,
        afterDiscountAmount: Math.round(totalAfterDiscountForEmail),
        amountPaid: Math.round(apiSchemaData?.totalPaidAmount),
        discountInfo: {
          discountInfo: {
            discountType:
              apiSchemaData?.discountInfo?.discountInfo?.discountType,
            discountValue:
              apiSchemaData?.discountInfo?.discountInfo?.discountValue,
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


    if (process.env.NEXT_PUBLIC_AUTH0_ORIGIN === "http://localhost:3000" || process.env.NEXT_PUBLIC_AUTH0_ORIGIN === "https://ahll.play.medeintegra.app") {
      data.baseUrlRoute = "approvalEmail.html"
    } else if (process.env.NEXT_PUBLIC_AUTH0_ORIGIN === "https://ahll.demo.hng.one") {
      data.baseUrlRoute = "approvalEmailDemo.html"
    }

    if (data?.orderInfo?.lineItems?.length > 0) {
      data?.orderInfo?.lineItems?.map((item: any, idx: any) => {
        item.index = idx + 1
      })
    }
    console.log(data, "SendingData");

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
      .approvalEmailTriggering(emailBody.emails)
      .then((res: any) => {
        console.log(finalTemplateData, res, "ResponseMail");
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
    return item?.status === LineItemStatus.CANCEL_REQUESTED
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

  // console.log(dueAmount, "due amount to pass ");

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
    orderRefId: apiSchemaData?.orderId ? apiSchemaData?.orderId : "",
    lineItems: tableItemData,
    successCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${apiSchemaData?.orderId}`,
    failureCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${apiSchemaData?.orderId}`,
    webhookUrl: ordersService.ordersWebhookURL(),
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
    checkoutAmount: partialAmount
      ? Math.round(apiSchemaData?.customerToPay * 100)
      : Math.round(apiSchemaData?.totalAfterDiscount) * 100,
    checkoutStatus: "initiated",
    isAllowPartialPayment: true,
    totalDisocuntAmount: tableItemData?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return Number(accumulator) + (Number(item?.price) - Number(item?.priceAfterDiscount));
    },
      0),
    totalGstAmount: tableItemData?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return Number(accumulator) + Number(item?.taxAfterDiscount);
    },
      0),
  };

  console.log(paymentOrderCreate, "dueAmount");

  const exchangeToken = localStorage.getItem("exchangeToken");

  const updateOpenOrder = () => {
    console.log(apiSchemaData, "api data in create order");
    let tempApiSchemaData = { ...apiSchemaData }
    if (isDiscountCleared) {
      tempApiSchemaData.discountInfo = {}
      apiSchemaData.discountInfo = {}
    }
    if (tempApiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount && (tempApiSchemaData.status == MedexOrderStatus.NEW || tempApiSchemaData.status == MedexOrderStatus.OPEN)) {
      tempApiSchemaData.customerToPay = tempApiSchemaData.totalAfterDiscount
    }
    console.log(isDiscountCleared, 'isDiscountCleared')
    console.log(tempApiSchemaData, isDiscountCleared, 'setting api of order 4')
    setApiSchemaData(tempApiSchemaData)
    ordersService.createOrdersData(tempApiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.orderId = res?.data?.orderId;
        setApiSchemaData(apiSchemaData);
        console.log(apiSchemaData, 'setting api of order 5')
        if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
        } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./openBill");
        }
        if (estimateRoutingStatus) {
          setEstimateOrderId(res?.data?.orderId);
          console.log(res?.data?.orderId, "3order");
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
      const tempTableItemData = tableItemData

      // if(Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue)>0){
      tempTableItemData?.map((lineItemsData: any, idx: any) => {
        if (
          lineItemsData?.discountInfo?.discountType ===
          DiscountType.PERCENTAGE &&
          Number(lineItemsData?.discountInfo?.discount) > 0
        ) {
          let tempDiscountInRupees = ((lineItemsData?.price * lineItemsData?.quantity) *
            Number(lineItemsData?.discountInfo?.discount)) /
            100;
          lineItemsData.discountInRupees = returnNumberInDecimal(Number(tempDiscountInRupees))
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
      console.log(apiSchemaData, 'setting api of order 6')
      setApiSchemaData(apiSchemaData);

      ordersService.createOrdersData(apiSchemaData).then((res) => {
        let orderId = res?.data?.orderId;
        paymentOrderCreate.orderRefId = orderId;
        (paymentOrderCreate.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}`),
          (paymentOrderCreate.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}&print=no`),
          (paymentOrderCreate.checkoutAmount =
            partialAmount > 0
              ? Math.round(partialAmount * 100)
              : Math.round(apiSchemaData?.totalAfterDiscount) * 100);

        if (!apiSchemaData?.checkoutId) {
          checkoutService
            .paymentCheckoutCreate(paymentOrderCreate)
            .then((res) => {
              if (res?.data?.status === "Success") {
                console.log(res, "OrderCreate res");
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
                      console.log(razorpayLink, "razor pay link from visit id");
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
                console.log(res, "OrderCreate res");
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
              ? Math.round(partialAmount * 100)
              : Math.round(apiSchemaData?.totalAfterDiscount) * 100);

        if (!apiSchemaData?.checkoutId) {
          checkoutService
            .paymentCheckoutCreate(paymentOrderCreate)
            .then((res) => {
              if (res?.data?.status === "Success") {
                console.log(res, "OrderCreate res");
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
                      console.log(razorpayLink, "razor pay link from visit id");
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
                console.log(res, "OrderCreate res");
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
    } else if (
      apiSchemaData?.status === MedexOrderStatus.OPEN &&
      apiSchemaData?.checkoutId
    ) {
      apiSchemaData.lineItems = tableItemData;
      paymentOrderCreate.checkoutAmount =
        partialAmount > 0
          ? Math.round(apiSchemaData?.customerToPay * 100)
          : Math.round(apiSchemaData?.totalAfterDiscount) * 100;
      let checkout = paymentOrderCreate;
      console.log(paymentOrderCreate, apiSchemaData, `12312`);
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

    }
    else {
      apiSchemaData.lineItems = tableItemData;

      console.log(apiSchemaData, "apiSchemaData line items not updating....");
      ordersService.createOrdersData(apiSchemaData).then((res) => {
        let checkout = paymentOrderCreate;
        if (!apiSchemaData?.checkoutId) {
          paymentOrderCreate.checkoutAmount =
            partialAmount > 0
              ? Math.round(apiSchemaData?.customerToPay * 100)
              : Math.round(apiSchemaData?.customerToPay) * 100;
          console.log(paymentOrderCreate, "schema passing in !checkoutId");

          checkoutService
            .paymentCheckoutCreate(paymentOrderCreate)
            .then((res) => {
              if (res?.data?.status === "Success") {
                console.log(res, "OrderCreate res");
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

  console.log(paymentOrderCreate, "paymentOrderCreate");
  //=====================================update order ===================
  const updateOrderDetails = () => {
    if (apiSchemaData?.status === MedexOrderStatus.NEW) {
      apiSchemaData.status = MedexOrderStatus.OPEN;
    }
    if (apiSchemaData.discountInfo.discountStatus === DiscountStatus.pending) {
      apiSchemaData.status = MedexOrderStatus.DISCOUNT_PENDING
    }


    if (
      apiSchemaData.status === MedexOrderStatus.OPEN ||
      MedexOrderStatus.DISCOUNT_PENDING ||
      apiSchemaData.status === MedexOrderStatus.PENDING
    ) {
      if (router?.query?.visitId) {
        CreateOrdersData();
        if (!estimateRoutingStatus) {
          setTitleDatavalue("Created Successfully");

          setOpen(true);
          console.log(apiSchemaData, "api data in estimate routing");
        }
      } else {
        updateOpenOrder();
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
    console.log(apiSchemaData, "apiSchemaData in update handler");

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
    console.log(loggedInUser, "loggedinUser");
    const creditnote = await creditNoteService.getCreditnoteByPatientId(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      apiSchemaData?.customerInfo?.appUserId
    );

    creditnote?.data?.CreditNote?.map((creditNoteData: any) => {
      if (router?.query?.orderId === creditNoteData?.orderId) {
        console.log(creditnote?.data?.CreditNote, "creditNoteData");
        setCreditNoteId(creditNoteData?.creditNoteId);
      }
      console.log(creditNoteData, "kemfkefkef");
      creditNoteID = creditNoteData?.creditNoteId;
      //setCreditNotePopup(true);
    });
  };

  const canceRefund = () => {
    setCreditNoteModelPopup(true);
  };



  useEffect(() => {
    getData();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId, orderId,router?.query?.leadId,queryId]);


  useEffect(() => {
    if (router?.query?.print == 'yes' && apiSchemaData?.status == MedexOrderStatus?.CLOSED) {
      router.push(`/print/invoiceAfterCheckout?orderId=${objOrderId}&authToken=${exchangeToken}`),
        localStorage.setItem("orderIdForPayments", objOrderId)
    }
    else if (router?.query?.print == 'yes' && apiSchemaData?.status == MedexOrderStatus?.PENDING) {
      router.push(`/print/checkoutPrint?orderId=${objOrderId}`),
        localStorage.setItem("orderIdForPayments", objOrderId)
    }
  }, [apiSchemaData?.status])


  useEffect(() => {
    if (router?.query?.visitId && orderId) {
      router.push(
        `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${orderId}`
      );
      router.query.orderId = orderId;
      router.query.visitId = null;
    }
  }, [orderId]);


  const applyDiscountForDiscretionaryDiscount = async (discount) => {
    setIsSelectedDiscretionaryDisocunt(true)
    let tempApiData = { ...apiSchemaData }
    let tempTableItemData = [...tableItemData]
    let updatedTableItemData = []
    const discountInPercentage = Number(discount?.discountInfo?.discountValue)



    for (let i = 0; i < tempTableItemData.length; i++) {
      if (tempTableItemData[i]?.itemType !== Sku_Type.REGISTRATION) {
        const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(tempTableItemData[i]?.rateCardInfo?.rateCardId, tempTableItemData[i]?.itemId);
        console.log(getSkuData, i, 'getSkuDatagetSkuData')
        updatedTableItemData.push(getSkuData?.data?.ratecardSku)
      }
    }

    tempTableItemData?.map((presentItem: any) => {
      updatedTableItemData?.map((updatedItem: any) => {
        if (presentItem?.rateCardInfo?.rateCardId === updatedItem?.rateCardId && presentItem?.itemId === updatedItem?.sku?.skuId) {
          if (updatedItem?.sku?.isDiscountApplicable && updatedItem?.sku?.discountPercent >= 0) {
            presentItem.discountInfo.discountType = DiscountType.PERCENTAGE
            presentItem.discountInfo.discount = updatedItem?.sku?.discountPercent
            presentItem.priceAfterDiscount = presentItem?.unitPrice * presentItem?.quantity - ((presentItem?.unitPrice * presentItem?.quantity) * updatedItem?.sku?.discountPercent / 100)
            presentItem.totalAfterDiscount = (presentItem?.unitPrice * presentItem?.quantity - ((presentItem?.unitPrice * presentItem?.quantity) * updatedItem?.sku?.discountPercent / 100)) + presentItem?.taxAmount

            presentItem.totalAfterDiscretionary =
              presentItem.totalAfterDiscount -
              (presentItem.totalAfterDiscount * discountInPercentage) / 100;

            console.log(
              presentItem?.unitPrice * presentItem?.quantity,
              presentItem?.unitPrice * presentItem?.quantity,
              updatedItem?.sku?.discountPercent,
              updatedItem?.sku?.taxAmount,
              discountInPercentage,
              "totalAfterDiscretionary"
            );


            console.log(presentItem, updatedItem, 'updated item in disc')
            console.log(updatedItem?.sku?.skuPrice, updatedItem?.sku?.skuQuantity,
              updatedItem?.sku?.discountPercent, 'presentItem.priceAfterDiscount')

          }
        }
      })
    })

    setTableItemData([...tempTableItemData]);

    console.log(updatedTableItemData, 'updatedTableItemData')


    let tempTotalAfterDiscount = apiSchemaData?.totalAfterDiscount - (apiSchemaData?.totalAfterDiscount * discount?.discountInfo?.discountValue / 100)
    console.log(tempTotalAfterDiscount, 'tempTotalAfterDiscount')
    tempApiData.totalAfterDiscount = tempTotalAfterDiscount
    tempApiData.discountInfo = discount

    if (discount?.isApprovalRequired === true) {
      discount.discountStatus = DiscountStatus.pending;
      tempApiData.discountInfo.discountStatus = DiscountStatus.pending;
    } else {
      discount.discountStatus = DiscountStatus.canProceed;
      tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
    }
    setDiscountInfo(discount)
    console.log(apiSchemaData, 'api schema data for discretionary')
    console.log('step 3 calling in discretioinary func')
    console.log(tempApiData, 'setting api of order 7')
    setApiSchemaData(tempApiData)
  }

  const applyDiscount = (item: any) => {
    let isAvailableDiscountItems = false;
    let isTableItemDataEmpty = false

    if (tableItemData.length == 0) {
      isTableItemDataEmpty = true
    }

    if (isTableItemDataEmpty) {
      setAlertMessageForDisocunt(
        "Please add items "
      );
      setAlertMessageStatusForDisocunt(true);
      document.getElementsByName("randomComboBoxUnique")[0].value = "";
      return;
    }



    console.log(item, 'selected disocunt')

    if (item?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
      applyDiscountForDiscretionaryDiscount(item)
      return
    }

    tableItemData?.map((items) => {
      console.log(items, "items in apply discount");

      if (items?.discountInfo?.isDiscountApplicable) {
        isAvailableDiscountItems = true;
      }
    });


    if (item.planCategory == DiscountApplyingAs.DiscretionaryDiscount) {
      let tempTotalAfterDiscount = apiSchemaData?.totalAfterDiscount
      let tempApiSchemaData = { ...apiSchemaData }
      tempApiSchemaData.discountInfo = {
        planId: item?.planId,
        planCategory: item?.planCategory,
        planName: item?.planName,
        discountInfo: {
          discountType: item?.discountInfo?.discountType,
          discountValue: item?.discountInfo?.discountValue,
        },
        isApprovalRequired: item?.isApprovalRequired,
        isDocumentsRequired: item?.isDocumentsRequired,
      };
      setIsSelectedDiscretionaryDisocunt(true)

      if (item.discountInfo.discountType === DiscountType.PERCENTAGE) {
        tempTotalAfterDiscount = apiSchemaData.totalAfterDiscount - (apiSchemaData.totalAfterDiscount * item.discountInfo.discountValue / 100)
      }
      if (item.discountInfo.discountType === DiscountType.RUPEE) {
        tempTotalAfterDiscount = apiSchemaData.totalAfterDiscount - item.discountInfo.discountValue
      }

      if (item?.isApprovalRequired === true) {
        item.discountStatus = DiscountStatus.pending;
        tempApiSchemaData.discountInfo.discountStatus = DiscountStatus.pending;
      } else {
        item.discountStatus = DiscountStatus.canProceed;
        tempApiSchemaData.discountInfo.discountStatus = DiscountStatus.canProceed;
      }


      let tempTableItemData = [...tableItemData]

      tempTableItemData?.map((items: any) => {
        if (items?.discountInfo?.discount) {
          items.discountInfo.discount = 0
          items.priceAfterDiscount = items.unitPrice * items.quantity
          items.totalAfterDiscount = Math.round((items.unitPrice * items.quantity) + items.taxAmount).toFixed(2);

        }
      })

      tempApiSchemaData.totalAfterDiscount = Math.round(tempTotalAfterDiscount)
      tempApiSchemaData.customerToPay = Math.round(tempTotalAfterDiscount)
      tempApiSchemaData.lineItems = tempTableItemData
      setDiscountInfo(item);
      setTableItemData([...tempTableItemData])
      console.log('step 4 calling in apply discount')
      console.log(tempApiData, 'setting api of order 8')
      setApiSchemaData({ ...tempApiSchemaData })
      console.log(tempApiSchemaData, 'temp api schema data')
    }
    // else {
    if (isAvailableDiscountItems === false) {
      setAlertMessageForDisocunt(
        "None of the items is applicable for discounts"
      );
      setAlertMessageStatusForDisocunt(true);
      document.getElementsByName("randomComboBoxUnique")[0].value = "";
      return;
    }

    setDiscountInfo(item);
    console.log("selected discount in apply discount", item);
    let tempTableItemData = [...tableItemData];

    // tempTableItemData?.map((res) => {
    //   console.log(res, "response for disocunt");

    //   if (
    //     res?.discountInfo?.isDiscountApplicable &&
    //     res?.discountInfo?.discountPercent
    //   ) {
    //     res.priceAfterDiscount = res.unitPrice;
    //     res.discountInfo.discountPercent = 0;
    //   }
    // });

    console.log(itemsFromRateCard, "tempTable itemd data");
    let priceOfItemLessThanDiscount = false;
    // setTableItemData(tempTableItemData);

    tempTableItemData = tableItemData?.map((res) => {
      if (res?.discountInfo?.isDiscountApplicable) {
        res.discountInfo.discountType = item?.discountInfo?.discountType;
        res.discountInfo.discount = item?.discountInfo?.discountValue;
        if (item?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
          res.priceAfterDiscount =
            res.unitPrice * res.quantity -
            (res.unitPrice * res.quantity * item?.discountInfo?.discountValue) /
            100;
          console.log(tempTableItemData, "temp table item data");
          setTableItemData([...tempTableItemData]);
        } else if (item?.discountInfo?.discountType === DiscountType.RUPEE) {
          let tempPriceAfterDiscount =
            res.unitPrice * res.quantity - item?.discountInfo?.discountValue;

          if (tempPriceAfterDiscount < 0) {
            itemsFromRateCard?.map((rateCardItem: any) => {
              console.log(rateCardItem, res, "checking response");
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
              }
            });

            // res.priceAfterDiscount=res.netValue
            // res.totalAfterDiscount=res.netValue
            // res.discountInfo.discount=0
            // res.discountInfo.discountType=DiscountType.RUPEE
            priceOfItemLessThanDiscount = true;
          } else {
            res.priceAfterDiscount = tempPriceAfterDiscount;
            priceOfItemLessThanDiscount = false;
          }

          // if(tempPriceAfterDiscount<0){
          //   res.priceAfterDiscount=0
          // }else{
          //   res.priceAfterDiscount=tempPriceAfterDiscount
          // }

          setTableItemData([...tempTableItemData]);
        }
      }
    });
    if (!priceOfItemLessThanDiscount) {
      apiSchemaData.discountInfo = {
        planId: item?.planId,
        planCategory: item?.planCategory,
        planName: item?.planName,
        discountInfo: {
          discountType: item?.discountInfo?.discountType,
          discountValue: item?.discountInfo?.discountValue,
        },
        isApprovalRequired: item?.isApprovalRequired,
        isDocumentsRequired: item?.isDocumentsRequired,
      };
      setDiscountInfo(item);
    }

    if (priceOfItemLessThanDiscount) {
      setAlertMessageForDisocunt(
        "Discount not applicable for items which has less price than discount"
      );
      setAlertMessageStatusForDisocunt(true);
      setDiscountInfo([]);
      apiSchemaData.discountInfo = {};
    }
    // console.log(item, "discount info in apply discount");
    if (item?.isApprovalRequired === true) {
      item.discountStatus = DiscountStatus.pending;
      apiSchemaData.discountInfo.discountStatus = DiscountStatus.pending;
    } else {
      item.discountStatus = DiscountStatus.canProceed;
      apiSchemaData.discountInfo.discountStatus = DiscountStatus.canProceed;
    }

    console.log('step 5 calling in apply discount')
    console.log(apiSchemaData, 'setting api of order 8')
    setApiSchemaData(apiSchemaData);
  }
  // };



  console.log(apiSchemaData, "SchemaDataApi");
  const approveDiscount = () => {
    apiSchemaData.discountInfo.discountStatus = DiscountStatus.approved;
    console.log('step 5 calling in approveDiscount')
    console.log(apiSchemaData, 'setting api of order 8')
    setApiSchemaData(apiSchemaData);
    updateHandler();

    // ordersService.updateApproval(approvalLogId, loggedInUser.email, ApprovalStatus.APPROVED).then((res) =>{
    //   console.log("discounts approval res approved", res )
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
    console.log(tempApiSchemaData, 'setting api of order 9')
    setApiSchemaData(tempApiSchemaData);

    // ordersService.updateApproval(approvalLogId, loggedInUser.email, ApprovalStatus.REJECTED).then((res) =>{
    //   console.log("discounts approval res rejected", res )
    // })
    updateHandler();
    Router.push({
      pathname: "../billing/pendingDiscountOrders",
    });
  };

  const onItemSelected = async (items: any) => {
    items.skuPrice = 0;
    const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(items.rateCardId, items?.sku?.skuId); //await axios.get(`${process.env.NEXT_PUBLIC_MEDEX_IAM}/${items.rateCardId}/sku/${items?.sku?.skuId}`)
    items.sku = getSkuData?.data?.ratecardSku?.sku
    let itemStatus: boolean = false;
    let compareId: any;
    console.log(items, `scm items`)
    if (items?.sku?.skuType === Sku_Type.SCM_PACKAGE) {
      let filters = {
      }
      filters["location_id"] = loggedInUser?.decodedTokenInfo?.facility?.facilityId
      let scm_item_ids: any = []
      items?.sku?.consumptionItems.map((scm: any) => {
        scm_item_ids.push(scm.item_variant_id)
      })
      if (scm_item_ids.length > 0) filters["item_variant_id"] = scm_item_ids.toString()
      const getScmData = await scmService.availableQuantity(filters)
      items?.sku?.consumptionItems?.map((res) => (
        getScmData?.data?.available?.filter((item) => {
          if (res?.item_variant_id === item?.item_variant_id)
            if (res?.quantity > item?.available_quantity) {
              itemStatus = true;
              setOpen(true);
              setTitleDatavalue("Quantity not available");
              return true
            }
        })
      ))
    }


    tableItemData
      ? tableItemData.map((res: any, idx: any) => {
        console.log("res tableitem data onselected item", res)
        compareId = res?.itemId;

        if (
          res?.itemId === items?.sku?.skuId &&
          res?.rateCardInfo?.rateCardId === items?.rateCardId &&
          apiSchemaData?.orderType === MedexOrderType.RETAIL
        ) {
          // debugger

          itemStatus = true;
          setAlertMessageStatus(true);
          setAlertMessage("Are you sure want to Add Another Item");
          setQuantity(res);
        } else if (
          res?.itemId === items?.sku?.skuId &&
          apiSchemaData?.orderType !== MedexOrderType.RETAIL
        ) {
          itemStatus = true;
          setAlertMessageStatus(true);
          setAlertMessage("Are you sure want to Add Another Item");
          setQuantity(res);
        } else if (
          res?.itemId === items?.skuId &&
          apiSchemaData?.orderType === MedexOrderType.CUSTOM
        ) {
          itemStatus = true;
          // itemStatus = true;
          setAlertMessageStatus(true);
          setAlertMessage("Are you sure want to Add Another Item");
          setQuantity(res);
        }
      })
      : null;

    let discountApplicableInfo = {
      isDiscountApplicable: items?.sku?.isDiscountApplicable ? items?.sku?.isDiscountApplicable : false,
      discountType: DiscountType.PERCENTAGE,
      discount: items?.sku?.discountPercent ? items?.sku?.discountPercent : 0,
    };

    console.log(discountApplicableInfo, 'discountApplicableInfo 1')

    if (!itemStatus) {

      if (items?.sku?.parameters?.length > 0) {
        items?.sku?.parameters?.map((params: any) => {
          let objparamsSchema = {
            parameterType: params,
            parameterValue: ""
          }
          parameters.push(objparamsSchema);
          objparamsSchema = {
            parameterType: '',
            parameterValue: ""
          }
        });
        setParameters(parameters);
      }

      if (items?.sku?.attachments?.length > 0) {
        items?.sku?.attachments?.map((params: any) => {
          let objAttachsSchema = {
            documentType: params,
            documentUrl: ""
          }
          attachmentInfo.push(objAttachsSchema);
          objAttachsSchema = {
            documentType: '',
            documentUrl: ""
          }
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

      console.log(items, "items for discount");

      if (!apiSchemaData?.discountInfo?.planId) {
      }

      const targetFacilityInfo = {
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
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

      console.log(consultationData, "items?.inclusions");

      console.log(items?.sku, "calculation on item add");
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
        isIncrementAllowed: items?.isIncrementAllowed ? items?.isIncrementAllowed : items?.sku?.isIncrementAllowed,
        isDecrementAllowed: items?.isDecrementAllowed ? items?.isDecrementAllowed : items?.sku?.isDecrementAllowed,
        consumptionItems: items?.sku?.consumptionItems,
        itemDescription: items?.skuDescription
          ? items?.skuDescription
          : items?.sku?.skuDescription,
        itemType: items?.sku?.skuType ? items?.sku?.skuType : items?.skuType,
        serviceType: items?.sku?.serviceType
          ? items?.sku?.serviceType
          : items?.serviceType,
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
        filmsRequired: items?.sku?.filmsRequired,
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
        priceAfterDiscount:
          items?.sku?.isDiscountApplicable &&
            items?.sku?.discountPercent &&
            !apiSchemaData?.discountInfo?.planId
            ? items?.sku?.skuPrice * items?.sku?.skuQuantity -
            (items?.sku?.skuPrice *
              items?.sku?.skuQuantity *
              items?.sku?.discountPercent) /
            100
            : items?.sku?.skuPrice ? items?.sku?.skuPrice : items?.visitCharge,
        discountInfo: discountApplicableInfo,
        targetFacilityInfo: targetFacilityInfo,
        remarks: "",
      };
      if (lineItemsSchema.isIncrementAllowed === true) {
        lineItemsSchema.minimumUnitPrice = lineItemsSchema?.unitPrice
      }
      if (lineItemsSchema.isDecrementAllowed === true) {
        lineItemsSchema.maximumUnitPrice = lineItemsSchema?.unitPrice
      }
      if (consultationData?.sku?.skuType === Sku_Type.CONSULTATION) {
        lineItemsSchema.itemType = consultationData?.sku?.skuType;
        lineItemsSchema.itemId = consultationData?.sku?.skuId;
        lineItemsSchema.itemName = consultationData?.sku?.skuName;
      }

      if (items?.sku?.skuType === Sku_Type.PACKAGE) {
        console.log(items?.sku, 'package inclustion in on item selected')
        let inclusions: any = [];
        for (let j = 0; j < items?.sku?.inclusions?.length; j++) {
          let objInclusionsSchema = {};

          objInclusionsSchema.itemId = items?.sku?.inclusions?.[j]?.skuId;
          objInclusionsSchema.itemName = items?.sku?.inclusions?.[j]?.skuName;
          objInclusionsSchema.itemCode = items?.sku?.inclusions?.[j]?.skuCode;
          objInclusionsSchema.isCombinedTest = items?.sku?.inclusions?.[j]?.isCombinedTest;
          objInclusionsSchema.isConsentRequired = items?.sku?.inclusions?.[j]?.isConsentRequired;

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

        console.log("line item updated schema", inclusions);
        lineItemsSchema.inclusions = inclusions;
      }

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
      setConsultationData({});
      console.log(apiSchemaData?.discountInfo?.planId && apiSchemaData?.discountInfo?.planCategory == DiscountApplyingAs.DiscretionaryDiscount, 'checking status"');
      console.log(discountApplicableInfo?.isDiscountApplicable, 'discountApplicableInfo?.isDiscountApplicable')
      if (apiSchemaData?.discountInfo?.planId && apiSchemaData?.discountInfo?.planCategory == DiscountApplyingAs.DiscretionaryDiscount && discountApplicableInfo?.isDiscountApplicable) {
        apiSchemaData.rateCardInfo.rateCardName = items?.rateCardName;
        apiSchemaData.rateCardInfo.rateCardId = items?.rateCardId;
        console.log(items, 'item after discretionary')
        console.log('step 6 calling in onItemSelected')
        console.log(apiSchemaData, 'setting api of order 10')
        setApiSchemaData(apiSchemaData);
        // tableItemData.push(lineItemsSchema);
      } else if (
        (apiSchemaData?.discountInfo?.planId && discountApplicableInfo?.isDiscountApplicable) ||
        (apiSchemaData?.discountInfo?.planId &&
          apiSchemaData?.discountInfo?.discountInfo?.discountType ==
          DiscountType.RUPEE &&
          apiSchemaData?.discountInfo?.discountInfo?.discountValue <
          items?.sku?.skuPrice && discountApplicableInfo?.isDiscountApplicable)
      ) {
        (discountApplicableInfo.discountType =
          apiSchemaData?.discountInfo?.discountInfo?.discountType),
          (discountApplicableInfo.discount =
            !apiSchemaData?.discountInfo?.planId ||
              apiSchemaData?.discountInfo?.discountStatus ==
              DiscountStatus.rejected
              ? items?.sku?.discountPercent
              : apiSchemaData?.discountInfo?.discountInfo?.discountValue);
        lineItemsSchema.priceAfterDiscount =
          lineItemsSchema.unitPrice * lineItemsSchema.quantity -
          (lineItemsSchema.unitPrice *
            lineItemsSchema.quantity *
            apiSchemaData?.discountInfo?.discountInfo?.discountValue) /
          100;
      } else if (!apiSchemaData?.discountInfo?.planId) {
        (discountApplicableInfo.discountType = DiscountType.PERCENTAGE),
          (discountApplicableInfo.discount = items?.sku?.discountPercent ? items?.sku?.discountPercent : 0);
      }
      if (
        apiSchemaData?.discountInfo?.planId && discountApplicableInfo?.isDiscountApplicable &&
        apiSchemaData?.discountInfo?.discountInfo?.discountType ==
        DiscountType.RUPEE &&
        apiSchemaData?.discountInfo?.discountInfo?.discountValue >
        items?.sku?.skuPrice
      ) {
        (discountApplicableInfo.discountType = DiscountType.PERCENTAGE),
          (discountApplicableInfo.discount = items?.sku?.discountPercent);
      }
      console.log(
        apiSchemaData?.discountInfo?.planId,
        "api data in passing items"
      );

      console.log(
        discountApplicableInfo,
        "discount info passing from line items"
      );

      if (
        apiSchemaData?.discountInfo?.planId &&
        apiSchemaData?.discountInfo?.discountStatus == !DiscountStatus.rejected && discountApplicableInfo?.isDiscountApplicable
      ) {
        if (
          apiSchemaData?.discountInfo?.discountInfo?.discountType ===
          DiscountType.PERCENTAGE
        ) {
          lineItemsSchema.discountInfo.discountType =
            apiSchemaData?.discountInfo?.discountInfo?.discountType;
          lineItemsSchema.discountInfo.discount =
            apiSchemaData?.discountInfo?.discountInfo?.discountValue;
          lineItemsSchema.priceAfterDiscount =
            lineItemsSchema.unitPrice * lineItemsSchema.quantity -
            (lineItemsSchema.unitPrice *
              lineItemsSchema.quantity *
              apiSchemaData?.discountInfo?.discountInfo?.discountValue) /
            100;
          // if(lineItemsSchema.priceAfterDiscount<0){lineItemsSchema.priceAfterDiscount=0}
        } else if (
          apiSchemaData?.discountInfo?.discountInfo?.discountType ===
          DiscountType.RUPEE
        ) {
          console.log(
            apiSchemaData?.discountInfo?.discountInfo?.discount,
            items?.sku?.skuPrice,
            "comming in rupee"
          );
          lineItemsSchema.discountInfo.discountType =
            apiSchemaData?.discountInfo?.discountInfo?.discountType;
          lineItemsSchema.discountInfo.discount =
            apiSchemaData?.discountInfo?.discountInfo?.discountValue;
          const tempPriceAfterDiscount =
            lineItemsSchema.unitPrice * lineItemsSchema.quantity -
            apiSchemaData?.discountInfo?.discountInfo?.discountValue;
          if (tempPriceAfterDiscount < 0) {
            lineItemsSchema.priceAfterDiscount = 0;
            // lineItemsSchema.price=0
            // lineItemsSchema.netValue=0
          } else {
            lineItemsSchema.priceAfterDiscount = tempPriceAfterDiscount;
          }
        }
      }

      apiSchemaData.rateCardInfo.rateCardName = items?.rateCardName;
      apiSchemaData.rateCardInfo.rateCardId = items?.rateCardId;
      console.log('step 7 calling in onItemSelected')
      console.log(lineItemsSchema, 'lineItemsSchema after adding')
      console.log(apiSchemaData, 'setting api of order 11')
      setApiSchemaData(apiSchemaData);
      tableItemData.push(lineItemsSchema);
    }
    setTableItemData([...tableItemData]);
    return tableItemData;
  };



  const orderData = async (objOrderId) => {
    const data = await fulfillmentService.getFulfillmentByOrderId(objOrderId);
    setFulfillmentData(data?.data?.fullfillmentData);
  };

  useEffect(() => {
    orderData(objOrderId);
  }, [objOrderId]);

  console.log(authorityApproverForDiscretionary, 'authorityApproverForDiscretionary')

  const getApprovalAuthorityForDiscount = async (orderId: any) => {
    if (apiSchemaData?.discountInfo?.planCategory == DiscountApplyingAs.DiscretionaryDiscount) {
      console.log('coming in if of calling approval lsit', orderId)
      const tempAuthorityApprover = { email: authorityApproverForDiscretionary }

      console.log(authorityApproverForDiscretionary, 'authorityApproverForDiscretionary')
      await iamService.getApprovalAuthorityList(apiSchemaData?.facilityInfo?.facilityId, ApprovalType.DISCRETIONARY_DISCOUNT)
        .then((res) => {
          console.log(res, "get approver details for order cancellation2")
          res.data.list.hierarchyList[0].status = ApprovalStatus.PENDING
          createApprovalLog(orderId, res?.data?.list, authorityApproverForDiscretionary)
        })

    } else {
      console.log('coming in else of calling approval list')
      let currentAuthorityApprover: any;
      await iamService.getApprovalAuthorityList(apiSchemaData?.facilityInfo?.facilityId, ApprovalType.DISCOUNT_APPROVAL)
        .then((res) => {
          console.log(res, "get approver details for order cancellation2")
          res?.data?.list?.hierarchyList?.map((authorityInfo: any) => {
            authorityInfo.status = ApprovalStatus.PENDING
            if (authorityInfo.level == 1) {
              currentAuthorityApprover = authorityInfo
            }
          })
          createApprovalLog(orderId, res?.data?.list, currentAuthorityApprover)
        })
    }

  }

  const createApprovalLog = async (orderId: any, approvalsList: any, currentAuthorityApprover: any) => {
    let approvalLogBody = {
      status: ApprovalStatus.PENDING,
      approvalType: approvalsList?.approvalType,
      sourceId: orderId,
      currentApproverInfo: currentAuthorityApprover,
      changeLog: approvalsList?.hierarchyList
    }
    if (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
      approvalLogBody.isDiscretionary = true
    }
    let approvalHierarchyId;
    console.log("comming in create approval", approvalLogBody)
    await ordersService.createApprovallog(approvalLogBody).then((res) => {
      setApprovalHirarchyIdForDiscount(res?.data?.approvalHierarchyLog)
      approvalHierarchyId = res?.data?.approvalHierarchyLog
      console.log(res?.data?.approvalHierarchyLog, "approval log creation")
    })
    sendingOrderIdToTemplateHandler(currentAuthorityApprover.email, approvalsList, approvalHierarchyId, orderId);
  }


  const saveOrderAsDraft = () => {

    if (isDiscountCleared) {
      apiSchemaData.discountInfo = {}
    }
    const tempTableItemData=tableItemData
    tempTableItemData?.map((lineItemsData: any, idx: any) => {
      if (
        lineItemsData?.discountInfo?.discountType ===
        DiscountType.PERCENTAGE &&
        Number(lineItemsData?.discountInfo?.discount) > 0
      ) {
        let tempDiscountInRupees = ((lineItemsData?.price * lineItemsData?.quantity) *
          Number(lineItemsData?.discountInfo?.discount)) /
          100;
        lineItemsData.discountInRupees =returnNumberInDecimal(Number(tempDiscountInRupees))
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
    console.log(tableItemData, 'table item data in save as draft')
    apiSchemaData.status = MedexOrderStatus.OPEN

    if (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount && (apiSchemaData.status == MedexOrderStatus.NEW || apiSchemaData.status == MedexOrderStatus.OPEN)) {
      apiSchemaData.customerToPay = apiSchemaData.totalAfterDiscount
    }

    ordersService.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        setOrderId(res?.data?.orderId);
        let tempApiData = { ...apiSchemaData }
        console.log(tempApiData, apiSchemaData, "api data after creating order")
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

    console.log(apiSchemaData, 'data passing to save as draft')
  }

  console.log(apiSchemaData?.postBillDiscount?.discountInfo?.discountValue > 0, "post bil discount length")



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
            getApprovalAuthorityForDiscount={getApprovalAuthorityForDiscount}
            dueAmountForEmail={dueAmountForEmail}
            totalAfterDiscountForEmail={totalAfterDiscountForEmail}
            refundableAmountForEmail={refundableAmountForEmail}
            amountPaidForEmail={amountPaidForEmail}
            totalAmountForEmail={totalAmountForEmail}
            authorityApproverForDiscretionary={authorityApproverForDiscretionary}
            actionDisabled={actionDisabled}
            saveOrderAsDraft={saveOrderAsDraft}
          />

          {loading ? <Loader /> : null}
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
          {apiSchemaData?.status === MedexOrderStatus.CLOSED ?
            <GenericDocUpload
              ApiData={apiSchemaData}
              setApiSchemaData={setApiSchemaData}
            /> : null
          }


          <div className="flex">
            <PrescribedDoctor

              ApiData={apiSchemaData}
              setApiSchemaData={setApiSchemaData}
            />


          </div>

          {console.log(itemsFromRateCard, "itemsFromRateCarditemsFromRateCard")}


          <div>
            {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
              apiSchemaData?.status === MedexOrderStatus.NEW) &&
              apiSchemaData?.discountInfo?.discountStatus !==
              DiscountStatus.approved ? (
              <BillAddItem
                searchItemFrom={SearchItemFrom.RATE_CARD}
                rateCardId={apiSchemaData?.rateCardInfo?.rateCardId}
                onItemSelected={onItemSelected}
                orderType={apiSchemaData?.orderType}
                itemsFromRateCard={itemsFromRateCard}
                setItemsFromRateCard={setItemsFromRateCard}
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
          <visitDetails />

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
          />

          {getDiscountStatus ? (
            <ApplyDiscount
              applyDiscount={applyDiscount}
              discountInfo={discountInfo}
              setDiscountInfo={setDiscountInfo}
              apiSchemaData={apiSchemaData}
              setApiSchemaData={setApiSchemaData}
              tableItemData={tableItemData}
              setTableItemData={setTableItemData}
              mappedItems={mappedItems}
              setMappedItems={setMappedItems}
              itemsFromRateCard={itemsFromRateCard}
              setItemsFromRateCard={setItemsFromRateCard}
              setAuthorityApproverForDiscretionary={setAuthorityApproverForDiscretionary}
              setIsDiscountCleared={setIsDiscountCleared}
            />
          ) : null}

          {apiSchemaData?.postBillDiscount?.discountInfo?.discountValue > 0 ?
            <PostBillDiscountDetails
              apiSchemaData={apiSchemaData}
            />
            : null
          }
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
            setTotalRefundForPostBillDiscount={setTotalRefundForPostBillDiscount}
            setTotalRefundedAmount={setTotalRefundedAmount}
            cancelledItems={cancelledItems}
            updateHandler={updateHandler}
            isSelectedDiscretionaryDiscount={isSelectedDiscretionaryDiscount}
            setDueAmountForEmail={setDueAmountForEmail}
            setTotalAfterDiscountForEmail={setTotalAfterDiscountForEmail}
            setRefundableAmountForEmail={setRefundableAmountForEmail}
            setAmountPaidForEmail={setAmountPaidForEmail}
            setTotalAmountForEmail={setTotalAmountForEmail}
            getApprovalAuthorityForDiscount={getApprovalAuthorityForDiscount}
            discountInfo={discountInfo}
            setHideCancel={setHideCancel}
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
            apiSchemaData?.status === MedexOrderStatus.PENDING ? null : (
            <TableList
              fulfillmentData={fulfillmentData}
              orderData={orderData}
              orderId={objOrderId}
            />
          )}
        </div>
      </div>
    </>
  );
};
export default RetailBill;
