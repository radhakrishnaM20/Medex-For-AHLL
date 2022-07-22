import { useState, useEffect, useCallback } from "react";
import { log, table } from "console";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import rateCard from "../../pages/billing/rateCard";
import Slider from "./slider";
import ViewRateCardItems from "./ViewRateCardItems";
import TaxModal from "./TaxModal";

const ItemsList = ({
  tableItemData,
  setTableItemData,
  ApiData,
  setApiSchemaData,
  setHideCancel,
  hidecancel,
}: any) => {
  const [show, setShow] = useState(false);
  const [priceOfItemForCustom, setPriceOfItemForCustom] = useState<any>();
  const [taxInfo, setTaxInfo] = useState();
  const [open, setopen] = useState(false);

  const openTaxModal = () => {
    setopen(true);
  };

  console.log(hidecancel, "hidecancel");

  const tax = [
    {
      taxGroupId: "1",
      taxGroupName: "Groceries Tax",
      clientId: "1",
      taxes: [
        {
          taxId: "123",
          taxName: "CGST-5%",
          taxPercentage: 5,
          taxType: "CGST",
        },
        {
          taxId: "223",
          taxName: "SGST-5%",
          taxPercentage: 5,
          taxType: "SGST",
        },
      ],
      metaInfo: {
        createdAt: 1658212950,
        createdBy: "service",
        updatedAt: 1658212950,
        updatedBy: "service",
      },
    },
    {
      taxGroupId: "2",
      taxGroupName: "Groceries Tax",
      clientId: "1",
      taxes: [
        {
          taxId: "444",
          taxName: "CGST-10%",
          taxPercentage: 10,
          taxType: "CGST",
        },
        {
          taxId: "222",
          taxName: "SGST-10%",
          taxPercentage: 10,
          taxType: "SGST",
        },
      ],
      metaInfo: {
        createdAt: 1658212950,
        createdBy: "service",
        updatedAt: 1658212950,
        updatedBy: "service",
      },
    },
  ];

  const taxAmount = tax.map((res) => {
    return res?.taxes;
  });

  const getPercentage = (price: any) => {
    let taxInformation: any = [];

    tableItemData.map((item: any) => {
      tax.map((res) => {
        if (item?.taxInfo == res?.taxGroupId) {
          return (taxInformation = res?.taxes);
        }
      });
    });

    let percentageValue: any = 0;

    taxInformation.map((res: any) => {
      percentageValue = percentageValue + res?.taxPercentage;
      res?.taxPercentage;
    });
    // setTaxInfo(percentageValue)
    console.log(percentageValue, "per cen tage");
    console.log(taxInformation, "tax id getting");

    return (price * percentageValue) / 100;
  };

  // const taxTotal =  tax.reduce(function(accumulator:any , currentValue?.tax?.taxes?.taxPercentage:any) {
  //   return accumulator + currentValue.taxPercentage;
  // }, 0);

  // const sku: any = [tableItemData]
  // tableItemData[0].taxInfo = {
  //   taxGroupId: "1"
  // }

  //const [itemsForAutoFill, setItemsForAutoFill] = useState(false);
  console.log(tableItemData, "tableItemData while adding in items");

  let isEditable =
    (ApiData?.orderType === MedexOrderType.RETAIL ||
      ApiData?.orderType === MedexOrderType.CUSTOM) &&
    (ApiData?.status === MedexOrderStatus.OPEN ||
      ApiData?.status === MedexOrderStatus.NEW);
  console.log(isEditable, "Custom is editable check");

  console.log(tableItemData, "table item data from auto fill");

  const deleteItems = async (itemId: any, e: any) => {
    e.preventDefault();

    if (tableItemData.length > 1) {
      let newTableItemData = tableItemData.filter(
        (value: any) => value.itemId !== itemId
      );
      setTableItemData(newTableItemData);
    } else {
      alert("you can not delete all items...!");
    }
  };

  const quantityIncrementhanler = async (idx: any, itemId: any) => {
    if (itemId === tableItemData[idx].itemId) {
      tableItemData[idx].quantity = tableItemData[idx]?.quantity + 1;
      tableItemData[idx].price =
        tableItemData[idx].unitPrice * tableItemData[idx].quantity;
    }
    setTableItemData([...tableItemData]);
  };

  const quantityDecrementhanler = async (idx: any) => {
    if (tableItemData[idx].quantity > 1) {
      tableItemData[idx].quantity = tableItemData[idx]?.quantity - 1;
      tableItemData[idx].price =
        tableItemData[idx].unitPrice * tableItemData[idx].quantity;
    }
    setTableItemData([...tableItemData]);
  };

  const checkBoxHandler = (e: any, context: any, idx: any) => {
    if (e.target.checked) {
      tableItemData.map((items: any, idx: any) => {
        if (items.itemId === context.itemId) {
          tableItemData[idx].isCancelled = true;
          setTableItemData([...tableItemData]);
        }
      });
    } else {
      tableItemData.map((items: any, idx: any) => {
        if (items.itemId === context.itemId) {
          tableItemData[idx].isCancelled = false;
          setTableItemData([...tableItemData]);
        }
      });
    }
  };
  useEffect(() => {
    // if (ApiData?.lineItems) {
    //   ApiData.lineItems = tableItemData;
    //   setApiSchemaData(ApiData);
    //   console.log(tableItemData,"use effect calling");
    // }
  }, [tableItemData]);

  console.log(tableItemData, "table item data out func");

  const settingTotalAmount = (e: any, contest: any, idx: any) => {
    setPriceOfItemForCustom(e.target.value);
    tableItemData.forEach((items: any) => {
      if (items.itemId === contest.itemId) {
        items.unitPrice = Number(e.target.value);
        items.price = items.quantity * items.unitPrice;
        console.log(items, "item of changed price");
      }
    });
    setTableItemData([...tableItemData]);

    console.log(ApiData?.lineItems, "api data in setting total amount");
  };
  console.log(ApiData, "api data in setting total amount");

  const showSlider = () => {
    setShow(true);
  };

  return (
    <>
      <div className="flex flex-col border ">
        <div>
          <h1></h1>
        </div>
        <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <div className="shadow overflow-hidden border-b border-gray-200 ">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-200">
                  <tr>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      SL. NO
                    </th>
                    {ApiData?.orderType === MedexOrderType.RETAIL ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                      >
                        Rate Card
                      </th>
                    ) : null}

                    {ApiData?.orderType ===
                    MedexOrderType.CORPORATE_AGREEMENT ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                      >
                        Package Name
                      </th>
                    ) : null}

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Group
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Sub Group
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      ITEM Details
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      UNIT PRICE
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      QUANTITY
                    </th>
                    {/* <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Tax
                    </th> */}
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      GROSS VALUE
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      TAX AMOUNT
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      NET VALUE
                    </th>
                    {isEditable && (
                      <th
                        colSpan={2}
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                      >
                        Actions
                      </th>
                    )}
                    <th></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {tableItemData ? (
                    tableItemData.map((contest: any, idx: any) => {
                      console.log(
                        contest?.packageName,
                        ApiData?.orderType,
                        "packageName"
                      );
                      const message = "No items Added";
                      console.log(
                        ApiData?.lineItems?.filter(
                          (items: any) =>
                            items.itemId === contest?.itemId &&
                            items.isCancelled === true
                        )
                          ? true
                          : false,
                        ApiData?.orderType ===
                          MedexOrderType?.CORPORATE_AGREEMENT,
                        "bgcolor"
                      );
                      return (
                        <tr
                          key={idx}
                          className={
                            (ApiData?.status === MedexOrderStatus.OPEN ||
                              ApiData?.status === MedexOrderStatus.NEW) &&
                            ApiData?.orderType !==
                              MedexOrderType?.CORPORATE_AGREEMENT
                              ? ""
                              : (
                                  ApiData?.orderType ===
                                    MedexOrderType?.CORPORATE_AGREEMENT ||
                                  ApiData?.lineItems?.filter(
                                    (items: any) =>
                                      items.itemId === contest?.itemId &&
                                      items.isCancelled === true
                                  )
                                    ? true
                                    : false
                                )
                              ? "bg-gray-100"
                              : ""
                          }
                        >
                          <td className=" px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {idx + 1}
                          </td>
                          {ApiData?.orderType === MedexOrderType.RETAIL ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.rateCardName}
                            </td>
                          ) : null}

                          {MedexOrderType.CORPORATE_AGREEMENT ===
                          ApiData?.orderType ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              <div>
                                {contest.inclusions.length > 0 ? (
                                  <a
                                    onClick={(e) => showSlider()}
                                    className="underline text-grey-700 mt-2 mr-2 cursor-pointer"
                                  >
                                    {contest?.itemName}
                                  </a>
                                ) : (
                                  contest?.packageName
                                )}
                              </div>
                            </td>
                          ) : null}

                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.group?.groupName}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.subGroup?.subGroupName}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.item?.itemName
                              ? contest?.item?.itemName
                              : contest?.itemName}
                          </td>

                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {MedexOrderType.CUSTOM === ApiData?.orderType ? (
                              <input
                                type="number"
                                value={
                                  contest?.unitPrice > 0
                                    ? contest?.unitPrice
                                    : null
                                }
                                disabled={!isEditable}
                                className="w-24 py-1 px-2 rounded-lg"
                                onChange={(e) => {
                                  settingTotalAmount(e, contest, idx);
                                }}
                              />
                            ) : contest?.item?.itemPrice ? (
                              contest?.item?.itemPrice
                            ) : (
                              contest?.unitPrice
                            )}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {isEditable && (
                              <button
                                type="button"
                                onClick={() => quantityDecrementhanler(idx)}
                                className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                              >
                                -
                              </button>
                            )}
                            {tableItemData[idx].quantity}
                            {isEditable && (
                              <button
                                type="button"
                                onClick={() =>
                                  quantityIncrementhanler(idx, contest?.itemId)
                                }
                                className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                              >
                                +
                              </button>
                            )}
                          </td>

                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {Number(contest?.unitPrice) *
                              Number(tableItemData[idx]?.quantity)}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500 flex">
                          {getPercentage(contest?.price)}
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-3.5 w-3.5 ml-1"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              stroke-width="2"
                              onClick={openTaxModal}
                            >
                              <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                           
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {Number(contest?.unitPrice) *
                              Number(tableItemData[idx]?.quantity) +
                              getPercentage(contest?.price)}
                          </td>
                          {isEditable && (
                            <td
                              className="px-2 py-3 whitespace-nowrap  text-sm text-gray-600 "
                              colSpan={3}
                            >
                              {(ApiData?.status === MedexOrderStatus.OPEN ||
                                ApiData?.status === MedexOrderStatus.NEW) &&
                              ApiData?.orderType !==
                                MedexOrderType?.CORPORATE_AGREEMENT ? (
                                <button
                                  onClick={(e) =>
                                    deleteItems(
                                      contest?.item?.itemId
                                        ? contest?.item?.itemId
                                        : contest?.itemId,
                                      e
                                    )
                                  }
                                  style={{
                                    pointerEvents: "initial",
                                  }}
                                >
                                  <a href="#">
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="h-6 w-6"
                                      viewBox="0 0 20 20"
                                      fill="#E83A14"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                        clipRule="evenodd"
                                      />
                                    </svg>
                                  </a>
                                </button>
                              ) : (
                                ""
                              )}
                            </td>
                          )}

                          {
                            // ((ApiData?.orderType === MedexOrderType?.RETAIL && ApiData?.status === MedexOrderStatus.PENDING ) ||
                            // (ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT && ApiData?.status === MedexOrderStatus.PENDING ) ||
                            //   (ApiData?.orderType === MedexOrderType?.RETAIL && ApiData?.status === MedexOrderStatus.CLOSED) ||
                            //   (ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT && ApiData?.status === MedexOrderStatus.CLOSED) ||

                            //   ApiData?.status ===
                            //   MedexOrderStatus.CANCELLATION_IN_PROGRESS)&&

                            ApiData?.status === MedexOrderStatus.PENDING ||
                            ApiData?.status === MedexOrderStatus.CLOSED ||
                            ApiData?.status ===
                              MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                              ApiData?.lineItems?.filter(
                                (items: any) =>
                                  items.itemId === contest?.itemId &&
                                  items.isCancelled === true
                              ) && hidecancel === false ? (
                                <td>
                                  <input
                                    type="checkbox"
                                    disabled={contest?.isCancelled}
                                    checked={contest?.isCancelled}
                                    onClick={(e) =>
                                      checkBoxHandler(e, contest, idx)
                                    }
                                  />
                                </td>
                              ) : (
                                <td>
                                  <input
                                    type="checkbox"
                                    checked={contest?.isCancelled}
                                    onClick={(e) =>
                                      checkBoxHandler(e, contest, idx)
                                    }
                                  />
                                </td>
                              )
                            ) : (
                              ""
                            )
                          }
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td className="pl-5 pr-5 pb-5 text-end block text-md font-large text-gray-800 sm:mt-px sm:pt-4">
                        No Items Added
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <Slider
        show={show}
        setShow={setShow}
        tableItemData={tableItemData}
      ></Slider>
      <TaxModal open={open} setOpen={setopen} />
    </>
  );
};
export default ItemsList;
