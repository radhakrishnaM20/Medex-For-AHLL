import { Printer } from "heroicons-react";
import React, { useState } from "react";
import router from "next/router";
import { AnyMxRecord } from "dns";
import RetailPackageSlider from "../RetailPackageSlider";
import { DiscountType, LineItemStatus } from "../../../models/MedexOrder";
import TaxModal from "../../Billing/TaxModal";

function ValueTransferRequestedTable({ ApiData }: any) {
  // const [tableData, setTableData] = useState(
  //   ApiData?.valueTransferInfo?.lineItems
  // );
  const [retailPackageSlider, setRetailPackageSlider] = useState(false);
  const [retailPackageInclusion, setRetailPackageInclusion] = useState([]);
  const [open, setopen] = useState(false);
  const [selectedTaxGroup, setSelectedTaxGroup] = useState<any>();

  console.log("ApiData?.valueTransferInfo?.lineItems", ApiData?.valueTransferInfo?.lineItems)
  const openTaxModal = () => {
    setopen(true);
  };

  const showRetailPackageSlider = (item: any) => {
    setRetailPackageSlider(true);
    setRetailPackageInclusion(item);
  };
  return (
    <div>
      <h1 className="pl-5 pr-5 pb-5  block text-md font-large text-gray-800 sm:mt-px sm:pt-4">
        Package requested for Value Transfer
      </h1>
      <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
        <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
          <div className="shadow overflow-hidden border-b border-gray-200 ">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-background">
                <tr>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    S. NO
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    ITEM DETAILS
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    RATE CARD
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    ITEM STATUS
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    UNIT PRICE
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    QUANTITY
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    DISCOUNT
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    GROSS VALUE
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    DISCOUNTED GROSS VALUE
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    TAX AMOUNT
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    NET VALUE
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    TO PAY
                  </th>
                </tr>
              </thead>
              <tbody className="bg-gray-100 divide-y divide-gray-200">
                {ApiData?.valueTransferInfo?.lineItems?.map((contest: any, idx: any) => (
                  <tr className=" px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {idx + 1}
                    </td>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <a
                        onClick={(e) => {
                          showRetailPackageSlider(contest),
                            localStorage.setItem(
                              "retailPackageItemId",
                              contest?.itemId
                            );
                        }}
                        className="underline text-grey-700 mt-2 mr-2 cursor-pointer capitalize"
                      >
                        {contest?.itemName}
                      </a>
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {contest?.rateCardInfo?.rateCardName}
                    </td>
                    <td
                      className={
                        contest?.status === LineItemStatus.CANCELLED
                          ? "px-2 py-4 whitespace-nowrap text-md text-red-500"
                          : contest?.status === LineItemStatus.CREATED
                            ? "px-2 py-4 whitespace-nowrap text-md text-green-600"
                            : contest?.status === LineItemStatus.FULFILLED
                              ? "px-2 py-4 whitespace-nowrap text-md text-blue-600"
                              : "px-2 py-4 whitespace-nowrap text-md text-gray-500"
                      }
                    >
                      {contest?.status}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {isFloat(Number(contest?.unitPrice))?Number(contest?.unitPrice)?.toFixed(2):Number(contest?.unitPrice)+'.00'}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {contest?.quantity}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {contest?.discountInfo?.isDiscountApplicable === true ? (
                        <div className="flex">
                          <p>
                            {contest?.discountInfo?.discount}
                            {contest?.discountInfo?.discountType ==
                              DiscountType.PERCENTAGE
                              ? "%"
                              : "₹"}
                          </p>
                        </div>
                      ) : (
                        "Not Applicable"
                      )}
                    </td>

                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {isFloat(Number(contest?.price)) ? Number(contest?.price)?.toFixed(2) : Number(contest?.price) + '.00'}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {isFloat(Number(contest?.priceAfterDiscount)) ? Number(contest?.priceAfterDiscount)?.toFixed(2) : Number(contest?.priceAfterDiscount) + '.00'}
                    </td>
                    <td className="px-2 py-4 flex whitespace-nowrap text-sm text-gray-500">

                      {contest?.taxAfterDiscount
                        ? isFloat(contest?.taxAfterDiscount) ? Number(contest?.taxAfterDiscount)?.toFixed(2) : Number(contest?.taxAfterDiscount) + '.00'
                        : contest?.taxAmount
                          ? Math.round(contest?.taxAmount)
                          : "--"}

                      {Number(contest?.taxAfterDiscount) || Number(contest?.taxAmount) ? (
                        <div
                          className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                          data-tip="Open Tax"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3.5 w-3.5 ml-1 cursor-pointer"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="2"
                            onClick={() => {
                              openTaxModal();
                              setSelectedTaxGroup(contest?.taxGroup);
                            }}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        </div>
                      ) : null}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {isFloat(Number(contest?.netValue)) ? Number(contest?.netValue)?.toFixed(2) : Number(contest?.netValue) + '.00'}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {isFloat(Number(contest?.totalAfterDiscount)) ? Number(contest?.totalAfterDiscount)?.toFixed(2) : Number(contest?.totalAfterDiscount) + '.00'}
                    </td>

                    {console.log("value transfer item data in table", contest)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <RetailPackageSlider
        show={retailPackageSlider}
        setShow={setRetailPackageSlider}
        inclusions={retailPackageInclusion}
        tableItemData={ApiData?.valueTransferInfo?.lineItems}
        ApiData={ApiData}
      />
      <TaxModal open={open} setOpen={setopen} taxGroup={selectedTaxGroup} />
    </div>
  );
}

export default ValueTransferRequestedTable;
function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}