// @ts-nocheck
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { NextRouter, useRouter } from "next/router";
import {
  Badge,
  Breadcrumb,
  Button,
  Descriptions,
  Divider,
  Dropdown,
  Input,
  MenuProps,
  message,
  Popover,
  Radio,
  RadioChangeEvent,
  Skeleton,
  Space,
  Collapse,
  Tooltip,
} from "antd";
import { BellIcon, PlusCircleIcon } from "@heroicons/react/outline";
import { ArrowRightIcon } from "@heroicons/react/solid";
import type { InputRef } from "antd";
import moment from "moment";

import DebounceSelect from "../../../../common/DebounceSelect/DebounceSelect";
import {
  addActiveOrder,
  addAgreementsList,
  addProductsToOrder,
  addSelectedAgreementInfo,
  tagDoctorToOrder,
  tagUserToOrder,
} from "../../../../redux/slices/pharmacyorders";
import {
  calculateAgeByDOB,
  compareOrderInfo,
  convertApprovalHeirarchyObject,
  convertIntoOrderObj,
  convertResourceDocToReferrals,
  dobInEpochToAge,
  getDetailedAgeFromEpoch,
  roundToTwo,
} from "../../../../utilities/commons";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import checkoutService from "../../../../services/checkout.service";
import {
  ApprovalType,
  DiscountStatus,
  DiscountType,
  MedexOrderStatus,
  TransactionSource,
} from "../../../../models/MedexOrder";
import PharmacyUsersService from "../../../../services/pharmacyUsers.service";
import referralService from "../../../../services/referrals.service";
import { AppDispatch, RootState } from "../../../../redux/store";
import ordersService from "../../../../services/orders.service";
import { PREFERENCE_TYPES } from "../../../../constants";
import { LeadStatus } from "../../../../models/Lead";
import ReferralDoctorPopUp from "../ReferralDoctor";
import InfoPopUp from "../../Cancel/Info-Pop-Up";
import CustomerModal from "./CustomerModal";

import "antd/dist/antd.css";

const CustomerDataComponent = () => {
  const { Panel } = Collapse;
  const { TextArea } = Input;
  const [messageApi, contextHolder] = message.useMessage();
  const router: NextRouter = useRouter();
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  const {
    customerInfo,
    products,
    referralDoctors,
    activeOrder,
    activeDiscount,
    agreeementsList,
  }: any = useAppSelector((state: RootState) => state.pharmacyOrders);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [openCustomerModal, setOpenCustomerModal] = useState<boolean>(false);
  const [checkOutBtn, setCheckOutBtn] = useState<boolean>(false);
  const [disableBtns, setDisableBtns] = useState<boolean>(false);
  const [disableUser, setDisableUser] = useState<boolean>(false);
  const [referredDoctor, setReferredDoctor] = useState<any>(null);
  const [doctorsList, setDoctorsList] = useState<any[]>([]);
  const [agreements, setAgreements] = useState<any[]>([]);
  const [agreementInfo, setAgreementInfo] = useState<any>(null);
  const [openPop, setOpenPop] = useState<boolean>(false);
  const [prescription, setPrescription] = useState<number>(1);
  const [disableAgreement, setDisableAgreement] = useState<boolean>(false);
  const [template, setTemplate] = useState<string>("");
  const [pendingDues, setPendingDues] = useState<any[]>([]);
  const pharmacyOrdersService = new PharmacyOrdersService();
  const pharmacyUsersService = new PharmacyUsersService();
  const [skeleton, setSkeleton] = useState<boolean>(true);
  const inputRef = useRef<InputRef>(null);
  const [openRefDocPop, setOpenRefDocPop] = useState<boolean>(false);
  const [showInfoPopup, setShowInfoPopup] = useState<boolean>(false);
  const [selection, setSelection] = useState<string>("");
  const [allowBtns, setAllowBtns] = useState<any>({
    allowDraft: false,
    allowCreditBill: false,
    allowCancel: false,
    allowPartial: false,
    creditLimit: 0,
  });
  const InputFields: any[] = [
    {
      id: 1,
      label: "customer",
      title: "Customer",
      type: "input",
      required: true,
    },
    // {
    //   id: 2,
    //   label: "invoiceAddress",
    //   title: "Invoice Address",
    //   type: "textarea",
    //   required: false,
    // },
    {
      id: 3,
      label: "referral",
      title: "Referral",
      type: "select",
      required: false,
    },
    // {
    //   id: 4,
    //   label: "fromPrescription",
    //   title: "From Prescription",
    //   type: "radio",
    //   required: true,
    // },
  ];

  const items: MenuProps["items"] = [
    {
      label: "Save As Draft",
      key: "1",
      className:
        "text-blue-500 font-semibold flex justify-center items-center px-2",
      disabled: !allowBtns.allowDraft,
    },
    {
      label: "Self Credit",
      key: "2",
      className:
        "text-indigo-500 font-semibold flex justify-center items-center px-2",
      disabled: !allowBtns.allowCreditBill,
    },
  ];

  const handleMenuClick: MenuProps["onClick"] = (e: any) => {
    CreateOrder(e.key === "2" ? "creditbill" : "draft");
  };

  const menuProps: any = {
    items,
    onClick: handleMenuClick,
  };

  function handleOrderInfo() {
    const { orderId, lead } = router.query;

    if (orderId) {
      if (activeOrder && Object.keys(activeOrder).length > 0) {
        setPrescription(activeOrder.orderType === "pharmacy-sponsor" ? 2 : 1);
        if (activeOrder.orderType === "pharmacy-sponsor") {
          setAgreementInfo({
            label: activeOrder?.agreementInfo?.agreementName,
            value: activeOrder?.agreementInfo?.agreementDisplayId,
          });
        } else {
          setAgreementInfo(null);
        }
        let skeletonChange =
          customerInfo && Object.keys(customerInfo).length > 0;
        if (
          activeOrder.referralInfo?.referralId &&
          activeOrder.referralInfo?.referralId.length > 0
        ) {
          setReferredDoctor({
            label: activeOrder.referralInfo?.referralName,
            value: activeOrder.referralInfo?.referralDisplayId,
          });
          dispatch(
            tagDoctorToOrder({
              label: activeOrder.referralInfo?.referralName,
              value: activeOrder.referralInfo?.referralDisplayId,
            })
          );
        }
        setSkeleton(!skeletonChange);
        setDisableUser(true);
      }
    } else if (lead) {
      let doctor: any = Object.values(referralDoctors).find(
        (item: any) =>
          item.referralDisplayId === activeOrder.doctorInfo?.registrationId
      );
      setSkeleton(false);
    } else {
      setSkeleton(false);
    }
  }

  useEffect(() => {
    setSkeleton(true);
    setTemplate("");
    handleCustomerSelect(customerInfo);
    handleOrderInfo();
    if (activeDiscount && Object.keys(activeDiscount).length > 0) {
      if (activeOrder && Object.keys(activeOrder).length > 0) {
        let changelog =
          activeDiscount.discountStatus === "Approved" ||
          activeDiscount.discountStatus === "Discount_Rejected";
        if (changelog) {
          setDisableAgreement(
            activeDiscount.discountStatus === "Approved" ||
              activeDiscount.discountStatus === "Discount_Pending"
          );
          setCheckOutBtn(false);
          setDisableUser(true);
        } else {
          setDisableAgreement(
            activeDiscount.discountStatus === "Approved" ||
              activeDiscount.discountStatus === "Discount_Pending"
          );
          setCheckOutBtn(true);
          setDisableUser(true);
        }
      } else {
        setCheckOutBtn(activeDiscount.isApprovalRequired);
      }
    } else {
      setCheckOutBtn(false);
      setDisableAgreement(false);
    }
  }, [
    customerInfo,
    activeOrder,
    router.query,
    activeDiscount,
    agreeementsList,
  ]);

  useEffect(() => {
    if (getScopes) {
      let pharmacyScopes = getScopes.filter(
        (item: any) =>
          item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
      );
      let credtiBillScopes = getScopes.filter(
        (item: any) =>
          item.preferenceType === PREFERENCE_TYPES.IS_CREDITBILL_REQUIRED
      );
      let creditBillEnabled = credtiBillScopes[0]?.preferenceInfo;
      let ordersEnabled = pharmacyScopes[0]?.preferenceInfo?.pharmacy;
      if (ordersEnabled) {
        setAllowBtns((prevState: any) => ({
          ...prevState,
          allowPartial:
            ordersEnabled?.createOrder.config.isPharmacyPartialPaymentEnable,
          allowCancel: ordersEnabled.cancelOrder.isCancelOrderEnable,
          allowDraft:
            ordersEnabled.createOrder.config.isPharmacySaveAsDraftEnable,
          allowCreditBill: creditBillEnabled
            ? creditBillEnabled?.isPharmacyCreditRequired
            : false,
          creditLimit: Number(
            creditBillEnabled ? creditBillEnabled?.pharmacyDueAmountAllowed : 0
          ),
        }));
      }
    }
  }, [getScopes]);

  const handleCustomerSelect = async (customerData: any): Promise<void> => {
    if (customerInfo && Object.keys(customerInfo).length > 0) {
      let check: any = await pharmacyOrdersService.getCustomerDueOrders(
        customerInfo.appUserInfo.mobileNumber,
        "Due"
      );
      if (agreeementsList && agreeementsList.length > 0) {
        setAgreements(
          agreeementsList.map((item: any) => {
            return {
              label: item.agreementName,
              value: item.agreementDisplayId,
            };
          })
        );
      }
      if (check.length > 0) {
        if (activeOrder && Object.keys(activeOrder).length > 0) {
          check = check.filter(
            (item: any) => item.orderId !== activeOrder.orderId
          );
        }
        setPendingDues(check);
      }
    } else {
      setPendingDues([]);
    }
    if (customerData && Object.keys(customerData).length > 0) {
      // Format the address fields into a template string
      const templateVal = `Phone Number: ${
        customerData?.phoneNumber || "N/A"
      }\nPincode: ${customerData?.addressInfo?.pincode || "N/A"}\nArea: ${
        customerData?.addressInfo?.area || "N/A"
      }\nCity: ${customerData?.addressInfo?.city || "N/A"}\nState: ${
        customerData?.addressInfo?.state || "N/A"
      }\nCountry: ${customerData?.addressInfo?.country || "N/A"}`;
      setTemplate(templateVal); // Set the template here
    }
  };

  function cancelOrderCreation(): void {
    dispatch(tagUserToOrder({}));
    dispatch(addProductsToOrder([]));
    router.push("/pharmacy/orders");
  }

  function clearCustomer(): void {
    dispatch(tagUserToOrder({}));
    dispatch(addAgreementsList([]));
    setPrescription(1);
    dispatch(addProductsToOrder([]));
    setTemplate("");
  }

  function handleClearAndChange(val: string): void {
    if (val === "") {
      clearCustomer();
    }
  }

  function generateTotal(): number {
    let count = 0;
    if (activeOrder.isRoundOffEnabled) {
      count = activeOrder.roundOffAmount;
    } else {
      products.forEach((product: any) => {
        count += product.totalAfterDiscount;
      });
    }
    return roundToTwo(Number(count));
  }

  async function CreateOrder(orderType: string): Promise<void> {
    try {
      await compareOrderInfo(activeOrder);
      let payload: any = {
        clientId: loggedInUser.decodedTokenInfo.azp,
        facilityInfo: loggedInUser.decodedTokenInfo.facility,
        transactionSource: TransactionSource.PHARMACY,
        orderRefId: "",
        lineItems: products,
        successCallback: "",
        failureCallback: "",
        webhookUrl: pharmacyOrdersService.successCallback(),
        customerInfo: {
          ...customerInfo,
        },
        checkoutAmount: generateTotal(),
        checkoutStatus: "Initiated",
        isAllowPartialPayment: allowBtns.allowPartial,
        totalDiscountAmount: 0,
        totalGSTAmount: products.reduce(
          (acc: any, item: any) => acc + Number(item.taxAmount),
          0
        ),
      };
      if (activeOrder && activeOrder?.orderId?.length > 0) {
        payload = { ...payload, ...activeOrder, lineItems: [...products] };
      }
      let resultForOrder: any = await convertIntoOrderObj(
        payload,
        referredDoctor
      );
      if (orderType === "discount_approval") {
        resultForOrder.status = DiscountStatus.pending;
      }
      if (orderType === "creditbill") {
        let getTotalCreditAmt: any = await pharmacyOrdersService.getOrders({
          search: customerInfo.phUserId,
          orderType: "credit_bill",
        });
        let amt: any = roundToTwo(
          getTotalCreditAmt.list.reduce(
            (accm: number, item: any) => accm + item.totalAfterDiscount,
            0
          )
        );
        amt += generateTotal();
        if (amt > allowBtns.creditLimit) {
          message.error(
            "Your Self Credit limit is Reached. Clear the Old bills to continue."
          );
          return;
        }
        resultForOrder.status = "credit_bill";
        resultForOrder.changelog = [
          ...resultForOrder.changelog,
          {
            status: "Credit_Bill_Created",
            updatedBy: loggedInUser.email,
            emailId: loggedInUser.email,
            updatedAt: moment().unix(),
          },
        ];
      }
      switch (orderType) {
        case "checkout": {
          let result = await pharmacyOrdersService.createOrder(resultForOrder);
          let orderPayload = {
            updateTime: true,
          };
          let updateTime = await pharmacyOrdersService.updateOrder(
            { ...orderPayload },
            result.orderId
          );
          if (updateTime) {
            payload.orderRefId = result.orderId;
            payload.customerInfo = {
              appUserDisplayId: customerInfo?.appUserDisplayId,
              customerId: customerInfo?.appUserId,
              firstName: customerInfo?.appUserInfo?.firstName,
              lastName: customerInfo?.appUserInfo?.lastName,
              middleName: customerInfo?.appUserInfo?.middleName,
              age: customerInfo?.appUserInfo?.dobInEpoch,
              gender: customerInfo?.appUserInfo?.gender,
              address: customerInfo?.appUserInfo?.temporaryAddress
                ? customerInfo?.appUserInfo?.temporaryAddress
                : customerInfo?.appUserInfo?.permanentAddress,
              email: customerInfo?.appUserInfo?.email,
              phoneNumber: customerInfo?.appUserInfo?.mobileNumber,
            };
            payload.checkoutAmount = payload.checkoutAmount
              ? payload.checkoutAmount * 100
              : payload.totalAmount * 100;
            payload.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/pharmacy/orders/view/${result.orderId}`;
            payload.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/pharmacy/orders/create?orderId=${result.orderId}`;
            payload.checkoutId = null;
            payload.isFromOrders = true;

            let response: any = null;
            let transactionKey: string = "";
            if (activeOrder && activeOrder?.checkoutId) {
              response = await checkoutService.updateCheckOutByCheckoutId(
                activeOrder?.checkoutId,
                { checkout: payload }
              );
              transactionKey = response?.data?.data?.transactionKey;
            } else {
              response = await checkoutService.paymentCheckoutCreate(payload);
              transactionKey = response?.data?.checkoutId;
            }
            if (response) {
              let updateOrder: any = await pharmacyOrdersService.updateOrder(
                {
                  checkoutId:
                    response?.data?.checkoutId ||
                    response?.data?.data?.checkoutId,
                },
                result.orderId
              );
              if (updateOrder) {
                let link: string = checkoutService.connectRazorpaygateway(
                  response?.data?.checkoutId ||
                    response?.data?.data?.checkoutId,
                  customerInfo?.appUserInfo?.mobileNumber,
                  customerInfo?.appUserInfo?.email,
                  customerInfo?.medexUID,
                  customerInfo?.appUserId,
                  "pharmacy",
                  transactionKey
                );
                router.push(link);
              }
            }
          }
          break;
        }
        case "discount_approval": {
          let getData: any = await pharmacyOrdersService.getOrders({
            orderId: activeOrder.orderId,
          });
          let hierarchyData: any = convertApprovalHeirarchyObject(
            resultForOrder,
            getData.lineItems
          );
          hierarchyData.approvalLog.approvalType =
            ApprovalType.PHARMACY_DISCOUNT_APPROVAL;
          if (activeDiscount.planName === "Discretionary Discount") {
            hierarchyData.approvalLog.approvalType =
              ApprovalType.PHARMACY_DISCRETIONARY_APPROVAL;
            hierarchyData.approvalLog["approverInfo"] = {
              ...activeDiscount.approverInfo,
            };
          }
          let heirarchy: any = await ordersService.createApprovallog(
            hierarchyData
          );
          if (
            heirarchy &&
            heirarchy?.data?.approvalHierarchyLog?.message !==
              "no approvals found"
          ) {
            let result = await pharmacyOrdersService.createOrder(
              resultForOrder
            );
            message.success(
              `${heirarchy?.data?.approvalHierarchyLog?.message}`,
              2000
            );
            if (router.query.orderId) {
              router.reload();
            } else {
              router.push(`/pharmacy/orders/create?orderId=${result.orderId}`);
              setTimeout(() => {
                router.reload();
              }, 100); // Delay reload by 100ms (you can adjust this value)
            }
          } else {
            message.error(
              `${heirarchy?.data?.approvalHierarchyLog?.message}`,
              2000
            );
          }
          break;
        }
        case "draft":
          let result = await pharmacyOrdersService.createOrder(resultForOrder);
          message.success("Order Saved as a Draft Successfully.", 2);
          if (router.query.orderId) {
            router.reload();
          } else {
            router.push(`/pharmacy/orders/create?orderId=${result.orderId}`);
            setTimeout(() => {
              router.reload();
            }, 100); // Delay reload by 100ms (you can adjust this value)
          }
          break;
        case "creditbill": {
          let result = await pharmacyOrdersService.createOrder(resultForOrder);
          await pharmacyOrdersService.createCreditBillOrder(result.orderId);
          message.success("Order Created Successfully.", 2);
          router.push("/pharmacy/orders");
          break;
        }
        default:
          break;
      }
    } catch (error: any) {
      message.error(error.message, 5);
      setTimeout(() => {
        router.reload();
      }, 500);
    }
  }

  async function fetchOptions(val: any): Promise<any> {
    if (val && val.length >= 3) {
      let result: any = await referralService.listReferrals(val);
      let resourceDoc: any = await referralService.listDoctors(loggedInUser?.facilityInfo?.facilityId, val);
      let docReferrals = convertResourceDocToReferrals(resourceDoc.data.data);
      let referrals: any = result.data.referrals;
      referrals = [...referrals, ...docReferrals];
      setDoctorsList(referrals);
      if (referrals.length > 0) {
        referrals = referrals.map((item: any) => {
          return { label: item.referralName, value: item.referralDisplayId };
        });
      }
      return [...referrals];
    } else {
      return [];
    }
  }

  async function fetchAgreements(val: any): Promise<any> {
    if (val && val.length > 2) {
      let filter: any = agreements.filter((item: any) =>
        item.label.toLowerCase().includes(val.toLowerCase())
      );
      return [...filter];
    }
    return [...agreements];
  }

  async function cancelDraftOrder() {
    try {
      await compareOrderInfo(activeOrder);
      let payload: any = { ...activeOrder };
      payload.status = MedexOrderStatus.CANCELLED;
      payload.lineItems = payload.lineItems.map((item: any) => {
        let cgstAfterDiscount: number = roundToTwo(
          Number(item.batchInfo.packMrp) *
            item.quantity *
            (Number(item.batchInfo.cgst) / 100)
        );
        let sgstAfterDiscount: number = roundToTwo(
          Number(item.batchInfo.packMrp) *
            item.quantity *
            (Number(item.batchInfo.sgst) / 100)
        );
        if (item.discountInfo.discountType === DiscountType.PERCENTAGE) {
          cgstAfterDiscount = roundToTwo(
            ((Number(item.batchInfo.packMrp) *
              item.quantity *
              Number(item.batchInfo.cgst)) /
              100) *
              ((100 - item.discountInfo.discount) / 100)
          );
          sgstAfterDiscount = roundToTwo(
            ((Number(item.batchInfo.packMrp) *
              item.quantity *
              Number(item.batchInfo.sgst)) /
              100) *
              ((100 - item.discountInfo.discount) / 100)
          );
        } else if (item.discountInfo.discountType === DiscountType.RUPEE) {
          cgstAfterDiscount = roundToTwo(
            (Number(item.batchInfo.packMrp) * item.quantity -
              item.discountInfo.discount) *
              (Number(item.batchInfo.cgst) / 100)
          );
          sgstAfterDiscount = roundToTwo(
            (Number(item.batchInfo.packMrp) * item.quantity -
              item.discountInfo.discount) *
              (Number(item.batchInfo.sgst) / 100)
          );
        }
        return {
          ...item,
          status: MedexOrderStatus.CANCELLED,
          returnedQuantityInfo: [
            {
              taxAmounts: [
                { type: "CGST", amount: cgstAfterDiscount },
                { type: "SGST", amount: sgstAfterDiscount },
              ],
              taxAmount: roundToTwo(
                (Number(item.batchInfo.packMrp) *
                  item.quantity *
                  Number(item.batchInfo.gstPer)) /
                  100
              ),
              taxAfterDiscount: roundToTwo(
                cgstAfterDiscount + sgstAfterDiscount
              ),
              refundQuantity: item.quantity,
              status: "approved",
              refundAmount: roundToTwo(item.totalAfterDiscount),
              raisedBy: loggedInUser.resourceId,
              raisedAt: moment().unix(),
            },
          ],
        };
      });

      for (const lineItem of payload.lineItems) {
        await pharmacyUsersService.returnQtyForItem({
          return_qty: lineItem.quantity,
          return_bill_number: null,
          remarks: "return quantity",
          order_id: activeOrder.orderRefId,
          care_center_id: loggedInUser.decodedTokenInfo.facility.facilityId,
          item_id: lineItem.itemId,
          gst_per: lineItem.batchInfo.gstPer,
          cgst: lineItem.batchInfo.cgst,
          sgst: lineItem.batchInfo.sgst,
          igst: lineItem.batchInfo.igst,
          mrp: lineItem.batchInfo.mrp,
          unit_cost: lineItem.batchInfo.unitCost,
          expiry_date: lineItem.batchInfo.expiryDate,
          batch_no: lineItem.batchInfo.batchNo,
        });
      }
      payload.closedInfo = {
        closedAt: moment().unix(),
        closedBy: loggedInUser.resourceId,
      };

      payload.changelog = [
        ...payload.changelog,
        {
          status: "Cancelled_From_Draft",
          updatedBy: loggedInUser.email,
          emailId: loggedInUser.email,
          updatedAt: moment().unix(),
        },
      ];
      let result: any = await pharmacyOrdersService.updateOrder(
        {
          ...payload,
          metaInfo: {
            ...payload.metaInfo,
            updatedAt: moment().tz("Asia/Kolkata").unix(),
          },
        },
        payload.orderId
      );
      let cancelLead: any = await pharmacyOrdersService.updateLeadStatus(activeOrder.orderId, { status: LeadStatus.CANCELLED });
      if (result) {
        message.success("Order Cancelled Successfully", 2);
        router.push("/pharmacy/orders");
      }
    } catch (error: any) {
      message.error(error.message, 5);
      setTimeout(() => {
        router.reload();
      }, 500);
    }
  }

  function handleRouteChange(item: any) {
    if (item.status === "new") {
      router.push(`/pharmacy/orders/create?orderId=${item.orderId}`);
    } else {
      router.push(`/pharmacy/orders/view/${item.orderId}`);
    }
  }

  function renderDueContent() {
    return (
      <div className="flex flex-col h-40 overflow-auto">
        {pendingDues.map((item: any) => (
          <Button
            key={item.orderId}
            className="flex items-center gap-2 justify-start"
            onClick={() => handleRouteChange(item)}
            type="link"
          >
            {item.orderDisplayId} <ArrowRightIcon width={18} height={18} />
          </Button>
        ))}
      </div>
    );
  }

  function handleAgreementInfo(val: any) {
    setAgreementInfo(val);
    let orderInfo = { ...activeOrder };
    if (val) {
      let findAgreement = agreeementsList.find(
        (item: any) => item.agreementDisplayId === val.value
      );
      orderInfo = {
        ...orderInfo,
        agreementInfo: findAgreement,
        employerInfo: customerInfo?.employerInfo,
        orderType: "pharmacy-sponsor",
      };
      dispatch(addSelectedAgreementInfo(findAgreement));
    } else {
      orderInfo = {
        ...orderInfo,
        agreementInfo: undefined,
        employerInfo: undefined,
        orderType: "pharmacy",
      };
      dispatch(addSelectedAgreementInfo({}));
    }
    dispatch(addActiveOrder(orderInfo));
  }

  function handleSelection(val: any) {
    let orderInfo = { ...activeOrder, orderType: "pharmacy-sponsor" };
    if (val === 1) {
      orderInfo = {
        ...orderInfo,
        agreementInfo: undefined,
        employerInfo: undefined,
        orderType: "pharmacy",
      };
    }
    dispatch(addActiveOrder(orderInfo));
    dispatch(addSelectedAgreementInfo(null));
    setAgreementInfo(null);
    setPrescription(val);
  }

  function handleReferredDoc(value: any) {
    setReferredDoctor(value);
    if (value) {
      dispatch(tagDoctorToOrder(value));
    } else {
      dispatch(tagDoctorToOrder({}));
    }
  }

  function renderHeader(customerInfo: any) {
    function routeToCustomer() {
      router.push(
        `/pharmacy/customers?prismUHID=${customerInfo.appUserDisplayId}`
      );
    }
    return (
      <div>
        <span>Customer Info: {customerInfo?.appUserInfo?.fullName} &nbsp;</span>
        <Button
          className="text-blue-500 font-semibold p-0"
          onClick={() => routeToCustomer()}
          type="text"
        >
          {customerInfo?.appUserDisplayId}
        </Button>
      </div>
    );
  }

  return (
    <>
      {contextHolder}
      <div className="flex flex-col gap-2">
        <div className="flex sticky z-10 bg-white top-0 justify-between items-center border-b-1 border-gray-200 px-4 py-2">
          <Breadcrumb>
            <Breadcrumb.Item key={"home"}>
              <Link href={"/home"}>
                <span className="cursor-pointer">Home</span>
              </Link>
            </Breadcrumb.Item>
            <Breadcrumb.Item key={"pharmacy"}>
              <Link href="/pharmacy/orders">
                <span className="cursor-pointer">Pharmacy Orders</span>
              </Link>
            </Breadcrumb.Item>
            {skeleton ? (
              <Skeleton.Input active className="h-6" size="default" />
            ) : (
              <Breadcrumb.Item key={`create`}>
                <Link
                  href={`${
                    activeOrder?.orderId
                      ? `/pharmacy/orders/create?orderId=${activeOrder?.orderId}`
                      : "/pharmacy/orders/create"
                  } `}
                >
                  <Tooltip title={`${activeOrder?.orderRefId}`}>
                    <span>
                      {activeOrder?.orderId
                        ? `Draft Order [${activeOrder?.orderDisplayId}]`
                        : "New Order"}
                    </span>
                  </Tooltip>
                </Link>
              </Breadcrumb.Item>
            )}
          </Breadcrumb>
          <div className="flex items-center gap-4">
            {pendingDues.length > 0 && (
              <Popover
                placement="bottom"
                open={openPop}
                onOpenChange={(e: boolean) => setOpenPop(e)}
                trigger={"click"}
                title="Due Orders"
                content={renderDueContent}
              >
                <Badge count={pendingDues.length} className="mr-2">
                  <Tooltip placement="right" title="Due Orders">
                    <Button
                      type="text"
                      className="flex items-center justify-center"
                      icon={<BellIcon width={24} height={24} />}
                    ></Button>
                  </Tooltip>
                </Badge>
              </Popover>
            )}
            {skeleton ? (
              <>
                <Skeleton.Button
                  active
                  className="h-8 w-24 rounded-md"
                  size="default"
                />
                <Skeleton.Button
                  active
                  className="h-8 w-24 rounded-md"
                  size="default"
                />
              </>
            ) : (
              <>
                {activeOrder && activeOrder?.status === "new" ? (
                  <>
                    {allowBtns.allowCancel && (
                      <div className="flex items-center gap-1">
                        <Button
                          onClick={() => {
                            setSelection("auditLogInfo");
                            setShowInfoPopup(true);
                          }}
                          type="link"
                        >
                          View Audit Log Info
                        </Button>
                        <Button
                          style={{ height: "36px", borderRadius: "6px" }}
                          onClick={() => cancelDraftOrder()}
                          className="border-none text-white bg-red-500"
                        >
                          Cancel Order
                        </Button>
                      </div>
                    )}
                  </>
                ) : (
                  <Button
                    onClick={() => cancelOrderCreation()}
                    style={{ height: "36px" }}
                    className="rounded-md text-md border-gray-200 font-semibold bg-gray-200 text-black focus:border-white shadow-md"
                  >
                    Cancel
                  </Button>
                )}
                {checkOutBtn ? (
                  <Button
                    className="bg-blue-500 text-white bg-blue-500 border-blue-500 rounded-md font-semibold"
                    disabled={products.length === 0 ? true : disableBtns}
                    style={{ height: "36px" }}
                    onClick={() => {
                      setDisableBtns(true);
                      CreateOrder("discount_approval");
                    }}
                  >
                    Proceed for Approval
                  </Button>
                ) : (
                  <Dropdown.Button
                    menu={menuProps}
                    overlayClassName="shadow-md rounded-md"
                    overlayStyle={{ width: "128px" }}
                    disabled={products.length === 0}
                    onClick={() => CreateOrder("checkout")}
                  >
                    Checkout
                  </Dropdown.Button>
                )}
              </>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 px-4">
          {InputFields.map((inputField: any) => (
            <div
              key={inputField.id}
              className="flex items-center justify-between w-full"
            >
              <label className="flex gap-1" htmlFor={inputField.label}>
                {inputField.title}
                {inputField.required && <span className="text-red-500">*</span>}
              </label>
              {(() => {
                switch (inputField.type) {
                  case "select":
                    return (
                      <>
                        {skeleton ? (
                          <Skeleton.Input
                            active={true}
                            className="w-full border-gray-200 rounded-md"
                            size={"default"}
                          />
                        ) : (
                          <DebounceSelect
                            value={referredDoctor}
                            placeholder={"Search and Select Referral"}
                            debounceTimeout={500}
                            className="w-72"
                            dropdownRender={(menu) => (
                              <>
                                {menu}
                                <Divider style={{ margin: "8px 0" }} />
                                <Space
                                  className="flex justify-center"
                                  style={{ padding: "0 8px 4px" }}
                                >
                                  <Button
                                    className="flex text-white bg-primary-500 border-primary-500 items-center gap-2"
                                    icon={
                                      <PlusCircleIcon width={16} height={16} />
                                    }
                                    onClick={() => setOpenRefDocPop(true)}
                                  >
                                    Add Referral
                                  </Button>
                                </Space>
                              </>
                            )}
                            fetchOptions={fetchOptions}
                            disabled={
                              customerInfo &&
                              Object.keys(customerInfo).length === 0
                            }
                            noFoundContent={"No Referrals Found"}
                            onChange={(newValue) => handleReferredDoc(newValue)}
                            onClear={() => handleReferredDoc(null)}
                          />
                        )}
                      </>
                    );
                  case "input":
                    return (
                      <>
                        {skeleton ? (
                          <Skeleton.Input
                            active={true}
                            className="w-full border-gray-200 rounded-md"
                            size={"default"}
                          />
                        ) : (
                          <Input
                            id={inputField.label}
                            placeholder="Select Customer"
                            disabled={disableUser}
                            value={
                              customerInfo?.appUserInfo?.fullName ||
                              customerInfo?.appUserInfo?.name
                            }
                            allowClear
                            onChange={(e: any) =>
                              handleClearAndChange(e.target.value)
                            }
                            className="w-72 border-gray-200 rounded-md"
                            onClick={() => {
                              Object.keys(customerInfo).length > 0
                                ? console.log("")
                                : setOpenCustomerModal(true);
                            }}
                          />
                        )}
                      </>
                    );
                  case "textarea":
                    return (
                      <>
                        {skeleton ? (
                          <Skeleton.Input
                            active={true}
                            style={{ height: "120px" }}
                            className="xl:w-80 lg:w-60 md:w-60 sm:w-52 rounded-md"
                          />
                        ) : (
                          <TextArea
                            value={template}
                            disabled={disableUser}
                            onChange={(e: any) => setTemplate(e.target.value)}
                            className="xl:w-80 lg:w-60 md:w-60 sm:w-52 rounded-md"
                            placeholder="Enter Invoice Address"
                            autoSize={{ minRows: 3, maxRows: 5 }}
                          />
                        )}
                      </>
                    );
                  case "radio":
                    return (
                      <Radio.Group
                        className="xl:w-80 lg:w-60 md:w-60 sm:w-52 border-gray-200 rounded-md"
                        value={prescription}
                        // onChange={(e: RadioChangeEvent) => setPrescription(2)}
                      >
                        <Radio value={1}>Yes</Radio>
                        <Radio value={2}>No</Radio>
                      </Radio.Group>
                    );
                }
              })()}
            </div>
          ))}
        </div>
        {customerInfo && Object.keys(customerInfo).length > 0 && (
          <>
            <div className="py-2 px-4" id="pharmacy-collapse">
              <Collapse
                defaultActiveKey={["1"]}
                className="shadow-md rounded-md"
              >
                <Panel
                  header={renderHeader(customerInfo)}
                  key="1"
                  className="bg-blue-50"
                >
                  <div className="p-2">
                    <Descriptions className="">
                      <Descriptions.Item label="Customer Name">
                        {customerInfo?.appUserInfo?.fullName}
                      </Descriptions.Item>
                      <Descriptions.Item label="Mobile Number">
                        {customerInfo?.appUserInfo?.mobileNumber}
                      </Descriptions.Item>
                      <Descriptions.Item label="Gender | Age">
                        {`${customerInfo?.appUserInfo?.gender} | ${
                          calculateAgeByDOB(
                            customerInfo?.appUserInfo?.dobInEpoch
                          )
                            ? calculateAgeByDOB(
                                customerInfo?.appUserInfo?.dobInEpoch
                              )
                            : "0"
                        }`}
                      </Descriptions.Item>
                      <Descriptions.Item label="Address">
                        {customerInfo?.appUserInfo?.temporaryAddress?.address ||
                          "--"}
                      </Descriptions.Item>
                      <Descriptions.Item label="Sponsor Info">
                        {customerInfo?.employerInfo?.employerName || "--"}
                      </Descriptions.Item>
                    </Descriptions>
                  </div>
                </Panel>
              </Collapse>
            </div>
          </>
        )}
        <div className="grid grid-cols-2 gap-4 px-4">
          {customerInfo && Object.keys(customerInfo).length > 0 && (
            <>
              {customerInfo?.employerInfo?.employerId && (
                <div className="my-2 flex items-center justify-between w-full">
                  <label htmlFor="orderType" className="">
                    Order Type
                  </label>
                  <Radio.Group
                    id="orderType"
                    disabled={disableAgreement}
                    onChange={(e: RadioChangeEvent) =>
                      handleSelection(e.target.value)
                    }
                    value={prescription}
                  >
                    <Radio value={1}>Retail</Radio>
                    <Radio value={2}>Corporate</Radio>
                  </Radio.Group>
                </div>
              )}
              {prescription === 2 && (
                <div className="flex items-center justify-between w-full">
                  <label htmlFor="agreementInfo">
                    Select Agreement <span className="text-red-500">*</span>
                  </label>
                  <DebounceSelect
                    value={agreementInfo}
                    id="agreementInfo"
                    placeholder={"Search and Select Agreement"}
                    debounceTimeout={500}
                    className="w-72"
                    fetchOptions={fetchAgreements}
                    disabled={disableAgreement}
                    onChange={(newValue) => handleAgreementInfo(newValue)}
                    onClear={() => setAgreementInfo(null)}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <InfoPopUp
        orderInfo={activeOrder}
        showModal={showInfoPopup}
        setShowModal={setShowInfoPopup}
        selection={selection}
        setSelection={setSelection}
      />
      <CustomerModal
        isModalOpen={openCustomerModal}
        setIsModalOpen={setOpenCustomerModal}
        messageApi={messageApi}
      />
      <ReferralDoctorPopUp open={openRefDocPop} setIsOpen={setOpenRefDocPop} />
    </>
  );
};

export default CustomerDataComponent;
