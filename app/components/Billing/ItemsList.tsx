import { useState, useEffect, useCallback } from "react";
import { table } from "console";
import { MedexOrderType } from "../../models/MedexOrder";

const ItemsList = ({
  rateCardId,
  disablePost,
  tableItemData,
  setTableItemData,
  setItemPrice,
  itemsOfSelectedRateCard,
  ApiData,
  orderId,
  lineItemsSchema,
  setLineItemsSchema,
  isEditable,
  toggleReview,
  selectedItemListAmount,
  setSelectedItemListAmount,
  checkStatus,
  itemPrice
}: any) => {
  const [loading, setLoading] = useState(false);
  const [qty, setQty] = useState(1);
  const [editModal, setEditModal] = useState(false);
  const [itemsForAutoFill, setItemsForAutoFill] = useState(false);

  // console.log(ApiData, "api data in itemList");
  // console.log(tableItemData, "tableItemData data in itemList");


  useEffect(() => {
    if (tableItemData[0]?.itemId === undefined) {
      const tempTableItemData = tableItemData?.map((itemDetails: any) => ({
        itemId: itemDetails?.skuId,
        itemName: itemDetails?.skuName,
        itemCode: itemDetails?.skuCode,
        itemDescription: itemDetails?.skuDescription,
        itemType: itemDetails?.skuType,
        inclusions: itemDetails?.inclusions ? itemDetails?.inclusions : [],
        status: "", // will be added in fulfillments
        statusLog: [], // will be added in fulfillments
        unitPrice: itemDetails?.skuPrice,
        quantity: itemDetails?.quantity ? itemDetails?.quantity : 1,
        price:
          itemDetails?.skuPrice *
          (itemDetails?.quantity ? itemDetails?.quantity : 1),
        group: {
          groupId: itemDetails?.skuGroup?.skuGroupId,
          groupName: itemDetails?.skuGroup?.skuGroupName,
        },
        subGroup: {
          subGroupId: itemDetails?.skuSubGroup?.skuSubGroupId,
          subGroupName: itemDetails?.skuSubGroup?.skuSubGroupName,
        },
        remarks: "string",
        isCancelled: itemDetails?.lineItems?.isCancelled
      }));
      // console.log(tempTableItemData, "temp table item data");
      setTableItemData(tempTableItemData);
      setItemsForAutoFill(true);
    }
    console.log(tableItemData, "use effect calling");
    setItemPrice(
      tableItemData.reduce(function (accumulator: any, item: any) {
        return (
          Number(accumulator) +
          Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
        );
      }, 0)
    );
  }, [
    (tableItemData[0]?.itemId && tableItemData[0]?.item?.itemId) || rateCardId,
  ]);

  console.log(tableItemData, "table item data from auto fill");

  const deleteItems = async (index: any, e: any) => {
    e.preventDefault();

    if (tableItemData.length > 1) {
      const delconfirm = confirm("Are you sure want to delete...!");
      if (delconfirm) {
        let newTableItemData = tableItemData.filter(
          (value: any) => value.itemId !== index
        );

        setTableItemData(newTableItemData);
        setItemPrice(
          newTableItemData.reduce(function (accumulator: any, item: any) {
            return Number(accumulator) + Number(item?.price);
          }, 0)
        );
      }
    } else {
      alert("you can not delete all items...!");
    }
  };

  const quantityIncrementhanler = async (idx: any, itemId: any) => {
    console.log(
      `itemId:${itemId} and tableItemData:${JSON.stringify(tableItemData[idx])}`
    );
    if (itemId === tableItemData[idx].itemId) {
      // console.log(`itemId:${itemId} and Index:${idx}`);
      tableItemData[idx].quantity = tableItemData[idx]?.quantity + 1;
      // setQty(tableItemData[idx]?.quantity);
      setItemPrice(
        tableItemData.reduce(function (accumulator: any, item: any) {
          return (
            Number(accumulator) +
            Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
          );
        }, 0)
      );
    }
  };

  // const autoFillItems = () => {
  //   console.log(itemsOfSelectedRateCard, "itemsOfSelectedRateCard");
  //   if (rateCardId) {
  //     setTableItemData(itemsOfSelectedRateCard);
  //   } else {
  //     alert("please select rate card");
  //   }
  // };
  // console.log(isEditable, "isEditable in item list");
  // console.log(tableItemData, "table item data pushed");
  // console.log(itemsOfSelectedRateCard, "items of selected rate card");
  const quantityDecrementhanler = async (idx: any) => {
    if (tableItemData[idx].quantity > 1) {
      tableItemData[idx].quantity = tableItemData[idx]?.quantity - 1;
      // setQty(tableItemData[idx]?.quantity);
    }
    setItemPrice(
      tableItemData.reduce(function (accumulator: any, item: any) {
        return (
          Number(accumulator) +
          Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
        );
      }, 0)
    );
  };


  const [lineItemsArray, setLineItemsArrya] = useState([])
  const checkBoxHandler = (e: any, context: any, idx: any) => {
    if (e.target.checked) {
      lineItemsSchema.map((items: any, idx: any) => {
        if (items.itemId === context.itemId) {
          // console.log(idx,"idx value")
          lineItemsSchema[idx].isCancelled = true
          setLineItemsSchema([...lineItemsSchema])
        }
      })

      tableItemData.map((items: any, idx: any) => {
        if (items.itemId === context.itemId) {
          // console.log(idx,"idx value")
          tableItemData[idx].isCancelled = true
          setTableItemData([...tableItemData])
        }
      })
    } else {
      lineItemsSchema.map((items: any, idx: any) => {
        if (items.itemId === context.itemId) {
          // console.log(idx,"idx value")
          lineItemsSchema[idx].isCancelled = false;
          setLineItemsSchema([...lineItemsSchema])

        }
      })
      tableItemData.map((items: any, idx: any) => {
        if (items.itemId === context.itemId) {
          // console.log(idx,"idx value")
          tableItemData[idx].isCancelled = false;
          setTableItemData([...tableItemData])
        }
      })
    }

    setSelectedItemListAmount(
      lineItemsSchema.reduce(function (accumulator: any, item: any) {
        return (
          item?.isCancelled ? (Number(accumulator) +
            Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) : (Number(accumulator) +
              Number(0))
        )
      }, 0)
    )
  }

  return (
    <>
      <div className="flex flex-col border ">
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
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      PRICE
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
                  {tableItemData && tableItemData?.length ? (
                    tableItemData.map((contest: any, idx: any) => {
                      const message = "No items Added";
                      return (
                        //className={contest?.isCancelled || (toggleReview && ApiData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT) ? "bg-gray-100" : ""}
                        <tr key={idx} className={(toggleReview || (ApiData?.cancelInfo?.cancelReason && contest?.isCancelled) || ApiData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT) ? "bg-gray-100" : ""}>

                          <td className=" px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {idx + 1}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.group?.groupName}
                            {/* contest?.item?.serviceGroup?.serviceGroupName
                                ? contest?.item?.serviceGroup?.serviceGroupName
                                : */}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.subGroup?.subGroupName}
                            {/* contest?.item?.serviceSubGroup?.serviceSubGroupName
                                ? contest?.item?.serviceSubGroup
                                    ?.serviceSubGroupName
                                : */}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.item?.itemName
                              ? contest?.item?.itemName
                              : contest?.itemName}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.item?.itemPrice
                              ? contest?.item?.itemPrice
                              : contest?.unitPrice}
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
                            {Number(
                              contest?.item?.itemPrice
                                ? contest?.item?.itemPrice
                                : contest?.price * tableItemData[idx].quantity
                            )}
                          </td>
                          {isEditable && (
                            <td
                              className="px-2 py-3 whitespace-nowrap  text-sm text-gray-600 "
                              colSpan={3}
                            >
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
                                  pointerEvents: disablePost
                                    ? "none"
                                    : "initial",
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
                            </td>
                          )}
                          {/* <td>
                            {ApiData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT && toggleReview ? 
                            <input type="checkbox" checked={contest.isCancelled || (toggleReview && ApiData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT)} disabled={contest.isCancelled || (toggleReview && ApiData?.orderType == MedexOrderType?.CORPORATE_AGREEMENT)} onChange={(e) => checkBoxHandler(e, contest, idx)}  />
                              :
                              <input type="checkbox" checked={contest.isCancelled} disabled={contest.isCancelled} onChange={(e) => checkBoxHandler(e, contest, idx)} />}
                          </td> */}

{/* disabled={contest.isCancelled} */}
                          {checkStatus ? "" :
                            <td><input type="checkbox" disabled={ApiData?.cancelInfo?.cancelReason?contest?.isCancelled:contest?.isCancelled}checked={contest.isCancelled}  onClick={(e) => checkBoxHandler(e, contest, idx)} /></td>
                          }
                        </tr>
                      );

                    })
                  ) : (
                    <tr>
                      <td className="pl-5 pr-5 pb-5 text-end block text-md font-large text-gray-800 sm:mt-px sm:pt-4">No Items Added</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default ItemsList;
