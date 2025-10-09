import { useEffect, useState } from "react";
import { Sku_Category, Sku_Type } from "../../models/MedexSku";
import Modal from "../Billing/Modal";
import TransactionHistory from "../Billing/TransactionHistory";
import { useRouter } from "next/router";
import { DepositStatus, truncateToFixed } from "../../models/MedexOrder";
export default function BillTotal({
  apiSchemaData,
  setApiSchemaData,
  tableItemData,
  selectedOrderItems,
  convertToOrder,
  // setpartialAmount,
  partialAmount
}: any) {

  const router = useRouter()
  const [showModel, setShowModel] = useState(false);

  // console.log(partialAmount, tableItemData?.length, tableItemData?.[0]?.netValue, "partialAmountpartialAmountpartialAmount")

  useEffect(() => {

    setApiSchemaData((apiSchemaData: any) => ({
      ...apiSchemaData, customerToPay: (Number(tableItemData?.[0]?.netValue)),
      totalAfterDiscount: (Number(tableItemData?.[0]?.netValue)), deposistTotalDueAmount: (Number(tableItemData?.[0]?.netValue) - Number(apiSchemaData?.paidAmount)), totalAmount: (Number(tableItemData?.[0]?.netValue))
    }))
    // setpartialAmount(() => truncateToFixed((Number(tableItemData?.[0]?.netValue) - Number(apiSchemaData?.paidAmount)), 2))
  }, [tableItemData?.length, tableItemData?.[0]?.netValue])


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

                {tableItemData?.[0]?.netValue > 0 ? truncateToFixed(Number(tableItemData?.[0]?.netValue), 2) : '0.00'}
                {/* {tableItemData?.[0]?.netValue ?
                  isFloat(tableItemData?.[0]?.netValue)
                    ? Number(tableItemData?.[0]?.netValue?.toFixed(2))
                    : tableItemData?.[0]?.netValue + '.00' : '0.00'
                } */}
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
                    }, 0)) ? Number(convertToOrder?.reduce((acc: any, items: any) => {
                      return (
                        Number(acc) + Number(items?.netValue)
                      )
                    }, 0))?.toFixed(2) : (convertToOrder?.reduce((acc: any, items: any) => {
                      return (
                        Number(acc) + Number(items?.netValue)
                      )
                    }, 0)) + '.00'
                  }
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
                      }, 0))) - (apiSchemaData?.availableAmount)) ? Number(((convertToOrder?.reduce((acc: any, items: any) => {
                        return (
                          Number(acc) + Number(items?.netValue)
                        )
                      }, 0))) - (apiSchemaData?.availableAmount))?.toFixed(2) : (((convertToOrder?.reduce((acc: any, items: any) => {
                        return (
                          Number(acc) + Number(items?.netValue)
                        )
                      }, 0))) - (apiSchemaData?.availableAmount)) + ".00"
                    ) : ("0.00")
                  }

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
                      ? Number(apiSchemaData?.availableAmount)?.toFixed(2)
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
                {apiSchemaData?.depositStatus === DepositStatus?.CANCELLED ? '0.00' :
                  apiSchemaData?.totalAmount ? truncateToFixed(Number(apiSchemaData?.totalAmount - (apiSchemaData?.paidAmount)), 2) : "0.00"
                  // apiSchemaData?.totalAmount ?
                  //   isFloat(apiSchemaData?.totalAmount - (apiSchemaData?.paidAmount))
                  //     ? Number(apiSchemaData?.totalAmount - (apiSchemaData?.paidAmount))?.toFixed(2)
                  //     : (apiSchemaData?.totalAmount - Number(apiSchemaData?.paidAmount)) + '.00' : "0.00"
                }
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
                    {apiSchemaData?.availableAmount ?
                      isFloat(Number(apiSchemaData?.availableAmount))
                        ? Number(apiSchemaData?.availableAmount)?.toFixed(2)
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
                        ? Number(apiSchemaData?.refundedAmount)?.toFixed(2)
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
