import { useState, useEffect, useRef } from "react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import skuservice from "../../services/sku.service";
import Slider from "./slider";
import { debounceTime, filter, retry, Subject } from "rxjs";
import Fuse from "fuse.js";
import { useAppSelector } from "../../redux/hooks";
import { DISCOUNT_APPLICABLE_TYPE, DISCOUNT_TYPES, DiscountApplyingAs, DiscountStatus, DiscountType, LineItemStatus, MedexGenderType, MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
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
import scmService from "../../services/scm.service";
import { returnNumberInDecimal } from "./ReUsableFunctions";
import { onItemSelectionHadler } from "../../utilities/onItemSelection";
import { Select } from "antd";
import DebounceSelect from "../../common/DebounceSelect/DebounceSelect";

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
  // onItemSelected,
  orderType,
  itemsFromRateCard,
  setItemsFromRateCard,
  tableItemData,
  setTableItemData,
  apiSchemaData,
  setApiSchemaData,
  selectedAgreement,
  setDiscountInfo,
  discountInfo,
  itemTypes,
  discountApprover,
  setDiscretionaryDiscountApprovers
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
  // const [itemsOfAllRateCards, setItemsOfAllRateCards] = useState([]);
  const [selectedItem, setSelectedItem] = useState();
  const [viewAllItems, setViewAllItems] = useState<any[]>([]);
  // const [allSkuFromRateCards, setAllSkuFromRateCards] = useState([]);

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


  const [consultationData, setConsultationData] = useState<any>({});
  const [parameters, setParameters] = useState<any>([]);
  const [attachmentInfo, setAttachementInfo] = useState<any>([]);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [checkOutButtonDisbale, setCheckOutButtonDisbale] = useState(false);

  const [isSelectedDiscretionaryDiscount, setIsSelectedDiscretionaryDisocunt] =
    useState(false);
  const [onlyRegFeeIsPresent, setOnlyRegFeeIsPresent] = useState(false);
  const [alertMessageForDiscount, setAlertMessageForDisocunt] = useState('');
  const [alertMessageStatusForDisocunt, setAlertMessageStatusForDisocunt] =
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
    let cardTypeText: any = e;
    // e.target.options[e.target.options.selectedIndex].value; //e.target.options[e.target.options.selectedIndex].text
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
    let isMounted = true;

    const fetchData = async () => {
      if (isMounted) {
        subGroupService(serviceGroup);
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };

  }, [serviceGroup]);

  useEffect(() => {

    let isMounted = true;

    const fetchData = async () => {
      if (isMounted) {
        gettingRateCardList();
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };

  }, [orderType, getScopes?.length, rateCardId]);
  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      if (isMounted) {
        subGroupService(serviceGroup);
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [getRateCardIds]);
  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      if (isMounted) {
        await settingAllRateCard();
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };

  }, [allRateCardForFilter]);
  //===================================getting rate card list ===================================

  const gettingRateCardList = async () => {
    if (orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
      setRateCardIds(rateCardId);
      setAllRateCardForFilter(rateCardId);
      allSkusFromRateCards(rateCardId);

    } else {
      if (getScopes?.length > 0) {
        const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.RATE_CARDS);
        setRateCardIds(scopesFromPreference?.[0]?.preferenceInfo?.rateCards);
        setAllRateCardForFilter(scopesFromPreference?.[0]?.preferenceInfo?.rateCards);
        allSkusFromRateCards(scopesFromPreference?.[0]?.preferenceInfo?.rateCards);
        // alert(`count - ${scopesFromPreference?.[0]?.preferenceInfo?.rateCards?.length}`);
      }
    }
  };

  const collectRateCardId: any = [];
  if (getRateCardIds?.length) {
    getRateCardIds?.map((rateCardIds: any) => {
      collectRateCardId.push(rateCardIds.rateCardId);
    });
  }

  //all skus from  rate cards
  const allSkusFromRateCards = async (getRateCardIds: any) => {
    const collectRateCardId: any = [];
    getRateCardIds?.map((rateCardIds: any) => {
      collectRateCardId.push(rateCardIds.rateCardId);
    });
    const skuFromRateCards = await ratecardService.allRateCardSkus(
      collectRateCardId
    );
    // setAllSkuFromRateCards(skuFromRateCards?.data?.rateCards);
    const newSkuSchema: any = [];
    let transFormedGender = apiSchemaData?.customerInfo?.gender?.toLowerCase();
    // console.log(apiSchemaData, apiSchemaData?.customerInfo?.appUserInfo?.age, "apiSchemaDataapiSchemaData");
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
        if (apiSchemaData?.customerInfo?.appUserInfo?.age === undefined || apiSchemaData?.customerInfo?.appUserInfo?.age === null) {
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
        else if ((sku?.applicableFor === transFormedGender && ((sku?.ageRange?.from <= Number(apiSchemaData?.customerInfo?.appUserInfo?.age) && sku?.ageRange?.to >= Number(apiSchemaData?.customerInfo?.appUserInfo?.age)))) || (sku?.applicableFor === MedexGenderType?.ALL && ((sku?.ageRange?.from <= Number(apiSchemaData?.customerInfo?.appUserInfo?.age) && sku?.ageRange?.to >= Number(apiSchemaData?.customerInfo?.appUserInfo?.age))))) {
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

    // const sortDataByAscendingOrder = newSkuSchema?.sort(function (
    //   a: any,
    //   b: any
    // ) {
    //   return a?.sku?.skuName?.localeCompare(b?.sku?.skuName); //using String.prototype.localCompare()
    // });
    setFilterData(() => newSkuSchema);
    setItemsFromRateCard(() => newSkuSchema);
    setViewAllItems(() => newSkuSchema);
    
  };

  //================================getting group and subGroup====================================
  const groupService = async () => {
    if (searchItemFrom === SearchItemFrom.RATE_CARD) {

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
  const subGroupService = async (serviceGroup: any) => {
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

        let result = filteredData?.filter((objItems: any) => objItems?.sku?.skuCode?.toLowerCase()?.includes(e?.toLowerCase()) || objItems?.sku?.skuName?.toLowerCase()?.includes(e?.toLowerCase()))
        // console.log(result, getSkuFromGroups, serviceGroup, serviceSubGroup, "objFilterobjFilter-123111")
        setFilterData(() => result);
        setSubFilterData(() => result?.slice(0, (limit ? limit : 20)));
      }

      if (!serviceGroup && !serviceSubGroup) {
        let result = itemsFromRateCard?.filter((objItems: any) => objItems?.sku?.skuCode?.toLowerCase()?.includes(e?.toLowerCase()) || objItems?.sku?.skuName?.toLowerCase()?.includes(e?.toLowerCase()))
        setFilterData(() => result);
        setSubFilterData(() => result?.slice(0, (limit ? limit : 20)));
        // console.log(result, "resultresultresult");
      }

    }
    else {
      setFilterData(() => itemsFromRateCard);
    }
    setDiscretionaryDiscountApprovers(()=>[]);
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
    // if (orderType === MedexOrderType?.RETAIL) {
    const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(items?.rateCardId, items?.sku?.skuId); //await axios.get(`${process.env.NEXT_PUBLIC_MEDEX_IAM}/${items.rateCardId}/sku/${items?.sku?.skuId}`)

    if (items?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE && process.env.NEXT_PUBLIC_IS_PROHEALTH_ENABLED === "0") {
      setAlertMessageForProHealth('Pro Health Package Service is not configured.Please try it once again...!');
      setAlertMessageStatusForProHealth(true);
      return;
    }
    if ((getSkuData?.data?.ratecardSku?.sku?.skuType === Sku_Type?.PACKAGE || getSkuData?.data?.ratecardSku?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE) && getSkuData?.data?.ratecardSku?.sku?.inclusions?.length === 0) {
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
        if (skuItem.skuType !== Sku_Type?.PACKAGE && item?.inclusions?.some((inc: any) => inc.itemId === skuItem?.skuId)) {
          setAlertMessage(`${skuItem.skuName} is already present in an added package`);
          return true;
        } else if (skuItem.skuType === Sku_Type?.PACKAGE && skuItem?.inclusions?.some((inc: any) => inc.skuId === item?.itemId)) {
          setAlertMessage(`${item?.itemName} from the package is already present in the table`);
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
    // const objReturnTableData: any = await onItemSelectionHadler(skuSchema, tableItemData, setParameters, parameters, setAttachementInfo, attachmentInfo, apiSchemaData,getScopes,itemsFromRateCard);
    // console.log(objReturnTableData, "onItemSelectionHandler");
    // setTableItemData(() => objReturnTableData);
    setLoading(() => false);
    setShown(() => true);
    setSubFilterData([])
    setFilterData([])
    setSearchKey('')
    setCursor(0)

    // return objReturnTableData;

    // } 
    // else {
    //   onItemSelected(items)
    // }

  }

  console.log(apiSchemaData, "Disocunt plan checking...!!!");
  const settingAllRateCard = async () => {
    const getRateCardSku = await ratecardService.rateCardSkuByText(
      collectRateCardId,
      serviceGroup,
      serviceSubGroup,
      ""
    );

    const skuInfo = getRateCardSku?.data?.skus?.map((sku: any) => sku?.sku);
    // setItemsOfAllRateCards(()=>skuInfo);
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
        // alert('list');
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



  const saerchingSkuFromSearchBar = async (e: any) => {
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


  const onItemSelected = async (items: any) => {
    setCheckOutButtonDisbale(() => true)
    setShown(() => false);
    let serviceValidate = false;
    if (items?.sku?.skuType === Sku_Type?.PACKAGE || items?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE) {

      if (items?.sku?.inclusions?.some((objItems: any) => objItems?.skuType === Sku_Type?.CONSULTATION && (!objItems?.serviceType || objItems?.serviceType === '' || objItems?.serviceType === undefined || objItems?.serviceType === null))) {
        serviceValidate = true;
      }
    }
    else if (items?.skuType === Sku_Type?.CONSULTATION && (!items?.serviceType || items?.serviceType === '' || items?.serviceType === undefined || items?.serviceType === null)) {
      serviceValidate = true;
    }
    if (serviceValidate === true) {
      setTitleDatavalue('Please configure the service type to consultation');
      setOpen(true);
      return;
    }
    console.log(apiSchemaData, "onItemSelectedonItemSelectedonItemSelected");

    //#region 

    items.skuPrice = 0;
    let getSkuData: any;
    if (items?.sku?.skuId !== null && items?.sku?.skuId !== undefined) {
      getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
        items.rateCardId,
        items?.sku?.skuId
      );
      items.sku = getSkuData?.data?.ratecardSku?.sku;
    }
    let itemStatus: boolean = false;
    let compareId: any;

    if (items?.sku?.skuType === Sku_Type.SCM_PACKAGE) {
      let filters: any = {};
      filters["location_id"] =
        loggedInUser?.decodedTokenInfo?.facility?.facilityId;
      let scm_item_ids: any = [];
      items?.sku?.consumptionItems.map((scm: any) => {
        scm_item_ids.push(scm.item_variant_id);
      });
      if (scm_item_ids?.length > 0)
        filters["item_variant_id"] = scm_item_ids.toString();
      filters["departmentId"] = items?.sku?.departmentInfo?.departmentId

      try {
        await scmService.availableQuantity(filters);
      } catch (error) {
        console.log(error)
      }
    }

    let discountApplicableInfo = {
      isDiscountApplicable: items?.sku?.isDiscountApplicable
        ? items?.sku?.isDiscountApplicable
        : items?.isDiscountApplicable ? items?.isDiscountApplicable : false,
      discountType: DiscountType.PERCENTAGE,
      discount: items?.sku?.discountPercent ? items?.sku?.discountPercent : 0,
    };

    itemsFromRateCard?.map((objItems: any) => {

      if (objItems.sku?.skuId === items?.sku?.skuId && objItems?.rateCardId === items?.rateCardId) {
        // debugger;
        objItems.sku.discountPercent = items?.sku?.discountPercent ? items?.sku?.discountPercent : 0;
        return;
      }
    });
    setItemsFromRateCard(() => itemsFromRateCard);

    itemStatus = tableItemData?.some((obj: any) => obj?.itemId === items?.sku?.skuId && obj?.rateCardInfo?.rateCardId === items?.rateCardId);

    if (!itemStatus) {
      if (items?.sku?.parameters?.length > 0) {
        items?.sku?.parameters?.map((params: any) => {
          let objparamsSchema: any = {
            parameterType: params,
            parameterValue: "",
          };
          parameters.push(objparamsSchema);
          objparamsSchema = {
            parameterType: "",
            parameterValue: "",
          };
        });
        setParameters(parameters);
      }

      if (items?.sku?.attachments?.length > 0) {
        items?.sku?.attachments?.map((params: any) => {
          let objAttachsSchema = {
            documentType: params,
            documentUrl: "",
          };
          attachmentInfo.push(objAttachsSchema);
          objAttachsSchema = {
            documentType: "",
            documentUrl: "",
          };
        });
        setAttachementInfo(attachmentInfo);
      }
      const group: any = {
        groupId: items?.skuGroup?.skuGroupId
          ? items?.skuGroup?.skuGroupId
          : items?.sku?.skuGroup?.skuGroupId,
        groupName: items?.skuGroup?.skuGroupName
          ? items?.skuGroup?.skuGroupName
          : items?.sku?.skuGroup?.skuGroupName
            ? items?.sku?.skuGroup?.skuGroupName
            : "Consultation",
        sacNumber: items?.sku?.sacCode ? items?.sku?.sacCode : items?.sku?.skuGroup?.sacNumber,
      };

      const subGroup = {
        subGroupId: items?.skuSubGroup?.skuSubGroupId
          ? items?.skuSubGroup?.skuSubGroupId
          : items?.sku?.skuSubGroup?.skuSubGroupId,
        subGroupName: items?.skuSubGroup?.skuSubGroupName
          ? items?.skuSubGroup?.skuSubGroupName
          : items?.sku?.skuSubGroup?.skuSubGroupName
            ? items?.sku?.skuSubGroup?.skuSubGroupName
            : items?.speciality,
      };

      if (!apiSchemaData?.discountInfo?.planId) {
      }
      const targetFacilityInfo = items?.targetFacilityInfo?.facilityId
        ? items?.targetFacilityInfo
        : {
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          facilityName:
            loggedInUser?.decodedTokenInfo?.facility?.facilityName,
          facilityDisplayId: loggedInUser?.decodedTokenInfo?.facility?.facilityDisplayId,
        };
      const chargeHeadInfo = {
        chargeHeadId: items?.sku?.chargeHeadInfo?.chargeHeadId ? items?.sku?.chargeHeadInfo?.chargeHeadId : items?.chargeHeadInfo?.chargeHeadId,
        chargeHeadName: items?.sku?.chargeHeadInfo?.chargeHeadName ? items?.sku?.chargeHeadInfo?.chargeHeadName : items?.chargeHeadInfo?.chargeHeadName,
      };
      const careProviderInfo = {
        careProviderId: items?.doctorId,
        careProviderName: items?.doctorName,
        careProviderDisplayId: items?.doctorDisplayId,
        specialityInfo: {
          specialityId: items?.specialityInfo?.specialityId,
          specialityName: items?.specialityInfo?.specialityName
            ? items?.specialityInfo?.specialityName
            : items?.speciality,
        },
        visitType: items?.typeOfVisit,
      };

      let lineItemsSchema: any = {
        rateCardInfo: {
          rateCardId: items?.rateCardId,
          rateCardName: items?.rateCardName,
        },

        itemId: items?.skuId
          ? items?.skuId
          : items?.sku?.skuId
            ? items?.sku?.skuId
            : items?.doctorId,
        itemName: items?.skuName
          ? items?.skuName
          : items?.sku?.skuName
            ? items?.sku?.skuName
            : items?.doctorName,
        itemCode: items?.skuCode ? items?.skuCode : items?.sku?.skuCode,
        itemDisplayId: items?.doctorDisplayId ? items?.doctorDisplayId : items?.skuDisplayId ? items?.skuDisplayId : items?.sku?.skuDisplayId,
        isIncrementAllowed: items?.isIncrementAllowed
          ? items?.isIncrementAllowed
          : items?.sku?.isIncrementAllowed,
        isDecrementAllowed: items?.isDecrementAllowed
          ? items?.isDecrementAllowed
          : items?.sku?.isDecrementAllowed,
        consumptionItems: items?.sku?.consumptionItems,
        itemDescription: items?.skuDescription
          ? items?.skuDescription
          : items?.sku?.skuDescription,
        itemType: items?.sku?.skuType ? items?.sku?.skuType : items?.skuType,
        serviceType: items?.sku?.serviceType
          ? items?.sku?.serviceType
          : items?.serviceType,
        chargeHeadInfo: chargeHeadInfo,
        sampleTypeInfo: {
          sampleTypeId: items?.sku?.sampleTypeInfo?.sampleTypeId
            ? items?.sku?.sampleTypeInfo?.sampleTypeId
            : items?.sampleTypeInfo?.sampleTypeId,
          sampleTypeName: items?.sku?.sampleTypeInfo?.sampleTypeName
            ? items?.sku?.sampleTypeInfo?.sampleTypeName
            : items?.sampleTypeInfo?.sampleTypeName,
        },
        departmentInfo: {
          departmentId: items?.sku?.departmentInfo?.departmentId
            ? items?.sku?.departmentInfo?.departmentId
            : items?.departmentInfo?.departmentId,
          departmentName: items?.sku?.departmentInfo?.departmentName
            ? items?.sku?.departmentInfo?.departmentName
            : items?.departmentInfo?.departmentName,
        },
        contrast: items?.sku?.contrast,
        requiredFilms: items?.sku?.requiredFilms,
        suggestedScmItems: items?.sku?.suggestedScmItems,
        filmsUsed: items?.sku?.filmsUsed,
        isHomeCollectionApplicable: items?.sku?.isHomeCollectionApplicable,
        isConsentRequired: items?.sku?.isConsentRequired,
        isCombinedTest: items?.sku?.isCombinedTest,
        careProviderInfo: careProviderInfo,
        status: LineItemStatus.CREATED,
        cancelRequestRaised: false,
        parameters: parameters,
        attachments: attachmentInfo,
        inclusions: items?.sku?.inclusions
          ? items?.sku?.inclusions
          : items?.inclusions
            ? items?.inclusions
            : [],

        unitPrice:
          items?.sku?.skuPrice ||
            (items?.newVisitTariff &&
              apiSchemaData?.orderType !== MedexOrderType.CUSTOM &&
              items?.visitCharge &&
              apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
            ? items?.sku?.skuPrice
              ? items?.sku?.skuPrice
              : items?.visitCharge
            : items?.skuPrice,
        quantity: items?.skuQuantity ? items?.sku?.itemQuantity : 1,
        price:
          items?.skuPrice * (items?.quantity ? items?.quantity : 1)
            ? items?.skuPrice * (items?.quantity ? items?.quantity : 1)
            : items?.sku?.skuPrice
              ? items?.sku?.skuPrice *
              (items?.sku?.quantity ? items?.sku?.quantity : 1)
              : items?.visitCharge * 1
                ? items?.visitCharge * 1
                : items?.skuPrice,
        group: group,
        subGroup: subGroup,
        taxGroupInfo: {
          taxGroupId: items?.sku?.taxGroup?.taxGroupId
            ? items?.sku?.taxGroup?.taxGroupId
            : items?.taxGroup?.taxGroupId,
          taxGroupName: items?.sku?.taxGroup?.taxGroupName
            ? items?.sku?.taxGroup?.taxGroupName
            : items?.taxGroup?.taxGroupName,
        },
        priceAfterDiscount:
          items?.sku?.isDiscountApplicable &&
            items?.sku?.discountPercent &&
            !apiSchemaData?.discountInfo?.planId
            ? items?.sku?.skuPrice * items?.sku?.skuQuantity -
            (items?.sku?.skuPrice *
              items?.sku?.skuQuantity *
              items?.sku?.discountPercent) /
            100
            : items?.sku?.skuPrice
              ? items?.sku?.skuPrice
              : items?.visitCharge,
        discountInfo: discountApplicableInfo,
        targetFacilityInfo: targetFacilityInfo,
        remarks: "",
        isCancelledAfterPostBill: false,
        taxAmount: 0,
        taxAfterDiscount: 0,
        sponsorshipAmount: 0,
        baseUnitPrice:
          items?.sku?.skuPrice ||
            (items?.newVisitTariff &&
              apiSchemaData?.orderType !== MedexOrderType.CUSTOM &&
              items?.visitCharge &&
              apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
            ? items?.sku?.skuPrice
              ? items?.sku?.skuPrice
              : items?.visitCharge
            : items?.skuPrice,
        discountAmount: 0,
        sponsorshipInfo: {
          sponsorship: selectedAgreement?.sponsershipPercentage ? selectedAgreement?.sponsershipPercentage : selectedAgreement?.sponsorshipPercent,
        },
        packageCategory: items?.sku?.packageCategory,
        isZenApplicable: items?.sku?.isZenApplicable,
      };
      if (lineItemsSchema.isIncrementAllowed === true) {
        lineItemsSchema.minimumUnitPrice = lineItemsSchema?.unitPrice;
      }
      if (lineItemsSchema.isDecrementAllowed === true) {
        lineItemsSchema.maximumUnitPrice = lineItemsSchema?.unitPrice;
      }
      if (consultationData?.sku?.skuType === Sku_Type.CONSULTATION) {
        lineItemsSchema.itemType = consultationData?.sku?.skuType;
        lineItemsSchema.itemId = consultationData?.sku?.skuId;
        lineItemsSchema.itemName = consultationData?.sku?.skuName;
      }

      selectedAgreement?.rateCards?.map((objRates: any) => {
        if (objRates?.rateCardId === items?.rateCardId && objRates?.appliedType === 'increment') {
          lineItemsSchema.price = Number(lineItemsSchema?.price) + (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.price));
          lineItemsSchema.unitPrice = Number(lineItemsSchema?.unitPrice) + (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.unitPrice));
        }
        else if (objRates?.rateCardId === items?.rateCardId && objRates?.appliedType === 'decrement') {
          lineItemsSchema.price = Number(lineItemsSchema?.price) - (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.price));
          lineItemsSchema.unitPrice = Number(lineItemsSchema?.unitPrice) - (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.unitPrice));
        }
      });

      if (items?.sku?.skuType === Sku_Type.PACKAGE || items?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE) {
        let inclusions: any = [];
        for (let j = 0; j < items?.sku?.inclusions?.length; j++) {
          let objInclusionsSchema: any = {};
          objInclusionsSchema.itemDisplayId = items?.sku?.inclusions?.[j]?.skuDisplayId;
          objInclusionsSchema.itemId = items?.sku?.inclusions?.[j]?.skuId;
          objInclusionsSchema.itemName = items?.sku?.inclusions?.[j]?.skuName;
          objInclusionsSchema.itemCode = items?.sku?.inclusions?.[j]?.skuCode;
          objInclusionsSchema.isCombinedTest =
            items?.sku?.inclusions?.[j]?.isCombinedTest;
          objInclusionsSchema.isConsentRequired =
            items?.sku?.inclusions?.[j]?.isConsentRequired;
          objInclusionsSchema.chargeHeadInfo =
            items?.sku?.inclusions?.[j]?.chargeHeadInfo;
          objInclusionsSchema.itemDescription =
            items?.sku?.inclusions?.[j]?.skuDescription;
          objInclusionsSchema.itemType = items?.sku?.inclusions?.[j]?.skuType;
          objInclusionsSchema.status = LineItemStatus.CREATED;
          (objInclusionsSchema.cancelRequestRaised = false),
            (objInclusionsSchema.statusLog = []);
          objInclusionsSchema.unitPrice = items?.sku?.inclusions?.[j]?.skuPrice;
          objInclusionsSchema.quantity = items?.sku?.inclusions?.[j]?.quantity
            ? items?.sku?.inclusions?.[j]?.quantity
            : 1;
          objInclusionsSchema.requiredFilms = items?.sku?.inclusions?.[j]?.requiredFilms,
            objInclusionsSchema.suggestedScmItems = items?.sku?.inclusions?.[j]?.suggestedScmItems,
            objInclusionsSchema.price = items?.sku?.inclusions?.[j]?.skuPrice * 1;
          objInclusionsSchema.group = {
            groupId: items?.sku?.inclusions?.[j]?.skuGroup?.skuGroupId,
            groupName: items?.sku?.inclusions?.[j]?.skuGroup?.skuGroupName,
          };
          objInclusionsSchema.subGroup = {
            subGroupId: items?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupId,
            subGroupName:
              items?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
          };

          objInclusionsSchema.taxGroupInfo = items?.sku?.inclusions?.[j]
            .taxGroup
            ? items?.sku?.inclusions?.[j].taxGroup
            : "";
          (objInclusionsSchema.serviceType = items?.sku?.inclusions?.[j]
            ?.serviceType
            ? items?.sku?.inclusions?.[j]?.serviceType
            : items?.inclusions?.[j].serviceType),
            (objInclusionsSchema.sampleTypeInfo = {
              sampleTypeId: items?.sku?.inclusions?.[j]?.sampleTypeInfo
                ?.sampleTypeId
                ? items?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeId
                : items?.inclusions?.[j].sampleTypeInfo?.sampleTypeId,
              sampleTypeName: items?.sku?.inclusions?.[j]?.sampleTypeInfo
                ?.sampleTypeName
                ? items?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeName
                : items?.inclusions?.[j].sampleTypeInfo?.sampleTypeName,
            }),
            (objInclusionsSchema.departmentInfo = {
              departmentId: items?.sku?.inclusions?.[j]?.departmentInfo
                ?.departmentId
                ? items?.sku?.inclusions?.[j]?.departmentInfo?.departmentId
                : items?.inclusions?.[j].departmentInfo?.departmentId,
              departmentName: items?.sku?.inclusions?.[j]?.departmentInfo
                ?.departmentName
                ? items?.sku?.inclusions?.[j]?.departmentInfo?.departmentName
                : items?.inclusions?.[j].departmentInfo?.departmentName,
            }),
            (objInclusionsSchema.taxGroupInfo = items?.sku?.inclusions?.[j]
              .taxGroup
              ? items?.sku?.inclusions?.[j].taxGroup
              : "");
          inclusions.push(objInclusionsSchema);
        }

        lineItemsSchema.inclusions = inclusions;
      }

      setConsultationData({});

      let rateCardInfo = {
        rateCardName: items?.rateCardName,
        rateCardId: items?.rateCardId
      };

      setApiSchemaData((apiSchemaData: any) => ({ ...apiSchemaData, rateCardInfo: rateCardInfo }));
      tableItemData.push({ ...lineItemsSchema });
    }

    if (selectedAgreement?.sponsorshipPercent && apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
      tableItemData?.map((objLineItems: any) => {
        objLineItems.totalAfterDiscount = ((100 - Number(selectedAgreement?.sponsorshipPercent)) * (objLineItems?.unitPrice * objLineItems?.quantity)) / 100;
        objLineItems.priceAfterDiscount = ((100 - Number(selectedAgreement?.sponsorshipPercent)) * (objLineItems?.unitPrice * objLineItems?.quantity)) / 100;
        objLineItems.discountAmount = Number((objLineItems?.unitPrice * objLineItems?.quantity)) - Number(objLineItems.totalAfterDiscount);
        objLineItems.sponsorshipAmount = Number((objLineItems?.unitPrice * objLineItems?.quantity)) * (Number(selectedAgreement?.sponsorshipPercent));
      });
    }

    if (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
      console.log("applying disc disc")
      applyDiscountForDiscretionaryDiscount(apiSchemaData?.discountInfo, tableItemData)
    }
    else if (discountInfo?.planId) {
      applyDiscountPlan(discountInfo, tableItemData)
    }
    //#endregion

    setTableItemData([...tableItemData]);
    setLoading(() => false);
    setShown(() => true);
    return tableItemData;
  };
  // console.log(itemsFromRateCard,"itemsFromRateCarditemsFromRateCard");
  const applyDiscountForDiscretionaryDiscount = async (discount: any, lineItems: any) => {

    let tempApiData = { ...apiSchemaData };
    const updatedTableItemData = [];
    let registrationFee = 0;
    let tempTotalAfterDiscount = 0

    for (let presentItem of lineItems) {

      if (presentItem.itemType !== Sku_Type.REGISTRATION) {
        setIsSelectedDiscretionaryDisocunt(true);

        if (presentItem?.discountInfo && presentItem?.discountInfo?.isDiscountApplicable === true) {
          presentItem.priceAfterDiscount = Number(presentItem?.priceAfterDiscount) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.totalAfterDiscount = Number(presentItem?.totalAfterDiscount) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.sponsorshipAmount = Number(presentItem?.sponsorshipAmount) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.customerToPay = (Number(presentItem?.customerToPay) * (100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.customerAmount = (Number(presentItem?.customerAmount) * (100 - Number(presentItem?.discountInfo?.discount)) / 100) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
        }
        // const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
        //   presentItem?.rateCardInfo?.rateCardId,
        //   presentItem?.itemId
        // );

        // const updatedItem = getSkuData?.data?.ratecardSku;

        // if (
        //   updatedItem?.sku?.isDiscountApplicable &&
        //   updatedItem?.sku?.discountPercent >= 0
        // ) {
        presentItem.discountInfo.discountType = DiscountType.PERCENTAGE;
        presentItem.discountInfo.discount = discount?.discountInfo?.discountValue;
        presentItem.priceAfterDiscount =
          (presentItem.unitPrice * presentItem.quantity) -
          ((presentItem.unitPrice *
            presentItem.quantity *
            discount?.discountInfo?.discountValue) /
            100);
        presentItem.totalAfterDiscount =
          presentItem?.priceAfterDiscount + presentItem?.taxAmount;

        // }

        tempTotalAfterDiscount =
          apiSchemaData?.totalAfterDiscount -
          (apiSchemaData?.totalAfterDiscount *
            discount?.discountInfo?.discountValue) /
          100;
        tempApiData.totalAfterDiscount = tempTotalAfterDiscount ? Number(tempTotalAfterDiscount.toFixed(2)) : tempTotalAfterDiscount;
        tempApiData.discountInfo = discount;

        if (discount?.isApprovalRequired === true) {
          discount.discountStatus = DiscountStatus.pending;
          tempApiData.discountInfo.discountStatus = DiscountStatus.pending;
        } else {
          discount.discountStatus = DiscountStatus.canProceed;
          tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
        }
        setDiscountInfo({ ...discount });

      }
      else {

        apiSchemaData.totalAfterDiscount = apiSchemaData?.totalAfterDiscount - (presentItem?.unitPrice * presentItem?.quantity)
        presentItem.discountInfo = presentItem?.isDiscountApplicable === false ? {} : presentItem?.discountInfo;
        registrationFee = Number(presentItem?.unitPrice) * Number(presentItem?.quantity);
        presentItem.priceAfterDiscount = presentItem?.totalAfterDiscount;
      }
      // console.log("lineItems?.length === 1", registrationFee, presentItem?.totalAfterDiscount, lineItems?.length === 1)
      if (lineItems?.length === 1 && presentItem.itemType === Sku_Type.REGISTRATION) {
        setOnlyRegFeeIsPresent(true)
        tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed
      }
      else {
        setOnlyRegFeeIsPresent(false)
        tempApiData.discountInfo = discount
        if (discount?.isApprovalRequired === true) {
          discount.discountStatus = DiscountStatus.pending;
          tempApiData.discountInfo.discountStatus = DiscountStatus.pending;
        } else {
          discount.discountStatus = DiscountStatus.canProceed;
          tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
        }
      }
      updatedTableItemData.push({ ...presentItem });
    }
    tempApiData.totalAfterDiscount = tempTotalAfterDiscount + registrationFee;
    apiSchemaData.lineItems = updatedTableItemData
    setTableItemData([...updatedTableItemData]);
    setApiSchemaData({ ...tempApiData })
  };


  const getDiscounntValue = (itemData: any, item: any) => {
    // console.log("updating lineitem disc info acc to rules",itemData, item )
    const sortedDiscountRules = item?.discountRules?.sort(
      (a: any, b: any) => b?.priority - a?.priority
    );
    let discountType: any;
    let discountValue = 0;
    let discountRule = {};

    const discObject = sortedDiscountRules
      ?.filter(
        (obj: any) =>
          obj.applicableToId === itemData?.chargeHeadInfo?.chargeHeadId ||
          obj.applicableToId === itemData?.group?.groupId ||
          obj.applicableToId === itemData?.subGroup?.subGroupId ||
          obj.applicableToId === itemData?.itemId
      )
      ?.sort((a: any, b: any) => b?.priority - a?.priority);

    if (discObject?.length === 0) {
      return {
        discountType: DiscountType?.PERCENTAGE,
        discountValue: 0,
      };
    }
    for (let j = 0; j < discObject?.length; j++) {
      if (
        discObject?.[j]?.applicableType ===
        DISCOUNT_APPLICABLE_TYPE.CHARGEHEAD &&
        itemData?.chargeHeadInfo?.chargeHeadId ===
        discObject?.[j]?.applicableToId
      ) {
        discountValue = discObject?.[j]?.discountValue;
        discountType = discObject?.[j]?.discountType;
        discountRule = discObject?.[j];

        // console.log("item-ChargeHead", discObject?.[j]);
      } else if (
        discObject?.[j]?.applicableType ===
        DISCOUNT_APPLICABLE_TYPE.SKU_GROUP &&
        itemData?.group?.groupId === discObject?.[j]?.applicableToId
      ) {
        discountValue = discObject?.[j]?.discountValue;
        discountType = discObject?.[j]?.discountType;
        discountRule = discObject?.[j];

        // console.log("item-SkuGroup", discObject?.[j]);
      }
      else if (
        discObject?.[j]?.applicableType ===
        DISCOUNT_APPLICABLE_TYPE.SKU_SUB_GROUP &&
        itemData?.subGroup?.subGroupId === discObject?.[j]?.applicableToId
      ) {
        discountValue = discObject?.[j]?.discountValue;
        discountType = discObject?.[j]?.discountType;
        discountRule = discObject?.[j];

        // console.log("item-SkuSubGroup", discObject?.[j]);
      }
      else if (
        discObject?.[j]?.applicableType === DISCOUNT_APPLICABLE_TYPE.SKU &&
        itemData?.itemId === discObject?.[j]?.applicableToId
      ) {
        discountValue = discObject?.[j]?.discountValue;
        discountType = discObject?.[j]?.discountType;
        discountRule = discObject?.[j];

        // console.log("item-SKU", discObject?.[j]);
      }
      if (discObject?.length === j + 1) {
        // console.log(discountType, discountValue, discountRule, "adding item to open order with disc.")
        return {
          discountType: discountType,
          discountValue: discountValue,
          discountRule: discObject?.[j]
        };
      }
    }
  };

  const applyDiscountPlan = async (discountPlanInfo: any, lineItems: any) => {
    console.log(discountPlanInfo, lineItems, "input data while applying disc plan");
    let tempTableItemData = [...lineItems];
    setTableItemData([...lineItems]);
    if (discountPlanInfo?.planId !== undefined && discountPlanInfo?.planCategory !== DiscountApplyingAs?.DiscretionaryDiscount) {
      for (const lineItem of tempTableItemData) {
        if (lineItem?.discountInfo?.isDiscountApplicable === true) {
          const { discountType, discountValue, discountRule }: any = await getDiscounntValue(
            lineItem,
            discountInfo
          );

          lineItem.discountInfo.discountType = discountType
            ? discountType
            : DiscountType?.PERCENTAGE;
          lineItem.discountInfo.discount = discountValue ? discountValue : 0;
          lineItem.discountInfo.discountRule = discountRule
        }
      }
      let appliedDiscountRuleCount = 0
      tempTableItemData.forEach((item: any) => {
        item?.discountInfo?.discountRule ? appliedDiscountRuleCount = appliedDiscountRuleCount + 1 : appliedDiscountRuleCount = appliedDiscountRuleCount
      })


      if (appliedDiscountRuleCount) {
        let priceOfItemLessThanDiscount = false;
        tempTableItemData?.map((res) => {
          if (res?.discountInfo?.isDiscountApplicable) {
            if (res?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
              res.priceAfterDiscount =
                (res?.unitPrice * res?.quantity) -
                ((res?.unitPrice * res?.quantity) * res?.discountInfo?.discount) /
                100;
              res.priceAfterDiscount = returnNumberInDecimal(
                res?.priceAfterDiscount
              );
            } else if (res?.discountInfo?.discountType === DiscountType.RUPEE) {
              let tempPriceAfterDiscount =
                (res?.unitPrice * res?.quantity) - res?.discountInfo?.discount;

              if (tempPriceAfterDiscount < 0) {
                itemsFromRateCard?.map((rateCardItem: any) => {
                  if (
                    rateCardItem?.sku?.skuId == res.itemId &&
                    rateCardItem?.rateCardId == res?.rateCardInfo?.rateCardId
                  ) {
                    res.discountInfo.discount = rateCardItem?.sku?.discountPercent;
                    res.discountInfo.discountType = DiscountType.PERCENTAGE;
                    res.priceAfterDiscount = rateCardItem?.sku?.discountPercent
                      ? rateCardItem?.sku?.skuPrice *
                      rateCardItem?.sku?.skuQuantity -
                      (rateCardItem?.sku?.skuPrice *
                        rateCardItem?.sku?.skuQuantity *
                        rateCardItem?.sku?.discountPercent) /
                      100
                      : rateCardItem?.sku?.skuPrice;
                    res.priceAfterDiscount = returnNumberInDecimal(res?.priceAfterDiscount)
                    // res.totalAfterDisocunt = returnNumberInDecimal(res?.priceAfterDiscount)
                  }
                });
                priceOfItemLessThanDiscount = true;
              } else {
                priceOfItemLessThanDiscount = false;
              }
            }
          }
        });

        if (!priceOfItemLessThanDiscount) {
          let tempDiscInfo: any = {
            planId: discountPlanInfo?.planId,
            planCategory: discountPlanInfo?.planCategory ? discountPlanInfo?.planCategory : discountPlanInfo?.planName,
            planName: discountPlanInfo?.planName,
            isApprovalRequired: discountPlanInfo?.isApprovalRequired,
            isDocumentsRequired: discountPlanInfo?.isDocumentsRequired,
            discountRules: discountPlanInfo?.discountRules,
          };
          if (discountPlanInfo?.isApprovalRequired === true) {
            tempDiscInfo.discountStatus = DiscountStatus.pending;
          } else {
            tempDiscInfo.discountStatus = DiscountStatus.canProceed;
          }
          apiSchemaData.discountInfo = tempDiscInfo
          // console.log("tempTableItemData999", tempTableItemData, apiSchemaData)
          setTableItemData([...tempTableItemData]);
          setApiSchemaData(apiSchemaData)
        }
        else if (priceOfItemLessThanDiscount) {
          setAlertMessageForDisocunt(
            "Discount not applicable for items which has less price than discount"
          );
          setAlertMessageStatusForDisocunt(true);
          setDiscountInfo({ ...{} });
        }
        setApiSchemaData({ ...apiSchemaData });
      }
      else {
        setDiscountInfo({})
        apiSchemaData.discountInfo = {}
        setApiSchemaData({ ...apiSchemaData })
        setAlertMessageForDisocunt("disocunt plan is not applicable to any of the items")
        setAlertMessageStatusForDisocunt(true);

      }
    }
    else {
      applyDiscountForDiscretionaryDiscount(discountPlanInfo, tempTableItemData);
    }
  }

  async function getItemsFromRateCards(): Promise<any[]> {
    return [];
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
        <div className="py-3 px-2 grid grid-cols-4 content-center">
          <div className="relative col-span-3 w-full items-center flex justify-between sm:grid-cols-3">
            <div className="flex flex-col gap-1 items-start">
              <label htmlFor="itemSearch" className="text-md font-semibold">Search and Add an Item</label>
              <DebounceSelect id="itemSearch" placeholder="Search and Add an Item" fetchOptions={getItemsFromRateCards} />
            </div>
            {/* <div>
              <form onSubmit={(e) => callingRateCardsAndSkuList(e, searchKey)}>
                <input
                  type="text" placeholder="Search by items..."
                  className="border pl-4 w-96 rounded-md mt-1 mr-2 border-gray-300 bg-white py-2  pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                  onChange={(e: any) => saerchingSkuFromSearchBar(e)}
                  onKeyDown={(e: any) => onSearchItemKeyDownFunction(e)}
                  value={searchKey}
                  autoComplete="off"
                  disabled={discountApprover?true:false}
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
            </div> */}
            {
              searchItemFrom === SearchItemFrom.RATE_CARD ? (
                <>
                  {/* <select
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
                </select> */}
                  <Select onChange={(e: any) => serviceGroupHandler(e)} placeholder="Select Group" className="w-56">
                    {serviceGroups1
                      ? //@ts-ignore
                      serviceGroups1?.sort((a: any, b: any) => a?.skuGroupName?.localeCompare(b?.skuGroupName))?.map((res: any, idx: any) => {
                        return <Select.Option key={idx} value={res?.skuGroupId}>{res?.skuGroupName}</Select.Option>;
                      })
                      : ""}
                  </Select>
                </>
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
