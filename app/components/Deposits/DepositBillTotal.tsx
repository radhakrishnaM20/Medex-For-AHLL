import { useEffect, useState } from "react";
import Modal from "../Billing/Modal";
import TransactionHistory from "../Billing/TransactionHistory";
export default function BillTotal(
  {tableItemData,
  apiSchemaData,
  hidecancel,
  selectedAgreement,
  setApiSchemaData,
  ApiData}:any
) {

   
  
 
    const [showModel, setShowModel] = useState(false);
  
    console.log(apiSchemaData, "apiSchemaData in bill total");
  
    let totalBillAmount = 0;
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
  
    console.log(selectedAgreement, "selectedAgreement");
  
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
  
        
   
  
    // totalDueAmount =
    //   (apiSchemaData?.totalAmount
    //     ? apiSchemaData?.totalAmount
    //     : tableItemData?.reduce(function (accumulator: any, item: any) {
    //         return (
    //           Number(accumulator) +
    //           Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
    //         );
    //       }, 0)) -
    //     (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
    //     (totalPaidAmount ? totalPaidAmount : 0) -
    //     tableItemData?.reduce(function (accumulator: any, item: any) {
    //       return item?.isCancelled
    //         ? Number(accumulator) +
    //             Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
    //         : Number(accumulator) + Number(0);
    //     }, 0) >=
    //   0
    //     ? (apiSchemaData?.totalAmount
    //         ? apiSchemaData?.totalAmount
    //         : tableItemData?.reduce(function (accumulator: any, item: any) {
    //             return (
    //               Number(accumulator) +
    //               Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
    //             );
    //           }, 0)) -
    //       (apiSchemaData?.employerToPay ? apiSchemaData?.employerToPay : 0) -
    //       (totalPaidAmount ? totalPaidAmount : 0) -
    //       tableItemData?.reduce(function (accumulator: any, item: any) {
    //         return item?.isCancelled
    //           ? Number(accumulator) +
    //               Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
    //           : Number(accumulator) + Number(0);
    //       }, 0)
    //     : 0;
  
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
  
  
  
    console.log(totalBillAmount-(apiSchemaData?.availableDeposit)/100
    , "total due amounts");
    apiSchemaData.amountPaid = totalBillAmount;
    apiSchemaData.totalPaidAmount = totalBillAmount;
    apiSchemaData.amount = totalBillAmount;
    apiSchemaData.totalAmount = totalBillAmount
    if(apiSchemaData?.availableDeposit>totalBillAmount){
     // alert("jj")
      totalDueAmount=0
    
    }else{
      totalDueAmount = totalBillAmount-(apiSchemaData?.availableDeposit)/100
    }
   
    setApiSchemaData(apiSchemaData);
  return (
    <>
      {/* <h1>Deposit Bill Total</h1> */}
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
<div>
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">
             Available Deposit Amount
            </dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                {Number(apiSchemaData?.availableDeposit)/100}
                {/* {totalPaidAmount > 0 ? (
                <div
                  onClick={openModel}
                  className="underline cursor-pointer inline-flex items-baseline px-2.5 py-0.5 rounded-full text-sm font-medium md:mt-2 lg:mt-0"
                >
                  View Transactions
                </div>
              ) : null} */}

              </div>
            </dd>
          </div>
          </div>

          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Amount Due</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                {totalBillAmount-(apiSchemaData?.availableDeposit)/100 }
              </div>
            </dd>
          </div>

          {/* <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">
                Refund Amount
              </dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>
                  
                </div>
              </dd>
            </div> */}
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
}
