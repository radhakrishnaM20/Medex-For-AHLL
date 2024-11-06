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
import { useAppDispatch } from "../../../redux/hooks";
import { AppDispatch } from "../../../redux/store";
import ReturnPopUpComponent from "./Return-Pop-Up";
import LineItems from "./LineItems";

import "antd/dist/antd.css";

type OrderViewProps = {
  orderId: string;
};

const OrderViewComponent = (props: OrderViewProps) => {
  const { orderId } = props;
  const router: NextRouter = useRouter();
  const pharmacyOrdersService = new PharmacyOrdersService();
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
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
        <Badge
          status="processing"
          text="Pending"
          className="border-2 border-sky-500 px-2 bg-sky-50 text-white rounded-md"
        />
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
      <ReturnPopUpComponent
        showReturnPopup={showReturnPopup}
        setShowReturnPopup={setShowReturnPopup}
      />
      <div className="bg-background p-4" style={{ height: "calc(100vh - 50px)" }}>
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
              <div className="text-green-700 flex gap-2 items-center font-bold text-xl">
                {orderInfo?.orderDisplayId}
                {renderOrderStatus()}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => setShowReturnPopup(true)}
                disabled={isLineItemSelected}
                className={`flex items-center gap-2 rounded-md bg-red-500 font-semibold text-white ${
                  isLineItemSelected && "opacity-50"
                }`}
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
          <div className="total-amount float-right m-4 flex">
            <span className="flex gap-1 text-lg">
              Total:{" "}
              <span className="flex items-center ml-2">
                <RupeeIcon width={16} height={16} />
              </span>
              {orderInfo?.totalAmount}
            </span>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderViewComponent;
