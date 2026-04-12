//@ts-nocheck
import BillCustomerInfo from "../Billing/BillCustomerInfo";
import ItemsList from "../Deposits/ItemsList";
import DepositBillTotal from "../Deposits/DepositBillTotal";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import { depositsSchema } from "../../schemaFiles/depositSchema";
import BillAddItem from "../Deposits/BillAddItem";
import depositservice from "../../services/deposit.service";
import AlertMesseages from "../Billing/AlertMesseages";
import BillActionCenter from "../Deposits/BillActionCenter";
import BillSponsorInfo from "../Billing/BillSponsorInfo";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import checkoutService from "../../services/checkout.service";
import { Sku_Category, Sku_Type } from "../../models/MedexSku";
import { ordersSchema } from "../../schemaFiles/orders";
import Modal from "./model";
import DailogBox from "../Billing/DailogBox";
import OrderStatus from "../Billing/OrdersStatus";
import {
  DepositStatus,
  MedexOrderStatus,
  MedexOrderType,
  TransactionSource,
} from "../../models/MedexOrder";
import * as moment from "moment";
import DepositCheckoutPrint from "../Print/DepositCheckoutPrint";
import Reffered from "../Billing/Reffered";
import { Button, Collapse } from "antd";

export default function CreateDeposit() {
  const { Panel } = Collapse;
  const [depositDetails, setDepositDetails] = useState([]);
  const [apiSchemaData, setApiSchemaData] = useState(() => { });
  const [tableItemData, setTableItemData] = useState(() => []);
  const [hidecancel, setHideCancel] = useState(false);
  const [partialAmount, setpartialAmount] = useState(0);
  const [alertMessage, setAlertMessage] = useState("");
  const [titleDataValue, setTitleDataValue] = useState("");
  const [disableButton, setDisableButton] = useState(false);
  const [disableCheckoutBtn, setDisableCheckoutBtn] = useState(false);
  const [depositId1, setDepositId1] = useState();
  // const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedOrderItems, setSelectedOrderItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [emailConfiguration, setEmailConfiguration] = useState({});
  const [convertToOrder, setConvertToOrder] = useState([]);
  const orderSchemaFormat = ordersSchema;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const router = useRouter();
  const visitId: any = router?.query?.visitId;
  const depositId: any = router?.query?.depositId;
  const depositSchemaFormat = depositsSchema;
  const { authToken }: any = useRouter().query;
  const exchangeToken = localStorage.getItem("exchangeToken");

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);

  const facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
  depositSchemaFormat.clientId = loggedInUser?.appId;
  const getDeposit = async () => {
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
    if (visitId) {
      const medexDeposit = await ordersService.getPDetailsByVisit(
        visitId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      );
      (depositSchemaFormat.depositId = ""),
        (depositSchemaFormat.depositDisplayId = ""),
        (depositSchemaFormat.customerInfo.medexUID =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.medexUID),
        (depositSchemaFormat.customerInfo.appUserId =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.appUserId),
        (depositSchemaFormat.customerInfo.appUserDisplayId =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.appUserDisplayId),
        (depositSchemaFormat.customerInfo.fullName =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.patientName),
        (depositSchemaFormat.customerInfo.dobInEpoch =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.dobInEpoch),
        (depositSchemaFormat.customerInfo.gender =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.gender),
        (depositSchemaFormat.customerInfo.email = medexDeposit?.data?.ahllVisit
          ?.patientDetails?.[0]?.email
          ? medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.email
          : medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.emailId),
        (depositSchemaFormat.customerInfo.phone =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.mobileNo),
        (depositSchemaFormat.customerInfo.address =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.address),
        (depositSchemaFormat.customerInfo.appUserInfo =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.appUserInfo),
        (depositSchemaFormat.customerInfo.reg_Date =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.reg_Date);
      (depositSchemaFormat.referralInfo.referralId = ""),
        (depositSchemaFormat.referralInfo.referralType = ""),
        (depositSchemaFormat.referralInfo.clientId = ""),
        (depositSchemaFormat.referralInfo.referralTypeId = ""),
        (depositSchemaFormat.referralInfo.referralName = ""),
        (depositSchemaFormat.referralInfo.contactInfo.address = ""),
        (depositSchemaFormat.referralInfo.contactInfo.email = ""),
        (depositSchemaFormat.referralInfo.contactInfo.phoneNumber = ""),
        (depositSchemaFormat.refundInfo = refundInfoSchema);
      (depositSchemaFormat.skus = []),
        (depositSchemaFormat.changelog = []),
        (depositSchemaFormat.depositStatus = DepositStatus?.NEW),
        // (depositSchemaFormat.serviceAmount = ""),
        // (depositSchemaFormat.payments = []),
        // depositSchemaFormat.amount = 0 ,
        (depositSchemaFormat.totalAmount = 0),
        (depositSchemaFormat.paidAmount = 0),
        (depositSchemaFormat.availableAmount = 0);
      (depositSchemaFormat.cancelInfo.cancelledAt = ""),
        (depositSchemaFormat.cancelInfo.cancelledBy = ""),
        (depositSchemaFormat.cancelInfo.description = "");
      depositSchemaFormat.checkoutId = null;

      depositSchemaFormat.employerInfo.employerId =
        medexDeposit?.data?.ahllVisit?.employerInfo?.employerId;
      depositSchemaFormat.employerInfo.employerName =
        medexDeposit?.data?.ahllVisit?.employerInfo?.employerName;
      depositSchemaFormat.employerInfo.documents =
        medexDeposit?.data?.ahllVisit?.employerInfo?.documents;

      // (depositSchemaFormat.employerInfo.employerAddress = medexDeposit?.data?.ahllVisit?.employerInfo?.employerAddress)
      depositSchemaFormat.employerInfo.employeeId =
        medexDeposit?.data?.ahllVisit?.employerInfo?.employeeId;
      depositSchemaFormat.visitDisplayId =
        medexDeposit?.data?.ahllVisit?.visitDisplayId;
      depositSchemaFormat.visitId = visitId;
      depositSchemaFormat.convertedInfo = [];
      depositSchemaFormat.facilityInfo = {
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        facilityDisplayId:
          loggedInUser?.decodedTokenInfo?.facility?.facilityDisplayId,
        facilityType: loggedInUser?.decodedTokenInfo?.facility?.facilityType,
      };
      // depositSchemaFormat.orderId = null
      if (getScopes?.length > 0) {
        setEmailConfiguration(
          getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType ===
              PREFERENCE_TYPES?.AHLL_APPROVAL_AUTHORITIES
          )?.[0]
        );
      }
      setApiSchemaData((apiSchemaData) => depositSchemaFormat);
    }

    if (depositId) {
      const medexDeposit: any = await depositservice
        .getDepositsByDepositId(depositId)
        .then((res) => {
          localStorage.setItem("depositId", depositId);
          //   setDepositId1(depositId)
          (depositSchemaFormat.depositId = depositId),
            (depositSchemaFormat.depositDisplayId =
              res?.data?.depositData?.depositDisplayId),
            (depositSchemaFormat.clientId = ""),
            (depositSchemaFormat.depositStatus =
              res?.data?.depositData?.depositStatus),
            (depositSchemaFormat.customerInfo.medexUID =
              res?.data?.depositData?.customerInfo?.medexUID),
            (depositSchemaFormat.customerInfo.appUserId =
              res?.data?.depositData?.customerInfo?.appUserId),
            (depositSchemaFormat.customerInfo.appUserDisplayId =
              res?.data?.depositData?.customerInfo?.appUserDisplayId),
            (depositSchemaFormat.customerInfo.fullName =
              res?.data?.depositData?.customerInfo?.fullName),
            (depositSchemaFormat.customerInfo.dobInEpoch =
              res?.data?.depositData?.customerInfo?.dobInEpoch),
            (depositSchemaFormat.customerInfo.gender =
              res?.data?.depositData?.customerInfo?.gender),
            (depositSchemaFormat.customerInfo.email =
              res?.data?.depositData?.customerInfo?.email),
            (depositSchemaFormat.customerInfo.phone = res?.data?.depositData
              ?.customerInfo?.mobileNo
              ? res?.data?.depositData?.customerInfo?.mobileNo
              : res?.data?.depositData?.customerInfo?.phone),
            (depositSchemaFormat.customerInfo.address =
              res?.data?.depositData?.customerInfo?.address),
            (depositSchemaFormat.customerInfo.appUserInfo =
              res?.data?.depositData?.customerInfo?.appUserInfo),
            (depositSchemaFormat.customerInfo.reg_Date =
              res?.data?.depositData?.customerInfo?.reg_Date);
          (depositSchemaFormat.referralInfo.referralId =
            res?.data?.depositData?.referralInfo?.referralId),
            (depositSchemaFormat.referralInfo.referralType =
              res?.data?.depositData?.referralInfo?.referralType),
            (depositSchemaFormat.referralInfo.referralTypeId =
              res?.data?.depositData?.referralInfo?.referralTypeId),
            (depositSchemaFormat.referralInfo.referralName =
              res?.data?.depositData?.referralInfo?.referralName),
            (depositSchemaFormat.referralInfo.clientId =
              res?.data?.depositData?.referralInfo?.clientId),
            (depositSchemaFormat.referralInfo.contactInfo.address =
              res?.data?.depositData?.referralInfo?.contactInfo?.address),
            (depositSchemaFormat.referralInfo.contactInfo.email =
              res?.data?.depositData?.referralInfo?.contactInfo?.email),
            (depositSchemaFormat.referralInfo.contactInfo.phoneNumber =
              res?.data?.depositData?.referralInfo?.contactInfo?.phoneNumber),
            (depositSchemaFormat.skus = res?.data?.depositData?.skus),
            (depositSchemaFormat.employerInfo.documents =
              res?.data?.depositData?.employerInfo?.documents),
            (depositSchemaFormat.employerInfo.employerId =
              res?.data?.depositData?.employerInfo?.employerId),
            (depositSchemaFormat.employerInfo.employeeId =
              res?.data?.depositData?.employerInfo?.employeeId),
            (depositSchemaFormat.employerInfo.employerName =
              res?.data?.depositData?.employerInfo?.employerName),
            (depositSchemaFormat.employerInfo.employerAddress =
              res?.data?.depositData?.employerInfo?.employerAddress),
            (depositSchemaFormat.totalAmount =
              res?.data?.depositData?.totalAmount),
            (depositSchemaFormat.payments = res?.data?.depositData?.payments),
            (depositSchemaFormat.convertedInfo =
              res?.data?.depositData?.convertedInfo);
          depositSchemaFormat.changelog = res?.data?.depositData?.changelog;
          (depositSchemaFormat.cancelInfo.cancelledAt =
            res?.data?.depositData?.cancelInfo?.cancelledAt),
            (depositSchemaFormat.cancelInfo.cancelledBy =
              res?.data?.depositData?.cancelInfo?.cancelledBy),
            (depositSchemaFormat.cancelInfo.description = "");
          depositSchemaFormat.facilityInfo = {
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            facilityName:
              loggedInUser?.decodedTokenInfo?.facility?.facilityName,
            facilityDisplayId:
              loggedInUser?.decodedTokenInfo?.facility?.facilityDisplayId,
            facilityType:
              loggedInUser?.decodedTokenInfo?.facility?.facilityType,
          };
          depositSchemaFormat.paidAmount = res?.data?.depositData?.paidAmount;
          depositSchemaFormat.availableAmount =
            res?.data?.depositData?.availableAmount;
          depositSchemaFormat.visitDisplayId =
            res?.data?.depositData?.visitDisplayId;
          depositSchemaFormat.checkoutId = res?.data?.depositData?.checkoutId;
          depositSchemaFormat.refundInfo = res?.data?.depositData?.refundInfo;
          depositSchemaFormat.refundedAmount = res?.data?.depositData?.amount;
          depositSchemaFormat.visitId = res?.data?.depositData?.visitId;
          depositSchemaFormat.metaInfo = res?.data?.depositData?.metaInfo;
          depositSchemaFormat.checkoutId = res?.data?.depositData?.checkoutId;

          // console.log(res?.data?.depositData?.totalAmount, Number((res?.data?.depositData?.paidAmount?.toFixed(2))), "res?.data?.depositData?.paidAmount")
          // depositSchemaFormat.metaInfo?.updatedBy = res?.data?.depositData?.metaInfo?.updatedBy;
          setpartialAmount(() =>
            Number(
              Number(res?.data?.depositData?.totalAmount) -
              Number(Number(res?.data?.depositData?.paidAmount))?.toFixed(2)
            )
          );
          setTableItemData(() => res?.data?.depositData?.skus);
          setApiSchemaData(() => depositSchemaFormat);
        });
      if (getScopes?.length > 0) {
        setEmailConfiguration(
          getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType ===
              PREFERENCE_TYPES?.AHLL_APPROVAL_AUTHORITIES
          )?.[0]
        );
      }
    }
  };

  // console.log(partialAmount, apiSchemaData, "partialAmount-123")
  const canceRefund = () => {
    Router.push({
      pathname: "creditNote",
      query: { orderId },
    });
  };
  const CreateDepositsData = () => {
    depositservice.createDeposit(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.depositId = res?.data?.depositId;
        //setDepositId1(res?.data?.depositId
        localStorage.setItem("depositId", res?.data?.depositId);
      } else {
        // alert("something went wrong");
        setAlertMessage("Something went wrong");
        setOpen(true);
      }
    });
  };

  const paymentOrderCreate = {
    clientId: apiSchemaData?.clientId,
    facilityInfo: apiSchemaData?.facilityInfo,
    transactionSource: TransactionSource?.DEPOSIT,
    orderRefId: apiSchemaData?.depositId ? apiSchemaData?.depositId : "",
    lineItems: tableItemData,
    successCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/createDeposit?depositId=${apiSchemaData?.depositId}`,
    failureCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/createDeposit?depositId=${apiSchemaData?.depositId}`,
    webhookUrl: depositservice.successCallback(),
    customerInfo: {
      appUserDisplayId: apiSchemaData?.customerInfo?.appUserDisplayId,
      fullName: apiSchemaData?.customerInfo?.fullName,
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
    checkoutAmount: apiSchemaData?.totalAmount
      ? Number(apiSchemaData?.totalAmount) * 100
      : Number(apiSchemaData?.totalAmount) * 100,
    checkoutStatus: "initiated",
    isAllowPartialPayment: false,
    totalDisocuntAmount: 0,
    totalGstAmount: 0,
  };
  // console.log(partialAmount, "partialAmount");

  const createPaymentOrder = async () => {
    const { referralInfo, totalAmount, paidAmount } = apiSchemaData;

    // =============================
    //  Referral Validation
    // =============================
    if (
      referralInfo?.referralTypeId !== "Self" &&
      referralInfo?.referralTypeId !== "" &&
      !referralInfo?.referralName
    ) {
      setAlertMessage("Please Enter Referral Name");
      setOpen(true);
      setLoading(false);
      return;
    }

    if (!partialAmount || partialAmount <= 0) {
      setAlertMessage("Please enter Deposit amount");
      setOpen(true);
      setOpenModal(false);
      return;
    }

    const total = Number(totalAmount?.toFixed(2)) || 0;
    const paid = Number(paidAmount) || 0;
    const remaining = Number((total - paid).toFixed(2));

    // =============================
    //  Amount Validation
    // =============================
    // debugger;
    if (Number(partialAmount) > remaining) {
      setAlertMessage(`You cannot deposit more than ${remaining}`);
      setOpen(true);
      setOpenModal(false);
      return;
    }

    const firstItem = tableItemData?.[0];
    // debugger;
    const isValidItem =
      firstItem?.itemType === "item" ||
      firstItem?.itemType === "sku" ||
      firstItem?.itemType === "service" ||
      firstItem?.itemType === "custom" ||
      firstItem?.itemType === "consultation" ||
      (
        [Sku_Type?.PACKAGE, Sku_Type?.PROHEALTH_PACKAGE].includes(firstItem?.itemType) &&
        firstItem?.isFullAmountApplicable !== true
      ) ||
      (
        [Sku_Type?.PACKAGE, Sku_Type?.PROHEALTH_PACKAGE].includes(firstItem?.itemType) &&
        firstItem?.isFullAmountApplicable === true &&
        Number(firstItem?.netValue?.toFixed(2)) * Number(firstItem?.quantity) ===
        Number(partialAmount) + paid
      );
    // debugger;
    if (!isValidItem) {
      setAlertMessage(`You cannot deposit less than ${remaining}`);
      setOpen(true);
      setOpenModal(false);
      return;
    }

    // =============================
    //  Multi Visit Check
    // =============================
    if (
      firstItem?.packageCategory === Sku_Category?.MULTI_VISIT_PACKAGE &&
      Number(firstItem?.netValue) * Number(firstItem?.quantity) >
      partialAmount + paid
    ) {
      setAlertMessage(`You cannot deposit less than ${remaining}`);
      setOpen(true);
      setOpenModal(false);
      return;
    }

    // =============================
    //  Common Setup
    // =============================
    setLoading(true);
    setOpenModal(true);
    setDisableCheckoutBtn(true);

    apiSchemaData.skus = tableItemData;

    const createCheckoutAndRedirect = async (checkoutId: string) => {
      // debugger;
      const razorpayLink = checkoutService.connectRazorpaygateway(
        checkoutId,
        apiSchemaData?.customerInfo?.phone,
        apiSchemaData?.customerInfo?.email,
        apiSchemaData?.customerInfo?.appUserId,
        apiSchemaData?.customerInfo?.appUserId,
        "",
        checkoutId
      );
      router.push(razorpayLink);
    };

    const createCheckout = async (refId: string) => {
      paymentOrderCreate.orderRefId = refId;
      paymentOrderCreate.checkoutAmount = partialAmount * 100;

      const res = await checkoutService.paymentCheckoutCreate(paymentOrderCreate);

      if (res?.data?.status === "Success") {
        const checkoutId = res?.data?.checkoutId || res?.data?.order?.checkoutId;
        apiSchemaData.checkoutId = checkoutId;
        await depositservice.updateCheckoutIdByDepositId(
          refId,
          checkoutId
        );
        await createCheckoutAndRedirect(checkoutId);
      }
    };

    // =============================
    //  VISIT FLOW
    // =============================
    if (visitId) {
      const res = await depositservice.createDeposit(apiSchemaData);
      const depositId = res?.data?.depositId;

      paymentOrderCreate.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/createDeposit?depositId=${depositId}`;
      paymentOrderCreate.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/createDeposit?depositId=${depositId}`;

      await createCheckout(depositId);
      return;
    }
    // debugger;
    // =============================
    //  EXISTING DEPOSIT FLOW
    // =============================
    if (depositId) {
      if (Number(partialAmount) > remaining) {
        setAlertMessage(`You cannot deposit less than ${remaining}`);
        setOpen(true);
        setOpenModal(false);
        return;
      }

      const res = await depositservice.createDeposit(apiSchemaData);
      // debugger;
      if (!apiSchemaData?.checkoutId) {
        const checkoutRes = await checkoutService.paymentCheckoutCreate(paymentOrderCreate);

        if (checkoutRes?.data?.status === "Success") {
          const checkoutId = checkoutRes?.data?.checkoutId;
          apiSchemaData.checkoutId = checkoutId;

          await depositservice.updateCheckoutIdByDepositId(
            apiSchemaData?.depositId,
            checkoutId
          );

          await createCheckoutAndRedirect(checkoutId);
        }
      } else {
        await checkoutService.updateCheckOutByCheckoutId(apiSchemaData.checkoutId, {
          checkout: paymentOrderCreate,
        });

        await createCheckoutAndRedirect(apiSchemaData.checkoutId);
      }
    }
  };


  // below code commented for code optimization and to avoid multiple api calls on create deposit click, now checkout is created only once and updated if there are any changes in amount or items, earlier it was creating checkout on every click of create deposit button
  // const createPaymentOrder = async () => {
  //   if (
  //     apiSchemaData?.referralInfo?.referralTypeId !== "Self" &&
  //     apiSchemaData?.referralInfo?.referralTypeId !== ""
  //   ) {
  //     if (
  //       apiSchemaData?.referralInfo?.referralName?.length === 0 ||
  //       apiSchemaData?.referralInfo?.referralName === null
  //     ) {
  //       setAlertMessage("Please Enter Referral Name");
  //       setOpen(true);
  //       setLoading(false);
  //       return;
  //     }
  //   }

  //   if (partialAmount > 0) {
  //     let totalAmount = apiSchemaData?.totalAmount
  //       ? Number(apiSchemaData?.totalAmount?.toFixed(2))
  //       : 0;
  //     let paidAmount = apiSchemaData?.paidAmount
  //       ? Number(apiSchemaData?.paidAmount)
  //       : 0;
  //     if (
  //       Number(partialAmount) > 0 &&
  //       Number(partialAmount) <=
  //       Number((Number(totalAmount) - Number(paidAmount))?.toFixed(2))
  //     ) {
  //       // debugger;
  //       if (
  //         ((tableItemData?.[0]?.itemType === Sku_Type?.PACKAGE ||
  //           tableItemData?.[0]?.itemType === Sku_Type?.PROHEALTH_PACKAGE) &&
  //           tableItemData?.[0]?.isFullAmountApplicable === true &&
  //           Number(tableItemData?.[0]?.netValue?.toFixed(2)) *
  //           Number(tableItemData?.[0]?.quantity) ===
  //           Number(partialAmount) + Number(paidAmount)) ||
  //         tableItemData?.[0]?.itemType === "item" ||
  //         tableItemData?.[0]?.itemType === "sku" ||
  //         tableItemData?.[0]?.itemType === "service" ||
  //         tableItemData?.[0]?.itemType === "custom" ||
  //         tableItemData?.[0]?.itemType === "consultation" ||
  //         ((tableItemData?.[0]?.itemType === Sku_Type?.PACKAGE ||
  //           tableItemData?.[0]?.itemType === Sku_Type?.PROHEALTH_PACKAGE) &&
  //           tableItemData?.[0]?.isFullAmountApplicable !== true)
  //       ) {
  //         if (
  //           tableItemData?.[0]?.packageCategory ===
  //           Sku_Category?.MULTI_VISIT_PACKAGE &&
  //           Number(tableItemData?.[0]?.netValue) *
  //           Number(tableItemData?.[0]?.quantity) >
  //           Number(partialAmount) + Number(paidAmount)
  //         ) {
  //           // debugger;
  //           setAlertMessage(
  //             `You cannot deposit less than   ${Number(apiSchemaData?.totalAmount) - Number(paidAmount)
  //             }`
  //           );
  //           setOpen(true);
  //           setOpenModal(() => false);
  //         } else {
  //           setLoading(true);
  //           setOpenModal(() => true);
  //           if (visitId) {
  //             setDisableCheckoutBtn(true);
  //             apiSchemaData.skus = tableItemData;
  //             depositservice.createDeposit(apiSchemaData).then((res) => {
  //               // let depositId = res?.data?.depositId;
  //               paymentOrderCreate.orderRefId = res?.data?.depositId;
  //               //apiSchemaData.depositId = res?.data?.depositId;
  //               paymentOrderCreate.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/createDeposit?depositId=${res?.data?.depositId}`;
  //               paymentOrderCreate.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/createDeposit?depositId=${res?.data?.depositId}`;
  //               paymentOrderCreate.checkoutAmount = partialAmount
  //                 ? partialAmount * 100
  //                 : 0;
  //               checkoutService
  //                 .paymentCheckoutCreate(paymentOrderCreate)
  //                 .then((res) => {
  //                   if (res?.data?.status === "Success") {
  //                     apiSchemaData.checkoutId = res?.data?.order?.checkoutId;
  //                     let razorpayLink = checkoutService.connectRazorpaygateway(
  //                       res?.data?.checkoutId,
  //                       apiSchemaData?.customerInfo?.phone,
  //                       apiSchemaData?.customerInfo?.email,
  //                       apiSchemaData?.customerInfo?.appUserId,
  //                       apiSchemaData?.customerInfo?.appUserId,
  //                       "",
  //                       res?.data?.checkoutId
  //                     );
  //                     router.push(razorpayLink);
  //                   }
  //                 });
  //               return;
  //             });
  //           } else if (depositId) {
  //             // debugger;
  //             if (
  //               depositId &&
  //               partialAmount >
  //               Number(
  //                 (
  //                   apiSchemaData?.totalAmount - apiSchemaData?.paidAmount
  //                 )?.toFixed(2)
  //               )
  //             ) {
  //               // debugger;
  //               setAlertMessage(
  //                 `You cannot deposit less than   ${Number(apiSchemaData?.totalAmount) -
  //                 Number(apiSchemaData?.paidAmount)
  //                 }`
  //               );
  //               setOpen(true);
  //               setOpenModal(() => false);
  //               return;
  //             } else {
  //               setDisableCheckoutBtn(true);
  //               apiSchemaData.skus = tableItemData;
  //               depositservice.createDeposit(apiSchemaData).then((res) => {
  //                 if (!apiSchemaData?.checkoutId) {
  //                   checkoutService
  //                     .paymentCheckoutCreate(paymentOrderCreate)
  //                     .then(async (res) => {
  //                       if (res?.data?.status === "Success") {
  //                         apiSchemaData.checkoutId = res?.data?.checkoutId;
  //                         // router.reload(`window.location/?orderId=${apiSchemaData?.orderId}`);
  //                         await depositservice
  //                           .updateCheckoutIdByDepositId(
  //                             apiSchemaData?.depositId,
  //                             apiSchemaData?.checkoutId
  //                           )
  //                           .then((result) => {
  //                             if (result?.data?.status === "Success") {
  //                               apiSchemaData.checkoutId =
  //                                 res?.data?.deposit?.checkoutId;
  //                               let razorpayLink =
  //                                 checkoutService.connectRazorpaygateway(
  //                                   res?.data?.checkoutId,
  //                                   apiSchemaData?.customerInfo?.phone,
  //                                   apiSchemaData?.customerInfo?.email,
  //                                   apiSchemaData?.customerInfo?.appUserId,
  //                                   apiSchemaData?.customerInfo?.appUserId,
  //                                   "",
  //                                   res?.data?.checkoutId
  //                                 );
  //                               router.push(razorpayLink);
  //                             }
  //                           });
  //                       }
  //                     });
  //                 } else {
  //                   // debugger;
  //                   let checkout = paymentOrderCreate;
  //                   checkoutService
  //                     .updateCheckOutByCheckoutId(apiSchemaData?.checkoutId, {
  //                       checkout,
  //                     })
  //                     .then((res) => {
  //                       if (res?.data?.status === "Success") {
  //                         // debugger
  //                         //apiSchemaData.checkoutId = res?.data?.checkoutId;
  //                         let razorpayLink =
  //                           checkoutService.connectRazorpaygateway(
  //                             apiSchemaData?.checkoutId,
  //                             apiSchemaData?.customerInfo?.phone,
  //                             apiSchemaData?.customerInfo?.email,
  //                             apiSchemaData?.customerInfo?.appUserId,
  //                             apiSchemaData?.customerInfo?.appUserId,
  //                             "",
  //                             res?.data?.data?.transactionKey
  //                           );
  //                         router.push(razorpayLink);
  //                       }
  //                     });
  //                 }
  //               });
  //             }
  //           }
  //           // setLoading(false);
  //           // setOpenModal(() => false);
  //         }
  //       } else {
  //         // debugger;
  //         setAlertMessage(
  //           `You cannot deposit less than  ${(
  //             Number(totalAmount) - Number(paidAmount)
  //           )?.toFixed(2)} `
  //         );
  //         setOpenModal(() => false);
  //         setOpen(true);
  //       }
  //     } else {
  //       setAlertMessage(
  //         `You cannot deposit more than   ${(
  //           Number(totalAmount) - Number(paidAmount)
  //         )?.toFixed(2)}`
  //       );
  //       setOpenModal(() => false);
  //       setOpen(true);
  //     }
  //   } else {
  //     setAlertMessage("Please enter Deposit amount");
  //     setOpen(true);
  //     setOpenModal(() => false);
  //   }
  // };

  const checkBoxDisable = async () => {
    var inputElems = document.getElementsByTagName("input"),
      count = 0;
    for (var i = 0; i < inputElems.length; i++) {
      if (inputElems[i].type === "checkbox") {
        inputElems[i].checked = false;
      }
    }
  };

  const updateHandler = async () => {
    depositservice.createDeposit(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.depositId = res?.data?.depositId;
        setDepositId1(res?.data?.depositId);
        localStorage.setItem("depositId", res?.data?.depositId);

        setTitleDataValue("Update Successful");
        setOpen(true);

        router.push("../Deposits/depositDashboard");
      } else {
        setAlertMessage("Something went wrong");
        setOpen(true);
      }
    });
  };
  const partialAmountChange = async (e: any) => {
    setpartialAmount(() => e.target.value);
  };
  useEffect(() => {
    getDeposit();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId, getScopes?.length]);

  useEffect(() => {
    (async () => {
      if (router?.query?.print === "yes") {
        window.open(
          `/print/depositCheckoutPrint?depositId=${depositId}&authToken=${exchangeToken}`
        );
        let windowUrl = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/depositCheckoutPrint?depositId=${depositId}&authToken=${exchangeToken}`;
        const updateOrderInvoice = await depositservice.updateDepositReceiptUrl(
          depositId,
          windowUrl
        );

        localStorage.setItem("depositId", depositId),
          router.replace({
            query: `depositId=${depositId}`,
          });
      }
    })();
  }, []);

  const [isProcessingPayment, setIsProcessingPayment] = useState(true);
  const [isRedirecting, setIsRedirecting] = useState(() => true);
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isProcessingPayment === false && isRedirecting === false) {
        e.preventDefault();
        e.returnValue = "Are you sure you want to leave the page?";
      }
    };

    const handleKeyDown = (e) => {
      // if (isProcessingPayment === false && isRedirecting === false) {
      // Listen for keyboard shortcuts for page refresh (e.g., Ctrl + R or Command + R)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "r") {
        // e.preventDefault();
        // console.log('Page refreshed with keyboard shortcut');
      }
      // }
    };

    const handlePopState = () => {
      // console.log('Browser back button clicked');
      // Add your logic here for handling browser back button click
    };
    if (isProcessingPayment === false && isRedirecting === false) {
      window.addEventListener("beforeunload", handleBeforeUnload);
      window.addEventListener("popstate", handlePopState);
      return () => {
        window.removeEventListener("beforeunload", handleBeforeUnload);
        window.removeEventListener("popstate", handlePopState);
      };
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProcessingPayment, isRedirecting]);

  // console.log(isProcessingPayment, isRedirecting, "isProcessingPayment");

  const updateDepositToOrder = async (idx: any) => {
    // debugger;
    setIsProcessingPayment(() => false);
    setIsRedirecting(() => false);
    let convertDepositToOrder = null;

    // if((convertToOrder?.reduce((acc: any, items: any) => {
    //   return (
    //     Number(acc) + Number(items?.netValue)
    //   )
    // }, 0)) >= Number(apiSchemaData?.availableAmount)){
    //   setAlertMessage("Please settle dueamount before converting order");
    //   setOpen(true);
    //   return;
    // }

    if (
      (convertToOrder?.length === 0 &&
        tableItemData?.[0]?.itemType !== Sku_Type?.PACKAGE &&
        tableItemData?.[0]?.itemType !== Sku_Type?.PROHEALTH_PACKAGE) ||
      (convertToOrder?.length === 0 &&
        tableItemData?.[0]?.packageCategory ===
        Sku_Category?.MULTI_VISIT_PACKAGE)
    ) {
      setAlertMessage("Please Select Atleast One Item");
      setOpen(true);
      return;
    } else if (
      apiSchemaData?.totalAmount !== apiSchemaData?.paidAmount &&
      (tableItemData?.[0]?.itemType === Sku_Type?.PACKAGE ||
        tableItemData?.[0]?.itemType === Sku_Type?.PROHEALTH_PACKAGE)
    ) {
      setTitleDataValue(
        "Please Pay The Package Amount Before Converting To Order"
      );
      setOpen(true);
      return;
    } else {
      setLoading(true);
      setOpenModal(() => true);
      orderSchemaFormat.refundableAmount = 0;
      orderSchemaFormat.orderBillId = null;
      orderSchemaFormat.clientId = depositSchemaFormat?.clientId;
      orderSchemaFormat.status = MedexOrderStatus?.CLOSED;
      orderSchemaFormat.customerInfo = depositSchemaFormat?.customerInfo;
      orderSchemaFormat.facilityInfo = depositSchemaFormat?.facilityInfo;
      orderSchemaFormat.employerInfo = depositSchemaFormat?.employerInfo;
      orderSchemaFormat.referralInfo = depositSchemaFormat?.referralInfo;
      orderSchemaFormat.agreementInfo = depositSchemaFormat?.agreementInfo;
      orderSchemaFormat.employerToPay = 0;
      orderSchemaFormat.orderId = null;
      orderSchemaFormat.payments = [];
      orderSchemaFormat.orderDisplayId = null;
      orderSchemaFormat.openInfo = depositSchemaFormat?.openInfo;
      orderSchemaFormat.sponsorInfo = depositSchemaFormat?.sponsorInfo;
      orderSchemaFormat.orderType = MedexOrderType?.RETAIL;
      orderSchemaFormat.supportedDocuments =
        depositSchemaFormat?.supportedDocuments;
      // debugger;
      if (
        tableItemData?.[0]?.itemType !== Sku_Type?.PACKAGE &&
        tableItemData?.[0]?.itemType !== Sku_Type?.PROHEALTH_PACKAGE
      ) {
        orderSchemaFormat.totalAfterDiscount = convertToOrder?.[0]?.netValue;
        orderSchemaFormat.lineItems = convertToOrder;
        orderSchemaFormat.totalAmount = convertToOrder?.[0]?.netValue;
        orderSchemaFormat.customerToPay = convertToOrder?.[0]?.netValue;
        orderSchemaFormat.amountPaid = convertToOrder?.[0]?.netValue;
        if (
          Number(apiSchemaData?.availableAmount) <
          Number(convertToOrder?.[0]?.netValue)
        ) {
          setAlertMessage("Available Amount Is Less Then Service Amount");
          setOpen(true);
          return;
        }
        convertDepositToOrder = {
          depositId: depositId,
          convertedInfo: {
            convertedAt: moment(new Date()).unix(),
            convertedBy: "",
            convertedOrder:
              convertToOrder?.length > 0
                ? convertToOrder
                : apiSchemaData?.lineItems,
          },
          createOrder: orderSchemaFormat,
        };
      } else if (
        (tableItemData?.[0]?.itemType === Sku_Type?.PACKAGE ||
          tableItemData?.[0]?.itemType === Sku_Type?.PROHEALTH_PACKAGE) &&
        tableItemData?.[0]?.packageCategory !==
        Sku_Category?.MULTI_VISIT_PACKAGE
      ) {
        orderSchemaFormat.totalAfterDiscount = tableItemData?.[0]?.netValue;
        // orderSchemaFormat.lineItems = tableItemData;
        orderSchemaFormat.totalAmount = tableItemData?.[0]?.netValue;
        orderSchemaFormat.customerToPay = tableItemData?.[0]?.netValue;
        orderSchemaFormat.amountPaid = tableItemData?.[0]?.netValue;

        for (const content of selectedOrderItems) {
          let ConvertToOrderFormat = {
            rateCardInfo: content?.rateCardInfo,
            itemId: content?.itemId,
            itemDisplayId: content?.itemDisplayId,
            itemName: content?.itemName,
            itemCode: content?.itemCode,
            itemDescription: content?.itemDescription,
            itemType: content?.itemType,
            serviceType: content?.serviceType,
            sampleTypeInfo: content?.sampleTypeInfo,
            departmentInfo: content?.departmentInfo,
            isHomeCollectionApplicable: content?.isHomeCollectionApplicable,
            isConsentRequired: content?.isConsentRequired,
            isCombinedTest: content?.isCombinedTest,
            careProviderInfo: content?.careProviderInfo,
            status: "created",
            cancelRequestRaised: false,
            parameters: content?.parameters,
            attachments: content?.attachments,
            inclusions: content?.inclusions,
            unitPrice: content?.unitPrice,
            quantity: 1,
            price: content?.price
              ? Number(content?.price?.toFixed(2))
              : Number(content?.price),
            group: content?.group,
            subGroup: content?.subGroup,
            taxGroupInfo: content?.taxGroupInfo,
            priceAfterDiscount: content?.priceAfterDiscount,
            discountInfo: content?.discountInfo,
            chargeHeadInfo: content?.chargeHeadInfo,
            targetFacilityInfo: content?.targetFacilityInfo,
            remarks: content?.remarks,
            sponsorshipAmount: content?.sponsorshipAmount,
            taxAmount: content?.taxAmount
              ? Number(content?.taxAmount?.toFixed(2))
              : Number(content?.taxAmount),
            taxAfterDiscount: content?.taxAmount
              ? Number(content?.taxAmount?.toFixed(2))
              : Number(content?.taxAmount),
            netValue: content?.netValue
              ? Number(content?.netValue?.toFixed(2))
              : content?.netValue,
            taxGroup: content?.taxGroup,
            totalAfterDiscount: content?.netValue
              ? Number(content?.netValue?.toFixed(2))
              : content?.netValue,
            chargeHeadInfo: content?.chargeHeadInfo,
          };
          convertToOrder.push({ ...ConvertToOrderFormat });
        }

        tableItemData?.[0]?.inclusions.splice(
          0,
          convertToOrder.length,
          ...convertToOrder
        );
        orderSchemaFormat.lineItems = tableItemData;
        convertDepositToOrder = {
          depositId: depositId,
          convertedInfo: {
            convertedAt: moment(new Date()).unix(),
            convertedBy: "",
            convertedOrder:
              convertToOrder?.length > 0
                ? convertToOrder
                : apiSchemaData?.lineItems,
          },
          createOrder: orderSchemaFormat,
        };
      } else if (
        (tableItemData?.[0]?.itemType === Sku_Type?.PACKAGE ||
          tableItemData?.[0]?.itemType === Sku_Type?.PROHEALTH_PACKAGE) &&
        tableItemData?.[0]?.packageCategory ===
        Sku_Category?.MULTI_VISIT_PACKAGE
      ) {
        // debugger;
        orderSchemaFormat.totalAfterDiscount = convertToOrder?.reduce(
          (acc: any, items: any) => {
            return Number(acc) + Number(items?.netValue);
          },
          0
        );

        orderSchemaFormat.lineItems = convertToOrder;
        orderSchemaFormat.totalAmount = orderSchemaFormat.totalAfterDiscount; //convertToOrder?.[0]?.netValue ;
        orderSchemaFormat.customerToPay = orderSchemaFormat.totalAfterDiscount; // convertToOrder?.[0]?.netValue;
        orderSchemaFormat.amountPaid = orderSchemaFormat.totalAfterDiscount; // convertToOrder?.[0]?.netValue;

        convertDepositToOrder = {
          depositId: depositId,
          convertedInfo: {
            convertedAt: moment(new Date()).unix(),
            convertedBy: "",
            convertedOrder:
              convertToOrder?.length > 0
                ? convertToOrder
                : apiSchemaData?.lineItems,
          },
          createOrder: orderSchemaFormat,
        };
      }

      const medexDeposit: any = await depositservice.getDepositsByDepositId(
        depositId
      );

      const updateTransactionKey: any =
        await depositservice.updateTransactionKey(depositId);
      convertDepositToOrder.createOrder.depositTransactionKey =
        updateTransactionKey?.data?.depositData?.depositTransactionKey;

      if (
        medexDeposit?.data?.depositData?.metaInfo?.updatedAt ===
        apiSchemaData?.metaInfo?.updatedAt
      ) {
        depositservice.depositToOrder(convertDepositToOrder).then((res) => {
          let orderId: any = res?.data?.data?.orderId;
          if (
            res?.data?.status == "Unsuccessfull" ||
            res?.data?.status == "Failed"
          ) {
            setTitleDataValue(() => res?.data?.data);
            setDialogOpen(true);
            setLoading(false);
            setOpenModal(() => false);
            setDisableButton(true);
            router.push({
              pathname: `../Deposits/createDeposit`,
              query: { depositId: depositId },
            });
          } else {
            router.push({
              pathname: `../billing/retailBill`,
              query: { orderId: orderId },
            });
          }
        });
      } else {
        // setTitleDataValue("Please refresh the page.... !");
        // setOpen(true);
        setAlertMessage("Please refresh the page.... !");
        setOpen(true);
        setLoading(false);
        setOpenModal(() => false);
        window.location.reload();
        return;
      }
    }
    setDisableButton(true);
  };

  function renderHeader(data: any) {
    function routeToCustomerPage() {
      router.push(`/customer/${data?.customerInfo?.medexUID}`);
    }
    return (
      <div className="">
        <span className="">Customer Info: </span>
        <span className="font-semibold">
          {data?.customerInfo?.fullName} &nbsp;-&nbsp;
        </span>
        <Button
          onClick={() => routeToCustomerPage()}
          type="text"
          className="h-max p-0 m-0 text-blue-500 underline font-semibold"
        >
          {data?.customerInfo?.appUserDisplayId}
        </Button>
      </div>
    );
  }

  return (
    <>
      <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
      <DailogBox
        open={dialogOpen}
        setOpen={setDialogOpen}
        titleDataValue={titleDataValue}
      />
      <Modal onClose={() => setOpenModal(false)} show={openModal} />

      <div className="overflow-y-scroll w-full h-screen">
        <div className="sticky top-0 pb-2 bg-white border-b" style={{ zIndex: 7 }}>
          <BillActionCenter
            ApiData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
            updateHandler={updateHandler}
            partialAmountChange={partialAmountChange}
            hidecancel={hidecancel}
            setHideCancel={setHideCancel}
            tableItemData={tableItemData}
            createPaymentOrder={createPaymentOrder}
            loading={loading}
            setLoading={setLoading}
            updateDepositToOrder={updateDepositToOrder}
            checkBoxDisable={checkBoxDisable}
            disableButton={disableButton}
            setDisableButton={setDisableButton}
            disableCheckoutBtn={disableCheckoutBtn}
            setDisableCheckoutBtn={setDisableCheckoutBtn}
            partialAmount={partialAmount}
          />
          <div
            className={`grid gap-1 px-2 ${apiSchemaData?.employerInfo?.employerId
              ? "grid-cols-1"
              : "grid-cols-1"
              }`}
          >
            {/* Customer */}
            <Collapse defaultActiveKey={["0"]} className="mt-1 customCollapse">
              <Panel
                header={renderHeader(apiSchemaData)}
                key="1"
                className="bg-white"
              >
                <BillCustomerInfo customerDetails={apiSchemaData} />
              </Panel>
            </Collapse>
          </div>
        </div>
        <div className="px-2">
          <Reffered
            parentType={"deposits"}
            ApiData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
          />
        </div>
        <BillAddItem
          apiData={apiSchemaData}
          setApiSchemaData={setApiSchemaData}
          tableItemData={tableItemData}
          setTableItemData={setTableItemData}
        />
        {apiSchemaData?.customerInfo ? (
          <>
            <ItemsList
              ApiData={apiSchemaData}
              setApiSchemaData={setApiSchemaData}
              setTableItemData={setTableItemData}
              tableItemData={tableItemData}
              setHideCancel={setHideCancel}
              hidecancel={hidecancel}
              depositId={depositId}
              selectedOrderItems={selectedOrderItems}
              setSelectedOrderItems={setSelectedOrderItems}
              updateDepositToOrder={updateDepositToOrder}
              setConvertToOrder={setConvertToOrder}
              convertToOrder={convertToOrder}
            />

            <DepositBillTotal
              apiSchemaData={apiSchemaData}
              setApiSchemaData={setApiSchemaData}
              tableItemData={tableItemData}
              selectedOrderItems={selectedOrderItems}
              convertToOrder={convertToOrder}
              setpartialAmount={setpartialAmount}
              partialAmount={partialAmount}
            />
          </>
        ) : null}
      </div>
    </>
  );
}
