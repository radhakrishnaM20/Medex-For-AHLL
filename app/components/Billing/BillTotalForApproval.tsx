import { it } from 'date-fns/locale'
import React, { useEffect, useState } from 'react'
import { CreditedTo, CreditFor, DiscountApplyingAs, DiscountStatus, DiscountType, MedexOrderStatus, MedexOrderType } from '../../models/MedexOrder'
import creditNoteService from '../../services/creditNote.service'

function BillTotalForApproval({ apiData, isDiscountEnabled }: any) {
    const [refundOnCancel, setRefundOnCancel] = useState(0)
    const [refundOnPostBill, setRefundOnPostBill] = useState(0)


    console.log(apiData, 'api data in bill total approvals')
    useEffect(() => {
        getRefunds()
    }, [])

    const getRefunds = async () => {



        const getRefund = await creditNoteService.creditnoteByOrderId(apiData?.orderId)
        const creditNoteArray = getRefund?.data?.CreditNote

        if (creditNoteArray) {
            

            let tempRefundOnCancel = creditNoteArray.reduce((acc: any, item: any) => {
                if (item?.creditFor===CreditFor.CANCEL && item.creditTo.clientType === CreditedTo.CUSTOMER) {
                    acc += item.creditAmount;
                }
                return acc;
            }, 0);

            let tempRefundOnPostBill = creditNoteArray?.reduce((acc:any,item:any)=>{
                if(item?.creditFor===CreditFor.POSTBILL){
                    acc += item.creditAmount
                }
                return acc
            },0)

            setRefundOnCancel(tempRefundOnCancel)
            setRefundOnPostBill(tempRefundOnPostBill)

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
                                    {apiData?.totalAmount}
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
                                    {apiData?.totalAfterDiscount}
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
                                    {apiData?.sponsorToPay}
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
                                {apiData?.amountPaid}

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
                                {apiData?.dueAmount ? apiData?.dueAmount : 0}
                            </div>
                        </dd>
                    </div>

                    <div className="flex justify-between">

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
                                        {refundOnPostBill}
                                    </div>
                                </dd>
                            </div> : null
                        }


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

                                        {Math.round(refundOnCancel)}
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
                                        {apiData?.refundableAmount}
                                    </div>
                                </dd>
                            </div>
                        ) : null}


                    </div>

                </dl>

            </div>
        </div>
    )
}

export default BillTotalForApproval