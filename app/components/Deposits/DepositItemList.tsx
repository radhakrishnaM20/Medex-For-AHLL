import { useState, useEffect, useCallback } from "react";
import { table } from "console";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import rateCard from "../../pages/billing/rateCard";

const DepositItemsList = ({
  tableItemData,
  setTableItemData,
  ApiData,
  setApiSchemaData,
  setHideCancel,
  hidecancel,
}: any) => {
  const [show, setShow] = useState(false);
  const [priceOfItemForCustom, setPriceOfItemForCustom] = useState<any>();
  console.log(hidecancel, "hidecancel");

  console.log(ApiData, "tableItemData while adding in items");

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
    if (ApiData?.skus) {
      ApiData.skus = tableItemData;
      setApiSchemaData(ApiData);
      console.log(tableItemData, "use effect calling");
    }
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
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      PRICE
                    </th>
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
                                  contest?.itemName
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
                            {/* {tableItemData[idx].quantity} */}
                            1
                          </td>

                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {Number(contest?.unitPrice) *
                              Number(tableItemData[idx]?.quantity)}
                          </td>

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
    </>
  );
};
export default DepositItemsList;
