//@no-check
import { Listbox, Transition } from "@headlessui/react";
import {
  DepositStatus,
  MedexOrderStatus,
  MedexOrderType,
  DiscountStatus,
  medexOrderTypeDisplayName,
  medexOrderStatusDisplayName,
  LineItemStatus,
  RefundMode,
} from "../../models/MedexOrder";
import { Fragment, useCallback, useEffect, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/outline";
import { dateNew } from "../Billing/ReUsableFunctions";
// import Modal from "./Modal";
import router, { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import DailogBox from "../Billing/DailogBox";
import Message from "./Message";
import CancelRemarksDialogBox from "./CancelRemarks";
import AlertMesseages from "../Billing/AlertMesseages";
import ahllbillingService from "../../services/ahllbilling.service";
import DownloadPopup from "../Utility/DownloadPopup";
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
  // {
  //   title: CheckoutType.PARTIAL_CHECKOUT,
  //   description: "Split payment for due amount into multiple transactions.",
  //   current: false,
  // },
];

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}

// const initialValues = {
//   clientType: "customer",
//   refundTo: "bank_transfer",
//   accountName: "",
//   accountNo: "",
//   ifsc: "",
// };

const BillActionCenter = ({
  ApiData,
  partialAmountChange,
  canceRefund,
  partialPayHandler,
  createPaymentOrder,
  setApiSchemaData,
  tableItemData,
  updateHandler,
  EstimateHandler,
  setShowEstimateModal,
  hidecancel,
  setHideCancel,
  preferenceResponse,
  approveDiscount,
  rejectDiscount,
  discountAdmin,
  setOpenCommentBox,
  approveCustomOrder,
  checkoutHide,
  documentsRequired,
  orderID,
  cancelledItems,
  setCancelledItems,
}: any) => {
  // const [creditAt, setCreditAt] = useState(initialValues);
  const [showModal, setShowModal] = useState(false);
  const [open, setOpen] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [showPrintInvoice, setPrintInvoice] = useState(true);
  const [openCancelRemarks, setOpenCancelRemarks] = useState(false);
  const [reason, setReason] = useState();
    const [blobUrl, setBlobUrl] = useState([]);
    const [alertMessage,setAlertMessage]=useState('')
    const [alertMessageStatus,setAlertMessageStatus]=useState(false)
  const [refundDetailsBank, setRefundDetailsBank] = useState({
    accountName: "",
    accountNo: "",
    ifsc: "",
    supportingDocuments: [],
  });
  const [refundDetailsUpi, setRefundDetailsUpi] = useState({
    upiId: "",
  });

  const [refundMode, setRefundMode] = useState("");

  const cancelbillHandler = () => {
    // MedexOrderStatus.HIDDEN = true;

    setHideCancel(true);
    setPrintInvoice(false);
  };
   if(ApiData.depositStatus === ""){
    ApiData?.depositStatus === DepositStatus.NEW
   }

  // const ReviewButtonHandler = () => {
  //   // MedexOrderStatus.HIDDEN = true;
  //   setOpenCancelRemarks(true);
  //   setPrintInvoice(false);
  // };

  const ReviewButtonHandler = () => {
    let validation: any = [];

    if ((MedexOrderStatus.HIDDEN = true)) {
      setOpenCancelRemarks(true);
      setPrintInvoice(false);
    } else {
      setTitleDatavalue("Please Select Any Items For Cancelling ...!");
      setOpen(true);
      return;
    }
  };

  console.log(ApiData, "ApidDataBillActionCenter");

  let refund: any;

  // const { deposiId } = useRouter().query.deposiId;
  
  //const   cancelPackage = (e: any) => {
    // if (reason === undefined || reason === null || reason === "") {
    //   setTitleDatavalue("Please Enter Cancel Remarks");
    //   setOpen(true);
    //   return;
    // }



    const cancelPackage = async (e: any) => {
      if (refundMode === RefundMode.BANK_TRANSFER) {
        if (
          reason === null ||
          blobUrl === null ||
          refundDetailsBank.accountName === null ||
          refundDetailsBank.accountNo === null ||
          refundDetailsBank.ifsc === null ||
          reason === "" ||
          blobUrl === [] ||
          refundDetailsBank.accountName === "" ||
          refundDetailsBank.accountNo === "" ||
          refundDetailsBank.ifsc === ""
        ) {
          setTitleDatavalue("Please Fill All the Details");
          setOpen(true);
          return;
        }
      }
      if (refundMode === RefundMode.UPI) {
        if (
          reason === null ||
          refundDetailsUpi.upiId === null ||
          reason === "" ||
          refundDetailsUpi.upiId === ""
        ) {
          setTitleDatavalue("Please Fill All the Details");
          setOpen(true);
          return;
        }
      }
  
      // if (
      //   cancelledItems.filter(
      //     (items: any) => items.status === LineItemStatus.CANCEL_REQUESTED
      //   ).length <= 0 &&
      //   ApiData.orderType !== MedexOrderType.CORPORATE_AGREEMENT
      // ) {
      //   setTitleDatavalue("Please select items before submitting....!");
      //   setOpen(true);
      //   return;
      // }
  
      let refundInfoSchema = {
        refundMode: refundMode,
        refundAmount: 0,
        bankDetails: {
          accountName: refundDetailsBank?.accountName,
          accountNo: refundDetailsBank?.accountNo,
          ifsc: refundDetailsBank?.ifsc,
          supportingDocuments: blobUrl,
        },
        upiDetails: {
          upiId: refundDetailsUpi?.upiId,
        },
      };
  
      ApiData.refundInfo = refundInfoSchema;
  
      // ApiData.lineItems.map((items: any) => {
      //   const objLineItem = cancelledItems.filter(
      //     (cancelItem: any) =>
      //       cancelItem?.itemId === items?.itemId &&
      //       cancelItem?.status === LineItemStatus.CANCEL_REQUESTED
      //   );
      //   if (objLineItem.length > 0) {
      //     items.status = objLineItem?.[0]?.status;
      //   }
      // });
  
      // const creditNoteShema = {
      //   invoiceId: "",
      //   orderId: ApiData?.orderId,
      //   clientId: ApiData?.clientId,
      //   status: "initiated",
      //   // createdAt:'date',
      //   customerInfo: {
      //     medexUid: ApiData?.customerInfo?.medexUid,
      //     appUserId: ApiData?.customerInfo?.appUserId,
      //     appUserDisplayId: ApiData?.customerInfo?.appUserDisplayId,
      //     fullName: ApiData?.customerInfo?.fullName,
      //     age: ApiData?.customerInfo?.age ? ApiData?.customerInfo?.age : "",
      //     gender: ApiData?.customerInfo?.gender
      //       ? ApiData?.customerInfo?.gender
      //       : "",
      //     email: ApiData?.customerInfo?.email,
      //     phone: ApiData?.customerInfo?.phone,
      //     address: ApiData?.customerInfo?.address,
      //     uhid: "",
      //   },
      //   employerInfo: {
      //     employerId: ApiData?.employerInfo?.employerId
      //       ? ApiData?.employerInfo?.employerId
      //       : "",
      //     employerName: ApiData?.employerInfo?.employerName
      //       ? ApiData?.employerInfo?.employerName
      //       : "",
      //     employeeIdentityDocuments: ["", ""],
      //   },
      //   facilityInfo: {
      //     facilityId: ApiData?.facilityInfo?.facilityId,
      //     facilityName: ApiData?.facilityInfo?.facilityName,
      //     facilityType: "",
      //   },
      //   lineItems: ApiData?.lineItems.filter(
      //     (items: any) => items.status === LineItemStatus.CANCEL_REQUESTED
      //   ),
      //   rateCardInfo: ApiData?.rateCardInfo,
      //   creditAmount: refund,
      //   creditTo: {
      //     name: ApiData?.customerInfo?.fullName,
      //     address: ApiData?.customerInfo?.address,
      //     clientType: "", // creditAt?.clientType,
      //     refundMode: "", // creditAt?.refundMode,
      //     bankDetails: {
      //       accountName: "", //creditAt?.accountName,
      //       accountNo: "", //creditAt?.accountNo,
      //       ifsc: "", //creditAt?.ifsc
      //     },
      //   },
      //   templateInfo: { templateId: "", templateName: "" },
      //   notes: ApiData?.cancelInfo?.cancelReason,
      //   metaInfo: ApiData?.metaInfo,
      // };
  
      let cancelInfo = {
        cancelledAt: moment(new Date()).unix(),
        cancelledBy: "",
        cancelReason: reason,
        description: "",
      };
      if (ApiData === undefined || ApiData === null) {
      } else {
        ApiData.depositStatus = MedexOrderStatus.CANCELLATION_IN_PROGRESS;
        ApiData.cancelInfo = cancelInfo;
       // ApiData.amountPaid = paidAmount / 100;
      }
      console.log(ApiData, "ApiData while cancelled");
  
      const orderSchema = {
        ApiData,
        //   creditNote: creditNoteShema,
      };
      // console.log(orderSchema, "api data on console");
  
      // console.log(cancelledItems?.filter((itemstatus:any)=>itemstatus?.status===LineItemStatus?.CANCEL_REQUESTED),"cancelleditemsstatus");
  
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




    let cancelInfo = {
      cancelledAt: moment(new Date()).unix(),
      cancelledBy: "",
      cancelReason: reason,
      description: "",
    };
    // (ApiData.depositStatus = DepositStatus.CANCELLATION_IN_PROGRESS),
    //   (ApiData.refundInfo = creditAt);
console.log(ApiData,`ApiDataApiData`)
    // depositservice.createDeposit(ApiData).then((res) => {
    //   console.log(ApiData, "ApiData while cancelled");
    //   if (res?.data?.status === "Success") {
    //     setTitleDatavalue("Updated Successfully");
    //     setOpen(true);
    //     setOpenCancelRemarks(false);
    //     router.push("./depositDashboard");
    //   }
    // });

    const callingCheckout=()=>{
      let authorisedForCheckout=false
      console.log(preferenceResponse,'response from preference')
      preferenceResponse?.map((types:any)=>{
        if(types.preferenceType==='MEDEX_CHECKOUT'){
          console.log('coming in checkout')
          return authorisedForCheckout=true
        }
      })
      console.log(authorisedForCheckout,'authorisedForCheckoutauthorisedForCheckout')
      if(authorisedForCheckout){
        return createPaymentOrder()
      }else{
        setAlertMessage('Not authorised to go for checkout')
        setAlertMessageStatus(true)
      }
      
    }
  

  //console.log(ApiData.lineItems.filter((items:any)=>{items.isCancelled===true}).length,"length")
  return (
    <>
      <DailogBox
        open={open}
        setOpen={setOpen}
        titleDataValue={titleDataValue}
      />
      <AlertMesseages open={alertMessageStatus} setOpen={setAlertMessageStatus} message={alertMessage} />
      {/******************* View Log Model Starts From ReUsable modal Component*********************/}

      {/******************* View Log Model Starts From ReUsable modal Component*********************/}

      <div className="w-full">
        <div className="justify-between px-4 py-5 sm:px-6 flex gap-x-8 items-center text-sm">
          <div className="flex">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mx-4 my-2">
              {ApiData?.orderDisplayId
                ? ApiData?.orderDisplayId
                : ApiData?.customerInfo?.appUserDisplayId}
            </h3>

            <div
              className={
                ApiData?.depositStatus === DepositStatus.DEPOSITED
                  ? "flex-shrink-0 px-3 py-2 text-green-800 text-md text-base bg-green-100 rounded-full"
                  : ApiData?.depositStatus === DepositStatus.CONVERTED
                  ? "flex-shrink-0 px-3 py-2 text-yellow-800 text-md text-base bg-yellow-100 rounded-full"
                  : ApiData?.depositStatus ===
                    DepositStatus.CANCELLATION_IN_PROGRESS
                  ? "flex-shrink-0 px-3 py-2 text-blue-800 text-md text-base bg-blue-100 rounded-full"
                  : ApiData?.depositStatus === DepositStatus.CANCELLED
                  ? "flex-shrink-0 px-3 py-2 text-red-800 text-small text-base bg-red-200 rounded-full"
                  : ApiData?.depositStatus === DepositStatus.CLOSED
                  ? "flex-shrink-0 px-3 py-2 text-red-800 text-small text-base bg-red-200 rounded-full"
                  : ApiData?.depositStatus === DepositStatus.NEW
                  ? "flex-shrink-0 px-3 py-2 text-green-800  text-small text-base bg-green-100 rounded-full"
                  : "flex-shrink-0 px-3 py-2 text-green-800 text-md text-base bg-green-100 rounded-full"
              }
            >
              {ApiData?.depositStatus ? ApiData?.depositStatus : DepositStatus.NEW
                }
            </div>
          </div>

          <div className="flex">
            {/* {hidecancel ? " " : } */}
            {tableItemData.length > 0 && !hidecancel ? (
              <div className="justify-end float-right md:flex md:items-center">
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
                      onClick={callingCheckout}
                      // className="inline-flex items-center rounded-md border border-transparent bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                      className="m-2 inline-flex items-center px-4 py-2 border  text-base font-medium rounded-md text-white shadow-sm hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Checkout
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}

            <div>

              {console.log(DepositStatus.CONVERTED, "status")}
              {
              (ApiData?.depositStatus === DepositStatus.DEPOSITED ||
                ApiData?.depositStatus === DepositStatus.CONVERTED) &&
              !hidecancel ? (
                <button
                  onClick={cancelbillHandler}
                  type="submit"
                  className="inline-flex items-center px-4 py-2 my-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Cancel
                </button>
              ) : null}

              {hidecancel ? (
                <button
                  onClick={() => location.reload()}
                  type="submit"
                  className="inline-flex m-2 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Reset
                </button>
              ) : null}

              {hidecancel && (
                <button
                  type="submit"
                  onClick={(e) => ReviewButtonHandler()}
                  className={
                    ApiData?.cancelInfo?.cancelReason == 0
                      ? "m-2 inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                      : "m-2 inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  }
                >
                  Review
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div>
        <CancelRemarksDialogBox
          openCancelRemarks={openCancelRemarks}
          setOpenCancelRemarks={setOpenCancelRemarks}
          ApiData={ApiData}
          // creditAt={creditAt}
          // setCreditAt={setCreditAt}
          setApiSchemaData={setApiSchemaData}
          cancelPackage={cancelPackage}
          reason={reason}
          setReason={setReason}
          // blobUrl={blobUrl}
          // setBlobUrl={setBlobUrl}
          refundDetailsBank={refundDetailsBank}
          setRefundDetailsBank={setRefundDetailsBank}
          refundDetailsUpi={refundDetailsUpi}
          setRefundDetailsUpi={setRefundDetailsUpi}
          refundMode={refundMode}
          setRefundMode={setRefundMode}
        />
      </div>
    </>
  );
                
};

export default BillActionCenter;
