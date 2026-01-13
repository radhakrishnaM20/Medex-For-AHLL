import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import Message from "../Billing/Message";
import { MedexOrderStatus, RefundTypes } from "../../models/MedexOrder";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import { useForm, Controller } from "react-hook-form";
import AlertMesseages from "../Billing/AlertMesseages";
import patientDepositService from "../../services/patientDeposit.service";
import OrderStatus from "./OrdersStatus";
import ordersService from "../../services/orders.service";
import Loader from "./Loader";
import Model from "./model";
import "antd/dist/antd.css";
import { RootState } from "../../redux/store";
import {
  returnPaymentType,
  snakeToCamelWithSpaces,
} from "../../utilities/commons";

const CancelRemarksDialogBox = ({
  openCancelRemarks,
  setOpenCancelRemarks,
  ApiData,
  setApiSchemaData,
  cancelPackage,
  reason,
  setReason,
  cancelRequestedCount,
  disabled,
}: any) => {
  const router: NextRouter = useRouter();
  const {
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm();
  const { decodedTokenInfo } = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const [reasonList, setReasonList] = useState<any>([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [disableSubmitButton, setDisableSubmitButton] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [refBillNo, setRefBillNo] = useState();
  const [refBillDetail, setRefBillDetails] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [refundDetailsBank, setRefundDetailsBank] = useState<any>({
    accountName: "",
    accountNo: "",
    ifsc: "",
    bankName: "",
    refundRemarks: "",
    accountType: "",
    refundMode: "",
    paymentMode: "neft",
    documents: []
  });
  const [controlDisbale, setControlDisbale] = useState(false);
  const [paymentModes, setPaymentModes] = useState<any[]>([]);
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<any>(null);
  const [showPaymentMode, setShowPaymentMode] = useState<boolean>(false);

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);

  const disableModule = () => {
    setOpenCancelRemarks(false);
  };

  async function handlePaymentModes() {
    if (router.query.orderId) {
      let getOrderInfo: any = await ordersService.getOrderByOrderId(
        router.query.orderId,
        decodedTokenInfo?.facility?.facilityId
      );
      let paymentPreferences: any[] = getScopes.filter(
        (preferences: any) =>
          preferences.preferenceType === PREFERENCE_TYPES?.PAYMENT_MODES
      );
      let availableModes: any[] =
        paymentPreferences[0]?.preferenceInfo?.gateways.filter(
          (item: any) => item.isEnabled
        );
      let paymentModesList: any[] = getOrderInfo?.data?.order?.payments?.map(
        (item: any) => {
          return item?.paymentGateway;
        }
      );
      let selectedVal = availableModes?.find((item: any) =>
        paymentModesList?.includes(returnPaymentType(item?.gatewayName))
      );
      setPaymentModes(availableModes);
      setSelectedPaymentMode({ gatewayName: ApiData?.refundInfo?.paymentMode || selectedVal?.gatewayName });
      setRefundDetailsBank({
        ...ApiData?.refundInfo,
        paymentMode: ApiData?.refundInfo?.paymentMode || selectedVal?.gatewayName,
      });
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

  // console.log(disabled, refundDetailsBank, "disbaleddisbaleddisbaleddisbaleddisbaled");
  useEffect(() => {
    // debugger;
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.CANCELLATION_REASONS
      );
      setReasonList(
        scopesFromPreference[0]?.preferenceInfo?.cancellationReasons
      );
    }
    let oneHubScopes = getScopes?.filter(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
    );
    let paymentModeScope = oneHubScopes[0]?.preferenceInfo?.billing?.billingPage?.config?.isRefundPayModeEnable;
    if (paymentModeScope) {
      setShowPaymentMode(paymentModeScope);
      handlePaymentModes();
    }
    let lineItemLength: any = 0;
    lineItemLength = ApiData?.lineItems?.length;
    if (controlDisbale === true) {
      setRefBillNo(() => ApiData?.cancelRefBillNo);
      getOrderdetailsByBillNo(ApiData?.cancelRefBillNo);
    }
  }, [getScopes?.length, reasonList, router.query]);

  const reasonHandler = (e: any) => {
    if (e.target.value === "null") {
      setReason(() => "");
    } else {
      setReason(e.target.value);
    }
    if (ApiData?.cancelInfo === undefined || ApiData?.cancelInfo === null) {
    } else {
      ApiData.cancelInfo.cancelReason = reason;
    }
  };

  function isNullOrEmpty(value?: string | null): boolean {
    return value === null || value === undefined || value.trim() === "";
  }

  const handleValidation = async () => {
    setOpenModal(() => true);
    let patientDepositExists = false;
    if (
      Number(ApiData?.lineItems?.[0]?.sponsorshipInfo?.sponsorship) >= 100 ||
      ApiData?.dueAmount > 0
    ) {
      ApiData.cancelRefBillNo = refBillNo;
      setApiSchemaData(() => ApiData);
      cancelPackage();
    } else {
      if (Number(ApiData?.totalAfterDiscount) > 0 && Number(ApiData?.amountPaid) > 0 && isNullOrEmpty(refundDetailsBank?.refundMode)) {
        setAlertMessage("Please Select Refund Mode");
        setAlertMessageStatus(true);
        setOpenModal(() => false);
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
        setOpenModal(() => false);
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
          setOpenModal(() => false);
          return;
        } else if (
          refundDetailsBank?.paymentMode.includes("card") &&
          ((refundDetailsBank?.referenceNo === "" ||
            refundDetailsBank?.referenceNo === undefined) ||
            (refundDetailsBank?.cardNo === "" ||
              refundDetailsBank?.cardNo === undefined) ||
            (refundDetailsBank?.cardType === "" ||
              refundDetailsBank?.cardType === undefined))
        ) {
          setAlertMessage("Please enter all details accordingly...");
          setAlertMessageStatus(true);
          setOpenModal(() => false);
        } else if (
          refundDetailsBank?.paymentMode.includes("upi") &&
          ((refundDetailsBank?.referenceNo === "" ||
            refundDetailsBank?.referenceNo === undefined) ||
            (refundDetailsBank?.selectBank === "" ||
              refundDetailsBank?.selectBank === undefined))
        ) {
          setAlertMessage("Please enter all details accordingly...");
          setAlertMessageStatus(true);
          setOpenModal(() => false);
        } else if (
          refundDetailsBank?.paymentMode !== "neft" &&
          (refundDetailsBank?.referenceNo === "" ||
            refundDetailsBank?.referenceNo === undefined)
        ) {
          setAlertMessage("Please enter all details accordingly...");
          setAlertMessageStatus(true);
          setOpenModal(() => false);
          return;
        } else {
          ApiData.refundInfo = refundDetailsBank;
          ApiData.cancelRefBillNo = refBillNo;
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
        setAlertMessage("Please Select Reason For Cancellation");
        setAlertMessageStatus(true);
        setOpenModal(() => false);
        return;
      } else if (
        refBillNo === undefined ||
        refBillNo === null ||
        refBillNo === "" ||
        refBillNo === " "
      ) {
        setAlertMessage("Please Enter New Bill.No");
        setAlertMessageStatus(true);
        setOpenModal(() => false);
        return;
      } else {
        ApiData.refundInfo = refundDetailsBank;
        ApiData.cancelRefBillNo = refBillNo;
        setApiSchemaData(() => ApiData);
        cancelPackage();
        setDisableSubmitButton(true);
      }
    }
    setOpenModal(() => false);
  };

  const getOrderdetailsByBillNo = async (objRefBillNo: any) => {
    setLoading(() => true);
    try {
      if (objRefBillNo) {
        let orderBillId: any = await ordersService.getOrderByOrderBillId(
          objRefBillNo
        );
        if (orderBillId?.data?.order) {
          setRefBillDetails(() => orderBillId?.data?.order);
        } else {
          setAlertMessage(`No data found against bill no : ${objRefBillNo}`);
          setAlertMessageStatus(true);
        }
      } else {
        if (controlDisbale === false) {
          setAlertMessage("Please enter bill no");
          setAlertMessageStatus(true);
        }
      }
    } catch (error: any) {
      setAlertMessage(`${error?.message}`);
      setAlertMessageStatus(true);
    }
    setLoading(() => false);
  };
  const close = () => {
    setOpenCancelRemarks(false);
    setOpenModal(() => false);
  };
  useEffect(() => {
    console.log("Disabled State Updated:", disabled);
    setControlDisbale(() => disabled);
  }, [disabled, ApiData]);

  function handlePaymentModeChange(e: any): void {
    let val: string = e.target.value;
    let selectedVal = paymentModes.find(
      (item: any) => item?.gatewayName === val
    );
    setSelectedPaymentMode(selectedVal);
    getBankDetails(e);
  }

  return (
    <>
      <div>
        <Model onClose={() => setOpenModal(false)} show={openModal} />
      </div>
      <Transition.Root show={openCancelRemarks} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-10"
          onClose={setOpenCancelRemarks}
        >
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
                <Dialog.Panel className="relative bg-onPrimary rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 w-3/4">
                  <div className="absolute top-0 right-0 m-3 flex items-center">
                    <button
                      type="button"
                      className="btn-close box-content w-6 h-7 text-gray-900 border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                      onClick={() => close()}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-7 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="3"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                  <div className="bg-onPrimary px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                    {(Number(
                      ApiData?.lineItems?.[0]?.sponsorshipInfo?.sponsorship
                    ) === 100 || Number(ApiData?.dueAmount) > 0) ? (
                      <>
                        <div className="grid grid-cols-2 gap-4 items-center">
                          {/* Reason for Cancellation */}
                          <div className="col-span-1">
                            <h3 className="text-sm font-medium text-gray-900">
                              Reason for Cancellation{" "}
                              <span className="text-red-600">*</span>
                            </h3>
                            <div className="mt-1">
                              <Controller
                                render={({ field }) => (
                                  <select
                                    {...field}
                                    id="reason"
                                    name="reason"
                                    required
                                    disabled={controlDisbale}
                                    value={reason}
                                    className="w-full mt-1 p-2 border rounded-md"
                                    placeholder="Please select reason"
                                    onChange={(e) => reasonHandler(e)}
                                  >
                                    <option>Select</option>
                                    {reasonList?.map(
                                      (reason: any, idx: any) => (
                                        <option
                                          key={idx}
                                          value={reason}
                                          style={{ marginLeft: "20px" }}
                                        >
                                          {reason}
                                        </option>
                                      )
                                    )}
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
                          <div className="col-span-1">
                            <label className="text-sm ml-1">
                              New Bill No{" "}
                              <span className="text-red-600">*</span>
                            </label>
                            <input
                              type="text"
                              name="txtRefBillNo"
                              maxLength={20}
                              id="txtRefBillNo"
                              disabled={controlDisbale}
                              className="w-full border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                              value={refBillNo}
                              onChange={(e: any) => {
                                setRefBillNo(e.target.value);
                              }}
                              placeholder="New Bill No"
                            />
                          </div>
                          <div className="col-span-1">
                            {controlDisbale === false && refBillNo ? (
                              <button
                                type="button"
                                onClick={() =>
                                  getOrderdetailsByBillNo(refBillNo)
                                }
                                placeholder="Get bill details"
                                className="inline-flex items-center px-4 py-2 mt-6 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-300 hover:bg-primary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                              >
                                Get Details
                              </button>
                            ) : null}
                          </div>
                          {loading ? <Loader loading={loading} /> : null}
                        </div>
                        {refBillDetail ? (
                          <div className="grid grid-cols-6 gap-4 mt-4 items-center px-5">
                            <div className="text-left">
                              <label className="text-sm">Order Status :</label>
                            </div>
                            <div>{refBillDetail?.status}</div>
                            <div>
                              <label className="text-sm">Order Type :</label>
                            </div>
                            <div>{refBillDetail?.orderType}</div>
                            <div>
                              <label className="text-sm">Total Amount :</label>
                            </div>
                            <div>{refBillDetail?.totalAmount}</div>

                            <div className="text-left">
                              <label className="text-sm">
                                After Disc.Amt :
                              </label>
                            </div>
                            <div>{refBillDetail?.totalAfterDiscount}</div>
                            <div>
                              <label className="text-sm">Paid Amount :</label>
                            </div>
                            <div>{refBillDetail?.amountPaid}</div>
                            <div>
                              <label className="text-sm">Due Amount :</label>
                            </div>
                            <div>{refBillDetail?.dueAmount}</div>
                          </div>
                        ) : ApiData?.status ===
                          MedexOrderStatus?.CANCELLATION_IN_PROGRESS &&
                          refBillNo &&
                          !refBillDetail ? (
                          "Bill No is not validated"
                        ) : null}
                        <Message
                          ApiData={ApiData}
                          refundDetailsBank={refundDetailsBank}
                          setRefundDetailsBank={setRefundDetailsBank}
                          getBankDetails={getBankDetails}
                          disabled={controlDisbale}
                        />
                      </>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-4 items-center">
                          {/* Refund Mode */}
                          <div className="grid grid-cols-2 gap-4 mt-2">
                            {
                              ApiData?.payments?.length > 0 &&
                              <div>
                                <label className="text-sm">
                                  Refund Mode{" "}
                                  <span className="text-red-600 pr-2">*</span>
                                </label>
                                <select
                                  id="refundMode"
                                  name="refundMode"
                                  disabled={controlDisbale}
                                  value={
                                    refundDetailsBank?.refundMode
                                      ? refundDetailsBank?.refundMode
                                      : ApiData?.refundInfo?.refundMode
                                  }
                                  onChange={(e) => getBankDetails(e)}
                                  className="w-full mt-1 p-2 border rounded-md"
                                >
                                  <option value=""> Select </option>
                                  <option value="refundable">Refundable</option>
                                  <option value="nonRefundable">
                                    Non-Refundable
                                  </option>
                                  {cancelRequestedCount ===
                                    ApiData?.lineItems?.length ||
                                    (cancelRequestedCount ===
                                      ApiData?.lineItems?.length &&
                                      ApiData?.status !==
                                      MedexOrderStatus?.CLOSED) ? (
                                    <option value="cancelWithoutRefundable">
                                      Cancel-Without-Refund
                                    </option>
                                  ) : null}
                                </select>
                              </div>
                            }
                            {(refundDetailsBank?.refundMode === RefundTypes?.REFUNDABLE && showPaymentMode) ? (
                              <div className="flex flex-col gap-1">
                                <label htmlFor="paymentMode">
                                  Payment Mode{" "}
                                  <span className="text-red-500">*</span>
                                </label>
                                <select
                                  onChange={(e: any) =>
                                    handlePaymentModeChange(e)
                                  }
                                  value={
                                    selectedPaymentMode?.gatewayName || "neft"
                                  }
                                  disabled={controlDisbale}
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
                          </div>
                          {/* Reason for Cancellation */}
                          <div className="col-span-1">
                            <h3 className="text-sm font-medium text-gray-900">
                              Reason for Cancellation{" "}
                              <span className="text-red-600">*</span>
                            </h3>
                            <div className="mt-1">
                              <Controller
                                render={({ field }) => (
                                  <select
                                    {...field}
                                    id="reason"
                                    name="reason"
                                    required
                                    disabled={controlDisbale}
                                    value={reason}
                                    className="w-full mt-1 p-2 border rounded-md"
                                    placeholder="Please select reason"
                                    onChange={(e) => reasonHandler(e)}
                                  >
                                    <option>Select</option>
                                    {reasonList?.map(
                                      (reason: any, idx: any) => (
                                        <option
                                          key={idx}
                                          value={reason}
                                          style={{ marginLeft: "20px" }}
                                        >
                                          {reason}
                                        </option>
                                      )
                                    )}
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
                          <div className="col-span-1">
                            <label className="text-sm ml-1">
                              New Bill No{" "}
                              <span className="text-red-600">*</span>
                            </label>
                            <input
                              type="text"
                              name="txtRefBillNo"
                              maxLength={20}
                              id="txtRefBillNo"
                              disabled={controlDisbale}
                              className="w-full border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                              value={refBillNo}
                              onChange={(e: any) => {
                                setRefBillNo(e.target.value);
                              }}
                              placeholder="New Bill No"
                            />
                          </div>
                          <div className="col-span-1">
                            {controlDisbale === false && refBillNo ? (
                              <button
                                type="button"
                                onClick={() =>
                                  getOrderdetailsByBillNo(refBillNo)
                                }
                                placeholder="Get bill details"
                                className="inline-flex items-center px-4 py-2 mt-6 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-300 hover:bg-primary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                              >
                                Get Details
                              </button>
                            ) : null}
                          </div>
                          {loading ? <Loader loading={loading} /> : null}
                        </div>
                        {refBillDetail ? (
                          <div className="grid grid-cols-6 gap-4 mt-4 items-center px-5">
                            <div className="text-left">
                              <label className="text-sm">Order Status :</label>
                            </div>
                            <div>{refBillDetail?.status}</div>
                            <div>
                              <label className="text-sm">Order Type :</label>
                            </div>
                            <div>{refBillDetail?.orderType}</div>
                            <div>
                              <label className="text-sm">Total Amount :</label>
                            </div>
                            <div>{refBillDetail?.totalAmount}</div>

                            <div className="text-left">
                              <label className="text-sm">
                                After Disc.Amt :
                              </label>
                            </div>
                            <div>{refBillDetail?.totalAfterDiscount}</div>
                            <div>
                              <label className="text-sm">Paid Amount :</label>
                            </div>
                            <div>{refBillDetail?.amountPaid}</div>
                            <div>
                              <label className="text-sm">Due Amount :</label>
                            </div>
                            <div>{refBillDetail?.dueAmount}</div>
                          </div>
                        ) : ApiData?.status ===
                          MedexOrderStatus?.CANCELLATION_IN_PROGRESS &&
                          refBillNo &&
                          !refBillDetail ? (
                          "Bill No is not validated"
                        ) : null}
                        <Message
                          ApiData={ApiData}
                          refundDetailsBank={refundDetailsBank}
                          setRefundDetailsBank={setRefundDetailsBank}
                          getBankDetails={getBankDetails}
                          disabled={controlDisbale}
                        />
                      </>
                    )}

                    <>
                      <div className="grid grid-cols-2 gap-4"></div>
                    </>
                    {/* : null
                      }
                    </> */}
                  </div>
                  <div className="flex justify-center">
                    {controlDisbale === false ? (
                      disableSubmitButton === false ? (
                        <button
                          type="button"
                          onClick={handleValidation}
                          disabled={
                            (reason === undefined ||
                              reason === null ||
                              reason === "") ||
                            (refBillNo === undefined ||
                              refBillNo === null ||
                              refBillNo === "")
                          }
                          className={
                            (reason === undefined ||
                              reason === null ||
                              reason === "") ||
                              (refBillNo === undefined ||
                                refBillNo === null ||
                                refBillNo === "")
                              ? "mb-10 inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gray-400"
                              : "mb-10 inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                          }
                        >
                          Submit
                        </button>
                      ) : null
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
    </>
  );
};
export default CancelRemarksDialogBox;
