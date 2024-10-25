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
import { Sku_Type } from "../../models/MedexSku";
import AlertMesseages from "./AlertMesseages";

function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}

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
  // apiData
}: any) => {
  const [filterData, setFilterData] = useState([]);
  const [subFilterData, setSubFilterData] = useState<any>([]);
  const [serviceGroup, setServiceGroup] = useState(null);
  const [serviceGroups1, setServiceGroups1] = useState([]);
  const [serviceSubGroups1, setServiceSubGroups1] = useState([]);
  const [serviceSubGroup, setServiceSubGroup] = useState(null);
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
  let divRef: any = useRef(null);
  let listRef: any = useRef(null);
  const [alertMessageForProHealth, setAlertMessageForProHealth] = useState("");
  const [alertMessageStatusForProHealth, setAlertMessageStatusForProHealth] =
    useState(false);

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
    } else if (event.keyCode === 40 && cursor < subFilterData?.length - 1) {
      divRef.current.scrollTop = currentItem.offsetTop + currentItem?.offsetHeight;;
      setCursor(cursor + 1)
    }

    if (event.keyCode === 13) {
      addItemToItemList(subFilterData[cursor])
    }
  }

  const serviceGroupHandler = async (e: any) => {
    let cardTypeText: any =
      e.target.options[e.target.options.selectedIndex].value; //e.target.options[e.target.options.selectedIndex].text
    setServiceGroup(cardTypeText);
    setServiceSubGroup(() => null);
    setServiceSubGroups1([]);

    let tempItemsFromRateCard: any = [];
    itemsFromRateCard?.map((item: any) => {
      if (cardTypeText == "Select All") {
        tempItemsFromRateCard = itemsFromRateCard;
        setFilterData(tempItemsFromRateCard);
        return;
      }
    });

  };

  const skuList = async (e: any) => {
    setFilterData([]);
    setSubFilterData([]);
    setCursor(0);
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


    if (serviceGroup || serviceSubGroup) {
      // const list = await skuservice.skuDataByGroupAndSubGroup(data);
      // setFilterData(list?.data?.skus);
    } else {
      const list = await skuservice.skuDataByTextOrCode(e);
      setFilterData(list?.data?.skus);
      setSubFilterData(list?.data?.skus?.sort((a: any, b: any) => a?.sku?.skuName.localeCompare(b?.sku?.skuName))?.slice(0, (limit ? limit : 20)))
      setTempId({ ...tempId, tempIndex: (limit ? limit : 20) });
    }

  };
  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  useEffect(() => {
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

  const gettingRateCardList = async () => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.RATE_CARDS);
      setRateCardIds(scopesFromPreference?.[0]?.preferenceInfo?.rateCards);
      setAllRateCardForFilter(scopesFromPreference?.[0]?.preferenceInfo?.rateCards);
      allSkusFromRateCards(scopesFromPreference?.[0]?.preferenceInfo?.rateCards);
    }
  };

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
    // console.log(apiSchemaData, apiSchemaData?.appUserInfo?.age, "apiSchemaDataapiSchemaData");
    if (transFormedGender === 'other') transFormedGender = transFormedGender.concat('s');
    skuFromRateCards?.data?.rateCards?.map((item: any) => {
      item?.skus?.map((sku: any) => {
        if (!sku?.hasOwnProperty("applicableFor")) {
          sku["applicableFor"] = MedexGenderType?.ALL;
        }
        if (sku?.hasOwnProperty("ageRange")) {
          if (sku?.ageRange?.to === 0 || sku?.ageRange?.to === null || sku?.ageRange?.to === undefined || sku?.ageRange === null || sku?.ageRange === undefined) {
            let objAgeRange = {
              from: 0,
              to: 125
            };
            sku["ageRange"] = objAgeRange;
          }
        }
        if (!sku?.hasOwnProperty("ageRange")) {
          let objAgeRange = {
            from: 0,
            to: 125
          };
          sku["ageRange"] = objAgeRange;;
        }
        if (apiSchemaData?.appUserInfo?.age === undefined || apiSchemaData?.appUserInfo?.age === null) {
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
          newSkuSchema.push({ ...skuSchema });
        }
        else if ((sku?.applicableFor === transFormedGender && ((sku?.ageRange?.from <= Number(apiSchemaData?.appUserInfo?.age) && sku?.ageRange?.to >= Number(apiSchemaData?.appUserInfo?.age)))) || (sku?.applicableFor === MedexGenderType?.ALL && ((sku?.ageRange?.from <= Number(apiSchemaData?.appUserInfo?.age) && sku?.ageRange?.to >= Number(apiSchemaData?.appUserInfo?.age))))) {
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
          newSkuSchema.push({ ...skuSchema });
        }
      });
    });
    // console.log(newSkuSchema, "newSkuSchemanewSkuSchemanewSkuSchema");
    const sortDataByAscendingOrder = newSkuSchema?.sort(function (
      a: any,
      b: any
    ) {
      return a?.sku?.skuName?.localeCompare(b?.sku?.skuName); //using String.prototype.localCompare()
    });
    setFilterData(() => newSkuSchema);
    setItemsFromRateCard(() => newSkuSchema);
    setViewAllItems(() => newSkuSchema);
  };

  //================================getting group and subGroup====================================
  const groupService = async (rateCardId: any) => {
    if (searchItemFrom === SearchItemFrom.RATE_CARD) {
      let contentData: any = {
        rateCardId: rateCardId,
      };

      const filter = { $and: [{ rateCardId: { $in: collectRateCardId } }] };
      const getRateCardSkuGroup = await ratecardService.rateCardSkuGroup(
        collectRateCardId
      );

      const rateCardGroupNames = getRateCardSkuGroup?.data?.skuGroups?.map(
        (res: any) => {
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

      let passingRateCardGroupNames = rateCardGroupNames?.reduce(
        (r: any, e: any) => (r.push(...e), r),
        []
      );
      let removigDuplicateDataFromGroupName: any = Array.from(
        new Set(passingRateCardGroupNames)
      );
      setServiceGroups1(removigDuplicateDataFromGroupName);
    }
    if (searchItemFrom === SearchItemFrom.SKU) {
      const res = await skuservice.getSkuSeriveGroupdata();
      setServiceGroups1(res?.data?.skuGroups);
    }
  };
  //=======================api call for service sub Group dropdown=======================
  const subGroupService = async (rateCardId: any, serviceGroup: any) => {
    const callingSubGroup = await ratecardService.rateCardSkuSubGroup(
      collectRateCardId,
      serviceGroup
    );
    callingSubGroup?.data?.skuSubGroups?.map((res: any) => {
      setServiceSubGroups1(res?.skuSubGroups);
    });
  };
  //service sub group
  const serviceSubGroupHandler = async (e: any) => {
    setFilterData([])
    setSubFilterData([])
    let cardTypeText = e.target.options[e.target.options.selectedIndex].value;
    setServiceSubGroup(() => cardTypeText);
  };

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
    setFilterData(rateCardSku?.data?.skus);
  };

  // filter based on input search
  const searchItems = async (e: any) => {
    setSubFilterData(() => []);
    setCursor(0)
    if (e.length) {
      if (serviceGroup || serviceSubGroup) {
        let getSkuFromGroups: any
        if (serviceGroup == "Select All") {
          //#region commented By RK
          // const usingFuse = new Fuse(itemsFromRateCard, {
          //   keys: ["sku.skuCode", "sku.skuName"], //"sku.skuId",
          //   includeMatches: true,
          //   shouldSort: true,
          //   includeScore: true,
          //   threshold: 0.1,
          //   location: 0,
          //   distance: 100,
          //   minMatchCharLength: e?.length,
          // });
          // const usingFuse1 = new Fuse(itemsFromRateCard, {
          //   keys: ["sku.skuName", "sku.skuCode"],
          //   includeMatches: true,
          //   shouldSort: true,
          //   includeScore: true,
          //   threshold: 0.4,
          //   location: 0,
          //   distance: 100,
          //   //  maxPatternLength: 32,
          //   minMatchCharLength: e?.length,
          // });
          // let result: any = usingFuse.search(`${e}`).map((search) => search.item);
          // const result1: any = await usingFuse1.search(`${e}`).map((search) => search.item);
          // const objFilter = result1?.filter(
          //   (trans: any) =>
          //     !result?.some(
          //       (item: any) => item?.sku?.skuId === trans?.sku?.skuId
          //     ),
          // )
          // console.log(objFilter, "objFilterobjFilter")
          // if (objFilter?.length) { result = result.concat(objFilter); }
          //#endregion
          let result = itemsFromRateCard?.filter((objItems: any) => objItems?.sku?.skuCode?.toLowerCase()?.includes(e?.toLowerCase()) || objItems?.sku?.skuName?.toLowerCase()?.includes(e?.toLowerCase()))
          setFilterData(() => result);
          return;
        }
        else if (serviceGroup && !serviceSubGroup) {
          getSkuFromGroups = await ratecardService.getSkuFromGroupId(collectRateCardId, serviceGroup)
        } else if (serviceGroup && serviceSubGroup) {
          getSkuFromGroups = await ratecardService.getSkuFromGroupAndSubGroupId(collectRateCardId, serviceGroup, serviceSubGroup)
        }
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
          });
        });


        let filteredData
        const searchQuery = e?.target?.value;

        filteredData = newSkuSchema?.filter((item: any) => {
          const skuName = item?.sku?.skuName?.toLowerCase();
          const normalizedQuery = searchQuery?.toLowerCase();

          const matchesQuery = skuName?.includes(normalizedQuery);
          const matchesServiceSubGroup = serviceSubGroup ? item?.sku?.skuSubGroup?.skuSubGroupId === serviceSubGroup : [];
          const matchesServiceGroup = serviceGroup ? item?.sku?.skuGroup?.skuGroupId === serviceGroup : [];

          return matchesQuery || matchesServiceSubGroup && matchesServiceGroup;
        });
        //#region commented by RK
        // const usingFuse = new Fuse(filteredData, {
        //   keys: ["sku.skuName", "sku.skuCode"],
        //   includeMatches: true,
        //   shouldSort: true,
        //   includeScore: true,
        //   threshold: 0.1,
        //   location: 0,
        //   distance: 100,
        //   minMatchCharLength: e?.length,
        // });
        // const usingFuse1 = new Fuse(filteredData, {
        //   keys: ["sku.skuName", "sku.skuCode"],
        //   includeMatches: true,
        //   shouldSort: true,
        //   includeScore: true,
        //   threshold: 0.4,
        //   location: 0,
        //   distance: 100,
        //   //  maxPatternLength: 32,
        //   minMatchCharLength: e?.length,
        // });

        // let result: any = await usingFuse.search(`${e}`).map((search) => search.item);
        // const result1: any = await usingFuse1.search(`${e}`).map((search) => search.item);
        // const objFilter = result1?.filter(
        //   (trans: any) =>
        //     !result?.some(
        //       (item: any) => item?.sku?.skuId === trans?.sku?.skuId
        //     ),
        // )
        // console.log(objFilter, getSkuFromGroups, serviceGroup, serviceSubGroup, "objFilterobjFilter-123")
        // if (objFilter?.length) { result = result.concat(objFilter); }
        //#endregion
        let result = filteredData?.filter((objItems: any) => objItems?.sku?.skuCode?.toLowerCase()?.includes(e?.toLowerCase()) || objItems?.sku?.skuName?.toLowerCase()?.includes(e?.toLowerCase()))
        // console.log(result, getSkuFromGroups, serviceGroup, serviceSubGroup, "objFilterobjFilter-123111")
        setFilterData(() => result);
        setSubFilterData(() => result?.slice(0, (limit ? limit : 20)));
        // setSubFilterData(() => result?.sort((a: any, b: any) => a?.sku?.skuName.localeCompare(b?.sku?.skuName))?.slice(0, (limit ? limit : 20)));
      }

      if (!serviceGroup && !serviceSubGroup) {
        //#region  commented by Rk
        // const usingFuse = new Fuse(itemsFromRateCard, {
        //   keys: ["sku.skuName", "sku.skuCode"],
        //   includeMatches: true,
        //   shouldSort: true,
        //   includeScore: true,
        //   threshold: 0.1,
        //   location: 0,
        //   distance: 100,
        //   //  maxPatternLength: 32,
        //   minMatchCharLength: e?.length,
        // });
        // const usingFuse1 = new Fuse(itemsFromRateCard, {
        //   keys: ["sku.skuName", "sku.skuCode"],
        //   includeMatches: true,
        //   shouldSort: true,
        //   includeScore: true,
        //   threshold: 0.4,
        //   location: 0,
        //   distance: 100,
        //   //  maxPatternLength: 32,
        //   minMatchCharLength: e?.length,
        // });
        // let result: any = await usingFuse.search(`${e}`).map((search) => search.item);
        // const result1: any = await usingFuse1.search(`${e}`).map((search) => search.item);
        // const objFilter = result1?.filter(
        //   (trans: any) =>
        //     !result?.some(
        //       (item: any) => item?.sku?.skuId === trans?.sku?.skuId
        //     ),
        // )
        // console.log(objFilter, result, result1, "objFilterobjFilter")
        // if (objFilter?.length) { result = result.concat(objFilter); }
        //#endregion
        let result = itemsFromRateCard?.filter((objItems: any) => objItems?.sku?.skuCode?.toLowerCase()?.includes(e?.toLowerCase()) || objItems?.sku?.skuName?.toLowerCase()?.includes(e?.toLowerCase()))
        setFilterData(() => result);
        setSubFilterData(() => result?.slice(0, (limit ? limit : 20)));
        // console.log(result, "resultresultresult");
      }

    }
    else {
      setFilterData(() => itemsFromRateCard);
    }

    setTempId({ ...tempId, tempIndex: limit ? limit : 20 });

  };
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


  const addItemToItemList = async (items: any) => {
    if (orderType === MedexOrderType?.RETAIL) {
      const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(items.rateCardId, items?.sku?.skuId); //await axios.get(`${process.env.NEXT_PUBLIC_MEDEX_IAM}/${items.rateCardId}/sku/${items?.sku?.skuId}`)
    
      if (items?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE && process.env.NEXT_PUBLIC_IS_PROHEALTH_ENABLED === "0") {
        setAlertMessageForProHealth('Pro Health Package Service is not configured.Please try it once again...!');
        setAlertMessageStatusForProHealth(true);
        return;
      }
      if((getSkuData?.data?.ratecardSku?.sku?.skuType===Sku_Type?.PACKAGE ||getSkuData?.data?.ratecardSku?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE) && getSkuData?.data?.ratecardSku?.sku?.inclusions?.length===0){
        setAlertMessageForProHealth('inclusions are not added in packages.Please try it once again...!');
        setAlertMessageStatusForProHealth(true);
        return;
      }
    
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
        tableItemData?.filter((res: any) => {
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
      onItemSelected(skuSchema);
    } else {
      onItemSelected(items)
    }
    setSubFilterData([])
    setFilterData([])
    setSearchKey('')
    setCursor(0)
  }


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

    }
  };


  const showSlider = (e: any) => {
    setShow(true);
  };

  const searchTextSubject = new Subject<string>();
  searchTextSubject.pipe(debounceTime(500)).subscribe((text: string) => {
    if (text.length > 0) {
      if (searchItemFrom === SearchItemFrom?.SKU) {
        skuList(text);
      } else {
        searchItems(text);
      }
    }
  });
  const callingRateCardsAndSkuList = async (e: any, skuName: any) => {
    setLoading(true);
    setSubFilterData([]);
    setFilterData([]);
    setCursor(0)
    e.preventDefault();
    skuName?.length >= 2 ?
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
  };

  const saerchingSkuFromSearchBar = (e: any) => {
    if (e.target.value) {
      callingRateCardsAndSkuList(e, e.target.value)
    }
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
    <>
     <div>
        {
          <AlertMesseages
            open={alertMessageStatusForProHealth}
            setOpen={setAlertMessageStatusForProHealth}
            message={alertMessageForProHealth}
          />
        }
      </div>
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
                className="border pl-4 w-96 rounded-md mt-1 mr-2 border-gray-300 bg-white py-2  pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                onChange={(e: any) => saerchingSkuFromSearchBar(e)}
                onKeyDown={(e: any) => onSearchItemKeyDownFunction(e)}
                value={searchKey}
                autoComplete="off"
                id="searchBox"
              // onBlur={()=>hideItemDropDown()}
              />
            </form>
            {loading ? <Loader loading={loading} /> : null}
            {subFilterData?.length && searchKey?.length > 0 ?
              <div id="divScroller" ref={divRef} style={{ height: 150, wordWrap: 'break-word' }} className="absolute break-words z-10 inset-30 m-auto overflow-y-scroll w-96" >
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
                          className={cursor === index ? "py-8 p-4 w-full sm:text-sm font-semibold hover:bg-indigo-500 cursor-pointer text-gray-900 hover:text-white hover:border-indigo-500  active bg-indigo-500 border-indigo-50 text-white" : "py-8 p-4 w-full sm:text-sm font-semibold hover:bg-indigo-500 cursor-pointer text-gray-900 hover:text-white hover:border-indigo-500 "}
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
                    return <option key={idx} value={res?.skuGroupId}>{res?.skuGroupName}</option>;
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
    </>
   
  );
};
export default BillAddItem;
