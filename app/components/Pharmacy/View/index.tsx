import { useEffect, useState } from "react";
import Link from "next/link";
import { NextRouter, useRouter } from "next/router";
import {
  Badge,
  Breadcrumb,
  Button,
  Col,
  Divider,
  Drawer,
  message,
  Popover,
  Row,
  Skeleton,
  Statistic,
  Timeline,
  Tooltip,
} from "antd";
import {
  ClockIcon,
  HomeIcon,
  InformationCircleIcon,
  MailIcon,
  PhoneIcon,
  ReceiptRefundIcon,
} from "@heroicons/react/outline";
import moment from "moment";

import PharmacyOrdersService from "../../../services/pharmacyOrders.service";
import checkoutService from "../../../services/checkout.service";
import { TransactionSource } from "../../../models/MedexOrder";
import RupeeIcon from "../../../public/images/rupee.svg";
import {
  formatUnixToDDMMYYYYWithTime,
  roundToTwo,
} from "../../../utilities/commons";
import { PREFERENCE_TYPES } from "../../../constants";
import { useAppSelector } from "../../../redux/hooks";
import ReturnPopUpComponent from "./Return-Pop-Up";
import { RootState } from "../../../redux/store";
import InfoPopUp from "../Cancel/Info-Pop-Up";
import LineItems from "./LineItems";
import ordersService from "../../../services/orders.service";
import CreditNoteModel from "../../Print/CreditNoteModel";
import EachCreditNote from "../../Print/EachCreditNote";
import creditNoteService from "../../../services/creditNote.service";

import "antd/dist/antd.css";
import PrintDropdownAction from "../../../common/Print-Formats/BillInvoice";

const OrderViewComponent = () => {
  const router: NextRouter = useRouter();
  const pharmacyOrdersService = new PharmacyOrdersService();
  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const { activeOrder, activeDiscount } = useAppSelector(
    (state: RootState) => state.pharmacyOrders
  );
  // component variables
  const [orderInfo, setOrderInfo] = useState<any>({});
  const [creditNoteSum, setCreditNoteSum] = useState<number>(0);
  const [creditNoteModelPopup, setCreditNoteModelPopup] =
    useState<boolean>(false);
  const [creditNote, setCreditNote] = useState<any[]>([]);
  const [selfCreditNotes, setSelfCreditNotes] = useState<any[]>([]);
  const [selfCreditNoteModelPopup, setSelfCreditNoteModelPopup] =
    useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [showReturnPopup, setShowReturnPopup] = useState<boolean>(false);
  const [showBtns, setShowBtns] = useState<any>({
    print: false,
    return: false,
    allowPartial: false,
    viewTransactions: false,
    missedTransactions: false,
    refundNotes: false,
  });
  const [isLineItemSelected, setIsLineItemSelected] = useState<boolean>(true);
  const [showInfoPopup, setShowInfoPopup] = useState<boolean>(false);
  const [selection, setSelection] = useState<string>("");
  const [drawer, setDrawer] = useState<any>({ open: false, record: [] });

  useEffect(() => {
    if (Object.keys(activeOrder).length > 0) {
      (async () => {
        let authToken: any = localStorage.getItem("exchangeToken");
        const check = await creditNoteService.creditnoteByOrderId(
          activeOrder.orderId,
          authToken
        );
        let includesSelfCreditNotes = check?.data?.CreditNote.filter((item: any) => item.transactionRequestedMode === "Pharmacy-Credit-Bill");
        let excludedSelfCreditNotes = check?.data?.CreditNote.filter((item: any) => item.transactionRequestedMode !== "Pharmacy-Credit-Bill"); 
        setCreditNote([...excludedSelfCreditNotes ]);
        setSelfCreditNotes([...includesSelfCreditNotes ]);
      })();
      setTimeout(() => {
        setOrderInfo(activeOrder);
        setLoading(false);
      }, 300);
    }
  }, [activeOrder, activeDiscount]);

  useEffect(() => {
    if (getScopes) {
      let pharmacyScopes = getScopes.filter(
        (item: any) =>
          item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
      );
      let ordersEnabled = pharmacyScopes[0].preferenceInfo.pharmacy;
      if (ordersEnabled) {
        setShowBtns((prevState: any) => ({
          ...prevState,
          allowPartial:
            ordersEnabled.createOrder.config.isPharmacyPartialPaymentEnable,
          return: ordersEnabled.cancelOrder.isCancelOrderEnable,
          print: ordersEnabled.createOrder.config.isPharmacyPrintInvoiceEnable,
          viewTransactions:
            ordersEnabled.createOrder.config.isPharmacyViewTransactionEnable,
          missedTransactions:
            ordersEnabled.createOrder.config.isPharmacyViewTransactionEnable,
          refundNotes:
            ordersEnabled.createOrder.config.isPharmacyRefundNotesEnable,
        }));
      }
    }
  }, [getScopes]);

  function renderOrderStatus() {
    return (
      <div>
        {(() => {
          switch (orderInfo.status) {
            case "Discount_Pending":
            case "partial_paid":
              return (
                <Badge
                  color="yellow"
                  text={
                    orderInfo.status === "partial_paid"
                      ? "Partial Paid"
                      : "Discount Approval Pending"
                  }
                  className="border-2 border-yellow-500 px-2 bg-yellow-50 text-yellow-500 rounded-md flex items-center"
                />
              );
            case "Cancellation_In_Progress":
              return (
                <Badge
                  status="warning"
                  text="Return In Progress"
                  className="border-2 border-orange-500 px-2 bg-orange-50 text-orange-500 rounded-md flex items-center"
                />
              );
            case "credit_bill":
              return (
                <Badge
                  color="#a855f7"
                  text={"Self Credit"}
                  className="border-2 border-purple-500 px-2 bg-purple-50 text-purple-500 rounded-md"
                />
              );
            case "closed":
            case "cancelled":
              return (
                <Badge
                  status="error"
                  text="Returned"
                  className="border-2 border-red-500 px-2 bg-red-50 text-red-500 rounded-md flex items-center"
                />
              );
            case "success":
              return (
                <Badge
                  status="success"
                  text="Completed"
                  className="border-2 border-green-500 px-2 bg-green-50 text-green-500 rounded-md flex items-center"
                />
              );
            case "new":
              return (
                <Badge
                  status="processing"
                  text="Draft"
                  className="border-2 border-blue-500 px-2 bg-blue-50 text-blue-500 rounded-md"
                />
              );
            default:
              return (
                <Badge
                  status="default"
                  text="Unknown Status"
                  className="border-2 border-gray-500 px-2 bg-gray-50 text-gray-500 rounded-md"
                />
              );
          }
        })()}
      </div>
    );
  }

  const referDoctorInfo = () => {
    return (
      <div className="flex flex-col justify-start">
        <span className="flex items-center gap-1 ml-2">
          <MailIcon width={20} height={20} />{" "}
          {orderInfo?.referralInfo?.contactInfo?.email === ""
            ? "no-mail@example.com"
            : orderInfo?.referralInfo?.contactInfo?.email}
        </span>
        <span className="flex items-center gap-1 ml-2">
          <PhoneIcon width={20} height={20} />{" "}
          {orderInfo?.referralInfo?.contactInfo?.phoneNumber === "" || orderInfo?.referralInfo?.contactInfo?.phoneNumber === 0
            ? "00000 00000"
            : orderInfo?.referralInfo?.contactInfo?.phoneNumber}
        </span>
        <span className="flex items-center gap-1 ml-2">
          <HomeIcon width={20} height={20} />
          {orderInfo?.referralInfo?.contactInfo?.address === "" || orderInfo?.referralInfo?.contactInfo?.address === null
            ? "Unknown City"
            : orderInfo?.referralInfo?.contactInfo?.address}
        </span>
      </div>
    );
  };

  function generateTotal(products: any): number {
    let count = 0;
    products.forEach((product: any) => {
      count += product.totalAfterDiscount;
    });
    return roundToTwo(Number(count));
  }

  async function checkoutPartialAmount() {
    let orderPayload = {
      updateTime: true
    };
    let updatedTime = await pharmacyOrdersService.updateOrder({ ...orderPayload }, orderInfo.orderId);
    if (updatedTime) {
      let payload: any = {
        clientId: loggedInUser.decodedTokenInfo.azp,
        facilityInfo: loggedInUser.decodedTokenInfo.facility,
        transactionSource: TransactionSource.PHARMACY,
        orderRefId: orderInfo.orderId,
        lineItems: orderInfo.lineItems,
        successCallback: "",
        failureCallback: "",
        webhookUrl: pharmacyOrdersService.successCallback(),
        customerInfo: {
          ...orderInfo?.customerInfo,
        },
        checkoutAmount: generateTotal(orderInfo.lineItems),
        checkoutStatus: "Initiated",
        isAllowPartialPayment: showBtns.allowPartial,
        totalDiscountAmount: 0,
        totalGSTAmount: orderInfo.lineItems.reduce(
          (acc: any, item: any) => acc + Number(item.taxAmount),
          0
        ),
      };
      payload.orderRefId = orderInfo.orderId;
      payload.customerInfo = {
        appUserDisplayId: orderInfo?.customerInfo?.appUserDisplayId,
        customerId: orderInfo?.customerInfo?.appUserId,
        firstName: orderInfo?.customerInfo?.appUserInfo?.firstName,
        lastName: orderInfo?.customerInfo?.appUserInfo?.lastName,
        middleName: orderInfo?.customerInfo?.appUserInfo?.middleName,
        age: orderInfo?.customerInfo?.appUserInfo?.dobInEpoch,
        gender: orderInfo?.customerInfo?.appUserInfo?.gender,
        address: orderInfo?.customerInfo?.appUserInfo?.temporaryAddress
          ? orderInfo?.customerInfo?.appUserInfo?.temporaryAddress
          : orderInfo?.customerInfo?.appUserInfo?.permanentAddress,
        email: orderInfo?.customerInfo?.appUserInfo?.email,
        phoneNumber: orderInfo?.customerInfo?.appUserInfo?.mobileNumber,
      };
      payload.checkoutAmount = payload.checkoutAmount
        ? payload.checkoutAmount * 100
        : payload.totalAmount * 100;
      payload.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/pharmacy/orders/view/${orderInfo.orderId}`;
      payload.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/pharmacy/orders/create?orderId=${orderInfo.orderId}`;
      payload.checkoutId = orderInfo.checkoutId;
      payload.isFromOrders = true;
      let response: any = null;
      let transactionKey: string = '';
      if (orderInfo?.checkoutId) {
        payload.checkoutId = orderInfo?.checkoutId;
        response = await checkoutService.updateCheckOutByCheckoutId(orderInfo?.checkoutId, {checkout: payload });
        if (response?.data?.data?.checkoutId) {
          transactionKey = response?.data?.data?.transactionKey;
        }
      } else {
        let data = { ...payload };
        response = await checkoutService.paymentCheckoutCreate(data);
        if (response?.data?.checkoutId) {
          transactionKey = response?.data?.checkoutId;
        }
      }
      if (response) {
        let updateOrder: any = await pharmacyOrdersService.updateOrder(
          { checkoutId: response?.data?.checkoutId || response?.data?.data?.checkoutId },
          orderInfo.orderId
        );
        if (updateOrder) {
          let link = checkoutService.connectRazorpaygateway(
            response?.data?.checkoutId || response?.data?.data?.checkoutId,
            orderInfo?.customerInfo?.appUserInfo?.mobileNumber,
            orderInfo?.customerInfo?.appUserInfo?.email,
            orderInfo?.customerInfo?.medexUID,
            orderInfo?.customerInfo?.appUserId,
            "pharmacy",
            transactionKey
          );
          router.push(link);
        }
      }
    }
  }

  function validateConditions(type: string): boolean {
    switch (type) {
      case "return":
        switch (orderInfo.status) {
          case "partial_paid":
          case "credit_bill":
          case "success":
            return true;

          case "closed":
          case "cancelled":
            let orderItem: any = { ...orderInfo };
            let count = orderInfo.lineItems.reduce(
              (accm: number, item: any) => accm + item.quantity,
              0
            );
            let returnCount = orderInfo.lineItems.reduce(
              (accm: number, item: any) =>
                accm +
                (item?.returnedQuantityInfo?.reduce(
                  (acc: number, child: any) => acc + child.refundQuantity || 0
                ),
                0),
              0
            );
            return count !== returnCount && orderInfo.amountPaid > 0;
          default:
            return false;
        }
      case "print":
        if (
          orderInfo.status === "success" ||
          orderInfo.status === "partial_paid" ||
          orderInfo.status === "credit_bill" ||
          orderInfo.status === "closed" ||
          (orderInfo.status === "cancelled" && orderInfo.amountPaid > 0) ||
          orderInfo.status === "Cancellation_In_progress"
        ) {
          return true;
        } else {
          return false;
        }
      case "checkout":
        switch (orderInfo.status) {
          case "new":
          case "credit_bill":
          case "partial_paid":
            if (orderInfo.dueAmount > 0) {
              return true;
            }
            return false;
          case "cancelled":
            let check: any = orderInfo.changelog.some(
              (item: any) => item.remarks === "daily Scheduler" || item.status === "Cancelled_From_Draft"
            );
            if (orderInfo.dueAmount - orderInfo.amountPaid > 0 && !check) {
              return true;
            } else {
              return false;
            }
          default:
            return false;
        }
      case "creditNotes":
        if (creditNote.length > 0) {
          if (showBtns.refundNotes) {
            return true;
          } else {
            return false;
          }
        } else {
          return false;
        }
      case "selfCreditNotes":
        if (selfCreditNotes.length > 0) {
          if (showBtns.refundNotes) {
            return true;
          } else {
            return false;
          }
        } else {
          return false;
        }
      case "viewTransactions":
        return showBtns.viewTransactions && !orderInfo?.changelog?.some(
          (item: any) => item.remarks === "daily Scheduler"
        );
      case "missedTransactions":
        return showBtns.missedTransactions && !orderInfo?.changelog?.some(
          (item: any) => item.remarks === "daily Scheduler"
        );
      default:
        return false;
    }
  }

  useEffect(() => {
    (async () => {
      let res: any = await creditNoteService.creditnoteByOrderId(
        orderInfo.orderId
      );
      let creditNotes: any = res.data.CreditNote;
      if (creditNotes && creditNotes.length > 0) {
        let sum = creditNotes.reduce((accm: number, i: any) => {
          if (i.transactionRequestedMode !== "Pharmacy-Credit-Bill" && i.status !== 'cancel_without_refund') {
            return accm + i.creditAmount;
          }
          return accm;
        }, 0);        
        setCreditNoteSum(roundToTwo(sum));
      }
    })();
  }, [orderInfo.orderId]);

  function generateRefundAmount(amtType: string) {
    if (amtType === "remaining") {
      // debugger
      return roundToTwo(orderInfo?.totalAfterDiscount - orderInfo?.amountPaid);
      // if (
      //   orderInfo.dueAmount !== 0 ||
      //   orderInfo.amountPaid !== orderInfo.totalAfterDiscount
      // ) {
      // } else {
      //   return roundToTwo(orderInfo.dueAmount);
      // }
    } else {
      return creditNoteSum;
    }
  }

  const getCheckoutTransactionsByCheckoutId = async () => {
    setLoading(true);
    const getAllTransactions: any = await ordersService.getPaymentsByCheckoutId(
      orderInfo?.checkoutId
    );
    if (getAllTransactions?.data?.medexOrder?.transactions?.length > 0) {
      const missedTrans =
        getAllTransactions?.data?.medexOrder?.transactions?.filter(
          (trans: any) =>
            !orderInfo?.payments?.some(
              (pays: any) => pays?.paymentDisplayId === trans?.paymentDisplayId
            )
        );
      if (missedTrans?.length > 0) {
        try {
          await ordersService.getOrdersWebhookForMissedTransactions(
            orderInfo?.checkoutId,
            orderInfo?.facilityInfo?.facilityId
          );

          message.success("Updated Successfully", 2);
        } catch (error: any) {}
        router.reload();
      } else {
        message.error("There is no missed transaction yet.", 2);
        setLoading(false);
        return;
      }
    } else {
      message.warning("No records found...! ", 2);
      setLoading(false);
      return;
    }
    setLoading(false);
  };

  async function routeToCreateOrderPage() {
    router.push(`/pharmacy/orders/create?customer=${activeOrder?.customerInfo?.appUserDisplayId}`)
  }

  async function handleApprovalTracker() {
    let result: any = await ordersService.getApprovalLog(orderInfo.orderId);
    let approvals = result?.data?.approvalList;
    let timeline: any[] = [];
    if (approvals) {
      timeline = [
        {
          color: "blue",
          dot: null,
          label: formatUnixToDDMMYYYYWithTime(approvals.metaInfo.createdAt),
          value: "Approval Requested",
        },
      ];
      approvals.changeLog.map((item: any) => {
        let obj = {};
        if (item.status === "Approved") {
          obj = {
            color: "green",
            dot: null,
            label: formatUnixToDDMMYYYYWithTime(item.updatedAt),
            value: `${item.name} (${item.role}) - Approved.`,
          };
        } else if (item.status === "Rejected") {
          obj = {
            color: "red",
            dot: null,
            label: formatUnixToDDMMYYYYWithTime(item.updatedAt),
            value: `${item.name} (${item.role}) - Rejected with Remarks as ${item.remarks}.`,
          };
        } else {
          obj = {
            color: "blue",
            dot: <ClockIcon width={16} height={16} />,
            label: formatUnixToDDMMYYYYWithTime(
              item.updatedAt || moment().unix()
            ),
            value: `Pending Action - ${item.name} (${item.role}).`,
          };
        }
        timeline.push(obj);
      });
    }
    setDrawer({ open: true, record: timeline });
  }

  function onDrawerClose() {
    setDrawer({ open: false, record: [] });
  }

  function renderBillType(val: any) {
    if (val.includes("sponsor")) {
      return (
        <Badge
          className="bg-blue-50 border-2 px-2 rounded-md border-blue-500"
          color="blue"
          text="Corporate"
        />
      );
    }

    return (
      <Badge
        className="bg-green-50 border-2 px-2 rounded-md border-green-500"
        color="green"
        text="Retail"
      />
    );
  }

  function routerToUserPage(customerInfo: any) {
    router.push(`/pharmacy/customers?prismUHID=${customerInfo.appUserDisplayId}`);
  }

  return (
    <>
      <ReturnPopUpComponent
        orderInfo={orderInfo}
        showReturnPopup={showReturnPopup}
        setShowReturnPopup={setShowReturnPopup}
      />
      <CreditNoteModel
        title="AddItem"
        onClose={() => setCreditNoteModelPopup(false)}
        show={creditNoteModelPopup}
      >
        <EachCreditNote creditNote={creditNote} />
      </CreditNoteModel>
      <CreditNoteModel
        title="AddItem"
        onClose={() => setSelfCreditNoteModelPopup(false)}
        show={selfCreditNoteModelPopup}
      >
        <EachCreditNote creditNote={selfCreditNotes} />
      </CreditNoteModel>
      <InfoPopUp
        orderInfo={orderInfo}
        showModal={showInfoPopup}
        setShowModal={setShowInfoPopup}
        selection={selection}
        setSelection={setSelection}
      />
      <div
        className="bg-background p-4"
        style={{ height: "calc(100vh - 50px)" }}
      >
        <div className="shadow-md h-full rounded-md bg-white flex flex-col">
          <div className="header flex-shrink-0 flex justify-between px-4 py-2 border-b-1 items-center">
            <div className="flex items-center gap-4">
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
                {loading ? (
                  <Skeleton.Button active size="default" />
                ) : (
                  <Breadcrumb.Item key={`${orderInfo?.orderDisplayId}`}>
                    <Link href={`/pharmacy/orders/view/${orderInfo?.orderId}`}>
                    <Tooltip title={orderInfo?.orderRefId}>
                      <span>{orderInfo?.orderBillId || orderInfo?.orderDisplayId}</span>
                    </Tooltip>
                    </Link>
                  </Breadcrumb.Item>
                )}
              </Breadcrumb>
              {loading ? (
                <Skeleton.Button active size="default" />
              ) : (
                <>{renderOrderStatus()}</>
              )}
              {loading ? (
                <Skeleton.Button active size="default" />
              ) : (
                <>{renderBillType(orderInfo.orderType)}</>
              )}
            </div>
            <div className="flex gap-2">
              <Button onClick={() => routeToCreateOrderPage()} className="rounded-md text-white bg-green-500 border-green-500 font-semibold" style={{height: "36px" }}>Create New Bill</Button>
              {validateConditions("checkout") && (
                <Button
                  onClick={() => checkoutPartialAmount()}
                  style={{ height: "36px" }}
                  className="bg-[#00897B] border-[#00897B] text-md text-white font-bold rounded-md shadow-md"
                >
                  Checkout
                </Button>
              )}
              {validateConditions("creditNotes") && (
                <Button
                  style={{ height: "36px" }}
                  onClick={() => setCreditNoteModelPopup(true)}
                  className="bg-purple-500 rounded-md border-purple-500 text-white font-semibold"
                >
                  Returns Print
                </Button>
              )}
              {validateConditions("selfCreditNotes") && (
                <Button
                  style={{ height: "36px" }}
                  onClick={() => setSelfCreditNoteModelPopup(true)}
                  className="bg-purple-500 rounded-md border-purple-500 text-white font-semibold"
                >
                  Self Credit Print
                </Button>
              )}
              {showBtns.return && (
                <>
                  {validateConditions("return") && (
                    <Button
                      onClick={() => setShowReturnPopup(true)}
                      disabled={isLineItemSelected}
                      className={`flex items-center gap-2 rounded-md bg-red-500 font-semibold border-red-500 text-white ${
                        isLineItemSelected && "opacity-50"
                      }`}
                      style={{ height: "36px" }}
                      icon={<ReceiptRefundIcon width={20} height={20} />}
                    >
                      Return
                    </Button>
                  )}
                </>
              )}
              {showBtns.print && (
                <>
                  {validateConditions("print") && (
                    <PrintDropdownAction printText={"Sale Print"} orderInfo={orderInfo} />
                  )}
                </>
              )}
            </div>
          </div>
          <div className="flex-grow overflow-auto">
            <div className="p-4 customer-info">
              <div className="pb-2 flex items-center justify-between">
                {loading ? (
                  <Skeleton.Input active className="h-6" />
                ) : (
                  <div className="text-gray-500 font-semibold">
                    Visited On:{" "}
                    <span className="text-gray-900 font-normal">
                      {formatUnixToDDMMYYYYWithTime(
                        orderInfo?.openInfo?.openedAt
                      )}
                    </span>
                  </div>
                )}
                <div className="flex items-center">
                  {(orderInfo?.cancelInfo &&
                    Object.keys(orderInfo?.cancelInfo).length > 0 )&& !orderInfo?.changelog.some(
                      (item: any) => item.remarks === "daily Scheduler"
                    ) && (
                      <Button
                        onClick={() => {
                          setSelection("cancelInfo");
                          setShowInfoPopup(true);
                        }}
                        type="link"
                      >
                        View Return Details
                      </Button>
                    )}
                  <Button
                    onClick={() => {
                      setSelection("logInfo");
                      setShowInfoPopup(true);
                    }}
                    type="link"
                  >
                    View Log Info
                  </Button>
                  <Button
                    onClick={() => {
                      setSelection("auditLogInfo");
                      setShowInfoPopup(true);
                    }}
                    type="link"
                  >
                    View Audit Log Info
                  </Button>
                </div>
              </div>
              <div className="flex justify-between bg-blue-50 shadow-md rounded-md p-2">
                <div className="flex text-md text-gray-600 font-normal flex-col">
                  Customer:
                  {loading ? (
                    <Skeleton.Input active />
                  ) : (
                    <span className="ml-2 text-base font-semibold text-gray-900">
                      {orderInfo?.customerInfo?.appUserInfo?.fullName ||
                        orderInfo?.customerInfo?.name}
                    </span>
                  )}
                </div>
                <div className="flex text-md text-gray-600 font-normal flex-col">
                  Customer UHID:
                  {loading ? (
                    <Skeleton.Input active />
                  ) : (
                    <Button onClick={() => routerToUserPage(orderInfo?.customerInfo)} type="link" style={{ textDecoration: 'underline' }} className="m-0 ml-2 p-0 text-md font-semibold text-blue-600 underline">
                      {orderInfo?.customerInfo?.appUserDisplayId ||
                        "--"}
                    </Button>
                  )}
                </div>
                <div className="flex flex-col text-md text-gray-600 font-normal">
                  Contact Info:
                  <span className="ml-2 text-base font-semibold text-gray-900">
                    {loading ? (
                      <Skeleton.Input active />
                    ) : (
                      orderInfo?.customerInfo?.appUserInfo?.mobileNumber ||
                      orderInfo?.customerInfo?.phoneNumber
                    )}
                  </span>
                </div>
                {orderInfo?.referralInfo &&
                  Object.keys(orderInfo?.referralInfo).length > 0 && (
                    <div className="flex flex-col text-md text-gray-600 font-normal">
                      Referral Info:
                      <div className="flex items-center gap-1">
                        <span className="ml-2 text-base font-semibold text-gray-900">
                          {loading ? (
                            <Skeleton.Input active />
                          ) : (
                            orderInfo?.referralInfo?.referralName
                          )}
                        </span>
                        <Popover title="Doctor Info" content={referDoctorInfo}>
                          <Button
                            type="text"
                            className="flex justify-center items-center"
                            icon={
                              <InformationCircleIcon width={20} height={20} />
                            }
                          ></Button>
                        </Popover>
                      </div>
                    </div>
                  )}
              </div>
            </div>
            <div className="line-items mb-4">
              <LineItems
                loading={loading}
                lineItems={orderInfo?.lineItems}
                setIsLineItemSelected={setIsLineItemSelected}
              />
            </div>
            {activeDiscount && Object.keys(activeDiscount).length > 0 && (
              <div className="text-base bg-violet-50 shadow-md mx-4 p-2 rounded-md">
                <div>Discount Info:</div>
                <div className="flex justify-between mt-1">
                  <div className="text-gray-600">
                    Name:{" "}
                    <span className="text-gray-900">
                      {activeDiscount.planName}
                    </span>
                  </div>
                  <div className="text-gray-600">
                    Status:{" "}
                    <span className="text-gray-900">
                      {activeDiscount.discountStatus === "Approved"
                        ? "Discount Approved"
                        : activeDiscount.discountStatus === "Discount_Rejected"
                        ? "Approval Rejected"
                        : "Approval Pending"}
                    </span>
                  </div>
                </div>
              </div>
            )}
            <div className="flex justify-end mt-4 mr-4">
              {orderInfo.status !== "new" &&
                orderInfo.status !== "credit_bill" && (
                  <div className="flex items-center gap-2">
                    {validateConditions("viewTransactions") && (
                      <Button
                        onClick={() => {
                          setSelection("transactions");
                          setShowInfoPopup(true);
                        }}
                        className="flex items-center text-white font-semibold justify-center bg-blue-500 border-blue-500 rounded-md"
                      >
                        View Transactions
                      </Button>
                    )}
                    {validateConditions("missedTransactions") && (
                      <Button
                        onClick={() => getCheckoutTransactionsByCheckoutId()}
                        className="flex items-center text-white font-semibold justify-center bg-red-500 border-red-500 rounded-md"
                      >
                        Get Missed Transactions
                      </Button>
                    )}
                    <Button
                      className="flex justify-center items-center font-semibold bg-green-500 border-green-500 rounded-md text-white"
                      onClick={() => handleApprovalTracker()}
                    >
                      Track Approvals
                    </Button>
                  </div>
                )}
            </div>
            <Row
              className="p-4 gap-4"
              gutter={[0, 0]}
              justify="end"
              align="middle"
            >
              <Col style={{ textAlign: "right" }}>
                {loading ? (
                  <Skeleton.Button active />
                ) : (
                  <Statistic
                    prefix={<RupeeIcon width={16} height={16} />}
                    title="Total Amount"
                    value={roundToTwo(orderInfo?.totalAmount)}
                    precision={2}
                  />
                )}
              </Col>
              <Divider className="h-16 bg-gray-200" type="vertical" />
              <Col style={{ textAlign: "right" }}>
                {loading ? (
                  <Skeleton.Button active />
                ) : (
                  <Statistic
                    prefix={<RupeeIcon width={16} height={16} />}
                    title="Discount Amount"
                    precision={2}
                    value={
                      roundToTwo(orderInfo?.totalAmount - orderInfo?.totalAfterDiscount)
                    }
                  />
                )}
              </Col>
              <Divider className="h-16 bg-gray-200" type="vertical" />
              <Col style={{ textAlign: "right" }}>
                {loading ? (
                  <Skeleton.Button active />
                ) : (
                  <Statistic
                    prefix={<RupeeIcon width={16} height={16} />}
                    title="Tax Amount"
                    value={orderInfo?.taxAfterDiscount}
                    precision={2}
                  />
                )}
              </Col>
              <Divider className="h-16 bg-gray-200" type="vertical" />
              <Col style={{ textAlign: "right" }}>
                {loading ? (
                  <Skeleton.Button active />
                ) : (
                  <Statistic
                    prefix={<RupeeIcon width={16} height={16} />}
                    title="Amount To Pay"
                    value={orderInfo?.totalAfterDiscount}
                    precision={2}
                  />
                )}
              </Col>
              {orderInfo?.isRoundOffEnabled && <><Divider className="h-16 bg-gray-200" type="vertical" />
              <Col style={{ textAlign: "right" }}>
                {loading ? (
                  <Skeleton.Button active />
                ) : (
                  <Statistic
                    prefix={<RupeeIcon width={16} height={16} />}
                    title="Rounded Off Amount"
                    value={orderInfo?.roundOffAmount}
                    precision={2}
                  />
                )}
              </Col></>}
              <Divider className="h-16 bg-gray-200" type="vertical" />
              <Col style={{ textAlign: "right" }}>
                {loading ? (
                  <Skeleton.Button active />
                ) : (
                  <div className="flex flex-col items-end gap-2">
                    <Statistic
                      prefix={<RupeeIcon width={16} height={16} />}
                      title="Amount Paid"
                      value={orderInfo?.amountPaid}
                      precision={2}
                    />
                  </div>
                )}
              </Col>
              {((orderInfo.status === "partial_paid" && orderInfo.dueAmount > 0) || orderInfo?.status === "credit_bill") && (
                <>
                  <Divider className="h-16 bg-gray-200" type="vertical" />
                  <Col style={{ textAlign: "right" }}>
                    {loading ? (
                      <Skeleton.Button active />
                    ) : (
                      <Statistic
                        prefix={<RupeeIcon width={16} height={16} />}
                        title="Due Amount"
                        value={generateRefundAmount("remaining")}
                        precision={2}
                      />
                    )}
                  </Col>
                </>
              )}
              {creditNoteSum > 0.00 && (
                <>
                  <Divider className="h-16 bg-gray-200" type="vertical" />
                  <Col style={{ textAlign: "right" }}>
                    {loading ? (
                      <Skeleton.Button active />
                    ) : (
                      <Statistic
                        title="Return Amount"
                        prefix={<RupeeIcon width={16} height={16} />}
                        value={generateRefundAmount("refund")}
                        precision={2}
                      />
                    )}
                  </Col>
                </>
              )}
            </Row>
          </div>
        </div>
      </div>
      <Drawer
        title="Approvals Tracker"
        width={500}
        closable={true}
        onClose={(e) => onDrawerClose()}
        open={drawer.open}
      >
        {drawer.record.length > 0 ? (
          <Timeline className="w-full" mode="left">
            {drawer.record.map((item: any) => (
              <Timeline.Item
                className="w-full"
                dot={item.dot}
                color={item.color}
                label={item.label}
              >
                {item.value}
              </Timeline.Item>
            ))}
          </Timeline>
        ) : (
          <div className="flex flex-col items-center justify-center my-4">
            <img
              src="/icons/emptystate.svg"
              alt="Empty Icon"
              width={100}
              height={100}
            />
            <span className="font-semibold mt-2 text-gray-900">
              No Approvals Found.
            </span>
          </div>
        )}
      </Drawer>
    </>
  );
};

export default OrderViewComponent;
