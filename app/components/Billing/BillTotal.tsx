import react, {Fragment, useEffect, useState} from "react";
import Modal from "./Modal";
import React from "react";
import TransactionHistory from "./TransactionHistory";
import {MedexOrderStatus, MedexOrderType} from "../../models/MedexOrder";

const BillTotal = ({tableItemData, apiSchemaData, hidecancel, selectedAgreement, setApiSchemaData, mappedItems, ApiData,setTotalAmount}: any) => {
    const [showModel, setShowModel] = useState(false);
    const [totalBillAmount, setTotalBillAmount] = useState(0);
    const [sponshipAmount, setSponshipAmount] = useState(0);
    const [totalPaidAmount, setTotalPaidAmount] = useState(0);
    const [totalDueAmount, setTotalDueAmount] = useState(0);
    const [totalRefundableAmount, setTotalRefundableAmount] = useState(0);

    const openModel = () => {
        setShowModel(true);
    };

    useEffect(() => {
        console.log("Calculations Started ", tableItemData);
        if(mappedItems && mappedItems?.length){
            const tba = mappedItems?.reduce((accumulator: any, item: any) => {
                console.log("totalBillAmount2", totalBillAmount, item?.netValue)
                return (Number(accumulator) + Number(item?.netValue ? item?.netValue : 0));
            }, 0)
            setTotalBillAmount(tba);
        }
        console.log("Calculations After Total Bill Amount ", totalBillAmount);

        if (apiSchemaData?.payments) {
            setTotalPaidAmount(apiSchemaData?.payments?.reduce((accumulator: any, item: any) => {
                    return Number(accumulator) + Number(item?.paymentAmount / 100);
                }, 0)
            )
        }

        setSponshipAmount(apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT
            ? selectedAgreement?.sponsorshipPercent
                ? (Number(selectedAgreement?.sponsorshipPercent) * totalBillAmount) /
                100
                : apiSchemaData?.employerToPay
                    ? apiSchemaData?.employerToPay
                    : 0
            : 0)

        setTotalDueAmount((apiSchemaData?.totalAmount
            ? apiSchemaData?.totalAmount
            : tableItemData?.reduce(function (accumulator: any, item: any) {
                return (
                    Number(accumulator) +
                    Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
                );
            }, 0)) -
        (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
        (totalPaidAmount ? totalPaidAmount : 0) -
        tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.isCancelled
                ? Number(accumulator) +
                Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
                : Number(accumulator) + Number(0);
        }, 0) >=
        0
            ? (apiSchemaData?.totalAmount
                ? apiSchemaData?.totalAmount
                : tableItemData?.reduce(function (accumulator: any, item: any) {
                    return (
                        Number(accumulator) +
                        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
                    );
                }, 0)) -
            (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
            (totalPaidAmount ? totalPaidAmount : 0) -
            tableItemData?.reduce(function (accumulator: any, item: any) {
                return item?.isCancelled
                    ? Number(accumulator) +
                    Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
                    : Number(accumulator) + Number(0);
            }, 0)
            : 0)

        if (apiSchemaData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT) {
            setTotalRefundableAmount(totalPaidAmount ? totalPaidAmount : 0)
        } else {
            setTotalRefundableAmount(apiSchemaData?.totalAmount -
            (totalPaidAmount ? totalPaidAmount : 0) -
            tableItemData?.reduce(function (accumulator: any, item: any) {
                return item?.isCancelled
                    ? Number(accumulator) +
                    Number(item?.netValue)
                    : Number(accumulator) + Number(0);
            }, 0) <
            0
                ? -(
                    (apiSchemaData?.totalAmount
                        ? apiSchemaData?.totalAmount
                        : tableItemData?.reduce(function (accumulator: any, item: any) {
                            return (
                                Number(accumulator) +
                                Number(item?.netValue)
                            );
                        }, 0)) -
                    (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
                    (totalPaidAmount ? totalPaidAmount : 0) -
                    tableItemData?.reduce(function (accumulator: any, item: any) {
                        return item?.isCancelled
                            ? Number(accumulator) +
                            Number(item?.netValue)
                            : Number(accumulator) + Number(0);
                    }, 0)
                ) : 0)
        }

        console.log(totalDueAmount, "total due amounts");
        // apiSchemaData.totalAmount = totalBillAmount;
        // apiSchemaData.totalPaidAmount = totalPaidAmount;
        // apiSchemaData.customerToPay =
        //     apiSchemaData?.orderType === MedexOrderType.CORPORATE_AGREEMENT
        //         ? totalBillAmount - sponshipAmount
        //         : totalBillAmount;
        // apiSchemaData.employerToPay = sponshipAmount;
        // setApiSchemaData(apiSchemaData);

    }, [tableItemData, totalBillAmount]);

    return (
        <>
            <div className="border-t border-b ">
                <dl
                    className={
                        "grid grid-cols-1 rounded-lg bg-white overflow-hidden shadow divide-y divide-gray-200 md:grid-cols-4 md:divide-y-0 md:divide-x"
                    }
                >
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-base font-normal text-gray-900">
                            Total Amount
                        </dt>
                        <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                            <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                                {totalBillAmount ? totalBillAmount : apiSchemaData?.totalAmount}
                            </div>
                        </dd>
                    </div>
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
                                    {Math.round(sponshipAmount)}
                                </div>
                            </dd>
                        </div>
                    ) : null}

                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-base font-normal text-gray-900">Amount Paid</dt>
                        <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                            <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                                {totalPaidAmount}
                            </div>

                            {totalPaidAmount > 0 ? (
                                <div
                                    onClick={openModel}
                                    className="underline cursor-pointer inline-flex items-baseline px-2.5 py-0.5 rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                                >
                                    View Transactions
                                </div>
                            ) : null}
                        </dd>
                    </div>

                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-base font-normal text-gray-900">Amount Due</dt>
                        <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                            <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                                {Math.round(totalDueAmount)}
                            </div>
                        </dd>
                    </div>
                    {hidecancel ||
                    apiSchemaData?.status === MedexOrderStatus.CANCELLED ||
                    apiSchemaData?.status ===
                    MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                        <div className="px-4 py-5 sm:p-6">
                            <dt className="text-base font-normal text-gray-900">
                                Refund Amount
                            </dt>
                            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>

                                    {Math.round(totalRefundableAmount)}
                                </div>
                            </dd>
                        </div>
                    ) : null}
                </dl>
            </div>

            <Modal
                title="AddItem"
                onClose={() => setShowModel(false)}
                show={showModel}
            >
                <TransactionHistory apiSchemaData={apiSchemaData}/>
            </Modal>
        </>
    );
};
export default BillTotal;
