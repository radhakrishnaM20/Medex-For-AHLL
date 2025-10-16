import { useState, useEffect } from "react";
import styled from "styled-components";
import { Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import moment from "moment";
import { MedexOrderStatus, MedexOrderType, RefundTypes } from "../../models/MedexOrder";
import ordersService from "../../services/orders.service";
import router, { Router, useRouter } from "next/router";
import patientDepositService from "../../services/patientDeposit.service";
import AlertMesseages from "./AlertMesseages";

const RetailValueTransferModal = ({
  ApiData,
  show,
  onClose,
  children,
  retailValueTransferItem,
  apiData,
  setApiSchemaData,
  title,
  documentsRequired,
  setDocumentsRequired,
  tableItemData,
  setTableItemData,
  refundDetailsBank,
  setRefundDetailsBank,
  collectRefundDetails,
  setCollectRefundDetails,
}: any) => {
  const [isBrowser, setIsBrowser] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [disableSubmitButton, setDisableSubmitButton] = useState(false);

  // console.log(apiData, "apiSchemaDataapiSchemaData-11111");
  function isNullOrEmpty(value?: string | null): boolean {
    return value === null || value === undefined || value.trim() === "";
  }

  const handleValidation = async () => {
    let patientDepositExists = false;
    
    if (collectRefundDetails) {
      if(isNullOrEmpty(refundDetailsBank?.refundMode)){
        setAlertMessage("Please Select Refund Mode");
        setAlertMessageStatus(true);
        return;
      }
      if (refundDetailsBank?.refundMode === RefundTypes?.NON_REFUNDABLE) {
        await patientDepositService
          .getPatientDepositByAppUserId(apiData?.customerInfo?.appUserId)
          .then((res) => {
            res?.data?.singlePatientDepositData === null
              ? (patientDepositExists = false)
              : (patientDepositExists = true);
          });
      }

      if (
        refundDetailsBank?.refundMode === RefundTypes?.NON_REFUNDABLE &&
        !patientDepositExists
      ) {
        setAlertMessage(
          "Please Create Patient Deposit or Choose Another Refund Mode"
        );
        setAlertMessageStatus(true);
      } else if (refundDetailsBank?.refundMode === RefundTypes?.REFUNDABLE) {
        if (
          (refundDetailsBank?.paymentMode === "neft" &&
            (refundDetailsBank?.accountName === "" ||
              refundDetailsBank?.accountNo === "" ||
              refundDetailsBank?.ifsc === "" ||
              refundDetailsBank?.bankName === "" ||
              refundDetailsBank?.accountType === "")) ||
          isNullOrEmpty(refundDetailsBank?.refundMode)
        ) {
          setAlertMessage("Please enter all details accordingly...");
          setAlertMessageStatus(true);
          return;
        } else if (
          refundDetailsBank?.paymentMode.includes("card") &&
          (refundDetailsBank?.referenceNo === "" ||
            refundDetailsBank?.referenceNo === undefined ||
            refundDetailsBank?.cardNo === "" ||
            refundDetailsBank?.cardNo === undefined ||
            refundDetailsBank?.cardType === "" ||
            refundDetailsBank?.cardType === undefined)
        ) {
          setAlertMessage("Please enter all details accordingly...");
          setAlertMessageStatus(true);
        } else if (
          refundDetailsBank?.paymentMode.includes("upi") &&
          (refundDetailsBank?.referenceNo === "" ||
            refundDetailsBank?.referenceNo === undefined ||
            refundDetailsBank?.selectBank === "" ||
            refundDetailsBank?.selectBank === undefined)
        ) {
          setAlertMessage("Please enter all details accordingly...");
          setAlertMessageStatus(true);
        } else if (
          refundDetailsBank?.paymentMode !== "neft" &&
          (refundDetailsBank?.referenceNo === "" ||
            refundDetailsBank?.referenceNo === undefined)
        ) {
          setAlertMessage("Please enter all details accordingly...");
          setAlertMessageStatus(true);
          return;
        } else {
          apiData.refundInfo = refundDetailsBank;
          setApiSchemaData(() => apiData);
          retailValueTransferItem();
        }
      } else {
        apiData.refundInfo = refundDetailsBank;
        setApiSchemaData(() => apiData);
        retailValueTransferItem();
      }
    } else {
      apiData.refundInfo = refundDetailsBank;
      setApiSchemaData(() => apiData);
      retailValueTransferItem();
    }
    // console.log(apiData, "retailValue Transfer Case");
    setDisableSubmitButton(true);
  };

  const handleCloseClick = (e: any) => {
    e.preventDefault();
    onClose();
  };
  function refreshPage() {
    window.location.reload();
  }

  const closeWindow = () => {
    apiData.valueTransferInfo.lineItems = [];
    onClose(true);
  };

  return (
    <>
      <Transition.Root show={show} as={Fragment}>
        <Dialog
          as="div"
          className="fixed z-10 inset-0 overflow-y-auto"
          onClose={setIsBrowser}
        >
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            </Transition.Child>

            <span
              className="hidden sm:inline-block sm:align-middle sm:h-screen"
              aria-hidden="true"
            >
              &#8203;
            </span>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle max-w-5xl sm:w-full sm:p-6">
                <div>
                  <div className="mt-3 text-center sm:mt-5">
                    <div className="mt-2">{children}</div>
                  </div>
                </div>

                <div className="flex flex-row justify-end">
                  {/* {
                    disableSubmitButton === false ?
                  <> */}
                  <div className="p-2 m-2 mt-5 sm:mt-6">
                    <button
                      type="button"
                      className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                      //   onClick={() => refreshPage()}
                      onClick={closeWindow}
                    >
                      Close
                    </button>
                  </div>
                  <div className="p-2 m-2 mt-5 sm:mt-6">
                    <button
                      type="button"
                      className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                      onClick={() => handleValidation()}
                      // disabled={disableSubmitButton ? true :false }
                    >
                      Submit
                    </button>
                  </div>
                  {/* </>: null } */}
                </div>
              </div>
            </Transition.Child>
          </div>
          <AlertMesseages
            open={alertMessageStatus}
            setOpen={setAlertMessageStatus}
            message={alertMessage}
          />
        </Dialog>
      </Transition.Root>
    </>
  );
};

const StyledModalBody = styled.div`
  padding-top: 10px;
`;

const StyledModalHeader = styled.div`
  display: flex;
  justify-content: flex-end;
  font-size: 25px;
`;

const StyledModal = styled.div`
  background: white;
  width: 900px;
  height: 900px;
  border-radius: 15px;
  padding: 15px;
`;
const StyledModalOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: rgba(0, 0, 0, 0.5);
`;

export default RetailValueTransferModal;
