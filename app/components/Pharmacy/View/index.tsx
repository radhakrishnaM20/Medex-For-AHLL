import { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import { Badge, Button, Popover, Tooltip } from "antd";
import {
  ArrowLeftIcon,
  HomeIcon,
  InformationCircleIcon,
  MailIcon,
  PhoneIcon,
  PrinterIcon,
  ReceiptRefundIcon,
} from "@heroicons/react/outline";

import PharmacyOrdersService from "../../../services/pharmacyOrders.service";
import { addActiveOrder } from "../../../redux/slices/pharmacyorders";
import RupeeIcon from "../../../public/images/rupee.svg";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import { AppDispatch, RootState } from "../../../redux/store";
import ReturnPopUpComponent from "./Return-Pop-Up";
import LineItems from "./LineItems";

import "antd/dist/antd.css";
import { PharmacyOrdersObject } from "../../../types";
import { TransactionSource } from "../../../models/MedexOrder";
import checkoutService from "../../../services/checkout.service";

type OrderViewProps = {
  orderId: string;
};

const OrderViewComponent = (props: OrderViewProps) => {
  const { orderId } = props;
  const router: NextRouter = useRouter();
  const pharmacyOrdersService = new PharmacyOrdersService();
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  const { decodedTokenInfo } = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [orderInfo, setOrderInfo] = useState<any>({});
  const [showReturnPopup, setShowReturnPopup] = useState<boolean>(false);
  const [isLineItemSelected, setIsLineItemSelected] = useState<boolean>(true);

  useEffect(() => {
    (async () => {
      let result: any = await pharmacyOrdersService.getOrders({
        orderId: orderId,
      });
      dispatch(addActiveOrder(result));
      setOrderInfo(result);
    })();
  }, [orderId]);

  function renderOrderStatus() {
    return (
      <div>
        {(() => {
          switch (orderInfo.status) {
            case "partial":
              return (
                <Badge
                  status="warning"
                  text="Partial Paid"
                  className="border-2 border-orange-500 px-2 bg-orange-50 text-orange-500 rounded-md"
                />
              );
            case "cancelled":
              return (
                <Badge
                  status="error"
                  text="Returned"
                  className="border-2 border-red-500 px-2 bg-red-50 text-red-500 rounded-md"
                />
              );
            case "success":
              return (
                <Badge
                  status="success"
                  text="Success"
                  className="border-2 border-green-500 px-2 bg-green-50 text-green-500 rounded-md"
                />
              );
            case "new":
              return (
                <Badge
                  status="processing"
                  text="Pending"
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
          {orderInfo?.referralInfo?.contactInfo?.phoneNumber === ""
            ? "00000 00000"
            : orderInfo?.referralInfo?.contactInfo?.phoneNumber}
        </span>
        <span className="flex items-center gap-1 ml-2">
          <HomeIcon width={20} height={20} />
          {orderInfo?.referralInfo?.contactInfo?.address === null
            ? "Unknown City"
            : orderInfo?.referralInfo?.contactInfo?.address}
        </span>
      </div>
    );
  };

  async function checkoutPartialAmount() {
    let payload: PharmacyOrdersObject = {
      clientId: "",
      facilityInfo: decodedTokenInfo.facility,
      transactionSource: TransactionSource.PHARMACY,
      orderRefId: orderInfo.orderId,
      lineItems: orderInfo.lineItems,
      successCallback: "",
      failureCallback: "",
      webhookUrl: pharmacyOrdersService.successCallback(),
      customerInfo: {
        customerId: orderInfo.customerInfo.phUserId,
        name: orderInfo.customerInfo.name,
        phoneNumber: orderInfo.customerInfo.phoneNumber,
        userInfo: orderInfo.customerInfo.userInfo,
      },
      checkoutAmount: Number((orderInfo?.totalAmount - orderInfo?.amountPaid).toFixed(2)),
      checkoutStatus: "Initiated",
      isAllowPartialPayment: true,
      totalDiscountAmount: 0,
      totalGSTAmount: 0,
    };
    payload.customerInfo = {
      appUserDisplayId: orderInfo.customerInfo.customerId,
      fullName: orderInfo.customerInfo.name,
      customerId: orderInfo.customerInfo.customerId,
      firstName: orderInfo.customerInfo.userInfo.firstName,
      middleName: "",
      lastName: orderInfo.customerInfo.userInfo.lastName,
      email: "",
      age: 0,
      gender: "",
      address: "",
      phoneNumber: orderInfo.customerInfo?.phoneNumber,
    };
    payload.checkoutAmount = payload.checkoutAmount * 100;
    payload.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/pharmacy/orders/view/${orderInfo.orderId}`;
    payload.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/pharmacy/orders/view/${orderInfo.orderId}`;
    let response: any = await checkoutService.paymentCheckoutCreate(payload);
    if (response) {
      let updateOrder: any = await pharmacyOrdersService.updateOrder({ checkoutId: response?.data?.checkoutId }, orderInfo.orderId);
      if (updateOrder) {
        let link = await checkoutService.connectRazorpaygateway(
          response?.data?.checkoutId,
          orderInfo.customerInfo?.phoneNumber,
          orderInfo.customerInfo?.userInfo?.email,
          orderInfo.customerInfo?.phUserId,
          orderInfo.customerInfo?.appUserId,
          "pharmacy"
        );
        router.push(link);
      }
    }
  };

  return (
    <>
      <ReturnPopUpComponent
        showReturnPopup={showReturnPopup}
        setShowReturnPopup={setShowReturnPopup}
      />
      <div
        className="bg-background p-4"
        style={{ height: "calc(100vh - 50px)" }}
      >
        <div className="shadow-md h-full rounded-md bg-white">
          <div className="header flex justify-between p-4 border-b-1 items-center">
            <div className="flex items-center">
              <Tooltip title="Go To Pharmacy Orders" placement="bottom">
                <Button
                  onClick={() => router.push("/pharmacy/orders")}
                  type="text"
                  icon={<ArrowLeftIcon width={20} height={20} />}
                ></Button>
              </Tooltip>
              <div  className="text-green-700 flex gap-2 items-center font-bold text-xl">
                {orderInfo?.orderDisplayId}
                {renderOrderStatus()}
              </div>
            </div>
            <div className="flex gap-2">
              { orderInfo.status === "partial" && <Button onClick={() => checkoutPartialAmount()} style={{ height: "40px" }} className="bg-[#00897B] border-[#00897B] text-md text-white font-bold rounded-md shadow-md">Checkout</Button>}
              <Button
                onClick={() => setShowReturnPopup(true)}
                disabled={isLineItemSelected}
                className={`flex items-center gap-2 rounded-md bg-red-500 font-semibold text-white ${isLineItemSelected && "opacity-50"}`}
                style={{ height: "40px" }}
                icon={<ReceiptRefundIcon width={20} height={20} />}
              >
                Return
              </Button>
              <Button
                className="flex items-center gap-2 rounded-md bg-blue-500 font-semibold text-white"
                style={{ height: "40px" }}
                icon={<PrinterIcon width={20} height={20} />}
              >
                Print
              </Button>
            </div>
          </div>
          <div className="p-4 customer-info">
            <div className="text-lg text-gray-900 flex justify-between bg-[#B8CFB5] rounded-md p-2 font-bold">
              <div className="flex flex-col">
                Customer:
                <span className="ml-2">{orderInfo?.customerInfo?.name}</span>
              </div>
              <div className="flex flex-col">
                Contact Info:
                <span className="ml-2">
                  {orderInfo?.customerInfo?.phoneNumber}
                </span>
              </div>
              {orderInfo?.referralInfo &&
                Object.keys(orderInfo?.referralInfo).length > 0 && (
                  <div className="flex flex-col">
                    Referral Info:
                    <div className="flex items-center gap-1">
                      <span className="ml-2">
                        {orderInfo?.referralInfo?.referralName}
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
          <div className="line-items">
            <LineItems
              lineItems={orderInfo?.lineItems}
              setIsLineItemSelected={setIsLineItemSelected}
            />
          </div>
          <div className="total-amount flex flex-col items-end float-right m-4">
            <span className="grid grid-cols-2 gap-1 text-lg">
              Total:{" "}
              <span className="flex items-center justify-end ml-2">
                <RupeeIcon width={16} height={16} />
                {orderInfo?.totalAmount}
              </span>
            </span>
            <span className="grid grid-cols-2 gap-1 text-lg">
              Amount Paid:{" "}
              <span className="flex items-center justify-end ml-2">
                <RupeeIcon width={16} height={16} />
                {orderInfo?.amountPaid}
              </span>
            </span>
            <span className="grid grid-cols-2 gap-1 text-lg">
              Remaining Amount:{" "}
              <span className="flex items-center justify-end ml-2">
                <RupeeIcon width={16} height={16} />
              {(orderInfo?.totalAmount - orderInfo?.amountPaid).toFixed(2)}
              </span>
            </span>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderViewComponent;

