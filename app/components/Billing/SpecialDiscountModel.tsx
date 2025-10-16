/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useEffect, useRef, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { useRouter } from "next/router";
import {
  ApprovalStatus,
  ApprovalType,
  DiscountApplyingAs,
  DiscountType,
  LineItemStatus,
  MedexOrderStatus,
  RefundTypes,
} from "../../models/MedexOrder";
import { DiscountStatus } from "../../models/MedexOrder";
import AlertMesseages from "./AlertMesseages";
import ordersService from "../../services/orders.service";
import iamService from "../../services/iam.service";
import Handlebars from "handlebars";
import { PREFERENCE_TYPES } from "../../constants";
import DailogBox from "./DailogBox";
import creditNoteService from "../../services/creditNote.service";
import Message from "./Message";
import patientDepositService from "../../services/patientDeposit.service";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import { returnPaymentType, snakeToCamelWithSpaces } from "../../utilities/commons";
import moment from "moment";
import 'moment-timezone';

export default function SpecialDiscountModel({
  open,
  setOpen,
  ApischemaData,
  setApiSchemaData,
  updateHandler,
  tableItemData,
}: any) {
  const cancelButtonRef = useRef(null);
  const [applyingDiscountInfo, setApplyingDiscountInfo] = useState({
    discountType: "",
    discountValue: 0,
  });
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [invoiceData, setInvoiceData] = useState<any>();
  const [titleDataValue, setTitleDataValue] = useState("");
  const [openDailog, setOpenDailog] = useState(false);
  const router = useRouter();
  const { authToken }: any = useRouter().query;
  const [discountValue, setDiscountValue] = useState(0);
  const [reundedAmount, setRefundedAmount] = useState(0);
  const [disableSubmitButton, setDisableSubmitButton] = useState(false);
  const [showPaymentMode, setShowPaymentMode] = useState<boolean>(false);
  const [refundDetailsBank, setRefundDetailsBank] = useState<any>({
    accountName: "",
    accountNo: "",
    ifsc: "",
    bankName: "",
    refundRemarks: "",
    accountType: "",
    refundMode: "",
    paymentMode: "neft",
    documents: [],
  });
  const { decodedTokenInfo } = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);
  const [paymentModes, setPaymentModes] = useState<any[]>([]);
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<any>(null);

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
      let paymentModesList: any[] = getOrderInfo?.data?.order?.payments.map(
        (item: any) => {
          return item.paymentGateway;
        }
      );
      let selectedVal = availableModes.find((item: any) =>
        paymentModesList.includes(returnPaymentType(item?.gatewayName))
      );
      setPaymentModes(availableModes);
      setSelectedPaymentMode({ gatewayName: ApischemaData?.refundInfo?.paymentMode || selectedVal?.gatewayName });
      setRefundDetailsBank({
        ...ApischemaData?.refundInfo,
        paymentMode: ApischemaData?.refundInfo?.paymentMode || selectedVal?.gatewayName,
      });
    }
  }

  useEffect(() => {
    if (getScopes?.length > 0) {
      let oneHubScopes = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      let paymentModeScope = oneHubScopes[0]?.preferenceInfo?.billing?.billingPage?.config?.isRefundPayModeEnable;
      if (paymentModeScope) {
        handlePaymentModes();
        setShowPaymentMode(true);
      }
    }
  }, [router.query, getScopes]);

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

  const getDiscountType = (e: any) => {
    setDiscountValue(0);
    applyingDiscountInfo.discountType = e.target.value;
    setApplyingDiscountInfo(applyingDiscountInfo);
  };

  const getDiscountValue = async (e: any) => {
    if (
      (applyingDiscountInfo.discountType === DiscountType.PERCENTAGE &&
        e.target.value > 100) ||
      e.target.value < 0
    ) {
      e.target.value = 0;
      setAlertMessage("Enter valid discount");
      setAlertMessageStatus(true);
      setDiscountValue(() => 0);
      return;
    } else if (
      applyingDiscountInfo.discountType === DiscountType.RUPEE &&
      e.target.value >
      ApischemaData?.totalPaidAmount -
      (ApischemaData?.refundAmount ? ApischemaData?.refundAmount : 0) -
      (ApischemaData?.valueTransferRefundedAmount
        ? ApischemaData?.valueTransferRefundedAmount
        : 0)
    ) {
      e.target.value = 0;
      setAlertMessage(
        `You can't apply for more than paid amount discount-${Number(
          ApischemaData?.totalPaidAmount -
          (ApischemaData?.refundAmount ? ApischemaData?.refundAmount : 0) -
          (ApischemaData?.valueTransferRefundedAmount
            ? ApischemaData?.valueTransferRefundedAmount
            : 0)
        )?.toFixed(2)}`
      );
      setAlertMessageStatus(true);
      setDiscountValue(() => 0);
      return;
    } else {
      applyingDiscountInfo.discountValue = e.target.value;
      setDiscountValue(e.target.value);
      setApplyingDiscountInfo(applyingDiscountInfo);
    }
  };

  const applyForClosedBillDiscount = async () => {
    const medexOrder = await ordersService
      .getOrderByOrderId(
        ApischemaData?.orderId,
        ApischemaData?.facilityInfo?.facilityId
      )

    if (medexOrder?.data?.order?.metaInfo?.updatedAt !== ApischemaData?.metaInfo?.updatedAt) {
      setAlertMessage("Please refresh the page...!!!");
      setAlertMessageStatus(true);
      return;
    }
    const getCreditNoteByOrderId = await creditNoteService.creditnoteByOrderId(
      ApischemaData?.orderId
    );

    let refundedToDeposit = 0;

    if (ApischemaData?.refundPatientDepositInfo?.length) {
      refundedToDeposit = ApischemaData?.refundPatientDepositInfo?.reduce(
        (acc: any, item: any) => acc + (item?.refundPatientDepositAmount || 0),
        0
      );
    }

    let tempApiSchemaData = { ...ApischemaData };

    getApprovalAuthorityForDiscount(
      ApischemaData.orderId,
      tempApiSchemaData,
      refundedToDeposit
    );
    setApiSchemaData({ ...tempApiSchemaData });
  };

  const getApprovalAuthorityForDiscount = async (
    orderId: any,
    tempApiSchemaData: any,
    refundedToDeposit: any
  ) => {
    let tempApiData: any = { ...tempApiSchemaData };
    // const refundedAmountFromCancel = creditNoteArray?.reduce((acc: any, item: any) => item?.creditFor!=='cancel'?( acc + item?.creditAmount):acc, 0)
    let refundableAmount = 0;
    // let cancelledItemsBeforePostBill=0
    tempApiData.status = MedexOrderStatus?.DISCOUNT_PENDING;
    tempApiData.postBillDiscount = {
      discountInfo: {
        discountType: applyingDiscountInfo?.discountType,
        discountValue: applyingDiscountInfo?.discountValue,
      },
      planName: "Post Bill Discount",
      isApprovalRequired: true,
      discountStatus: DiscountStatus?.pending,
      refundOnPostBill: refundableAmount,
      discountRejectReason: "",
      requestedAt:moment().tz("Asia/Kolkata").unix()
    };

    if (
      tempApiData?.postBillDiscount?.discountInfo?.discountType ===
      DiscountType?.PERCENTAGE
    ) {
      let tempPassLocalPaidAmount = ApischemaData?.payments?.reduce(
        (acc: any, item: any) => acc + item?.paymentAmount / 100,
        0
      );

      refundableAmount =
        (tempApiData?.postBillDiscount?.discountInfo?.discountValue / 100) *
        (tempPassLocalPaidAmount -
          (tempApiData?.valueTransferRefundedAmount
            ? tempApiData?.valueTransferRefundedAmount
            : 0) -
          (tempApiData?.refundAmount ? tempApiData?.refundAmount : 0));
      tempApiData.postBillDiscount.refundOnPostBill = refundableAmount;
    } else if (
      tempApiData?.postBillDiscount?.discountInfo?.discountType ===
      DiscountType?.RUPEE
    ) {
      let tempPassLocalPaidAmount = ApischemaData?.payments?.reduce(
        (acc: any, item: any) => acc + item?.paymentAmount / 100,
        0
      );
      refundableAmount =
        Number(tempApiData?.postBillDiscount?.discountInfo?.discountValue);
      if (
        tempApiData?.postBillDiscount?.discountInfo?.discountValue >
        tempPassLocalPaidAmount -
        (tempApiData?.refundAmount ? tempApiData?.refundAmount : 0) -
        (tempApiData?.valueTransferRefundedAmount
          ? tempApiData?.valueTransferRefundedAmount
          : 0)
      ) {
        setAlertMessage(
          `Maximum refund can be ${Math.round(
            tempPassLocalPaidAmount -
            (tempApiData?.refundAmount ? tempApiData?.refundAmount : 0) -
            (tempApiData?.valueTransferRefundedAmount
              ? tempApiData?.valueTransferRefundedAmount
              : 0)
          )}`
        );
        setAlertMessageStatus(true);
        setDiscountValue(() => 0);
        return;
      }

      tempApiData.postBillDiscount.refundOnPostBill = refundableAmount;
    }

    await createApprovalLog(orderId, tempApiData);
  };

  const createApprovalLog = async (orderId: any, tempApiSchemaData: any) => {
    let approvalLog = {
      sourceId: orderId,
      approvalType: ApprovalType?.POSTBILL_DISCOUNT,
      facilityId: ApischemaData?.facilityInfo?.facilityId,
      sourceInfo: tempApiSchemaData,
    };

    const res = await ordersService.createApprovallog({ approvalLog });

    setTitleDataValue(res?.data?.approvalHierarchyLog?.message);
    setOpenDailog(true);
    setDisableSubmitButton(false);
    setDiscountValue(0);
    setApplyingDiscountInfo({ discountType: "", discountValue: 0 });
    setRefundDetailsBank({
      accountName: "",
      accountNo: "",
      ifsc: "",
      bankName: "",
      refundRemarks: "",
      accountType: "",
      refundMode: "",
      documents: [],
    });
  };

  function isNullOrEmpty(value?: string | null): boolean {
    return value === null || value === undefined || value.trim() === "";
  }

  const handleValidation = async () => {
    let patientDepositExists = false;
    if (applyingDiscountInfo?.discountType === "") {
      setAlertMessage("Select Discount Type");
      setAlertMessageStatus(true);
      return;
    }
    if (discountValue <= 0) {
      setAlertMessage("Discount cannot be zero");
      setAlertMessageStatus(true);
      return;
    }
    if (isNullOrEmpty(refundDetailsBank?.refundMode)) {
      setAlertMessage("Please select redund Mode");
      setAlertMessageStatus(true);
      return;
    }
    if (refundDetailsBank?.refundMode === RefundTypes?.REFUNDABLE) {
      if (
        (refundDetailsBank?.paymentMode === "neft" &&
          (refundDetailsBank?.accountName === "" ||
            refundDetailsBank?.accountNo === "" ||
            refundDetailsBank?.ifsc === "" ||
            refundDetailsBank?.bankName === "" ||
            refundDetailsBank?.accountType === "")) ||
        isNullOrEmpty(refundDetailsBank?.refundMode)
      ) {
        setAlertMessage("Please fill bank details");
        setAlertMessageStatus(true);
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
      } else if (
        refundDetailsBank?.paymentMode.includes("upi") &&
        ((refundDetailsBank?.referenceNo === "" ||
          refundDetailsBank?.referenceNo === undefined) ||
          (refundDetailsBank?.selectBank === "" ||
            refundDetailsBank?.selectBank === undefined))
      ) {
        setAlertMessage("Please enter all details accordingly...");
        setAlertMessageStatus(true);
      }
      else if (
        refundDetailsBank?.paymentMode !== "neft" &&
        (refundDetailsBank?.referenceNo === "" ||
          refundDetailsBank?.referenceNo === undefined)
      ) {
        setAlertMessage("Please enter all details accordingly...");
        setAlertMessageStatus(true);
        return;
      } else {
        ApischemaData.refundInfo = refundDetailsBank;
        // alert(1)
        setApiSchemaData(() => ApischemaData);
        applyForClosedBillDiscount();
        setDisableSubmitButton(true);
      }
    } else {
      if (refundDetailsBank?.refundMode === RefundTypes?.NON_REFUNDABLE) {
        await patientDepositService
          .getPatientDepositByAppUserId(ApischemaData?.customerInfo?.appUserId)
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
      } else {
        ApischemaData.refundInfo = refundDetailsBank;
        // alert(1)
        setApiSchemaData(() => ApischemaData);
        applyForClosedBillDiscount();
        setDisableSubmitButton(true);
      }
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

  return (
    <div>
      <Transition.Root show={open} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-10"
          initialFocus={cancelButtonRef}
          onClose={setOpen}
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
                {/* Changed max-w-xl to max-w-2xl for larger modal */}
                <Dialog.Panel className="relative bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-3xl sm:w-11/12">
                  <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4 flex justify-center bg-surface">
                    <div className="sm:flex sm:items-start">
                      <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                        <Dialog.Title
                          as="h3"
                          className="text-lg leading-6 font-bold text-gray-900"
                        >
                          Post Bill Discount
                        </Dialog.Title>
                      </div>
                      <br />
                    </div>
                  </div>

                  <div className="grid gap-6 md:grid-cols-2 m-2 px-3 py-1">
                    <div>
                      <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white text-start pt-4">
                        Select Discount Type
                      </label>
                      <select
                        name=""
                        id=""
                        onChange={(e) => getDiscountType(e)}
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                      >
                        <option hidden>Select</option>
                        <option value={DiscountType.PERCENTAGE}>
                          PERCENTAGE (%)
                        </option>
                        <option value={DiscountType.RUPEE}>AMOUNT (₹)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white text-start pt-4">
                        Add Discount
                      </label>
                      <input
                        autoComplete="off"
                        type="number"
                        value={discountValue}
                        onChange={(e) => getDiscountValue(e)}
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div className="flex gap-4">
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
                      </select>
                    </div>
                    {(refundDetailsBank?.refundMode === RefundTypes?.REFUNDABLE && showPaymentMode) ? (
                      <div className="text-left px-5">
                        <label htmlFor="paymentMode">
                          Payment Mode <span className="text-red-500">*</span>
                        </label>
                        <select
                          onChange={(e: any) => handlePaymentModeChange(e)}
                          value={selectedPaymentMode?.gatewayName || "neft"}
                          name="paymentMode"
                          placeholder="Select Payment Mode"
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
                  <Message
                    ApiData={ApischemaData}
                    refundDetailsBank={refundDetailsBank}
                    setRefundDetailsBank={setRefundDetailsBank}
                    getBankDetails={getBankDetails}
                  />

                  <div className="px-2 justify-center py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    {disableSubmitButton === false ? (
                      <button
                        type="button"
                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 hover:bg-primary-700 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm"
                        onClick={() => handleValidation()}
                      >
                        Go To Approve
                      </button>
                    ) : null}
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
      {openDailog ? (
        <DailogBox
          open={openDailog}
          setOpen={setOpenDailog}
          titleDataValue={titleDataValue}
        />
      ) : null}
    </div>
  );
}
