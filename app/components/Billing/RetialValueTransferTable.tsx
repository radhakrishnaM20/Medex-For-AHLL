import React, { useState } from 'react'
import { DiscountType, truncateToFixed } from '../../models/MedexOrder';
import TaxModal from "../Billing/TaxModal";
import RetailPackageSlider from './RetailPackageSlider';


function RetialValueTransferTable({ itemData, setItemData, apiData, setApiData, showRefundDetails }: any) {
  const [open, setopen] = useState(false);
  const [selectedTaxGroup, setSelectedTaxGroup] = useState<any>();
  const [retailPackageSlider, setRetailPackageSlider] = useState(false);
  const [retailPackageInclusion, setRetailPackageInclusion] = useState([]);
  const openTaxModal = () => {
    setopen(true);
  };

  // console.log("itemData",itemData)
  const deleteItem = async(contest: any) => {
    let tempItemData = itemData?.filter((item: any) => {
      if (contest?.itemId !== item?.itemId) {
        return item
      }
    })
    await showRefundDetails(tempItemData)
    setItemData([...tempItemData]);
    const objValueTransfer = {
      lineItems: tempItemData
    }

    const input = (document.getElementsByName("randomComboBoxUnique")[0] as HTMLInputElement).value = "";

    apiData.valueTransferInfo = objValueTransfer;
    setApiData(apiData)
  }
  const showRetailPackageSlider = (contest: any) => {
    setRetailPackageSlider(true);
    setRetailPackageInclusion(contest);
  };
  return (
    <div>
      <div className="overflow-x-auto sm:-mx-6 lg:-mx-8 mt-4 ">
        <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
          <div className="shadow overflow-hidden border-b border-gray-200 ">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-300">
                <tr>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    S.NO
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    RATE CARD
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    Package Name
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    ITEM STATUS
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    UNIT PRICE
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    QUANTITY
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    DISCOUNT
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    GROSS VALUE
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    DISCOUNTED GROSS VALUE
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    TAX AMOUNT
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    NET VALUE
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    TO PAY
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-onPrimary divide-y divide-gray-200">
                {itemData?.map((contest: any, idx: any) => (
                  <tr key={idx}>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {idx + 1}
                    </td>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {contest?.rateCardInfo?.rateCardName}
                    </td>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      <a
                        onClick={(e) => {
                          showRetailPackageSlider(contest)
                        }}
                        className="underline text-grey-700 mt-2 mr-2 cursor-pointer capitalize"
                      >
                        {contest?.itemName}
                      </a>

                    </td>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {contest?.status}
                    </td>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {truncateToFixed(Number(contest?.price), 2)
                        // isFloat(contest?.price)
                        //   ? Number(contest?.price).toFixed(2)
                        //   : contest?.price + '.00'
                      }
                    </td>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {contest?.quantity}
                    </td>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {contest?.discountInfo?.isDiscountApplicable &&
                        (contest?.discountInfo?.discount > 0 &&
                          contest?.discountInfo?.discountType) ? (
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
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {
                        truncateToFixed(Number(contest?.price), 2)
                        // isFloat(contest?.price)
                        //   ? Number(contest?.price).toFixed(2)
                        //   : contest?.price + '.00'
                      }
                    </td>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {
                        truncateToFixed(Number(contest?.priceAfterDiscount), 2)
                        // isFloat(contest?.priceAfterDiscount)
                        //   ? Number(contest?.priceAfterDiscount).toFixed(2)
                        //   : contest?.priceAfterDiscount + '.00'
                      }
                    </td>
                    <td className=" px-6 py-4 flex whitespace-nowrap text-sm text-secondary-500">
                      {contest?.taxAfterDiscount
                        ? truncateToFixed(Number(contest?.taxAfterDiscount), 2)
                        : contest?.taxAmount
                          ? truncateToFixed(Number(contest?.taxAmount), 2)
                          : "--"}
                      {Number(contest?.taxAfterDiscount) || Number(contest?.taxAmount) ?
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
                        </div> : null}

                    </td>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {truncateToFixed(Number(contest?.netValue), 2)
                        // isFloat(contest?.netValue)
                        //   ? Number(contest?.netValue).toFixed(2)
                        //   : contest?.netValue + '.00'
                      }
                    </td>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {
                        truncateToFixed(Number(contest?.totalAfterDiscount), 2)
                        // isFloat(contest?.totalAfterDiscount)
                        //   ? Number(contest?.totalAfterDiscount).toFixed(2)
                        //   : contest?.totalAfterDiscount + '.00'
                      }
                    </td>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      <button onClick={() => deleteItem(contest)}>
                        <a href="#">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6 fill-error"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </a>
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <TaxModal open={open} setOpen={setopen} taxGroup={selectedTaxGroup} />
      <RetailPackageSlider
        show={retailPackageSlider}
        setShow={setRetailPackageSlider}
        inclusions={retailPackageInclusion}
        tableItemData={itemData}
        setTableItemData={setItemData}
        ApiData={apiData}
      />
    </div>
  );
}

export default RetialValueTransferTable

function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}
