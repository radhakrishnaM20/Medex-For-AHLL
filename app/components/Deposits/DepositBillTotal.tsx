import { useEffect, useState } from "react";
import { Sku_Category, Sku_Type } from "../../models/MedexSku";
import Modal from "../Billing/Modal";
import TransactionHistory from "../Billing/TransactionHistory";
import { useRouter } from "next/router";
import { DepositStatus } from "../../models/MedexOrder";
export default function BillTotal({
  apiSchemaData,
  setApiSchemaData,
  tableItemData,
  selectedOrderItems,
  convertToOrder

}: any) {

  const router = useRouter()
  const [showModel, setShowModel] = useState(false);

console.log(apiSchemaData,"api dataaaaaaa")


  useEffect(() => {
    // apiSchemaData?.convertedInfo?.map((orderConvert: any) => {
    //   const objInnerValue = orderConvert?.convertedOrder?.reduce(function (
    //     accumulator: any,
    //     item: any
    //   ) {
    //     console.log(accumulator, item?.netValue, `totalBillAmounttotalBillAmountqwergdfghjkjhgfdsdfghjk`);

    //     return Number(accumulator) + Number(item?.netValue);
    //   },
    //     0)
    //   sumUsedAMount = (Number(sumUsedAMount) + Number(objInnerValue));
    // });
    // setonvertedOrderSum(Number(sumUsedAMount));

    setApiSchemaData((apiSchemaData: any) => ({
      ...apiSchemaData, customerToPay: Math.round(Number(tableItemData?.[0]?.netValue)),
      totalAfterDiscount: Math.round(Number(tableItemData?.[0]?.netValue)), deposistTotalDueAmount: Math.round(Number(tableItemData?.[0]?.netValue) - Number(apiSchemaData?.paidAmount)), totalAmount: Math.round(Number(tableItemData?.[0]?.netValue))
    }))
  }, [tableItemData?.length, tableItemData?.[0]?.netValue])

  console.log(apiSchemaData, tableItemData?.[0]?.netValue, "apischema in total Bill");
  return (
    <>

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
                {tableItemData?.[0]?.netValue ?
                  isFloat(tableItemData?.[0]?.netValue)
                    ? tableItemData?.[0]?.netValue
                    : tableItemData?.[0]?.netValue + '.00' : '0.00'

                }
                {console.log("for total amount", tableItemData?.[0]?.netValue)}

              </div>
            </dd>
          </div>

          {convertToOrder?.length && (tableItemData?.[0]?.itemType !== Sku_Type?.PACKAGE || tableItemData?.[0]?.packageCategory === Sku_Category?.MULTI_VISIT_PACKAGE) ?
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">
                Service Amount
              </dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>
                  {
                    isFloat(convertToOrder?.reduce((acc: any, items: any) => {
                      return (
                        Number(acc) + Number(items?.netValue)
                      )
                    }, 0)) ? (convertToOrder?.reduce((acc: any, items: any) => {
                      return (
                        Number(acc) + Number(items?.netValue)
                      )
                    }, 0)) : (convertToOrder?.reduce((acc: any, items: any) => {
                      return (
                        Number(acc) + Number(items?.netValue)
                      )
                    }, 0)) + '.00'
                  }
                  {/* //   isFloat(convertToOrder?.[0]?.netValue)
                  //     ? convertToOrder?.[0]?.netValue
                  //     : convertToOrder?.[0]?.netValue + '.00'}
                  // {console.log("for total amount", convertToOrder?.[0]?.netValue)} */}
                </div>
              </dd>
            </div>
            : null}

          {convertToOrder?.length && (tableItemData?.[0]?.itemType !== Sku_Type?.PACKAGE || tableItemData?.[0]?.packageCategory === Sku_Category?.MULTI_VISIT_PACKAGE) ?
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">
                ServiceWise Due Amount
              </dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>
                  {
                    (convertToOrder?.reduce((acc: any, items: any) => {
                      return (
                        Number(acc) + Number(items?.netValue)
                      )
                    }, 0)) >= Number(apiSchemaData?.availableAmount) ? (
                      isFloat(((convertToOrder?.reduce((acc: any, items: any) => {
                        return (
                          Number(acc) + Number(items?.netValue)
                        )
                      }, 0))) - (apiSchemaData?.availableAmount)) ? (((convertToOrder?.reduce((acc: any, items: any) => {
                        return (
                          Number(acc) + Number(items?.netValue)
                        )
                      }, 0))) - (apiSchemaData?.availableAmount)) : (((convertToOrder?.reduce((acc: any, items: any) => {
                        return (
                          Number(acc) + Number(items?.netValue)
                        )
                      }, 0))) - (apiSchemaData?.availableAmount)) + ".00"
                    ) : ("0.00")
                  }
                  {/* {


                    Number(convertToOrder?.[0]?.netValue) >= Number(apiSchemaData?.availableAmount) ?
                      isFloat((convertToOrder?.[0]?.netValue) - (apiSchemaData?.availableAmount))
                        ? (convertToOrder?.[0]?.netValue) - (apiSchemaData?.availableAmount)
                        : (Number(convertToOrder?.[0]?.netValue) - Number(apiSchemaData?.availableAmount)) + '.00' : "0.00"
                  }
                  {console.log("for total amount", convertToOrder?.[0]?.netValue)} */}
                </div>
              </dd>
            </div>
            : null}


          <div>
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">
                Available Deposited Amount
              </dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>
                  {apiSchemaData?.availableAmount > 0 ?
                    isFloat(apiSchemaData?.availableAmount)
                      ? Number(apiSchemaData?.availableAmount)
                      : Number(apiSchemaData?.availableAmount) + '.00' : "0.00"
                  }
                </div>
              </dd>
            </div>
          </div>

          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Total Amount Due</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                {console.log(apiSchemaData?.totalAmount, apiSchemaData?.paidAmount, "convertedOrderSumconvertedOrderSum")}
                {apiSchemaData?.totalAmount ?
                  isFloat(apiSchemaData?.totalAmount - (apiSchemaData?.paidAmount))
                    ? (apiSchemaData?.totalAmount - (apiSchemaData?.paidAmount))
                    : apiSchemaData?.totalAmount - Number(apiSchemaData?.paidAmount) + '.00' : "0.00"}
              </div>
            </dd>
          </div>
          {
            apiSchemaData?.depositStatus === DepositStatus?.CANCELLATION_IN_PROGRESS ? (
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
                  Refundable Amount
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>
                    {apiSchemaData?.availableAmount?
                      isFloat(Number(apiSchemaData?.availableAmount))
                        ? Number(apiSchemaData?.availableAmount)
                        : Number(apiSchemaData?.availableAmount) + '.00' : "0.00"}
                  </div>
                </dd>
              </div>
            ) : null
          }
          {
            apiSchemaData?.depositStatus === DepositStatus?.CANCELLED ? (
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-base font-normal text-gray-900">
                  Refunded Amount
                </dt>
                <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                  <div className="flex items-baseline text-2xl font-semibold">
                    <span className="mr-2 text-sm font-medium text-gray-500">
                      INR
                    </span>
                    {apiSchemaData?.refundedAmount ?
                      isFloat(Number(apiSchemaData?.refundedAmount))
                        ? Number(apiSchemaData?.refundedAmount)
                        : Number(apiSchemaData?.refundedAmount) + '.00' : "0.00"}
                  </div>
                </dd>
              </div>
            ) : null
          }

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
function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}
