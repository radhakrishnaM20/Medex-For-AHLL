import { useEffect, useState } from "react";
import Modal from "../Billing/Modal";
import TransactionHistory from "../Billing/TransactionHistory";
export default function BillTotal({
  inclAmt,
  tableItemData,
  apiSchemaData,
  hidecancel,
  selectedAgreement,
  setApiSchemaData,
  ApiData,
  mappedItems,
  selectedOrderItems,
}: any) {
  const [showModel, setShowModel] = useState(false);
  const [inc, setInc] = useState(inclAmt);
  console.log(tableItemData, "apiSchemaData in bill total");
  console.log(inclAmt, "amttt");
  
  let totalPaidAmount = 0;
  //  let totalDueAmount = 0;
  let totalRefundableAmount = 0;

  const openModel = () => {
    setShowModel(true);
  };

  // const checkPackageAmt=()=>{
  //   if(inclAmt>)
  // }
  //console.log(selectedOrderItems, "selectedAgreement1");
  
  useEffect(() => {
    let totalBillAmount = 0;
   if(selectedOrderItems.length > 0){
    totalBillAmount =
     selectedOrderItems?.reduce(function (accumulator: any, item: any) {
          // setTotalAmount(totalBillAmount)
          alert("123")
          return (
            Number(accumulator) +
            Number(item?.price ? item?.price : item?.netValue)
          );
        }, 0)
   }else{
    tableItemData?.reduce(function (accumulator: any, item: any) {
      // setTotalAmount(totalBillAmount)
      return (
        Number(accumulator) +
        Number(item?.price ? item?.netValue : item?.netValue)
      );
    }, 0);
   }
   console.log(totalBillAmount,`totalBillAmount123`)
   apiSchemaData.totalAmount = Math.round(
     totalBillAmount
  );
  setApiSchemaData(apiSchemaData);
         
  }, [selectedOrderItems, tableItemData]);
  
  
  let inclusionAmount;
  const getTotalAmount = () => {
    if (tableItemData?.[0]?.inclusions?.length) {
      let totalAmount = 0;
      tableItemData?.[0]?.inclusions?.map((item: any) => {
        if (item.selected) {
          totalAmount = totalAmount + item?.skuPrice;
          console.log(item?.skuPrice, "total amount for inclusions");
        }

        return totalAmount;
      });
      console.log(totalAmount, "getting total amoiunt");
    }
  };
  console.log(getTotalAmount(), "calling total amount");

  totalPaidAmount = apiSchemaData?.payments
    ? apiSchemaData?.payments?.reduce(function (accumulator: any, item: any) {
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      }, 0)
    : 0;

  let totalDueAmount = 0;
  // apiSchemaData.amountPaid =
  //   inclAmt > 0 ? Math.round(inclAmt) : totalBillAmount;
  // apiSchemaData.totalPaidAmount =
  //   inclAmt > 0 ? Math.round(inclAmt) : totalBillAmount;
  // apiSchemaData.serviceAmount = Math.round(
  //   inclAmt > 0 ? inclAmt : totalBillAmount
  // );
  
  let checkAmt = inclAmt > 0 ? inclAmt : 0;
  if (apiSchemaData?.amount > checkAmt) {
    // alert("jj")
    totalDueAmount = 0;
  } else {
   // totalDueAmount = Math.round(checkAmt) - apiSchemaData?.amount;
  }
  console.log(apiSchemaData, `totalBillAmounttotalBillAmount`);
  apiSchemaData.customerToPay = Math.round(checkAmt);
  apiSchemaData.totalAfterDiscount = Math.round(checkAmt);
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
                {inclAmt > 0
                  ? Math.round(inclAmt)
                  : apiSchemaData.totalAmount
                  ? Math.round(apiSchemaData.totalAmount)
                  : apiSchemaData?.serviceAmount}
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
                  {Number(apiSchemaData?.amount)}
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
                {totalDueAmount}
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
