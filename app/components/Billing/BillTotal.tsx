import react, { Fragment, useState } from "react";
import { useEffect } from "react";
import classNames from "classnames";
import { ArrowSmDownIcon, ArrowSmUpIcon } from "@heroicons/react/outline";
import ViewRateCardItems from "./ViewRateCardItems";
import Modal from "./Modal";
import React from "react";
import TransactionHistory from "./TransactionHistory";
import { MedexOrderType } from "../../models/MedexOrder";
import CashReceipt from "../InvoiceTemplates/cashReceipt";

const BillTotal = ({
  tableItemData,
  itemPrice,
  setItemPrice,
  apiData,
  sponsorToPay,
  netAmountToPay,
  selectedEmployerSettings,
  sponsorToPayInVisit,
  transactionHistoryPayment,
  netAmountToPayInVisit,
  toggleReview,
  selectedItemListAmount,
  setSelectedItemListAmount
}: any) => {
  const [totalAmountFromAutoFill, setTotalAmountFromAutoFill] = useState();
  const [showModel, setShowModel] = useState(false);
  const [receiptModal, setReceiptModal] = useState(false)



  const totalAmountFromTable = () => {

    setItemPrice(
      tableItemData.reduce(function (accumulator: any, item: any) {
        return (
          Number(accumulator) +
          Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
        );
      }, 0)
    );

//console.log(apiData?.totalAmount - apiData?.employerToPay - (paidAmount / 100) - selectedItemListAmount,"cancelled Amount")
    // const res = tableItemData.map(

    //     (tableData: any) => { return tableData?.item?.itemPrice} // setTotalAmountFromAutoFill(tableData?.item?.itemPrice)
    //   );

  }

  useEffect(() => {
    totalAmountFromTable();
  }, [tableItemData]);
  // console.log(itemPrice, `totalAmountFromTable`)
  //console.log(itemPrice,apiData?.totalAmount,`totalAmountFromTable`)

  const openModel = () => {
    setShowModel(true);
  };
  let paidAmount = apiData?.payments?.reduce(function (accumulator: any, item: any) {
    return (
      Number(accumulator) +
      Number(item?.paymentAmount)
    );
  }, 0)

  let dueAmount = (apiData?.totalAmount?apiData?.totalAmount:(tableItemData.reduce(function (accumulator: any, item: any) {
    return (
       (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) 
    )
  }, 0)))-(apiData?.employerToPay?apiData?.employerToPay:0)-(paidAmount?(paidAmount/100):0)-((tableItemData.reduce(function (accumulator: any, item: any) {
    return (
      item?.isCancelled ? (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) : (Number(accumulator) +
          Number(0))
    )
  }, 0)))>=0?((apiData?.totalAmount?apiData?.totalAmount:(tableItemData.reduce(function (accumulator: any, item: any) {
    return (
       (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) 
    )
  }, 0)))-(apiData?.employerToPay?apiData?.employerToPay:0)-(paidAmount?(paidAmount/100):0)-((tableItemData.reduce(function (accumulator: any, item: any) {
    return (
      item?.isCancelled ? (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) : (Number(accumulator) +
          Number(0))
    )
  }, 0)))):0;

  

  let refund = apiData?.totalAmount  - ((paidAmount?paidAmount:0) / 100)-(tableItemData.reduce(function (accumulator: any, item: any) {
    return (
      item?.isCancelled ? (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) : (Number(accumulator) +
          Number(0))
    )
  }, 0))<0?-((apiData?.totalAmount?apiData?.totalAmount:(tableItemData.reduce(function (accumulator: any, item: any) {
    return (
       (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) 
    )
  }, 0)))-(apiData?.employerToPay?apiData?.employerToPay:0)-(paidAmount?(paidAmount/100):0)-((tableItemData.reduce(function (accumulator: any, item: any) {
    return (
      item?.isCancelled ? (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) : (Number(accumulator) +
          Number(0))
    )
  }, 0)))):0;

  refund=apiData?.orderType== MedexOrderType?.CORPORATE_AGREEMENT?paidAmount?paidAmount/100:0:refund;
  

  return (
    <>
      <div className="border-t border-b">
        <dl className={toggleReview ? "grid grid-cols-1 rounded-lg bg-white overflow-hidden shadow divide-y divide-gray-200 md:grid-cols-5 md:divide-y-0 md:divide-x" : "grid grid-cols-1 rounded-lg bg-white overflow-hidden shadow divide-y divide-gray-200 md:grid-cols-4 md:divide-y-0 md:divide-x"}>
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Total Amount</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                {itemPrice ? itemPrice:apiData?.totalAmount}
              </div>
            </dd>
          </div>

          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Amount Sponsored</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                {apiData?.totalAmount ? sponsorToPay : Number(sponsorToPayInVisit)}
              </div>
            </dd>
          </div>

          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Amount Paid</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                {transactionHistoryPayment}
              </div>

              {
                transactionHistoryPayment > 0 ?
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
                {dueAmount}
                {/* {apiData?.totalAmount ? netAmountToPay : netAmountToPayInVisit ? netAmountToPayInVisit : itemPrice} */}
              </div>
            </dd>
          </div>
          {toggleReview ? apiData?.orderType == MedexOrderType.CORPORATE_AGREEMENT ? <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Refund Amount</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                {refund}
                {/* {apiData?.totalAmount - apiData?.employerToPay - (paidAmount / 100) - selectedItemListAmount } */}
                {/* {(apiData?.totalAmount - apiData?.employerToPay - (paidAmount / 100) - selectedItemListAmount <= 0) ? paidAmount / 100 : 0} */}
              </div>
            </dd>
          </div> :
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">Refund Amount</dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                  {refund}
                  {/* {(apiData?.totalAmount - apiData?.employerToPay - (paidAmount / 100) - selectedItemListAmount)<0?-(apiData?.totalAmount - apiData?.employerToPay - (paidAmount / 100) - selectedItemListAmount):0 } */}
                  {/* {selectedItemListAmount} */}
                </div>
              </dd>
            </div> : <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">Refund Amount</dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">INR</span>
                  {refund}
                  {/* {(apiData?.totalAmount - apiData?.employerToPay - (paidAmount / 100) - selectedItemListAmount)<0?-(apiData?.totalAmount - apiData?.employerToPay - (paidAmount / 100) - selectedItemListAmount):0 } */}
                  {/* {selectedItemListAmount} */}
                </div>
              </dd>
            </div> 
          }
        </dl>
      </div>

      <Modal
        title="AddItem"
        onClose={() => setShowModel(false)}
        show={showModel}
      >
        <TransactionHistory apiData={apiData} />
      </Modal>
      <Modal
                title="Estimate"
                onClose={() => setReceiptModal(false)}
                show={receiptModal}
            >
                <CashReceipt />
            </Modal>
    </>
  );
};
export default BillTotal;
