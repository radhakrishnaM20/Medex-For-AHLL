//@ts-nocheck
import { useState, Suspense } from "react";
import ItemsList from "./ItemsList";
// import BillTotal from "./BillTotal";
import { useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import { dateHandlerfunction } from "./ReUsableFunctions";
import iamService from "../../services/iam.service";
import AlertMesseages from "./AlertMesseages";
import Reffered from "./Reffered";
import BillCoorporate from "./BillCoorporate";
// import ValueTransferBillInfo from "./ValueTransferBillCoorporate";
import {
  MedexOrderStatus,
  MedexOrderType,
  LineItemStatus,
  TransactionSource,
  DiscountType,
  DiscountStatus,
  OrderType,
  DiscountApplyingAs,
  truncateToFixed,
  truncateToDecimals,
} from "../../models/MedexOrder";
// import BillActionCenter from "./BillActionCenter";
import BillCustomerInfo from "./BillCustomerInfo";
import DailogBox from "./DailogBox";
import { ordersSchema } from "../../schemaFiles/orders";
import moment from "moment";
import Loader from "./Loader";
import BillSponsorInfo from "./BillSponsorInfo";
import DownloadPopupEstimate from "../Utility/DownloadPopupEstimate";
import CreditNotePopup from "../Utility/CreditNotePopup";
import creditNoteService from "../../services/creditNote.service";
import { PREFERENCE_TYPES } from "../../constants";
import checkoutService from "../../services/checkout.service";
import ordersService from "../../services/orders.service";
import fulfillmentService from "../../services/fulfillment.service";
import TableList from "../fullfillments/tableItems";
import GenericDocUpload from "./GenericDocUpload";
import leadsService from "../../services/lead.service";
import usersService from "../../services/users.service";
import { validate } from "uuid";
import { Sku_Category, Sku_Type } from "../../models/MedexSku";
import { optionHandler } from "./ReUsableFunctions";
import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";
import emrService from "../../services/emr.service";
import dynamic from "next/dynamic";
import BillAddItem, { SearchItemFrom } from "./BillAddItem";
import BillAddDoctors from "./BillAddDoctors";
import ApplyDiscount from "./ApplyDiscount";
import PrescribedDoctor from "./PrescribedDoctor";
import { Button, Collapse, Input, Select } from "antd";

const { Option } = Select;
const BillTotal = dynamic(() => import('./BillTotal'), {
  loading: () => { return (<p className="text-red-400">Data is loading.Please wait...</p>) },
  ssr: false
});
const BillActionCenter = dynamic(() => import('./BillActionCenter'), {
  loading: () => {
    return setTimeout(() => {
      (<p className="text-red-400">Action buttons are loading.Please wait...</p>)
    }, 1000);
  },
  ssr: false
});

const { Panel } = Collapse;
const { TextArea } = Input;

const CorporateBill = () => {
  const router = useRouter();
  const queryId: any = router.query?.visitId;
  let vistId: any;
  let objOrderId: any = router?.query?.orderId;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const [showActionCenter, setShowActionCenter] = useState(false);

  const apiSchemaFormat = ordersSchema;
  (apiSchemaFormat.clientId = loggedInUser?.clientId),
    (apiSchemaFormat.orderId = router?.query?.orderId
      ? router?.query?.orderId
      : null),
    (apiSchemaFormat.facilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      facilityDisplayId: loggedInUser?.decodedTokenInfo?.facility?.facilityDisplayId,
      facilityCode: loggedInUser?.decodedTokenInfo?.facility?.facilityCode,
      facilityType: loggedInUser?.decodedTokenInfo?.facility?.facilityType,
    });
  const [shown, setShown] = useState(false);
  const [creditNoteId, setCreditNoteId] = useState<any>();
  const [creditNotePopup, setCreditNotePopup] = useState(false);
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [apiSchemaData, setApiSchemaData] = useState(apiSchemaFormat);
  const [showModal, setShowModal] = useState(false);
  const [partialAmount, setpartialAmount] = useState(0);
  const [tableItemData, setTableItemData] = useState([]);
  const [hidecancel, setHideCancel] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [totalAmount, setTotalAmoiunt] = useState(0);
  const [selectedAgreement, setSelectedAgreement] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [mappedItems, setMappedItems] = useState<any>();
  const [checkoutHide, setCheckoutHide] = useState(false);
  const [documentsRequired, setDocumentsRequired] = useState(false);
  const [showPopupEstimate, setShowPopupEstimate] = useState(false);
  const [estimateOrderId, setEstimateOrderId] = useState("");
  const [showEstimatePopup, setShowEstimatePopup] = useState(false);
  const [cancelledItems, setCancelledItems] = useState<any>([]);
  const [totalRefundableAmount, setTotalRefundableAmount] = useState(0);
  const [totalRefundedAmount, setTotalRefundedAmount] = useState(0);
  const [orderId, setOrderId] = useState("");
  const [billInstructions, setBillInstructions] = useState("");
  const [emailConfiguration, setEmailConfiguration] = useState({});
  const [preferenceResponse, setPreferenceResponse] = useState([]);
  const [invoiceApiData, setInvoiceApiData] = useState<any>();
  const [fulfillmentData, setFulfillmentData] = useState([]);
  const [itemSelectedForValueTrnasfer, setItemSelectedForValueTransfer] =
    useState(false);
  const [approvalsList, setApprovalsList] = useState<any>();
  const [totalAfterDiscountForEmail, setTotalAfterDiscountForEmail] =
    useState<any>();
  const [dueAmountForEmail, setDueAmountForEmail] = useState(0);
  const [refundableAmountForEmail, setRefundableAmountForEmail] = useState(0);
  const [amountPaidForEmail, setAmountPaidForEmail] = useState(0);
  const [totalAmountForEmail, setTotalAmountForEmail] = useState(0);
  const [refundAfterValueTransfer, setRefundAfterValueTransfer] = useState(0);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState();
  const [consultingDoctors, setConsultingDoctors] = useState();
  const [getEmrResourceInfoFromEMR, setEmrResourceInfoFromEMR] =
    useState<any>();
  const [remarks, setRemarks] = useState("");
  const [itemsFromRateCard, setItemsFromRateCard] = useState([]);
  const [consultationData, setConsultationData] = useState({});
  const [openConsultation, setOpenConsultation] = useState(false);
  const [selectedDoctors, setSelectedDoctors] = useState({
    doctorId: "",
    doctorName: "",
    qualification: "",
    registrationNo: "",
    departmentName: "",
  });
  const [checkOutButtonDisbale, setCheckOutButtonDisbale] = useState(false);
  const [getDiscountStatus, setGetDiscountStatus] = useState(false);
  const [prescriptionLoading, setPrescriptionLoading] = useState(false);
  const [PrescriptionButtonEnable, setPrescriptionButtonEnable] =
    useState(false);
  const [discountInfo, setDiscountInfo] = useState({});
  const [
    authorityApproverForDiscretionary,
    setAuthorityApproverForDiscretionary,
  ] = useState("");
  const [isDiscountCleared, setIsDiscountCleared] = useState(false);
  const [discountApprover, setDiscountApprover] = useState();
  const [isSelectedDiscretionaryDiscount, setIsSelectedDiscretionaryDisocunt] =
    useState(false);
  const [cleardiscountButtonDisbale, setCleardiscountButtonDisbale] =
    useState(false);
  const [discretionaryDiscountApprovers, setDiscretionaryDiscountApprovers] =
    useState([]);

  let estimateRoutingStatus = false;

  var creditNoteID;

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);

  const [discretionaryPercentage, setDiscretionaryPercentage] =
    useState<any>(0);

  const [discretionaryDiscountable, setDiscretionaryDiscountable] =
    useState<any>(0);

  const [serviceWiseDiscount, setServiceWiseDiscount] = useState({
    serviceWiseType: null,
    discountMode: null,
  });

  useEffect(() => {

    const timer = setTimeout(() => {
      setShowActionCenter(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  // console.log(apiSchemaFormat, "Main Api Data With All Data ");

  const getData = async () => {
    setLoading(true);
    apiSchemaFormat.supportedDocuments = [];
    apiSchemaFormat.visitDisplayId = null;
    apiSchemaFormat.orderBillId = null;
    apiSchemaFormat.lineItems = [];
    apiSchemaFormat.payments = [];
    apiSchemaFormat.status = "";
    apiSchemaFormat.discountInfo = {};
    setSelectedAgreement(() => { });
    let amountPaid = 0;
    setTableItemData([]);
    setMappedItems([]);

    try {
      if (router?.query?.orderId) {
        setShown(() => true);
        const medexOrder = await ordersService
          .getOrderByOrderId(
            objOrderId,
            loggedInUser?.decodedTokenInfo?.facility?.facilityId
          )
          .then((res) => res.data?.order);

        // console.log(medexOrder, "medexOrdermedexOrdermedexOrdermedexOrder-11111");
        // debugger;
        amountPaid = Number(medexOrder?.amountPaid);
        localStorage.setItem("orderId", objOrderId);
        paymentOrderCreate.medexOrderId = objOrderId;
        // console.log(medexOrder, "apiSchemaFormat1");
        (apiSchemaFormat.orderDisplayId = medexOrder?.orderDisplayId),
          (apiSchemaFormat.orderId = medexOrder?.orderId);
        apiSchemaFormat.changelog = medexOrder?.changelog;
        apiSchemaFormat.status = medexOrder?.status;
        apiSchemaFormat.checkoutId = medexOrder?.checkoutId;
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
        apiSchemaFormat.customerInfo.gender = medexOrder?.customerInfo?.gender;
        apiSchemaFormat.customerInfo.address =
          medexOrder?.customerInfo?.address;
        apiSchemaFormat.customerInfo.appUserInfo =
          medexOrder?.customerInfo?.appUserInfo;
        apiSchemaFormat.customerInfo.reg_Date =
          medexOrder?.customerInfo?.reg_Date;

        apiSchemaFormat.rateCardInfo.rateCardId =
          medexOrder?.rateCardInfo?.rateCardId;
        apiSchemaFormat.rateCardInfo.rateCardName =
          medexOrder?.rateCardInfo?.rateCardName;

        apiSchemaFormat.referralInfo.referralId =
          medexOrder?.referralInfo?.referralId;
        apiSchemaFormat.referralInfo.referralTypeId =
          medexOrder?.referralInfo?.referralTypeId;
        apiSchemaFormat.referralInfo.referralType =
          medexOrder?.referralInfo?.referralType;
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
        apiSchemaFormat.discountInfo = medexOrder?.discountInfo;
        apiSchemaFormat.postBillDiscount = medexOrder?.postBillDiscount;
        apiSchemaFormat.employerInfo = medexOrder?.employerInfo;
        apiSchemaFormat.genericDocumentsUpload =
          medexOrder?.genericDocumentsUpload;
        apiSchemaFormat.capAppointmentId = medexOrder?.capAppointmentId;
        apiSchemaFormat.agreementInfo = medexOrder?.agreementInfo;
        apiSchemaFormat.lineItems = medexOrder?.lineItems;

        apiSchemaFormat.totalAmount = Number(truncateToFixed(Number(medexOrder?.totalAmount), 2));
        apiSchemaFormat.employerToPay = Number(truncateToFixed(Number(medexOrder?.employerToPay), 2));
        apiSchemaFormat.customerToPay = Number(truncateToFixed(Number(medexOrder?.customerToPay), 2));
        apiSchemaFormat.amountPaid = Number(truncateToFixed(Number(amountPaid), 2));
        apiSchemaFormat.dueAmount = Number(truncateToFixed(Number(medexOrder?.dueAmount), 2));
        apiSchemaFormat.totalAfterDiscount = Number(truncateToFixed(Number(medexOrder?.totalAfterDiscount), 2));

        apiSchemaFormat.openInfo.openedAt = medexOrder?.openInfo?.openedAt;
        apiSchemaFormat.openInfo.openedBy = medexOrder?.openInfo?.openedBy;
        apiSchemaFormat.openInfo.description =
          medexOrder?.openInfo?.description;

        apiSchemaFormat.closedInfo.closedAt = medexOrder?.closedInfo?.closedAt;
        apiSchemaFormat.closedInfo.closedBy = medexOrder?.closedInfo?.closedBy;
        apiSchemaFormat.closedInfo.description =
          medexOrder?.closedInfo?.description;

        apiSchemaFormat.invoiceInfo = medexOrder?.invoiceInfo;

        apiSchemaFormat.cancelInfo.cancelledAt =
          medexOrder?.cancelInfo?.cancelledAt;
        apiSchemaFormat.cancelInfo.cancelledBy =
          medexOrder?.cancelInfo?.cancelledBy;
        apiSchemaFormat.cancelInfo.cancelReason =
          medexOrder?.cancelInfo?.cancelReason;
        apiSchemaFormat.cancelInfo.description =
          medexOrder?.cancelInfo?.description;

        apiSchemaFormat.refundInfo = medexOrder?.refundInfo;

        apiSchemaFormat.refundPatientDepositInfo =
          medexOrder?.refunrefundPatientDepositInfo;
        apiSchemaFormat.refundAmount = medexOrder?.refundAmount;
        apiSchemaFormat.valueTransferInfo = medexOrder?.valueTransferInfo;
        apiSchemaFormat.payments = medexOrder?.payments;
        apiSchemaFormat.supportedDocuments = medexOrder?.supportedDocuments;
        apiSchemaFormat.orderType = medexOrder?.orderType;
        apiSchemaFormat.valueTransferredOrderId =
          medexOrder?.valueTransferredOrderId;
        apiSchemaFormat.valueTransferOrderId = medexOrder?.valueTransferOrderId;
        if (medexOrder?.valueTransferOrderId) {
          apiSchemaFormat.previousOrderPaidAmount =
            medexOrder?.previousOrderPaidAmount;
        }
        apiSchemaFormat.visitDisplayId = medexOrder?.visitDisplayId;
        apiSchemaFormat.visitId = medexOrder?.visitId;
        apiSchemaFormat.orderBillId = medexOrder?.orderBillId;
        apiSchemaFormat.valueTransferRefundedAmount = Number(truncateToFixed(Number(medexOrder?.valueTransferRefundedAmount), 2));
        apiSchemaFormat.valueTransferedOrderCount =
          medexOrder?.valueTransferedOrderCount;
        apiSchemaFormat.invoiceBlobUrl = medexOrder?.invoiceBlobUrl;
        apiSchemaFormat.metaInfo = medexOrder?.metaInfo;
        apiSchemaFormat.remarks = medexOrder?.remarks;
        apiSchemaFormat.prescribedInfo = {};
        apiSchemaFormat.deletedLineItems = medexOrder?.deletedLineItems || [];
        apiSchemaFormat.depositId = null;
        apiSchemaFormat.orderCategory = medexOrder?.orderCategory;
        apiSchemaFormat.billDateInfo = medexOrder?.billDateInfo;
        setServiceWiseDiscount((objService: any) => ({ ...objService, serviceWiseType: medexOrder?.discountInfo?.planCategory, discountMode: medexOrder?.discountInfo?.discountInfo?.discountType }));
        setDiscretionaryDiscountable(() => medexOrder?.discountInfo?.discountInfo?.discountValue);
        // debugger;
        // if (medexOrder?.discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount || medexOrder?.discountInfo?.planCategory === DiscountApplyingAs?.ServiceWise_Discount) {
        //   setDiscretionaryPercentage(() => Number(medexOrder?.discountInfo?.discountInfo?.discountValue));
        // }
        setSelectedAgreement({ ...medexOrder?.agreementInfo });
        setBillInstructions(
          (billInstructions) =>
            medexOrder?.agreementInfo?.instructionsForBilling
        );
        // console.log(medexOrder, 'order from order');

        if (
          apiSchemaData?.status !== MedexOrderStatus.NEW ||
          apiSchemaData.status !== MedexOrderStatus.OPEN ||
          apiSchemaData?.status !== MedexOrderStatus.PENDING
        ) {
          const timer = setTimeout(() => {
            orderData(router?.query?.orderId);
          }, 1000);
        }
        apiSchemaFormat.sponsorInfo = medexOrder?.sponsorInfo;
        apiSchemaFormat.billType = medexOrder?.billType;
        setRemarks(() => medexOrder?.remarks);
        setTableItemData(() => medexOrder?.lineItems);
        setApiSchemaData({ ...apiSchemaFormat });

        if (medexOrder?.discountInfo?.approverInfo && medexOrder?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
          setDiscountApprover(() => medexOrder?.discountInfo?.approverInfo);
        }
        setDiscountInfo(() => medexOrder?.discountInfo);
        setGetDiscountStatus(
          getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType === PREFERENCE_TYPES?.BILLING
          )?.[0]?.preferenceInfo?.isDiscountEnabled
        );
        setEmailConfiguration(
          getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType ===
              PREFERENCE_TYPES?.BILLAHLL_APPROVAL_AUTHORITIESING
          )?.[0]
        );
      }

      if (queryId) {
        // alert('visit-Id');
        apiSchemaFormat.employerInfo = {};
        vistId = queryId;
        const medexOrder = await ordersService.getPDetailsByVisit(
          queryId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );
        // console.log(medexOrder?.data?.ahllVisit?.patientDetails[0]?.appUserInfo, "medexOrder for visit");
        //**************** Date Handler Function From reUsble Function Component starts  ******************/
        const dateHandler = await dateHandlerfunction(medexOrder?.data.orders);
        // console.log(medexOrder?.data?.ahllVisit, "edexOrder?.data?.ahllVisit");
        apiSchemaFormat.orderDisplayId = "";

        apiSchemaFormat.rateCardInfo.rateCardId = "";
        apiSchemaFormat.rateCardInfo.rateCardName = "";

        apiSchemaFormat.referralInfo.referralId = "";
        apiSchemaFormat.referralInfo.referralType = "";
        apiSchemaFormat.referralInfo.referralName = null;
        apiSchemaFormat.referralInfo.clientId = "";
        apiSchemaFormat.referralInfo.contactInfo.address = "";
        apiSchemaFormat.referralInfo.contactInfo.email = "";
        apiSchemaFormat.referralInfo.contactInfo.phoneNumber = "";
        apiSchemaFormat.referralInfo.referralTypeId = "";
        apiSchemaFormat.postBillDiscount = {};
        (apiSchemaFormat.orderId = null),
          (apiSchemaFormat.genericDocumentsUpload = []),
          (apiSchemaFormat.employerInfo =
            medexOrder?.data?.ahllVisit?.employerInfo);
        // console.log(medexOrder?.data?.ahllVisit?.employerInfo, "employerInfoemployerInfoemployerInfo");

        let refundInfoSchema = {
          accountName: "",
          accountNo: "",
          ifsc: "",
          bankName: "",
          refundRemarks: "",
          accountType: "",
          refundMode: "",
          documents: [],
          refundRemarks: "",
        };
        apiSchemaFormat.refundInfo = refundInfoSchema;

        apiSchemaFormat.agreementInfo = {}; //agreementSchema;
        apiSchemaFormat.lineItems = [];

        apiSchemaFormat.totalAmount = 0;
        apiSchemaFormat.employerToPay = 0;
        apiSchemaFormat.customerToPay = 0;
        apiSchemaFormat.amountPaid = 0;

        apiSchemaFormat.openInfo.openedAt = 0;
        apiSchemaFormat.openInfo.openedBy = "";
        apiSchemaFormat.openInfo.description = "";

        apiSchemaFormat.closedInfo.closedAt = 0;
        apiSchemaFormat.closedInfo.closedBy = "";
        apiSchemaFormat.closedInfo.description = "";

        apiSchemaFormat.cancelInfo.cancelledAt = 0;
        apiSchemaFormat.cancelInfo.cancelledBy = "";
        apiSchemaFormat.cancelInfo.cancelReason = "";
        apiSchemaFormat.cancelInfo.description = "";

        apiSchemaFormat.payments = [];
        apiSchemaFormat.supportedDocuments = [];
        apiSchemaFormat.orderType = medexOrder?.data?.ahllVisit?.orderType;
        apiSchemaFormat.status = "New Visit"; //MedexOrderStatus.OPEN;
        apiSchemaFormat.checkoutId = null;
        apiSchemaFormat.visitDisplayId =
          medexOrder?.data?.ahllVisit?.visitDisplayId;
        apiSchemaFormat.orderBillId = "";
        apiSchemaFormat.refundPatientDepositInfo = [];
        apiSchemaFormat.valueTransferRefundedAmount = 0;
        apiSchemaFormat.discountInfo = {};
        apiSchemaFormat.valueTransferedOrderCount = 0;
        apiSchemaFormat.valueTransferredOrderId =
          medexOrder?.data?.ahllVisit?.valueTransferredOrderId;
        apiSchemaFormat.valueTransferInfo =
          medexOrder?.data?.ahllVisit?.valueTransferInfo;
        apiSchemaFormat.invoiceInfo = null;
        apiSchemaFormat.invoiceBlobUrl = "";
        apiSchemaFormat.billType = "";
        apiSchemaFormat.visitId = vistId;
        setSelectedAgreement(() => { });
        apiSchemaFormat.refundAmount = 0;
        // console.log(medexOrder?.data?.ahllVisit, "edexOrder?.data?.ahllVisit-3");
        setTableItemData(() => []);
        //apiSchemaData.push(apiSchemaFormat)

        apiSchemaFormat.customerInfo.medexUID =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.medexUID;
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
        apiSchemaFormat.customerInfo.dobInEpoch =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.dobInEpoch;
        apiSchemaFormat.customerInfo.gender =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.gender;
        apiSchemaFormat.customerInfo.address =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.address;
        apiSchemaFormat.customerInfo.appUserInfo =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserInfo;
        apiSchemaFormat.customerInfo.reg_Date =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.reg_Date;
        apiSchemaFormat.capAppointmentId = null;
        apiSchemaFormat.remarks = "";
        apiSchemaFormat.prescribedInfo = {};
        apiSchemaFormat.deletedLineItems = [];
        apiSchemaFormat.depositId = null;
        apiSchemaFormat.orderCategory = null;
        setGetDiscountStatus(
          getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType === PREFERENCE_TYPES?.BILLING
          )?.[0]?.preferenceInfo?.isDiscountEnabled
        );
        setEmailConfiguration(
          getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType ===
              PREFERENCE_TYPES?.BILLAHLL_APPROVAL_AUTHORITIESING
          )?.[0]
        );

        setTableItemData(() => []);
        setApiSchemaData({ ...apiSchemaFormat });
      }

      if (router?.query?.leadId) {
        const getLead = await leadsService.getlead(router?.query?.leadId);
        const medexOrder = await usersService.getMedexUser(
          getLead?.data?.lead?.customerInfo?.medexUID
        );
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
              discountRules: [],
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
            customerAmount: Number(
              medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee
            ),
            sponsorshipAmount: 0,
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
              facilityDisplayId: "",
              facilityCode: "",
              facilityType: "",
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
        (apiSchemaData.orderId = null), (apiSchemaFormat.orderDisplayId = null);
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
          refundRemarks: "",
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
        apiSchemaFormat.invoiceBlobUrl = "";
        apiSchemaFormat.remarks = "";
        apiSchemaFormat.valueTransferInfo = {
          lineItems: [],
          rejectInfo: {
            rejectedAt: 0,
            rejectedBy: "",
            rejectedReason: "",
            description: "",
          },
        };
        apiSchemaFormat.capAppointmentId = null;
        apiSchemaFormat.billType = "";
        apiSchemaFormat.deletedLineItems = [];
        apiSchemaFormat.depositId = null;
        apiSchemaFormat.orderCategory = null;
        setSelectedAgreement(() => { });
        setApiSchemaData({ ...apiSchemaFormat });
        setTableItemData(() => []);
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
        apiSchemaFormat.visitId = null;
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
        setGetDiscountStatus(
          getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType === PREFERENCE_TYPES?.BILLING
          )?.[0]?.preferenceInfo?.isDiscountEnabled
        );
        setEmailConfiguration(
          getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType ===
              PREFERENCE_TYPES?.BILLAHLL_APPROVAL_AUTHORITIESING
          )?.[0]
        );
      }

      let preferneces = getScopes?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
      if (getScopes?.length > 0) {
        const scopesFromPreference = getScopes?.filter(
          (AllScopes: any) =>
            AllScopes?.preferenceType ===
            PREFERENCE_TYPES?.AHLL_APPROVAL_AUTHORITIES
        );
        // console.log(scopesFromPreference, "app scopes from preference");
        setEmailConfiguration(scopesFromPreference?.[0]);
      }
    } catch (error: any) {
      // console.log(error.message);
      setLoading(false);
    }
    if (apiSchemaData?.lineItems?.some((objItems: any) => objItems?.status === LineItemStatus?.CANCELLED)) {
      getCreditNoteByPatientId();
    }
    setLoading(false);
  };

  // console.log(getDiscountStatus, apiSchemaData?.agreementInfo, apiSchemaData?.discountInfo, "apiSchemaData?.discountInfoapiSchemaData?.discountInfo")
  // console.log(apiSchemaData, "api schema data first");

  //====================================Create order ===============================
  const CreateOrdersData = async () => {
    let openDate = moment(new Date()).unix();
    apiSchemaData.openInfo.openedAt = openDate;
    apiSchemaData.status = MedexOrderStatus?.OPEN;
    apiSchemaData.orderType = MedexOrderType?.CORPORATE_AGREEMENT;
    apiSchemaData.lineItems = tableItemData;
    apiSchemaData.agreementInfo = selectedAgreement;
    for (const itemData of tableItemData) {
      apiSchemaData.taxAfterDiscount =
        Number(
          apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0
        ) + Number(itemData?.taxAfterDiscount ? itemData?.taxAfterDiscount : 0);
    }
    apiSchemaData.customerToPay =
      Number(apiSchemaData?.totalAmount) -
      Number(apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0);
    setApiSchemaData((apiSchemaData) => apiSchemaData);

    // console.log(apiSchemaData, "api schema in create order");
    await ordersService.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.orderId = res?.data?.orderId;
        setOrderId((orderId) => res?.data?.orderId);
        // apiSchemaData?.lineItems?.map((item: any) => {
        //   item.orderId = res?.data?.orderId;
        // });
        // console.log("checking for orderId", apiSchemaData);
        //console.log(apiSchemaData.orderId, "1order");
        setEstimateOrderId((estimateOrderId) => res?.data?.orderId);
        // console.log(res?.data?.orderId, "2order");
        // setShowPopupEstimate(true)

        //localStorage.setItem("orderId", apiSchemaData.orderId);
        if (estimateRoutingStatus) {
          setShowEstimatePopup(true);
          // router.push({
          //   pathname: "/print/estimatePdf",
          //   query: { orderId: res?.data?.orderId, authToken: exchangeToken },
          // });
        }
        if (apiSchemaData?.status == MedexOrderStatus?.CLOSED || apiSchemaData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED) {
        } else if (apiSchemaData?.status == MedexOrderStatus?.CANCELLED) {
        } else if (apiSchemaData?.status == MedexOrderStatus?.CANCELLED) {
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./openBill");
        } else if (apiSchemaData?.status == "finalized") {
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./openBill");
        }
      } else {
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    });
  };

  //=====================================update order by orderId===============================
  let paidAmount = apiSchemaData?.payments?.reduce(function (
    accumulator: any,
    item: any
  ) {
    return Number(accumulator) + Number(item?.paymentAmount);
  },
    0);

  let cancelledAmount = tableItemData?.reduce(function (
    accumulator: any,
    item: any
  ) {
    return item?.status === LineItemStatus.CANCEL_REQUESTED ||
      item?.status === LineItemStatus.CANCELLED
      ? Number(accumulator) + Number(item?.netValue)
      : Number(accumulator) + Number(0);
  },
    0);

  let sponshipAmount =
    apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT
      ? selectedAgreement?.sponsorshipPercent
        ? (Number(selectedAgreement?.sponsorshipPercent) *
          tableItemData?.reduce(function (accumulator: any, item: any) {
            return Number(accumulator) + Number(item?.netValue);
          }, 0)) /
        100
        : apiSchemaData?.employerToPay
          ? apiSchemaData?.employerToPay
          : 0
      : 0;

  let dueAmount =
    tableItemData?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator).toFixed(2) + Number(item?.netValue).toFixed(2);
    }, 0) -
    Number(sponshipAmount).toFixed(2) -
    (paidAmount ? paidAmount / 100 : 0).toFixed(2) -
    (cancelledAmount ? cancelledAmount : 0).toFixed(2);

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

  //console.log(apiSchemaData, `apiSchemaDataapiSchemaData`)

  const paymentOrderCreate = {
    clientId: apiSchemaData?.clientId,
    facilityInfo: apiSchemaData?.facilityInfo,
    transactionSource: TransactionSource?.ORDERS,
    orderRefId: apiSchemaData?.orderId ? apiSchemaData?.orderId : "",
    lineItems: tableItemData,
    successCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/corporatebill?orderId=${apiSchemaData?.orderId}`,
    failureCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/corporatebill?orderId=${apiSchemaData?.orderId}`,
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
      address: apiSchemaData?.customerInfo?.address,
      phoneNumber: apiSchemaData?.customerInfo?.phone,
    },
    checkoutAmount: Number(apiSchemaData?.customerToPay).toFixed(2) * 100,
    checkoutStatus: "initiated",
    isAllowPartialPayment: true,
    totalDisocuntAmount: Number(
      (apiSchemaData?.customerToPay * 100).toFixed(2)
    ),
    totalGstAmount: Number(
      tableItemData
        ?.reduce(function (accumulator: any, item: any) {
          return Number(accumulator) + Number(item?.taxAmount);
        }, 0)
        ?.toFixed(2)
    ),
  };

  // console.log(billInstructions, `paymentOrderCreate`);

  const updateOpenOrder = async () => {
    apiSchemaData.lineItems = tableItemData;
    apiSchemaData.agreementInfo = selectedAgreement;
    for (const itemData of tableItemData) {
      apiSchemaData.taxAfterDiscount =
        Number(
          apiSchemaData?.taxAfterDiscount ? apiSchemaData?.taxAfterDiscount : 0
        ) + Number(itemData?.taxAfterDiscount ? itemData?.taxAfterDiscount : 0);
    }
    await ordersService.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status === "Success") {
        if (res?.data?.result) {
          setAlertMessage(res?.data?.result);
          setAlertMessageStatus(true);
          setLoading(false);
          return;
        } else {
          apiSchemaData.orderId = res?.data?.orderId;
          if (apiSchemaData?.status == MedexOrderStatus?.CLOSED || apiSchemaData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED) {
          } else if (apiSchemaData?.status == MedexOrderStatus?.CANCELLED) {
          } else if (apiSchemaData?.status == MedexOrderStatus?.CANCELLED) {
            setTitleDatavalue("Updated Successfully");
            setOpen(true);
            location.reload();
          } else if (apiSchemaData?.status == "finalized") {
            setTitleDatavalue("Updated Successfully");
            setOpen(true);
            location.reload();
          }
          if (estimateRoutingStatus) {
            setEstimateOrderId(() => res?.data?.orderId);
            // console.log(res?.data?.orderId, "3order");
            //setShowPopupEstimate(true)
            setShowEstimatePopup(true);

            // router.push({
            //   pathname: "/print/estimatePdf",
            //   query: { orderId: res?.data?.orderId, authToken: exchangeToken },
            // });
            //window.open(`/print/estimatePdf?orderId=${res?.data?.orderId}&authToken=${exchangeToken}}`)
          }
          getData();
        }
      } else {
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    });
  };

  const UpdateOrdersData = () => {
    ordersService
      .updateOrdersData(apiSchemaData, apiSchemaData?.orderId)
      .then((res) => {
        if (res?.data?.status == "Success") {
          if (res?.data?.result) {
            setAlertMessage(res?.data?.result);
            setAlertMessageStatus(true);
            return;
          } else {
            if (apiSchemaData?.status == MedexOrderStatus?.CLOSED || apiSchemaData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED) {
            } else if (apiSchemaData?.status == MedexOrderStatus?.CANCELLED) {
            } else if (apiSchemaData?.status == MedexOrderStatus?.CANCELLED) {
              setTitleDatavalue("Updated Successfully");
              setOpen(true);
              router.push("./cancelledBill");
            } else if (apiSchemaData?.status == "finalized") {
              setTitleDatavalue("Updated Successfully");
              setOpen(true);
              router.push("./finalisedBill");
            }
          }
        } else {
          setTitleDatavalue("something went wrong");
          setOpen(true);
        }
      });
  };

  const createPaymentOrder = async () => {
    // debugger;
    let openDate = moment(new Date()).unix();
    if (queryId) {
      apiSchemaData.openInfo.openedAt = openDate;
      apiSchemaData.status = MedexOrderStatus?.OPEN;
      apiSchemaData.orderType = MedexOrderType?.CORPORATE_AGREEMENT;
      apiSchemaData.lineItems = tableItemData;
      apiSchemaData.customerToPay =
        Number(truncateToFixed((Number(apiSchemaData?.totalAmount) -
          Number(apiSchemaData?.employerToPay)), 2));
      setApiSchemaData((apiSchemaData) => apiSchemaData);
      // Number(apiSchemaData?.employerToPay?.toFixed(2));
      for (const itemData of tableItemData) {
        apiSchemaData.taxAfterDiscount =
          Number(
            apiSchemaData?.taxAfterDiscount
              ? apiSchemaData?.taxAfterDiscount
              : 0
          ) +
          Number(itemData?.taxAfterDiscount ? itemData?.taxAfterDiscount : 0);
      }
      await ordersService.createOrdersData(apiSchemaData).then(async (res: any) => {
        let orderId = res?.data?.orderId;
        // debugger;
        paymentOrderCreate.orderRefId = orderId;
        paymentOrderCreate.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/corporatebill?orderId=${orderId}`;
        paymentOrderCreate.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/corporatebill?orderId=${orderId}`;
        paymentOrderCreate.checkoutAmount =
          Number(truncateToFixed(Number((Number(apiSchemaData?.customerToPay) +
            Number(
              apiSchemaData?.valueTransferRefundedAmount
                ? apiSchemaData?.valueTransferRefundedAmount
                : 0
            )) *
            100), 2));

        if (!apiSchemaData?.checkoutId) {
          // console.log(paymentOrderCreate, "paymentOrderCreate1");
          await checkoutService
            .paymentCheckoutCreate(paymentOrderCreate)
            .then(async (rescheck: any) => {
              if (rescheck?.data?.status === "Success") {
                // console.log(rescheck, "OrderCreate res");
                apiSchemaData.checkoutId = rescheck?.data?.checkoutId;

                ordersService
                  .updateCheckoutIdByOrderId(orderId, apiSchemaData?.checkoutId)
                  .then(async (resOrder: any) => {
                    if (resOrder?.data?.status === "Success") {
                      let razorpayLink = await checkoutService.connectRazorpaygateway(
                        apiSchemaData?.checkoutId,
                        apiSchemaData?.customerInfo?.phone,
                        apiSchemaData?.customerInfo?.email,
                        apiSchemaData?.customerInfo?.appUserId,
                        apiSchemaData?.customerInfo?.appUserId,
                        "",
                        rescheck?.data?.checkoutId
                      );
                      router.push(razorpayLink);
                    }
                  })
                  .catch((err) => {
                    // console.log(err);
                  });
              }
            });
        }
      });
    } else {
      // debugger;
      if (!apiSchemaData?.checkoutId) {
        paymentOrderCreate.checkoutAmount = Number(truncateToFixed(Number(
          apiSchemaData?.customerToPay * 100
        ), 2));
        if (apiSchemaData?.valueTransferOrderId) {
          paymentOrderCreate.checkoutAmount =
            Number(truncateToFixed(Number((
              Number(apiSchemaData?.customerToPay) -
              (apiSchemaData?.previousOrderPaidAmount -
                refundAfterValueTransfer)
            ) * 100), 2));
        }
        await ordersService.createOrdersData(apiSchemaData).then((res) => {
          let checkout = paymentOrderCreate;
          if (!apiSchemaData?.checkoutId) {
            checkoutService
              .paymentCheckoutCreate(paymentOrderCreate)
              .then((res) => {
                if (res?.data?.status === "Success") {
                  // debugger
                  apiSchemaData.checkoutId = res?.data?.checkoutId;
                  // router.reload(`window.location/?orderId=${apiSchemaData?.orderId}`);
                  ordersService
                    .updateCheckoutIdByOrderId(
                      apiSchemaData?.orderId,
                      apiSchemaData?.checkoutId
                    )
                    .then((result) => {
                      if (result?.data?.status === "Success") {
                        //apiSchemaData.checkoutId = res?.data?.checkoutId;
                        // debugger
                        let razorpayLink = checkoutService.connectRazorpaygateway(
                          apiSchemaData?.checkoutId,
                          apiSchemaData?.customerInfo?.phone,
                          apiSchemaData?.customerInfo?.email,
                          apiSchemaData?.customerInfo?.appUserId,
                          apiSchemaData?.customerInfo?.appUserId,
                          "",
                          res?.data?.data?.checkoutId ? res?.data?.data?.checkoutId : res?.data?.checkoutId
                        );
                        router.push(razorpayLink);
                      }
                    })
                    .catch((err) => {
                      // console.log(err);
                    });
                }
              });
          } else {
            checkoutService
              .updateCheckOutByCheckoutId(apiSchemaData?.checkoutId, {
                checkout,
              })
              .then((res) => {
                if (res?.data?.status === "Success") {
                  // debugger;
                  let razorpayLink = checkoutService.connectRazorpaygateway(
                    apiSchemaData?.checkoutId,
                    apiSchemaData?.customerInfo?.phone,
                    apiSchemaData?.customerInfo?.email,
                    apiSchemaData?.customerInfo?.appUserId,
                    apiSchemaData?.customerInfo?.appUserId,
                    "",
                    res?.data?.data?.transactionKey
                  );
                  router.push(razorpayLink);
                }
              });
          }
        });

        //#region commented below code due to  order is not updating while going to checkout page
        //  await checkoutService
        //     .paymentCheckoutCreate(paymentOrderCreate)
        //     .then(async(rescheck: any) => {
        //       if (rescheck?.data?.status === "Success") {
        //         // console.log(rescheck, "OrderCreate res");
        //         apiSchemaData.checkoutId = rescheck?.data?.checkoutId;
        //         // debugger;
        //        await ordersService
        //           .updateCheckoutIdByOrderId(apiSchemaData?.orderId, apiSchemaData?.checkoutId)
        //           .then((resOrder: any) => {
        //             if (resOrder?.data?.status === "Success") {
        //               // debugger;
        //               let razorpayLink = checkoutService.connectRazorpaygateway(
        //                 apiSchemaData?.checkoutId,
        //                 apiSchemaData?.customerInfo?.phone,
        //                 apiSchemaData?.customerInfo?.email,
        //                 apiSchemaData?.customerInfo?.appUserId,
        //                 apiSchemaData?.customerInfo?.appUserId,
        //                 "",
        //                 rescheck?.data?.checkoutId
        //               );
        //               router.push(razorpayLink);
        //             }
        //           })
        //           .catch((err) => {
        //             // console.log(err);
        //           });
        //       }
        //     });
        //#endregion
      } else if (
        apiSchemaData?.status === MedexOrderStatus?.OPEN &&
        apiSchemaData?.checkoutId
      ) {
        apiSchemaData.lineItems = tableItemData;
        apiSchemaData.customerToPay =
          Number(truncateToFixed(Number(apiSchemaData?.totalAmount) -
            Number(apiSchemaData?.employerToPay), 2));
        apiSchemaData.customerToPay = Number(truncateToFixed(Number(apiSchemaData?.customerToPay), 2))

        for (const itemData of tableItemData) {
          apiSchemaData.taxAfterDiscount =
            Number(
              apiSchemaData?.taxAfterDiscount
                ? apiSchemaData?.taxAfterDiscount
                : 0
            ) +
            Number(itemData?.taxAfterDiscount ? itemData?.taxAfterDiscount : 0);
        }
        paymentOrderCreate.checkoutAmount = Number(truncateToFixed(Number(apiSchemaData?.customerToPay * 100), 2));
        let checkout = paymentOrderCreate;
        await ordersService.createOrdersData(apiSchemaData).then(async (res) => {
          if (res?.data?.status === "Success") {
            // debugger;
            await checkoutService
              .updateCheckOutByCheckoutId(apiSchemaData?.checkoutId, {
                checkout,
              })
              .then(async (res) => {
                if (res?.data?.status === "Success") {
                  // debugger;
                  let razorpayLink = await checkoutService.connectRazorpaygateway(
                    apiSchemaData?.checkoutId,
                    apiSchemaData?.customerInfo?.phone,
                    apiSchemaData?.customerInfo?.email,
                    apiSchemaData?.customerInfo?.appUserId,
                    apiSchemaData?.customerInfo?.appUserId,
                    "",
                    res?.data?.data?.transactionKey
                  );
                  router.push(razorpayLink);
                }
              })
              .catch((err) => {
                // console.log(err);
              });
          }
        });
      } else {
        apiSchemaData.lineItems = tableItemData;
        for (const itemData of tableItemData) {
          apiSchemaData.taxAfterDiscount =
            Number(
              apiSchemaData?.taxAfterDiscount
                ? apiSchemaData?.taxAfterDiscount
                : 0
            ) +
            Number(itemData?.taxAfterDiscount ? itemData?.taxAfterDiscount : 0);
        }
        let checkoutAmount = Number(truncateToFixed(Number(apiSchemaData?.customerToPay), 2));

        if (apiSchemaData?.valueTransferOrderId) {
          checkoutAmount =
            (apiSchemaData?.customerToPay -
              (apiSchemaData?.previousOrderPaidAmount -
                refundAfterValueTransfer));
        }
        paymentOrderCreate.checkoutAmount = Number(truncateToFixed(checkoutAmount, 2)) * 100;
        // console.log(apiSchemaData?.customerToPay, apiSchemaData?.previousOrderPaidAmount, apiSchemaData?.dueAmount,
        //   refundAfterValueTransfer, checkoutAmount,
        //   paymentOrderCreate,
        //   apiSchemaData?.checkoutId,
        //   " checkout amount in func"
        // );
        // debugger;
        await ordersService.createOrdersData(apiSchemaData).then((res) => {
          let checkout = paymentOrderCreate;
          if (!apiSchemaData?.checkoutId) {
            checkoutService
              .paymentCheckoutCreate(paymentOrderCreate)
              .then((res) => {
                if (res?.data?.status === "Success") {
                  apiSchemaData.checkoutId = res?.data?.checkoutId;
                  ordersService
                    .updateCheckoutIdByOrderId(
                      apiSchemaData?.orderId,
                      apiSchemaData?.checkoutId
                    )
                    .then((res) => {
                      if (res?.data?.status === "Success") {
                        // debugger;
                        let razorpayLink =
                          checkoutService.connectRazorpaygateway(
                            apiSchemaData?.checkoutId,
                            apiSchemaData?.customerInfo?.phone,
                            apiSchemaData?.customerInfo?.email,
                            apiSchemaData?.customerInfo?.appUserId,
                            apiSchemaData?.customerInfo?.appUserId,
                            "",
                            res?.data?.data?.checkoutId ? res?.data?.data?.checkoutId : res?.data?.checkoutId
                          );
                        router.push(razorpayLink);
                      }
                    })
                    .catch((err) => {
                      // console.log(err);
                    });
                }
              });
          } else {
            checkoutService
              .updateCheckOutByCheckoutId(apiSchemaData?.checkoutId, {
                checkout,
              })
              .then((res) => {
                if (res?.data?.status === "Success") {
                  // debugger;
                  let razorpayLink = checkoutService.connectRazorpaygateway(
                    apiSchemaData?.checkoutId,
                    apiSchemaData?.customerInfo?.phone,
                    apiSchemaData?.customerInfo?.email,
                    apiSchemaData?.customerInfo?.appUserId,
                    apiSchemaData?.customerInfo?.appUserId,
                    "",
                    res?.data?.data?.transactionKey
                  );
                  router.push(razorpayLink);
                }
              });
          }
        });
      }
    }
  };

  //=====================================update order ===================
  const updateOrderDetails = () => {
    if (apiSchemaData?.status === MedexOrderStatus?.NEW) {
      apiSchemaData.status = MedexOrderStatus?.OPEN;
    }
    if (
      apiSchemaData.status === MedexOrderStatus?.OPEN ||
      apiSchemaData.status === MedexOrderStatus?.PENDING
    ) {
      if (router?.query?.visitId) {
        CreateOrdersData();
        if (!estimateRoutingStatus) {
          setTitleDatavalue("Created Successfully");
          setOpen(true);
        }
      } else {
        updateOpenOrder();
        // if (!estimateRoutingStatus) {
        //   setTitleDatavalue("Updated Successfully");
        //   setOpen(true);
        // }
      }
    }
    if (apiSchemaData?.status == MedexOrderStatus?.CANCELLED) {
      UpdateOrdersData();
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      router.push("./openBill");
    }
    if (apiSchemaData?.status == "finalized") {
      UpdateOrdersData();
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      router.push("./openBill");
    }
    if (apiSchemaData?.status == MedexOrderStatus?.CLOSED || apiSchemaData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED) {
      createPaymentOrder();
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
    }
  };

  const updateHandler = async () => {
    const medexOrder = await ordersService.getOrderByVisitId(
      router?.query?.visitId ? router?.query?.visitId : apiSchemaData?.visitId,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      apiSchemaData?.orderDisplayId
    );

    setApiSchemaData((schemaData: any) => ({
      ...schemaData,
      visitId: medexOrder?.data?.order?.visitId,
      checkoutId: medexOrder?.data?.order?.checkoutId,
    }));
    // console.log("medexOrdermedexOrder1111", router?.query?.visitId ? router?.query?.visitId : apiSchemaData?.visitId, medexOrder, apiSchemaData)
    if (
      medexOrder?.data?.order?.metaInfo?.updatedAt !==
      apiSchemaData?.metaInfo?.updatedAt &&
      medexOrder?.data?.order !== null
    ) {
      setTitleDatavalue("Please Refresh Page");
      setOpen(true);
      router.push({
        pathname: "/billing/corporatebill",
        query: {
          orderId: medexOrder?.data?.order?.orderId
            ? medexOrder?.data?.order?.orderId
            : apiSchemaData?.orderId,
        },
      });
      return;
    }
    // console.log(apiSchemaData, "apiSchemaData in update handler");
    if (
      apiSchemaData?.status === MedexOrderStatus?.CANCELLED &&
      cancelReason === ""
    ) {
      setAlertMessageStatus(true);
      setAlertMessage("Please say the reason for cancel");
      return;
    }

    if (tableItemData !== null && tableItemData?.length === 0) {
      setAlertMessageStatus(true);
      setAlertMessage("Please add Service(s) against the order ...!");
      return;
    }
    if (tableItemData === null) {
      setAlertMessageStatus(true);
      setAlertMessage("Please add Service(s) against the order ...!");
      return;
    }
    const billInstructionsRequired = billInstructions?.filter(
      (instruction: any) => instruction.isDocumentRequired === true
    );

    // console.log("billInstructionsRequired", billInstructionsRequired)

    // console.log("apiSchemaData", apiSchemaData);
    let validate: any = 0;
    if (
      billInstructionsRequired?.length > 0 &&
      apiSchemaData?.supportedDocuments?.length > 0
    ) {
      validate = billInstructionsRequired.filter((intructions) =>
        apiSchemaData?.supportedDocuments?.some(
          (docs: any) =>
            docs?.documentFor === intructions?.title && docs?.url !== null
        )
      );
      if (
        (billInstructionsRequired?.length !== validate?.length &&
          apiSchemaData?.supportedDocuments?.url != null) ||
        (billInstructionsRequired?.length !== validate?.length &&
          apiSchemaData?.supportedDocuments?.url != null)
      ) {
        validate = billInstructionsRequired.filter((intructions) =>
          apiSchemaData?.supportedDocuments?.some(
            (docs: any) =>
              docs?.documentFor === intructions?.title && docs?.url !== null
          )
        );
        // console.log("validatevalidate", validate)
      }
      if (validate.length === 0) {
        setAlertMessageStatus(true);
        setAlertMessage("Please upload the supported documents....!");
        return;
      }
    }
    // upto here

    updateOrderDetails();
  };

  const EstimateHandler = () => {
    estimateRoutingStatus = true;

    window.close();
    // updateHandler();
  };

  const partialPayHandler = async () => {
    if (!tableItemData.length) {
      setAlertMessageStatus(true);
      setAlertMessage("Please add services against the order ...!");
    } else {
      setLoading(true);
      // validating corporate mandatory supported documents
      const billInstructionsRequired = billInstructions?.filter(
        (instruction: any) => instruction.isDocumentRequired === true
      );

      let validate: any = 0;
      if (
        billInstructionsRequired?.length > 0 &&
        apiSchemaData?.supportedDocuments?.length === 0
      ) {
        setAlertMessageStatus(true);
        setAlertMessage("Please upload the supported documents....!");
        setLoading(false);
        return;
      } else if (
        billInstructionsRequired?.length > 0 &&
        apiSchemaData?.supportedDocuments?.length > 0
      ) {
        validate = billInstructionsRequired?.filter((intructions) =>
          apiSchemaData?.supportedDocuments?.some(
            (docs: any) =>
              docs?.documentFor === intructions?.title && docs?.url !== null
          )
        );

        if (validate.length === 0) {
          setAlertMessageStatus(true);
          setAlertMessage("Please upload the supported documents....!");
          setLoading(false);
          return;
        }
        if (billInstructionsRequired?.length !== validate.length) {
          setAlertMessageStatus(true);
          setAlertMessage("Please upload the supported documents....!");
          setLoading(false);
          return;
        }
      }
      // upto here
      createPaymentOrder();
    }
  };

  const partialAmountChange = async (e: any) => {
    setpartialAmount(e.target.value);
  };

  const getCreditNoteByPatientId = async () => {
    // console.log(loggedInUser, "loggedinUser");
    const creditnote = await creditNoteService.creditnoteByOrderId(
      router?.query?.orderId,
      localStorage.getItem('exchangeToken')
    );

    creditnote?.data?.CreditNote?.map((creditNoteData: any) => {
      if (router?.query?.orderId === creditNoteData?.orderId) {
        // console.log(creditNoteData, "creditNoteDataaaa");
        setCreditNoteId(creditNoteData?.creditNoteId);
      }
      creditNoteID = creditNoteData?.creditNoteId;
    });
  };
  // console.log(creditNoteID, "CreditNoteId");
  // console.log(creditNoteId, "NoteIdcredit");

  const canceRefund = () => {
    getCreditNoteByPatientId();
    setCreditNotePopup(true);
    // console.log("printcreditnotehdv");
    //let orderId = apiSchemaData?.orderId
    // Router.push({
    //   pathname: "creditNote",
    //   query: { orderId },
    // });
  };
  // console.log(apiSchemaData, "ApidataInnnn");
  useEffect(() => {
    getData();
    setApiSchemaData(() => apiSchemaFormat);
  }, [
    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    orderId,
    router.query,
    queryId,
    getScopes?.length,
  ]);

  useEffect(() => {
    (async () => {
      // if (router?.query?.print === 'yes' && apiSchemaData?.status == MedexOrderStatus?.CLOSED) {
      //   window.open(`/print/invoicePdf?orderId=${objOrderId}&authToken=${exchangeToken}`)
      //   let windowUrl = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/invoicePdf?orderId=${orderId}&authToken=${exchangeToken}`;

      //   // const updateOrderInvoice = await ordersService.updateOrderInvoiceUrl(objOrderId, windowUrl);

      //   localStorage.setItem("orderIdForPayments", objOrderId),
      //     router.replace({
      //       query: `orderId=${objOrderId}`,
      //     });
      // }
      // else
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

  const orderData = async (objOrderId: any) => {
    setFulfillmentData(() => []);
    const data = await fulfillmentService.getFulfillmentByOrderId(objOrderId);
    setFulfillmentData([...data?.data?.fullfillmentData]);
  };

  useEffect(() => {
    if (router?.query?.visitId && orderId) {
      // console.log("calling condition");

      router.push(
        `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/corporatebill?orderId=${orderId}`
      );
      router.query.orderId = orderId;
      router.query.visitId = null;
    }
    getConsultingDoctors();
  }, [orderId, objOrderId]);
  // console.log("fulfill check", fulfillmentData);

  const getConsultingDoctors = async () => {
    setConsultingDoctors(() => []);
    let objConsultDoctors: any = [];
    apiSchemaData?.lineItems?.map((objItems: any) => {
      if (
        objItems?.itemType === Sku_Type?.PACKAGE ||
        objItems?.itemType === Sku_Type?.PROHEALTH_PACKAGE
      ) {
        let objConsultDoctorsFilter = objItems?.inclusions?.filter(
          (objInclusns: any) => objInclusns?.itemType === Sku_Type?.CONSULTATION
        );
        // console.log(objConsultDoctorsFilter, apiSchemaData, "ApiData for Prescription");
        objConsultDoctors.push(objConsultDoctorsFilter);
      } else if (
        objItems?.itemType !== Sku_Type?.PACKAGE &&
        objItems?.itemType === Sku_Type?.CONSULTATION
      ) {
        objConsultDoctors.push(objItems);
      }
    });
    // console.log(objConsultDoctors, "objConsultDoctorsobjConsultDoctors");
    setConsultingDoctors(() => objConsultDoctors);
  };

  const consultingDoctorHandler = async (e: any, option: any) => {
    setPrescriptionLoading(() => true);
    if (e) {
      let objConsultingDoc = {
        doctorId: e,
        doctorName: option?.children || "",
      };
      let objDocData: any;
      apiSchemaData?.lineItems?.map((objItems: any) => {
        if (
          objItems?.itemType === Sku_Type?.PACKAGE ||
          objItems?.itemType === Sku_Type?.PROHEALTH_PACKAGE
        ) {
          objDocData = objItems?.inclusions
            ?.filter(
              (objInclusns: any) =>
                (objInclusns?.itemType === Sku_Type?.CONSULTATION ||
                  objInclusns?.itemType === Sku_Type?.PROCEDURE) &&
                objInclusns?.careProviderInfo?.careProviderId?.length > 0
            )
            ?.filter(
              (objIncs: any) =>
                objIncs?.careProviderInfo?.careProviderId === e
            );
          // console.log("objDocDataobjDocData", objDocData)
          objConsultingDoc.departmentName =
            objDocData?.[0]?.careProviderInfo?.specialityInfo?.specialityName;
          objConsultingDoc.careProviderId =
            objDocData?.[0]?.careProviderInfo?.careProviderId;
        } else if (
          objItems?.itemType !== Sku_Type?.PACKAGE &&
          objItems?.itemType !== Sku_Type?.PROHEALTH_PACKAGE &&
          (objItems?.itemType === Sku_Type?.CONSULTATION ||
            objItems?.itemType === Sku_Type?.PROCEDURE)
        ) {
          objDocData = objItems;
          objConsultingDoc.departmentName =
            objDocData?.careProviderInfo?.specialityInfo?.specialityName;
          objConsultingDoc.careProviderId =
            objDocData?.careProviderInfo?.careProviderId;
        }
      });
      // console.log(objDocData, objConsultingDoc, "objDocData11111")

      await iamService.getSignature(objConsultingDoc?.doctorId).then((res) => {
        // console.log(res?.data?.data, `ress===>1`)
        if (res?.data?.resource) {
          let ResourceInfoFromEMRSchema: any = {};
          if (objConsultingDoc?.doctorId === res?.data?.resource?.resourceId) {
            ResourceInfoFromEMRSchema = {
              qualification: res?.data?.resource?.qualification,
              registrationId: res?.data?.resource?.registrationId,
              fullName: res?.data?.resource?.user_metadata?.fullName,
            };
            // console.log(ResourceInfoFromEMRSchema, "ResourceInfoFromEMRSchema")
            setEmrResourceInfoFromEMR({ ...ResourceInfoFromEMRSchema });
          }
        } else {
          setEmrResourceInfoFromEMR({});
        }
      });
      setPrescriptionLoading(() => false);
      setPrescriptionButtonEnable(true);
      setSelectedDoctors({ ...objConsultingDoc });
    } else {
      setEmrResourceInfoFromEMR(() => { });
      setPrescriptionLoading(() => false);
      setPrescriptionButtonEnable(false);
      setSelectedDoctors({
        doctorId: "",
        doctorName: "",
        qualification: "",
        registrationNo: "",
        departmentName: "",
      });
    }
  };

  const fetchPreferences = async (preferenceType) => {
    try {
      const response = await iamService.getPreferenceByPreferenceType(
        preferenceType
      );
      return response?.preferenceInfo;
    } catch (error) {
      console.error("Error fetching preferences:", error);
      return null;
    }
  };

  const printAll = async () => {
    // if (selectedDoctors?.doctorId === "") {
    //   setAlertMessageForDisocunt("Please Select Doctor");
    //   setAlertMessageStatusForDisocunt(true);
    //   return;
    // }

    const headerPref = await fetchPreferences(PREFERENCE_TYPES.PRINT_LOGOS);
    const footerContentPref = await fetchPreferences(
      PREFERENCE_TYPES.PRINT_LOGOS
    );
    // console.log(footerContentPref, headerPref, "headerPrefheaderPref")

    let html = `<!DOCTYPE html>
    <html>
       <head>
          <title>Radiology Report</title>
          <style>
             @page {
             size: A4;
             margin: 0;
             }
             body {
             margin: 0;
             }
             .page-footer {
              position: fixed;
              height:170px;
              bottom: 0;
              width: 100%;
              }
              .page-header {
              position: fixed;
              height:100px;
              top: 0mm;
              width: 100%;
              }
             .center {
             text-align: center;
             }  
             .page {
             page-break-after: always;
             }
             @media print {
             thead {
             display: table-header-group;
             }
             tfoot {
             display: table-footer-group;
             }
             button {
             display: none;
             }
             }

             .header {
              position: fixed;
              height:100px;
              top: 0;
              }
              .footer {
                position: fixed;
                height:100px;
                bottom:0;
              }
             .content{
               padding-left: 2rem;
               padding-right: 2rem;
             }
             .grid-container {
             display: grid;
             row-gap: 5px;
             grid-template-columns: repeat(4, 200px);
             }
             .p1 {
             font-family: "Times New Roman", Times, serif;
             }
             .grid-item {
             padding: 3px;
             word-wrap: break-word;
             }
             
             #bg-text
             {
             color:lightgrey;
             font-size:100px;
             transform:rotate(300deg);
             -webkit-transform:rotate(300deg);
             }
              .empty-footer {
              height:100px
              }
              .empty-header{
                height:140px
              }
              table {
                border-collapse: collapse;
                width: 100%;
            }
    
            .styled-table th,
            .styled-table td {
                border: 1px solid black;
                padding: 8px;
                text-align: left;
            }
            .container {
              display: flex;
          }
          
          .left-panel {
              width: 40%;
              padding: 20px;
              background-color: #f0f0f0;
              height: 45vh;
              border: 1px solid #ccc; 
          }
          
          .right-panel {
            width: 60%;
            padding: 20px;
            background-color: #e0e0e0;
            height: 45vh;
            border: 1px solid #ccc;
            display: flex;
            justify-content: space-between;
        }
          .signature {
           margin-top: 42vh;
            display: flex;
            justify-content: flex-end;
            margin-right: -10px;
        }
        .followup{
         margin-top: 42vh;
          display: flex;
          justify-content: flex-start;
          margin-left: -500px; 

        }

          </style>
       </head>
       <body>
       <table>
          <thead>
             <tr>
                <th>
                   <td>
                      <div class="empty-header"></div>
                   </td>
                </th>
             </tr>
          </thead>
          <tbody>
             <tr>
                <td>
                   <div class="content">
                      <div>
                         <div class="grid-container ; p1">
                            <div class="grid-item">Date</div>
                            <div class="grid-item">:&nbsp${new Date().toLocaleDateString()}</div>
                            <div class="grid-item">Department</div>
                            <div class="grid-item">:${selectedDoctors?.departmentName === undefined ||
        selectedDoctors?.departmentName === null
        ? "--"
        : selectedDoctors?.departmentName
      }</div>
                            <div class="grid-item">Patient Name</div>
                            <div class="grid-item">:&nbsp${apiSchemaData?.customerInfo?.fullName
      }</div>
                            <div class="grid-item">Doctor</div>
                            <div class="grid-item">:&nbsp${selectedDoctors?.doctorName !== undefined ||
        selectedDoctors?.doctorName !== null
        ? selectedDoctors?.doctorName
        : "--"
      }</div>
                            <div class="grid-item">UHID</div>
                            <div class="grid-item">:&nbsp${apiSchemaData?.customerInfo?.appUserDisplayId
      }</div>
                            <div class="grid-item">Registration No.</div>
                            <div class="grid-item">:&nbsp${getEmrResourceInfoFromEMR?.registrationId
        ? getEmrResourceInfoFromEMR?.registrationId
        : "--"
      }</div>
                            <div class="grid-item">Age / Gender </div>
                            <div class="grid-item">:&nbsp${dobInEpochToAge(
        dateNew(apiSchemaData?.customerInfo?.dobInEpoch)
      )}/ ${apiSchemaData?.customerInfo?.gender}
                            </div>
                            <div class="grid-item">Qualification</div>
                            <div class="grid-item">:&nbsp${getEmrResourceInfoFromEMR?.qualification
        ? getEmrResourceInfoFromEMR?.qualification
        : "--"
      }</div>
                            <div class="grid-item">Consulation Timing</div>
                            <div class="grid-item">:&nbsp${`${new Date().getHours() % 12 || 12
      }:${new Date()
        .getMinutes()
        .toString()
        .padStart(2, "0")} ${new Date().getHours() >= 12 ? "PM" : "AM"
      }`}</div>
                         </div>
                      </div>
                   </div>
                </td>
             </tr>
          </tbody>
          
       </table>
      
    
    </body>
    
    </html>
    `;
    let finalTemplate = html;

    document.body.innerHTML = finalTemplate;

    const iframe: any = document.createElement("iframe");
    iframe.style.display = "none";

    document.body.appendChild(iframe);

    const iframeDocument =
      iframe.contentDocument || iframe.contentWindow.document;
    iframeDocument.open();
    iframeDocument.write(finalTemplate);
    iframeDocument.close();

    // Wait for the iframe's content to load
    iframe.addEventListener("load", () => {
      iframe.contentWindow.addEventListener("afterprint", () => {
        location.reload();
      });
      iframe.contentWindow.print();
    });

    iframe.addEventListener("error", () => {
      document.body.removeChild(iframe);
      console.error("Failed to load the print template.");
    });

    // setFinalReport(finalTemplate);
  };
  const onChangeRemarksHandler = async (e: any) => {
    setRemarks(() => e?.target?.value);
    setApiSchemaData((objApi: any) => ({ ...objApi, remarks: e?.target?.value }));
  };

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
        pathname: "/billing/corporatebill",
        query: {
          orderId: apiSchemaData?.orderId
        },
      });

    } else {
      setTitleDatavalue("this action is failed.Please try again once...!!!");
      setOpen(true);
    }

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
    //       pathname: "/billing/corporatebill",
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
  const Loader1 = () => (
    <div>
      <p className="text-red-400">Action buttons are loading.Please wait...</p>
    </div>
  );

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
      <DownloadPopupEstimate
        orderID={estimateOrderId}
        open={showEstimatePopup}
        setOpen={setShowEstimatePopup}
      />
      <CreditNotePopup
        creditNoteID={creditNoteId}
        open={creditNotePopup}
        setOpen={setCreditNotePopup}
      />
      {alertMessageStatus ? (
        <AlertMesseages
          open={alertMessageStatus}
          setOpen={setAlertMessageStatus}
          message={alertMessage}
        />
      ) : null}
      <div className="flex flex-col p-2 h-screen overflow-y-auto overflow-x-auto">
        <div className="flex border-b">
          {showActionCenter && shown && (
            <Suspense fallback={<Loader1 />}>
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
                checkoutHide={checkoutHide}
                documentsRequired={documentsRequired}
                cancelledItems={cancelledItems}
                setCancelledItems={setCancelledItems}
                totalRefundedAmount={totalRefundedAmount}
                setTotalRefundedAmount={setTotalRefundedAmount}
                emailConfiguration={emailConfiguration}
                preferenceResponse={preferenceResponse}
                invoiceApiData={invoiceApiData}
                setInvoiceApiData={setInvoiceApiData}
                setTableItemData={setTableItemData}
                setDocumentsRequired={setDocumentsRequired}
                itemSelectedForValueTrnasfer={itemSelectedForValueTrnasfer}
                approvalsList={approvalsList}
                setApprovalsList={setApprovalsList}
                dueAmountForEmail={dueAmountForEmail}
                totalAfterDiscountForEmail={totalAfterDiscountForEmail}
                refundableAmountForEmail={refundableAmountForEmail}
                amountPaidForEmail={amountPaidForEmail}
                totalAmountForEmail={totalAmountForEmail}
                billInstructionsForValidation={billInstructions}
                setApiData={setApiSchemaData}
                fulfillmentData={fulfillmentData}
                loading={loading}
                setLoading={setLoading}
                selectedAgreement={selectedAgreement}
                commanApproval={false}
                resetButtonDisable={false}
                remarks={remarks}
                setCheckOutButtonDisbale={setCheckOutButtonDisbale}
                checkOutButtonDisbale={checkOutButtonDisbale}
                setCleardiscountButtonDisbale={setCleardiscountButtonDisbale}
                authorityApproverForDiscretionary={
                  authorityApproverForDiscretionary
                }
                discountApprover={discountApprover}
                setDiscountInfo={setDiscountInfo}
                discountInfo={discountInfo}
                itemsFromRateCard={itemsFromRateCard}
                setItemsFromRateCard={setItemsFromRateCard}
                serviceWiseDiscount={serviceWiseDiscount}
              />
            </Suspense>
          )}
        </div>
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

        <div className="flex-1 overflow-y-auto overflow-x-scroll mb-12">
          <Reffered
            ApiData={apiSchemaData}
            parentType={"orders"}
            setApiSchemaData={setApiSchemaData}
          />
          {apiSchemaData?.status === MedexOrderStatus?.CLOSED || apiSchemaData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ? (
            <div className="flex gap-4 items-center">
              <div className="flex items-center gap-4">
                <div className="flex flex-col gap-1 items-start">
                  <label className="text-md font-semibold" htmlFor="consultingDoctor">Consulting Doctor(s)</label>
                  <Select
                    onChange={(e: any, option: any) => consultingDoctorHandler(e, option)}
                    allowClear
                    placeholder="Select Consulting Doctor(s)"
                    className="rounded-md w-60"
                  >
                    {apiSchemaData?.lineItems?.map((objItems: any) => {
                      if (
                        objItems?.itemType === Sku_Type?.PACKAGE ||
                        objItems?.itemType === Sku_Type?.PROHEALTH_PACKAGE
                      ) {
                        return objItems?.inclusions
                          ?.filter(
                            (objInclusns: any) =>
                              (objInclusns?.itemType === Sku_Type?.CONSULTATION ||
                                objInclusns?.itemType === Sku_Type?.PROCEDURE) &&
                              objInclusns?.careProviderInfo?.careProviderId
                                ?.length > 0
                          )
                          ?.map((objIncs: any) => (
                            <option
                              className="mt-1 rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm"
                              key={objIncs?.careProviderInfo?.careProviderId}
                              value={objIncs?.careProviderInfo?.careProviderId}
                            >
                              {objIncs?.careProviderInfo?.careProviderName}
                            </option>
                          ));
                      } else if (
                        objItems?.itemType !== Sku_Type?.PACKAGE &&
                        (objItems?.itemType === Sku_Type?.CONSULTATION ||
                          objItems?.itemType === Sku_Type?.PROCEDURE)
                      ) {
                        return (
                          <Option
                            key={objItems?.careProviderInfo?.careProviderIdd}
                            value={objItems?.careProviderInfo?.careProviderId}
                          >
                            {objItems?.careProviderInfo?.careProviderName}
                          </Option>
                        );
                      }
                      return null; // Add this to handle other cases or return nothing if conditions are not met
                    })}
                  </Select>
                </div>
                {prescriptionLoading ? (
                  <Loader loading={prescriptionLoading} />
                ) : PrescriptionButtonEnable ? (
                  <div className="flex flex-col gap-1 items-start">
                    <label className="text-sm font-semibold">&nbsp;</label>
                    <Button
                      className="bg-green-50 border-green-500 font-semibold rounded-md text-green-700 hover:bg-green-100 hover:text-green-800"
                      onClick={() => printAll()}
                    >
                      Prescription
                    </Button>
                  </div>
                ) : null}
              </div>
              <GenericDocUpload
                ApiData={apiSchemaData}
                setApiSchemaData={setApiSchemaData}
              />
            </div>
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
          {apiSchemaData?.employerInfo?.employerId ? (
            <BillCoorporate
              apiData={apiSchemaData}
              setTableItemData={setTableItemData}
              tableItemData={tableItemData}
              setSelectedAgreement={setSelectedAgreement}
              selectedAgreement={selectedAgreement}
              setApiSchemaData={setApiSchemaData}
              documentsRequired={documentsRequired}
              setDocumentsRequired={setDocumentsRequired}
              setBillInstructions={setBillInstructions}
              billInstructions={billInstructions}
              setShown={setShown}
              setDiscountInfo={setDiscountInfo}
            />
          ) : null}
          {selectedAgreement?.isRetailBillApplied === true ? (
            <>
              <div>
                {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
                  apiSchemaData?.status === MedexOrderStatus.NEW ||
                  apiSchemaData?.status === "") &&
                  (apiSchemaData?.discountInfo?.discountStatus !==
                    DiscountStatus?.approved ||
                    apiSchemaData?.discountInfo?.discountStatus === "") ? (
                  <BillAddItem
                    searchItemFrom={SearchItemFrom.RATE_CARD}
                    setApiSchemaData={setApiSchemaData}
                    apiSchemaData={apiSchemaData}
                    rateCardId={selectedAgreement?.rateCards}
                    setDiscountInfo={setDiscountInfo}
                    discountInfo={discountInfo}
                    orderType={OrderType?.CORPORATE_AGREEMENT}
                    itemsFromRateCard={itemsFromRateCard}
                    setItemsFromRateCard={setItemsFromRateCard}
                    tableItemData={tableItemData}
                    setTableItemData={setTableItemData}
                    selectedAgreement={selectedAgreement}
                    setDiscretionaryDiscountApprovers={setDiscretionaryDiscountApprovers}
                  />
                ) : null}
              </div>
              <div>
                {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
                  apiSchemaData?.status === MedexOrderStatus.NEW ||
                  apiSchemaData?.status === "") &&
                  (apiSchemaData?.discountInfo?.discountStatus !==
                    DiscountStatus.approved ||
                    apiSchemaData?.discountInfo?.discountStatus === "") ? (
                  <BillAddDoctors
                    searchItemFrom={SearchItemFrom.RATE_CARD}
                    rateCardId={apiSchemaData?.rateCardInfo?.rateCardId}
                    setDiscountInfo={setDiscountInfo}
                    discountInfo={discountInfo}
                    consultationData={consultationData}
                    orderType={apiSchemaData?.orderType}
                    ApiData={apiSchemaData}
                    setApiData={setApiSchemaData}
                    itemsFromRateCard={itemsFromRateCard}
                    setItemsFromRateCard={setItemsFromRateCard}
                    open={openConsultation}
                    setOpen={setOpenConsultation}
                    tableItemData={tableItemData}
                    setTableItemData={setTableItemData}
                    selectedAgreement={selectedAgreement}
                    setDiscountApprover={setDiscountApprover}
                    setAuthorityApproverForDiscretionary={setAuthorityApproverForDiscretionary}
                    setDiscretionaryDiscountApprovers={setDiscretionaryDiscountApprovers}
                  />
                ) : null}
              </div>
            </>
          ) : null}

          {tableItemData?.length > 0 ? (
            <div>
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
                  cancelledItems={cancelledItems}
                  setCancelledItems={setCancelledItems}
                  setItemSelectedForValueTransfer={
                    setItemSelectedForValueTransfer
                  }
                  setShown={setShown}
                  serviceWiseDiscount={serviceWiseDiscount}
                  discretionaryPercentage={discretionaryPercentage}
                  setDiscretionaryPercentage={setDiscretionaryPercentage}
                  discretionaryDiscountable={discretionaryDiscountable}
                  setDiscretionaryDiscountable={setDiscretionaryDiscountable}
                  discountApprover={discountApprover}
                  discretionaryDiscountApprovers={discretionaryDiscountApprovers}
                  setDiscretionaryDiscountApprovers={setDiscretionaryDiscountApprovers}
                  setCleardiscountButtonDisbale={setCleardiscountButtonDisbale}
                  setDiscountApprover={setDiscountApprover}
                  setCheckOutButtonDisbale={setCheckOutButtonDisbale}
                />
              </div>
              <>
                {console.log(
                  selectedAgreement?.sponsorshipPercent,
                  apiSchemaData?.agreementInfo?.sponsorshipPercent,
                  "apiSchemaData?.agreementInfo?.sponsorshipPercent"
                )}
                {getDiscountStatus &&
                  tableItemData?.length > 0 &&
                  apiSchemaData?.totalAmount > 0 ? (
                  <ApplyDiscount
                    discountInfo={discountInfo}
                    setDiscountInfo={setDiscountInfo}
                    apiSchemaData={apiSchemaData}
                    setApiSchemaData={setApiSchemaData}
                    tableItemData={tableItemData}
                    setTableItemData={setTableItemData}
                    itemsFromRateCard={itemsFromRateCard}
                    setItemsFromRateCard={setItemsFromRateCard}
                    setAuthorityApproverForDiscretionary={
                      setAuthorityApproverForDiscretionary
                    }
                    setIsDiscountCleared={setIsDiscountCleared}
                    // applyDiscountForDiscretionaryDiscount={applyDiscountForDiscretionaryDiscount}
                    isSelectedDiscretionaryDiscount={
                      isSelectedDiscretionaryDiscount
                    }
                    setIsSelectedDiscretionaryDisocunt={
                      setIsSelectedDiscretionaryDisocunt
                    }
                    discountApprover={discountApprover}
                    setDiscountApprover={setDiscountApprover}
                    setCheckOutButtonDisbale={setCheckOutButtonDisbale}
                    setCleardiscountButtonDisbale={
                      setCleardiscountButtonDisbale
                    }
                    cleardiscountButtonDisbale={cleardiscountButtonDisbale}
                    selectedAgreement={selectedAgreement}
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
              </>
              <div>
                <BillTotal
                  apiSchemaData={apiSchemaData}
                  setApiSchemaData={setApiSchemaData}
                  tableItemData={tableItemData}
                  hidecancel={hidecancel}
                  selectedAgreement={selectedAgreement}
                  mappedItems={mappedItems}
                  setCheckoutHide={setCheckoutHide}
                  totalRefundableAmount={totalRefundableAmount}
                  setTotalRefundableAmount={setTotalRefundableAmount}
                  totalRefundedAmount={totalRefundedAmount}
                  setTotalRefundedAmount={setTotalRefundedAmount}
                  cancelledItems={cancelledItems}
                  setDueAmountForEmail={setDueAmountForEmail}
                  setTotalAfterDiscountForEmail={setTotalAfterDiscountForEmail}
                  setRefundableAmountForEmail={setRefundableAmountForEmail}
                  setAmountPaidForEmail={setAmountPaidForEmail}
                  setTotalAmountForEmail={setTotalAmountForEmail}
                  setHideCancel={setHideCancel}
                  setRefundAfterValueTransfer={setRefundAfterValueTransfer}
                  VALUE_TRANSFER_APPROVAL_PENDING={null} // this is for applying condition for approval side,please re check it once before removing
                  isDiscountEnabled={getDiscountStatus}
                  setCheckOutButtonDisbale={setCheckOutButtonDisbale}
                />
              </div>
              {apiSchemaData?.status === MedexOrderStatus?.NEW ||
                apiSchemaData?.status === MedexOrderStatus?.OPEN ||
                apiSchemaData?.status === MedexOrderStatus?.PENDING ||
                (apiSchemaData?.orderCategory &&
                  apiSchemaData?.orderCategory !==
                  MedexOrderStatus?.SELFCREDIT) ? null : (
                <TableList
                  fulfillmentData={fulfillmentData}
                  orderData={orderData}
                  orderId={router?.query?.orderId}
                  showUpdate={
                    oneHubUserPreferences?.preferenceInfo.fullfillment
                      .fulfillmentPage.config.isUpdateFulfillmentEnable
                  }
                />
              )}
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
};
export default CorporateBill;
