import { it } from 'date-fns/locale'
import React, { useEffect, useState } from 'react'
import { CreditedTo, CreditFor, DiscountApplyingAs, DiscountStatus, DiscountType, LineItemStatus, MedexOrderStatus, MedexOrderType, OrderType, truncateToDecimals, truncateToFixed } from '../../models/MedexOrder'
import creditNoteService from '../../services/creditNote.service'

function BillTotalForApproval({ apiData, isDiscountEnabled }: any) {
    const [refundOnCancel, setRefundOnCancel] = useState(0)
    const [refundOnPostBill, setRefundOnPostBill] = useState(0)
    const [localRefundToSponsor, setLocalRefundToSponsor] = useState(0);
    const [localRefundedToSponsor, setLocalRefundedToSponsor] = useState(0)

    useEffect(() => {
        if(apiData?.postBillDiscount){

            getRefunds()
        }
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

            let refundedToSponsor =
                apiData?.lineItems?.reduce(function (accumulator: any, item: any) {
                    return item?.status === LineItemStatus?.CANCELLED   //|| (isAnyItemSelectedForCancel && item?.status === LineItemStatus.CANCELLED)
                        ? Number(accumulator) + (Number(item?.sponsorshipAmount ? item?.sponsorshipAmount : 0))
                        : Number(accumulator) + Number(0);
                }, 0)
            setLocalRefundedToSponsor(() => refundedToSponsor)
            // console.log(localRefundToSponsor, "localRefundToSponsorlocalRefundToSponsor");
        }
    }

    return (
        <div>
            <div className="border mb-2 border-b ">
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
                                        truncateToFixed(Number(apiData?.totalAmount), 2)
                                    }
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
                                        truncateToFixed(Number(apiData?.totalAfterDiscount), 2)
                                    }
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
                                    {truncateToFixed(Number(apiData?.employerToPay), 2)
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
                                {
                                    truncateToFixed(Number(apiData?.amountPaid), 2)
                                // isFloat(apiData?.amountPaid)
                                //     ? Number(apiData?.amountPaid).toFixed(2)
                                //     : apiData?.amountPaid + '.00'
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
                                {apiData?.dueAmount === null ? 0.00 :truncateToFixed(Number(apiData?.dueAmount), 2)
                                    // isFloat(apiData?.dueAmount)
                                    //     ? Number(apiData?.dueAmount).toFixed(2)
                                    //     : apiData?.dueAmount + '.00'
                                        }
                            </div>
                        </dd>
                    </div>

                </dl>

            </div>

            <dl
                className={
                    "grid grid-cols-1 rounded-lg bg-white overflow-hidden shadow divide-y divide-gray-200 md:grid-cols-4 md:divide-y-0 md:divide-x"
                }
            >
                {apiData?.refundableAmount > 0 ? (
                    <div className=" px-4 py-5 sm:p-6 flex justify-between">

                        <div >
                            <dt className="text-base font-normal text-gray-900">
                                Refundable Amount To Patient
                            </dt>
                            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                <div className="flex items-baseline text-2xl font-semibold">
                                    <span className="mr-2 text-sm font-medium text-gray-500">
                                        INR
                                    </span>
                                    {
                                        truncateToFixed(Number(apiData?.refundableAmount), 2)
                                        // isFloat(apiData?.refundableAmount)
                                        //     ? Number(apiData?.refundableAmount).toFixed(2)
                                        //     : apiData?.refundableAmount + '.00'
                                            }
                                </div>
                            </dd>
                        </div>


                    </div>) : null}
                {localRefundToSponsor > 0 && apiData?.orderType === OrderType?.CORPORATE_AGREEMENT ? (
                    <div className=" px-4 py-5 sm:p-6 flex justify-between">
                        <div >
                            <dt className="text-base font-normal text-gray-900">
                                Refundable Amount To Sponsor
                            </dt>
                            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                <div className="flex items-baseline text-2xl font-semibold">
                                    <span className="mr-2 text-sm font-medium text-gray-500">
                                        INR
                                    </span>
                                    {
                                        truncateToFixed(Number(localRefundToSponsor), 2)
                                        // isFloat(localRefundToSponsor)
                                        //     ? Number(localRefundToSponsor).toFixed(2)
                                        //     : localRefundToSponsor + '.00'
                                            }
                                </div>
                            </dd>
                        </div>

                    </div>
                ) : null}
                {refundOnPostBill ?
                    <div className="px-4 py-5 sm:p-6 flex justify-between">

                        <div >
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
                                        truncateToFixed(Number(refundOnPostBill),2)
                                        // isFloat(refundOnPostBill)
                                        //     ? Number(refundOnPostBill).toFixed(2)
                                        //     : refundOnPostBill + '.00'
                                            }
                                </div>
                            </dd>
                        </div>
                    </div>
                    : null
                }
                {localRefundedToSponsor > 0 ? (
                    <div className=" px-4 py-5 sm:p-6 flex justify-between">

                        <div >
                            <dt className="text-base font-normal text-gray-900">
                                Refunded Amount To Sponsor
                            </dt>
                            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                <div className="flex items-baseline text-2xl font-semibold">
                                    <span className="mr-2 text-sm font-medium text-gray-500">
                                        INR
                                    </span>
                                    {
                                        truncateToFixed(Number(localRefundedToSponsor),2)
                                        // isFloat(localRefundedToSponsor)
                                        //     ? Number(localRefundedToSponsor).toFixed(2)
                                        //     : localRefundedToSponsor + '.00'
                                            }
                                </div>
                            </dd>
                        </div>
                    </div>
                ) : null}
                {refundOnCancel > 0 ? (
                    <div className="px-4 py-5 sm:p-6 flex justify-between">

                        <div >
                            <dt className="text-base font-normal text-gray-900">
                                Refunded Amount
                            </dt>
                            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                <div className="flex items-baseline text-2xl font-semibold">
                                    <span className="mr-2 text-sm font-medium text-gray-500">
                                        INR
                                    </span>
                                    {
                                        truncateToFixed(Number(refundOnCancel),2)
                                    // isFloat(Number(refundOnCancel))
                                    //     ? Number(refundOnCancel).toFixed(2)
                                    //     : Number(refundOnCancel) + '.00'
                                    }
                                </div>
                            </dd>
                        </div>
                    </div>
                ) : null}
            </dl>

        </div>
    )
}

export default BillTotalForApproval
function isFloat(num: number) {
    return typeof num === "number" && !Number.isInteger(num)
}