import { useEffect, useState } from "react";
import Link from "next/link";
import { NextRouter, useRouter } from "next/router";
import { Badge, Breadcrumb, Button, Col, Divider, Popover, Row, Skeleton, Statistic } from "antd";
import { ArrowNarrowLeftIcon, HomeIcon, InformationCircleIcon, MailIcon, PhoneIcon, PrinterIcon, ReceiptRefundIcon } from "@heroicons/react/outline";

import PharmacyOrdersService from "../../../services/pharmacyOrders.service";
import {  useAppSelector } from "../../../redux/hooks";
import checkoutService from "../../../services/checkout.service";
import { MedexOrderStatus, TransactionSource } from "../../../models/MedexOrder";
import RupeeIcon from "../../../public/images/rupee.svg";
import { PharmacyOrdersObject } from "../../../types";
import ReturnPopUpComponent from "./Return-Pop-Up";
import { RootState } from "../../../redux/store";
import LineItems from "./LineItems";

import "antd/dist/antd.css";

const OrderViewComponent = () => {
  const router: NextRouter = useRouter();
  const pharmacyOrdersService = new PharmacyOrdersService();
  // state variables
  const { decodedTokenInfo } = useAppSelector((state: RootState) => state.loggedInUserInfo);
  const { activeOrder, activeDiscount } = useAppSelector((state: RootState) => state.pharmacyOrders);
  // component variables
  const [orderInfo, setOrderInfo] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [showReturnPopup, setShowReturnPopup] = useState<boolean>(false);
  const [isLineItemSelected, setIsLineItemSelected] = useState<boolean>(true);

  useEffect(() => {
    console.log(activeDiscount);
      if (Object.keys(activeOrder).length > 0) {
        setTimeout(() => {
          setOrderInfo(activeOrder);
          setLoading(false);
        },300)
      }
  }, [activeOrder, activeDiscount]);

  function renderOrderStatus() {
    return (
      <div>
        {(() => {
          switch (orderInfo.status) {
            case "Discount_Pending":
            case "partial":
              return (
                <Badge
                  color="yellow"
                  text={ orderInfo.status === "partial" ? "Partial Paid" : "Discount Approval Pending"}
                  className="border-2 border-yellow-500 px-2 bg-yellow-50 text-yellow-500 rounded-md"
                />
              );
              case "Cancellation_In_Progress":
            return (
              <Badge
                status="warning"
                text="Cancellation In Progress"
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
      checkoutAmount: Number(
        (orderInfo?.totalAmount - orderInfo?.amountPaid).toFixed(2)
      ),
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
      let updateOrder: any = await pharmacyOrdersService.updateOrder(
        { checkoutId: response?.data?.checkoutId },
        orderInfo.orderId
      );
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
  }

  return (
    <>
      <ReturnPopUpComponent
        orderInfo={orderInfo}
        showReturnPopup={showReturnPopup}
        setShowReturnPopup={setShowReturnPopup}
      />
      <div
        className="bg-background p-4"
        style={{ height: "calc(100vh - 50px)" }}
      >
        <div className="shadow-md h-full rounded-md bg-white">
          <div className="header flex justify-between p-4 border-b-1 items-center">
            <div className="flex items-center gap-4">
              <Breadcrumb>
                <Breadcrumb.Item key={"home"}><Link href={"/home"}><span className="cursor-pointer">Home</span></Link></Breadcrumb.Item>
                <Breadcrumb.Item key={"pharmacy"} ><Link href="/pharmacy/orders"><span className="cursor-pointer">Pharmacy Orders</span></Link></Breadcrumb.Item>
                { loading ? <Skeleton.Button active size="default"  /> : <Breadcrumb.Item key={`${orderInfo?.orderDisplayId}`}><Link href={`/pharmacy/orders/view/${orderInfo?.orderId}`}><span>{orderInfo?.orderDisplayId}</span></Link></Breadcrumb.Item>}
              </Breadcrumb>
              {loading ? <Skeleton.Button active size="default" /> : <>{renderOrderStatus()}</>}
            </div>
            <div className="flex gap-2">
              {
                orderInfo.status === "Cancellation_In_Progress" && <Button
                onClick={() => checkoutPartialAmount()}
                icon={<ArrowNarrowLeftIcon width={20} height={20} />}
                style={{ height: "36px" }}
                className="bg-[#00897B] border-[#00897B] flex items-center gap-2 text-md text-white font-bold rounded-md shadow-md"
              >
                Reset
              </Button>
              }
              {(orderInfo.status === MedexOrderStatus.NEW || orderInfo.status === "partial") && (
                <Button
                  onClick={() => checkoutPartialAmount()}
                  style={{ height: "36px" }}
                  className="bg-[#00897B] border-[#00897B] text-md text-white font-bold rounded-md shadow-md"
                >
                  Checkout
                </Button>
              )}
              { (orderInfo.status === "success" || orderInfo.status === "partial") && <Button
                onClick={() => setShowReturnPopup(true)}
                disabled={isLineItemSelected}
                className={`flex items-center gap-2 rounded-md bg-red-500 font-semibold border-red-500 text-white ${
                  isLineItemSelected && "opacity-50"
                }`}
                style={{ height: "36px" }}
                icon={<ReceiptRefundIcon width={20} height={20} />}
              >
                Return
              </Button>}
              { orderInfo.status !== "cancelled" && <Button
                className="flex items-center gap-2 rounded-md bg-blue-500 font-semibold text-white"
                style={{ height: "36px" }}
                icon={<PrinterIcon width={20} height={20} />}
              >
                Print
              </Button>}
            </div>
          </div>
          <div className="p-4 customer-info">
            <div className="text-lg text-gray-900 flex justify-between bg-[#B8CFB5] rounded-md p-2 font-bold">
              <div className="flex flex-col">
                Customer:
                {loading ? <Skeleton.Input active /> : <span className="ml-2">{orderInfo?.customerInfo?.name}</span>}
              </div>
              <div className="flex flex-col">
                Contact Info:
                <span className="ml-2">
                  { loading ? <Skeleton.Input active /> : orderInfo?.customerInfo?.phoneNumber}
                </span>
              </div>
              {orderInfo?.referralInfo &&
                Object.keys(orderInfo?.referralInfo).length > 0 && (
                  <div className="flex flex-col">
                    Referral Info:
                    <div className="flex items-center gap-1">
                      <span className="ml-2">
                        {loading ? <Skeleton.Input active /> : orderInfo?.referralInfo?.referralName}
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
          {
            (activeDiscount && Object.keys(activeDiscount).length > 0) && 
            <div className="text-base bg-background mx-4 p-2 rounded-md">
              <div>Discount Info:</div>
              <div className="flex justify-between mt-1">
              <div className="text-gray-600">Name: <span className="text-gray-900">{activeDiscount.planName}</span></div>
              <div className="text-gray-600">Status: <span className="text-gray-900">{activeDiscount.discountStatus === "Approved" ? "Discount Approved" : "Approval Pending"}</span></div>
              </div>
            </div>
          }
          <Row className="p-4 gap-4" gutter={[16, 0]} justify="end" align="middle">
            <Col style={{ textAlign: 'right' }}>
              { loading ? <Skeleton.Button active /> : <Statistic prefix={<RupeeIcon width={16} height={16} />} title="Total Amount" value={orderInfo?.totalAmount} precision={2} />}
            </Col>
            <Divider className="h-16 bg-gray-200" type="vertical" />
            <Col style={{ textAlign: 'right' }}>
              { loading ? <Skeleton.Button active /> : <Statistic prefix={<RupeeIcon width={16} height={16} />} title="Total After Discount" value={orderInfo?.totalAfterDiscount} precision={2} />}
            </Col>
            <Divider className="h-16 bg-gray-200" type="vertical" />
            <Col style={{ textAlign: 'right' }}>
              { loading ? <Skeleton.Button active /> : <Statistic prefix={<RupeeIcon width={16} height={16} />} title="Amount Paid" value={orderInfo?.amountPaid} precision={2} />}
            </Col>
            {orderInfo.status !== MedexOrderStatus.CANCELLATION_IN_PROGRESS && (
              <>
              <Divider className="h-16 bg-gray-200" type="vertical" />
              { orderInfo.status !== MedexOrderStatus.CANCELLED && <Col style={{ textAlign: 'right' }}>
                { loading ? <Skeleton.Button active /> : <Statistic prefix={<RupeeIcon width={16} height={16} />} title="Remaining Amount" value={(orderInfo?.totalAfterDiscount - orderInfo?.amountPaid).toFixed(2)} precision={2} />}
              </Col>}
              </>
            )}
            {orderInfo.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS && (
              <>
                <Divider className="h-16 bg-gray-200" type="vertical" />
                <Col style={{ textAlign: 'right' }}>
                  { loading ? <Skeleton.Button active /> : <Statistic
                    title="Refund Amount"
                    prefix={<RupeeIcon width={20} height={20} />}
                    value={orderInfo?.refundAmount}
                    precision={2}
                  />}
                </Col>
              </>
            )}
          </Row>
        </div>
      </div>
    </>
  );
};

export default OrderViewComponent;
