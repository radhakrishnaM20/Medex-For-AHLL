import moment from "moment";
import { useEffect } from "react";

import { DISCOUNT_APPLICABLE_TYPE, DISCOUNT_TYPES, DiscountStatus, DiscountType, LineItemStatus, MedexOrderType } from "../models/MedexOrder";
import { Sku_Category, Sku_Type } from "../models/MedexSku";
import iamService from "../services/iam.service";
import scmService from "../services/scm.service";
import { returnNumberInDecimal } from "../components/Billing/ReUsableFunctions";
import { PREFERENCE_TYPES } from "../constants";

export const handleInputChange = (
  event: React.ChangeEvent<HTMLInputElement>,
  setState: React.Dispatch<React.SetStateAction<string>>
) => {
  setState(event.target.value);
};


export const onItemSelectionHadler = async (objItem: any, objTableItemData: any, setParameters: any, setAttachementInfo: any, parameters: any, attachmentInfo: any, apiSchemaData: any, consultationData?: any, getScopes?: any, itemsFromRateCard?: any) => {

  objItem.skuPrice = 0;
  let getSkuData: any;
  if (objItem?.sku?.skuId !== null && objItem?.sku?.skuId !== undefined && objItem?.sku?.packageCategory !== Sku_Category?.CORPORATE_PACKAGE) {
    getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
      objItem.rateCardId,
      objItem?.sku?.skuId
    );
    console.log(getSkuData, "getSkuData-123");
    objItem.sku = getSkuData?.data?.ratecardSku?.sku;
  }
  let itemStatus: boolean = false;
  let compareId: any;

  if (objItem?.sku?.skuType === Sku_Type.SCM_PACKAGE) {
    let filters: any = {};
    filters["location_id"] =
      apiSchemaData?.facilityInfo?.facilityId;
    let scm_item_ids: any = [];
    objItem?.sku?.consumptionItems.map((scm: any) => {
      scm_item_ids.push(scm.item_variant_id);
    });
    if (scm_item_ids?.length > 0)
      filters["item_variant_id"] = scm_item_ids.toString();
    filters["departmentId"] = objItem?.sku?.departmentInfo?.departmentId
    console.log(filters, `filtersfiltersfilters`)

    try {
      await scmService.availableQuantity(filters);
    } catch (error) {
      console.log(error)
    }
  }

  // console.log("items?.sku?.isDiscountApplicable", objItem?.isDiscountApplicable)

  let discountApplicableInfo: any = {
    isDiscountApplicable: objItem?.sku?.isDiscountApplicable
      ? objItem?.sku?.isDiscountApplicable
      : objItem?.isDiscountApplicable ? objItem?.isDiscountApplicable : false,
    discountType: DiscountType.PERCENTAGE,
    discount: objItem?.sku?.discountPercent ? objItem?.sku?.discountPercent : 0,

  };

  itemStatus = objTableItemData?.some((obj: any) => (obj?.itemId === objItem?.sku?.skuId && obj?.packageCategory !== Sku_Category?.CORPORATE_PACKAGE && obj?.rateCardInfo?.rateCardId === objItem?.rateCardId) || (obj?.itemId === objItem?.sku?.skuId && obj?.packageCategory === Sku_Category?.CORPORATE_PACKAGE));

  if (!itemStatus) {
    if (objItem?.sku?.parameters?.length > 0) {
      objItem?.sku?.parameters?.map((params: any) => {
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

    if (objItem?.sku?.attachments?.length > 0) {
      objItem?.sku?.attachments?.map((params: any) => {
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
      groupId: objItem?.skuGroup?.skuGroupId
        ? objItem?.skuGroup?.skuGroupId
        : objItem?.sku?.skuGroup?.skuGroupId,
      groupName: objItem?.skuGroup?.skuGroupName
        ? objItem?.skuGroup?.skuGroupName
        : objItem?.sku?.skuGroup?.skuGroupName
          ? objItem?.sku?.skuGroup?.skuGroupName
          : "Consultation",
      sacNumber: objItem?.sku?.skuGroup?.sacNumber,
    };

    const subGroup = {
      subGroupId: objItem?.skuSubGroup?.skuSubGroupId
        ? objItem?.skuSubGroup?.skuSubGroupId
        : objItem?.sku?.skuSubGroup?.skuSubGroupId,
      subGroupName: objItem?.skuSubGroup?.skuSubGroupName
        ? objItem?.skuSubGroup?.skuSubGroupName
        : objItem?.sku?.skuSubGroup?.skuSubGroupName
          ? objItem?.sku?.skuSubGroup?.skuSubGroupName
          : objItem?.speciality,
    };

    if (!apiSchemaData?.discountInfo?.planId) {
    }
    const targetFacilityInfo = objItem?.targetFacilityInfo?.facilityId
      ? objItem?.targetFacilityInfo
      : {
        facilityId: apiSchemaData?.facilityInfo?.facilityId,
        facilityName:
          apiSchemaData?.facilityInfo?.facilityName,
      };
    const chargeHeadInfo = {
      chargeHeadId: objItem?.sku?.chargeHeadInfo?.chargeHeadId ? objItem?.sku?.chargeHeadInfo?.chargeHeadId : objItem?.chargeHeadInfo?.chargeHeadId,
      chargeHeadName: objItem?.sku?.chargeHeadInfo?.chargeHeadName ? objItem?.sku?.chargeHeadInfo?.chargeHeadName : objItem?.chargeHeadInfo?.chargeHeadName,
    };
    const careProviderInfo = {
      careProviderId: objItem?.doctorId,
      careProviderName: objItem?.doctorName,
      careProviderDisplayId: objItem?.doctorDisplayId,
      specialityInfo: {
        specialityId: objItem?.specialityInfo?.specialityId,
        specialityName: objItem?.specialityInfo?.specialityName
          ? objItem?.specialityInfo?.specialityName
          : objItem?.speciality,
      },
      visitType: objItem?.typeOfVisit,
    };

    let agreementInfo = {
      aggrementId: apiSchemaData?.agreementInfo?.agreementId,
      aggrementName: apiSchemaData?.agreementInfo?.agreementName,
    };

    const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;

    let taxTypes = getScopes?.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.TAX_TYPES
    )?.preferenceInfo?.taxTypes;

    let lineItemsSchema = {
      agreementInfo: agreementInfo,
      rateCardInfo: {
        rateCardId: objItem?.rateCardId,
        rateCardName: objItem?.rateCardName,
      },

      itemId: objItem?.skuId
        ? objItem?.skuId
        : objItem?.sku?.skuId
          ? objItem?.sku?.skuId
          : objItem?.doctorId,
      itemName: objItem?.skuName
        ? objItem?.skuName
        : objItem?.sku?.skuName
          ? objItem?.sku?.skuName
          : objItem?.doctorName,
      itemCode: objItem?.skuCode ? objItem?.skuCode : objItem?.sku?.skuCode,
      itemDisplayId: objItem?.doctorDisplayId ? objItem?.doctorDisplayId : objItem?.skuDisplayId ? objItem?.skuDisplayId : objItem?.sku?.skuDisplayId,
      isIncrementAllowed: objItem?.isIncrementAllowed
        ? objItem?.isIncrementAllowed
        : objItem?.sku?.isIncrementAllowed,
      isDecrementAllowed: objItem?.isDecrementAllowed
        ? objItem?.isDecrementAllowed
        : objItem?.sku?.isDecrementAllowed,
      consumptionItems: objItem?.sku?.consumptionItems,
      itemDescription: objItem?.skuDescription
        ? objItem?.skuDescription
        : objItem?.sku?.skuDescription,
      itemType: objItem?.sku?.skuType ? objItem?.sku?.skuType : objItem?.skuType,
      serviceType: objItem?.sku?.serviceType
        ? objItem?.sku?.serviceType
        : objItem?.serviceType,
      chargeHeadInfo: chargeHeadInfo,
      sampleTypeInfo: {
        sampleTypeId: objItem?.sku?.sampleTypeInfo?.sampleTypeId
          ? objItem?.sku?.sampleTypeInfo?.sampleTypeId
          : objItem?.sampleTypeInfo?.sampleTypeId,
        sampleTypeName: objItem?.sku?.sampleTypeInfo?.sampleTypeName
          ? objItem?.sku?.sampleTypeInfo?.sampleTypeName
          : objItem?.sampleTypeInfo?.sampleTypeName,
      },
      departmentInfo: {
        departmentId: objItem?.sku?.departmentInfo?.departmentId
          ? objItem?.sku?.departmentInfo?.departmentId
          : objItem?.departmentInfo?.departmentId,
        departmentName: objItem?.sku?.departmentInfo?.departmentName
          ? objItem?.sku?.departmentInfo?.departmentName
          : objItem?.departmentInfo?.departmentName,
      },
      contrast: objItem?.sku?.contrast,
      requiredFilms: objItem?.sku?.requiredFilms,
      suggestedScmItems: objItem?.sku?.suggestedScmItems,
      filmsUsed: objItem?.sku?.filmsUsed,
      isHomeCollectionApplicable: objItem?.sku?.isHomeCollectionApplicable,
      isConsentRequired: objItem?.sku?.isConsentRequired,
      isCombinedTest: objItem?.sku?.isCombinedTest,
      careProviderInfo: careProviderInfo,
      status: LineItemStatus.CREATED,
      cancelRequestRaised: false,
      parameters: parameters,
      attachments: attachmentInfo,
      inclusions: objItem?.sku?.inclusions
        ? objItem?.sku?.inclusions
        : objItem?.inclusions
          ? objItem?.inclusions
          : [],

      unitPrice:
        objItem?.sku?.skuPrice ||
          (objItem?.newVisitTariff &&
            objItem?.visitCharge &&
            apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
          ? objItem?.sku?.skuPrice
            ? objItem?.sku?.skuPrice
            : objItem?.visitCharge
          : objItem?.skuPrice,
      quantity: objItem?.skuQuantity ? objItem?.sku?.itemQuantity : 1,
      price:
        objItem?.skuPrice * (objItem?.quantity ? objItem?.quantity : 1)
          ? objItem?.skuPrice * (objItem?.quantity ? objItem?.quantity : 1)
          : objItem?.sku?.skuPrice
            ? objItem?.sku?.skuPrice *
            (objItem?.sku?.quantity ? objItem?.sku?.quantity : 1)
            : objItem?.visitCharge * 1
              ? objItem?.visitCharge * 1
              : objItem?.skuPrice,
      group: group,
      subGroup: subGroup,
      taxGroupInfo: {
        taxGroupId: objItem?.sku?.taxGroup?.taxGroupId
          ? objItem?.sku?.taxGroup?.taxGroupId
          : objItem?.taxGroup?.taxGroupId,
        taxGroupName: objItem?.sku?.taxGroup?.taxGroupName
          ? objItem?.sku?.taxGroup?.taxGroupName
          : objItem?.taxGroup?.taxGroupName,
      },
      priceAfterDiscount:
        objItem?.sku?.isDiscountApplicable &&
          objItem?.sku?.discountPercent &&
          !apiSchemaData?.discountInfo?.planId
          ? objItem?.sku?.skuPrice * objItem?.sku?.skuQuantity -
          (objItem?.sku?.skuPrice *
            objItem?.sku?.skuQuantity *
            objItem?.sku?.discountPercent) /
          100
          : objItem?.sku?.skuPrice
            ? objItem?.sku?.skuPrice
            : objItem?.visitCharge,
      discountInfo: discountApplicableInfo,
      targetFacilityInfo: targetFacilityInfo,
      remarks: "",
      isCancelledAfterPostBill: false,
      taxAmount: 0,
      taxAfterDiscount: 0,
      sponsorshipAmount: 0,
      customerAmount: 0,
      baseUnitPrice:
        objItem?.sku?.skuPrice ||
          (objItem?.newVisitTariff &&
            apiSchemaData?.orderType !== MedexOrderType.CUSTOM &&
            objItem?.visitCharge &&
            apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
          ? objItem?.sku?.skuPrice
            ? objItem?.sku?.skuPrice
            : objItem?.visitCharge
          : objItem?.skuPrice,
      discountAmount: 0,
      sponsorshipInfo: {
        sponsorship: Number(apiSchemaData?.agreementInfo?.sponsorshipPercent),
      },
      packageCategory: objItem?.sku?.packageCategory,
      isZenApplicable: objItem?.sku?.isZenApplicable,
      minimumUnitPrice: objItem?.sku?.unitPrice,
      maximumUnitPrice: objItem?.sku?.unitPrice,
      netValue: 0,
      totalAfterDiscount: 0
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

    apiSchemaData?.rateCards?.map((objRates: any) => {
      if (objRates?.rateCardId === objItem?.rateCardId && objRates?.appliedType === 'increment') {
        lineItemsSchema.price = Number(lineItemsSchema?.price) + (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.price));
        lineItemsSchema.unitPrice = Number(lineItemsSchema?.unitPrice) + (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.unitPrice));
      }
      else if (objRates?.rateCardId === objItem?.rateCardId && objRates?.appliedType === 'decrement') {
        lineItemsSchema.price = Number(lineItemsSchema?.price) - (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.price));
        lineItemsSchema.unitPrice = Number(lineItemsSchema?.unitPrice) - (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.unitPrice));
      }
    });

    if (objItem?.sku?.skuType === Sku_Type.PACKAGE || objItem?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE) {
      let inclusions: any = [];
      for (let j = 0; j < objItem?.sku?.inclusions?.length; j++) {
        let objInclusionsSchema: any = {};
        objInclusionsSchema.itemDisplayId = objItem?.sku?.inclusions?.[j]?.skuDisplayId;
        objInclusionsSchema.itemId = objItem?.sku?.inclusions?.[j]?.skuId;
        objInclusionsSchema.itemName = objItem?.sku?.inclusions?.[j]?.skuName;
        objInclusionsSchema.itemCode = objItem?.sku?.inclusions?.[j]?.skuCode;
        objInclusionsSchema.isCombinedTest =
          objItem?.sku?.inclusions?.[j]?.isCombinedTest;
        objInclusionsSchema.isConsentRequired =
          objItem?.sku?.inclusions?.[j]?.isConsentRequired;
        objInclusionsSchema.chargeHeadInfo =
          objItem?.sku?.inclusions?.[j]?.chargeHeadInfo;
        objInclusionsSchema.itemDescription =
          objItem?.sku?.inclusions?.[j]?.skuDescription;
        objInclusionsSchema.itemType = objItem?.sku?.inclusions?.[j]?.skuType;
        objInclusionsSchema.status = LineItemStatus.CREATED;
        (objInclusionsSchema.cancelRequestRaised = false),
          (objInclusionsSchema.statusLog = []);
        objInclusionsSchema.unitPrice = objItem?.sku?.inclusions?.[j]?.skuPrice;
        objInclusionsSchema.quantity = objItem?.sku?.inclusions?.[j]?.quantity
          ? objItem?.sku?.inclusions?.[j]?.quantity
          : 1;
        objInclusionsSchema.requiredFilms = objItem?.sku?.inclusions?.[j]?.requiredFilms,
          objInclusionsSchema.suggestedScmItems = objItem?.sku?.inclusions?.[j]?.suggestedScmItems,
          objInclusionsSchema.price = objItem?.sku?.inclusions?.[j]?.skuPrice * 1;
        objInclusionsSchema.group = {
          groupId: objItem?.sku?.inclusions?.[j]?.skuGroup?.skuGroupId,
          groupName: objItem?.sku?.inclusions?.[j]?.skuGroup?.skuGroupName,
        };
        objInclusionsSchema.subGroup = {
          subGroupId: objItem?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupId,
          subGroupName:
            objItem?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
        };

        objInclusionsSchema.taxGroupInfo = objItem?.sku?.inclusions?.[j]
          .taxGroup
          ? objItem?.sku?.inclusions?.[j].taxGroup
          : "";
        (objInclusionsSchema.serviceType = objItem?.sku?.inclusions?.[j]
          ?.serviceType
          ? objItem?.sku?.inclusions?.[j]?.serviceType
          : objItem?.inclusions?.[j].serviceType),
          (objInclusionsSchema.sampleTypeInfo = {
            sampleTypeId: objItem?.sku?.inclusions?.[j]?.sampleTypeInfo
              ?.sampleTypeId
              ? objItem?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeId
              : objItem?.inclusions?.[j].sampleTypeInfo?.sampleTypeId,
            sampleTypeName: objItem?.sku?.inclusions?.[j]?.sampleTypeInfo
              ?.sampleTypeName
              ? objItem?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeName
              : objItem?.inclusions?.[j].sampleTypeInfo?.sampleTypeName,
          }),
          (objInclusionsSchema.departmentInfo = {
            departmentId: objItem?.sku?.inclusions?.[j]?.departmentInfo
              ?.departmentId
              ? objItem?.sku?.inclusions?.[j]?.departmentInfo?.departmentId
              : objItem?.inclusions?.[j].departmentInfo?.departmentId,
            departmentName: objItem?.sku?.inclusions?.[j]?.departmentInfo
              ?.departmentName
              ? objItem?.sku?.inclusions?.[j]?.departmentInfo?.departmentName
              : objItem?.inclusions?.[j].departmentInfo?.departmentName,
          }),
          (objInclusionsSchema.taxGroupInfo = objItem?.sku?.inclusions?.[j]
            .taxGroup
            ? objItem?.sku?.inclusions?.[j].taxGroup
            : "");
        inclusions.push(objInclusionsSchema);
      }

      lineItemsSchema.inclusions = inclusions;
    }

    const { taxAmount, taxGroup, taxAfterDiscount, taxAmounts } = await getTaxAmount(lineItemsSchema, taxGroups, taxTypes);
    lineItemsSchema.taxAmount = Number(taxAmount?.toFixed(2));
    lineItemsSchema.taxAfterDiscount = Number(taxAfterDiscount?.toFixed(2));
    // lineItemsSchema.taxAmounts = taxAmounts;
    lineItemsSchema.netValue = Number((Number(
      (
        taxAmount
          ? taxAmount
          : 0) + (lineItemsSchema?.price ? lineItemsSchema.price : 0)
    ))?.toFixed(2));
    lineItemsSchema.priceAfterDiscount = Number(lineItemsSchema?.price ? lineItemsSchema.price : 0);
    lineItemsSchema.totalAfterDiscount = Number(Number(lineItemsSchema.netValue?.toFixed(2)));
    if (apiSchemaData?.discountInfo?.discountStatus !== DiscountStatus?.rejected && apiSchemaData?.discountInfo?.planCategory !== DISCOUNT_TYPES?.DISCRETIONARY) {
      ApplyingDicountPlan(lineItemsSchema, apiSchemaData, itemsFromRateCard);
    }

    objTableItemData.push({ ...lineItemsSchema });
  }

  if (apiSchemaData?.agreementInfo?.sponsorshipPercent && apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
    objTableItemData?.map((objLineItems: any) => {
      objLineItems.totalAfterDiscount = (objLineItems?.unitPrice * objLineItems?.quantity);
      objLineItems.priceAfterDiscount = (objLineItems?.unitPrice * objLineItems?.quantity);
      objLineItems.discountAmount = Number((objLineItems?.unitPrice * objLineItems?.quantity)) - Number(objLineItems.totalAfterDiscount);
      objLineItems.sponsorshipAmount = Number(objLineItems?.totalAfterDiscount) * (Number(apiSchemaData?.agreementInfo?.sponsorshipPercent));
      objLineItems.customerAmount = Number(objLineItems?.totalAfterDiscount) * (100 - Number(apiSchemaData?.agreementInfo?.sponsorshipPercent)) / 100;
    });
  }
  return objTableItemData;
};

const ApplyingDicountPlan = async (lineItemsSchema: any, apiSchemaData: any, itemsFromRateCard?: any) => {
  let planInfo: any;
  if (apiSchemaData?.discountInfo?.planId && apiSchemaData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
    planInfo = await iamService.getDiscountPlanInfo(
      apiSchemaData?.discountInfo?.planId
    );
  }
  if (apiSchemaData?.discountInfo?.discountStatus !== DiscountStatus?.rejected && apiSchemaData?.discountInfo?.planCategory !== DISCOUNT_TYPES?.DISCRETIONARY) {
    if (lineItemsSchema?.discountInfo?.isDiscountApplicable === true) {
      const { discountType, discountValue, discountRule }: any = await getDiscounntValue(
        lineItemsSchema,
        planInfo?.data?.discountPlan
      );
      console.log(discountType, discountValue, discountRule, "getDiscounntValuegetDiscounntValue");
      lineItemsSchema.discountInfo.discountType = discountType
        ? discountType
        : DiscountType?.PERCENTAGE;
      lineItemsSchema.discountInfo.discount = discountValue ? discountValue : 0;
      lineItemsSchema.discountInfo.discountRule = discountRule

      //here we are checking the validation of discount applicable possiblilities

      if (lineItemsSchema.discountInfo.discountRule?.length > 0) {
        let priceOfItemLessThanDiscount = false;

        if (lineItemsSchema?.discountInfo?.isDiscountApplicable) {
          if (lineItemsSchema?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
            lineItemsSchema.priceAfterDiscount =
              (lineItemsSchema?.unitPrice * lineItemsSchema?.quantity) -
              ((lineItemsSchema?.unitPrice * lineItemsSchema?.quantity) * lineItemsSchema?.discountInfo?.discount) /
              100;
            lineItemsSchema.priceAfterDiscount = returnNumberInDecimal(
              lineItemsSchema?.priceAfterDiscount
            );
          } else if (lineItemsSchema?.discountInfo?.discountType === DiscountType.RUPEE) {
            let tempPriceAfterDiscount =
              (lineItemsSchema?.unitPrice * lineItemsSchema?.quantity) - lineItemsSchema?.discountInfo?.discount;

            if (tempPriceAfterDiscount < 0 && lineItemsSchema?.rateCardInfo?.rateCardId) {
              ApplyRateCardWiseDicount(itemsFromRateCard, lineItemsSchema);
              priceOfItemLessThanDiscount = true;
            } else {
              priceOfItemLessThanDiscount = false;
            }
          }
        }
      }
    }
  }
}
const ApplyRateCardWiseDicount = (itemsFromRateCard: any, lineItemsSchema: any) => {
  itemsFromRateCard?.map((rateCardItem: any) => {
    if (
      rateCardItem?.sku?.skuId == lineItemsSchema.itemId &&
      rateCardItem?.rateCardId == lineItemsSchema?.rateCardInfo?.rateCardId
    ) {
      lineItemsSchema.discountInfo.discount = rateCardItem?.sku?.discountPercent;
      lineItemsSchema.discountInfo.discountType = DiscountType.PERCENTAGE;
      lineItemsSchema.priceAfterDiscount = rateCardItem?.sku?.discountPercent
        ? rateCardItem?.sku?.skuPrice *
        rateCardItem?.sku?.skuQuantity -
        (rateCardItem?.sku?.skuPrice *
          rateCardItem?.sku?.skuQuantity *
          rateCardItem?.sku?.discountPercent) /
        100
        : rateCardItem?.sku?.skuPrice;
      lineItemsSchema.priceAfterDiscount = returnNumberInDecimal(lineItemsSchema?.priceAfterDiscount);
      lineItemsSchema.taxAfterDiscount = lineItemsSchema?.taxAmount * ((100 - rateCardItem?.sku?.discountPercent) / 100);
      lineItemsSchema.totalAfterDiscount = Number(lineItemsSchema?.priceAfterDiscount) + Number(lineItemsSchema?.taxAfterDiscount);
      lineItemsSchema.sponsorshipAmount = Number(Number(lineItemsSchema?.totalAfterDiscount) * (Number(lineItemsSchema?.sponsorshipInfo?.sponsorship) / 100))
      lineItemsSchema.customerAmount = Number(Number(lineItemsSchema?.totalAfterDiscount) * (100 - Number(lineItemsSchema?.sponsorshipInfo?.sponsorship) / 100))
      lineItemsSchema.netValue = Number(rateCardItem?.sku?.skuPrice *
        rateCardItem?.sku?.skuQuantity) + Number(lineItemsSchema?.taxAmount);
      lineItemsSchema.discountAmount = Number(lineItemsSchema?.netValue) - Number(lineItemsSchema?.totalAfterDiscount);
    }
  });
}
const getDiscounntValue = (itemData: any, item: any) => {
  // debugger;
  const sortedDiscountRules = item?.discountRules?.sort(
    (a: any, b: any) => b?.priority - a?.priority
  );
  let discountType: any;
  let discountValue = 0;
  let discountRule = {};
  if (sortedDiscountRules) {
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

      }
      else if (
        discObject?.[j]?.applicableType ===
        DISCOUNT_APPLICABLE_TYPE.SKU_SUB_GROUP &&
        itemData?.subGroup?.subGroupId === discObject?.[j]?.applicableToId
      ) {
        discountValue = discObject?.[j]?.discountValue;
        discountType = discObject?.[j]?.discountType;
        discountRule = discObject?.[j];

      }
      else if (
        discObject?.[j]?.applicableType === DISCOUNT_APPLICABLE_TYPE.SKU &&
        itemData?.itemId === discObject?.[j]?.applicableToId
      ) {
        discountValue = discObject?.[j]?.discountValue;
        discountType = discObject?.[j]?.discountType;
        discountRule = discObject?.[j];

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
  } else {
    return {
      discountType: DiscountType?.PERCENTAGE,
      discountValue: 0,
      discountRule: []
    };
  }
};


const getTaxAmount = async (contest: any, taxGroups: any, taxTypes: any) => {
  // debugger;
  let taxAmounts: any = []
  const taxGroup = taxGroups.find(
    (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
  );
  for (const taxType of taxTypes) {
    let taxAmountSchema = {
      taxType: "",
      amount: 0
    }

    taxGroup?.taxes?.forEach(
      (tax: any) => {
        if (taxType === tax?.taxType) {
          taxAmountSchema.taxType = taxType,
            taxAmountSchema.amount = Number(tax?.taxPercentage) * Number(contest?.price * contest?.quantity) / 100
          taxAmounts?.push(taxAmountSchema)
        }
      }
    );
  }

  let totalTaxPer = 0;
  taxGroup?.taxes?.forEach(
    (tax: any) => (totalTaxPer = totalTaxPer + tax.taxPercentage)
  );

  return {
    taxAfterDiscount:
      (contest?.priceAfterDiscount >= 0
        ? contest?.priceAfterDiscount
        : contest?.price) *
      (totalTaxPer / 100),
    taxAmount: contest?.price * (totalTaxPer / 100),
    taxGroup,
    taxAmounts
  };
};