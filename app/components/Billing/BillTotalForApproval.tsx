import { it } from 'date-fns/locale'
import React, { useEffect, useState } from 'react'
import { CreditedTo, CreditFor, DiscountApplyingAs, DiscountStatus, DiscountType, LineItemStatus, MedexOrderStatus, MedexOrderType } from '../../models/MedexOrder'
import creditNoteService from '../../services/creditNote.service'

function BillTotalForApproval({ apiData, isDiscountEnabled }: any) {
    const [refundOnCancel, setRefundOnCancel] = useState(0)
    const [refundOnPostBill, setRefundOnPostBill] = useState(0)
    const [localRefundToSponsor, setLocalRefundToSponsor] = useState(0)

    useEffect(() => {
        getRefunds()
    }, [apiData?.postBillDiscount])

    const getRefunds = async () => {
        const getRefund = await creditNoteService.creditnoteByOrderId(apiData?.orderId)
        const creditNoteArray = getRefund?.data?.CreditNote

        if (creditNoteArray) {

            let tempRefundOnCancel = creditNoteArray.reduce((acc: any, item: any) => {
                if (item?.creditFor === CreditFor.CANCEL && item.creditTo.clientType === CreditedTo.CUSTOMER) {
                    acc += Number(item.creditAmount);
                }
                return acc;
            }, 0);

            let tempRefundOnPostBill = creditNoteArray?.reduce((acc: any, item: any) => {
                if (item?.creditFor === CreditFor.POSTBILL) {
                    acc += Number(item.creditAmount)
                }
                return acc
            }, 0)
            let tempRefundOnValueTransferBill = creditNoteArray?.reduce((acc: any, item: any) => {
                if (item?.creditFor === CreditFor.VALUETRANSFER) {
                    acc += Number(item.creditAmount)
                }
                return acc
            }, 0)
            // console.log(tempRefundOnCancel, tempRefundOnPostBill, tempRefundOnValueTransferBill, "tempRefundOnPostBilltempRefundOnPostBill");
            setRefundOnCancel(() => tempRefundOnCancel + tempRefundOnValueTransferBill)
            setRefundOnPostBill(() => tempRefundOnPostBill)

        }
        if (apiData?.employerToPay && apiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
            let refundToSponsor =
                apiData?.lineItems?.reduce(function (accumulator: any, item: any) {
                    return item?.status === LineItemStatus?.CANCEL_REQUESTED   //|| (isAnyItemSelectedForCancel && item?.status === LineItemStatus.CANCELLED)
                        ? Number(accumulator) + (Number(item?.sponsorshipAmount ? item?.sponsorshipAmount : 0))
                        : Number(accumulator) + Number(0);
                }, 0)
            setLocalRefundToSponsor(() => refundToSponsor)

        }
    }

    return (
        <div>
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
                                    {
                                        isFloat(apiData?.totalAmount)
                                            ? Number(apiData?.totalAmount).toFixed(2)
                                            : apiData?.totalAmount + '.00'}
                                </div>
                            </dd>
                        </div>
                    </div>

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
                                    {
                                        isFloat(apiData?.totalAfterDiscount)
                                            ? Number(apiData?.totalAfterDiscount).toFixed(2)
                                            : apiData?.totalAfterDiscount + '.00'}
                                </div>
                            </dd>
                        </div>
                    ) : null}
                    {apiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT ? (
                        <div className="px-4 py-5 sm:p-6">
                            <dt className="text-base font-normal text-gray-900">
                                Amount Sponsored
                            </dt>
                            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                <div className="flex items-baseline text-2xl font-semibold">
                                    <span className="mr-2 text-sm font-medium text-gray-500">
                                        INR
                                    </span>
                                    {isFloat(apiData?.employerToPay)
                                        ? Number(apiData?.employerToPay).toFixed(2)
                                        : apiData?.employerToPay + '.00'
                                    }
                                </div>
                            </dd>
                        </div>
                    ) : null}

                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-base font-normal text-gray-900">Amount Paid</dt>
                        <dd >
                            <div className="flex items-baseline text-2xl font-semibold">
                                <span className="mr-2 text-sm font-medium text-gray-500">
                                    INR
                                </span>
                                {isFloat(apiData?.amountPaid)
                                    ? Number(apiData?.amountPaid).toFixed(2)
                                    : apiData?.amountPaid + '.00'
                                }

                            </div>
                            <div className="ml-6">



                                {refundOnPostBill > 0 ? (
                                    <div
                                        className="underline cursor-pointer inline-flex items-baseline  rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                                    >
                                        Post Billing Refund Note
                                    </div>
                                ) : null}
                            </div>

                        </dd>
                    </div>
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-base font-normal text-gray-900">Amount Due</dt>
                        <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                            <div className="flex items-baseline text-2xl font-semibold">
                                <span className="mr-2 text-sm font-medium text-gray-500">
                                    INR
                                </span>
                                {apiData?.dueAmount === null ? 0.00 :
                                    isFloat(apiData?.dueAmount)
                                        ? Number(apiData?.dueAmount).toFixed(2)
                                        : apiData?.dueAmount + '.00'}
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
                        <div className="px-4 py-5 sm:p-6">
                            {refundOnPostBill ?

                                <div className="px-4 py-5 sm:p-6">
                                    <dt className="text-base font-normal text-gray-900">Refunded Amount</dt>
                                    <div className="text-sm text-gray-400">
                                        Post billing discount
                                    </div>
                                    <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                        <div className="flex items-baseline text-2xl font-semibold">
                                            <span className="mr-2 text-sm font-medium text-gray-500">
                                                INR
                                            </span>
                                            {
                                                isFloat(refundOnPostBill)
                                                    ? Number(refundOnPostBill).toFixed(2)
                                                    : refundOnPostBill + '.00'}
                                        </div>
                                    </dd>
                                </div> : null
                            }
                        </div>

                        <div className="px-4 py-5 sm:p-6">
                            {refundOnCancel > 0 ? (
                                <div className="px-4 py-5 sm:p-6">
                                    <dt className="text-base font-normal text-gray-900">
                                        Refunded Amount
                                    </dt>
                                    <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                        <div className="flex items-baseline text-2xl font-semibold">
                                            <span className="mr-2 text-sm font-medium text-gray-500">
                                                INR
                                            </span>

                                            {isFloat(Number(refundOnCancel))
                                                ? Number(refundOnCancel).toFixed(2)
                                                : Number(refundOnCancel) + '.00'
                                            }
                                        </div>
                                    </dd>
                                </div>
                            ) : null}
                            {apiData?.refundableAmount > 0 ? (
                                <div className="ml-4 px-4 py-5 sm:p-6">
                                    <dt className="text-base font-normal text-gray-900">
                                        Refundable Amount To Patient
                                    </dt>
                                    <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                        <div className="flex items-baseline text-2xl font-semibold">
                                            <span className="mr-2 text-sm font-medium text-gray-500">
                                                INR
                                            </span>
                                            {
                                                isFloat(apiData?.refundableAmount)
                                                    ? Number(apiData?.refundableAmount).toFixed(2)
                                                    : apiData?.refundableAmount + '.00'}
                                        </div>
                                    </dd>
                                </div>
                            ) : null}
                            {localRefundToSponsor > 0 ? (
                                <div className="ml-4 px-4 py-5 sm:p-6">
                                    <dt className="text-base font-normal text-gray-900">
                                        Refundable Amount To Patient
                                    </dt>
                                    <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                        <div className="flex items-baseline text-2xl font-semibold">
                                            <span className="mr-2 text-sm font-medium text-gray-500">
                                                INR
                                            </span>
                                            {
                                                isFloat(localRefundToSponsor)
                                                    ? Number(localRefundToSponsor).toFixed(2)
                                                    : localRefundToSponsor + '.00'}
                                        </div>
                                    </dd>
                                </div>
                            ) : null}
                        </div>

                    </div>

                    {/* {apiData?.refundPatientDepositInfo?.reduce((acc: any, item: any) => {
                            acc += item?.refundPatientDepositAmount
                            return acc;
                        }, 0) > 0 ? (
                            <div className="ml-4 px-4 py-5 sm:p-6">
                                <dt className="text-base font-normal text-gray-900">
                                    Refunded To Patient Deposit
                                </dt>
                                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                    <div className="flex items-baseline text-2xl font-semibold">
                                        <span className="mr-2 text-sm font-medium text-gray-500">
                                            INR
                                        </span>
                                        {
                                            (isFloat(apiData?.refundPatientDepositInfo?.reduce((acc: any, item: any) => {
                                                acc += item?.refundPatientDepositAmount
                                                return acc;
                                            }, 0))
                                                ? apiData?.refundPatientDepositInfo?.reduce((acc: any, item: any) => {
                                                    acc += item?.refundPatientDepositAmount
                                                    return acc;
                                                }, 0).toFixed(2)
                                                : apiData?.refundPatientDepositInfo?.reduce((acc: any, item: any) => {
                                                    acc += item?.refundPatientDepositAmount
                                                    return acc;
                                                }, 0) + '.00')
                                        }
                                    </div>
                                </dd>
                            </div>
                        ) : null} */}




                </dl>

            </div>
        </div>
    )
}

export default BillTotalForApproval
function isFloat(num: number) {
    return typeof num === "number" && !Number.isInteger(num)
}