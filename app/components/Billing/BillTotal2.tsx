import react, { Fragment, useCallback, useEffect, useState } from "react";
import Modal from "./Modal";
import React from "react";
import TransactionHistory from "./TransactionHistory";
import {
    ApprovalType,
    CreditedTo,
    CreditFor,
    DiscountApplyingAs,
    DiscountStatus,
    DiscountType,
    LineItemStatus,
    MedexOrderStatus,
    MedexOrderType,
    OrderType,
} from "../../models/MedexOrder";
import { useRouter } from "next/router";
import SpecialDiscount from "./SpecialDiscount";
import PostBillDiscountDetails from "./PostBillDiscountDetails";
import PostBillingDiscountPdf from "../Print/PostBillingDiscountPdf";
import PostBillingDiscountPopup from "../Utility/PostBillingDiscountPopup";
import { Sku_Type } from "../../models/MedexSku";
import creditNoteService from "../../services/creditNote.service";
import OrdersService from "../../services/orders.service";
import ordersService from "../../services/orders.service";
import DailogBox from "./DailogBox";
import Loader from "./Loader";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import OrderStatus from "./OrdersStatus";

const BillTotal = ({
    tableItemData,
    apiSchemaData,
    hidecancel,
    selectedAgreement,
    setApiSchemaData,
    mappedItems,
    isDiscountEnabled,
    ApiData,
    setTotalAmount,
    setCheckoutHide,
    totalRefundableAmount,
    setTotalRefundableAmount,
    totalRefundedAmount,
    setTotalRefundedAmount,
    totalRefundForPostBillDiscount,
    setTotalRefundForPostBillDiscount,
    cancelledItems,
    updateHandler,
    isSelectedDiscretionaryDiscount,
    setTotalAfterDiscountForEmail,
    setDueAmountForEmail,
    dueAmountForEmail,
    setRefundableAmountForEmail,
    setAmountPaidForEmail,
    setTotalAmountForEmail,
    getApprovalAuthorityForDiscount,
    discountInfo,
    setHideCancel,
    setRefundAfterValueTransfer,
    creditNoteId
}: any) => {
    const [showModel, setShowModel] = useState(false);
    const router = useRouter();
    const [showAlert, setShowAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [totalBillAmount, setTotalBillAmount] = useState(0);
    const [totalAfterDiscount, setTotalAfterDiscount] = useState(0);
    const [employerToPay, setEmployerToPay] = useState(0);
    const [totalDueAmount, settotalDueAmount] = useState(0);
    const [totalPaidAmount, setTotalPaidAmount] = useState(0);
    const [totalRefundedToPatient, setTotalRefundedToPatient] = useState(0);
    const [totalRefundedToSponsor, setTotalRefundedToSponsor] = useState(0);
    const [totalPostBillDiscountedAmount, setTotalPostBillDiscountedAmount] = useState(0);
    const [showPostBillingDiscountModel, setShowPostBillingDiscountModel] = useState(false);
    //   const [totalRefundableAmount,setTotalRefundableAmount]=useState(0);


    const openModel = () => {
        setShowModel(true);
    };
    const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
    const userPreferences: any = useAppSelector(
        (state: any) => state.preferences
    );

    const PostBillingRefundNoteFun = () => {
        setShowPostBillingDiscountModel(true)
    }

    useEffect(() => {
        if (userPreferences) {
            getAhllAppScopes();
        }
    }, [userPreferences]);
    const getAhllAppScopes = async () => {

        if (userPreferences?.length > 0) {
            let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
            setOneHubUserPreferences(preferneces)
        }
    };
    let localTotalBillAmount = 0;
    let localTotalAfterDisocuntAmount = 0;
    let localEmployerToPayAmount = 0;
    let localTotalDueAmount = 0;
    let localTotalPaidAmount = 0;
    let localTotalRefundableAmount = 0;
    let localTotalRefundedToPatient = 0;
    let localTotalRefundedToSponsor = 0;
    let localTotalPostBillDiscountedAmount = 0;

    useEffect(() => {
        localTotalBillAmount = apiSchemaData?.lineItems?.reduce(
            (accumulator: any, item: any) => {
                return (
                    Number(accumulator) + Number(item?.unitPrice * item?.quantity) + Number(item?.taxAmount)
                );
            },
            0
        );
        localTotalAfterDisocuntAmount = mappedItems?.reduce(
            (accumulator: any, item: any) => {
                return (
                    Number(accumulator) +
                    (Number(item?.totalAfterDiscount ? item?.totalAfterDiscount : 0))
                );
            },
            0
        );

        if (discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount && (apiSchemaData.status == MedexOrderStatus.CLOSED) && discountInfo?.discountStatus !== DiscountStatus.rejected) {
            if (discountInfo?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
                localTotalAfterDisocuntAmount = apiSchemaData.totalAmount - (apiSchemaData?.totalAmount * discountInfo?.discountInfo?.discountValue / 100)
            } if (discountInfo?.discountInfo?.discountType === DiscountType.RUPEE) {
                localTotalAfterDisocuntAmount = apiSchemaData.totalAmount - discountInfo?.discountInfo?.discountValue
            }
        }

        if (apiSchemaData?.payments?.length > 0) {
            localTotalPaidAmount = apiSchemaData?.payments?.reduce(
                (accumulator: any, item: any) => {
                    return Number(accumulator) + Number(item?.paymentAmount / 100);
                },
                0
            );
        }
        if (apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
            localEmployerToPayAmount = tableItemData?.reduce((accumulator: any, item: any) => {
                return (
                    Number(accumulator) +
                    Number(item?.sponsorshipAmount ? item?.sponsorshipAmount : 0)
                );
            }, 0)
        }
      let  localActiveLineItems = tableItemData?.reduce(
            (accumulator: any, item: any) => {
                return (
                    item?.status === LineItemStatus?.CREATED ?
                        (Number(accumulator) +
                            (Number(item?.totalAfterDiscount ? item?.totalAfterDiscount : 0))) : Number(accumulator)
                );
            },
            0
        );
        localTotalDueAmount = Number(localActiveLineItems) - Number(localEmployerToPayAmount) - Number(localTotalPaidAmount) > 0 ? Number(localActiveLineItems) - Number(localEmployerToPayAmount) - Number(localTotalPaidAmount) : 0;

        let cancelledItemsBeforePostBill = tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.status === LineItemStatus.CANCELLED && item?.isCancelledAfterPostBill === false
                ? Number(accumulator) + Number(item?.totalAfterDiscount)
                : Number(accumulator) + Number(0);
        }, 0)

        if (apiSchemaData?.postBillDiscount?.discountInfo) {
            if (apiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType.RUPEE) {
                localTotalPostBillDiscountedAmount = localTotalPaidAmount - cancelledItemsBeforePostBill - apiSchemaData?.postBillDiscount?.discountInfo?.discountValue;
            }
            if (apiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
                localTotalPostBillDiscountedAmount = (localTotalPaidAmount - cancelledItemsBeforePostBill) - ((localTotalPaidAmount - cancelledItemsBeforePostBill) * apiSchemaData?.postBillDiscount?.discountInfo?.discountValue / 100)
            }
            setTotalPostBillDiscountedAmount(() => localTotalPostBillDiscountedAmount);
        }
        localTotalRefundableAmount = Number(localActiveLineItems) - Number(localEmployerToPayAmount) - Number(localTotalPaidAmount) < 0 ? (-(Number(localActiveLineItems) - Number(localEmployerToPayAmount) - Number(localTotalPaidAmount))) : 0
        setTotalBillAmount(() => localTotalBillAmount);
        setEmployerToPay(() => localTotalRefundedToSponsor);
        setTotalAfterDiscount(() => localTotalAfterDisocuntAmount);
        setTotalPaidAmount(() => localTotalPaidAmount);
        settotalDueAmount(() => localTotalDueAmount);
        setTotalRefundableAmount(() => localTotalRefundableAmount);

    }, [apiSchemaData, tableItemData,cancelledItems])
    const getCheckoutTransactionsByCheckoutId = async () => {
        // setLoading(()=>true);
        const getAllTransactions: any = await ordersService.getPaymentsByCheckoutId(apiSchemaData?.checkoutId);
        if (getAllTransactions?.data?.medexOrder?.transactions?.length > 0) {
            const missedTrans = getAllTransactions?.data?.medexOrder?.transactions?.filter((trans: any) => !apiSchemaData?.payments?.some((pays: any) => pays?.paymentDisplayId === trans?.paymentDisplayId));
            if (missedTrans?.length > 0) {
                try {
                    const obj = await ordersService.getOrdersWebhookForMissedTransactions(apiSchemaData?.checkoutId, apiSchemaData?.facilityInfo?.facilityId);
                    setShowAlert(true)
                    setAlertMessage("Updated Successfully");
                }
                catch (error: any) {
                    // setShowAlert(true)
                    // setAlertMessage(error?.message);
                }
                if (apiSchemaData?.orderType === MedexOrderType?.RETAIL) {
                    // alert('Hi');
                    router.push(
                        `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${apiSchemaData?.orderId}`
                    );
                }
                if (apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
                    router.push(
                        `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/corporatebill?orderId=${apiSchemaData?.orderId}`
                    );
                }

            } else {
                setShowAlert(true)
                setAlertMessage("There is no missed transaction yet.")
                return;
            }

        } else {
            setShowAlert(true)
            setAlertMessage("No records found...! ");
            return;
        }
        // setLoading(()=>false);
    };


    return (
        <>
            <div>
                <DailogBox
                    open={showAlert}
                    setOpen={setShowAlert}
                    titleDataValue={alertMessage}
                />
                {loading === true ? <Loader /> : null}
            </div>
            <div className="border mb-4 border-b ">
                <dl
                    className={
                        "grid grid-cols-1 rounded-lg bg-white overflow-hidden shadow divide-y divide-gray-200 md:grid-cols-4 md:divide-y-0 md:divide-x"
                    }
                >
                    <div className="px-4 py-5 sm:p-6 flex justify-between">
                        <div>
                            <dt className="text-base font-normal text-gray-900">
                                Total Amount
                            </dt>
                            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                <div className="flex items-baseline text-2xl font-semibold">
                                    <span className="mr-2 text-sm font-medium text-gray-500">
                                        INR
                                    </span>
                                    {console.log(totalBillAmount, 'totalBillAmount')}

                                    {isFloat(totalBillAmount)
                                        ? Number(totalBillAmount).toFixed(2)
                                        : totalBillAmount + '.00'}
                                </div>
                            </dd>
                        </div>
                    </div>
                    {console.log("isdiscountenabled111", isDiscountEnabled, discountInfo)}
                    {isDiscountEnabled ? (
                        <div className="px-4 py-5 sm:p-6">
                            <dt className="text-base font-normal text-gray-900">
                                After Discount Amount
                            </dt>
                            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                <div className="flex items-baseline text-2xl font-semibold">
                                    <span className="mr-2 text-sm font-medium text-gray-500">
                                        INR
                                    </span>
                                    {console.log(totalAfterDiscount, apiSchemaData?.totalAmount, 'totalAfterDiscount')}
                                    {totalAfterDiscount >= 0
                                        ? isFloat(totalAfterDiscount)
                                            ? Number(totalAfterDiscount).toFixed(2)
                                            : totalAfterDiscount + '.00'
                                        : apiSchemaData?.totalAfterDiscount ?
                                            isFloat(Number(apiSchemaData?.totalAfterDiscount))
                                                ? Number(apiSchemaData?.totalAfterDiscount).toFixed(2)
                                                : Number(apiSchemaData?.totalAfterDiscount) + '.00'
                                            :
                                            isFloat(Number(apiSchemaData?.totalAmount))
                                                ? Number(apiSchemaData?.totalAmount).toFixed(2)
                                                : Number(apiSchemaData?.totalAmount) + '.00'}
                                </div>
                            </dd>
                        </div>
                    ) : null}
                    {apiSchemaData?.orderType === MedexOrderType.CORPORATE_AGREEMENT ? (
                        <div className="px-4 py-5 sm:p-6">
                            <dt className="text-base font-normal text-gray-900">
                                Amount Sponsored
                            </dt>
                            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                <div className="flex items-baseline text-2xl font-semibold">
                                    <span className="mr-2 text-sm font-medium text-gray-500">
                                        INR
                                    </span>
                                    {/* {Math.round(sponsorshipTotalAmount)
                  } */}
                                    {isFloat(totalRefundedToSponsor)
                                        ? Number(totalRefundedToSponsor).toFixed(2)
                                        : totalRefundedToSponsor + '.00'}
                                </div>
                            </dd>
                        </div>
                    ) : null}

                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-base font-normal text-gray-900">Amount Paid</dt>
                        <dd >
                            {/* className="mt-1 flex justify-between items-baseline md:block lg:flex" */}
                            <div className="flex items-baseline text-2xl font-semibold">
                                <span className="mr-2 text-sm font-medium text-gray-500">
                                    INR
                                </span>
                                { }
                                {isFloat(totalPaidAmount)
                                    ? Number(totalPaidAmount).toFixed(2)
                                    : totalPaidAmount + '.00'}
                            </div>
                            <div className="ml-6">

                                {totalPaidAmount > 0 ? (
                                    oneHubUserPreferences?.preferenceInfo.billing.billingPage.config.isViewTransactionEnable ?
                                        <div
                                            onClick={openModel}
                                            className="underline cursor-pointer inline-flex items-baseline sm:mr-4 rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                                        >
                                            View Transactions
                                        </div>
                                        : null
                                ) : null}
                                {(apiSchemaData?.status === MedexOrderStatus?.PENDING || apiSchemaData?.status === MedexOrderStatus?.CLOSED || apiSchemaData?.status === MedexOrderStatus?.OPEN) && (apiSchemaData?.checkoutId) ? (
                                    oneHubUserPreferences?.preferenceInfo.billing.billingPage.config.isGetMissedTransactionsEnable ?

                                        <div
                                            onClick={() => getCheckoutTransactionsByCheckoutId()}
                                            className="underline cursor-pointer inline-flex items-baseline sm:mr-4 rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                                        >
                                            <p className="text-red-800">Get Missed Transactions</p>
                                        </div> : null
                                ) : null}

                                {apiSchemaData.status === MedexOrderStatus.CLOSED &&
                                    apiSchemaData?.orderType === MedexOrderType.RETAIL &&
                                    (apiSchemaData?.postBillDiscount?.discountStatus !== DiscountStatus.approved && apiSchemaData?.postBillDiscount?.discountStatus !== DiscountStatus.pending) && apiSchemaData?.totalPaidAmount > 0 ? (
                                    <div
                                        className="underline cursor-pointer inline-flex items-baseline rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                                    >
                                        <SpecialDiscount
                                            apiSchemaData={apiSchemaData}
                                            setApiSchemaData={setApiSchemaData}
                                            updateHandler={updateHandler}
                                            getApprovalAuthorityForDiscount={getApprovalAuthorityForDiscount}
                                            tableItemData={tableItemData}
                                            setHideCancel={setHideCancel}
                                        />
                                    </div>
                                ) : null}
                                {console.log(totalPostBillDiscountedAmount, "qwertyuiopdgg")}
                                {totalPostBillDiscountedAmount > 0 ? (
                                    <div
                                        onClick={() => PostBillingRefundNoteFun()}
                                        className="underline cursor-pointer inline-flex items-baseline  rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                                    >
                                        Post Billing Refund Note
                                    </div>
                                ) : null}
                            </div>

                        </dd>
                    </div>

                    {console.log(totalDueAmount, 'totalDueAmount12345')
                    }

                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-base font-normal text-gray-900">Amount Due</dt>
                        <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                            <div className="flex items-baseline text-2xl font-semibold">
                                <span className="mr-2 text-sm font-medium text-gray-500">
                                    INR
                                </span>
                                {(apiSchemaData.status === MedexOrderStatus.NEW || apiSchemaData.status === MedexOrderStatus.OPEN) && isSelectedDiscretionaryDiscount ?
                                    isFloat(apiSchemaData?.totalAfterDiscount)
                                        ? Number(apiSchemaData?.totalAfterDiscount)?.toFixed(2)
                                        : apiSchemaData?.totalAfterDiscount + '.00' :
                                    isFloat(totalDueAmount)
                                        ? Number(totalDueAmount)?.toFixed(2)
                                        : totalDueAmount + '.00'
                                }
                            </div>
                        </dd>
                    </div>

                </dl>
                <dl
                    className={
                        "grid grid-cols-1 rounded-lg bg-white overflow-hidden shadow divide-y divide-gray-200 md:grid-cols-4 md:divide-y-0 md:divide-x"
                    }
                >
                    <div className="flex justify-between">
                        {console.log(totalPostBillDiscountedAmount, (apiSchemaData?.postBillDiscount?.discountInfo && totalPostBillDiscountedAmount > 0 && apiSchemaData?.postBillDiscount?.discountStatus !== DiscountStatus.rejected), oneHubUserPreferences?.preferenceInfo.billing.billingPage.config.isPostBillDiscountEnable, 'refundAfterPostBill, refundAfterPostBill')}
                        {apiSchemaData?.postBillDiscount?.discountInfo && totalPostBillDiscountedAmount > 0 && apiSchemaData?.postBillDiscount?.discountStatus !== DiscountStatus.rejected ?
                            oneHubUserPreferences?.preferenceInfo.billing.billingPage.config.isPostBillDiscountEnable ?
                                <div className="px-4 py-5 sm:p-6">
                                    <dt className="text-base font-normal text-gray-900">{apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus.pending ? 'Refundable Amount' : 'Refunded Amount'} </dt>
                                    <div className="text-sm text-gray-400">
                                        Post billing discount
                                    </div>
                                    <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                        <div className="flex items-baseline text-2xl font-semibold">
                                            <span className="mr-2 text-sm font-medium text-gray-500">
                                                INR
                                            </span>
                                            {/* {console.log(refundAfterPostBill, 'locatTotalPaidAfterPostBillDiscount')} */}
                                            {apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus.rejected ? 0 : isFloat(totalPostBillDiscountedAmount)
                                                ? Number(totalPostBillDiscountedAmount).toFixed(2)
                                                : totalPostBillDiscountedAmount + '.00'}
                                        </div>
                                    </dd>
                                </div>
                                : null
                            : null
                        }





                        {Math.round(totalRefundableAmount) > 0 && (apiSchemaData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS || tableItemData?.some((items: any) => items?.status === LineItemStatus?.CANCEL_REQUESTED)) ? (
                            <div className="ml-4 px-4 py-5 sm:p-6">
                                <dt className="text-base font-normal text-gray-900">
                                    Refundable Amount To Patient
                                </dt>
                                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                    <div className="flex items-baseline text-2xl font-semibold">
                                        <span className="mr-2 text-sm font-medium text-gray-500">
                                            INR
                                        </span>
                                        {/* {console.log(totalRefundableAmount, 'totalRefundableAmount')} */}
                                        {isFloat(totalRefundableAmount)
                                            ? Math.round(totalRefundableAmount).toFixed(2)
                                            : totalRefundableAmount + '.00'}
                                    </div>
                                </dd>
                            </div>
                        ) : null}



                        {apiSchemaData?.refundPatientDepositInfo?.reduce((acc: any, item: any) => {
                            acc += item?.refundPatientDepositAmount
                            return acc;
                        }, 0) > 0 ? (
                            <div className="ml-4 px-4 py-5 sm:p-6">

                            </div>
                        ) : null}

                    </div>
                </dl>
            </div>

            {apiSchemaData?.discountInfo?.planId ? <div className="mb-2 ml-4 flex justify-start font-serif font-semiBold">Note: Discount is only applied for discount applicable items</div> : null}


            <Modal
                title="AddItem"
                onClose={() => setShowModel(false)}
                show={showModel}
            >
                <TransactionHistory apiSchemaData={apiSchemaData}
                    creditNoteId={creditNoteId}
                />
            </Modal>

            <PostBillingDiscountPopup
                orderId={apiSchemaData?.orderId}
                open={showPostBillingDiscountModel}
                setOpen={setShowPostBillingDiscountModel}
            />

        </>
    );
};
export default BillTotal;
function isFloat(num: number) {
    return typeof num === "number" && !Number.isInteger(num)
}
function isDecimal(num: number) {
    console.log(Number(num) === num && num % 1 !== 0, "isDecimallllll");
    return Number(num) === num && num % 1 !== 0;
}
