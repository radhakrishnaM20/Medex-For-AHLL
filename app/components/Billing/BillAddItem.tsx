import { useState, useEffect, useRef } from "react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import skuservice from "../../services/sku.service";
import Slider from "./slider";
import { debounceTime, filter, retry, Subject } from "rxjs";
import Fuse from "fuse.js";
import { useAppSelector } from "../../redux/hooks";
import { MedexGenderType, MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import ratecardService from "../../services/ratecards.service";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import Loader from "./Loader";
import AskToAddItem from "./AskToAddItem";
import QantityPopup from "./QuantityPopup";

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
  setItemsFromRateCard,
  tableItemData,
  setTableItemData,
  apiSchemaData
}: any) => {
  console.log("helloooooo");
  const [filterData, setFilterData] = useState([]);
  const [subFilterData, setSubFilterData] = useState<any>([]);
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

  const [lastId, setLastId] = useState({ lastIndex: 0 });
  const [tempId, setTempId] = useState({ tempIndex: 0 });
  const [searchKey, setSearchKey] = useState("");
  const [limit, setLimit] = useState(8);
  const [loading, setLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState('')
  const [alertMessageStatus, setAlertMessageStatus] = useState(false)
  const [alertMessageForQuantity, setAlertMessageForQuantity] = useState('')
  const [alertMessageStatusForQuantity, setAlertMessageStatusForQuantity] = useState(false)
  const [quantity, setQuantity] = useState<any>({})
  const [skuSchema, setSkuSchema] = useState<any>({})
  const [cursor, setCursor] = useState<number>(0);
  console.log(apiSchemaData, "group detaisl");
  let divRef: any = useRef(null);
  let listRef: any = useRef(null);

  const onSearchItemKeyDownFunction = (event: any) => {
    const listItems = listRef?.current?.querySelectorAll(`tr`);
    const list = [...listItems || []];
    const currentItem = list?.find((row: any) => {
      return row.id == cursor
    });
    const previousItem = list?.find((row: any) => {
      return row.id == cursor - 1;
    });
    if (!currentItem || !divRef.current) {
      return;
    }
    if (event.keyCode === 38 && cursor > 0) {
      divRef.current.scrollTop = currentItem.offsetTop - previousItem?.offsetHeight;
      setCursor(cursor - 1)
    } else if (event.keyCode === 40 && cursor < subFilterData.length - 1) {
      divRef.current.scrollTop = currentItem.offsetTop + currentItem?.offsetHeight;;
      setCursor(cursor + 1)
    }

    if (event.keyCode === 13) {
      addItemToItemList(subFilterData[cursor])
    }
  }

  const serviceGroupHandler = async (e: any) => {
    console.log(e.target.value, "all value from group");
    let cardTypeText: any =
      e.target.options[e.target.options.selectedIndex].value; //e.target.options[e.target.options.selectedIndex].text
    setServiceGroup(cardTypeText);
    console.log(cardTypeText, 'cardTypeText')

    setServiceSubGroups1([]);
    // console.log("subgroup", serviceSubGroup);
    // if (searchItemFrom === SearchItemFrom.SKU) {
    //   const res = await skuservice.getSkuSeriveSubGroupdata(
    //   );

    //   console.log(res, `getSkuSeriveSubGroupdata`);
    //   setServiceSubGroups1(res?.data?.skuSubGroups);
    // }

    console.log(itemsFromRateCard, "itemsFromRateCarditemsFromRateCard")


    let tempItemsFromRateCard: any = [];
    // itemsFromRateCard?.map((item: any) => {
    if (cardTypeText == "Select All") {
      tempItemsFromRateCard = itemsFromRateCard;
      setFilterData(tempItemsFromRateCard);
      return;
    }
    // });

    // setFilterData(newSkuSchema);
  };

  const skuList = async (e: any) => {
    setFilterData([]);
    setSubFilterData([]);
    setCursor(0);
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
    if (e?.length > 0) {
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
      setSubFilterData(list?.data?.skus?.sort((a: any, b: any) => a?.sku?.skuName.localeCompare(b?.sku?.skuName))?.slice(0, (limit ? limit : 20)))

      // setSubFilterData([...subFilterData, ...list?.data?.skus?.slice(0, (limit ? limit : 20))]);
      setTempId({ ...tempId, tempIndex: (limit ? limit : 20) });
    }

  };
  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );

  const [test, setTest] = useState(false);;

  const testData = (e: any) => {
    console.log(e, "OnKeyPress")
  }
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  useEffect(() => {
    // console.log(test, "searchBox Data")

    subGroupService(rateCardId, serviceGroup);
  }, [serviceGroup]);
  useEffect(() => {
    if (orderType === MedexOrderType?.RETAIL) {
      gettingRateCardList();
    }
  }, [orderType, getScopes?.length]);
  useEffect(() => {
    groupService(rateCardId);
  }, [rateCardId, getRateCardIds]);
  useEffect(() => {
    settingAllRateCard();
  }, [allRateCardForFilter]);
  //===================================getting rate card list ===================================


  console.log(loggedInUser, `loggedInUserloggedInUser`);
  const gettingRateCardList = async () => {

    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.RATE_CARDS);
      console.log(scopesFromPreference?.[0]?.preferenceInfo?.rateCards, "app scopes from preference");
      setRateCardIds(scopesFromPreference?.[0]?.preferenceInfo?.rateCards);
      setAllRateCardForFilter(scopesFromPreference?.[0]?.preferenceInfo?.rateCards);
      allSkusFromRateCards(scopesFromPreference?.[0]?.preferenceInfo?.rateCards);
    }


    // setRateCardIds(rateCards?.preferenceInfo?.rateCards);
    // setAllRateCardForFilter(rateCards?.preferenceInfo?.rateCards);
    // allSkusFromRateCards(rateCards?.preferenceInfo?.rateCards);
    //console.log(rateCardId?.data?.facility?.[0]?.rateCardInfo, "rate card id");
  };

  // console.log(getRateCardIds, "all rate card ids");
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
    const newSkuSchema: any = [];
    let transFormedGender = apiSchemaData?.gender?.toLowerCase();
    if (transFormedGender === 'other') transFormedGender = transFormedGender.concat('s');
    skuFromRateCards?.data?.rateCards?.map((item: any) => {
      item?.skus?.map((sku: any) => {
        if (!sku?.hasOwnProperty("applicableFor")) {
          sku["applicableFor"] = MedexGenderType?.ALL;
        }
        if (sku?.applicableFor === transFormedGender || sku?.applicableFor === MedexGenderType?.ALL) {
          console.log(sku, "transFormedGender")
          const skuSchema = {
            targetFacilityInfo: item?.fulfillFacilityInfo,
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
        }
      });
    });
    // const filterData = skuFromRateCards?.data?.rateCards?.flatMap((item: any) => item?.skus).filter((skuFilter: any) => (skuFilter?.applicableFor === transFormedGender) || (skuFilter?.applicableFor === 'all'))
    // const filterData = skuFromRateCards?.data?.rateCards?.flatMap((items: any) => items?.skus).filter((skuFilter: any) => console.log(skuFilter, "all , skus"))
    // newSkuSchema.push(filterData);
    // skuFromRateCards?.data?.rateCards?.flatMap((items: any) => {
    //   const gender = apiSchemaData?.gender;
    //   const transFormedGender = gender?.charAt(0).toLowerCase() + gender?.slice(1);
    //   const filterData1 = items?.skus?.filter((sku: any) => {
    //     if (sku?.applicableFor === transFormedGender || sku?.applicableFor === 'all') return sku
    //   });
    //   newSkuSchema.push(filterData1);
    //   console.log(filterData1, "itemData Flat map");
    // })

    // const newSkuSchema = skuFromRateCards?.data?.rateCards?.flatMap((item: any) => (
    //   item?.skus?.map((sku: any) => ({
    //     if(){
    //       clientId: item?.clientId,
    //       clientName: item?.clientName,
    //       effectiveFrom: item?.effectiveFrom,
    //       effectiveTo: item?.effectiveTo,
    //       isActive: item?.isActive,
    //       rateCardId: item?.rateCardId,
    //       rateCardName: item?.rateCardName,
    //       sku: sku,
    //     }

    //   }))
    // )) || [];

    // console.log(newSkuSchema, "newSkuSchemanewSkuSchema")
    const sortDataByAscendingOrder = newSkuSchema.sort(function (
      a: any,
      b: any
    ) {
      // console.log(a, "newSkuSchemanewSkuSchema")

      return a?.sku?.skuName?.localeCompare(b?.sku?.skuName); //using String.prototype.localCompare()
    });

    console.log(sortDataByAscendingOrder, "sorting items from a to z");
    setFilterData(newSkuSchema);
    setItemsFromRateCard(newSkuSchema);
    setViewAllItems(newSkuSchema);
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
          // const data = res.skuGroups?.map(
          //   (groups: any) => groups?.skuGroupName
          // );
          const serviceItems: any = [];
          res.skuGroups?.map((groups: any) => {
            let schema = {
              skuGroupName: groups?.skuGroupName,
              skuGroupId: groups?.skuGroupId
            }
            serviceItems.push(schema);
          });
          const data = serviceItems;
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
    setFilterData([])
    setSubFilterData([])
    let cardTypeText = e.target.options[e.target.options.selectedIndex].value;
    setServiceSubGroup(cardTypeText);
    // serviceFilter(serviceGroup, "", cardTypeText);




    const tempItemsFromRateCard: any = [];
    // itemsFromRateCard?.map((item: any) => {
    //   if (
    //     serviceGroup == item?.sku?.skuGroup?.skuGroupName &&
    //     cardTypeText == item?.sku?.skuSubGroup?.skuSubGroupName
    //   ) {
    //     tempItemsFromRateCard.push(item);
    //   }
    // });
    // setFilterData(tempItemsFromRateCard);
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
    setSubFilterData([]);
    setCursor(0)
    if (e.length) {
      console.log(e.length, "saerching for sku from list");
      if (serviceGroup || serviceSubGroup) {
        console.log('calling for groups')
        console.log(serviceGroup, serviceSubGroup, 'group names from on change')

        let getSkuFromGroups: any
        if (serviceGroup == "Select All") {
          const usingFuse = new Fuse(itemsFromRateCard, {
            keys: ["sku.skuCode", "sku.skuName"], //"sku.skuId",
            includeMatches: true,
            shouldSort: true,
            includeScore: true,
            threshold: 0.3,
            location: 0,
            distance: 100,
            //  maxPatternLength: 32,
            minMatchCharLength: 4,
          });
          const result: any = usingFuse.search(`^${e}`).map((search) => search.item);

          console.log(result, "fuse result");
          setFilterData(result);
          return;
        }
        else if (serviceGroup?.length && !serviceSubGroup?.length) {
          console.log('coming in if for  group 9999999999', getSkuFromGroups)
          getSkuFromGroups = await ratecardService.getSkuFromGroupId(collectRateCardId, serviceGroup)
        } else if (serviceGroup && serviceSubGroup) {
          console.log('coming in else for  group 11313131313', getSkuFromGroups)
          getSkuFromGroups = await ratecardService.getSkuFromGroupAndSubGroupId(collectRateCardId, serviceGroup, serviceSubGroup)
          console.log(getSkuFromGroups?.data?.rateCards, 'getSkuFromGroups?.data?.rateCards')
        }
        console.log(getSkuFromGroups?.data?.rateCards, 'getSkuFromGroups')

        const newSkuSchema: any = [];

        getSkuFromGroups?.data?.rateCards?.map((item: any) => {
          item?.skus?.map((sku: any) => {
            const skuSchema = {
              clientId: item?.clientId,
              targetFacilityInfo: item?.fulfillFacilityInfo,
              clientName: item?.clientName,
              effectiveFrom: item?.effectiveFrom,
              effectiveTo: item?.effectiveTo,
              isActive: item?.isActive,
              rateCardId: item?.rateCardId,
              rateCardName: item?.rateCardName,
              sku: sku,
            };
            newSkuSchema.push(skuSchema);
            console.log("newSkuSchema", newSkuSchema)
            console.log("newSkuSchema-serviceGroup", serviceGroup)
            console.log("newSkuSchema-serviceSUbGroup", serviceSubGroup)
          });
        });

        //---------------------------- old code for select group and subgroup ------------------------

        // console.log(newSkuSchema, 'schema after group and subgroup')
        // const usingFuse = new Fuse(newSkuSchema, {
        //   keys: ["sku.skuName","sku.skuCode"], //"sku.skuId",
        //   includeMatches: true,
        //   shouldSort: true,
        //   includeScore: true,
        //   threshold: 0.3,
        //   location: 0,
        //   distance: 100,
        //   //  maxPatternLength: 32,
        //   minMatchCharLength: 4,
        // });

        // const result: any = usingFuse.search(`^${e}`).map((search) => search.item);
        // console.log(result, 'result after group')

        // setFilterData(() => result);
        // setSubFilterData(() => result);
        // return;
//---------------------------------------------------------------------------------------------------------
        //----------------------- Select Group and SubGroup Result array -----------------------------
        //---------------written by rajat ------------------------------------------------------------
        let filteredData
        const searchQuery = e?.target?.value;

        filteredData = newSkuSchema?.filter((item: any) => {
          const skuName = item?.sku?.skuName?.toLowerCase();
          const normalizedQuery = searchQuery?.toLowerCase();

          const matchesQuery = skuName?.includes(normalizedQuery);
          const matchesServiceSubGroup = item?.sku?.skuSubGroup?.skuSubGroupId === serviceSubGroup;
          const matchesServiceGroup = item?.sku?.skuGroup?.skuGroupId === serviceGroup;

          return matchesQuery || matchesServiceSubGroup && matchesServiceGroup;
        });

        console.log(filteredData, serviceSubGroup, serviceGroup, "filteredData");
        setFilterData(filteredData);
        setSubFilterData(filteredData);
      }

      if(!serviceGroup && !serviceSubGroup)
      {
        const usingFuse = new Fuse(itemsFromRateCard, {
          keys: ["sku.skuName", "sku.skuCode"],
          includeMatches: true,
          shouldSort: true,
          includeScore: true,
          threshold: 0.3,
          location: 0,
          distance: 100,
          //  maxPatternLength: 32,
          minMatchCharLength: 4,
  
        });
        const result: any = await usingFuse.search(`^${e}`).map((search) => search.item);
  
        setFilterData(() => result);
        setSubFilterData(() => result?.sort((a: any, b: any) => a?.sku?.skuName.localeCompare(b?.sku?.skuName))?.slice(0, (limit ? limit : 20)));
  
      }
      // console.log(divRef?.current?.value, "divRefdivRef")
      /*
      window.addEventListener('keydown', (event) => {
        const listItem = listRef?.current?.querySelector("tr")
        if (divRef?.current) {
          if (event.keyCode === 40) {
            console.log(divRef?.current.scrollTop)
            divRef.current.scrollTop += listItem.offsetHeight
          }
          else if (event.keyCode === 38) {
            divRef.current.scrollTop -= 60
          }
        }
      })
      */

      // console.log(result, e, "result from fuse");
    }
     else {
      setFilterData(() => itemsFromRateCard);
    }

    setTempId({ ...tempId, tempIndex: limit ? limit : 20 });

  };
  console.log(filterData, subFilterData, "yhyyhyh");
  const styles = {
    backgroundColor: 'blue',
    color: 'white',
    fontSize: '16px',
  }
  useEffect(() => {
    setSubFilterData([]);
    setFilterData([]);
    setCursor(0)
  }, [searchKey]);
  console.log(subFilterData, "sub filter data");


  const addItemToItemList = async (items: any) => {
    console.log(items, orderType, "customItem-orderType");
    if (orderType === MedexOrderType?.RETAIL) {
      const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(items.rateCardId, items?.sku?.skuId); //await axios.get(`${process.env.NEXT_PUBLIC_MEDEX_IAM}/${items.rateCardId}/sku/${items?.sku?.skuId}`)
      const skuSchema = {
        targetFacilityInfo: getSkuData?.data?.ratecardSku?.fulfillFacilityInfo,
        clientId: getSkuData?.data?.ratecardSku?.clientId,
        clientName: getSkuData?.data?.ratecardSku?.clientName,
        effectiveFrom: getSkuData?.data?.ratecardSku?.effectiveFrom,
        effectiveTo: getSkuData?.data?.ratecardSku?.effectiveTo,
        isActive: getSkuData?.data?.ratecardSku?.isActive,
        rateCardId: getSkuData?.data?.ratecardSku?.rateCardId,
        rateCardName: getSkuData?.data?.ratecardSku?.rateCardName,
        sku: getSkuData?.data?.ratecardSku?.sku
      };
      let skuItem = getSkuData?.data?.ratecardSku?.sku
      let abortIfSameService = false
      let tempTableData: any = tableItemData
      let checkForSameService = true

      if (tableItemData?.length) {
        tableItemData.filter((res: any) => {
          if (
            res?.itemId === skuItem?.skuId &&
            res?.rateCardInfo?.rateCardId === skuSchema?.rateCardId
          ) {
            setQuantity(res);
            addQuantity()
            abortIfSameService = true
            checkForSameService = false
          }
        });
      }

      if (tempTableData?.length && checkForSameService) {
        const matchingItem = tempTableData.find((item: any) => {
          console.log(skuItem, item, 'items for checking condition')
          if (skuItem.skuType !== 'package' && item.inclusions?.some((inc: any) => inc.itemId === skuItem.skuId)) {
            setAlertMessage(`${skuItem.skuName} is already present in an added package`);
            return true;
          } else if (skuItem.skuType === 'package' && skuItem.inclusions?.some((inc: any) => inc.skuId === item.itemId)) {
            setAlertMessage(`${item.itemName} from the package is already present in the table`);
            return true;
          }
          return false;
        });

        if (matchingItem) {
          abortIfSameService = true;
          sameServiceAdded(skuSchema)
          return;
        }
      }

      //if adding item of same serviceType already present in previous packages 
      if (abortIfSameService) {
        return
      }
      // const getSkuData=await iamService.getSkuDetailsFromSkuIdAndRateCardId(items.rateCardId,items?.sku?.skuId,)
      // console.log(skuSchema, getSkuData, "sku data from new service")
      onItemSelected(skuSchema);
    } else {
      onItemSelected(items)
    }
    setSubFilterData([])
    setFilterData([])
    setSearchKey('')
    setCursor(0)
  }

  console.log('search keuy', searchKey)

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
      if (searchItemFrom === SearchItemFrom?.SKU) {
        skuList(text);
        console.log("getting called skus");
      } else {
        searchItems(text);
      }
    }
  });
  const callingRateCardsAndSkuList = async (e: any, skuName: any) => {
    console.log("getting called ", e, skuName);
    setLoading(true);
    setSubFilterData([]);
    setFilterData([]);
    setCursor(0)
    e.preventDefault();
    skuName?.length >= 4 ?
      await searchTextSubject.next(skuName) : null;
    setLoading(false);
  };

  const fetchMore = () => {
    setLastId({ ...lastId, lastIndex: tempId?.tempIndex + (limit ? limit : 20) });

    setTimeout(() => {
      setSubFilterData(
        subFilterData.concat(
          filterData?.slice(tempId?.tempIndex, tempId?.tempIndex + (limit ? limit : 20))
        )
      );
    }, 300);

    setTempId({ ...tempId, tempIndex: tempId?.tempIndex + (limit ? limit : 20) });

    console.log(lastId, tempId?.tempIndex, "arrow");
  };

  console.log(subFilterData, limit, "filter data value");

  const saerchingSkuFromSearchBar = (e: any) => {
    console.log(e, "OnKeyUpFunctions")
    if (e.target.value) {
      callingRateCardsAndSkuList(e, searchKey)
    }
    console.log(e.target.value, e.target.value.length, "e.target.value")
    setSearchKey(() => e.target.value)
  }

  const hideItemDropDown = () => {
    setSearchKey('')
    setSubFilterData([])


  }


  const sameServiceAdded = (skuSchema: any) => {
    setAlertMessageStatus(true)
    setSkuSchema(skuSchema)
    setSubFilterData([])
    setSearchKey('')
  }

  const addQuantity = () => {
    setAlertMessageStatusForQuantity(true);
    setAlertMessageForQuantity("Are you sure want to Add Another Item");
    setSubFilterData([])
    setSearchKey('')

  }
  return (
    <div className="border-t bg-onPrimary">
      <div className="py-3 px-4 grid grid-cols-4 content-center">
        <h3 className="col-span-1 text-lg leading-6 pt-2 font-medium text-secondary-900 items-center">
          Search and Add an Item
        </h3>
        <div className="relative col-span-3 w-full items-center flex justify-between sm:grid-cols-3">
          <div>
            <form onSubmit={(e) => callingRateCardsAndSkuList(e, searchKey)}>
              <input
                type="text" placeholder="Search by items..."
                className="border pl-4 w-80 rounded-md mt-1 mr-2 border-gray-300 bg-white py-2  pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                onChange={(e: any) => saerchingSkuFromSearchBar(e)}
                onKeyDown={(e: any) => onSearchItemKeyDownFunction(e)}
                value={searchKey}
                autoComplete="off"
                id="searchBox"
              // onBlur={()=>hideItemDropDown()}
              />
            </form>
            {loading ? <Loader loading={loading} /> : null}
            {console.log(searchKey, searchKey?.length, 'search key data')}
            {subFilterData?.length && searchKey?.length > 0 ?
              <div id="divScroller" ref={divRef} style={{ height: 150 }} className="absolute z-10 inset-30 m-auto overflow-y-scroll w-80" >
                <InfiniteScroll
                  dataLength={subFilterData?.length}
                  next={fetchMore}
                  hasMore={true}
                  endMessage={subFilterData?.length === filterData?.length ? <p style={{ textAlign: "center" }}>
                    <b>Yay! You have seen it all</b>
                  </p> : null}
                  loader={
                    <h4 className="text-black bg-slate-50">
                      {subFilterData?.length >= filterData?.length ? <p style={{ textAlign: "center" }}>
                        <b>Yay! You have seen it all</b>
                      </p> : <p className="color: #9b2c2c;">Loading... more</p>}
                    </h4>
                  }
                  scrollableTarget="divScroller"
                >
                  <table className="table  is-striped is-bordered is-full rounded-md  w-96 mt-2 " >
                    <thead>
                    </thead>
                    <tbody ref={listRef} className="border-gray-300 bg-slate-50 rounded-md shadow-2xl">
                      {subFilterData?.map((user: any, index: any) => (
                        <tr id={index} key={index} onClick={() => addItemToItemList(user)}
                          className={cursor == index ? "py-8 p-4 w-full sm:text-sm font-semibold hover:bg-indigo-500 cursor-pointer text-gray-900 hover:text-white hover:border-indigo-500  active bg-indigo-500 border-indigo-50 text-white" : "py-8 p-4 w-full sm:text-sm font-semibold hover:bg-indigo-500 cursor-pointer text-gray-900 hover:text-white hover:border-indigo-500 "}
                        >
                          <td className="pb-2 ml-4 pl-4 " >
                            <div >
                              <p >
                                {user?.sku?.skuName ? user?.sku?.skuName : user?.skuName}
                              </p>
                              <p>
                                {user?.rateCardName ? user?.rateCardName : null}
                              </p>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </InfiniteScroll>
              </div>
              : null

            }
          </div>

          {
            searchItemFrom === SearchItemFrom.RATE_CARD ? (
              <select
                id="serviceType"
                onChange={(e: any) => serviceGroupHandler(e)}
                className="sm:col-span-1 max-w-sm w-56 mr-2 focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              >
                <option selected defaultValue="" hidden>
                  Select Group
                </option>
                <option value="">Select All</option>
                {serviceGroups1
                  ? //@ts-ignore
                  serviceGroups1?.sort((a: any, b: any) => a?.skuGroupName?.localeCompare(b?.skuGroupName))?.map((res: any, idx: any) => {
                    return <option key={res?.skuGroupId} value={res?.skuGroupId}>{res?.skuGroupName}</option>;
                  })
                  : ""}
              </select>
            ) : null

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
                  ? serviceSubGroups1?.sort((a: any, b: any) => a?.skuSubGroupName?.localeCompare(b?.skuSubGroupName))?.map((res: any, idx: any) => {
                    return (
                      <option key={idx} value={res?.skuSubGroupId}>
                        {res?.skuSubGroupName}
                      </option>
                    );
                  })
                  : ""}
              </select>
            ) : null
          ) : (" ")}

          <div className="px-2">
            <button
              onClick={(e) => showSlider(e)}
              className="underline text-blue-800 mr-1 cursor-pointer text-md"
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
      <AskToAddItem
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
        onItemSelected={onItemSelected}
        skuSchema={skuSchema}
      />
      <QantityPopup
        quantity={quantity}
        tableItemData={tableItemData}
        setTableItemData={setTableItemData}
        open={alertMessageStatusForQuantity}
        setOpen={setAlertMessageStatusForQuantity}
        message={alertMessageForQuantity}
      />
    </div>
  );
};
export default BillAddItem;
