// @ts-nocheck
import { useState, useEffect, useReducer } from "react";
import { Button, Drawer, message, Select, Tooltip } from "antd";

import {
  DISCOUNT_APPLICABLE_TYPE,
  DiscountApplyingAs,
  DiscountStatus,
  DiscountType,
  LineItemStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import { InfiniteScrollWindow } from "../../common/DataTable/InfiniteScrollTableComponent";
import DebounceSelect from "../../common/DebounceSelect/DebounceSelect";
import ratecardService from "../../services/ratecards.service";
import { returnNumberInDecimal } from "./ReUsableFunctions";
import iamService from "../../services/iam.service";
import scmService from "../../services/scm.service";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import { Sku_Type } from "../../models/MedexSku";
import { RootState } from "../../redux/store";
import QantityPopup from "./QuantityPopup";
import AskToAddItem from "./AskToAddItem";

import "antd/dist/antd.css";
import moment from "moment";
import { ILineItem, ISku } from "../../schemaFiles/orders/lineItems-sku-Schema.types";

export class SearchItemFrom {
  static SKU = "sku";
  static RATE_CARD = "ratecard";
}
/**
 * searchFrom - SKUs, Rate Cards
 * rateCardId -
 * selectedSku
 * @param apiData
 * @param setApiSchemaData
 * @param tableItemData
 * @param setTableItemData
 * @constructor
 */

type groupStateType = {
  groups: any[];
  subGroups: any[];
  selectedGroup: any;
  selectedSubGroup: any;
};
const GroupReducer = (state: groupStateType, action: any) => {
  switch (action.type) {
    case "groups":
      return { ...state, groups: action.value };
    case "sub-groups":
      return { ...state, subGroups: action.value };
    case "selected-group":
      return { ...state, selectedGroup: action.value };
    case "selected-sub-group":
      return { ...state, selectedSubGroup: action.value };
    default:
      return { ...state };
  }
};

const initialGroupState = {
  groups: [],
  subGroups: [],
  selectedGroup: null,
  selectedSubGroup: null,
};

const BillAddItem = ({
  searchItemFrom,
  rateCardId,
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
  discountApprover,
  setDiscretionaryDiscountApprovers,
}: any) => {
  // state variables
  const getScopes = useAppSelector((state: RootState) => state?.preferences);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [totalCount, setTotalCount] = useState<number>(1000);
  const [quantity, setQuantity] = useState<any>({});
  const [rateCards, setRateCards] = useState<any[]>([]);
  const [groupState, groupDispatch] = useReducer(
    GroupReducer,
    initialGroupState
  );
  const [searchItemsList, setSearchItemsList] = useState<any[]>([]);
  const [showDrawer, setShowDrawer] = useState<boolean>(false);
  const [consultationData, setConsultationData] = useState<any>({});
  const [parameters, setParameters] = useState<any>([]);
  const [attachmentInfo, setAttachementInfo] = useState<any>([]);
  const [skuSchema, setSkuSchema] = useState<any>({});
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessageForQuantity, setAlertMessageForQuantity] = useState("");
  const [alertMessageStatusForQuantity, setAlertMessageStatusForQuantity] =
    useState(false);

  // side-effects
  useEffect(() => {
    if (getScopes) {
      getMasterData();
    }
  }, [getScopes, selectedAgreement]);

  async function getMasterData() {
    try {
      const rateCards: any = getScopes.find(
        (item: any) => item.preferenceType === PREFERENCE_TYPES.RATE_CARDS
      );
      const ratecardsList: any[] = rateCards?.preferenceInfo?.rateCards;
      setRateCards(ratecardsList);
      let ratecardIds: any = ratecardsList.map((item: any) => item.rateCardId);
      if (selectedAgreement) {
        ratecardIds = selectedAgreement?.rateCards?.map(
          (item: any) => item.rateCardId
        );
      }
      const groupsRes: any = await ratecardService.rateCardSkuGroup(
        ratecardIds.join(",")
      );
      const groupData: any[] = groupsRes?.data?.skuGroups[0]?.skuGroups;
      groupDispatch({ type: "groups", value: groupData });
    } catch (error: any) {
      console.error(error);
    }
  }

  async function handleGroupSelection(val: any) {
    try {
      groupDispatch({ type: "selected-sub-group", value: null });
      groupDispatch({ type: "selected-group", value: val });
      if (val) {
        const groupSelected: any = groupState.groups.find(
          (item: any) => item.skuGroupId === val
        );
        let ratecardIds: any = rateCards.map((item: any) => item.rateCardId);
        if (selectedAgreement) {
          ratecardIds = selectedAgreement?.rateCards?.map(
            (item: any) => item.rateCardId
          );
        }
        const subGroupRes: any = await ratecardService.rateCardSkuSubGroup(
          ratecardIds.join(","),
          groupSelected.skuGroupId
        );
        const subGroupList: any[] =
          subGroupRes?.data?.skuSubGroups[0]?.skuSubGroups;
        groupDispatch({ type: "sub-groups", value: subGroupList });
      }
    } catch (error: any) {
      console.error(error);
    }
  }

  async function getItemsFromRateCards(val: any): Promise<any[]> {
    // debugger;
    if (val.length >= 3) {
      let ratecardIds: any = rateCards.map((item: any) => item.rateCardId);
      let payload: any = {
        searchText: val,
        ratecardIds: ratecardIds.join(","),
        skuGroupId: groupState.selectedGroup,
        skuSubGroupId: groupState.selectedSubGroup,
      };
      if (selectedAgreement?.agreementId) {
        payload = {
          ...payload,
          ratecardIds: selectedAgreement?.rateCards?.map(
            (item: any) => item.rateCardId
          ),
        };
      }
      let result: any = await ratecardService.rateCardSkuByText(payload);
      // debugger;
      let skusList: any[] = [...result?.data?.skus];
      let skuList: any[] = skusList.map((item: any) => {
        return {
          ...item,
          value: `${item?.sku?.skuId ?? ""}~${item?.rateCardId ?? ""}`,
          label: item?.sku?.skuName,
        };
      });
      setSearchItemsList((prev: any) => [...skuList]);
      return [...skuList];
    } else {
      setSearchItemsList([]);
      return [];
    }
  }

  function customOptionRender(val: any) {
    if (val) {
      return (
        <Tooltip key={val?.skuId} title={val?.sku?.skuName}>
          <div className="flex flex-col gap-1">
            <span className="text-md font-semibold">{val?.sku?.skuName}</span>
            <span className="text-md font-normal italic">
              {val?.rateCardName}
            </span>
          </div>
        </Tooltip>
      );
    }
    return <div key={"empty"}>No Items Found</div>;
  }

  // async function addItemToLineitem(value: any) {
  //   try {
  //     // console.log(value, "addItemToLineitem");
  //     // debugger;
  //     const parts = value?.value?.split("~") ?? [];
  //     const skuInfo: any = searchItemsList.find(
  //       (item: any) =>
  //         item?.sku?.skuId === parts[0] && item?.rateCardId === parts[1]
  //     );
  //     const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
  //       skuInfo?.rateCardId,
  //       skuInfo?.sku?.skuId
  //     );
  //     // debugger;
  //     if (
  //       skuInfo?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE &&
  //       process.env.NEXT_PUBLIC_IS_PROHEALTH_ENABLED === "0"
  //     ) {
  //       message.error(
  //         `Pro Health Package Service is not configured. Please try it once again...!`,
  //         5
  //       );
  //       return;
  //     }
  //     if (
  //       (getSkuData?.data?.ratecardSku?.sku?.skuType === Sku_Type?.PACKAGE ||
  //         getSkuData?.data?.ratecardSku?.sku?.skuType ===
  //           Sku_Type?.PROHEALTH_PACKAGE) &&
  //       getSkuData?.data?.ratecardSku?.sku?.inclusions?.length === 0
  //     ) {
  //       message.error(
  //         `Inclusions are not added in packages. Please try it once again...!`,
  //         5
  //       );
  //       return;
  //     }
  //     const skuSchema = {
  //       targetFacilityInfo: getSkuData?.data?.ratecardSku?.fulfillFacilityInfo,
  //       clientId: getSkuData?.data?.ratecardSku?.clientId,
  //       clientName: getSkuData?.data?.ratecardSku?.clientName,
  //       effectiveFrom: getSkuData?.data?.ratecardSku?.effectiveFrom,
  //       effectiveTo: getSkuData?.data?.ratecardSku?.effectiveTo,
  //       isActive: getSkuData?.data?.ratecardSku?.isActive,
  //       rateCardId: getSkuData?.data?.ratecardSku?.rateCardId,
  //       rateCardName: getSkuData?.data?.ratecardSku?.rateCardName,
  //       sku: getSkuData?.data?.ratecardSku?.sku,
  //     };
  //     let skuItem = getSkuData?.data?.ratecardSku?.sku;
  //     let abortIfSameService = false;
  //     let tempTableData: any = tableItemData;
  //     let checkForSameService = true;

  //     if (tableItemData?.length) {
  //       tableItemData?.filter((res: any) => {
  //         if (
  //           res?.itemId === skuItem?.skuId &&
  //           res?.rateCardInfo?.rateCardId === skuSchema?.rateCardId
  //         ) {
  //           setQuantity(res);
  //           addQuantity();
  //           abortIfSameService = true;
  //           checkForSameService = false;
  //         }
  //       });
  //     }
  //     if (tempTableData?.length && checkForSameService) {
  //       const matchingItem = tempTableData.find((item: any) => {
  //         if (
  //           skuItem.skuType !== Sku_Type?.PACKAGE &&
  //           item?.inclusions?.some((inc: any) => inc.itemId === skuItem?.skuId)
  //         ) {
  //           setAlertMessage(
  //             `${skuItem.skuName} is already present in an added package`
  //           );
  //           return true;
  //         } else if (
  //           skuItem.skuType === Sku_Type?.PACKAGE &&
  //           skuItem?.inclusions?.some((inc: any) => inc.skuId === item?.itemId)
  //         ) {
  //           setAlertMessage(
  //             `${item?.itemName} from the package is already present in the table`
  //           );
  //           return true;
  //         }
  //         return false;
  //       });

  //       if (matchingItem) {
  //         abortIfSameService = true;
  //         sameServiceAdded(skuSchema);
  //         return;
  //       }
  //     }
  //     onItemSelected(skuSchema);
  //   } catch (error: any) {
  //     console.error(error);
  //   }
  // }

  async function addItemToLineitem(value: any) {
    try {
      const [skuId, rateCardId] = value?.value?.split("~") ?? [];

      const skuInfo = searchItemsList.find(
        (item: any) =>
          item?.sku?.skuId === skuId && item?.rateCardId === rateCardId
      );

      if (!skuInfo) return;

      const { data } =
        await iamService.getSkuDetailsFromSkuIdAndRateCardId(
          skuInfo.rateCardId,
          skuInfo.sku.skuId
        );
      // debugger;
      const ratecardSku = data?.ratecardSku;
      const sku = ratecardSku?.sku;

      //  Prohealth validation
      if (
        sku?.skuType === Sku_Type.PROHEALTH_PACKAGE &&
        process.env.NEXT_PUBLIC_IS_PROHEALTH_ENABLED === "0"
      ) {
        message.error(`Pro Health Package Service is not configured.`, 5);
        return;
      }

      //  Inclusion validation
      if (
        [Sku_Type.PACKAGE, Sku_Type.PROHEALTH_PACKAGE].includes(sku?.skuType) &&
        !sku?.inclusions?.length
      ) {
        message.error(`Inclusions are not added in packages.`, 5);
        return;
      }

      const skuSchema = buildSkuSchema(ratecardSku);

      //  Already exists → increase qty
      const existingItem = tableItemData.find(
        (item: any) =>
          item?.itemId === sku.skuId &&
          item?.rateCardInfo?.rateCardId === skuSchema.rateCardId
      );

      if (existingItem) {
        setQuantity(existingItem);
        addQuantity();
        return;
      }

      // Package conflict validation
      if (hasPackageConflict(sku, tableItemData)) {
        sameServiceAdded(skuSchema);
        return;
      }

      onItemSelected(skuSchema);
    } catch (error) {
      console.error(error);
    }
  }
  function buildSkuSchema(ratecardSku: any) {
    return {
      targetFacilityInfo: ratecardSku?.fulfillFacilityInfo,
      clientId: ratecardSku?.clientId,
      clientName: ratecardSku?.clientName,
      effectiveFrom: ratecardSku?.effectiveFrom,
      effectiveTo: ratecardSku?.effectiveTo,
      isActive: ratecardSku?.isActive,
      rateCardId: ratecardSku?.rateCardId,
      rateCardName: ratecardSku?.rateCardName,
      sku: ratecardSku?.sku,
    };
  }

  function hasPackageConflict(sku: any, tableData: any[]) {
    return tableData.some((item: any) => {
      // SKU already inside package
      if (
        sku.skuType !== Sku_Type.PACKAGE &&
        item?.inclusions?.some((inc: any) => inc.itemId === sku?.skuId)
      ) {
        setAlertMessage(`${sku.skuName} is already present in a package`);
        return true;
      }

      // Package contains existing SKU
      if (
        sku.skuType === Sku_Type.PACKAGE &&
        sku?.inclusions?.some((inc: any) => inc.skuId === item?.itemId)
      ) {
        setAlertMessage(`${item?.itemName} already exists in table`);
        return true;
      }

      return false;
    });
  }

  // const sameServiceAdded = (skuSchema: any) => {
  //   setAlertMessageStatus(true);
  //   setSkuSchema(skuSchema);
  // };

  const sameServiceAdded = (skuSchema: any) => {
    setAlertMessageStatus(true);
    setSkuSchema(skuSchema);
  };

  async function onItemSelected(items: any) {
    try {
      // debugger;
      // Service validation
      if (isInvalidService(items)) {
        message.error(`Please configure the service type to consultation`, 5);
        return;
      }

      items.skuPrice = 0;

      //commented here as we are already fetching the latest SKU details before this function call in addItemToLineitem function
      // Refresh SKU
      // if (items?.sku?.skuId) {
      //   const { data } =
      //     await iamService.getSkuDetailsFromSkuIdAndRateCardId(
      //       items.rateCardId,
      //       items.sku.skuId
      //     );
      //   items.sku = data?.ratecardSku?.sku;
      // }

      // SCM validation
      if (items?.sku?.skuType === Sku_Type.SCM_PACKAGE) {
        await handleScmValidation(items);
      }

      // Discount config
      const discountApplicableInfo = getDiscountApplicableInfo(items);

      syncRateCardDiscount(items);

      //  Duplicate check
      const alreadyExists = tableItemData?.some(
        (obj: any) =>
          obj?.itemId === items?.sku?.skuId &&
          obj?.rateCardInfo?.rateCardId === items?.rateCardId
      );

      if (!alreadyExists) {
        // Build dynamic arrays (IMMUTABLE)
        const parameters = buildParameters(items);
        const attachments = buildAttachments(items);

        // Build Line Item (FULL SAFE)
        const context = {
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        };
        // debugger;
        let lineItem = await buildLineItem(items, context, selectedAgreement);

        // Rate card adjustment
        if (items?.discountInfo) {
          lineItem = applyRateAdjustments(lineItem, items);
        }
        // debugger;
        setConsultationData({});

        // setApiSchemaData((prev: any) => ({
        //   ...prev,
        //   rateCardInfo: {
        //     rateCardId: items?.rateCardId,
        //     rateCardName: items?.rateCardName,
        //   },
        // }));

        lineItem.rateCardInfo = {
          rateCardId: items?.rateCardId,
          rateCardName: items?.rateCardName
        }
        // setTableItemData(prev => [...prev, lineItem]);
        tableItemData.push({ ...lineItem });
      }
      // debugger;
      console.log(apiSchemaData, discountInfo, "apiSchemaData?.discountInfo in onItemSelected")
      //  Sponsorship
      applySponsorship(tableItemData);
      // debugger;
      // Discount logic (UNCHANGED)
      if (
        apiSchemaData?.discountInfo?.planCategory ===
        DiscountApplyingAs.DiscretionaryDiscount
      ) {
        await applyDiscountForDiscretionaryDiscount(
          apiSchemaData?.discountInfo,
          tableItemData
        );
      } else if (apiSchemaData?.discountInfo?.planId) {
        // debugger;
        await applyDiscountPlan(apiSchemaData?.discountInfo, tableItemData);
      }

      setTableItemData([...tableItemData]);
      return tableItemData;
    } catch (error) {
      console.error(error, "onItemSelected error");
    }
  }
  function applyRateAdjustments(lineItem: any, items: any) {
    try {
      const rateCards = selectedAgreement?.rateCards || [];

      if (!rateCards.length) return lineItem;

      let updatedPrice = lineItem.price;
      let updatedUnitPrice = lineItem.unitPrice;

      rateCards.forEach((rate: any) => {
        if (rate?.rateCardId !== items?.rateCardId) return;

        const percent = Number(rate?.appliedValue || 0) / 100;

        if (rate?.appliedType === "increment") {
          updatedPrice += updatedPrice * percent;
          updatedUnitPrice += updatedUnitPrice * percent;
        }

        if (rate?.appliedType === "decrement") {
          updatedPrice -= updatedPrice * percent;
          updatedUnitPrice -= updatedUnitPrice * percent;
        }
      });

      return {
        ...lineItem,
        price: Number(updatedPrice.toFixed(2)),
        unitPrice: Number(updatedUnitPrice.toFixed(2)),
      };
    } catch (err) {
      console.error("applyRateAdjustments error", err);
      return lineItem;
    }
  }
  async function mapSkuToLineItem(
    items: any,
    context: any
  ) {
    // debugger;
    const sku: ISku = items?.sku || {};
    // debugger;
    const basePrice =
      sku?.skuPrice || items?.visitCharge || items?.skuPrice || 0;
    // debugger;
    const objLineItem: ILineItem = {
      //  Identity

      itemId: items?.skuId || sku?.skuId || items?.doctorId,
      itemName: items?.skuName || sku?.skuName || items?.doctorName,
      itemCode: items?.skuCode || sku?.skuCode,
      itemDisplayId:
        items?.doctorDisplayId ||
        items?.skuDisplayId ||
        sku?.skuDisplayId,

      itemType: sku?.skuType || items?.skuType,
      serviceType: sku?.serviceType || items?.serviceType,
      discountInfo: {
        isDiscountApplicable: sku?.isDiscountApplicable
          ? sku?.isDiscountApplicable
          : false,
        discountType: DiscountType.PERCENTAGE,
        discount: sku?.discountPercent || 0
      },
      // Nested objects (SAFE MERGE)
      chargeHeadInfo: {
        ...(sku?.chargeHeadInfo || {}),
        ...(items?.chargeHeadInfo || {}),
      },

      targetFacilityInfo:
      {
        facilityId: items?.targetFacilityInfo?.facilityId
          ? items?.targetFacilityInfo?.facilityId
          : context?.facilityId,
        facilityName: items?.targetFacilityInfo?.facilityName
          ? items?.targetFacilityInfo?.facilityName
          : context?.facilityName
      },

      careProviderInfo: {
        careProviderId: items?.doctorId,
        careProviderName: items?.doctorName,
        careProviderDisplayId: items?.doctorDisplayId,
        specialityInfo: {
          ...items?.specialityInfo,
        },
        visitType: items?.typeOfVisit,
      },

      departmentInfo: {
        ...(sku?.departmentInfo || {}),
        ...(items?.departmentInfo || {}),
      },

      sampleTypeInfo: {
        ...(sku?.sampleTypeInfo || {}),
        ...(items?.sampleTypeInfo || {}),
      },

      taxGroupInfo: {
        ...(sku?.taxGroup || {}),
        ...(items?.taxGroup || {}),
      },
      group: {
        groupId: sku?.skuGroup?.skuGroupId || items?.skuGroup?.skuGroupId,
        groupName: sku?.skuGroup?.skuGroupName || items?.skuGroup?.skuGroupName,
         sacNumber: sku?.skuGroup?.sacNumber || items?.skuGroup?.sacNumber
      },
      subGroup: {
        subGroupIdgroupId: sku?.skuSubGroup?.skuSubGroupId || items?.skuSubGroup?.skuSubGroupId,
        subGroupName: sku?.skuSubGroup?.skuSubGroupName || items?.skuSubGroup?.skuSubGroupName,
        // sacNumber: sku?.skuSubGroup?.sacNumber || items?.skuSubGroup?.sacNumber
      },
      // Pricing
      unitPrice: basePrice,
      price: basePrice,
      baseUnitPrice: basePrice,
      quantity: sku?.itemQuantity || 1,

      // Financial defaults
      discountAmount: 0,
      taxAmount: 0,
      taxAfterDiscount: 0,
      sponsorshipAmount: 0,

      // Arrays
      parameters:
        sku?.parameters?.map((p: any) => ({
          parameterType: p,
          parameterValue: "",
        })) || [],

      attachments:
        sku?.attachments?.map((a: any) => ({
          documentType: a,
          documentUrl: "",
        })) || [],

      inclusions: Array.isArray(sku?.inclusions || items?.inclusions)
        ? await Promise.all(
          (sku?.inclusions || items?.inclusions).map((inc: any) =>
            mapSkuToLineItem(inc, context)
          )
        )
        : [],
      status: LineItemStatus?.CREATED,
      isDecrementAllowed: sku?.isDecrementAllowed ?? false,
      isIncrementAllowed: sku?.isIncrementAllowed ?? false,
      isCombinedTest: sku?.isCombinedTestAllowed ?? false,
      isConsentRequired: sku?.isConsentRequired ?? false,
      isCancelledAfterPostBill: false,
      isHomeCollectionApplicable: sku?.isHomeCollectionApplicable ?? false,
      isZenApplicable: sku?.isZenApplicable ?? false,
      isDiscountEditable: sku?.isDiscountEditable ?? false,
      packageCategory: sku?.packageCategory || null,
    };
    return objLineItem
  };

  async function buildLineItem(
    items: any,
    context: any,
    agreement: any
  ) {
    let lineItem = await mapSkuToLineItem(items, context);

    //  Apply Rate Card Adjustment
    agreement?.rateCards?.forEach((rate: any) => {
      if (rate?.rateCardId !== items?.rateCardId) return;

      const percent = Number(rate?.appliedValue) / 100;

      if (rate?.appliedType === "increment") {
        lineItem.price += percent * lineItem.price;
        lineItem.unitPrice += percent * lineItem.unitPrice;
      } else if (rate?.appliedType === "decrement") {
        lineItem.price -= percent * lineItem.price;
        lineItem.unitPrice -= percent * lineItem.unitPrice;
      }
    });

    return lineItem;
  };

  function isInvalidService(items: any) {
    if (
      [Sku_Type.PACKAGE, Sku_Type.PROHEALTH_PACKAGE].includes(
        items?.sku?.skuType
      )
    ) {
      return items?.sku?.inclusions?.some(
        (i: any) =>
          i?.skuType === Sku_Type.CONSULTATION &&
          !i?.serviceType
      );
    }

    return (
      items?.skuType === Sku_Type.CONSULTATION &&
      !items?.serviceType
    );
  }
  async function handleScmValidation(items: any) {
    const filters: any = {
      location_id: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      departmentId: items?.sku?.departmentInfo?.departmentId,
    };

    const ids =
      items?.sku?.consumptionItems?.map((i: any) => i.item_variant_id) || [];

    if (ids.length) filters.item_variant_id = ids.toString();

    try {
      await scmService.availableQuantity(filters);
    } catch (e) {
      console.log(e);
    }
  }
  function getDiscountApplicableInfo(items: any) {
    return {
      isDiscountApplicable:
        items?.sku?.isDiscountApplicable ??
        items?.isDiscountApplicable ??
        false,
      discountType: DiscountType.PERCENTAGE,
      discount: items?.sku?.discountPercent || 0,
    };
  }
  function syncRateCardDiscount(items: any) {
    const updated = itemsFromRateCard.map((obj: any) => {
      if (
        obj?.sku?.skuId === items?.sku?.skuId &&
        obj?.rateCardId === items?.rateCardId
      ) {
        return {
          ...obj,
          sku: {
            ...obj.sku,
            discountPercent: items?.sku?.discountPercent || 0,
          },
        };
      }
      return obj;
    });

    setItemsFromRateCard(updated);
  }
  function buildParameters(items: any) {
    return items?.sku?.parameters?.map((p: any) => ({
      parameterType: p,
      parameterValue: "",
    })) || [];
  }

  function buildAttachments(items: any) {
    return items?.sku?.attachments?.map((a: any) => ({
      documentType: a,
      documentUrl: "",
    })) || [];
  }
  function applySponsorship(tableData: any[]) {
    if (
      selectedAgreement?.sponsorshipPercent &&
      apiSchemaData?.orderType === MedexOrderType.CORPORATE_AGREEMENT
    ) {
      tableData.forEach((item: any) => {
        const total = item.unitPrice * item.quantity;
        const percent = Number(selectedAgreement?.sponsorshipPercent);

        item.totalAfterDiscount = ((100 - percent) * total) / 100;
        item.priceAfterDiscount = item.totalAfterDiscount;
        item.discountAmount = total - item.totalAfterDiscount;
        item.sponsorshipAmount = total * percent;
      });
    }
  }

  // async function onItemSelected(items: any) {
  //   try {
  //     let serviceValidate = false;
  //     if (
  //       items?.sku?.skuType === Sku_Type?.PACKAGE ||
  //       items?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE
  //     ) {
  //       if (
  //         items?.sku?.inclusions?.some(
  //           (objItems: any) =>
  //             objItems?.skuType === Sku_Type?.CONSULTATION &&
  //             (!objItems?.serviceType ||
  //               objItems?.serviceType === "" ||
  //               objItems?.serviceType === undefined ||
  //               objItems?.serviceType === null)
  //         )
  //       ) {
  //         serviceValidate = true;
  //       }
  //     } else if (
  //       items?.skuType === Sku_Type?.CONSULTATION &&
  //       (!items?.serviceType ||
  //         items?.serviceType === "" ||
  //         items?.serviceType === undefined ||
  //         items?.serviceType === null)
  //     ) {
  //       serviceValidate = true;
  //     }
  //     if (serviceValidate === true) {
  //       message.error(`Please configure the service type to consultation`, 5);
  //       return;
  //     }
  //     //#region
  //     items.skuPrice = 0;
  //     let getSkuData: any;
  //     if (items?.sku?.skuId !== null && items?.sku?.skuId !== undefined) {
  //       getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
  //         items.rateCardId,
  //         items?.sku?.skuId
  //       );
  //       items.sku = getSkuData?.data?.ratecardSku?.sku;
  //     }
  //     let itemStatus: boolean = false;
  //     let compareId: any;

  //     if (items?.sku?.skuType === Sku_Type.SCM_PACKAGE) {
  //       let filters: any = {};
  //       filters["location_id"] =
  //         loggedInUser?.decodedTokenInfo?.facility?.facilityId;
  //       let scm_item_ids: any = [];
  //       items?.sku?.consumptionItems.map((scm: any) => {
  //         scm_item_ids.push(scm.item_variant_id);
  //       });
  //       if (scm_item_ids?.length > 0)
  //         filters["item_variant_id"] = scm_item_ids.toString();
  //       filters["departmentId"] = items?.sku?.departmentInfo?.departmentId;

  //       try {
  //         await scmService.availableQuantity(filters);
  //       } catch (error) {
  //         console.log(error);
  //       }
  //     }

  //     let discountApplicableInfo = {
  //       isDiscountApplicable: items?.sku?.isDiscountApplicable
  //         ? items?.sku?.isDiscountApplicable
  //         : items?.isDiscountApplicable
  //           ? items?.isDiscountApplicable
  //           : false,
  //       discountType: DiscountType.PERCENTAGE,
  //       discount: items?.sku?.discountPercent ? items?.sku?.discountPercent : 0,
  //     };

  //     itemsFromRateCard?.map((objItems: any) => {
  //       if (
  //         objItems.sku?.skuId === items?.sku?.skuId &&
  //         objItems?.rateCardId === items?.rateCardId
  //       ) {
  //         // debugger;
  //         objItems.sku.discountPercent = items?.sku?.discountPercent
  //           ? items?.sku?.discountPercent
  //           : 0;
  //         return;
  //       }
  //     });
  //     setItemsFromRateCard(() => itemsFromRateCard);

  //     itemStatus = tableItemData?.some(
  //       (obj: any) =>
  //         obj?.itemId === items?.sku?.skuId &&
  //         obj?.rateCardInfo?.rateCardId === items?.rateCardId
  //     );

  //     if (!itemStatus) {
  //       if (items?.sku?.parameters?.length > 0) {
  //         items?.sku?.parameters?.map((params: any) => {
  //           let objparamsSchema: any = {
  //             parameterType: params,
  //             parameterValue: "",
  //           };
  //           parameters.push(objparamsSchema);
  //           objparamsSchema = {
  //             parameterType: "",
  //             parameterValue: "",
  //           };
  //         });
  //         setParameters(parameters);
  //       }

  //       if (items?.sku?.attachments?.length > 0) {
  //         items?.sku?.attachments?.map((params: any) => {
  //           let objAttachsSchema = {
  //             documentType: params,
  //             documentUrl: "",
  //           };
  //           attachmentInfo.push(objAttachsSchema);
  //           objAttachsSchema = {
  //             documentType: "",
  //             documentUrl: "",
  //           };
  //         });
  //         setAttachementInfo(attachmentInfo);
  //       }
  //       const group: any = {
  //         groupId: items?.skuGroup?.skuGroupId
  //           ? items?.skuGroup?.skuGroupId
  //           : items?.sku?.skuGroup?.skuGroupId,
  //         groupName: items?.skuGroup?.skuGroupName
  //           ? items?.skuGroup?.skuGroupName
  //           : items?.sku?.skuGroup?.skuGroupName
  //             ? items?.sku?.skuGroup?.skuGroupName
  //             : "Consultation",
  //         sacNumber: items?.sku?.sacCode
  //           ? items?.sku?.sacCode
  //           : items?.sku?.skuGroup?.sacNumber,
  //       };

  //       const subGroup = {
  //         subGroupId: items?.skuSubGroup?.skuSubGroupId
  //           ? items?.skuSubGroup?.skuSubGroupId
  //           : items?.sku?.skuSubGroup?.skuSubGroupId,
  //         subGroupName: items?.skuSubGroup?.skuSubGroupName
  //           ? items?.skuSubGroup?.skuSubGroupName
  //           : items?.sku?.skuSubGroup?.skuSubGroupName
  //             ? items?.sku?.skuSubGroup?.skuSubGroupName
  //             : items?.speciality,
  //       };

  //       if (!apiSchemaData?.discountInfo?.planId) {
  //       }
  //       const targetFacilityInfo = items?.targetFacilityInfo?.facilityId
  //         ? items?.targetFacilityInfo
  //         : {
  //           facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
  //           facilityName:
  //             loggedInUser?.decodedTokenInfo?.facility?.facilityName,
  //           facilityDisplayId:
  //             loggedInUser?.decodedTokenInfo?.facility?.facilityDisplayId,
  //           facilityCode:
  //             loggedInUser?.decodedTokenInfo?.facility?.facilityCode,
  //         };
  //       const chargeHeadInfo = {
  //         chargeHeadId: items?.sku?.chargeHeadInfo?.chargeHeadId
  //           ? items?.sku?.chargeHeadInfo?.chargeHeadId
  //           : items?.chargeHeadInfo?.chargeHeadId,
  //         chargeHeadName: items?.sku?.chargeHeadInfo?.chargeHeadName
  //           ? items?.sku?.chargeHeadInfo?.chargeHeadName
  //           : items?.chargeHeadInfo?.chargeHeadName,
  //       };
  //       const careProviderInfo = {
  //         careProviderId: items?.doctorId,
  //         careProviderName: items?.doctorName,
  //         careProviderDisplayId: items?.doctorDisplayId,
  //         specialityInfo: {
  //           specialityId: items?.specialityInfo?.specialityId,
  //           specialityName: items?.specialityInfo?.specialityName
  //             ? items?.specialityInfo?.specialityName
  //             : items?.speciality,
  //         },
  //         visitType: items?.typeOfVisit,
  //       };

  //       let lineItemsSchema: any = {
  //         rateCardInfo: {
  //           rateCardId: items?.rateCardId,
  //           rateCardName: items?.rateCardName,
  //         },

  //         itemId: items?.skuId
  //           ? items?.skuId
  //           : items?.sku?.skuId
  //             ? items?.sku?.skuId
  //             : items?.doctorId,
  //         itemName: items?.skuName
  //           ? items?.skuName
  //           : items?.sku?.skuName
  //             ? items?.sku?.skuName
  //             : items?.doctorName,
  //         itemCode: items?.skuCode ? items?.skuCode : items?.sku?.skuCode,
  //         itemDisplayId: items?.doctorDisplayId
  //           ? items?.doctorDisplayId
  //           : items?.skuDisplayId
  //             ? items?.skuDisplayId
  //             : items?.sku?.skuDisplayId,
  //         isIncrementAllowed: items?.isIncrementAllowed
  //           ? items?.isIncrementAllowed
  //           : items?.sku?.isIncrementAllowed,
  //         isDecrementAllowed: items?.isDecrementAllowed
  //           ? items?.isDecrementAllowed
  //           : items?.sku?.isDecrementAllowed,
  //         consumptionItems: items?.sku?.consumptionItems,
  //         itemDescription: items?.skuDescription
  //           ? items?.skuDescription
  //           : items?.sku?.skuDescription,
  //         itemType: items?.sku?.skuType ? items?.sku?.skuType : items?.skuType,
  //         serviceType: items?.sku?.serviceType
  //           ? items?.sku?.serviceType
  //           : items?.serviceType,
  //         chargeHeadInfo: chargeHeadInfo,
  //         sampleTypeInfo: {
  //           sampleTypeId: items?.sku?.sampleTypeInfo?.sampleTypeId
  //             ? items?.sku?.sampleTypeInfo?.sampleTypeId
  //             : items?.sampleTypeInfo?.sampleTypeId,
  //           sampleTypeName: items?.sku?.sampleTypeInfo?.sampleTypeName
  //             ? items?.sku?.sampleTypeInfo?.sampleTypeName
  //             : items?.sampleTypeInfo?.sampleTypeName,
  //         },
  //         departmentInfo: {
  //           departmentId: items?.sku?.departmentInfo?.departmentId
  //             ? items?.sku?.departmentInfo?.departmentId
  //             : items?.departmentInfo?.departmentId,
  //           departmentName: items?.sku?.departmentInfo?.departmentName
  //             ? items?.sku?.departmentInfo?.departmentName
  //             : items?.departmentInfo?.departmentName,
  //         },
  //         contrast: items?.sku?.contrast,
  //         requiredFilms: items?.sku?.requiredFilms,
  //         suggestedScmItems: items?.sku?.suggestedScmItems,
  //         filmsUsed: items?.sku?.filmsUsed,
  //         isHomeCollectionApplicable: items?.sku?.isHomeCollectionApplicable,
  //         isConsentRequired: items?.sku?.isConsentRequired,
  //         isCombinedTest: items?.sku?.isCombinedTest,
  //         careProviderInfo: careProviderInfo,
  //         status: LineItemStatus.CREATED,
  //         cancelRequestRaised: false,
  //         parameters: parameters,
  //         attachments: attachmentInfo,
  //         inclusions: items?.sku?.inclusions
  //           ? items?.sku?.inclusions
  //           : items?.inclusions
  //             ? items?.inclusions
  //             : [],

  //         unitPrice:
  //           items?.sku?.skuPrice ||
  //             (items?.newVisitTariff &&
  //               apiSchemaData?.orderType !== MedexOrderType.CUSTOM &&
  //               items?.visitCharge &&
  //               apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
  //             ? items?.sku?.skuPrice
  //               ? items?.sku?.skuPrice
  //               : items?.visitCharge
  //             : items?.skuPrice,
  //         quantity: items?.skuQuantity ? items?.sku?.itemQuantity : 1,
  //         price:
  //           items?.skuPrice * (items?.quantity ? items?.quantity : 1)
  //             ? items?.skuPrice * (items?.quantity ? items?.quantity : 1)
  //             : items?.sku?.skuPrice
  //               ? items?.sku?.skuPrice *
  //               (items?.sku?.quantity ? items?.sku?.quantity : 1)
  //               : items?.visitCharge * 1
  //                 ? items?.visitCharge * 1
  //                 : items?.skuPrice,
  //         group: group,
  //         subGroup: subGroup,
  //         taxGroupInfo: {
  //           taxGroupId: items?.sku?.taxGroup?.taxGroupId
  //             ? items?.sku?.taxGroup?.taxGroupId
  //             : items?.taxGroup?.taxGroupId,
  //           taxGroupName: items?.sku?.taxGroup?.taxGroupName
  //             ? items?.sku?.taxGroup?.taxGroupName
  //             : items?.taxGroup?.taxGroupName,
  //         },
  //         priceAfterDiscount:
  //           items?.sku?.isDiscountApplicable &&
  //             items?.sku?.discountPercent &&
  //             !apiSchemaData?.discountInfo?.planId
  //             ? items?.sku?.skuPrice * items?.sku?.skuQuantity -
  //             (items?.sku?.skuPrice *
  //               items?.sku?.skuQuantity *
  //               items?.sku?.discountPercent) /
  //             100
  //             : items?.sku?.skuPrice
  //               ? items?.sku?.skuPrice
  //               : items?.visitCharge,
  //         discountInfo: discountApplicableInfo,
  //         targetFacilityInfo: targetFacilityInfo,
  //         remarks: "",
  //         isCancelledAfterPostBill: false,
  //         taxAmount: 0,
  //         taxAfterDiscount: 0,
  //         sponsorshipAmount: 0,
  //         baseUnitPrice:
  //           items?.sku?.skuPrice ||
  //             (items?.newVisitTariff &&
  //               apiSchemaData?.orderType !== MedexOrderType.CUSTOM &&
  //               items?.visitCharge &&
  //               apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
  //             ? items?.sku?.skuPrice
  //               ? items?.sku?.skuPrice
  //               : items?.visitCharge
  //             : items?.skuPrice,
  //         discountAmount: 0,
  //         sponsorshipInfo: {
  //           sponsorship: selectedAgreement?.sponsershipPercentage
  //             ? selectedAgreement?.sponsershipPercentage
  //             : selectedAgreement?.sponsorshipPercent,
  //         },
  //         packageCategory: items?.sku?.packageCategory,
  //         isZenApplicable: items?.sku?.isZenApplicable,
  //       };

  //       if (lineItemsSchema.isIncrementAllowed === true) {
  //         lineItemsSchema.minimumUnitPrice = lineItemsSchema?.unitPrice;
  //       }
  //       if (lineItemsSchema.isDecrementAllowed === true) {
  //         lineItemsSchema.maximumUnitPrice = lineItemsSchema?.unitPrice;
  //       }
  //       if (consultationData?.sku?.skuType === Sku_Type.CONSULTATION) {
  //         lineItemsSchema.itemType = consultationData?.sku?.skuType;
  //         lineItemsSchema.itemId = consultationData?.sku?.skuId;
  //         lineItemsSchema.itemName = consultationData?.sku?.skuName;
  //       }

  //       selectedAgreement?.rateCards?.map((objRates: any) => {
  //         if (
  //           objRates?.rateCardId === items?.rateCardId &&
  //           objRates?.appliedType === "increment"
  //         ) {
  //           lineItemsSchema.price =
  //             Number(lineItemsSchema?.price) +
  //             (Number(objRates?.appliedValue) / 100) *
  //             Number(lineItemsSchema?.price);
  //           lineItemsSchema.unitPrice =
  //             Number(lineItemsSchema?.unitPrice) +
  //             (Number(objRates?.appliedValue) / 100) *
  //             Number(lineItemsSchema?.unitPrice);
  //         } else if (
  //           objRates?.rateCardId === items?.rateCardId &&
  //           objRates?.appliedType === "decrement"
  //         ) {
  //           lineItemsSchema.price =
  //             Number(lineItemsSchema?.price) -
  //             (Number(objRates?.appliedValue) / 100) *
  //             Number(lineItemsSchema?.price);
  //           lineItemsSchema.unitPrice =
  //             Number(lineItemsSchema?.unitPrice) -
  //             (Number(objRates?.appliedValue) / 100) *
  //             Number(lineItemsSchema?.unitPrice);
  //         }
  //       });

  //       if (
  //         items?.sku?.skuType === Sku_Type.PACKAGE ||
  //         items?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE
  //       ) {
  //         let inclusions: any = [];
  //         for (let j = 0; j < items?.sku?.inclusions?.length; j++) {
  //           let objInclusionsSchema: any = {};
  //           objInclusionsSchema.itemDisplayId =
  //             items?.sku?.inclusions?.[j]?.skuDisplayId;
  //           objInclusionsSchema.itemId = items?.sku?.inclusions?.[j]?.skuId;
  //           objInclusionsSchema.itemName = items?.sku?.inclusions?.[j]?.skuName;
  //           objInclusionsSchema.itemCode = items?.sku?.inclusions?.[j]?.skuCode;
  //           objInclusionsSchema.isCombinedTest =
  //             items?.sku?.inclusions?.[j]?.isCombinedTest;
  //           objInclusionsSchema.isConsentRequired =
  //             items?.sku?.inclusions?.[j]?.isConsentRequired;
  //           objInclusionsSchema.chargeHeadInfo =
  //             items?.sku?.inclusions?.[j]?.chargeHeadInfo;
  //           objInclusionsSchema.itemDescription =
  //             items?.sku?.inclusions?.[j]?.skuDescription;
  //           objInclusionsSchema.itemType = items?.sku?.inclusions?.[j]?.skuType;
  //           objInclusionsSchema.status = LineItemStatus.CREATED;
  //           (objInclusionsSchema.cancelRequestRaised = false),
  //             (objInclusionsSchema.statusLog = []);
  //           objInclusionsSchema.unitPrice =
  //             items?.sku?.inclusions?.[j]?.skuPrice;
  //           objInclusionsSchema.quantity = items?.sku?.inclusions?.[j]?.quantity
  //             ? items?.sku?.inclusions?.[j]?.quantity
  //             : 1;
  //           (objInclusionsSchema.requiredFilms =
  //             items?.sku?.inclusions?.[j]?.requiredFilms),
  //             (objInclusionsSchema.suggestedScmItems =
  //               items?.sku?.inclusions?.[j]?.suggestedScmItems),
  //             (objInclusionsSchema.price =
  //               items?.sku?.inclusions?.[j]?.skuPrice * 1);
  //           objInclusionsSchema.group = {
  //             groupId: items?.sku?.inclusions?.[j]?.skuGroup?.skuGroupId,
  //             groupName: items?.sku?.inclusions?.[j]?.skuGroup?.skuGroupName,
  //           };
  //           objInclusionsSchema.subGroup = {
  //             subGroupId:
  //               items?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupId,
  //             subGroupName:
  //               items?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
  //           };

  //           objInclusionsSchema.taxGroupInfo = items?.sku?.inclusions?.[j]
  //             .taxGroup
  //             ? items?.sku?.inclusions?.[j].taxGroup
  //             : "";
  //           (objInclusionsSchema.serviceType = items?.sku?.inclusions?.[j]
  //             ?.serviceType
  //             ? items?.sku?.inclusions?.[j]?.serviceType
  //             : items?.inclusions?.[j].serviceType),
  //             (objInclusionsSchema.sampleTypeInfo = {
  //               sampleTypeId: items?.sku?.inclusions?.[j]?.sampleTypeInfo
  //                 ?.sampleTypeId
  //                 ? items?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeId
  //                 : items?.inclusions?.[j].sampleTypeInfo?.sampleTypeId,
  //               sampleTypeName: items?.sku?.inclusions?.[j]?.sampleTypeInfo
  //                 ?.sampleTypeName
  //                 ? items?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeName
  //                 : items?.inclusions?.[j].sampleTypeInfo?.sampleTypeName,
  //             }),
  //             (objInclusionsSchema.departmentInfo = {
  //               departmentId: items?.sku?.inclusions?.[j]?.departmentInfo
  //                 ?.departmentId
  //                 ? items?.sku?.inclusions?.[j]?.departmentInfo?.departmentId
  //                 : items?.inclusions?.[j].departmentInfo?.departmentId,
  //               departmentName: items?.sku?.inclusions?.[j]?.departmentInfo
  //                 ?.departmentName
  //                 ? items?.sku?.inclusions?.[j]?.departmentInfo?.departmentName
  //                 : items?.inclusions?.[j].departmentInfo?.departmentName,
  //             }),
  //             (objInclusionsSchema.taxGroupInfo = items?.sku?.inclusions?.[j]
  //               .taxGroup
  //               ? items?.sku?.inclusions?.[j].taxGroup
  //               : "");
  //           inclusions.push(objInclusionsSchema);
  //         }

  //         lineItemsSchema.inclusions = inclusions;
  //       }

  //       setConsultationData({});

  //       let rateCardInfo = {
  //         rateCardName: items?.rateCardName,
  //         rateCardId: items?.rateCardId,
  //       };

  //       setApiSchemaData((apiSchemaData: any) => ({
  //         ...apiSchemaData,
  //         rateCardInfo: rateCardInfo,
  //       }));
  //       tableItemData.push({ ...lineItemsSchema });
  //     }

  //     if (
  //       selectedAgreement?.sponsorshipPercent &&
  //       apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT
  //     ) {
  //       tableItemData?.map((objLineItems: any) => {
  //         objLineItems.totalAfterDiscount =
  //           ((100 - Number(selectedAgreement?.sponsorshipPercent)) *
  //             (objLineItems?.unitPrice * objLineItems?.quantity)) /
  //           100;
  //         objLineItems.priceAfterDiscount =
  //           ((100 - Number(selectedAgreement?.sponsorshipPercent)) *
  //             (objLineItems?.unitPrice * objLineItems?.quantity)) /
  //           100;
  //         objLineItems.discountAmount =
  //           Number(objLineItems?.unitPrice * objLineItems?.quantity) -
  //           Number(objLineItems.totalAfterDiscount);
  //         objLineItems.sponsorshipAmount =
  //           Number(objLineItems?.unitPrice * objLineItems?.quantity) *
  //           Number(selectedAgreement?.sponsorshipPercent);
  //       });
  //     }

  //     if (
  //       apiSchemaData?.discountInfo?.planCategory ===
  //       DiscountApplyingAs.DiscretionaryDiscount
  //     ) {
  //       applyDiscountForDiscretionaryDiscount(
  //         apiSchemaData?.discountInfo,
  //         tableItemData
  //       );
  //     } else if (discountInfo?.planId) {
  //       applyDiscountPlan(discountInfo, tableItemData);
  //     }
  //     //#endregion

  //     setTableItemData([...tableItemData]);
  //     return tableItemData;
  //   } catch (error: any) {
  //     console.error(error);
  //   }
  // }

  async function applyDiscountForDiscretionaryDiscount(
    discount: any,
    lineItems: any
  ) {
    try {
      let tempApiData = { ...apiSchemaData };
      const updatedTableItemData = [];
      let registrationFee = 0;
      let tempTotalAfterDiscount = 0;
      for (let presentItem of lineItems) {
        if (presentItem.itemType !== Sku_Type.REGISTRATION) {
          if (
            presentItem?.discountInfo &&
            presentItem?.discountInfo?.isDiscountApplicable === true
          ) {
            presentItem.priceAfterDiscount =
              Number(presentItem?.priceAfterDiscount) *
              (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
            presentItem.totalAfterDiscount =
              Number(presentItem?.totalAfterDiscount) *
              (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
            presentItem.sponsorshipAmount =
              Number(presentItem?.sponsorshipAmount) *
              (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
            presentItem.customerToPay =
              (Number(presentItem?.customerToPay) *
                (100 - Number(presentItem?.discountInfo?.discount))) /
              100;
            presentItem.customerAmount =
              ((Number(presentItem?.customerAmount) *
                (100 - Number(presentItem?.discountInfo?.discount))) /
                100) *
              (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
          }
          presentItem.discountInfo.discountType = DiscountType.PERCENTAGE;
          presentItem.discountInfo.discount =
            discount?.discountInfo?.discountValue;
          presentItem.priceAfterDiscount =
            presentItem.unitPrice * presentItem.quantity -
            (presentItem.unitPrice *
              presentItem.quantity *
              discount?.discountInfo?.discountValue) /
            100;
          presentItem.totalAfterDiscount =
            presentItem?.priceAfterDiscount + presentItem?.taxAmount;
          tempTotalAfterDiscount =
            apiSchemaData?.totalAfterDiscount -
            (apiSchemaData?.totalAfterDiscount *
              discount?.discountInfo?.discountValue) /
            100;
          tempApiData.totalAfterDiscount = tempTotalAfterDiscount
            ? Number(tempTotalAfterDiscount.toFixed(2))
            : tempTotalAfterDiscount;
          tempApiData.discountInfo = discount;
          if (discount?.isApprovalRequired === true) {
            discount.discountStatus = DiscountStatus.pending;
            tempApiData.discountInfo.discountStatus = DiscountStatus.pending;
          } else {
            discount.discountStatus = DiscountStatus.canProceed;
            tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
          }
          setDiscountInfo({ ...discount });
        } else {
          apiSchemaData.totalAfterDiscount =
            apiSchemaData?.totalAfterDiscount -
            presentItem?.unitPrice * presentItem?.quantity;
          presentItem.discountInfo =
            presentItem?.isDiscountApplicable === false
              ? {}
              : presentItem?.discountInfo;
          registrationFee =
            Number(presentItem?.unitPrice) * Number(presentItem?.quantity);
          presentItem.priceAfterDiscount = presentItem?.totalAfterDiscount;
        }
        if (
          lineItems?.length === 1 &&
          presentItem.itemType === Sku_Type.REGISTRATION
        ) {
          tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
        } else {
          tempApiData.discountInfo = discount;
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
      apiSchemaData.lineItems = updatedTableItemData;
      setTableItemData([...updatedTableItemData]);
      setApiSchemaData({ ...tempApiData });

      setDiscountInfo({ ...discount });

    } catch (error: any) {
      console.error(error);
    }
  }

  async function applyDiscountPlan(discountPlanInfo: any, lineItems: any) {
    try {
      // debugger;
      let tempTableItemData = [...lineItems];
      setTableItemData([...lineItems]);
      if (
        discountPlanInfo?.planId !== undefined &&
        discountPlanInfo?.planCategory !==
        DiscountApplyingAs?.DiscretionaryDiscount
      ) {
        for (const lineItem of tempTableItemData) {
          // debugger;
          if (lineItem?.discountInfo?.isDiscountApplicable === true) {
            const { discountType, discountValue, discountRule }: any =
              await getDiscounntValue(lineItem, discountPlanInfo);

            lineItem.discountInfo.discountType = discountType
              ? discountType
              : DiscountType?.PERCENTAGE;
            lineItem.discountInfo.discount = discountValue ? discountValue : 0;
            lineItem.discountInfo.discountRule = discountRule;
          }
        }
        let appliedDiscountRuleCount = 0;
        tempTableItemData.forEach((item: any) => {
          item?.discountInfo?.discountRule
            ? (appliedDiscountRuleCount = appliedDiscountRuleCount + 1)
            : (appliedDiscountRuleCount = appliedDiscountRuleCount);
        });

        if (appliedDiscountRuleCount) {
          let priceOfItemLessThanDiscount = false;
          tempTableItemData?.map((res) => {
            if (res?.discountInfo?.isDiscountApplicable) {
              if (res?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
                res.priceAfterDiscount =
                  res?.unitPrice * res?.quantity -
                  (res?.unitPrice *
                    res?.quantity *
                    res?.discountInfo?.discount) /
                  100;
                res.priceAfterDiscount = returnNumberInDecimal(
                  res?.priceAfterDiscount
                );
              } else if (
                res?.discountInfo?.discountType === DiscountType.RUPEE
              ) {
                let tempPriceAfterDiscount =
                  res?.unitPrice * res?.quantity - res?.discountInfo?.discount;

                if (tempPriceAfterDiscount < 0) {
                  itemsFromRateCard?.map((rateCardItem: any) => {
                    if (
                      rateCardItem?.sku?.skuId == res.itemId &&
                      rateCardItem?.rateCardId == res?.rateCardInfo?.rateCardId
                    ) {
                      res.discountInfo.discount =
                        rateCardItem?.sku?.discountPercent;
                      res.discountInfo.discountType = DiscountType.PERCENTAGE;
                      res.priceAfterDiscount = rateCardItem?.sku
                        ?.discountPercent
                        ? rateCardItem?.sku?.skuPrice *
                        rateCardItem?.sku?.skuQuantity -
                        (rateCardItem?.sku?.skuPrice *
                          rateCardItem?.sku?.skuQuantity *
                          rateCardItem?.sku?.discountPercent) /
                        100
                        : rateCardItem?.sku?.skuPrice;
                      res.priceAfterDiscount = returnNumberInDecimal(
                        res?.priceAfterDiscount
                      );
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
              planCategory: discountPlanInfo?.planCategory
                ? discountPlanInfo?.planCategory
                : discountPlanInfo?.planName,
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
            // apiSchemaData.discountInfo = tempDiscInfo;

            // setDiscountInfo({ ...tempDiscInfo });

            // console.log("tempTableItemData999", tempTableItemData, apiSchemaData)
            setTableItemData([...tempTableItemData]);
            setApiSchemaData((prev: any) => ({
              ...prev,
              discountInfo: tempDiscInfo
            }));
          } else if (priceOfItemLessThanDiscount) {
            message.error(
              `Discount not applicable for items which has less price than discount.`,
              5
            );

            setDiscountInfo({});

          }
          // setApiSchemaData({ ...apiSchemaData });
        } else {

          setDiscountInfo({});

          setApiSchemaData((prev: any) => ({
            ...prev,
            discountInfo: {}
          }));
          message.error(
            `Disocunt plan is not applicable to any of the items.`,
            5
          );
        }
      } else {
        applyDiscountForDiscretionaryDiscount(
          discountPlanInfo,
          tempTableItemData
        );
      }
    } catch (error: any) {
      console.error(error);
    }
  }
  console.log(apiSchemaData, discountInfo, "apiSchemaDataapiSchemaData");

  async function getDiscounntValue(itemData: any, item: any) {
    try {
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
        } else if (
          discObject?.[j]?.applicableType ===
          DISCOUNT_APPLICABLE_TYPE.SKU_GROUP &&
          itemData?.group?.groupId === discObject?.[j]?.applicableToId
        ) {
          discountValue = discObject?.[j]?.discountValue;
          discountType = discObject?.[j]?.discountType;
          discountRule = discObject?.[j];
        } else if (
          discObject?.[j]?.applicableType ===
          DISCOUNT_APPLICABLE_TYPE.SKU_SUB_GROUP &&
          itemData?.subGroup?.subGroupId === discObject?.[j]?.applicableToId
        ) {
          discountValue = discObject?.[j]?.discountValue;
          discountType = discObject?.[j]?.discountType;
          discountRule = discObject?.[j];
        } else if (
          discObject?.[j]?.applicableType === DISCOUNT_APPLICABLE_TYPE.SKU &&
          itemData?.itemId === discObject?.[j]?.applicableToId
        ) {
          discountValue = discObject?.[j]?.discountValue;
          discountType = discObject?.[j]?.discountType;
          discountRule = discObject?.[j];
        }
        if (discObject?.length === j + 1) {
          return {
            discountType: discountType,
            discountValue: discountValue,
            discountRule: discObject?.[j],
          };
        }
      }
    } catch (error: any) {
      console.error(error);
    }
  }

  const addQuantity = () => {
    setAlertMessageStatusForQuantity(true);
    setAlertMessageForQuantity("Are you sure want to Add Another Item");
  };

  async function fetchItems(
    page: number,
    pageSize: number,
    sortOrder: "asc" | "desc"
  ): Promise<{ data: any[]; total: number }> {
    return new Promise((resolve) => {
      setTimeout(async () => {
        let ratecardIds: any = rateCards.map((item: any) => item.rateCardId);
        if (selectedAgreement) {
          ratecardIds = selectedAgreement?.rateCards?.map(
            (item: any) => item.rateCardId
          );
        }
        let payload: any = {
          ratecardIds: ratecardIds.join(","),
          skuGroupId: groupState.selectedGroup,
          skuSubGroupId: groupState.selectedSubGroup,
          limit: pageSize,
          skip: page,
          sort: sortOrder,
        };
        let result: any = await ratecardService.rateCardSkuByText(payload);
        const { list, count } = result.data.skus;
        setTotalCount(count || 0);
        if (list) {
          const renderedList = list?.map((item: any, i: number) => {
            const index = (page - 1) * pageSize + i + 1;
            return {
              key: String(index),
              name: item.sku.skuName,
            };
          });
          resolve({ data: renderedList, total: count });
        } else {
          message.error("No items found for the selected criteria.");
          return resolve({ data: [], total: 0 });
        }
      }, 800);
    });
  }

  return (
    <>
      <div className="flex gap-4 items-center pb-2">
        <div className="flex flex-col gap-1 items-start">
          <label htmlFor="itemSearch" className="text-md font-semibold">
            Search and Add an Item
          </label>
          <DebounceSelect
            disabled={
              discountApprover && Object.keys(discountApprover).length > 0
            }
            value={null}
            id="itemSearch"
            optionKey="skuId"
            placeholder="Search and Add an Item"
            noFoundContent="No Item Found"
            className="w-80"
            fetchOptions={getItemsFromRateCards}
            onChange={(value: any) => addItemToLineitem(value)}
            optionRender={customOptionRender}
          />
        </div>
        {searchItemFrom === SearchItemFrom.RATE_CARD ? (
          <div className="flex flex-col gap-1 items-start">
            <label htmlFor="selectGroup" className="text-md font-semibold">
              Group
            </label>
            <Select
              allowClear
              id="selectGroup"
              value={groupState.selectedGroup}
              onChange={(e: any) => handleGroupSelection(e)}
              placeholder="Select Group"
              className="w-64"
            >
              {groupState.groups
                ? groupState.groups
                  ?.sort((a: any, b: any) =>
                    a?.skuGroupName?.localeCompare(b?.skuGroupName)
                  )
                  ?.map((res: any, idx: any) => {
                    return (
                      <Select.Option key={idx} value={res?.skuGroupId}>
                        {res?.skuGroupName}
                      </Select.Option>
                    );
                  })
                : ""}
            </Select>
          </div>
        ) : null}
        {groupState.selectedGroup &&
          groupState.selectedGroup !== "Select All" ? (
          searchItemFrom === SearchItemFrom.RATE_CARD ? (
            <div className="flex flex-col gap-1">
              <label htmlFor="subGroup" className="text-md font-semibold">
                Sub-Group
              </label>
              <Select
                id="subGroup"
                value={groupState.selectedSubGroup}
                allowClear
                onChange={(e: any) =>
                  groupDispatch({ type: "selected-sub-group", value: e })
                }
                placeholder="Select Sub-Group"
                className="w-60"
              >
                {groupState.subGroups
                  ? groupState.subGroups
                    ?.sort((a: any, b: any) =>
                      a?.skuSubGroupName?.localeCompare(b?.skuSubGroupName)
                    )
                    ?.map((res: any, idx: any) => {
                      return (
                        <Select.Option key={idx} value={res?.skuSubGroupId}>
                          {res?.skuSubGroupName}
                        </Select.Option>
                      );
                    })
                  : ""}
              </Select>
            </div>
          ) : null
        ) : (
          " "
        )}
        <div className="flex flex-col gap-1 w-full">
          <label>&nbsp;</label>
          <Button
            onClick={() => setShowDrawer(true)}
            className="rounded-md bg-primary-300 border-primary-300 text-white font-semibold w-max"
          >
            View Items
          </Button>
        </div>
      </div>
      <Drawer
        title="Items List"
        width={500}
        destroyOnClose={true}
        open={showDrawer}
        onClose={() => setShowDrawer(false)}
      >
        <InfiniteScrollWindow
          refreshKey={showDrawer}
          columns={[
            { title: "S.No", dataIndex: "key", width: "12%" },
            { title: "Item Name", dataIndex: "name", width: "80%" },
          ]}
          fetchData={fetchItems}
          height={620}
          count={totalCount}
          pageSize={20}
        />
      </Drawer>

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
    </>
  );
};
export default BillAddItem;
