import react, { Fragment, useState } from "react";
import { useEffect } from "react";
import classNames from "classnames";
import { ArrowSmDownIcon, ArrowSmUpIcon } from "@heroicons/react/outline";
import ViewRateCardItems from "./ViewRateCardItems";
import Modal from "./Modal";
import React from "react";
import TransactionHistory from "./TransactionHistory";
import { MedexOrderType } from "../../models/MedexOrder";

const BillTotal = ({
  tableItemData,
  apiData
}: any) => {
  const [showModel, setShowModel] = useState(false);

  let totalBillAmount=0;
  let sponshipAmount=0;
  let totalPaidAmount=0;
  let totalDueAmount=0;
  let totalRefundableAmount=0;

  const totalAmountFromTable = () => {
    totalBillAmount=  tableItemData.reduce(function (accumulator: any, item: any) {
        return (
          Number(accumulator) +
          Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
        );
      }, 0)
  }

  totalBillAmount=  tableItemData.reduce(function (accumulator: any, item: any) {
    return (
      Number(accumulator) +
      Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
    );
  }, 0)
  
  totalPaidAmount=apiData?.payments?apiData?.payments?.reduce(function (accumulator: any, item: any) {
    return (
      Number(accumulator) +
      Number(item?.paymentAmount/100)
    );
  }, 0):0;

  
  // useEffect(() => {
  //   totalAmountFromTable();
  // }, [tableItemData]);


  const openModel = () => {
    setShowModel(true);
  };
  
  sponshipAmount=apiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT?apiData?.employerToPay?apiData?.employerToPay:(apiData?.agreementInfo?.sponsorshipPercent?((apiData?.agreementInfo?.sponsorshipPercent*totalBillAmount)/100):0):0;
  
  totalDueAmount = (apiData?.totalAmount ? apiData?.totalAmount : (tableItemData.reduce(function (accumulator: any, item: any) {
    return (
      (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1))
    )
  }, 0))) - (apiData?.employerToPay ? apiData?.employerToPay : 0) - (totalPaidAmount ? totalPaidAmount : 0) - ((tableItemData.reduce(function (accumulator: any, item: any) {
    return (
      item?.isCancelled ? (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) : (Number(accumulator) +
          Number(0))
    )
  }, 0))) >= 0 ? ((apiData?.totalAmount ? apiData?.totalAmount : (tableItemData.reduce(function (accumulator: any, item: any) {
    return (
      (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1))
    )
  }, 0))) - (apiData?.employerToPay ? apiData?.employerToPay : 0) - (totalPaidAmount ? totalPaidAmount : 0) - ((tableItemData.reduce(function (accumulator: any, item: any) {
    return (
      item?.isCancelled ? (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) : (Number(accumulator) +
          Number(0))
    )
  }, 0)))) : 0;



   totalRefundableAmount = apiData?.totalAmount - (totalPaidAmount ? totalPaidAmount : 0) - (tableItemData.reduce(function (accumulator: any, item: any) {
    return (
      item?.isCancelled ? (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) : (Number(accumulator) +
          Number(0))
    )
  }, 0)) < 0 ? -((apiData?.totalAmount ? apiData?.totalAmount : (tableItemData.reduce(function (accumulator: any, item: any) {
    return (
      (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1))
    )
  }, 0))) - (apiData?.employerToPay ? apiData?.employerToPay : 0) - (totalPaidAmount ? totalPaidAmount : 0) - ((tableItemData.reduce(function (accumulator: any, item: any) {
    return (
      item?.isCancelled ? (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) : (Number(accumulator) +
          Number(0))
    )
  }, 0)))) : 0;

  totalRefundableAmount = apiData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT ? totalPaidAmount ? totalPaidAmount : 0 : totalRefundableAmount;


  return (
    <>
      <div className="border-t border-b">
        <dl className={"grid grid-cols-1 rounded-lg bg-white overflow-hidden shadow divide-y divide-gray-200 md:grid-cols-5 md:divide-y-0 md:divide-x"}>
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Total Amount</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                {totalBillAmount ? totalBillAmount : apiData?.totalAmount}
              </div>
            </dd>
          </div>

          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Amount Sponsored</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                {sponshipAmount}
              </div>
            </dd>
          </div>

          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Amount Paid</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                {totalPaidAmount}
              </div>

              {
                totalPaidAmount > 0 ?
                  <div onClick={openModel} className="underline cursor-pointer inline-flex items-baseline px-2.5 py-0.5 rounded-full text-sm font-medium md:mt-2 lg:mt-0">
                    View Transactions
                  </div>
                  : null
              }

            </dd>
          </div>

          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Amount Due</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                {Math.round(totalDueAmount)}
               
              </div>
            </dd>
          </div>
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Refund Amount</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                {Math.round(totalRefundableAmount)}
              </div>
            </dd>
          </div>

        </dl>
      </div>

      <Modal
        title="AddItem"
        onClose={() => setShowModel(false)}
        show={showModel}
      >
        <TransactionHistory apiData={apiData} />
      </Modal>
    </>
  );
};
export default BillTotal;
