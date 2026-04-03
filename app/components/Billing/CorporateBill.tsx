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
    }, 100);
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

    try {
      let schema = { ...apiSchemaFormat };
      let amountPaid = 0;

      setTableItemData([]);
      setMappedItems([]);
      setSelectedAgreement({});
      schema.supportedDocuments = [];
      schema.lineItems = [];
      schema.payments = [];

      const facilityId =
        loggedInUser?.decodedTokenInfo?.facility?.facilityId;

      const billingPreference = getScopes?.find(
        (s) => s.preferenceType === PREFERENCE_TYPES?.BILLING
      );

      const approvalPreference = getScopes?.find(
        (s) =>
          s.preferenceType ===
          PREFERENCE_TYPES?.BILLAHLL_APPROVAL_AUTHORITIESING
      );

      /* ---------------------------------
         ORDER FETCH FLOW
      ----------------------------------*/
      // debugger;
      if (router?.query?.orderId) {
        setShown(true);

        const medexOrder = (
          await ordersService.getOrderByOrderId(objOrderId, facilityId)
        )?.data?.order;

        if (!medexOrder) return;

        amountPaid = Number(medexOrder.amountPaid);

        localStorage.setItem("orderId", objOrderId);
        paymentOrderCreate.medexOrderId = objOrderId;

        const {
          customerInfo,
          referralInfo,
          rateCardInfo,
          discountInfo,
          lineItems,
          payments,
          supportedDocuments,
        } = medexOrder;

        schema = {
          ...schema,
          ...medexOrder,
          totalAmount: Number(truncateToFixed(Number(medexOrder?.totalAmount), 2)),
          employerToPay: Number(truncateToFixed(Number(medexOrder?.employerToPay), 2)),
          customerToPay: Number(truncateToFixed(Number(medexOrder?.customerToPay), 2)),
          amountPaid: Number(truncateToFixed(amountPaid, 2)),
          dueAmount: Number(truncateToFixed(Number(medexOrder?.dueAmount), 2)),
          totalAfterDiscount: Number(
            truncateToFixed(Number(medexOrder?.totalAfterDiscount), 2)
          ),
          customerInfo: { ...customerInfo },
          referralInfo: { ...referralInfo },
          rateCardInfo: { ...rateCardInfo },
          lineItems: [...(lineItems || [])],
          payments: [...(payments || [])],
          supportedDocuments: [...(supportedDocuments || [])],
          metaInfo: medexOrder?.metaInfo,
          facilityInfo: medexOrder?.facilityInfo||loggedInUser?.decodedTokenInfo?.facility,
        };

        setTableItemData(lineItems || []);
        setSelectedAgreement({ ...medexOrder?.agreementInfo });

        setBillInstructions(
          medexOrder?.agreementInfo?.instructionsForBilling || []
        );

        setRemarks(medexOrder?.remarks);

        if (
          medexOrder?.discountInfo?.approverInfo &&
          medexOrder?.discountInfo?.discountStatus !== DiscountStatus?.rejected
        ) {
          setDiscountApprover(medexOrder?.discountInfo?.approverInfo);
        }

        setDiscountInfo(medexOrder?.discountInfo);

        setServiceWiseDiscount((prev) => ({
          ...prev,
          serviceWiseType: discountInfo?.planCategory,
          discountMode: discountInfo?.discountInfo?.discountType,
        }));

        setDiscretionaryDiscountable(
          discountInfo?.discountInfo?.discountValue
        );

        if (
          schema?.status !== MedexOrderStatus.NEW &&
          schema?.status !== MedexOrderStatus.OPEN &&
          schema?.status !== MedexOrderStatus.PENDING
        ) {
          setTimeout(() => {
            orderData(router?.query?.orderId);
          }, 1000);
        }
      }

      /* ---------------------------------
         VISIT FLOW
      ----------------------------------*/

      if (queryId) {
        const visitResponse = await ordersService.getPDetailsByVisit(
          queryId,
          facilityId
        );

        const visit = visitResponse?.data?.ahllVisit;

        schema = {
          ...schema,
          visitId: queryId,
          visitDisplayId: visit?.visitDisplayId,
          orderType: visit?.orderType,
          employerInfo: visit?.employerInfo,
          status: MedexOrderStatus?.NEW,
          lineItems: [],
          totalAmount: 0,
          employerToPay: 0,
          customerToPay: 0,
          amountPaid: 0,
          payments: [],
          supportedDocuments: [],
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
        };

        const patient = visit?.patientDetails?.[0];

        if (patient) {
          schema.customerInfo = {
            medexUID: patient?.medexUID,
            appUserId: patient?.appUserId,
            appUserDisplayId: patient?.appUserDisplayId,
            fullName: patient?.patientName,
            phone: patient?.mobileNo,
            email: patient?.emailId,
            dobInEpoch: patient?.dobInEpoch,
            gender: patient?.gender,
            address: patient?.address,
            appUserInfo: patient?.appUserInfo,
            reg_Date: patient?.reg_Date,
          };
        }

        setTableItemData([]);
        setSelectedAgreement({});
      }

      /* ---------------------------------
         LEAD FLOW
      ----------------------------------*/

      if (router?.query?.leadId) {
        const lead = (await leadsService.getlead(router?.query?.leadId))
          ?.data?.lead;

        const user = await usersService.getMedexUser(
          lead?.customerInfo?.medexUID
        );

        const medexUser = user?.data;

        schema.customerInfo = {
          medexUID: lead?.customerInfo?.medexUID,
          appUserId: lead?.customerInfo?.appUserId,
          appUserDisplayId: lead?.customerInfo?.appUserDisplayId,
          fullName: lead?.customerInfo?.fullName,
          phone: medexUser?.appUserInfo?.mobileNumber,
          email: lead?.customerInfo?.email,
          dobInEpoch: lead?.customerInfo?.dobInEpoch,
          gender: lead?.customerInfo?.gender,
          address: lead?.customerInfo?.address,
          appUserInfo: medexUser?.appUserInfo,
        };

        schema.employerInfo = medexUser?.data?.employerInfo;

        schema.status = MedexOrderStatus.NEW;
        schema.orderType = MedexOrderType.RETAIL;
        schema.lineItems = [];

        setTableItemData([]);
        setDiscountInfo({});
      }

      /* ---------------------------------
         COMMON SETTINGS
      ----------------------------------*/

      setApiSchemaData(schema);

      setGetDiscountStatus(
        billingPreference?.preferenceInfo?.isDiscountEnabled
      );

      setEmailConfiguration(approvalPreference);

      const oneHubPref = getScopes?.find(
        (s) =>
          s.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );

      setOneHubUserPreferences(oneHubPref);

      if (
        schema?.lineItems?.some(
          (item) => item?.status === LineItemStatus?.CANCELLED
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
  let paidAmount =
    (apiSchemaData?.payments || []).reduce(
      (sum: number, item: any) => sum + Number(item?.paymentAmount || 0),
      0
    ) / 100;

  let totalNetValue = 0;
  let cancelledAmount = 0;

  const objPackageList = (tableItemData || []).map((item: any) => {
    const netValue = Number(item?.netValue || 0);

    totalNetValue += netValue;

    if (
      item?.status === LineItemStatus.CANCEL_REQUESTED ||
      item?.status === LineItemStatus.CANCELLED
    ) {
      cancelledAmount += netValue;
    }

    return {
      itemId: item?.itemId,
      itemName: item?.itemName,
      unitPrice: item?.unitPrice,
      quantity: item?.quantity,
    };
  });

  let sponshipAmount =
    apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT
      ? selectedAgreement?.sponsorshipPercent
        ? (Number(selectedAgreement?.sponsorshipPercent) * totalNetValue) / 100
        : Number(apiSchemaData?.employerToPay || 0)
      : 0;

  let dueAmount =
    totalNetValue - Number(sponshipAmount) - paidAmount - cancelledAmount;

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
    const openDate = moment().unix();

    const calculateTax = () => {
      apiSchemaData.taxAfterDiscount = tableItemData.reduce(
        (sum: number, item: any) =>
          sum + Number(item?.taxAfterDiscount || 0),
        0
      );
    };

    const calculateCustomerToPay = () => {
      apiSchemaData.customerToPay = Number(
        truncateToFixed(
          Number(apiSchemaData?.totalAmount) -
          Number(apiSchemaData?.employerToPay),
          2
        )
      );
    };

    const redirectToRazorpay = async (transactionKey: string) => {
      const razorpayLink = await checkoutService.connectRazorpaygateway(
        apiSchemaData?.checkoutId,
        apiSchemaData?.customerInfo?.phone,
        apiSchemaData?.customerInfo?.email,
        apiSchemaData?.customerInfo?.appUserId,
        apiSchemaData?.customerInfo?.appUserId,
        "",
        transactionKey
      );
      router.push(razorpayLink);
    };

    const createCheckout = async (orderId: string) => {
      const res = await checkoutService.paymentCheckoutCreate(paymentOrderCreate);

      if (res?.data?.status === "Success") {
        apiSchemaData.checkoutId = res?.data?.checkoutId;

        const updateRes = await ordersService.updateCheckoutIdByOrderId(
          orderId,
          apiSchemaData.checkoutId
        );

        if (updateRes?.data?.status === "Success") {
          await redirectToRazorpay(res?.data?.checkoutId);
        }
      }
    };

    const updateCheckout = async (transactionKey: string) => {
      const res = await checkoutService.updateCheckOutByCheckoutId(
        apiSchemaData?.checkoutId,
        { checkout: paymentOrderCreate }
      );

      if (res?.data?.status === "Success") {
        await redirectToRazorpay(transactionKey || res?.data?.data?.transactionKey);
      }
    };

    try {
      apiSchemaData.lineItems = tableItemData;
      calculateTax();
      calculateCustomerToPay();

      if (queryId) {
        apiSchemaData.openInfo.openedAt = openDate;
        apiSchemaData.status = MedexOrderStatus?.OPEN;
        apiSchemaData.orderType = MedexOrderType?.CORPORATE_AGREEMENT;
        setApiSchemaData((apiSchemaData) => apiSchemaData);

        const orderRes = await ordersService.createOrdersData(apiSchemaData);
        const orderId = orderRes?.data?.orderId;

        paymentOrderCreate.orderRefId = orderId;

        paymentOrderCreate.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/corporatebill?orderId=${orderId}`;
        paymentOrderCreate.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/corporatebill?orderId=${orderId}`;

        paymentOrderCreate.checkoutAmount =
          Number(
            truncateToFixed(
              (Number(apiSchemaData?.customerToPay) +
                Number(apiSchemaData?.valueTransferRefundedAmount || 0)) * 100,
              2
            )
          );

        if (!apiSchemaData?.checkoutId) {
          await createCheckout(orderId);
        }

        return;
      }

      // -------- NORMAL FLOW --------

      let checkoutAmount = apiSchemaData?.customerToPay;

      if (apiSchemaData?.valueTransferOrderId) {
        checkoutAmount =
          apiSchemaData?.customerToPay -
          (apiSchemaData?.previousOrderPaidAmount - refundAfterValueTransfer);
      }

      paymentOrderCreate.checkoutAmount =
        Number(truncateToFixed(checkoutAmount, 2)) * 100;

      const orderRes = await ordersService.createOrdersData(apiSchemaData);

      if (!apiSchemaData?.checkoutId) {
        await createCheckout(apiSchemaData?.orderId);
      } else if (
        apiSchemaData?.status === MedexOrderStatus?.OPEN &&
        apiSchemaData?.checkoutId
      ) {
        await updateCheckout("");
      } else {
        await updateCheckout("");
      }
    } catch (err) {
      console.error(err);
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
    const visitId = router?.query?.visitId || apiSchemaData?.visitId;
    const facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;

    const medexOrder = await ordersService.getOrderByVisitId(
      visitId,
      facilityId,
      apiSchemaData?.orderDisplayId
    );

    const order = medexOrder?.data?.order;

    setApiSchemaData((schemaData: any) => ({
      ...schemaData,
      visitId: order?.visitId,
      checkoutId: order?.checkoutId,
    }));

    /* ---------------- ORDER MODIFICATION CHECK ---------------- */

    if (
      order &&
      order?.metaInfo?.updatedAt !== apiSchemaData?.metaInfo?.updatedAt
    ) {
      setTitleDatavalue("Please Refresh Page");
      setOpen(true);

      router.push({
        pathname: "/billing/corporatebill",
        query: {
          orderId: order?.orderId || apiSchemaData?.orderId,
        },
      });

      return;
    }

    /* ---------------- CANCEL VALIDATION ---------------- */

    if (
      apiSchemaData?.status === MedexOrderStatus?.CANCELLED &&
      !cancelReason
    ) {
      setAlertMessageStatus(true);
      setAlertMessage("Please say the reason for cancel");
      return;
    }

    /* ---------------- LINE ITEMS VALIDATION ---------------- */

    if (!tableItemData?.length) {
      setAlertMessageStatus(true);
      setAlertMessage("Please add Service(s) against the order ...!");
      return;
    }

    /* ---------------- DOCUMENT VALIDATION ---------------- */

    const billInstructionsRequired =
      billInstructions?.filter(
        (instruction: any) => instruction?.isDocumentRequired
      ) || [];

    if (
      billInstructionsRequired.length &&
      apiSchemaData?.supportedDocuments?.length
    ) {
      const uploadedDocs = billInstructionsRequired.filter((instruction) =>
        apiSchemaData.supportedDocuments.some(
          (doc: any) =>
            doc?.documentFor === instruction?.title && doc?.url
        )
      );

      if (!uploadedDocs.length) {
        setAlertMessageStatus(true);
        setAlertMessage("Please upload the supported documents....!");
        return;
      }
    }

    /* ---------------- UPDATE ORDER ---------------- */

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
          {apiSchemaData?.status === MedexOrderStatus?.CLOSED || apiSchemaData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED || apiSchemaData?.status === MedexOrderStatus?.SELFCREDIT ? (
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
                {/* {console.log(selectedAgreement,
                  selectedAgreement?.sponsorshipPercent,
                  apiSchemaData?.agreementInfo?.sponsorshipPercent,
                  "apiSchemaData?.agreementInfo?.sponsorshipPercent"
                )} */}
                {getDiscountStatus && selectedAgreement?.discountPlans?.length > 0|| selectedAgreement?.isdiscretionaryDiscount===true &&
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
