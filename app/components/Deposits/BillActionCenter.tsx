//@no-check
import { Listbox, Transition } from "@headlessui/react";
import {
  DepositStatus,
  MedexOrderStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import { Fragment, useCallback, useEffect, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/outline";
//import { dateNew } from "./ReUsableFunctions";
// import Modal from "./Modal";
import router, { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import DailogBox from "../Billing/DailogBox";
import Message from "./Message";
import CancelRemarksDialogBox from "./CancelRemarks";
import ahllbillingService from "../../services/ahllbilling.service";
import depositservice from "../../services/deposit.service";

class CheckoutType {
  static CHECKOUT = "Checkout";
  static PARTIAL_CHECKOUT = "Partial Checkout";
}

const checkoutOptions = [
  {
    title: CheckoutType.CHECKOUT,
    description: "Pay due amount at in single transaction.",
    current: true,
  },
  {
    title: CheckoutType.PARTIAL_CHECKOUT,
    description: "Split payment for due amount into multiple transactions.",
    current: false,
  },
];

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}

const initialValues = {
  clientType: "customer",
  refundTo: "bank_transfer",
  accountName: "",
  accountNo: "",
  ifsc: "",
};

const BillActionCenter = ({
  ApiData,
  hidecancel,
  partialAmountChange,
  canceRefund,
  partialPayHandler,
  setHideCancel,
  createPaymentOrder,
  setApiSchemaData,
  tableItemData,
}: any) => {
  const [creditAt, setCreditAt] = useState(initialValues);
  const [showModal, setShowModal] = useState(false);
  const [open, setOpen] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [showPrintInvoice, setPrintInvoice] = useState(true);
  const [openCancelRemarks, setOpenCancelRemarks] = useState(false);
  const [reason, setReason] = useState();

  const cancelbillHandler = () => {
    // MedexOrderStatus.HIDDEN = true;

    setHideCancel(true);
    setPrintInvoice(false);
  };

  const ReviewButtonHandler = () => {
    // MedexOrderStatus.HIDDEN = true;
    setOpenCancelRemarks(true);
    setPrintInvoice(false);
  };

  console.log(ApiData, "ApidDataBillActionCenter");

  let refund: any;

  // const { deposiId } = useRouter().query.deposiId;

  const cancelPackage = (e: any) => {
    if (reason === undefined || reason === null || reason === "") {
      setTitleDatavalue("Please Enter Cancel Remarks");
      setOpen(true);
      return;
    }

    let cancelInfo = {
      cancelledAt: moment(new Date()).unix(),
      cancelledBy: "",
      cancelReason: reason,
      description: "",
    };
    ApiData.depositStatus = DepositStatus.CANCELLATION_IN_PROGRESS,
    ApiData.refundInfo = creditAt;

    depositservice.createDeposit(ApiData).then((res) => {
      console.log(ApiData, "ApiData while cancelled");
      if (res?.data?.status === "Success") {
        setTitleDatavalue("Updated Successfully");
        setOpen(true);
        setOpenCancelRemarks(false);
        router.push("./depositDashboard");
      }
    });
  };

  //console.log(ApiData.lineItems.filter((items:any)=>{items.isCancelled===true}).length,"length")
  return (
    <>
      <DailogBox
        open={open}
        setOpen={setOpen}
        titleDataValue={titleDataValue}
      />
      {/******************* View Log Model Starts From ReUsable modal Component*********************/}

      {/******************* View Log Model Starts From ReUsable modal Component*********************/}

      <div className="w-full">
        <div className="px-4 py-5 sm:px-6 flex gap-x-8 items-center text-sm">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            {ApiData?.orderDisplayId
              ? ApiData?.orderDisplayId
              : ApiData?.customerInfo?.appUserDisplayId}
          </h3>

          <div
            className={
              ApiData?.depositStatus === DepositStatus.DEPOSITED
                ? "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
                : ApiData?.depositStatus === DepositStatus.CONVERTED
                ? "flex-shrink-0 px-3 py-1 text-red-800 text-md text-base bg-red-200 rounded-full"
                : ApiData?.depositStatus ===
                  DepositStatus.CANCELLATION_IN_PROGRESS
                ? "flex-shrink-0 px-3 py-1 text-blue-800 text-md text-base bg-blue-100 rounded-full"
                : ApiData?.depositStatus === DepositStatus.CANCELLED
                ? "flex-shrink-0 px-3 py-1 text-red-800 text-small text-base bg-red-200 rounded-full"
                : ApiData?.depositStatus === DepositStatus.CLOSED
                ? "flex-shrink-0 px-3 py-1 text-red-800 text-small text-base bg-red-200 rounded-full"
                : "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
            }
          >
            {ApiData?.depositStatus
              ? ApiData?.depositStatus === ""
                ? "open"
                : ApiData?.depositStatus
              : `New Visit`}
          </div>

          <div className="float-right md:flex md:items-center md:justify-between">
            {ApiData?.depositStatus === "" ||
            ApiData?.depositStatus === DepositStatus.DEPOSITED ? (
              <div className=" mt-4 flex md:mt-0 md:ml-4">
                <input
                  type="number"
                  placeholder="Enter Deposit Amount : "
                  className="m-2 inline-flex items-center px-4 py-2 border  text-base font-medium rounded-md shadow-sm text-black bg-black-800 hover:grey-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-300"
                  onChange={(e) => {
                    partialAmountChange(e);
                  }}
                />

                <button
                  type="button"
                  onClick={createPaymentOrder}
                  className="m-2 inline-flex items-center px-4 py-2 border  text-base font-medium rounded-md shadow-sm text-indigo-100 bg-indigo-700 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-300"
                >
                  Checkout
                </button>
              </div>
            ) : null}
          </div>

          <div>
            {/* {(ApiData?.depositStatus === DepositStatus.DEPOSITED ||
              ApiData?.depositStatus === DepositStatus.CONVERTED) &&
            !hidecancel ? (
              <button
                onClick={cancelbillHandler}
                type="submit"
                className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Cancel
              </button>
            ) : null}

            {hidecancel ? (
              <button
                onClick={() => location.reload()}
                type="submit"
                className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Reset
              </button>
            ) : null}

            {hidecancel &&
            (ApiData?.depositStatus === DepositStatus.DEPOSITED ||
              ApiData?.depositStatus === DepositStatus.CONVERTED) ? (
              <button
                type="submit"
                onClick={(e) => ReviewButtonHandler()}
                className={
                  ApiData?.cancelInfo?.cancelReason == 0
                    ? "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gray-400"
                    : "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                }
              >
                Review
              </button>
            ) : // <button
            //   type="submit"
            //   onClick={(e) => cancelPackage(e)}
            //   disabled={ApiData?.cancelInfo?.cancelReason == 0}
            //   className={
            //     ApiData?.cancelInfo?.cancelReason == 0
            //       ? "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gray-400"
            //       : "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            //   }
            // >
            //   Review & Submit
            // </button>
            null} */}





          {(ApiData?.depositStatus === DepositStatus.DEPOSITED ||
              ApiData?.depositStatus === DepositStatus.CONVERTED) &&
            !hidecancel ? (
              <button
                onClick={cancelbillHandler}
                type="submit"
                className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Cancel
              </button>
             ) : null} 


            {hidecancel ? (
              <button
                onClick={() => location.reload()}
                type="submit"
                className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Reset
              </button>
            ) : null}

            
            {hidecancel &&
             
              <button
                type="submit"
                onClick={(e) => ReviewButtonHandler()}
                className={
                  ApiData?.cancelInfo?.cancelReason == 0
                    ? "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    : "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                }
              >
                Review
              </button>
              
          

           }
            
            {(ApiData?.depositStatus === DepositStatus.DEPOSITED ||
              ApiData?.depositStatus === DepositStatus.CONVERTED)  ? (
              <button
                onClick={canceRefund}
                style={{
                  // backgroundColor: disable ? "#6B7AA1" : "",
                  pointerEvents: "initial", // disable ? "none" : "initial",
                  // color: disable ? "lightgrey" : "",
                }}
                type="submit"
                className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Print Credit Note
              </button>
            ) : null}



          </div>
        </div>
      </div>
      <div></div>

      <div>
        <CancelRemarksDialogBox
          openCancelRemarks={openCancelRemarks}
          setOpenCancelRemarks={setOpenCancelRemarks}
          ApiData={ApiData}
          creditAt={creditAt}
          setCreditAt={setCreditAt}
          setApiSchemaData={setApiSchemaData}
          cancelPackage={cancelPackage}
          reason={reason}
          setReason={setReason}
        />
      </div>
    </>
  );
};

export default BillActionCenter;
