//@ts-nocheck
import { useState } from "react";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useEffect } from "react";
import { useRouter } from "next/router";
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import Router from "next/router";
import Reffered from "./Reffered";
import {
  MedexOrderStatus,
  MedexOrderType,
  DiscountType,
  DiscountStatus,
  ApprovalStatus,
} from "../../models/MedexOrder";
import BillActionCenter from "./BillActionCenter";
import BillCustomerInfo from "./BillCustomerInfo";
import DailogBox from "./DailogBox";
import { ordersSchema } from "../../schemaFiles/orders";
import moment from "moment";
import Loader from "./Loader";
import AlertMesseages from "./AlertMesseages";
import ApplyDiscount from "./ApplyDiscount";
import CommentBoxDiscountReject from "./CommentBoxDiscountReject";
import BillSponsorInfo from "./BillSponsorInfo";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import ratecardService from "../../services/ratecards.service";
import checkoutService from "../../services/checkout.service";
import { Sku_Type } from "../../models/MedexSku";
import BillTotalForApproval from "./BillTotalForApproval";
import { Button, Collapse } from "antd";

const DiscountApproval = () => {
  const { Panel } = Collapse;
  const router = useRouter();
  const queryId: any = router.query?.visitId;
  let objOrderId: any = router.query.orderId;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const apiSchemaFormat: any = ordersSchema;
  (apiSchemaFormat.clientId = loggedInUser?.appId),
    (apiSchemaFormat.orderId = objOrderId ? objOrderId : null),
    (apiSchemaFormat.facilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    });

  const [apiSchemaData, setApiSchemaData] = useState<any>(apiSchemaFormat);
  const [partialAmount, setpartialAmount] = useState<any>(0);
  const [tableItemData, setTableItemData] = useState<any[]>([]);
  const [approvalStatus, setApprovalStatus] = useState(false)
  const [hidecancel, setHideCancel] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [openCommentBox, setOpenCommentBox] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [totalAmount, setTotalAmount] = useState();
  const [mappedItems, setMappedItems] = useState<any>();
  const [getDiscountStatus, setGetDiscountStatus] = useState(false);
  const [discountInfo, setDiscountInfo] = useState({});
  const [openConsultation, setOpenConsultation] = useState(false);
  const [consultationData, setConsultationData] = useState({});
  const [discountAdmin] = useState(true);
  const [rejectReason, setRejectReason] = useState("");
  const [checkoutHide, setCheckoutHide] = useState(false);
  const [cancelledItems, setCancelledItems] = useState<any>([]);
  const [totalRefundableAmount, setTotalRefundableAmount] = useState(0);
  const [totalRefundedAmount, setTotalRefundedAmount] = useState(0);
  const [allItemsFromRateCard, setAllItemsFromRateCard] = useState<any>([])
  const [getAllSkuDataBySkuId, setAllSkuDataBySkuId] = useState([])
  const [approvalLogId, setApprovalLogId] = useState<any>()
  const [totalAfterDiscountForEmail, setTotalAfterDiscountForEmail] = useState<any>()
  const [refundableAmountForEmail, setRefundableAmountForEmail] = useState(0);
  const [discretionaryDiscountApprovers, setDiscretionaryDiscountApprovers] =
  useState([]);
  const [
    authorityApproverForDiscretionary,
    setAuthorityApproverForDiscretionary,
  ] = useState("");
  const [isSelectedDiscretionaryDiscount, setIsSelectedDiscretionaryDisocunt] =
    useState(false);
  const [discountApprover, setDiscountApprover] = useState();
  const [isDiscountCleared, setIsDiscountCleared] = useState(false);
  const [onlyRegFeeIsPresent, setOnlyRegFeeIsPresent] = useState()
  const [buttonDisable, setButtonDisable] = useState(false);
  const [checkOutButtonDisbale, setCheckOutButtonDisbale] = useState(false);
  const [cleardiscountButtonDisbale, setCleardiscountButtonDisbale] = useState(false);
  const [dueAmountForEmail, setDueAmountForEmail] = useState(0);
  const [shown, setShown] = useState(false);
  let estimateRoutingStatus = false;

  const [serviceWiseDiscount, setServiceWiseDiscount] = useState({ serviceWiseType: null, discountMode: null });
  const [discretionaryPercentage, setDiscretionaryPercentage] =
    useState<any>(0);

  const [discretionaryDiscountable, setDiscretionaryDiscountable] =
    useState<any>(0);

  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );

  const queryParams = new URLSearchParams(window.location.search);
  const isApprovalRequested = queryParams.get('commanApproval') === 'true';
  const isResetBtnDisable = queryParams.get('resetButtonDisable') === 'true';

  const [showButtons, setShowButtons] = useState(!isApprovalRequested);
  const [showResetButtons, setShowResetButtons] = useState(!isResetBtnDisable);

  useEffect(() => {
    setShowButtons(!isApprovalRequested);
    setShowResetButtons(!isResetBtnDisable);
  }, [isApprovalRequested, isResetBtnDisable]);


  useEffect(() => {
    setShowButtons(!isApprovalRequested);
  }, [isApprovalRequested]);


  // let getDiscountStatus;
  const getData = async () => {
    let amountPaid = 0;

    try {
      if (router.query.orderId) {
        const medexOrder: any = await ordersService.getOrderByOrderId(
          objOrderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        ).then((res) => res.data?.order);

        setDiscountInfo({ ...medexOrder?.discountInfo });

        amountPaid = Number(medexOrder?.amountPaid);
        apiSchemaFormat.orderId = objOrderId;
        apiSchemaFormat.checkoutId = medexOrder?.checkoutId;
        apiSchemaFormat.orderRefId = objOrderId;
        apiSchemaFormat.orderBillId = medexOrder?.orderBillId;
        apiSchemaFormat.visitDisplayId = medexOrder?.visitDisplayId;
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
        apiSchemaFormat.customerInfo.dobInEpoch = medexOrder?.customerInfo?.dobInEpoch;
        apiSchemaFormat.customerInfo.gender = medexOrder?.customerInfo?.gender;
        apiSchemaFormat.customerInfo.address =
          medexOrder?.customerInfo?.address;

        apiSchemaFormat.rateCardInfo.rateCardId =
          medexOrder?.rateCardInfo?.rateCardId;
        apiSchemaFormat.rateCardInfo.rateCardName =
          medexOrder?.rateCardInfo?.rateCardName;

        apiSchemaFormat.referralInfo.referralId =
          medexOrder?.referralInfo?.referralId;
        apiSchemaFormat.referralInfo.referralType =
          medexOrder?.referralInfo?.referralType;
        apiSchemaFormat.referralInfo.referralName =
          medexOrder?.referralInfo?.referralName;
        apiSchemaFormat.referralInfo.clientId =
          medexOrder?.referralInfo?.clientId;
        apiSchemaFormat.referralInfo.contactInfo.phoneNumber =
          medexOrder?.referralInfo?.contactInfo.phoneNumber;
        apiSchemaFormat.referralInfo.contactInfo.email =
          medexOrder?.referralInfo?.contactInfo.email;
        apiSchemaFormat.referralInfo.contactInfo.address =
          medexOrder?.referralInfo?.contactInfo?.address;


        apiSchemaFormat.employerInfo.employerId =
          medexOrder?.employerInfo?.employerId;
        apiSchemaFormat.employerInfo.employerName =
          medexOrder?.employerInfo?.employerName;
        apiSchemaFormat.employerInfo.employeeIdentityDocuments =
          medexOrder?.employerInfo?.employeeIdentityDocuments; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
        apiSchemaFormat.employerInfo.employerAddress =
          medexOrder?.employerInfo?.employerAddress;

        apiSchemaFormat.agreementInfo.agreementId =
          medexOrder?.agreementInfo?.agreementId;
        apiSchemaFormat.agreementInfo.agreementName =
          medexOrder?.agreementInfo?.agreementName;
        apiSchemaFormat.agreementInfo.sponsorshipPercent =
          medexOrder?.agreementInfo?.sponsorshipPercent;
        apiSchemaFormat.lineItems = medexOrder?.lineItems;

        apiSchemaFormat.discountInfo = medexOrder?.discountInfo;
        apiSchemaFormat.postBillDiscount = medexOrder?.postBillDiscount;

        apiSchemaFormat.totalAmount = medexOrder?.totalAmount;
        apiSchemaFormat.employerToPay = medexOrder?.employerToPay;
        apiSchemaFormat.customerToPay = medexOrder?.customerToPay;
        apiSchemaFormat.amountPaid = amountPaid;
        apiSchemaFormat.totalAfterDiscount = medexOrder?.totalAfterDiscount;
        apiSchemaFormat.dueAmount = medexOrder?.dueAmount;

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
        apiSchemaFormat.valueTransferInfo = medexOrder?.valueTransferInfo;
        apiSchemaFormat.changelog = medexOrder?.changelog;
        if (medexOrder?.discountInfo?.approverInfo) {
          setDiscountApprover(() => medexOrder?.discountInfo?.approverInfo);
        }
        setTableItemData([...medexOrder?.lineItems]);
        updatingTableItemDataForDiscountReject(medexOrder?.lineItems)

        setApiSchemaData({ ...apiSchemaFormat });

        setGetDiscountStatus((getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.BILLING)?.[0])?.preferenceInfo?.isDiscountEnabled && medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT)
      }
    } catch (error: any) {
      // console.log(error.message);
    }
  };

  //====================================Create order ===============================
  const CreateOrdersData = async () => {
    let openDate = moment(new Date()).unix();
    apiSchemaData.openInfo.openedAt = openDate;
    apiSchemaData.status = MedexOrderStatus.OPEN;
    apiSchemaData.orderType = MedexOrderType.RETAIL;
    apiSchemaData.lineItems = tableItemData;

    // apiSchemaData.totalAfterDiscount = apiSchemaData.totalAfterDiscount * 100;
    setApiSchemaData(apiSchemaData);

    ordersService.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        //alert(res?.data?.orderId);
        apiSchemaData.orderId = res?.data?.orderId;
        paymentOrderCreate.orderRefId = res?.data?.orderId;
        //localStorage.setItem("orderId", res?.data?.orderId);
        if (estimateRoutingStatus) {
          router.push({
            pathname: "/print/estimatePdf",
            query: { orderId: res?.data?.orderId, authToken: exchangeToken },
          });
        }
        if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
        } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
        } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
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
  let paidAmount = apiSchemaData?.payments
    ? apiSchemaData?.payments?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator) + Number(item?.paymentAmount);
    }, 0)
    : 0;

  let cancelledAmount = tableItemData?.reduce(function (
    accumulator: any,
    item: any
  ) {
    return item?.isCancelled === true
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
      netValue: items?.netValue,
    };
    objPackageList.push(packageschema);
  });

  useEffect(() => {
    gettingAllRateCardIds()
  }, [getScopes?.length])

  const gettingAllRateCardIds = async () => {

    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.RATE_CARDS);

      const tempAllRateCards: any = [];
      scopesFromPreference?.[0]?.preferenceInfo?.rateCards?.map((preferenceScopes: any) => {
        tempAllRateCards.push(preferenceScopes?.rateCardId);
      });

      callRateCardItems(tempAllRateCards);
    }

  }

  const callRateCardItems = async (tempAllRateCards: any) => {
    const skuFromRateCards = await ratecardService.allRateCardSkus(
      tempAllRateCards
    );
    const tempAllRateCardItems: any[] = [];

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
        tempAllRateCardItems.push(skuSchema);
      });
    });

    setAllItemsFromRateCard(tempAllRateCardItems)

  }

  const paymentOrderCreate: any = {
    clientId: apiSchemaData?.clientId,
    facilityInfo: apiSchemaData?.facilityInfo,
    orderRefId: apiSchemaData?.orderId ? apiSchemaData?.orderId : "",
    lineItems: tableItemData,
    successCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/paymentsuccess`,
    failureCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/paymentsuccess`,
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
      ? (Number(partialAmount).toFixed(2) * 100)
      : (Number(apiSchemaData?.totalAfterDiscount).toFixed(2)) * 100,
    checkoutStatus: "initiated",
    isAllowPartialPayment: true,
    totalDisocuntAmount: tableItemData?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return Number(accumulator) + Number(item?.priceAfterDiscount);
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

  const exchangeToken = localStorage.getItem("exchangeToken");

  const updateOpenOrder = () => {
    ordersService.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.orderId = res?.data?.orderId;
        if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
        } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./openBill");
        }
        if (estimateRoutingStatus) {
          router.push({
            pathname: "/print/estimatePdf",
            query: { orderId: res?.data?.orderId, authToken: exchangeToken },
          });
        }
      } else {
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    });
  };

  const UpdateOrdersData = () => {
    ordersService.updateOrdersData(apiSchemaData, apiSchemaData.orderId).then(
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
            setTitleDatavalue("Updated Successfully");
            setOpen(true);
            router.push("./finalisedBill");
          }
        } else {
          setTitleDatavalue("something went wrong");
          setOpen(true);
        }
      }
    );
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

  const createPaymentOrder = async () => {
    let openDate = moment(new Date()).unix();
    if (queryId) {
      apiSchemaData.openInfo.openedAt = openDate;
      apiSchemaData.status = MedexOrderStatus.OPEN;
      apiSchemaData.orderType = MedexOrderType.RETAIL;
      apiSchemaData.lineItems = tableItemData;
      setApiSchemaData(apiSchemaData);
      ordersService.createOrdersData(apiSchemaData).then((res) => {
        let orderId = res?.data?.orderId;
        paymentOrderCreate.orderRefId = orderId;
        paymentOrderCreate.checkoutAmount = partialAmount
          ? partialAmount * 100
          : apiSchemaData?.totalAfterDiscount * 100;
        if (!apiSchemaData?.checkoutId) {
          checkoutService.paymentCheckoutCreate(paymentOrderCreate).then((res) => {
            if (res?.data?.status === "Success") {
              apiSchemaData.checkoutId = res?.data?.checkoutId;

              ordersService.updateCheckoutIdByOrderId(
                orderId,
                apiSchemaData.checkoutId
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
                  // console.log(err);
                });
            }
          });
        }
      });
    } else {
      if (!apiSchemaData?.checkoutId) {
        checkoutService.paymentCheckoutCreate(paymentOrderCreate).then((res) => {
          if (res?.data?.status === "Success") {
            apiSchemaData.checkoutId = res?.data?.checkoutId;

            ordersService.updateCheckoutIdByOrderId(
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
                // console.log(err);
              });
          }
        });
      } else {
        let razorpayLink = checkoutService.connectRazorpaygateway(
          apiSchemaData?.checkoutId,
          apiSchemaData?.customerInfo?.phone,
          apiSchemaData?.customerInfo?.email,
          apiSchemaData?.customerInfo?.appUserId,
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

    if (apiSchemaData.status === MedexOrderStatus.OPEN) {
      if (router?.query?.visitId) {
        CreateOrdersData();
        if (!estimateRoutingStatus) {
          setTitleDatavalue("Created Successfully");
          setOpen(true);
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
      createPaymentOrder();
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
    }
  };

  const updateHandler = async () => {
    apiSchemaData.lineItems = tableItemData;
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
      e.target.value = apiSchemaData?.customerToPay;
      setpartialAmount(apiSchemaData?.customerToPay);
    } else {
      setpartialAmount(e.target.value);
    }
  };
  const canceRefund = () => {
    Router.push({
      pathname: "creditNote",
      query: { orderId },
    });
  };
  const getApprovalInfo = async () => {
    const getApprovalId = await ordersService.getApprovalLog(apiSchemaFormat?.orderId).then((res) => {
      res?.data?.approvalList?.changeLog?.map((chngLogs) => {
        if (chngLogs?.email === loggedInUser?.email && chngLogs?.status !== 'Pending') {
          setApprovalStatus(true)
        }
      })
      setApprovalLogId(res?.data?.approvalList?.approvalHierarchyId)

    })
  }

  useEffect(() => {
    getData();
    setApiSchemaData(apiSchemaFormat);
    getApprovalInfo()
  }, [loggedInUser?.decodedTokenInfo?.facility]);
  useEffect(() => {
    setMappedItems(apiSchemaData?.lineItems);
    setTableItemData(apiSchemaData?.lineItems);
  }, [apiSchemaData]);


  const updatingTableItemDataForDiscountReject = async (lineItems: any) => {

    const tempTableItemData = lineItems;
    let allSkuData = []

    tempTableItemData?.map(async (items: any) => {
      // alert(`${JSON.stringify(items)}`);
      if (items?.rateCardInfo?.rateCardId !== '' && items?.rateCardInfo?.rateCardId !== null && items?.rateCardInfo?.rateCardId !== undefined) {
        await iamService.getSkuDetailsFromSkuIdAndRateCardId(items?.rateCardInfo?.rateCardId, items?.itemId).then((res) => allSkuData.push(res?.data?.ratecardSku))
        setAllSkuDataBySkuId(allSkuData)
      } else {
        allSkuData.push(items);
        setAllSkuDataBySkuId(() => allSkuData);
      }
    })
  }


  const applyDiscount = (item: any) => {
    setDiscountInfo({ ...item });
    let tempTableItemData = [...tableItemData];
    tempTableItemData = tableItemData?.map((res) => {
      if (res?.discountInfo?.isDiscountApplicable) {
        res.discountType = item?.discountInfo?.discountType;
        res.discount = item?.discountInfo?.discountValue;
        if (item?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
          res.priceAfterDiscount =
            res.unitPrice * res.quantity -
            (res.unitPrice * res.quantity * item?.discountInfo?.discountValue) /
            100;
          setTableItemData(tempTableItemData);
        } else {
          res.priceAfterDiscount =
            res.unitPrice * res.quantity - item?.discountInfo?.discountValue;
          setTableItemData(tempTableItemData);
        }
      }
    });
    apiSchemaData.discountInfo = {
      planId: item?.planId,
      planCategory: item?.planCatagory ? item?.planCatagory : item?.planName,
      planName: item?.planName,
      discountInfo: {
        discountType: item?.discountInfo?.discountType,
        discountValue: item?.discountInfo?.discountValue,
      },
      approvalRequiered: item?.approvalRequiered,
      documentsRequired: item?.documentsRequired,
    };
    if (item?.approvalRequiered === true) {
      item.discountStatus = DiscountStatus.pending;
      apiSchemaData.discountInfo.discountStatus = DiscountStatus.pending;
    } else {
      item.discountStatus = DiscountStatus.canProceed;
      apiSchemaData.discountInfo.discountStatus = DiscountStatus.canProceed;
    }
    setDiscountInfo({ ...item });
    setApiSchemaData({ ...apiSchemaData });

    let currentDate = new Date();
    let toDate = new Date(item.endDate);

  };

  const approveDiscount = () => {
    // if(apiSchemaData.status===MedexOrderStatus.OPEN ){
    // apiSchemaData.discountInfo.discountStatus = DiscountStatus.approved;
    // setApiSchemaData(apiSchemaData);
    // updateHandler();
    setButtonDisable(() => true);
    ordersService.updateApproval(approvalLogId, loggedInUser.email, ApprovalStatus.APPROVED).then((res) => {
      if (res?.data?.approvalLog === "Action already taken") {
        setAlertMessageStatus(true);
        setAlertMessage(res?.data?.approvalLog);
        setButtonDisable(() => false);
      } else {
        Router.push({
          pathname: "../cancellation/cancellationDashboard",
        });
      }

    })


  };
  // }
  // if(apiSchemaData.status!==MedexOrderStatus.OPEN){
  //   apiSchemaData.specialDiscountInfo.discountStatus = DiscountStatus.approved;
  //   setApiSchemaData(apiSchemaData);
  //   updateHandler();
  //   Router.push({
  //     pathname: "../billing/pendingDiscountOrders",
  //   });
  // }


  const rejectDiscount = async () => {

    if (!rejectReason.length) {
      setAlertMessageStatus(true);
      setAlertMessage("Add reject reason");
      return
    }
    ordersService.updateApproval(approvalLogId, loggedInUser.email, ApprovalStatus.REJECTED, rejectReason).then((res) => {
      if (res?.data?.approvalLog === "Action already taken") {
        setAlertMessageStatus(true);
        setAlertMessage(res?.data?.approvalLog);

      } else {
        Router.push({
          pathname: "../cancellation/cancellationDashboard",
        });
      }

    })
  };

  const onItemSelected = async (items: any) => {
    items.skuPrice = 0;
    let compareId: any;
    if (items?.itemInfo?.itemName === "Consultation") {
      setOpenConsultation(true);
      setConsultationData(items);
      return;
    }
    let indx = 0;
    let itemStatus: boolean = false;
    tableItemData
      ? tableItemData.map((res: any, idx: any) => {
        compareId = res?.itemId;
        if (
          res?.itemId === items?.itemInfo?.itemId &&
          res?.rateCardId === items?.rateCardId &&
          apiSchemaData?.orderType === MedexOrderType.RETAIL
        ) {
          itemStatus = true;
          setAlertMessageStatus(true);
          setAlertMessage("Are you sure want to Add Another Item");
          tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
        } else if (
          res?.itemId === items?.itemInfo?.itemId &&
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
          : items?.itemInfo?.group?.groupName
            ? items?.itemInfo?.group?.groupName
            : "Consultation",
      };

      const subGroup = {
        subGroupId: items?.skuSubGroup?.skuSubGroupId
          ? items?.skuSubGroup?.skuSubGroupId
          : items?.itemInfo?.subGroup?.subGroupId,
        subGroupName: items?.skuSubGroup?.skuSubGroupName
          ? items?.skuSubGroup?.skuSubGroupName
          : items?.itemInfo?.subGroup?.subGroupName
            ? items?.itemInfo?.subGroup?.subGroupName
            : items?.specialityInfo?.specialityName,
      };

      const discountInfo = {
        isDiscountApplicable:
          items?.itemInfo?.discountInfo?.isDiscountApplicable,
        discountType: items?.itemInfo?.discountInfo?.discountType,
        maxDiscountCap: items?.itemInfo?.discountInfo?.maxDiscountCap,
      };

      const targetFacilityInfo = {
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      };

      let lineItem = {
        rateCardId: items?.rateCardId ? items?.rateCardId : items?.planId,
        rateCardName: items?.rateCardName
          ? items?.rateCardName
          : items?.planName,
        itemId: items?.skuId ? items?.skuId : items?.itemInfo?.itemId,
        itemName: items?.skuName
          ? items?.skuName
          : items?.itemInfo?.itemName
            ? items?.itemInfo?.itemName
            : items?.doctorInfo?.doctorName,
        itemCode: items?.skuCode ? items?.skuCode : items?.itemInfo?.itemCode,
        itemDescription: items?.skuDescription
          ? items?.skuDescription
          : items?.itemInfo?.itemDescription,
        itemType: items?.skuType ? items?.skuType : items?.itemInfo?.itemType,
        inclusions: items?.inclusions ? items?.inclusions : [],
        unitPrice:
          // items?.skuPrice === 0 || items?.skuPrice
          //   ? items?.skuPrice
          //   : items?.itemInfo?.itemPrice,
          items?.itemInfo?.itemPrice ||
            (items?.visitCharge &&
              apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
            ? items?.itemInfo?.itemPrice
              ? items?.itemInfo?.itemPrice
              : items?.visitCharge
            : items?.skuPrice,
        quantity: items?.skuQuantity ? items?.itemInfo?.itemQuantity : 1,
        price:
          items?.skuPrice * (items?.quantity ? items?.quantity : 1)
            ? items?.skuPrice * (items?.quantity ? items?.quantity : 1)
            : items?.itemInfo?.itemPrice
              ? items?.itemInfo?.itemPrice *
              (items?.itemInfo?.quantity ? items?.itemInfo?.quantity : 1)
              : items?.visitCharge * 1,
        taxInfo: items?.itemInfo?.taxGroup?.taxGroupId
          ? items?.itemInfo?.taxGroup?.taxGroupId
          : items?.taxGroup?.taxGroupId,
        group: group,
        subGroup: subGroup,
        discountInfo: discountInfo,
        targetFacilityInfo: targetFacilityInfo,
        remarks: "",
        isCancelled: false,
      };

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
      tableItemData.push(lineItem);
    }
    setTableItemData([...tableItemData]);
    return tableItemData;
  };

  const applyDiscountForDiscretionaryDiscount = async (discount, lineItems) => {

    let tempApiData = { ...apiSchemaData };
    const updatedTableItemData = [];
    let registrationFee = 0;
    let tempTotalAfterDiscount = 0

    for (let presentItem of lineItems) {

      if (presentItem.itemType !== Sku_Type.REGISTRATION) {
        setIsSelectedDiscretionaryDisocunt(true);

        if (presentItem?.discountInfo && presentItem?.discountInfo?.isDiscountApplicable === true) {
          presentItem.priceAfterDiscount = Number(presentItem?.priceAfterDiscount) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.totalAfterDiscount = Number(presentItem?.totalAfterDiscount) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.sponsorshipAmount = Number(presentItem?.sponsorshipAmount) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.customerToPay = (Number(presentItem?.customerToPay) * (100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.customerAmount = (Number(presentItem?.customerAmount) * (100 - Number(presentItem?.discountInfo?.discount)) / 100) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
        }

        // const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
        //   presentItem?.rateCardInfo?.rateCardId,
        //   presentItem?.itemId
        // );

        // const updatedItem = getSkuData?.data?.ratecardSku;

        // if (
        //   updatedItem?.sku?.isDiscountApplicable &&
        //   updatedItem?.sku?.discountPercent >= 0
        // ) {
        presentItem.discountInfo.discountType = DiscountType.PERCENTAGE;
        presentItem.discountInfo.discount = discount?.discountInfo?.discountValue;
        presentItem.priceAfterDiscount =
          (presentItem.unitPrice * presentItem.quantity) -
          ((presentItem.unitPrice *
            presentItem.quantity *
            discount?.discountInfo?.discountValue) /
            100);
        presentItem.totalAfterDiscount =
          presentItem?.priceAfterDiscount + presentItem?.taxAmount;

        // }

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

      }
      else {

        apiSchemaData.totalAfterDiscount = apiSchemaData?.totalAfterDiscount - (presentItem?.unitPrice * presentItem?.quantity)
        presentItem.discountInfo = presentItem?.isDiscountApplicable === false ? {} : presentItem?.discountInfo;
        registrationFee = Number(presentItem?.unitPrice) * Number(presentItem?.quantity);
      }
      // console.log("lineItems?.length === 1", lineItems?.length === 1)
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

  function renderHeader(data: any) {
      function routeToCustomerPage() {
        router.push(`/customer/${data?.customerInfo?.medexUID}`);
      }
      return (
        <div className="">
          <span className="">Customer Info: </span>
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
      <div className="flex flex-col h-screen">
        <div className="flex">
          <BillActionCenter
            ApiData={apiSchemaData}
            EstimateHandler={EstimateHandler}
            updateHandler={updateHandler}
            partialAmountChange={partialAmountChange}
            canceRefund={canceRefund}
            partialPayHandler={partialPayHandler}
            hidecancel={hidecancel}
            setHideCancel={setHideCancel}
            setApiSchemaData={setApiSchemaData}
            tableItemData={tableItemData}
            discountInfo={discountInfo}
            approveDiscount={approveDiscount}
            discountAdmin={discountAdmin}
            setOpenCommentBox={setOpenCommentBox}
            checkoutHide={checkoutHide}
            approvalStatus={approvalStatus}
            commanApproval={!showButtons}
            resetButtonDisable={!showResetButtons}
            buttonDisable={buttonDisable}
            setLoading={setLoading}
            setCheckOutButtonDisbale={setCheckOutButtonDisbale}
            checkOutButtonDisbale={checkOutButtonDisbale}
            setCleardiscountButtonDisbale={setCleardiscountButtonDisbale}
            cleardiscountButtonDisbale={cleardiscountButtonDisbale}
          />
          {loading ? <Loader /> : null}
        </div>
        <div className="flex-1 overflow-y-auto overflow-x-hidden mb-12">
          <div
          className={`px-2 grid gap-1 ${
            apiSchemaData?.employerInfo?.employerId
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
          <Reffered
            ApiData={apiSchemaData}
            parentType={"orders"}
            setApiSchemaData={setApiSchemaData}
            disabled={discountAdmin}
          />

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
            disable={discountAdmin}
            setAuthorityApproverForDiscretionary={setAuthorityApproverForDiscretionary}
            discountApprover={discountApprover}
            setDiscountApprover={setDiscountApprover}
            setIsSelectedDiscretionaryDisocunt={setIsSelectedDiscretionaryDisocunt}
            setIsDiscountCleared={setIsDiscountCleared}
            applyDiscountForDiscretionaryDiscount={applyDiscountForDiscretionaryDiscount}
            setServiceWiseDiscount={setServiceWiseDiscount}
            serviceWiseDiscount={serviceWiseDiscount}
            discretionaryPercentage={discretionaryPercentage}
            setDiscretionaryPercentage={setDiscretionaryPercentage}
            discretionaryDiscountable={discretionaryDiscountable}
            setDiscretionaryDiscountable={setDiscretionaryDiscountable}
            setCheckOutButtonDisbale={setCheckOutButtonDisbale}
            setDiscretionaryDiscountApprovers={setDiscretionaryDiscountApprovers}
          />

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
            disable={discountAdmin}
            setCheckOutButtonDisbale={setCheckOutButtonDisbale}
            setLoading={setLoading}
            setShown={setShown}
            serviceWiseDiscount={serviceWiseDiscount}
            discretionaryPercentage={discretionaryPercentage}
            setDiscretionaryPercentage={setDiscretionaryPercentage}
            discretionaryDiscountable={discretionaryDiscountable}
            setDiscretionaryDiscountable={setDiscretionaryDiscountable}
          />
          {
            apiSchemaData?.discountInfo?.discountStatus === DiscountStatus?.pending ? (
              <BillTotalForApproval apiData={apiSchemaData} isDiscountEnabled={getDiscountStatus} />
              // <BillTotal
              //   apiSchemaData={apiSchemaData}
              //   setApiSchemaData={setApiSchemaData}
              //   tableItemData={tableItemData}
              //   hidecancel={hidecancel}
              //   setTotalAmount={setTotalAmount}
              //   mappedItems={mappedItems}
              //   isDiscountEnabled={true}
              //   setCheckoutHide={setCheckoutHide}
              //   totalRefundableAmount={totalRefundableAmount}
              //   setTotalRefundableAmount={setTotalRefundableAmount}
              //   cancelledItems={cancelledItems}
              //   totalRefundedAmount={totalRefundedAmount}
              //   setTotalRefundedAmount={setTotalRefundedAmount}
              //   discountInfo={discountInfo}
              //   setTotalAfterDiscountForEmail={setTotalAfterDiscountForEmail}
              //   setRefundableAmountForEmail={setRefundableAmountForEmail}
              //   setDueAmountForEmail={setDueAmountForEmail}
              //   isDiscountEnabled={getDiscountStatus}
              // />
            ) : null
          }

        </div>
      </div>

      <div>
        <CommentBoxDiscountReject
          open={openCommentBox}
          setOpen={setOpenCommentBox}
          setRejectReason={setRejectReason}
          rejectDiscount={rejectDiscount}
        />
      </div>
    </>
  );
};
export default DiscountApproval;

