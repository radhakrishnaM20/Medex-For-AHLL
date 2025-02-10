import { useEffect, useState } from "react";
import Link from "next/link";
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
  TableColumnsType,
} from "antd";
import {
  HomeIcon,
  InformationCircleIcon,
  MailIcon,
  PhoneIcon,
} from "@heroicons/react/outline";

import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";
import { formatUnixToDDMMYYYY, roundToTwo } from "../../../utilities/commons";
import RupeeIcon from "../../../public/images/rupee.svg";
import LineItems from "../View/LineItems";
import InfoPopUp from "./Info-Pop-Up";
import ordersService from "../../../services/orders.service";
import { NextRouter, useRouter } from "next/router";

import "antd/dist/antd.css";
import { MedexOrderStatus } from "../../../models/MedexOrder";
import ReturnPopUpComponent from "../View/Return-Pop-Up";

const columns: TableColumnsType<any> = [
  {
    key: "key",
    title: "S.No",
    dataIndex: "key",
    fixed: "left",
    render(value: any, record: any, index: number) {
      return <div>{index + 1}</div>;
    },
  },
  {
    key: "itemName",
    dataIndex: "itemName",
    title: "Item Name",
    fixed: "left",
  },
  { key: "itemCode", dataIndex: "itemCode", title: "Item Code" },
  {
    key: "unitPrice",
    dataIndex: "unitPrice",
    title: "Unit Price",
    render(value, record, index) {
      return (
        <Statistic
          valueStyle={{ fontSize: "14px" }}
          value={value}
          precision={2}
        />
      );
    },
  },
  { key: "batchNo", dataIndex: "batchNo", title: "Batch No" },
  { key: "expiryDate", dataIndex: "expiryDate", title: "Expiry Date" },
  { key: "quantity", dataIndex: "quantity", title: "Quantity" },
  {
    key: "status",
    dataIndex: "status",
    title: "Status",
    render(value, record, index) {
      if (value === "cancel_requested") {
        return (
          <Badge
            status="warning"
            text="Return In progress"
            className="border-2 border-orange-500 px-2 bg-orange-50 text-orange-500 rounded-md"
          />
        );
      }
      if (value === "success") {
        return (
          <Badge
            status="success"
            text="Fully Paid"
            className="border-2 border-green-500 px-2 bg-green-50 text-green-500 rounded-md"
          />
        );
      }
      if (value === "cancelled") {
        return (
          <Badge
            status="error"
            text="Cancelled"
            className="border-2 border-red-500 px-2 bg-red-50 text-red-500 rounded-md"
          />
        );
      }
      return <Badge status="default" text="Order Created" />;
    },
  },
  { key: "igst", dataIndex: "igst", title: "IGST(%)", width: 100, render(value, record, index) {
    return <Statistic value={record.batchInfo.igst} valueStyle={{ fontSize: "14px" }} precision={2} suffix={"%"}  />
  }, },
  { key: "cgst", dataIndex: "cgst", title: "CGST(%)", width: 100, render(value, record, index) {
    return <Statistic value={record.batchInfo.cgst} valueStyle={{ fontSize: "14px" }} precision={2} suffix={"%"} />
  }, },
  { key: "sgst", dataIndex: "sgst", title: "SGST(%)", width: 100, render(value, record, index) {
    return <Statistic value={record.batchInfo.sgst} valueStyle={{ fontSize: "14px" }} precision={2} suffix={"%"} />
  }, },
  {
    key: "taxAmount",
    dataIndex: "taxAmount",
    title: "Tax Amount",
    render(value, record, index) {
      return (
        <Statistic
          valueStyle={{ fontSize: "14px" }}
          value={value}
          precision={2}
        />
      );
    },
  },
  {
    key: "netValue",
    dataIndex: "netValue",
    title: "Total",
    fixed: "right",
    render(value, record, index) {
      return (
        <Statistic
          valueStyle={{ fontSize: "14px" }}
          value={value}
          precision={2}
        />
      );
    },
  },
];

const RefColumns: TableColumnsType<any> = [
  {
    key: "key",
    title: "S.No",
    dataIndex: "key",
    fixed: "left",
    render(value: any, record: any, index: number) {
      return <div>{index + 1}</div>;
    },
  },
  {
    key: "itemName",
    dataIndex: "itemName",
    title: "Item Name",
    fixed: "left",
  },
  { key: "itemCode", dataIndex: "itemCode", title: "Item Code" },
  {
    key: "unitPrice",
    dataIndex: "unitPrice",
    title: "Unit Price",
    render(value, record, index) {
      return (
        <Statistic
          valueStyle={{ fontSize: "14px" }}
          value={value}
          precision={2}
        />
      );
    },
  },
  { key: "batchNo", dataIndex: "batchNo", title: "Batch No" },
  { key: "expiryDate", dataIndex: "expiryDate", title: "Expiry Date" },
  {
    key: "refundQuantity",
    dataIndex: "refundQuantity",
    title: "Quantity",
    render: (value, record, index) =>
      record.returnedQuantityInfo[record.returnedQuantityInfo.length - 1]
        .refundQuantity,
  },
  {
    key: "status",
    dataIndex: "status",
    title: "Status",
    render(value, record, index) {
      if (value === "cancel_requested") {
        return (
          <Badge
            status="warning"
            text="Return In progress"
            className="border-2 border-orange-500 px-2 bg-orange-50 text-orange-500 rounded-md"
          />
        );
      }
      return <Badge status="default" text="Order Created" />;
    },
  },
  { key: "igst", dataIndex: "igst", title: "IGST(%)", width: 100, render(value, record, index) {
    return <Statistic value={record.batchInfo.igst} valueStyle={{ fontSize: "14px" }} precision={2} suffix={"%"}  />
  }, },
  { key: "cgst", dataIndex: "cgst", title: "CGST(%)", width: 100, render(value, record, index) {
    return <Statistic value={record.batchInfo.cgst} valueStyle={{ fontSize: "14px" }} precision={2} suffix={"%"} />
  }, },
  { key: "sgst", dataIndex: "sgst", title: "SGST(%)", width: 100, render(value, record, index) {
    return <Statistic value={record.batchInfo.sgst} valueStyle={{ fontSize: "14px" }} precision={2} suffix={"%"} />
  }, },
  {
    key: "taxAmount",
    dataIndex: "taxAmount",
    title: "Tax Amount",
    render(value, record, index) {
      return (
        <Statistic
          valueStyle={{ fontSize: "14px" }}
          value={value}
          precision={2}
        />
      );
    },
  },
  {
    key: "netValue",
    dataIndex: "netValue",
    title: "Total",
    fixed: "right",
    render(value, record, index) {
      return (
        <Statistic
          valueStyle={{ fontSize: "14px" }}
          value={
            record.returnedQuantityInfo[record.returnedQuantityInfo.length - 1]
              .refundAmount
          }
          precision={2}
        />
      );
    },
  },
];

const PharmacyCancelProgress = () => {
  const router: NextRouter = useRouter();
  // state variables
  const { cancelOrder, approvalInfo } = useAppSelector(
    (state: RootState) => state.pharmacyOrders
  );
  // component variables
  const [orderInfo, setOrderInfo] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [showInfoPopup, setShowInfoPopup] = useState<boolean>(false);
  const [showReturnPopup, setShowReturnPopup] = useState<boolean>(false);
  const [activeSelection, setActiveSelection] = useState<string>("");
  const [showError, setShowError] = useState<boolean>(false);
  const [rejectInfo, setRejectInfo] = useState<string>("");

  async function handleApproval(approvalType: string) {
    if (approvalType !== "approve" && rejectInfo.length === 0) {
      setShowError(true);
    } else {
      let result: any;
      if (approvalType === "approve") {
        result = await ordersService.updateApproval(
          approvalInfo.approvalHierarchyId,
          approvalInfo.currentApproverInfo.email,
          "Approved"
        );
      } else {
        result = await ordersService.updateApproval(
          approvalInfo.approvalHierarchyId,
          approvalInfo.currentApproverInfo.email,
          "Rejected",
          rejectInfo
        );
      }
      if (result) {
        message.success(
          `${
            approvalType === "approve"
              ? result.data.approvalLog
              : "Order Rejected Successfully"
          }`,
          2);
        setTimeout(() => {
          router.push("/cancellation/cancellationDashboard");
        }, 500);
      }
    }
  }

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

  useEffect(() => {
    if (Object.keys(cancelOrder).length > 0) {
      setTimeout(() => {
        setOrderInfo(cancelOrder);
        setLoading(false);
      }, 300);
    }
  }, [cancelOrder]);

  function renderOrderStatus() {
    return (
      <div>
        {(() => {
          if (orderInfo.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS) {
            return (
              <Badge
                status="warning"
                text="Return In Progress"
                className="border-2 border-orange-500 px-2 bg-orange-50 text-orange-500 rounded-md"
              />
            );
          }
          return (
            <Badge
              status="default"
              text="Unknown Status"
              className="border-2 border-gray-500 px-2 bg-gray-50 text-gray-500 rounded-md"
            />
          );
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

  return (
    <>
      <InfoPopUp
        selection={activeSelection}
        setSelection={setActiveSelection}
        showModal={showInfoPopup}
        setShowModal={setShowInfoPopup}
        orderInfo={orderInfo}
      />
      <ReturnPopUpComponent
        orderInfo={orderInfo}
        disabled={true}
        showReturnPopup={showReturnPopup}
        setShowReturnPopup={setShowReturnPopup}
      />
      <div
        className="bg-background p-4"
        style={{ height: "calc(100vh - 50px)" }}
      >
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
            </div>
            <div className="flex gap-2">
              <div className="flex flex-col">
                <Input
                  value={rejectInfo}
                  onChange={(e: any) => {
                    setRejectInfo(e.target.value);
                    setShowError(e.target.value.length === 0);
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
              <Dropdown.Button
                placement="bottomLeft"
                className="rounded-md w-max"
                menu={menuProps}
                overlayClassName="shadow-md bg-white rounded-md"
                onClick={() => handleApproval("approve")}
                overlayStyle={{ width: "128px" }}
              >
                Approve
              </Dropdown.Button>
            </div>
          </div>
          <div className="body overflow-auto">
            <div className="p-4 customer-info">
              <div className="text-base mb-2">Customer Info:</div>
              <div className="text-base text-gray-900 flex justify-between bg-white border-1 border-gray-200 shadow-md rounded-md p-2">
                {loading ? (
                  <Skeleton.Input active />
                ) : (
                  <Statistic
                    formatter={(value: any) => value}
                    title={"Customer Name:"}
                    value={`${orderInfo?.customerInfo?.appUserInfo?.fullName || "--"}`}
                  />
                )}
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
            <div className="pl-4 text-base mb-2">Return Info:</div>
            <div className="border-gray-200 border-1 mx-4 mb-4 p-2 rounded-md shadow-md">
              <div className="flex items-center justify-between">
                <Statistic
                  title={"Reason for Return:"}
                  value={`${orderInfo?.cancelInfo?.cancelReason}`}
                />
                <Statistic
                  title={"Return Request Raised At:"}
                  value={`${formatUnixToDDMMYYYY(
                    orderInfo?.cancelInfo?.cancelledRequestedAt
                  )}`}
                />
                <div>
                  <Button
                    onClick={() => {
                      setShowReturnPopup(true);
                    }}
                    type="link"
                  >
                    View Return Details
                  </Button>
                  <Button
                    onClick={() => {
                      setActiveSelection("logInfo");
                      setShowInfoPopup(true);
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
                customColumns={columns}
                lineItems={orderInfo?.lineItems}
                setIsLineItemSelected={[]}
              />
            </div>
            <div className="mb-4">
              <div className="text-base pl-4 pb-2">Returned Line Items:</div>
              <LineItems
                loading={loading}
                customColumns={RefColumns}
                hideSelectable={true}
                lineItems={orderInfo?.lineItems?.filter(
                  (item: any) => item.status === "cancel_requested"
                )}
                setIsLineItemSelected={[]}
              />
              <Row
                className="p-4 gap-4"
                gutter={[16, 0]}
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

                <Divider className="h-16 bg-gray-200" type="vertical" />
                <Col style={{ textAlign: "right" }}>
                  {loading ? (
                    <Skeleton.Button active />
                  ) : (
                    <Statistic
                      prefix={<RupeeIcon width={16} height={16} />}
                      title="Remaining Amount"
                      value={(
                        orderInfo?.totalAfterDiscount - orderInfo?.amountPaid ||
                        0
                      ).toFixed(2)}
                      precision={2}
                    />
                  )}
                </Col>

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
                                  return (item.status !== "rejected" ? acc + item.refundAmount : acc);
                                }
                                return (acc);
                              },
                              0
                            )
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
      </div>
    </>
  );
};

export default PharmacyCancelProgress;
