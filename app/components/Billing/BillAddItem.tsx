import { useState, useEffect, useRef, useCallback } from "react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import skuservice from "../../services/sku.service";
import Slider from "./slider";
import { debounceTime, filter, retry, Subject } from "rxjs";
import Fuse from "fuse.js";
import { useAppSelector } from "../../redux/hooks";
import { MedexOrderType } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import ratecardService from "../../services/ratecards.service";


//=============== testing SKU Search Starts==============//
import UseSKUSerach from "../Billing/UseSKUSearch";
//=============== testing SKU Search Starts==============//


function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}
// TODO Visibility Based on Order Status
// TODO RateCard Id from apiData?.rateCardInfo?.rateCardId
// TODO If Custom Order Search from SKUs
// TODO If Retail Order Search from Rate Card
// TODO Other Order Types should not have this section

export class SearchItemFrom {
  static SKU = "sku";
  static RATE_CARD = "ratecard";
}
/**
 *
 *
 * searchFrom - SKUs, Rate Cards
 * rateCardId -
 *
 *
 * selectedSku
 * @param apiData
 * @param setApiSchemaData
 * @param tableItemData
 * @param setTableItemData
 * @constructor
 */
const BillAddItem = ({
  searchItemFrom,
  rateCardId,
  onItemSelected,
  orderType,
  itemsFromRateCard,
  setItemsFromRateCard
}: any) => {


  //=============== testing SKU Search Starts==============//

  // const [query, setQuery] = useState<any>('');
  // const [pageNumber, setPageNumber] = useState(1);
  // const observer: any = useRef();
  // // const { skus, hasMore, error, loading }: any = UseSKUSerach(query, pageNumber)

  // const lastSku: any = useCallback((node: any) => {

  //   if (loading) return;
  //   if (observer.current) observer.current.disconnect();
  //   observer.current = new IntersectionObserver(entries => {
  //     if (entries[0].isIntersecting) {
  //       console.log(entries[0], 'Visible');
  //       setPageNumber(prePageNumber => prePageNumber + 1);
  //     }
  //   })
  //   if (node) observer.current.observe(node);
  //   console.log(node, "testing The data ")
  // }, [loading, hasMore]);

  // console.log(skus, hasMore, error, loading, "skushasMoreerrorloading")


  // function handleSearchList(e: any) {
  //   setQuery(e.target.value);
  //   setPageNumber(1);

  // }

  //=============== testing SKU Search Ends==============//

  const [filterData, setFilterData] = useState([]);
  const [serviceGroup, setServiceGroup] = useState("");
  const [serviceGroups1, setServiceGroups1] = useState([]);
  const [serviceSubGroups1, setServiceSubGroups1] = useState([]);
  const [serviceSubGroup, setServiceSubGroup] = useState("");
  const [getRateCardIds, setRateCardIds] = useState([]);
  const [allRateCardForFilter, setAllRateCardForFilter] = useState([]);
  const [show, setShow] = useState(false);
  const [itemsOfAllRateCards, setItemsOfAllRateCards] = useState([]);
  const [selectedItem, setSelectedItem] = useState();
  const [viewAllItems, setViewAllItems] = useState<any[]>([]);
  const [allSkuFromRateCards, setAllSkuFromRateCards] = useState([]);


  console.log(serviceGroup, serviceSubGroup, "group detaisl")
  const serviceGroupHandler = async (e: any) => {
    console.log(e.target.value, "all value from group");
    let cardTypeText: any =
      e.target.options[e.target.options.selectedIndex].text;
    setServiceGroup(cardTypeText);



    setServiceSubGroups1([]);
    // console.log("subgroup", serviceSubGroup);
    // if (searchItemFrom === SearchItemFrom.SKU) {
    //   const res = await skuservice.getSkuSeriveSubGroupdata(
    //   );

    //   console.log(res, `getSkuSeriveSubGroupdata`);
    //   setServiceSubGroups1(res?.data?.skuSubGroups);
    // }

    let tempItemsFromRateCard: any = [];
    itemsFromRateCard?.map((item: any) => {
      if (cardTypeText == item?.sku?.skuGroup?.skuGroupName) {
        tempItemsFromRateCard.push(item);
      } else if (cardTypeText == "Select All") {
        tempItemsFromRateCard = itemsFromRateCard
      }
    });
    console.log(tempItemsFromRateCard, "itemsFromRateCard");
    setFilterData(tempItemsFromRateCard);
  };

  const skuList = async (e: any) => {
    setFilterData([]);
    // const list = await skuservice.skuDataByTextOrCode(e);

    // setSkuListItems(list?.data?.skus);
    console.log("event happend", e);
    let data: any = {};
    if (serviceGroup) {
      data["group"] = serviceGroup;
    }
    if (serviceSubGroup) {
      data["subGroup"] = serviceSubGroup;
    }
    if (e.length > 0) {
      data["textOrCode"] = e;
    }
    console.log("body for sku", data);

    if (serviceGroup || serviceSubGroup) {
      // const list = await skuservice.skuDataByGroupAndSubGroup(data);
      // console.log(list?.data, "data from text and dropdowns ");
      // setFilterData(list?.data?.skus);
    } else {
      const list = await skuservice.skuDataByTextOrCode(e);
      console.log(list?.data?.skus, "data from text in console");
      setFilterData(list?.data?.skus);
    }
  };
  useEffect(() => {
    subGroupService(rateCardId, serviceGroup);
  }, [serviceGroup]);
  useEffect(() => {
    if (orderType === MedexOrderType.RETAIL) {
      gettingRateCardList();
    }
  }, [orderType]);
  useEffect(() => {
    groupService(rateCardId);
  }, [rateCardId, getRateCardIds]);
  useEffect(() => {
    settingAllRateCard();
  }, [allRateCardForFilter]);
  //===================================getting rate card list ===================================

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(loggedInUser, `loggedInUserloggedInUser`);
  const gettingRateCardList = async () => {
    const rateCards: any = await iamService.getPreferenceByPreferenceType(PREFERENCE_TYPES.RATE_CARDS);
    console.log(
      rateCards?.preferenceInfo?.rateCards,
      rateCardId?.data?.facility?.[0]?.rateCardInfo,
      "calling rate card from preference"
    );
    setRateCardIds(rateCards?.preferenceInfo?.rateCards);
    setAllRateCardForFilter(
      rateCards?.preferenceInfo?.rateCards
    );
    allSkusFromRateCards(
      rateCards?.preferenceInfo?.rateCards
    );
    //console.log(rateCardId?.data?.facility?.[0]?.rateCardInfo, "rate card id");
  };

  console.log(getRateCardIds, "all rate card ids");
  const collectRateCardId: any = [];
  getRateCardIds?.map((rateCardIds: any) => {
    collectRateCardId.push(rateCardIds.rateCardId);
  });

  //all skus from  rate cards
  const allSkusFromRateCards = async (getRateCardIds: any) => {
    const collectRateCardId: any = [];
    getRateCardIds?.map((rateCardIds: any) => {
      collectRateCardId.push(rateCardIds.rateCardId);
    });
    const skuFromRateCards = await ratecardService.allRateCardSkus(
      collectRateCardId
    );
    setAllSkuFromRateCards(skuFromRateCards?.data?.rateCards);
    console.log(skuFromRateCards, "first call for rate card items");
    const newSkuSchema: any = [];

    skuFromRateCards?.data?.rateCards?.map((item: any) => {
      item?.skus?.map((sku: any) => {
        const skuSchema = {
          clientId: item?.clientId,
          clientName: item?.clientName,
          effectiveFrom: item?.effectiveFrom,
          effectiveTo: item?.effectiveTo,
          isActive: item?.isActive,
          rateCardId: item?.rateCardId,
          rateCardName: item?.rateCardName,
          sku: sku,
        };
        newSkuSchema.push(skuSchema);
      });
    });

    const sortDataByAscendingOrder = newSkuSchema.sort(function (
      a: any,
      b: any
    ) {
      return a.sku.skuName.localeCompare(b.sku.skuName); //using String.prototype.localCompare()
    });

    console.log(sortDataByAscendingOrder, "sorting items from a to z");
    setFilterData(sortDataByAscendingOrder);
    setItemsFromRateCard(sortDataByAscendingOrder);
    setViewAllItems(sortDataByAscendingOrder)
  };

  //================================getting group and subGroup====================================
  const groupService = async (rateCardId: any) => {
    if (searchItemFrom === SearchItemFrom.RATE_CARD) {
      let contentData: any = {
        rateCardId: rateCardId,
      };

      const filter = { $and: [{ rateCardId: { $in: collectRateCardId } }] };

      console.log(contentData, "rate card id in filter");

      const getRateCardSkuGroup = await ratecardService.rateCardSkuGroup(
        collectRateCardId
      );
      console.log(collectRateCardId, "collectRateCardId fpr grpi[");

      const rateCardGroupNames = getRateCardSkuGroup?.data?.skuGroups?.map(
        (res: any) => {
          console.log(res, "rs data for mapping");
          const data = res.skuGroups?.map(
            (groups: any) => groups?.skuGroupName
          );
          return data;
        }
      );

      let passingRateCardGroupNames = rateCardGroupNames.reduce(
        (r: any, e: any) => (r.push(...e), r),
        []
      );
      console.log(passingRateCardGroupNames, "group names spread");
      let removigDuplicateDataFromGroupName: any = Array.from(
        new Set(passingRateCardGroupNames)
      );
      setServiceGroups1(removigDuplicateDataFromGroupName);
      console.log(
        removigDuplicateDataFromGroupName,
        "removigDuplicateDataFromGroupName"
      );
    }
    if (searchItemFrom === SearchItemFrom.SKU) {
      const res = await skuservice.getSkuSeriveGroupdata();
      console.log(res?.data?.skuGroups, `getSkuSeriveGroupdata`);
      setServiceGroups1(res?.data?.skuGroups);
    }
  };

  console.log(serviceGroups1, `servicegroups1`);
  //=======================api call for service sub Group dropdown=======================
  const subGroupService = async (rateCardId: any, serviceGroup: any) => {
    const callingSubGroup = await ratecardService.rateCardSkuSubGroup(
      collectRateCardId,
      serviceGroup
    );
    callingSubGroup?.data?.skuSubGroups.map((res: any) => {
      setServiceSubGroups1(res?.skuSubGroups);
    });
  };
  //service sub group
  const serviceSubGroupHandler = async (e: any) => {
    let cardTypeText = e.target.options[e.target.options.selectedIndex].value;
    setServiceSubGroup(cardTypeText);
    serviceFilter(serviceGroup, "", cardTypeText);

    const tempItemsFromRateCard: any = [];
    itemsFromRateCard?.map((item: any) => {
      if (
        serviceGroup == item?.sku?.skuGroup?.skuGroupName &&
        cardTypeText == item?.sku?.skuSubGroup?.skuSubGroupName
      ) {
        tempItemsFromRateCard.push(item);
      }
    });
    setFilterData(tempItemsFromRateCard);
  };
  //filter based on servicegroup and sub group selection
  const serviceFilter = async (
    serviceGroup: any,
    serviceInput: any,
    serviceSubGroup: any
  ) => {
    const rateCardSku: any = await ratecardService.rateCardSkuByText(
      collectRateCardId,
      serviceGroup,
      serviceSubGroup,
      serviceInput
    );
    console.log(rateCardSku, "calling after sub group");
    setFilterData(rateCardSku?.data?.skus);
  };



  // filter based on input search
  const searchItems = async (e: any) => {
    if (e.length) {

      if (serviceGroup) {
        if (serviceGroup == "Select All") {
          const usingFuse = new Fuse(itemsFromRateCard, {
            keys: ["sku.skuCode", "sku.skuId", "sku.skuName"],
            includeScore: false,
          });
          const result: any = usingFuse.search(e).map((search) => search.item);

          setFilterData(result);
          return;
        }
        const tempItems = itemsFromRateCard.map((item: any) => {
          if (item.sku.skuGroup.skuGroupName == serviceGroup) {
            return item
          }
        })
        const usingFuse = new Fuse(tempItems, {
          keys: ["sku.skuCode", "sku.skuId", "sku.skuName"],
          includeScore: false,
        });
        const result: any = usingFuse.search(e).map((search) => search.item);

        setFilterData(result)
        return;
      }

      if (serviceGroup && serviceSubGroup) {
        const tempItems = itemsFromRateCard.map((item: any) => {
          if (item?.sku?.skuGroup?.skuGroupName == serviceGroup && item?.sku?.skuSubGroup?.skuSubGroupName == serviceSubGroup) {
            return item
          }
        })
        const usingFuse = new Fuse(tempItems, {
          keys: ["sku.skuCode", "sku.skuId", "sku.skuName"],
          includeScore: false,
        });
        const result: any = usingFuse.search(e).map((search) => search.item);

        setFilterData(result)
        return;
      }

      const usingFuse = new Fuse(itemsFromRateCard, {
        keys: ["sku.skuCode", "sku.skuId", "sku.skuName"],
        includeScore: false,
      });
      const result: any = usingFuse.search(e).map((search) => search.item);

      setFilterData(result);
      console.log(result, "result from fuse");
    } else {
      setFilterData(itemsFromRateCard);
    }

    // if (e.length > 0) {

    //   // =============================== calling sku from rate card new api=====================
    //   const searchSkuFromRateCard = await skuservice.rateCardSkuByText(
    //     collectRateCardId,
    //     serviceGroup,
    //     serviceSubGroup,
    //     e
    //   );
    //   console.log(searchSkuFromRateCard, "searchSkuFromRateCard");

    //   setFilterData(searchSkuFromRateCard?.data?.skus);
    // } else {
    //   setFilterData([]);
    // }
  };

  const settingAllRateCard = async () => {
    const getRateCardSku = await ratecardService.rateCardSkuByText(
      collectRateCardId,
      serviceGroup,
      serviceSubGroup,
      ""
    );

    const skuInfo = getRateCardSku?.data?.skus?.map((sku: any) => sku?.sku);
    setItemsOfAllRateCards(skuInfo);
    // setFilterData(getRateCardSku?.data?.skus);
    for (let r = 0; r < getRateCardSku?.data?.skus?.length; r++) {
      let objRateCardSchema: any = {};
      let objexist = false;
      objRateCardSchema.rateCardId =
        getRateCardSku?.data?.skus?.[r]?.rateCardId;
      objRateCardSchema.rateCardName =
        getRateCardSku?.data?.skus?.[r]?.rateCardName;
      objRateCardSchema.itemInfo = getRateCardSku?.data?.skus?.[r]?.sku;

      // viewAllItems.forEach((items: any) => {
      //   if (items?.sku?.skuId === getRateCardSku?.data?.skus?.[r]?.sku?.skuId) {
      //     items.rateCardName = `${items.rateCardName} , ${getRateCardSku?.data?.skus?.[r]?.rateCardName}`;
      //     objexist = true;
      //   }
      // });
      // if (objexist === false) viewAllItems.push(objRateCardSchema);
    }
    // setViewAllItems([...viewAllItems]);
  };

  const showSlider = (e: any) => {
    console.log("showSlider", "retailRateCard");
    setShow(true);
  };

  const searchTextSubject = new Subject<string>();
  searchTextSubject.pipe(debounceTime(500)).subscribe((text: string) => {
    if (text.length > 0) {
      if (searchItemFrom === SearchItemFrom.SKU) {
        skuList(text);
        console.log("getting called skus");
      } else {
        searchItems(text);
      }
    }
  });
  const callingRateCardsAndSkuList = (e: any) => {
    console.log("getting called ");
    e.preventDefault();
    searchTextSubject.next(e.target.value);
  };

  console.log(filterData, "filter data value");

  return (
    <div className="border-t bg-onPrimary">
      <div className="py-6 px-4 grid grid-cols-4 content-center">
        <h3 className="col-span-1 text-lg leading-6 font-medium text-secondary-900 items-center">
          Search and Add an Item
        </h3>
        <div className="col-span-3 w-full items-center flex justify-between sm:grid-cols-3">
          <Combobox
            as="div"
            value={selectedItem}
            onChange={(item: any) => {
              //alert("hi")
              onItemSelected(item);
              // setSelectedItem(item);
            }}
          >
            {/* <Combobox.Label className="block text-sm font-medium text-gray-700">Assigned to</Combobox.Label> */}
            <div className="relative sm:col-span-1  ml-4  focus:ring-indigo-500  cursor-pointer focus:border-indigo-500 shadow-sm max-w-full  sm:text-sm border-gray-300 rounded-md">
              <Combobox.Input
                placeholder="Search Item......"
                className="w-96 rounded-md border border-gray-300 bg-onPrimary py-2 pl-3  shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                onChange={(e) => {
                  callingRateCardsAndSkuList(e);
                }}
              />
              <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none ">
                <SelectorIcon
                  className="h-5 w-5 text-gray-400"
                  aria-hidden="true"
                />
              </Combobox.Button>
              <ul>
                {filterData && (
                  <Combobox.Options className="w-96 absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-onPrimary py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                    {filterData?.map((item: any, idx) => (
                      <Combobox.Option
                        key={idx}
                        value={item}
                        className={({ active }) =>
                          classNames(
                            "relative cursor-default select-none py-2 pl-3 pr-9",
                            active
                              ? "bg-indigo-600 text-onPrimary"
                              : "text-secondary-900"
                          )
                        }
                      >
                        {({ active, selected }) => (
                          <>
                            {console.log(item, "item in combobox")}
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
                                </span>

                                {item?.rateCardId ? (
                                  <span
                                    className={classNames(
                                      "truncate",
                                      selected && "font-semibold"
                                    )}
                                  >
                                    <div>
                                      {item?.sku?.skuName}
                                      <p>
                                        {item?.sku?.skuCode + " "} |
                                        {" " + item?.sku?.skuPrice}
                                      </p>{" "}
                                      <p>{item?.rateCardName}</p>
                                    </div>
                                  </span>
                                ) : null}

                                {/* {rateCardId ? (
                                  <span
                                    className={classNames(
                                      "ml-2 truncate text-gray-500",
                                      active
                                        ? "text-indigo-200"
                                        : "text-gray-500"
                                    )}
                                  >
                                    {item?.rateCardName}
                                  </span>
                                ) : null} */}
                              </div>
                            </li>
                            {selected && (
                              <span
                                className={classNames(
                                  "absolute inset-y-0 right-0 flex items-center pr-4",
                                  active ? "text-onPrimary" : "text-indigo-600"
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
          {/* <div>
            <input type="text" value={query} placeholder={"bill Add Item Component"} onChange={handleSearchList} />
            {skus?.map((sku: any, index: number) => {
              if (skus.length === index + 1) {
                return <div ref={lastSku} key={sku?.skuId}>{sku?.skuName}</div>
              } else {
                return <div key={sku?.skuId}>{sku?.skuName}</div>
              }
            })}
            <div>{loading && 'loading...'}</div>
            <div>{error && 'Error...'}</div>
          </div> */}
          {
            searchItemFrom === SearchItemFrom.RATE_CARD ? (
              <select
                id="serviceType"
                onChange={(e: any) => serviceGroupHandler(e)}
                className="sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              >
                <option selected defaultValue="" hidden>
                  Select Group
                </option>
                <option>Select All</option>
                {serviceGroups1
                  ? //@ts-ignore
                  serviceGroups1?.map((res: any, idx: any) => {
                    return <option key={idx}>{res}</option>;
                  })
                  : ""}
              </select>
            ) : null
            //  <select
            //       id="serviceType"
            //       onChange={(e: any) => serviceGroupHandler(e)}
            //       className="sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
            //     >
            //       <option selected defaultValue="" hidden>
            //         Select Group
            //       </option>
            //       {serviceGroups1
            //         ? //@ts-ignore
            //         serviceGroups1?.map((res: any, idx: any) => {
            //           return <option key={idx}>{res?.skuGroupName}</option>;
            //         })
            //         : ""}
            //     </select>
          }

          {serviceGroup && serviceGroup !== "Select All" ? (
            searchItemFrom === SearchItemFrom.RATE_CARD ? (
              <select
                onChange={(e: any) => serviceSubGroupHandler(e)}
                className="sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              >
                <option value="" hidden>
                  Select Sub-Group
                </option>
                {console.log(serviceSubGroups1, "option call")}
                {serviceSubGroups1
                  ? serviceSubGroups1.map((res: any, idx: any) => {
                    return (
                      <option key={idx} value={res?.skuSubGroupId}>
                        {res?.skuSubGroupName}
                      </option>
                    );
                  })
                  : ""}
              </select>
            ) : null
          ) : (
            //   <select
            //   onChange={(e: any) => serviceSubGroupHandler(e)}
            //   className="sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
            // >
            //   <option value="" hidden>
            //     Select Sub-Group
            //   </option>
            //   {console.log(serviceSubGroups1, "option call")}
            //   {serviceSubGroups1
            //     ? serviceSubGroups1.map((res: any, idx: any) => {
            //       return (
            //         <option key={idx} value={res?.skuSubGroupId}>
            //           {res?.skuSubGroupName}
            //         </option>
            //       );
            //     })
            //     : ""}
            // </select>

            " "
          )}

          <div className="px-4">
            <button
              onClick={(e) => showSlider(e)}
              className="underline text-blue-800 mr-2 cursor-pointer"
            >
              View Items
            </button>
          </div>
        </div>
      </div>
      <Slider
        show={show}
        setShow={setShow}
        retailRateCard={viewAllItems} //{itemsOfAllRateCards}
        searchItemFrom={searchItemFrom}
      // rateCardName={selectedRateCard?.rateCardName}
      />
    </div>
  );
};
export default BillAddItem;
