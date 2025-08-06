//@ts-noCheck

import React, { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import {
  DiscountApplyingAs,
  DiscountStatus,
  DiscountType,
  LineItemStatus,
  ValueTransferItemStatus,
  truncateToFixed,
} from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import ratecardService from "../../services/ratecards.service";
import MedexCombobox from "../../utilities/combobox";
import { useAppSelector } from "../../redux/hooks";
import RetialValueTransferTable from "./RetialValueTransferTable";
import AlertMesseages from "./AlertMesseages";
import Loader from "./Loader";
import CustomPriceRemarks from "./CustomPriceRemarks";
import Message from "../Billing/Message";
import { DISCOUNT_APPLICABLE_TYPE } from "../../models/MedexOrder";
import { returnNumberInDecimal } from "./ReUsableFunctions";
import { Sku_Type } from "../../models/MedexSku";
import { Router, useRouter } from "next/router";
import ordersService from "../../services/orders.service";
import { returnPaymentType, snakeToCamelWithSpaces } from "../../utilities/commons";

function RetailValueTransferBillInfo({
  tableItemData,
  setTableItemData,
  apiData,
  setApiData,
  refundDetailsBank,
  setRefundDetailsBank,
  collectRefundDetails,
  setCollectRefundDetails,
}: any) {
  const router: Router = useRouter();
  const [allSku, setAllSku] = useState([]);
  const [selectedItemForValueTransfer, setSelectedItemForValueTransfer] =
    useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [modifiedTableItemData, setModifiedTableItemData] = useState([]);
  const [loaderForPackage, setLoaderForPackage] = useState(true);
  const [paymentModes, setPaymentModes] = useState<any[]>([]);
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<any>(null);
  const [showPaymentMode, setShowPaymentMode] = useState<boolean>(false);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);
  const getTaxAmount = async (contest: any, taxGroups: any, taxTypes: any): Promise<any> => {

    let taxAmounts: any = []
    const taxGroup = taxGroups?.find(
      (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
    );

    if (taxTypes === null || taxTypes === undefined) {
      return {
        taxAfterDiscount: 0,
        taxAmount: 0,
        taxGroup,
        taxAmounts
      }
    }

    for (const taxType of taxTypes) {
      // debugger;
      let taxAmountSchema = {
        taxType: "",
        amount: 0
      }

      taxGroup?.taxes?.forEach(
        (tax: any) => {
          if (taxType === tax?.taxType) {
            taxAmountSchema.taxType = taxType,
              taxAmountSchema.amount = Number(tax?.taxPercentage) * Number(contest?.price) / 100  //* contest?.quantity
            taxAmounts?.push({ ...taxAmountSchema });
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

  async function handlePaymentModes() {
    if (router.query.orderId) {
      let getOrderInfo: any = await ordersService.getOrderByOrderId(
        router.query.orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      );
      let paymentPreferences: any[] = getScopes.filter(
        (preferences: any) =>
          preferences.preferenceType === PREFERENCE_TYPES?.PAYMENT_MODES
      );
      let availableModes: any[] =
        paymentPreferences[0]?.preferenceInfo?.gateways.filter(
          (item: any) => item.isEnabled
        );
      let paymentModesList: any[] = getOrderInfo?.data?.order?.payments.map(
        (item: any) => {
          return item?.paymentGateway;
        }
      );
      let selectedVal = availableModes?.find((item: any) =>
        paymentModesList.includes(returnPaymentType(item?.gatewayName))
      );
      setPaymentModes(availableModes);
      setSelectedPaymentMode({ gatewayName: apiData?.refundInfo?.paymentMode || selectedVal?.gatewayName });
      setRefundDetailsBank({
        ...apiData?.refundInfo,
        paymentMode: apiData?.refundInfo?.paymentMode || selectedVal?.gatewayName,
      });
    }
  }

  const getBankDetails = (e: any) => {
    const { name, value } = e.target;
    // Adding validations for each field
    let newValue = value;
    switch (name) {
      case "bankName":
      case "accountName":
        newValue = value.replace(/[^a-zA-Z\s]/g, ""); // Allow only alphabets and spaces
        break;
      case "accountNo":
        newValue = value.replace(/\D/g, ""); // Allow only numbers
        break;
      case "ifsc":
      case "referenceNo":
        newValue = value.replace(/[^a-zA-Z0-9]/g, ""); // Allow only alphanumeric characters
        break;
      default:
        break;
    }

    if (refundDetailsBank.paymentMode) {
      setRefundDetailsBank({
        ...refundDetailsBank,
        [name]: newValue,
      });
    } else {
      setRefundDetailsBank({
        ...refundDetailsBank,
        paymentMode: refundDetailsBank?.paymentMode || paymentModes[0]?.gatewayName,
        [name]: newValue,
      });
    }
  };

  const getModifiedTableItemData = async () => {
    for (let obj of modifiedTableItemData) {
      const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
      const { taxAmount, taxGroup, taxAfterDiscount } = getTaxAmount(
        obj,
        taxGroups
      );
      // console.log(taxAmount,taxAfterDiscount,obj,"Tax calculation")
      if (taxAmount || taxAfterDiscount) {
        obj.taxAmount = Number(taxAmount.toFixed(2));
        obj.taxAfterDiscount = Number(taxAfterDiscount.toFixed(2));

        obj.netValue =
          Number(obj?.price) +
          (Number(taxAfterDiscount)
            ? Number(taxAfterDiscount)
            : Number(taxAmount));
        obj.netValue = Number(Number(obj?.netValue).toFixed(2));
        obj.totalAfterDiscount =
          Number(obj?.priceAfterDiscount) + Number(taxAfterDiscount);
        obj.totalAfterDiscount = Number(
          Number(obj?.totalAfterDiscount).toFixed(2)
        );
        obj.taxGroup = taxGroup;
      }
    }

    // console.log("valueTransferTableData7878",modifiedTableItemData)

    setModifiedTableItemData(() => [...modifiedTableItemData]);
  };

  const getItems = async () => {
    const collectRateCardId: any = [];
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.RATE_CARDS
      );
      scopesFromPreference?.[0]?.preferenceInfo?.rateCards?.map(
        (rateCardIds: any) => {
          collectRateCardId.push(rateCardIds.rateCardId);
        }
      );
      let oneHubScopes = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      let paymentModeScope = oneHubScopes[0]?.preferenceInfo?.billing?.billingPage?.config?.isRefundPayModeEnable;
      if (paymentModeScope) {
        handlePaymentModes();
        setShowPaymentMode(true);
      }
    }
    const skuFromRateCards = await ratecardService.allRateCardSkus(
      collectRateCardId
    );

    const newSkuSchema = skuFromRateCards?.data?.rateCards?.flatMap(
      (item: any) =>
        item?.skus
          ?.filter(
            (sku: any) =>
              sku.skuType === Sku_Type?.PACKAGE ||
              sku.skuType === Sku_Type?.PROHEALTH_PACKAGE
          )
          .map((sku: any) => ({
            clientId: item?.clientId,
            clientName: item?.clientName,
            effectiveFrom: item?.effectiveFrom,
            effectiveTo: item?.effectiveTo,
            isActive: item?.isActive,
            rateCardId: item?.rateCardId,
            rateCardName: item?.rateCardName,
            skuCode: sku.skuCode,
            skuId: sku.skuId,
            skuName: sku.skuName,
            skuType: sku.skuType,
            uniqueId: `${sku.skuId}${item?.rateCardId}`,
          }))
    );

    setAllSku(newSkuSchema);
    setLoaderForPackage(false);
  };

  const showRefundDetails = async (valueTransferTableData: any) => {
    let totalPackagesAmount = 0;
    let totalVTReqAmount = 0;

    tableItemData?.map((itemData: any) => {
      if (
        itemData?.valueTransfer ===
        ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      ) {
        totalPackagesAmount =
          totalPackagesAmount + itemData?.totalAfterDiscount;
      }
    });
    valueTransferTableData?.map((VTData) => {
      totalVTReqAmount = totalVTReqAmount + VTData?.totalAfterDiscount;
    });

    if (
      totalVTReqAmount < totalPackagesAmount &&
      valueTransferTableData?.length > 0
    ) {
      setCollectRefundDetails(true);
    } else {
      setCollectRefundDetails(false);
    }
  };

  const getDiscounntValue = async (itemData: any, item: any) => {
    // console.log("updating lineitem disc info acc to rules", itemData, item);
    const planInfo = await iamService.getDiscountPlanInfo(
      item?.planId ? item?.planId : item?.id
    );
    if (Number(planInfo?.data?.discountPlan?.effectiveFrom) <= Number(objtoday) && Number(planInfo?.data?.discountPlan?.effectiveTo) >= Number(objtoday)) {
      const sortedDiscountRules =
        planInfo?.data?.discountPlan?.discountRules?.sort(
          (a, b) => b?.priority - a?.priority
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
        ?.sort((a, b) => b?.priority - a?.priority);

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
    }
  };

  const applyDiscountPlan = async (discountPlanInfo, lineItems) => {
    // console.log(
    //   discountPlanInfo,
    //   lineItems,
    //   "input data while applying disc plan"
    // );
    let tempTableItemData = [...lineItems];
    // setTableItemData([...lineItems]);
    if (
      discountPlanInfo?.planId !== undefined &&
      discountPlanInfo?.planCategory !==
      DiscountApplyingAs?.DiscretionaryDiscount
    ) {
      for (const lineItem of tempTableItemData) {
        if (lineItem?.discountInfo?.isDiscountApplicable === true) {
          const { discountType, discountValue, discountRule } =
            await getDiscounntValue(lineItem, apiData?.discountInfo);
          // console.log("discountTypediscountType", discountType, discountValue, discountRule)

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
          // console.log("res temp", res);
          if (res?.discountInfo?.isDiscountApplicable) {
            if (res?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
              res.priceAfterDiscount =
                res?.unitPrice * res?.quantity -
                (res?.unitPrice * res?.quantity * res?.discountInfo?.discount) /
                100;
              res.priceAfterDiscount = returnNumberInDecimal(
                res?.priceAfterDiscount
              );
              res.totalAfterDiscount =
                res?.unitPrice * res?.quantity -
                (res?.unitPrice * res?.quantity * res?.discountInfo?.discount) /
                100;
              res.totalAfterDiscount =
                Number(res.totalAfterDiscount) +
                Number(
                  res?.taxAfterDiscount
                    ? res?.taxAfterDiscount
                    : res?.taxAmount
                      ? res?.taxAmount
                      : 0
                );
              res.totalAfterDiscount = returnNumberInDecimal(
                res?.totalAfterDiscount
              );
              // console.log(
              //   "res?.priceAfterDiscoun",
              //   res?.priceAfterDiscount,
              //   res?.unitPrice,
              //   res?.quantity,
              //   res?.discountInfo
              // );
            } else if (
              item?.discountInfo?.discountType === DiscountType.RUPEE
            ) {
              let tempPriceAfterDiscount =
                res.unitPrice * res.quantity - res?.discountInfo?.discount;

              res.totalAfterDiscount =
                res?.unitPrice * res?.quantity - res?.discountInfo?.discount;
              res.totalAfterDiscount =
                Number(res.totalAfterDiscount) +
                Number(
                  res?.taxAfterDiscount
                    ? res?.taxAfterDiscount
                    : res?.taxAmount
                      ? res?.taxAmount
                      : 0
                );
              res.totalAfterDiscount = returnNumberInDecimal(
                res?.totalAfterDiscount
              );

              if (tempPriceAfterDiscount < 0) {
                itemsFromRateCard?.map((rateCardItem: any) => {
                  if (
                    rateCardItem?.sku?.skuId == res.itemId &&
                    rateCardItem?.rateCardId == res?.rateCardInfo?.rateCardId
                  ) {
                    res.discountInfo.discount =
                      rateCardItem?.sku?.discountPercent;
                    res.discountInfo.discountType = DiscountType.PERCENTAGE;
                    res.priceAfterDiscount = rateCardItem?.sku?.discountPercent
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
                  }
                });
                priceOfItemLessThanDiscount = true;
              } else {
                priceOfItemLessThanDiscount = false;
              }
            }
          }
        });

        // console.log("priceOfItemLessThanDiscount", priceOfItemLessThanDiscount);
        if (!priceOfItemLessThanDiscount) {
          //#region
          // let tempDiscInfo = {
          //   planId: discountPlanInfo?.planId,
          //   planCategory: discountPlanInfo?.planCategory,
          //   planName: discountPlanInfo?.planName,
          //   isApprovalRequired: discountPlanInfo?.isApprovalRequired,
          //   isDocumentsRequired: discountPlanInfo?.isDocumentsRequired,
          // };
          // if (discountPlanInfo?.isApprovalRequired === true) {
          //   tempDiscInfo.discountStatus = DiscountStatus.pending;
          // } else {
          //   tempDiscInfo.discountStatus = DiscountStatus.canProceed;
          // }
          // apiData.discountInfo = tempDiscInfo;
          //#endregion

          // console.log("tempTableItemData999", tempTableItemData, apiData);
          apiData.valueTransferInfo.lineItems = tempTableItemData;
          // setTableItemData([...tempTableItemData]);
          setApiData(apiData);
        } else if (priceOfItemLessThanDiscount) {
          setAlertMessage(
            "Discount not applicable for items which has less price than discount"
          );
          setAlertMessageStatus(true);
          // setDiscountInfo({ ...{} });
        }
        setApiData({ ...apiData });
      } else {
        // setDiscountInfo({})
        // apiData.discountInfo = {};
        // setApiData({ ...apiData });
        setAlertMessage("disocunt plan is not applicable to any of the items");
        setAlertMessageStatus(true);
      }
    } else {
      //uncomment later
      // applyDiscountForDiscretionaryDiscount(discountPlanInfo);
    }
    // console.log("tempTableItemData", tempTableItemData);

    setModifiedTableItemData(() => [...tempTableItemData]);
    return tempTableItemData;
  };

  // console.log("tempTableItemData123", modifiedTableItemData);
  const addValueTransferPackage = async (item: any) => {
    // console.log("item value t", item);

    let abortFunction = false;
    let itemsAllowedForValueTransfer = 0;

    tableItemData?.filter((itemData: any) => {
      if (
        itemData?.valueTransfer ===
        ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      ) {
        itemsAllowedForValueTransfer = itemsAllowedForValueTransfer + 1;
      }
      if (itemData.itemId === item.skuId) {
        setAlertMessage("Package already exist in order");
        setAlertMessageStatus(true);
        abortFunction = true;
      }
    });

    if (modifiedTableItemData?.length >= itemsAllowedForValueTransfer) {
      setAlertMessage(
        `only ${itemsAllowedForValueTransfer} items are selected for value transfer`
      );
      setAlertMessageStatus(true);
      return;
    }
    if (modifiedTableItemData?.length) {
      modifiedTableItemData?.filter((itemData: any) => {
        if (itemData.itemId === item.skuId) {
          setAlertMessage("Package already exists");
          setAlertMessageStatus(true);
          abortFunction = true;
          return;
        }
      });
    }

    if (abortFunction) {
      return;
    }

    const getSku = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
      item.rateCardId,
      item?.skuId
    );
    const skuItem = getSku?.data?.ratecardSku;

    const valueTransferTableData: any = [...modifiedTableItemData];

    let taxTypes = getScopes?.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.TAX_TYPES
    )?.preferenceInfo?.taxTypes;

    const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;

    const { taxAmount, taxGroup, taxAfterDiscount, taxAmounts } =
      await getTaxAmount(item, taxGroups, taxTypes);

    let discountApplicableInfo = {
      isDiscountApplicable: skuItem?.sku?.isDiscountApplicable
        ? skuItem?.sku?.isDiscountApplicable
        : false,
      discountType: DiscountType.PERCENTAGE,
      // apiData?.discountInfo?.planCategory !== DiscountApplyingAs.DiscretionaryDiscount ? apiData?.discountInfo?.discountInfo?.discountType : DiscountType?.PERCENTAGE,
      discount: 0,
      // apiData?.discountInfo?.planCategory !== DiscountApplyingAs.DiscretionaryDiscount ? Number(apiData?.discountInfo?.discountInfo?.discountValue) : 0, //skuItem?.sku?.discountPercent ? skuItem?.sku?.discountPercent : 0,
    };

    let inclusions = [];
    for (let j = 0; j < skuItem?.sku?.inclusions?.length; j++) {
      let objInclusionsSchema: any = {};
      objInclusionsSchema.itemId = skuItem?.sku?.inclusions?.[j]?.skuId;
      objInclusionsSchema.itemName = skuItem?.sku?.inclusions?.[j]?.skuName;
      objInclusionsSchema.itemCode = skuItem?.sku?.inclusions?.[j]?.skuCode;
      objInclusionsSchema.isCombinedTest =
        skuItem?.sku?.inclusions?.[j]?.isCombinedTest;
      objInclusionsSchema.isConsentRequired =
        skuItem?.sku?.inclusions?.[j]?.isConsentRequired;

      objInclusionsSchema.itemDescription =
        skuItem?.sku?.inclusions?.[j]?.skuDescription;
      objInclusionsSchema.itemType = skuItem?.sku?.inclusions?.[j]?.skuType;
      objInclusionsSchema.status = LineItemStatus.CREATED;
      (objInclusionsSchema.cancelRequestRaised = false),
        (objInclusionsSchema.statusLog = []);
      objInclusionsSchema.unitPrice = Number(
        skuItem?.sku?.inclusions?.[j]?.skuPrice
      );
      objInclusionsSchema.quantity = Number(
        skuItem?.sku?.inclusions?.[j]?.quantity
      )
        ? skuItem?.sku?.inclusions?.[j]?.quantity
        : 1;
      objInclusionsSchema.price =
        Number(skuItem?.sku?.inclusions?.[j]?.skuPrice) * 1;
      objInclusionsSchema.group = {
        groupId: skuItem?.sku?.inclusions?.[j]?.skuGroup?.skuGroupId,
        groupName: skuItem?.sku?.inclusions?.[j]?.skuGroup?.skuGroupName,
      };
      objInclusionsSchema.subGroup = {
        subGroupId: skuItem?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupId,
        subGroupName:
          skuItem?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
      };

      objInclusionsSchema.taxGroupInfo = skuItem?.sku?.inclusions?.[j].taxGroup
        ? skuItem?.sku?.inclusions?.[j].taxGroup
        : "";
      (objInclusionsSchema.serviceType =
        skuItem?.sku?.inclusions?.[j]?.serviceType),
        (objInclusionsSchema.sampleTypeInfo = {
          sampleTypeId:
            skuItem?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeId,
          sampleTypeName:
            skuItem?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeName,
        }),
        (objInclusionsSchema.departmentInfo = {
          departmentId:
            skuItem?.sku?.inclusions?.[j]?.departmentInfo?.departmentId,
          departmentName:
            skuItem?.sku?.inclusions?.[j]?.departmentInfo?.departmentName,
        }),
        (objInclusionsSchema.taxGroupInfo = skuItem?.sku?.inclusions?.[j]
          .taxGroup
          ? skuItem?.sku?.inclusions?.[j].taxGroup
          : "");

      inclusions.push(objInclusionsSchema);
    }

    let lineItemsSchema = {
      rateCardInfo: {
        rateCardId: skuItem?.rateCardId,
        rateCardName: skuItem?.rateCardName,
      },
      itemId: skuItem?.sku?.skuId,
      itemName: skuItem?.sku?.skuName,
      itemCode: skuItem?.sku?.skuCode,
      itemDescription: skuItem?.sku?.skuDescription,
      itemType: skuItem?.sku?.skuType,
      serviceType: skuItem?.sku?.serviceType,
      status: LineItemStatus.CREATED,
      cancelRequestRaised: false,
      inclusions: inclusions,
      parameters: skuItem?.sku?.parameters ? skuItem?.sku?.parameters : [],
      sampleTypeInfo: skuItem?.sku?.sampleTypeInfo
        ? skuItem?.sku?.sampleTypeInfo
        : {},
      isFullAmountApplicable: skuItem?.sku?.isFullAmountApplicable
        ? skuItem?.sku?.isFullAmountApplicable
        : false,
      quantity: Number(skuItem?.sku?.skuQuantity)
        ? Number(skuItem?.sku?.skuQuantity)
        : 1,
      group: skuItem?.sku?.skuGroup,
      subGroup: skuItem?.sku?.subGroup,
      taxGroupInfo: {
        taxGroupId: skuItem?.sku?.taxGroup?.taxGroupId,
        taxGroupName: skuItem?.sku?.taxGroup?.taxGroupName,
      },
      chargeHeadInfo: {
        chargeHeadId: skuItem?.sku?.chargeHeadInfo?.chargeHeadId,
        chargeHeadName: skuItem?.sku?.chargeHeadInfo?.chargeHeadName,
      },
      taxGroup: {},
      taxAmount: 0,
      taxAfterDiscount: 0,
      unitPrice: Number(skuItem?.sku?.skuPrice),
      price:
        Number(skuItem?.sku?.skuPrice) *
        (Number(skuItem?.sku?.skuQuantity)
          ? Number(skuItem?.sku?.skuQuantity)
          : 1),

      netValue:
        Number(skuItem?.sku?.skuPrice) *
        (Number(skuItem?.sku?.skuQuantity)
          ? Number(skuItem?.sku?.skuQuantity)
          : 1) +
        0,
      totalAmount:
        Number(skuItem?.sku?.skuPrice) *
        (Number(skuItem?.sku?.skuQuantity)
          ? Number(skuItem?.sku?.skuQuantity)
          : 1) +
        0,
      priceAfterDiscount:
        skuItem?.sku?.isDiscountApplicable === true
          ? discountApplicableInfo?.discountType === DiscountType?.PERCENTAGE
            ? (Number(skuItem?.sku?.skuPrice) *
              Number(skuItem?.sku?.skuQuantity) *
              (100 - Number(discountApplicableInfo?.discount))) /
            100
            : Number(skuItem?.sku?.skuPrice) * Number(skuItem?.sku?.skuQuantity)
          : Number(skuItem?.sku?.skuPrice) * Number(skuItem?.sku?.skuQuantity),
      // skuItem?.sku?.isDiscountApplicable === true &&
      //   skuItem?.sku?.discountPercent &&
      //   !apiData?.discountInfo?.planId
      //   ? skuItem?.sku?.skuPrice * skuItem?.sku?.skuQuantity -
      //   (skuItem?.sku?.skuPrice *
      //     skuItem?.sku?.skuQuantity *
      //     skuItem?.sku?.discountPercent) /
      //   100
      //   : skuItem?.sku?.skuPrice,
      totalAfterDiscount:
        skuItem?.sku?.isDiscountApplicable === true
          ? discountApplicableInfo?.discountType === DiscountType?.PERCENTAGE
            ? (Number(skuItem?.sku?.skuPrice) *
              Number(skuItem?.sku?.skuQuantity) *
              (100 - Number(discountApplicableInfo?.discount))) /
            100
            : Number(skuItem?.sku?.skuPrice) * Number(skuItem?.sku?.skuQuantity)
          : Number(skuItem?.sku?.skuPrice) * Number(skuItem?.sku?.skuQuantity),

      isDiscountApplicable: skuItem?.sku?.isDiscountApplicable
        ? skuItem?.sku?.isDiscountApplicable
        : false,
      discountInfo: discountApplicableInfo,
      targetFacilityInfo: skuItem?.fulfillFacilityInfo,
      remarks: "",
      isZenApplicable: skuItem?.sku?.isZenApplicable
        ? skuItem?.sku?.isZenApplicable
        : false,
      packageCategory: skuItem?.sku?.packageCategory,
    };

    // below code is commented due to not apply below discount types while doing value tranfer
    
    //#region 
    // if (apiData?.discountInfo?.planCategory ===
    //   DiscountApplyingAs.DiscretionaryDiscount && apiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {

    //   lineItemsSchema.taxAfterDiscount = Number(Number(Number((Number(taxAmount) * (100 - Number(apiData?.discountInfo?.discountInfo?.discountValue))) / 100)));
    //   lineItemsSchema.priceAfterDiscount = Number(Number((Number(lineItemsSchema?.priceAfterDiscount) * Number((100 - apiData?.discountInfo?.discountInfo?.discountValue) / 100))));
    //   let objdiscountAmount = (Number(apiData?.discountInfo?.discountInfo?.discountValue) / 100);
    //   objdiscountAmount = Number(lineItemsSchema?.totalAfterDiscount) * Number(objdiscountAmount);
    //   lineItemsSchema.totalAfterDiscount = Number(Number((Number(lineItemsSchema?.totalAfterDiscount) - Number(objdiscountAmount))));
    //   lineItemsSchema.customerAmount = Number((Number(lineItemsSchema?.totalAfterDiscount)));
    // }
    // if (apiData?.discountInfo?.planCategory ===
    //   DiscountApplyingAs.ServiceWise_Discount && apiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
    //   console.log(lineItemsSchema, apiData?.discountInfo?.discountInfo?.discountValue, "without discount plan");

    //   lineItemsSchema.taxAfterDiscount = Number((Number((Number(taxAmount)) * (100 - Number(lineItemsSchema?.discountInfo?.discount))) / 100));
    //   lineItemsSchema.priceAfterDiscount = Number(Number(lineItemsSchema?.priceAfterDiscount) * Number((100 - Number(lineItemsSchema?.discountInfo?.discount)) / 100));
    //   lineItemsSchema.totalAfterDiscount = Number((Number(lineItemsSchema?.totalAfterDiscount) * Number((100 - Number(lineItemsSchema?.discountInfo?.discount)) / 100)));
    //   lineItemsSchema.customerAmount = Number((Number(lineItemsSchema?.totalAfterDiscount)));
    // }
    //#endregion

    lineItemsSchema.taxAmounts = taxAmounts;
    lineItemsSchema.taxGroup = taxGroup;
    valueTransferTableData.push(lineItemsSchema);
    setModifiedTableItemData([...valueTransferTableData]);

    let tempApiData = { ...apiData };

    const objValueTransfer = {
      lineItems: valueTransferTableData,
    };

    await showRefundDetails(valueTransferTableData);

    tempApiData.valueTransferInfo = objValueTransfer;
    setApiData({ ...tempApiData });

    if (
      apiData?.discountInfo?.planCategory !==
      DiscountApplyingAs.DiscretionaryDiscount && apiData?.discountInfo?.planCategory !==
      DiscountApplyingAs.ServiceWise_Discount
    ) {
      await applyDiscountPlan(apiData?.discountInfo, valueTransferTableData);
    }
    return;
  };

  function handlePaymentModeChange(e: any): void {
    let val: string = e.target.value;
    let selectedVal = paymentModes.find(
      (item: any) => item?.gatewayName === val
    );
    setSelectedPaymentMode(selectedVal);
    getBankDetails(e);
  }

  useEffect(() => {
    getItems();
  }, [getScopes?.length]);

  useEffect(() => {
    getModifiedTableItemData();
  }, [modifiedTableItemData?.length]);
  return (
    <div>
      <div className="w-full py-4 pb-10 h-full">
        <div className="border-t p-4 grid grid-cols-4 mb-24 ">
          <div className="col-span-4 sm:grid sm:grid-cols-6 sm:gap-4 sm:items-center  ">
            <label
              htmlFor="country"
              className="col-span-1  block text-md font-medium text-gray-700 sm:mt-px sm:pt-2 -ml-4 "
            >
              Add Package
            </label>
            <div className="sm:col-span-4 items-center text-sm text-gray-900 ml-7 w-full">
              <MedexCombobox
                array={allSku}
                idKey="uniqueId"
                nameKey="skuName"
                onSelect={addValueTransferPackage}
                content-align="left"
              />
            </div>
            <div className="sm:col-span-1 mr-16 mb-6 items-center text-sm text-gray-900  w-full">
              {loaderForPackage ? <Loader /> : null}
            </div>
          </div>
        </div>

        {apiData?.valueTransferInfo?.lineItems?.length ? (
          <RetialValueTransferTable
            itemData={modifiedTableItemData}
            setItemData={setModifiedTableItemData}
            apiData={apiData}
            setApiData={setApiData}
            showRefundDetails={showRefundDetails}
          />
        ) : null}
        {collectRefundDetails ? (
          <div className="pt-4">
            <div className="text-left px-5">
              <label className="text-sm">
                Refund Mode <span className="text-red-600 pr-2">*</span>
              </label>
              <select
                id="refundMode"
                name="refundMode"
                value={refundDetailsBank?.refundMode}
                onChange={(e) => getBankDetails(e)}
              >
                <option value=""> Select </option>
                <option value="refundable">Refundable</option>
                <option value="nonRefundable">Non-Refundable</option>
              </select>
            </div>
            {(refundDetailsBank?.refundMode === "refundable" && showPaymentMode) ? (
              <div className="flex flex-col gap-1">
                <label htmlFor="paymentMode">
                  Payment Mode <span className="text-red-500">*</span>
                </label>
                <select
                  onChange={(e: any) => handlePaymentModeChange(e)}
                  value={selectedPaymentMode?.gatewayName || "neft"}
                  name="paymentMode"
                  placeholder="Select Payment Mode"
                  className="w-full p-2 border rounded-md"
                  id="paymentMode"
                >
                  <option value="">Select Payment Mode</option>
                  {paymentModes.map((item: any) => (
                    <option
                      key={`${item?.gatewayName}`}
                      value={item?.gatewayName}
                    >
                      {snakeToCamelWithSpaces(item?.gatewayName)}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div></div>
            )}
            <Message
              ApiData={apiData}
              refundDetailsBank={refundDetailsBank}
              setRefundDetailsBank={setRefundDetailsBank}
              getBankDetails={getBankDetails}
            />
          </div>
        ) : null}
      </div>
      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
    </div>
  );
}

export default RetailValueTransferBillInfo;
