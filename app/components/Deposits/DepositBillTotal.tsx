import { useEffect, useState } from "react";
import { Sku_Type } from "../../models/MedexSku";
import Modal from "../Billing/Modal";
import TransactionHistory from "../Billing/TransactionHistory";
import { useRouter } from "next/router";
export default function BillTotal({
  inclAmt,
  apiSchemaData,
  setApiSchemaData,
  tableItemData,
  hidecancel,
  ApiData,
  mappedItems,
  selectedOrderItems,
  depositTotal,
  depositSkus,
 }: any) {

  const router = useRouter()
  const [showModel, setShowModel] = useState(false);
  const [inc, setInc] = useState(inclAmt);
  const [convertedOrderSum, setonvertedOrderSum] = useState(0);
  console.log(router, 'router path')
  const isDepositToOrder = router?.pathname === "/Deposits/depositToOrder" ? true : false
  console.log(tableItemData, apiSchemaData, "apiSchemaData in bill total");
  console.log(inclAmt, "amttt");
  let totalBillAmount = 0;
  //let totalBillAmount =  tableItemData?.totalAfterDiscount;
  let totalPaidAmount = 0;
  //  let totalDueAmount = 0;
  let totalRefundableAmount = 0;

  const openModel = () => {
    setShowModel(true);
  };

  // const checkPackageAmt=()=>{
  //   if(inclAmt>)
  // }
  if (
    selectedOrderItems === undefined ||
    selectedOrderItems === null ||
    selectedOrderItems?.length === 0
  ) {
    totalBillAmount = tableItemData?.reduce(function (
      accumulator: any,
      item: any
    ) {
      console.log(
        item?.totalAfterDiscount,
        tableItemData,
        "item?.price ? item?.price: item?.netValue"
      );
      // return Number(accumulator) + Number(item?.totalAfterDiscount);
      console.log("totalBillAmount2Acc", accumulator, item?.netValue);

      return Number(accumulator) + Number(item?.netValue);
    },
      0);
    console.log(totalBillAmount, "item?.skuQuantity 22");

    // console.log("totalBillAmount2", selectedOrderItems,totalBillAmount);
  } else {
    tableItemData.map((tables: any) => {
      if (tables?.itemType === Sku_Type.PACKAGE || tables?.skuType === Sku_Type.PACKAGE || tables?.inclusions.length > 0) {
        //  alert("Checked!!");
        totalBillAmount = selectedOrderItems?.reduce(function (
          accumulator: any,
          item: any
        ) {
          console.log(item?.skuPrice, item?.skuQuantity, "item?.skuQuantity");
          return (
            Number(accumulator) +
            Number(
              item?.skuPrice
                ? (item?.skuPrice / item?.skuQuantity) : 0
            )
          );

        },
          0);

        console.log(totalBillAmount, "item?.skuQuantity");

        //alert("2");
      }
      else {
        totalBillAmount = selectedOrderItems?.reduce(function (
          accumulator: any,
          item: any
        ) {
          // alert("3");
          console.log(
            item?.totalAfterDiscount
              ? (item?.totalAfterDiscount / item?.quantity)
              : (item?.netValue / item?.quantity),
            tableItemData, selectedOrderItems,
            "item?.price ? item?.price: item?.netValue"
          );
          return (
            Number(accumulator) +
            Number(
              item?.totalAfterDiscount
                ? (item?.totalAfterDiscount / item?.quantity)
                : (item?.netValue / item?.quantity)
            )
          );
        },
          0);
        //alert("4");
      }
    })

    console.log("totalBillAmount3", selectedOrderItems, totalBillAmount);
  }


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
      //console.log(totalAmount, "getting total amoiunt");
    }
  };
  console.log(getTotalAmount(), "calling total amount");
  console.log("for total amount11", tableItemData?.[0]?.netValue)
  console.log("for total amount111", tableItemData)
  totalPaidAmount = apiSchemaData?.payments
    ? apiSchemaData?.payments?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator) + Number(item?.paymentAmount / 100);
    }, 0)
    : 0;

  let totalDueAmount = 0;
  apiSchemaData.amountPaid =
    inclAmt > 0 ? Math.round(inclAmt) : totalBillAmount;
  apiSchemaData.totalPaidAmount =
    inclAmt > 0 ? Math.round(inclAmt) : totalBillAmount;
  apiSchemaData.totalAmount = Math.round(
    inclAmt > 0 ? inclAmt : totalBillAmount
  );
  apiSchemaData.totalAmount = Math.round(
    inclAmt > 0 ? inclAmt : totalBillAmount
  );
  let checkAmt = inclAmt > 0 ? inclAmt : totalBillAmount;
  // if (apiSchemaData?.amount > checkAmt) {
  //   // alert("jj")
  //   totalDueAmount = 0;
  // } else {
  //   let convertedOrderSum = apiSchemaData?.convertedInfo?.convertedOrder?.reduce(function (
  //     accumulator: any,
  //     item: any
  //   ) {
  //     console.log(accumulator, item?.netValue, `totalBillAmounttotalBillAmountqwergdfghjkjhgfdsdfghjk`);

  //     return Number(accumulator) + Number(item?.netValue);
  //   },
  //     0);
  //   console.log(checkAmt, apiSchemaData?.amount, apiSchemaData?.convertedInfo, convertedOrderSum, `totalBillAmounttotalBillAmountqwerg`);

  //   totalDueAmount = Math.round(checkAmt) - (apiSchemaData?.amount + convertedOrderSum);
  // }



  console.log(apiSchemaData, `totalBillAmounttotalBillAmount`);
  apiSchemaData.customerToPay = Math.round(checkAmt);
  apiSchemaData.totalAfterDiscount = Math.round(checkAmt);
  apiSchemaData.deposistTotalDueAmount = Math.round(totalDueAmount)
  setApiSchemaData(apiSchemaData);

  let sumUsedAMount = 0;
 

  totalDueAmount = Math.round(Number(totalPaidAmount) - (Number(apiSchemaData?.amount)));//+ Number(convertedOrderSum === undefined ? 0 : convertedOrderSum)
  apiSchemaData.deposistTotalDueAmount = Math.round(totalDueAmount)
  console.log(checkAmt, apiSchemaData?.amount, apiSchemaData?.convertedInfo, convertedOrderSum, totalDueAmount, `totalBillAmounttotalBillAmountqwerg`);

  useEffect(() => {
    apiSchemaData?.convertedInfo?.map((orderConvert: any) => {
      const objInnerValue = orderConvert?.convertedOrder?.reduce(function (
        accumulator: any,
        item: any
      ) {
        console.log(accumulator, item?.netValue, `totalBillAmounttotalBillAmountqwergdfghjkjhgfdsdfghjk`);
  
        return Number(accumulator) + Number(item?.netValue);
      },
        0)
      sumUsedAMount = (Number(sumUsedAMount) + Number(objInnerValue));
    });
    setonvertedOrderSum(Number(sumUsedAMount));
  }, [tableItemData,convertedOrderSum,apiSchemaData?.convertedInfo?.length])

  return (
    <>
      {/* <h1>Deposit Bill Total</h1> */}
      <div className="border-t border-b lg:mb-32">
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
                {
                  tableItemData?.[0]?.netValue 
                  //  apiSchemaData?.amountPaid?apiSchemaData?.amountPaid: apiSchemaData?.amount
                }
                {/* {inclAmt > 0 
                  ? Math.round(inclAmt)
                  : totalBillAmount
                  ? Math.round(totalBillAmount)
                  : apiSchemaData?.serviceAmount} */}
                {/* {tableItemData?.[0]?.inclusions?.length > 0 ? tableItemData?.[0]?.price : tableItemData?.[0]?.netValue} */}

                {/* {tableItemData?.[0]?.netValue} */}
                {/* {apiSchemaData?.[0]?.price} */}

                {/* {inclAmt > 0 
                  ? Math.round(inclAmt)
                  : totalBillAmount
                  ? Math.round(totalBillAmount)
                  : tableItemData?.[0]?.netValue} */}
                {console.log("for total amount", tableItemData?.[0]?.netValue)}

              </div>
            </dd>
          </div>

          {isDepositToOrder && selectedOrderItems?.length ?
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">
                Consuming Deposit Amount
              </dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>
                  {inclAmt > 0
                    ? Math.round(inclAmt)
                    : totalBillAmount
                      ? Math.round(totalBillAmount)
                      : apiSchemaData?.totalAmount}
                  {/* {apiSchemaData?.[0]?.price} */}

                  {/* {inclAmt > 0 
                ? Math.round(inclAmt)
                : totalBillAmount
                ? Math.round(totalBillAmount)
                : tableItemData?.[0]?.netValue} */}
                  {console.log("for total amount", tableItemData?.[0]?.netValue)}

                </div>
              </dd>
            </div>
            : null}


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
                  {Number(apiSchemaData?.paidAmount)}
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
                {console.log(tableItemData?.[0]?.netValue, apiSchemaData?.paidAmount, convertedOrderSum, "convertedOrderSumconvertedOrderSum")}
                {tableItemData?.length > 0 ? Number(tableItemData?.[0]?.netValue) - (convertedOrderSum === undefined ? Number(0) : Number(convertedOrderSum)) - Number(apiSchemaData?.paidAmount) : 0}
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
