import React, { useState, useEffect } from "react";
import { MedexOrderStatus, MedexOrderType, truncateToFixed } from "../../models/MedexOrder";
import TaxModal from "../Billing/TaxModal";
import Slider from "../Billing/slider";
import { Sku_Category } from "../../models/MedexSku";

function ValueTransferItemList({
  itemData,
  apiData,
  setApiData,
  setItemData,
  showRefundDetails,
}: any) {
  const [open, setopen] = useState(false);
  const [show, setShow] = useState(false);
  const [sliderInclusions, setSliderInclusions] = useState([]);
  const [selectedTaxGroup, setSelectedTaxGroup] = useState<any>();
  const [capAppPackageId, setCapAppPackageId] = useState({ text: "", index: -1 });
  const openTaxModal = () => {
    setopen(true);
  };

  const deleteItem = (contest: any) => {
    const tempItemData = itemData?.filter((item: any) => {
      if (item.itemId !== contest.itemId) {
        return item;
      }
    });
    setItemData(tempItemData);
    const objValueTransfer = {
      lineItems: tempItemData,
    };
    showRefundDetails(tempItemData);
    apiData.valueTransferInfo = objValueTransfer;
    setApiData(apiData);
  };

  const showSlider = (contest: any) => {
    setShow(true);
    setSliderInclusions(contest);
  };

  // const handleKeyDown = (event: any) => {
  //   const key = event.key;

  //   // Allow only number keys (0-9) and control keys
  //   if (!/[a-zA-z0-9]/.test(key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(key)) {
  //     event.preventDefault();
  //   }
  // };


  const capAppontmentPackageChangeHandler = (text: any, index: any) => {
    var regex = /^[0-9]*$/;
    let isValid = regex.test(text.target.value);
    if (isValid === true) {
      const newTableItemData = [...itemData];
      // newTableItemData[index].capAppointmentPackageId = text;
      newTableItemData[index] = {
        ...newTableItemData[index],
        capAppointmentPackageId: text?.target?.value
      };
      setItemData(() => newTableItemData);
      const objValueTransfer = {
        lineItems: newTableItemData,
      };
      apiData.valueTransferInfo = objValueTransfer;
      setApiData({ ...apiData });
    }
  }
  const handleKeyDown = (event: any) => {
    const key = event.key;

    // Allow only number keys (0-9) and control keys
    if (!/[0-9]/.test(key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(key)) {
      event.preventDefault();
    }
  };
  return (
    <div>
      {apiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT &&
        itemData?.length ? (
        <div className="overflow-x-auto sm:-mx-6 lg:-mx-8 mt-4">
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
                      PACKAGE NAME
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      CAP App.Package Id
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
                      GROSS VALUE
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
                      SPONSORED AMOUNT (%)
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
                    <tr>
                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                        {idx + 1}
                      </td>
                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                        <a
                          onClick={(e) => showSlider(contest)}
                          className="underline text-grey-700 mt-2 mr-2 cursor-pointer capitalize"
                        >
                          {contest?.itemName}
                        </a>
                      </td>
                      <td className="px-2 py-4 whitespace-nowrap text-sm text-secondary-500">
                        {
                          contest?.packageCategory===Sku_Category?.CORPORATE_PACKAGE?<input type="text" id="txtCapAppointmentPackageId" name="CapPackageId" value={contest?.capAppointmentPackageId} maxLength={20} onChange={(e: any) => capAppontmentPackageChangeHandler(e, idx)} onKeyDown={handleKeyDown} />:null
                        }
                      </td>
                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                        {contest?.status}
                      </td>
                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                        {isFloat(contest?.unitPrice)
                          ? Number(contest?.unitPrice).toFixed(2)
                          : contest?.unitPrice + '.00'}
                      </td>
                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                        {contest?.quantity}
                      </td>
                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                        {isFloat(contest?.price)
                          ? Number(contest?.price).toFixed(2)
                          : contest?.price + '.00'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap mt-1 text-sm text-gray-500 flex">
                        {contest?.taxAfterDiscount
                          ? isFloat(contest?.taxAfterDiscount)
                            ? Number(contest?.taxAfterDiscount).toFixed(2)
                            : contest?.taxAfterDiscount + '.00'
                          : contest?.taxAmount
                            ? isFloat(contest?.taxAmount)
                              ? Number(contest?.taxAmount).toFixed(2)
                              : contest?.taxAmount + '.00'
                            : "--"}
                        <div
                          className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                          data-tip="Open Tax"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3.5 w-3.5 ml-1"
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
                      </td>
                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                        {Number(contest?.sponsorshipAmount).toFixed(2)}
                        <span>({contest?.sponsorshipInfo?.sponsorship}%)</span>
                      </td>
                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                        {isFloat(contest?.netValue)
                          ? Number(contest?.netValue).toFixed(2)
                          : contest?.netValue + '.00'}
                      </td>
                      <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                        {/* {(
                          Number(contest?.netValue)
                            ? Number(contest?.netValue.toFixed(2))
                            : Number(contest.totalAfterDiscount.toFixed(2))
                        ) -
                          (
                            Number(contest?.sponsorshipAmount.toFixed(2))
                              ? Number(contest?.sponsorshipAmount.toFixed(2))
                              : 0
                          )} */}
                        {
                          Number(contest?.customerToPay)>0?truncateToFixed(Number(contest?.customerToPay),2):truncateToFixed(Number(contest?.customerAmount),2)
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
      ) : null}
      <TaxModal open={open} setOpen={setopen} taxGroup={selectedTaxGroup} />

      <Slider
        show={show}
        setShow={setShow}
        inclusions={sliderInclusions}
        tableItemData={itemData}
        apiData={apiData}
      ></Slider>
    </div>
  );
}

export default ValueTransferItemList;

function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}
