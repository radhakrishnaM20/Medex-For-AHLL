import { useState, useEffect } from "react";
import { DepositStatus, MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import content from "../../services/content.service";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import configService from "../../config/index";
import skuservice from "../../services/sku.service";
import Slider from "./slider";
import {debounceTime, Subject} from "rxjs";
import { Sku_Type } from "../../models/MedexSku";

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

const BillAddItem = ({searchItemFrom, rateCardId, onItemSelected}: any) => {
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

    const serviceGroupHandler = async (e: any) => {
     
        console.log(e.target.value, "all value from group");
        let cardTypeText: any =
            e.target.options[e.target.options.selectedIndex].text;
        setServiceGroup(cardTypeText);
        setServiceSubGroups1([]);
        console.log("subgroup", serviceSubGroup);
      if(searchItemFrom === SearchItemFrom.SKU){
        const res = await skuservice.getSkuSeriveSubGroupdata( e.target.options[e.target.options.selectedIndex].text)
        console.log(res?.data?.serviceSubGroup?.[0]?.subGroupName,`getSkuSeriveSubGroupdata`)
        setServiceSubGroups1(res?.data?.serviceSubGroup?.[0]?.subGroupName)
      }
    };

    const skuList = async (e: any) => {
        setFilterData([]);
       // const list = await skuservice.skuDataByTextOrCode(e);
        
        // setSkuListItems(list?.data?.skus);
        console.log('event happend',e)
        let data:any={}
        if(serviceGroup.length>0){
          data['group']=serviceGroup
        }
        if(serviceSubGroup.length>0){
           data['subGroup']=serviceSubGroup
        }
        if(e.length>0){
          data["textOrCode"]=e
        }
        console.log('body for sku',data)
        if(serviceGroup.length==0){
          const list =  await skuservice.skuDataByTextOrCode(e);
          console.log(list?.data, "data from text");
          setFilterData(list?.data?.skus);
        }
        if(serviceGroup.length>0 || serviceSubGroup.length>0){
          const list = await skuservice.skuDataByGroupAndSubGroup(data)
          console.log(list?.data, "data from text and dropdowns");
          setFilterData(list?.data?.skus);
        }
    };

    useEffect(() => {
        subGroupService(rateCardId, serviceGroup);
    }, [serviceGroup]);

    useEffect(() => {
        gettingRateCardList();
    }, []);

    useEffect(() => {
        groupService(rateCardId);
    }, [rateCardId, getRateCardIds]);

    useEffect(() => {
        settingAllRateCard();
    }, [allRateCardForFilter]);

    //===================================getting rate card list ===================================
    const gettingRateCardList = async () => {
        const rateCardId = await content.getRateCardList();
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
       if(searchItemFrom === SearchItemFrom.RATE_CARD){
        
        let contentData: any = {
            rateCardId: rateCardId,
        };

        const filter = {$and: [{rateCardId: {$in: collectRateCardId}}]};

        console.log(contentData, "rate card id in filter");

        const searchResult: any = await content.getRateCardServiceGroupFilter(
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
        }
        if(searchItemFrom === SearchItemFrom.SKU){
          const res = await skuservice.getSkuSeriveGroupdata()
          console.log(res?.data?.ServiceGroup?.[0]?.groupName, `getSkuSeriveGroupdata`)
          setServiceGroups1(res?.data?.ServiceGroup?.[0]?.groupName)
        }
    };

    console.log(serviceGroups1, `servicegroups1`);

    //api call for service sub Group  dropdown

    const subGroupService = async (rateCardId: any, serviceGroup: any) => {
      if(searchItemFrom === SearchItemFrom.RATE_CARD){
        let contentData: any = {
            rateCardId: collectRateCardId,
            "itemInfo.group.groupName": serviceGroup,
        };
        const filter = {$and: [{rateCardId: {$in: collectRateCardId}}]};
        const searchResult: any = await content.getServiceSubGroupByFilter(filter);
        console.log(searchResult, `serviceSubGroup`);
        searchResult?.data?.rateCard.map((res: any) => {
            setServiceSubGroups1(res?.subGroupName);
        });}
       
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
        contentData["rateCardId"] = rateCardId;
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

        const searchResult: any = await content.getRateCardByFilter(contentData);
        setFilterData(searchResult?.data?.rateCard);

        // searchResult?.data?.rateCard.map((item:any)=>{

        // })
    };

    //api call for serviceGroup dropdown

    // filter based on input search

    const searchItems = async (e: any) => {
        console.log(rateCardId, `ratecard`);
        let filter: any;
        if (e.length > 0) {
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
                                        $regex: `.*${e}.*`,
                                        $options: "i",
                                    },
                                },
                                {
                                    "itemInfo.itemCode": {
                                        $regex: `.*${e}.*`,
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
                        {"itemInfo.group.groupName": serviceGroup},
                        // { subGroupName: null },
                        {
                            rateCardId: {
                                $in: collectRateCardId,
                            },
                            $or: [
                                {
                                    "itemInfo.itemName": {
                                        $regex: `.*${e}.*`,
                                        $options: "i",
                                    },
                                },
                                {
                                    "itemInfo.itemCode": {
                                        $regex: `.*${e}.*`,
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
                        {"itemInfo.subGroup.subGroupName": serviceSubGroup},
                        {
                            rateCardId: {
                                $in: collectRateCardId,
                            },
                            $or: [
                                {
                                    "itemInfo.itemName": {
                                        $regex: `.*${e}.*`,
                                        $options: "i",
                                    },
                                },
                                {
                                    "itemInfo.itemCode": {
                                        $regex: `.*${e}.*`,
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
                        {"itemInfo.group.groupName": serviceGroup},
                        {"itemInfo.subGroup.subGroupName": serviceSubGroup},
                        {
                            rateCardId: {
                                $in: collectRateCardId,
                            },
                            $or: [
                                {
                                    "itemInfo.itemName": {
                                        $regex: `.*${e}.*`,
                                        $options: "i",
                                    },
                                },
                                {
                                    "itemInfo.itemCode": {
                                        $regex: `.*${e}.*`,
                                        $options: "i",
                                    },
                                },
                            ],
                        },
                    ],
                };
            }
            //alert(`${e.target.value}-${JSON.stringify(filter)}`);
            const searchResult: any = await content.getRateCardByFilter(filter);
            console.log(searchResult, `searchresult`);

            const itemInfo = searchResult?.data?.rateCard.map(
                (items: any) => items.itemInfo
            );
            // setItemsOfAllRateCards(itemInfo);
            console.log(itemInfo, "items details");

            setFilterData(searchResult?.data?.rateCard);
        } else {
            setFilterData([]);
        }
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
        const searchResult: any = await content.getRateCardByFilter(filter);
        console.log(searchResult?.data?.rateCard, `searchresult`);

        const itemInfo = searchResult?.data?.rateCard.map(
            (items: any) => items.itemInfo
        );
        setItemsOfAllRateCards(itemInfo);
        console.log(itemInfo, "items details");

        setFilterData(searchResult?.data?.rateCard);
        // setSkuListItems(searchResult?.data?.rateCard);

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

    const showSlider = (e: any) => {
        console.log("showSlider", "retailRateCard");
        setShow(true);
    };



    const searchTextSubject = new Subject<string>();
    searchTextSubject.pipe(
        debounceTime(500)
    ).subscribe((text: string) => {
        if(text.length > 0){
            if (searchItemFrom === SearchItemFrom.SKU) {
                skuList(text);
                console.log("getting called skus");
            } else {
                searchItems(text);
            }
        }
    })
    const callingRateCardsAndSkuList = (e: any) => {
        console.log("getting called ", );
        e.preventDefault();
        searchTextSubject.next(e.target.value)
    };


    return (
        <div className="border-t bg-white">
            <div className="p-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Search and Add an Item
                </h3>
                <div className="w-full items-center flex justify-between sm:grid-cols-3 py-5 ">
                    <Combobox
                        as="div"
                        value={selectedItem}
                        onChange={(item: any) => {
                            //alert("hi")
                            onItemSelected(item);
                            //setSelectedItem(item);
                        }}
                    >
                        {/* <Combobox.Label className="block text-sm font-medium text-gray-700">Assigned to</Combobox.Label> */}
                        <div
                            className="relative mt-1 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer  focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md">
                            <Combobox.Input
                                placeholder="Search Item......"
                                className="w-96 rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                                onChange={(e) => {
                                    callingRateCardsAndSkuList(e);
                                }}
                            />
                            <Combobox.Button
                                className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
                            </Combobox.Button>
                            <ul>
                                {filterData && (
                                    <Combobox.Options
                                        className="w-96 absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                                        {filterData.map((item: any, idx) => (
                                            <Combobox.Option
                                                key={idx}
                                                value={item}
                                                className={({active}) =>
                                                    classNames(
                                                        "relative cursor-default select-none py-2 pl-3 pr-9",
                                                        active
                                                            ? "bg-indigo-600 text-white"
                                                            : "text-gray-900"
                                                    )
                                                }
                                            >
                                                {({active, selected}) => (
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
                                                                <span
                                                                    className={classNames(
                                                                        "truncate",
                                                                        selected && "font-semibold"
                                                                    )}
                                                                >
                                    {item?.itemInfo?.itemName}
                                  </span>
                                                                {rateCardId ? (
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
                            className="underline text-blue-800 mt-2 mr-2 cursor-pointer"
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
