import { useEffect, useState } from "react";
import Link from "next/link";
import { NextRouter, useRouter } from "next/router";
import {
  Badge,
  Breadcrumb,
  Button,
  Col,
  Divider,
  Dropdown,
  Input,
  MenuProps,
  message,
  Popover,
  Row,
  Skeleton,
  Statistic,
} from "antd";
import {
  HomeIcon,
  InformationCircleIcon,
  MailIcon,
  PhoneIcon,
} from "@heroicons/react/outline";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";

import { roundToTwo } from "../../../../utilities/commons";
import InfoPopUp from "../../Cancel/Info-Pop-Up";
import LineItems from "../LineItems";
import RupeeIcon from "../../../../public/images/rupee.svg";
import ordersService from "../../../../services/orders.service";

import "antd/dist/antd.css";

const OrderDiscountPendingView = () => {
  const router: NextRouter = useRouter();
  const { activeOrder, approvalInfo } = useAppSelector(
    (state: RootState) => state.pharmacyOrders,
  );
  const [orderInfo, setOrderInfo] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [showError, setShowError] = useState<boolean>(false);
  const [rejectInfo, setRejectInfo] = useState<string>("");
  const [showReturnPopup, setShowReturnPopup] = useState<boolean>(false);
  const [activeSelection, setActiveSelection] = useState<string>("");
  const [handleDisable, setHandleDisable] = useState<boolean>(false);

  const handleMenuClick: MenuProps["onClick"] = (e) => {
    handleApproval("reject");
  };

  const items: MenuProps["items"] = [
    {
      label: "Reject",
      key: 1,
      className:
        "text-red-500 font-semibold flex justify-center items-center px-2",
    },
  ];

  const menuProps = {
    items,
    onClick: handleMenuClick,
  };

  async function handleApproval(approvalType: string) {
    setHandleDisable(true);
    if (approvalType !== "approve" && rejectInfo.length === 0) {
      setShowError(true);
      return;
    } else {
      let result: any;
      if (approvalType === "approve") {
        result = await ordersService.updateApproval(
          approvalInfo.approvalHierarchyId,
          approvalInfo.currentApproverInfo.email,
          "Approved",
        );
      } else {
        result = await ordersService.updateApproval(
          approvalInfo.approvalHierarchyId,
          approvalInfo.currentApproverInfo.email,
          "Rejected",
          rejectInfo,
        );
      }
      if (result) {
        message.success(
          `${
            approvalType === "approve"
              ? result.data.approvalLog
              : "Order Rejected Successfully"
          }`,
          2,
        );
        setTimeout(() => {
          router.push("/cancellation/cancellationDashboard");
        }, 500);
      }
    }
    setHandleDisable(false);
  }

  useEffect(() => {
    if (activeOrder && Object.keys(activeOrder).length > 0) {
      setHandleDisable(router.query?.type === "ca" ? true : false);
      setLoading(false);
      setOrderInfo(activeOrder);
    }
  }, [activeOrder]);

  function renderOrderStatus() {
    return (
      <div>
        {(() => {
          switch (orderInfo.status) {
            case "Discount_Pending":
              return (
                <Badge
                  status="warning"
                  text="Discount Approval Pending"
                  className="border-2 border-orange-500 px-2 bg-orange-50 text-orange-500 rounded-md"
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

  return (
    <>
      <InfoPopUp
        selection={activeSelection}
        setSelection={setActiveSelection}
        showModal={showReturnPopup}
        setShowModal={setShowReturnPopup}
        orderInfo={orderInfo}
      />
      <div className="shadow-md h-full overflow-auto rounded-md bg-white">
        <div className="header sticky top-0 z-5 bg-white flex justify-between p-4 border-b-1 items-center">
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
                    <span>{orderInfo?.orderDisplayId}</span>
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
            <div className="flex flex-col">
              <Input
                value={rejectInfo}
                onChange={(e: any) => {
                  setRejectInfo(e.target.value);
                  setHandleDisable(
                    router.query?.type === "ca" ? true : false && false,
                  );
                  setShowError(e.target.value.length === 0 ? true : false);
                }}
                className={`rounded-md w-60 ${
                  showError ? "border-red-500" : ""
                }`}
                placeholder="Enter Remarks for Rejection"
              />
              {showError && (
                <small className="text-red-500">
                  Reject Remarks is required.
                </small>
              )}
            </div>
            {!handleDisable && (
              <Dropdown.Button
                placement="bottomLeft"
                className="rounded-md w-max"
                menu={menuProps}
                disabled={handleDisable}
                style={{ height: "32px" }}
                overlayClassName="shadow-md bg-white rounded-md"
                onClick={() => handleApproval("approve")}
                overlayStyle={{ width: "128px" }}
              >
                Approve
              </Dropdown.Button>
            )}
          </div>
        </div>
        <div className="body overflow-auto">
          <div className="p-4 customer-info">
            <div className="text-base mb-2">Customer Info:</div>
            <div className="text-base text-gray-900 flex justify-between bg-white border-1 border-gray-200 shadow-md rounded-md p-2">
              <div className="flex items-end">
                {loading ? (
                  <Skeleton.Input active />
                ) : (
                  <Statistic
                    title={"Customer Name:"}
                    formatter={(value: any) => value}
                    value={`${orderInfo?.customerInfo?.appUserInfo?.fullName || "--"}`}
                  />
                )}
                {loading ? (
                  <Skeleton.Input active />
                ) : (
                  <Button
                    type="link"
                    className=""
                    onClick={() =>
                      router.push(
                        `/customer/${orderInfo.customerInfo.medexUID}`,
                      )
                    }
                  >
                    {orderInfo?.customerInfo?.appUserDisplayId
                      ? `(${orderInfo?.customerInfo?.appUserDisplayId})`
                      : ""}
                  </Button>
                )}
              </div>
              {loading ? (
                <Skeleton.Input active />
              ) : (
                <Statistic
                  title={"Phone Number:"}
                  formatter={(value: any) => value}
                  value={`${orderInfo?.customerInfo?.appUserInfo?.mobileNumber || "--"}`}
                />
              )}
              {orderInfo?.referralInfo &&
                Object.keys(orderInfo?.referralInfo).length > 0 && (
                  <div className="flex flex-col">
                    Referral Info:
                    <div className="flex items-center gap-1">
                      <span className="ml-2">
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
          <div className="pl-4 text-base mb-2">Discount Info:</div>
          <div className="border-gray-200 border-1 mx-4 mb-4 p-2 rounded-md shadow-md">
            <div className="flex items-center justify-between">
              <Statistic
                title={"Discount Name:"}
                value={`${orderInfo?.discountInfo?.planName}`}
              />
              {orderInfo?.discountInfo?.discountInfo?.discountType ===
              "RUPEE" ? (
                <Statistic
                  title={"Discount Amount:"}
                  prefix={"₹"}
                  value={`${orderInfo?.discountInfo?.discountInfo?.discount}`}
                />
              ) : (
                <Statistic
                  title={"Discount Percentage:"}
                  value={`${orderInfo?.discountInfo?.discountInfo?.discount}`}
                  precision={2}
                  suffix="%"
                />
              )}
              <div>
                <Button
                  onClick={() => {
                    setActiveSelection("logInfo");
                    setShowReturnPopup(true);
                  }}
                  type="link"
                >
                  View Log Info
                </Button>
              </div>
            </div>
          </div>
          <div className="line-items mb-4">
            <div className="text-base pl-4 pb-2">Order Line Items:</div>
            <LineItems
              loading={loading}
              hideSelectable={true}
              lineItems={orderInfo?.lineItems}
              setIsLineItemSelected={[]}
            />
          </div>
          <div className="mb-4">
            <Row
              className="p-4 gap-4"
              gutter={[0, 0]}
              justify="end"
              style={{ width: "100%" }}
              align="middle"
            >
              <Col style={{ textAlign: "right" }}>
                {loading ? (
                  <Skeleton.Button active />
                ) : (
                  <Statistic
                    prefix={<RupeeIcon width={16} height={16} />}
                    title="Total Amount"
                    value={orderInfo?.totalAmount}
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
                    value={(
                      orderInfo?.totalAmount - orderInfo?.totalAfterDiscount
                    ).toFixed(2)}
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
                    title="Total After Discount"
                    value={orderInfo?.totalAfterDiscount}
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
                    title="Amount Paid"
                    value={orderInfo?.amountPaid}
                    precision={2}
                  />
                )}
              </Col>
              {/* {orderInfo.status !== "Cancellation_In_Progress" && (
                <>
                  <Divider className="h-16 bg-gray-200" type="vertical" />
                  <Col style={{ textAlign: "right" }}>
                    {loading ? (
                      <Skeleton.Button active />
                    ) : (
                      <Statistic
                        prefix={<RupeeIcon width={16} height={16} />}
                        title="Remaining Amount"
                        value={(
                          orderInfo?.totalAmount - orderInfo?.amountPaid
                        ).toFixed(2)}
                        precision={2}
                      />
                    )}
                  </Col>
                </>
              )} */}
              {orderInfo.status === "Cancellation_In_Progress" && (
                <>
                  <Divider className="h-16 bg-gray-200" type="vertical" />
                  <Col style={{ textAlign: "right" }}>
                    {loading ? (
                      <Skeleton.Button active />
                    ) : (
                      <Statistic
                        title="Refund Amount"
                        prefix={<RupeeIcon width={20} height={20} />}
                        value={roundToTwo(
                          orderInfo?.lineItems.reduce(
                            (acc: number, val: any) => {
                              if (val.returnedQuantityInfo) {
                                let item: any =
                                  val?.returnedQuantityInfo[
                                    val?.returnedQuantityInfo?.length - 1
                                  ];
                                return (acc +=
                                  item.status !== "rejected"
                                    ? item.refundAmount
                                    : 0);
                              }
                              return (acc += 0);
                            },
                            0,
                          ),
                        )}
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
    </>
  );
};

export default OrderDiscountPendingView;
