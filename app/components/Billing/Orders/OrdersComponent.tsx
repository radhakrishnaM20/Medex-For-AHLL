import { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import { Breadcrumb, Button, Form, Skeleton, Statistic } from "antd";
import _ from "lodash";

import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";
import CustomerInfo from "./CustomerInfo/CustomerInfo";
import OrderInfoComponent from "./OrderInfo/OrderInfo";
import OrderStatusBadge from "../../../common/OrderStatusBadge/OrderStatusBadge";
import { MedexOrderStatus, MedexOrderType } from "../../../models/MedexOrder";
import LogInfoComponent from "./LogInfo/LogInfo";

const OrdersComponent = () => {
  const router: NextRouter = useRouter();
  // state variables
  const { activeOrder } = useAppSelector(
    (state: RootState) => state.billingSlice
  );
  // component variables
  const [form] = Form.useForm();
  const [openLogInfo, setOpenLogInfo] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // side-effects
  useEffect(() => {
    if (activeOrder && Object.keys(activeOrder).length > 0) {
      _.delay(() => setLoading(false), 500);
    }
  }, [activeOrder]);

  function renderBtns(btnName: string): boolean {
    switch (btnName) {
      case "printEstimate":
        if (activeOrder?.status === MedexOrderStatus.NEW) {
          return true;
        } else {
          return false;
        }
      case "checkout":
        if (activeOrder?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS || activeOrder?.status === MedexOrderStatus.CANCELLED || activeOrder?.status === MedexOrderStatus.CLOSED) {
          return false;
        } else {
          return true;
        }
      case "draft":
        return true;
      case "cancel":
        if (activeOrder?.status === MedexOrderStatus.OPEN || activeOrder?.status === MedexOrderStatus.PENDING || activeOrder?.status === MedexOrderStatus.CLOSED) {
          return true;
        } else {
          return false;
        }
      default:
        return false;
    }
  };

  return (
    <>
    <div
      className="bg-white flex flex-col gap-2 overflow-auto shadow-md rounded-md m-4"
      style={{ height: "-webkit-fill-available" }}
    >
      {/* Sticky Header */}
      <div
        className="header sticky top-0 bg-white flex lg:flex-row md:flex-col sm:flex-col md:gap-2 sm:gap-2 justify-between items-center border-b-1 p-4 border-gray-200"
        style={{ zIndex: 999 }}
      >
        <div className="flex items-center md:justify-start sm:justify-start md:w-full sm:w-full gap-4">
          {loading ? (
            <div className="flex gap-1">
              <Skeleton.Button active className="h-6" /> /
              <Skeleton.Button active className="h-6" /> /
              <Skeleton.Button active className="h-6" />
            </div>
          ) : (
            <Breadcrumb>
              <Breadcrumb.Item
                className="text-[#0A91B1]"
                onClick={() => router.push("/home")}
              >
                Home
              </Breadcrumb.Item>
              <Breadcrumb.Item
                className="text-[#0A91B1]"
                onClick={() => router.push("/billing/openBill")}
              >
                { activeOrder?.orderType === MedexOrderType.RETAIL ? "Retail Billing" : "Corporate Billing"}
              </Breadcrumb.Item>
              <Breadcrumb.Item href="" className="text-[#0A91B1]">
                {activeOrder?.visitDisplayId}
              </Breadcrumb.Item>
            </Breadcrumb>
          )}
          {loading ? (
            <Skeleton.Button active className="h-8 w-20" />
          ) : (
            <OrderStatusBadge status={activeOrder?.status} />
          )}
        </div>
        <div className="flex items-center md:justify-end sm:justify-end md:w-full sm:w-full gap-2">
          { renderBtns("printEstimate") && <Button className="bg-blue-50 border-blue-500 text-blue-500 font-semibold">
            Print Estimate
          </Button>}
          {(activeOrder?.status === MedexOrderStatus.NEW || activeOrder?.status === MedexOrderStatus.OPEN) && (
            <Button className="text-white font-semibold bg-blue-500 border-blue-500">
              Save As Draft
            </Button>
          )}
          { renderBtns("checkout") && <Button className="bg-teal-500 text-white border-teal-500 font-semibold">
            Checkout
          </Button>}
          {renderBtns("cancel") && (
            <Button className="bg-red-500 border-red-500 text-white font-semibold">
              Cancel
            </Button>
          )}
        </div>
      </div>

      {/* Scrollable Content Section */}
      <div className="flex flex-col gap-2 overflow-y-auto">
        <div className="flex justify-between items-center px-4">
          <Statistic
            title="Bill No."
            loading={loading}
            value={activeOrder?.orderBillId?.length > 0 ? activeOrder?.orderBillId : "--"}
            valueStyle={{ fontSize: "14px" }}
          />
          {<Button type="link" className="underline underline-offset-1" onClick={() => setOpenLogInfo(true)}>View Log Info</Button>}
        </div>
        <CustomerInfo activeOrder={activeOrder} loading={loading} />
        <Form name="billing-form" form={form} layout="vertical">
          <OrderInfoComponent activeOrder={activeOrder} loading={loading} form={form} />
        </Form>
        <div className="grid grid-cols-6 lg:grid-cols-6 md:grid-cols-4 lg:gap-2 md:gap-4 sm:gap-4 p-4">
          <div className="lg:block md:hidden sm:hidden"></div>
          <div className="lg:block md:hidden sm:hidden"></div>
          <Statistic
            loading={loading}
            prefix={<span>&#8377;</span>}
            title="Total Amount"
            value={activeOrder?.totalAmount}
            precision={2}
          />
          <Statistic
            loading={loading}
            prefix={<span>&#8377;</span>}
            title="Total After Discount"
            value={activeOrder?.totalAfterDiscount}
            precision={2}
          />
          <Statistic
            loading={loading}
            prefix={<span>&#8377;</span>}
            title="Amount Paid"
            value={activeOrder?.amountPaid}
            precision={2}
          />
          <Statistic
            loading={loading}
            prefix={<span>&#8377;</span>}
            title="Due Amount"
            value={activeOrder?.dueAmount}
            precision={2}
          />
        </div>
        <div className="px-4 py-2 flex justify-end">
          <Button type="link" className="underline">
            View Transactions
          </Button>
          <Button type="link" className="underline text-red-500">
            Get Missed Transactions
          </Button>
        </div>
      </div>
    </div>
    <LogInfoComponent orderInfo={activeOrder} openModal={openLogInfo} setOpenModal={setOpenLogInfo} />
    </>
  );
};

export default OrdersComponent;
