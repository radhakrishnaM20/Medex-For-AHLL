import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState, useEffect } from "react";
import { useRouter } from "next/router";
import Message from "../Billing/Message";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import { useForm, Controller } from "react-hook-form";
import AlertMesseages from "../Billing/AlertMesseages";
import patientDepositService from "../../services/patientDeposit.service";
import { DepositStatus, RefundTypes } from "../../models/MedexOrder";
import depositservice from "../../services/deposit.service";
import {
  returnPaymentType,
  snakeToCamelWithSpaces,
} from "../../utilities/commons";

const CancelRemarksDialogBox = ({
  setHideCancel,
  hideCancel,
  openCancelRemarks,
  setOpenCancelRemarks,
  ApiData,
  setApiSchemaData,
  cancelPackage,
  reason,
  setReason,
  depositStatusValue,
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
  const [disableSubmitButton, setDisableSubmitButton] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [refundDetailsBank, setRefundDetailsBank] = useState<any>({
    accountName: "",
    accountNo: "",
    ifsc: "",
    bankName: "",
    refundRemarks: "",
    paymentMode: "neft",
    accountType: "",
    refundMode: "",
    documents: [],
  });
  const [paymentModes, setPaymentModes] = useState<any[]>([]);
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<any>(null);
  const [showPaymentMode, setShowPaymentMode] = useState<boolean>(false);

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);

  const disableModule = () => {
    setOpenCancelRemarks(false);
  };

  function handlePaymentModes() {
    let paymentPreferences: any[] = getScopes.filter(
      (preferences: any) =>
        preferences.preferenceType === PREFERENCE_TYPES?.PAYMENT_MODES
    );
    let availableModes: any[] =
      paymentPreferences[0]?.preferenceInfo?.gateways.filter(
        (item: any) => item.isEnabled
      );
    let selectedVal = availableModes[0];
    setPaymentModes(availableModes);
    setSelectedPaymentMode({
      gatewayName:
        ApiData?.refundInfo?.paymentMode || selectedVal?.gatewayName,
    });
    setRefundDetailsBank((prevVal: any) => ({
      ...prevVal,
      ...ApiData?.refundInfo,
      paymentMode:
        ApiData?.refundInfo?.paymentMode || selectedVal?.gatewayName,
    }));
  }

  useEffect(() => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.CANCELLATION_REASONS
      );
      let oneHubScopes = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      let paymentModeScope = oneHubScopes[0]?.preferenceInfo?.billing?.billingPage?.config?.isRefundPayModeEnable;
      if (paymentModeScope) {
        handlePaymentModes();
        setShowPaymentMode(true);
      }
      setReasonList(
        scopesFromPreference[0]?.preferenceInfo?.cancellationReasons
      );
    }
  }, [getScopes?.length, reasonList]);

  // console.log("ApiDataApiData",ApiData)

  const reasonHandler = (e: any) => {
    setReason(e.target.value);

    if (ApiData?.cancelInfo === undefined || ApiData?.cancelInfo === null) {
    } else {
      ApiData.cancelInfo.cancelReason = reason;
    }
  };
  const getBankDetails = (e: any) => {
    const { name, value } = e.target;
    // Adding validations for each field
    let newValue = value;
    switch (name) {
      case "bankName":
      case "accountName":
        newValue = value.replace(/[^a-zA-Z\s]/g, ""); // Allow only alphabets and spaces
        break;
      case "accountNo":
        newValue = value.replace(/\D/g, ""); // Allow only numbers
        break;
      case "ifsc":
      case "referenceNo":
        newValue = value.replace(/[^a-zA-Z0-9]/g, ""); // Allow only alphanumeric characters
        break;
      default:
        break;
    }

    if (refundDetailsBank.paymentMode) {
      setRefundDetailsBank({
        ...refundDetailsBank,
        [name]: newValue,
      });
    } else {
      setRefundDetailsBank({
        ...refundDetailsBank,
        paymentMode: refundDetailsBank?.paymentMode || paymentModes[0]?.gatewayName,
        [name]: newValue,
      });
    }
  };

  function handlePaymentModeChange(e: any): void {
    let val: string = e.target.value;
    let selectedVal = paymentModes.find(
      (item: any) => item?.gatewayName === val
    );
    setSelectedPaymentMode(selectedVal);
    getBankDetails(e);
  }
  function isNullOrEmpty(value?: string | null): boolean {
    return value === null || value === undefined || value.trim() === "";
  }

  const handleValidation = async () => {
    let patientDepositExists = false;

    if(isNullOrEmpty(refundDetailsBank?.refundMode)){
      setAlertMessage("Please Select Refund Mode");
      setAlertMessageStatus(true);
      return;
    }
    if (refundDetailsBank?.refundMode === RefundTypes?.NON_REFUNDABLE) {
      await patientDepositService
        .getPatientDepositByAppUserId(ApiData?.customerInfo?.appUserId)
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
        ApiData.refundInfo = refundDetailsBank;
        setApiSchemaData(() => ApiData);
        cancelPackage();
        setDisableSubmitButton(true);
      }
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

    setHideCancel(false);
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
                      {ApiData?.depositStatus === DepositStatus?.DEPOSITED ? (
                        <option value="cancelWithoutRefundable">
                          Cancel-Without-Refund
                        </option>
                      ) : null}
                    </select>
                  </div>
                  {(refundDetailsBank?.refundMode === RefundTypes?.REFUNDABLE && showPaymentMode) ? (
                    <div className="flex flex-col gap-1">
                      <label htmlFor="paymentMode">
                        Payment Mode <span className="text-red-500">*</span>
                      </label>
                      <select
                        onChange={(e: any) => handlePaymentModeChange(e)}
                        value={selectedPaymentMode?.gatewayName || "neft"}
                        name="paymentMode"
                        placeholder="Select Payment Mode"
                        className="w-full p-2 border rounded-md"
                        id="paymentMode"
                      >
                        <option value="">Select Payment Mode</option>
                        {paymentModes.map((item: any) => (
                          <option
                            key={`${item?.gatewayName}`}
                            value={item?.gatewayName}
                          >
                            {snakeToCamelWithSpaces(item?.gatewayName)}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div></div>
                  )}
                  <Message
                    ApiData={ApiData}
                    refundDetailsBank={refundDetailsBank}
                    setRefundDetailsBank={setRefundDetailsBank}
                    getBankDetails={getBankDetails}
                  />
                  <div className="sm:flex sm:items-start">
                    <Dialog.Title
                      as="h3"
                      className="w-500 text-md mt-10 leading-6 font-medium text-gray-900 ml-5"
                    >
                      Reason for Cancellation{" "}
                      <span className="text-red-600">*</span>
                    </Dialog.Title>
                    <Dialog.Title
                      as="h3"
                      className="w-500 text-lg mt-10 leading-6 font-medium text-gray-900"
                    >
                      <div>
                        <div className="">
                          <div className="mr-4">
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
                          <div className="md:flex md:items-center mb-6 mt-5"></div>
                        </div>
                      </div>
                    </Dialog.Title>
                  </div>
                </div>
                <div className="flex justify-center">
                  {disableSubmitButton === false ? (
                    <button
                      type="button"
                      // disabled= { reason.length > 0 ? disabled : false }
                      onClick={handleValidation}
                      className={
                        reason === undefined || reason === null || reason === ""
                          ? "mb-10 inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gray-400"
                          : "mb-10 inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                      }
                      //  onClickCapture={}
                    >
                      Submit
                    </button>
                  ) : null}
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
