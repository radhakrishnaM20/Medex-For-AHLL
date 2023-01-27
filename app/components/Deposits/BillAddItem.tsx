import { useState, useEffect } from "react";
import {
  DepositStatus,
  MedexOrderStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import skuservice from "../../services/sku.service";
import { useAppSelector } from "../../redux/hooks";
import Slider from "./slider";
import AlertMesseages from "../Billing/AlertMesseages";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import ratecardService from "../../services/ratecards.service";

function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}

const BillAddItem = ({
  apiData,
  setApiSchemaData,
  tableItemData,
  setTableItemData,
}: any) => {
  const [selectedItem, setSelectedItem] = useState();
  const [skuFilterList, setSkuFilterList] = useState([]);
  const [show, setShow] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  let isEditable = apiData?.status
    ? apiData?.status === MedexOrderStatus.CLOSED ||
      apiData?.status === MedexOrderStatus.PENDING ||
      apiData?.status === MedexOrderStatus.CANCELLED
    : false;

  // const SkuList = async (e: any) => {
  //   const list = await skuservice.skuDataByTextOrCode(e.target.value);
  //   console.log(list, e.target.value, "data from text");
  //   setSkuFilterList(list?.data?.skus);
  // };

  console.log(apiData, "apiii dataa");

  const [rateCardIdList, setRateCardIdList] = useState<any>([]);

  const preferenceList = async (e: any) => {
    const prefList = await iamService.getPreferenceByPreferenceType(PREFERENCE_TYPES.RATE_CARDS);
    prefList?.preferenceInfo?.rateCards?.map(
      (rateCardres: any) => {
        rateCardIdList.push(rateCardres?.rateCardId);
        setRateCardIdList(rateCardIdList);
      }
    );
    const rateCardListDataHandler: any = await ratecardService.rateCardSkuByText(
      rateCardIdList,
      "",
      "",
      e.target.value
    );
    setSkuFilterList(rateCardListDataHandler?.data?.skus);
  };
  console.log(skuFilterList, "skuFilterList");

  const addFilteredItems = async (items: any) => {
    console.log(items, `items123`);
    // console.log(tableItemData, `items123`);
    //items.skuPrice = 0;

    let compareId: any;
    let indx = 0;
    let itemStatus: boolean = false;
    if (tableItemData.length >= 1) {
      setAlertMessageStatus(true);
      setAlertMessage("Only one service can be added to deposit");
    } else {
      tableItemData
        ? tableItemData.map((res: any, idx: any) => {
            console.log(res?.itemId, items?.skuId, `add another`);
            compareId = res?.itemId;

            //console.log(res?.itemId === items?.itemInfo?.itemId , res?.rateCardId===items?.rateCardId , apiData?.orderType===MedexOrderType.RETAIL,"Retail");
            if (
              res?.itemId === items?.skuId &&
              res?.rateCardId === items?.rateCardId
            ) {
              itemStatus = true;
              const delconfirm = confirm(
                "Are you sure want to Add Another ...!"
              );
              if (delconfirm) {
                tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
              }
            } else if (res?.itemId === items.skuId) {
              itemStatus = true;
              const delconfirm = confirm(
                "Are you sure want to Add Another ...!"
              );
              if (delconfirm) {
                tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
              }
            }
          })
        : null;
      if (!itemStatus) {
        const group: any = {
          groupId: items?.sku?.skuGroup?.skuGroupId
            ? items?.sku?.skuGroup?.skuGroupId
            : items?.itemInfo?.group?.groupId,
          groupName: items?.sku?.skuGroup?.skuGroupName
            ? items?.sku?.skuGroup?.skuGroupName
            : items?.itemInfo?.group?.groupName,
        };
        const discountInfo = {
          isDiscountApplicable: items?.discountInfo?.isDiscountApplicable,
          discountType: items?.discountInfo?.discountType,
          maxDiscountCap: items?.discountInfo?.maxDiscountCap,
        };

        const subGroup = {
          subGroupId: items?.sku?.skuSubGroup?.skuSubGroupId
            ? items?.sku?.skuSubGroup?.skuSubGroupId
            : items?.itemInfo?.subGroup?.subGroupId,
          subGroupName: items?.sku?.skuSubGroup?.skuSubGroupName
            ? items?.sku?.skuSubGroup?.skuSubGroupName
            : items?.itemInfo?.subGroup?.subGroupName,
        };
        const targetFacilityInfo = {
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        };
        let lineItem = {
          itemId: items?.sku?.skuId
            ? items?.sku?.skuId
            : items?.itemInfo?.itemId,
          itemName: items?.sku?.skuName
            ? items?.sku?.skuName
            : items?.itemInfo?.itemName,
          itemCode: items?.sku?.skuCode
            ? items?.sku?.skuCode
            : items?.itemInfo?.itemCode,
          itemDescription: items?.sku?.skuDescription
            ? items?.sku?.skuDescription
            : items?.sku?.itemInfo?.itemDescription,
          itemType: items?.sku?.skuType
            ? items?.sku?.skuType
            : items?.itemInfo?.itemType,
          inclusions: items?.sku?.inclusions ? items?.sku?.inclusions : [],
          unitPrice:
            // items?.skuPrice === 0 || items?.skuPrice
            //   ? items?.skuPrice
            //   : items?.itemInfo?.itemPrice,

            items?.sku?.skuPrice ? Number(items?.sku?.skuPrice) : 0,
          //  quantity: items?.sku?.skuQuantity ? 1 : items?.sku?.skuQuantity,
          quantity: items?.sku?.skuQuantity ? items?.sku?.skuQuantity : 1,
          price:
            items?.sku?.skuPrice *
            (items?.sku?.quantity ? items?.sku?.quantity : 1),
          netValue:
            items?.sku?.skuPrice *
            (items?.sku?.skuQuantity ? items?.sku?.skuQuantity : 1),
          group: group,
          subGroup: subGroup,
          discountInfo: discountInfo,
          targetFacilityInfo: targetFacilityInfo,
          remarks: "",
          isCancelled: false,
          taxGroup:{ taxGroupId:items?.sku?.taxGroup?.taxGroupId,
            taxGroupName:items?.sku?.taxGroup?.taxGroupName},
        };

        setApiSchemaData(apiData);
        console.log(lineItem, "line items data in custom");
        tableItemData.push(lineItem);
      }
    }

    setTableItemData([...tableItemData]);
    console.log(tableItemData, "tableItemData while adding");
    return tableItemData;
  };

  console.log(tableItemData, "filter data");
  const showSlider = (e: any) => {
    // if (
    //   apiData?.rateCardInfo.rateCardId === undefined ||
    //   apiData?.rateCardInfo?.rateCardId === null
    // ) {
    //   alert("no data found....!");
    // } else {
    console.log("showSlider", "retailRateCard");
    setShow(true);
    // }
  };

  return (
    <div className="border-t bg-white">
      <div className="p-4">
        <div className="py-3 px-4 grid grid-cols-4 content-center">
          <h3 className="col-span-1 text-lg leading-6 pt-2 font-medium text-secondary-900 items-center">
          Search and Add an Item
        </h3>
          <div className="relative col-span-3 w-full items-center flex justify-between sm:grid-cols-3">
            <Combobox
            as="div"
            disabled={
              apiData?.depositStatus === DepositStatus.DEPOSITED ||
              apiData?.depositStatus === DepositStatus.CONVERTED ||
              apiData?.depositStatus === DepositStatus.CLOSED ||
              apiData?.depositStatus ===
                DepositStatus.CANCELLATION_IN_PROGRESS ||
              apiData?.depositStatus === DepositStatus.CANCELLED
            }
            value={selectedItem}
            onChange={(item: any) => {
              addFilteredItems(item);
              setSelectedItem(item);
            }}
           >
            {/* <Combobox.Label className="block text-sm font-medium text-gray-700">Assigned to</Combobox.Label> */}
            <div className="relative mt-1 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer  focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md">
              {isEditable ? null : (
                <Combobox.Input
                  // disabled={apiData?.depositStatus ===
                  //                     DepositStatus.CONVERTED}
                  placeholder="Search Item......"
                  className="w-96 rounded-md border border-gray-300 bg-white py-2 pl-3  shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                  onChange={(e) => {
                    // SkuList(e);
                    preferenceList(e);
                  }}
                />
              )}
               {/* <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none "
               disabled={apiData?.depositStatus === DepositStatus.CONVERTED}
               >
                <SelectorIcon
                  className="h-5 w-5 text-gray-400"
                  aria-hidden="true"
                />
              </Combobox.Button> */}
             
              {console.log(skuFilterList, "asdhaksjdflkjafs")}
              <ul>
                {skuFilterList.length > 0 && (
                  <Combobox.Options className="w-96 absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                    {skuFilterList.map((item: any, idx) => (
                      <Combobox.Option
                        key={item?.sku?.skuId}
                        value={item}
                        // disabled={apiData?.depositStatus ===
                        //   DepositStatus.CONVERTED}
                        className={({ active }) =>
                        classNames(
                          "relative cursor-default select-none py-2 pl-3 pr-9",
                          active
                            ? "bg-indigo-600 text-white"
                            : "text-gray-900"
                        )
                      }
                      >
                        {({ active, selected }) => (
                          <>
                            <li
                            // onClick={() => {
                            //   addFilteredItems(item);
                            // }}
                            >
                              <div className="flex overflow-x-auto ">
                                <span
                                  className={classNames(
                                    "truncate",
                                    selected && "font-semibold"
                                  )}
                                >
                                  {item?.sku?.skuName + " " +item?.rateCardName}
                                </span>
                                {/* <span
                                  className={classNames(
                                    "truncate",
                                    selected && "font-semibold"
                                  )}
                                >
                                </span> */}
                              </div>
                            </li>

                            {selected && (
                              <span
                                className={classNames(
                                  "absolute inset-y-0 right-0 flex items-center pr-4",
                                  active ? "text-white" : "text-indigo-600"
                                )}
                              >
                                <CheckIcon
                                  className="h-5 w-5"
                                  aria-hidden="true"
                                />
                              </span>
                            )}
                          </>
                        )}
                      </Combobox.Option>
                    ))}
                  </Combobox.Options>
                )}
              </ul>
            </div>
          </Combobox>
          {apiData?.depositId ? (
            <div className="px-4 ">
              <button
                onClick={(e) => showSlider(e)}
                // disabled={apiData?.status == MedexOrderStatus?.CLOSED}
                className={"underline text-blue-800 mt-2 mr-2 cursor-pointer"}
              >
                View Transactions
              </button>
            </div>
          ) : null}
          </div>
        </div>
        <div>
          {alertMessageStatus ? (
            <AlertMesseages
              open={alertMessageStatus}
              setOpen={setAlertMessageStatus}
              message={alertMessage}
            />
          ) : null}
        </div>
      </div>
      <Slider show={show} setShow={setShow} depositId={apiData?.depositId} />
    </div>
  );
};
export default BillAddItem;
