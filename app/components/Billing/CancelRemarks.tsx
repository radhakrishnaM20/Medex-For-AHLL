import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useState } from "react";
import { useRouter } from "next/router";
import Message from "../Billing/Message";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { Select } from "antd";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import { useForm, Controller } from "react-hook-form";
import AlertMesseages from "../Billing/AlertMesseages";
import patientDepositService from "../../services/patientDeposit.service";
import OrderStatus from "./OrdersStatus";

const CancelRemarksDialogBox = ({
  openCancelRemarks,
  setOpenCancelRemarks,
  ApiData,
  setApiSchemaData,
  cancelPackage,
  reason,
  setReason,
  cancelRequestedCount
}: any) => {
  const router = useRouter();
  const {
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm();
  const [reasonList, setReasonList] = useState<any>([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [disableSubmitButton, setDisableSubmitButton] = useState(false)
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [refundDetailsBank, setRefundDetailsBank] = useState<any>({
    accountName: "",
    accountNo: "",
    ifsc: "",
    bankName: "",
    refundRemarks: "",
    accountType: "",
    refundMode: "",
    documents: [],
  });

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);

  const disableModule = () => {
    setOpenCancelRemarks(false);
  };
  console.log("ApiDataApiDataApiDataApiDataApiDataApiDataApiData",ApiData, ApiData?.lineItems?.length)

  const getBankDetails = (e: any) => {
    const { name, value } = e.target;

    // Adding validations for each field
    let newValue = value;
    if (name === "accountName") {
      // Allow only alphabets and spaces
      newValue = value.replace(/[^a-zA-Z\s]/g, "");
    } else if (name === "accountNo") {
      // Allow only numbers
      newValue = value.replace(/\D/g, "");
    } else if (name === "ifsc") {
      // Allow only alphanumeric characters
      newValue = value.replace(/[^a-zA-Z0-9]/g, "");
    } else if (name === "bankName") {
      // Allow only alphabets and spaces
      newValue = value.replace(/[^a-zA-Z\s]/g, "");
    }

    setRefundDetailsBank({
      ...refundDetailsBank,
      [name]: newValue,
    });
  };
  useEffect(() => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.CANCELLATION_REASONS
      );
      setReasonList(
        scopesFromPreference[0]?.preferenceInfo?.cancellationReasons
      );
    }
    let lineItemLength :any = 0;
    lineItemLength = ApiData.lineItems?.lenhth 
    console.log("lineItemLength",lineItemLength, cancelRequestedCount)
  }, [getScopes?.length, reasonList]);

  const reasonHandler = (e: any) => {
    setReason(e.target.value);
    if (ApiData?.cancelInfo === undefined || ApiData?.cancelInfo === null) {
    } else {
      ApiData.cancelInfo.cancelReason = reason;
    }
  };
  
  const handleValidation = async () => {
  
    let patientDepositExists = false
    if (Number(ApiData?.lineItems?.[0]?.sponsorshipInfo?.sponsorship) >= 100 || ApiData?.dueAmount > 0) {
      cancelPackage();
    } else {
      if (refundDetailsBank?.refundMode === "nonRefundable") {
        await patientDepositService
          .getPatientDepositByAppUserId(ApiData?.customerInfo?.appUserId)
          .then((res) => {
            res?.data?.singlePatientDepositData === null ? patientDepositExists = false : patientDepositExists = true
          });
      }

      if (refundDetailsBank?.refundMode === "nonRefundable" && !patientDepositExists) {
        setAlertMessage(
          "Please Create Patient Deposit or Choose Another Refund Mode"
        );
        setAlertMessageStatus(true);
      }
      else if (
        (refundDetailsBank?.refundMode === "refundable" &&
          (refundDetailsBank?.accountName === "" ||
            refundDetailsBank?.accountNo === "" ||
            refundDetailsBank?.ifsc === "" ||
            refundDetailsBank?.bankName === "" ||
            refundDetailsBank?.accountType === "")) ||
        refundDetailsBank?.refundMode === ""
      ) {
        setAlertMessage("Please enter all details accordingly...");
        setAlertMessageStatus(true);
        return;
      } else if (
        reason?.length == 0 ||
        reason === undefined ||
        reason === null ||
        reason === ""
      ) {
        setAlertMessage("Please select Reason for Cancellation");
        setAlertMessageStatus(true);
        return;
      } else {
        ApiData.refundInfo = refundDetailsBank;
        setApiSchemaData(() => ApiData);
        cancelPackage();
        setDisableSubmitButton(true);
      }
      
    }
    
  };

  return (
    <Transition.Root show={openCancelRemarks} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={setOpenCancelRemarks}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative bg-onPrimary rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-lg sm:w-full">
                <div className="bg-onPrimary px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  {
                    (Number(ApiData?.lineItems?.[0]?.sponsorshipInfo?.sponsorship) >= 100 || ApiData?.dueAmount > 0) ?
                      null :
                      <>
                        <div className="text-left px-5">
                          <label className="text-sm">
                            Refund Mode <span className="text-red-600 pr-2">*</span>
                          </label>
                          <select
                            id="refundMode"
                            name="refundMode"
                            value={refundDetailsBank?.refundMode}
                            onChange={(e) => getBankDetails(e)}
                          >
                            <option value=""> Select </option>
                            <option value="refundable">Refundable</option>
                            <option value="nonRefundable">Non-Refundable</option>
                            {(cancelRequestedCount === ApiData?.lineItems?.length || (cancelRequestedCount === ApiData?.lineItems?.length && ApiData?.status !== MedexOrderStatus?.CLOSED)) ? <option value="cancelWithoutRefundable">Cancel-Without-Refundable</option> : null}
                          </select>

                        </div>
                        <Message
                          ApiData={ApiData}
                          refundDetailsBank={refundDetailsBank}
                          setRefundDetailsBank={setRefundDetailsBank}
                          getBankDetails={getBankDetails}
                        />
                      </>
                  }

                  <div className="sm:items-start pt-2">
                    <Dialog.Title
                      as="h3"
                      className="w-500 text-sm leading-6 font-medium text-gray-900 ml-5"
                    >
                      Reason for Cancellation{" "}
                      <span className="text-red-600">*</span>
                    </Dialog.Title>
                    <Dialog.Title
                      as="h3"
                      className="w-500 text-md leading-6 font-medium text-gray-900"
                    >
                      <div>
                        <div className="">
                          <div className="pl-4 ml-1">
                            <Controller
                              render={({ field }) => (
                                <select
                                  {...field}
                                  id="reason"
                                  name="reason"
                                  required
                                  value={reason}
                                  // className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  placeholder="Please select reason"
                                  onChange={(e) => reasonHandler(e)}
                                >
                                  <option hidden>Select</option>
                                  {reasonList?.map((reason: any, idx: any) => (
                                    <option
                                      key={idx}
                                      value={reason}
                                      style={{ marginLeft: "20px" }}
                                    >
                                      {reason}
                                    </option>
                                  ))}
                                </select>
                              )}
                              name="Please select reason"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.reason &&
                              errors.reason.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Reason is required
                                </p>
                              )}
                          </div>
                        </div>
                      </div>
                    </Dialog.Title>
                  </div>
                </div>
                <div className="flex justify-center">
                  {
                    disableSubmitButton === false ?
                    <button
                    type="button"
                    onClick={handleValidation}
                    disabled={ reason === undefined || reason === null || reason ===  "" }
                    className={
                      reason === undefined || reason === null || reason === ""
                        ? "mb-10 inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gray-400"
                        : "mb-10 inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    }
                  >
                    Submit
                  </button>: null
                  }
                
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
        <AlertMesseages
          open={alertMessageStatus}
          setOpen={setAlertMessageStatus}
          message={alertMessage}
        />
      </Dialog>
    </Transition.Root>
  );
};
export default CancelRemarksDialogBox;
