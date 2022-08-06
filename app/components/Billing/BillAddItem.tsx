import { useState, useEffect } from "react";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import conetnt from "../../services/content.service";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import configService from "../../config/index";
import skuservice from "../../services/sku.service";
import Slider from "./slider";
import { useAppSelector } from "../../redux/hooks";
import AlertMesseages from "./AlertMesseages";

import { content } from "html2canvas/dist/types/css/property-descriptors/content";

function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}

const BillAddItem = ({
  apiData,
  setApiSchemaData,
  tableItemData,
  setTableItemData,
}: any) => {
  const [filterData, setFilterData] = useState([]);
  const [serviceGroup, setServiceGroup] = useState(null);
  const [serviceGroups1, setServiceGroups1] = useState([]);
  const [serviceSubGroups1, setServiceSubGroups1] = useState([]);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const [skuListItems, setSkuListItems] = useState([]);

  const [serviceSubGroup, setServiceSubGroup] = useState(null);
  const [getRateCardIds, setRateCardIds] = useState([]);
  const [allRateCardForFilter, setAllRateCardForFilter] = useState([]);
  const [show, setShow] = useState(false);
  const [itemsOfAllRateCards, setItemsOfAllRateCards] = useState([]);
  const [selectedItem, setSelectedItem] = useState();
  const [viewAllItems, setViewAllItems] = useState<any[]>([]);

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  let isEditable = apiData?.status
    ? apiData?.status === MedexOrderStatus.CLOSED ||
      apiData?.status === MedexOrderStatus.PENDING ||
      apiData?.status === MedexOrderStatus.CANCELLED
    : false;

  const serviceGroupHandler = async (e: any) => {
    console.log(e.target.value, "all value from group");
    let cardTypeText: any =
      e.target.options[e.target.options.selectedIndex].text;
    setServiceGroup(cardTypeText);
    setServiceSubGroups1([]);
    console.log("subgroup", serviceSubGroup);
  };

  const skuList = async (e: any) => {
    setFilterData([]);
    const list = await skuservice.skuDataByTextOrCode(e.target.value);
    console.log(list?.data, "data from text");
    setFilterData(list?.data?.skus);
    setSkuListItems(list?.data?.skus);
  };
  console.log(skuListItems, `skuListItems`);
  useEffect(() => {
    subGroupService(apiData?.rateCardInfo?.rateCardId, serviceGroup);
  }, [serviceGroup]);

  console.log(serviceGroup, serviceSubGroup, "group names");

  useEffect(() => {
    gettingRateCardList();
  }, []);

  //===================================getting rate card list ===================================
  const gettingRateCardList = async () => {
    const rateCardId = await conetnt.getRateCardList();
    setRateCardIds(rateCardId.data.rateCards);
    setAllRateCardForFilter(rateCardId.data.rateCards.rateCardId);
    console.log(rateCardId, "rate card id");
  };
  console.log(getRateCardIds, "all rate card ids");

  let collectRateCardId: any = [];
  getRateCardIds.map((rateCardIds: any) => {
    collectRateCardId.push(rateCardIds.rateCardId);
  });
  console.log(collectRateCardId, " get rate card id");

  //================================getting group and subGroup====================================

  const groupService = async (rateCardId: any) => {
    let contentData: any = {
      rateCardId: rateCardId,
    };

    const filter = { $and: [{ rateCardId: { $in: collectRateCardId } }] };

    console.log(contentData, "rate card id in filter");

    const searchResult: any = await conetnt.getRateCardServiceGroupFilter(
      filter
    );
    // .then((res) => {
    //   console.log(res?.data?.rateCard, "response from servicegroupfilter");
    // });
    console.log(
      searchResult?.data?.rateCard,
      "response from servicegroupfilter"
    );
    const groupNames = searchResult?.data?.rateCard.map((res: any) => {
      // setServiceGroups1(res?.groupName);
      // groupNames = [...res.groupName];
      return res.groupName;
    });
    let passingGroupNames = groupNames.reduce(
      (r: any, e: any) => (r.push(...e), r),
      []
    );
    console.log(passingGroupNames, "group names spread");
    let removigDuplicateDataFromGroupName: any = Array.from(
      new Set(passingGroupNames)
    );
    setServiceGroups1(removigDuplicateDataFromGroupName);
    console.log(
      removigDuplicateDataFromGroupName,
      "removigDuplicateDataFromGroupName"
    );
  };

  console.log(serviceGroups1, `servicegroups1`);

  //api call for service sub Group  dropdown

  const subGroupService = async (rateCardId: any, serviceGroup: any) => {
    let contentData: any = {
      rateCardId: collectRateCardId,
      "itemInfo.group.groupName": serviceGroup,
    };
    const filter = { $and: [{ rateCardId: { $in: collectRateCardId } }] };
    const searchResult: any = await conetnt.getServiceSubGroupByFilter(filter);
    console.log(searchResult, `serviceSubGroup`);
    searchResult?.data?.rateCard.map((res: any) => {
      setServiceSubGroups1(res?.subGroupName);
    });
  };

  //service sub group
  const serviceSubGroupHandler = async (e: any) => {
    // setServiceSubGroup("")

    let cardTypeText = e.target.options[e.target.options.selectedIndex].text;
    setServiceSubGroup(cardTypeText);
    serviceFilter(serviceGroup, "", cardTypeText);
    //  serviceSubFilter(e);
  };

  //filter based on servicegroup and sub group selection
  const serviceFilter = async (
    serviceGroup: any,
    serviceInput: any,
    serviceSubGroup: any
  ) => {
    let contentData: any = {};
    contentData["rateCardId"] = apiData?.rateCardInfo?.rateCardId;
    if (serviceInput) {
      contentData["itemInfo.itemName"] = {
        $regex: `.*${serviceInput}.*`,
        $options: "i",
      };
    }
    if (
      serviceGroup === "Select Group" ||
      serviceGroup === undefined ||
      serviceGroup === null
    ) {
    } else {
      contentData["itemInfo.group.groupName"] = serviceGroup;
    }
    if (
      serviceSubGroup === "Select Sub-Group" ||
      serviceSubGroup === undefined ||
      serviceSubGroup === null
    ) {
    } else {
      contentData["itemInfo.subGroup.subGroupName"] = serviceSubGroup;
    }

    const searchResult: any = await conetnt.getRateCardByFilter(contentData);
    setFilterData(searchResult?.data?.rateCard);

    // searchResult?.data?.rateCard.map((item:any)=>{

    // })
  };
  console.log(skuListItems, filterData, "skulistitems");
  //api call for serviceGroup dropdown

  // filter based on input search

  const searchItems = async (e: any) => {
    e.preventDefault();
    console.log(apiData?.rateCardInfo?.rateCardId, `ratecard`);
    let filter: any;
    if (e.target.value.length > 0) {
      if (serviceGroup === null && serviceSubGroup === null) {
        filter = {
          $and: [
            // { groupName: null },
            //{ subGroupName: null },
            {
              rateCardId: {
                $in: collectRateCardId,
              },
              $or: [
                {
                  "itemInfo.itemName": {
                    $regex: `.*${e.target.value}.*`,
                    $options: "i",
                  },
                },
                {
                  "itemInfo.itemCode": {
                    $regex: `.*${e.target.value}.*`,
                    $options: "i",
                  },
                },
              ],
            },
          ],
        };
      }

      if (serviceGroup !== null && serviceSubGroup === null) {
        filter = {
          $and: [
            { "itemInfo.group.groupName": serviceGroup },
            // { subGroupName: null },
            {
              rateCardId: {
                $in: collectRateCardId,
              },
              $or: [
                {
                  "itemInfo.itemName": {
                    $regex: `.*${e.target.value}.*`,
                    $options: "i",
                  },
                },
                {
                  "itemInfo.itemCode": {
                    $regex: `.*${e.target.value}.*`,
                    $options: "i",
                  },
                },
              ],
            },
          ],
        };
      } else if (serviceSubGroup !== null && serviceGroup === null) {
        filter = {
          $and: [
            // { groupName: null },
            { "itemInfo.subGroup.subGroupName": serviceSubGroup },
            {
              rateCardId: {
                $in: collectRateCardId,
              },
              $or: [
                {
                  "itemInfo.itemName": {
                    $regex: `.*${e.target.value}.*`,
                    $options: "i",
                  },
                },
                {
                  "itemInfo.itemCode": {
                    $regex: `.*${e.target.value}.*`,
                    $options: "i",
                  },
                },
              ],
            },
          ],
        };
      } else if (serviceGroup !== null && serviceSubGroup !== null) {
        filter = {
          $and: [
            { "itemInfo.group.groupName": serviceGroup },
            { "itemInfo.subGroup.subGroupName": serviceSubGroup },
            {
              rateCardId: {
                $in: collectRateCardId,
              },
              $or: [
                {
                  "itemInfo.itemName": {
                    $regex: `.*${e.target.value}.*`,
                    $options: "i",
                  },
                },
                {
                  "itemInfo.itemCode": {
                    $regex: `.*${e.target.value}.*`,
                    $options: "i",
                  },
                },
              ],
            },
          ],
        };
      }
      //alert(`${e.target.value}-${JSON.stringify(filter)}`);
      const searchResult: any = await conetnt.getRateCardByFilter(filter);
      console.log(searchResult, `searchresult`);

      const itemInfo = searchResult?.data?.rateCard.map(
        (items: any) => items.itemInfo
      );
      // setItemsOfAllRateCards(itemInfo);
      console.log(searchResult?.data?.rateCard, "items details for retail");

      setFilterData(searchResult?.data?.rateCard);
    } else {
      setFilterData([]);
    }
  };
  function filterFun(e: any) {
    if (apiData?.orderType === MedexOrderType.RETAIL) {
      searchItems(e);
      console.log(e, "retail");
    }
    if (apiData?.orderType === MedexOrderType.CUSTOM) {
      //setFilterData([])
      skuList(e);
      console.log(e, "custom");
    }
  }

  const addFilteredItems = async (items: any) => {
    items.skuPrice = 0;
    let compareId: any;
    console.log("items1223", items);
    console.log("items in addfilter", items);
    let indx = 0;
    let itemStatus: boolean = false;
    tableItemData
      ? tableItemData.map((res: any, idx: any) => {
          compareId = res?.itemId;
          if (
            res?.itemId === items?.itemInfo?.itemId &&
            res?.rateCardId === items?.rateCardId &&
            apiData?.orderType === MedexOrderType.RETAIL
          ) {
            itemStatus = true;
            setAlertMessageStatus(true);
            setAlertMessage("Are you sure want to Add Another Item");
            tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
          } else if (
            res?.itemId === items?.itemInfo?.itemId &&
            apiData?.orderType !== MedexOrderType.RETAIL
          ) {
            itemStatus = true;
            setAlertMessageStatus(true);
            setAlertMessage("Are you sure want to Add Another Item");
            tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
          } else if (
            res?.itemId === items?.skuId &&
            apiData?.orderType === MedexOrderType.CUSTOM
          ) {
            itemStatus = true;
            setAlertMessageStatus(true);
            setAlertMessage("Are you sure want to Add Another Item");
            tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
          }
        })
      : null;
    console.log(itemStatus, "get item status");
    if (!itemStatus) {
      console.log(items, "getting items for sku");
      const group: any = {
        groupId: items?.skuGroup?.skuGroupId
          ? items?.skuGroup?.skuGroupId
          : items?.itemInfo?.group?.groupId,
        groupName: items?.skuGroup?.skuGroupName
          ? items?.skuGroup?.skuGroupName
          : items?.itemInfo?.group?.groupName,
      };
      let discountInfo;

      if (apiData?.orderType === MedexOrderType.CUSTOM) {
        discountInfo = {
          isDiscountApplicable: items?.discountInfo?.isDiscountApplicable,
          discountType: items?.discountInfo?.discountType,
          maxDiscountCap: items?.discountInfo?.maxDiscountCap,
        };
      } else {
        discountInfo = {
          isDiscountApplicable:
            items?.itemInfo?.discountInfo?.isDiscountApplicable,
          discountType: items?.itemInfo?.discountInfo?.discountType,
          maxDiscountCap: items?.itemInfo?.discountInfo?.maxDiscountCap,
        };
      }

      const subGroup = {
        subGroupId: items?.skuSubGroup?.skuSubGroupId
          ? items?.skuSubGroup?.skuSubGroupId
          : items?.itemInfo?.subGroup?.subGroupId,
        subGroupName: items?.skuSubGroup?.skuSubGroupName
          ? items?.skuSubGroup?.skuSubGroupName
          : items?.itemInfo?.subGroup?.subGroupName,
      };
      const targetFacilityInfo = {
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      };
      let lineItem = {
        rateCardId: items?.rateCardId,
        rateCardName: items?.rateCardName,
        itemId: items?.skuId ? items?.skuId : items?.itemInfo?.itemId,
        itemName: items?.skuName ? items?.skuName : items?.itemInfo?.itemName,
        itemCode: items?.skuCode ? items?.skuCode : items?.itemInfo?.itemCode,
        itemDescription: items?.skuDescription
          ? items?.skuDescription
          : items?.itemInfo?.itemDescription,
        itemType: items?.skuType ? items?.skuType : items?.itemInfo?.itemType,
        inclusions: items?.inclusions ? items?.inclusions : [],
        unitPrice:
          // items?.skuPrice === 0 || items?.skuPrice
          //   ? items?.skuPrice
          //   : items?.itemInfo?.itemPrice,
          items?.itemInfo?.itemPrice &&
          apiData?.orderType !== MedexOrderType.CUSTOM
            ? items?.itemInfo?.itemPrice
            : items?.skuPrice,
        quantity: items?.skuQuantity ? items?.itemInfo?.itemQuantity : 1,
        price:
          items?.skuPrice * (items?.quantity ? items?.quantity : 1)
            ? items?.skuPrice * (items?.quantity ? items?.quantity : 1)
            : items?.itemInfo?.itemPrice *
              (items?.itemInfo?.quantity ? items?.itemInfo?.quantity : 1),
        taxInfo: items?.itemInfo?.taxGroup?.taxGroupId
          ? items?.itemInfo?.taxGroup?.taxGroupId
          : items?.taxGroup?.taxGroupId,
        group: group,
        subGroup: subGroup,
        targetFacilityInfo: targetFacilityInfo,
        remarks: "",
        isCancelled: false,
        discountInfo: discountInfo,
      };

      //   itemId: items?.skuId,
      //   itemName: items?.skuName,
      //   itemCode: items?.skuCode,
      //   itemDescription: items?.skuDescription,
      //   itemType: items?.skuType,
      //   inclusions: items?.inclusions ? items?.inclusions : [],
      //   status: "", // will be added in fulfillments
      //   statusLog: [], // will be added in fulfillments
      //   unitPrice: items?.skuPrice,
      //   quantity: items?.skuQuantity
      //     ? items?.skuQuantity
      //     : 1,
      //   price:
      //     items?.skuPrice *
      //     (items?.quantity ? items?.quantity : 1),
      //   group: {
      //     groupId: items?.skuGroup?.skuGroupId,
      //     groupName: items?.skuGroup?.skuGroupName,
      //   },
      //   subGroup: {
      //     subGroupId: items?.skuSubGroup?.skuSubGroupId,
      //     subGroupName: items?.skuSubGroup?.skuSubGroupName,
      //   },
      //   remarks: "string",
      // };

      apiData.rateCardInfo.rateCardName = items?.rateCardName;
      apiData.rateCardInfo.rateCardId = items?.rateCardId;
      setApiSchemaData(apiData);
      console.log(items, "items from action bar");

      console.log(lineItem, "line items data in custom");
      tableItemData.push(lineItem);
    }
    setTableItemData([...tableItemData]);
    console.log(tableItemData, "tableItemData while adding");
    return tableItemData;
  };

  const filterService = async (e: any) => {
    serviceFilter(serviceGroup, e.target.value, serviceSubGroup);
  };

  const settingAllRateCard = async () => {
    const filter = {
      $and: [
        {
          rateCardId: {
            $in: collectRateCardId,
          },
        },
      ],
    };
    const searchResult: any = await conetnt.getRateCardByFilter(filter);
    console.log(searchResult?.data?.rateCard, `searchresult`);

    const itemInfo = searchResult?.data?.rateCard.map(
      (items: any) => items.itemInfo
    );
    setItemsOfAllRateCards(itemInfo);
    console.log(itemInfo, "items details");

    setFilterData(searchResult?.data?.rateCard);
    setSkuListItems(searchResult?.data?.rateCard);

    for (let r = 0; r < searchResult?.data?.rateCard.length; r++) {
      let objRateCardSchema: any = {};
      let objexist = false;
      objRateCardSchema.rateCardId =
        searchResult?.data?.rateCard?.[r]?.rateCardId;
      objRateCardSchema.rateCardName =
        searchResult?.data?.rateCard?.[r]?.rateCardName;
      objRateCardSchema.itemInfo = searchResult?.data?.rateCard?.[r]?.itemInfo;

      viewAllItems.forEach((items: any) => {
        if (
          items?.itemInfo?.itemId ===
          searchResult?.data?.rateCard?.[r]?.itemInfo?.itemId
        ) {
          items.rateCardName = `${items.rateCardName} , ${searchResult?.data?.rateCard?.[r]?.rateCardName}`;
          objexist = true;
        }
      });
      if (objexist === false) viewAllItems.push(objRateCardSchema);
    }
    setViewAllItems([...viewAllItems]);
    console.log(viewAllItems, "viewAllItems");
  };
  console.log(itemsOfAllRateCards, "items of all rate cards");

  useEffect(() => {
    groupService(apiData?.rateCardInfo?.rateCardId);
  }, [apiData?.rateCardInfo?.rateCardId, apiData, getRateCardIds]);
  useEffect(() => {
    settingAllRateCard();
  }, [allRateCardForFilter]);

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
  const callingRateCardsAndSkuList = (e: any) => {
    console.log("getting called");
    if (apiData?.orderType === MedexOrderType.CUSTOM) {
      skuList(e);
      console.log("getting called skus");
    } else {
      filterFun(e);
    }
  };
  console.log(tableItemData, "filter data");

  return (
    <div className="border-t bg-white">
      {apiData?.status === MedexOrderStatus.OPEN ||
      apiData?.status === "New Visit" ? (
        <div className="p-4">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Add Item By Name Or Short Code
          </h3>
          <div className="w-full items-center flex justify-between sm:grid-cols-3 py-5 ">
            <Combobox
              as="div"
              value={selectedItem}
              onChange={(item: any) => {
                //alert("hi")
                addFilteredItems(item);
                //setSelectedItem(item);
              }}
            >
              {/* <Combobox.Label className="block text-sm font-medium text-gray-700">Assigned to</Combobox.Label> */}
              <div className="relative mt-1 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer  focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md">
                {isEditable ? null : (
                  <Combobox.Input
                    disabled={isEditable}
                    placeholder="Search Item By Text Or Code..."
                    className="w-96 rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                    onChange={(e) => {
                      callingRateCardsAndSkuList(e);
                    }}
                  />
                )}
                <Combobox.Button
                  disabled={isEditable}
                  className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none"
                >
                  {/* <SelectorIcon
                    className="h-5 w-5 text-gray-400"
                    aria-hidden="true"
                  /> */}
                </Combobox.Button>
                <ul>
                  {filterData && (
                    <Combobox.Options className="w-96 absolute z-10 mt-1 max-h-60  overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                      {filterData.map((item: any, idx) => (
                        <Combobox.Option
                          key={item?.itemId}
                          value={item}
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
                              <li>
                                <div className="flex overflow-x-auto ">
                                  <span
                                    className={classNames(
                                      "truncate",
                                      selected && "font-semibold"
                                    )}
                                  >
                                    <div className="text-sm">
                                      {item?.skuName}
                                      <p className="text-xs">{item?.skuCode}</p>
                                    </div>
                                    {/* {item?.skuName} */}
                                    {/* {item?.itemCode} */}
                                  </span>
                                  {apiData?.orderType ===
                                  MedexOrderType.RETAIL ? (
                                    <span
                                      className={classNames(
                                        "truncate",
                                        selected && "font-semibold"
                                      )}
                                    >
                                      {item?.itemInfo?.itemName}
                                      <br />
                                      <p className="text-xs">
                                        {item?.itemInfo?.itemCode} |{" "}
                                        {item?.itemInfo?.itemPrice}
                                      </p>

                                      <p>
                                        {apiData?.orderType ===
                                        MedexOrderType.RETAIL ? (
                                          <span
                                            className={classNames(
                                              "truncate text-gray-500",
                                              active
                                                ? "text-indigo-200"
                                                : "text-gray-500"
                                            )}
                                          >
                                            {item?.rateCardName}
                                          </span>
                                        ) : null}
                                      </p>
                                    </span>
                                  ) : null}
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
            <select
              id="serviceType"
              onChange={(e: any) => serviceGroupHandler(e)}
              disabled={isEditable}
              className="sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
            >
              <option selected defaultValue="" hidden>
                Select Group
              </option>

              {serviceGroups1
                ? //@ts-ignore

                  serviceGroups1?.map((res: any, idx: any) => {
                    return <option key={idx}>{res}</option>;
                  })
                : ""}
            </select>
            {serviceGroup ? (
              <select
                onChange={(e: any) => serviceSubGroupHandler(e)}
                className="sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              >
                <option value="" hidden>
                  Select Sub-Group
                </option>
                {serviceSubGroups1
                  ? serviceSubGroups1.map((res: any, idx: any) => {
                      return <option key={idx}>{res}</option>;
                    })
                  : ""}
              </select>
            ) : (
              " "
            )}
            <div className="px-4 ">
              <button
                onClick={(e) => showSlider(e)}
                disabled={apiData?.status == MedexOrderStatus?.CLOSED}
                className={
                  apiData?.status == MedexOrderStatus.CLOSED
                    ? "underline text-gray-500 mt-2 mr-2 cursor-pointer"
                    : "underline text-blue-800 mt-2 mr-2 cursor-pointer"
                }
              >
                View Items
              </button>
            </div>
          </div>
        </div>
      ) : null}
      <div>
        {alertMessageStatus ? (
          <AlertMesseages
            open={alertMessageStatus}
            setOpen={setAlertMessageStatus}
            message={alertMessage}
          />
        ) : null}
      </div>

      <Slider
        show={show}
        setShow={setShow}
        retailRateCard={viewAllItems} //{itemsOfAllRateCards}
        apiData={apiData}
        // rateCardName={selectedRateCard?.rateCardName}
      />
    </div>
  );
};

export default BillAddItem;
