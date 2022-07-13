import react, { Fragment, useState } from "react";
import { useEffect } from "react";
import classNames from "classnames";
import { ArrowSmDownIcon, ArrowSmUpIcon } from "@heroicons/react/outline";
import ViewRateCardItems from "./ViewRateCardItems";
import Modal from "./Modal";
import React from "react";
import TransactionHistory from "./TransactionHistory";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";

const BillTotal = ({
  tableItemData,
  apiSchemaData,
  hidecancel,
  setApiSchemaData,
  ApiData
}: any) => {
  const [showModel, setShowModel] = useState(false);

  console.log(apiSchemaData, "apiSchemaData in bill total");

  let totalBillAmount = 0;
  let sponshipAmount = 0;
  let totalPaidAmount = 0;
  let totalDueAmount = 0;
  let totalRefundableAmount = 0;

  const openModel = () => {
    setShowModel(true);
  };

  const totalAmountFromTable = () => {
    totalBillAmount = tableItemData?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return (
        Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
      );
    },
    0);
  };

  totalBillAmount = tableItemData?.reduce(function (
    accumulator: any,
    item: any
  ) {
    return (
      Number(accumulator) +
      Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
    );
  },
  0);

  totalPaidAmount = apiSchemaData?.payments
    ? apiSchemaData?.payments?.reduce(function (accumulator: any, item: any) {
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      }, 0)
    : 0;

  sponshipAmount =
    apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT
      ? apiSchemaData?.employerToPay
        ? apiSchemaData?.employerToPay
        : apiSchemaData?.agreementInfo?.sponsorshipPercent
        ? (apiSchemaData?.agreementInfo?.sponsorshipPercent * totalBillAmount) /
          100
        : 0
      : 0;

  totalDueAmount =
    (apiSchemaData?.totalAmount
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
      : 0;

  totalRefundableAmount =
    apiSchemaData?.totalAmount -
      (totalPaidAmount ? totalPaidAmount : 0) -
      tableItemData?.reduce(function (accumulator: any, item: any) {
        return item?.isCancelled
          ? Number(accumulator) +
              Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
          : Number(accumulator) + Number(0);
      }, 0) <
    0
      ? -(
          (apiSchemaData?.totalAmount
            ? apiSchemaData?.totalAmount
            : tableItemData?.reduce(function (accumulator: any, item: any) {
                return (
                  Number(accumulator) +
                  Number(item?.unitPrice) *
                    (item?.quantity ? item?.quantity : 1)
                );
              }, 0)) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
          (totalPaidAmount ? totalPaidAmount : 0) -
          tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.isCancelled
              ? Number(accumulator) +
                  Number(item?.unitPrice) *
                    (item?.quantity ? item?.quantity : 1)
              : Number(accumulator) + Number(0);
          }, 0)
        )
      : 0;

  totalRefundableAmount =
    apiSchemaData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT
      ? totalPaidAmount
        ? totalPaidAmount
        : 0
      : totalRefundableAmount;

  console.log(totalDueAmount, "total due amounts");
  apiSchemaData.totalAmount = totalBillAmount;
  apiSchemaData.totalPaidAmount = totalPaidAmount;
  apiSchemaData.customerToPay = totalBillAmount;
  apiSchemaData.employerToPay = sponshipAmount;
  setApiSchemaData(apiSchemaData);

  sponshipAmount =
    apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT
      ? apiSchemaData?.employerToPay
        ? apiSchemaData?.employerToPay
        : apiSchemaData?.agreementInfo?.sponsorshipPercent
        ? (apiSchemaData?.agreementInfo?.sponsorshipPercent * totalBillAmount) /
          100
        : 0
      : 0;

  totalDueAmount =
    (apiSchemaData?.totalAmount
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
      : 0;

  totalRefundableAmount =
    apiSchemaData?.totalAmount -
      (totalPaidAmount ? totalPaidAmount : 0) -
      tableItemData?.reduce(function (accumulator: any, item: any) {
        return item?.isCancelled
          ? Number(accumulator) +
              Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
          : Number(accumulator) + Number(0);
      }, 0) <
    0
      ? -(
          (apiSchemaData?.totalAmount
            ? apiSchemaData?.totalAmount
            : tableItemData?.reduce(function (accumulator: any, item: any) {
                return (
                  Number(accumulator) +
                  Number(item?.unitPrice) *
                    (item?.quantity ? item?.quantity : 1)
                );
              }, 0)) -
          (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
          (totalPaidAmount ? totalPaidAmount : 0) -
          tableItemData?.reduce(function (accumulator: any, item: any) {
            return item?.isCancelled
              ? Number(accumulator) +
                  Number(item?.unitPrice) *
                    (item?.quantity ? item?.quantity : 1)
              : Number(accumulator) + Number(0);
          }, 0)
        )
      : 0;

  totalRefundableAmount =
    apiSchemaData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT
      ? totalPaidAmount
        ? totalPaidAmount
        : 0
      : totalRefundableAmount;

  console.log(totalDueAmount, "total due amounts");
  apiSchemaData.totalAmount = totalBillAmount;
  apiSchemaData.totalPaidAmount = totalPaidAmount;
  apiSchemaData.customerToPay =
    apiSchemaData?.orderType === MedexOrderType.CORPORATE_AGREEMENT
      ? totalBillAmount - sponshipAmount
      : totalBillAmount;
  apiSchemaData.employerToPay = sponshipAmount;
  setApiSchemaData(apiSchemaData);

  // useEffect(()=>{
  //   if(apiSchemaData){

  //   }
  // },[tableItemData])
  console.log(ApiData,"order type in bil total")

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

          {/* {MedexOrderType.RETAIL === ApiData?.orderType || MedexOrderType.CORPORATE_AGREEMENT === ApiData?.orderType ? ( */}
         
         {ApiData?.orderType === MedexOrderType.CUSTOM ? null : 
          <div className="px-4 py-5 sm:p-6">
          <dt className="text-base font-normal text-gray-900">
            Amount Sponsored
          </dt>
          <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
            <div className="flex items-baseline text-2xl font-semibold">
              <span className="mr-2 text-sm font-medium text-gray-500">
                INR
              </span>
              {sponshipAmount}
            </div>
          </dd>
          </div>
          } 
          {/* ) : null } */}
          
         
          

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
        <TransactionHistory apiSchemaData={apiSchemaData} />
      </Modal>
    </>
  );
};
export default BillTotal;
