import React, { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import { DiscountApplyingAs, DiscountType, LineItemStatus, ValueTransferItemStatus } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import ratecardService from "../../services/ratecards.service";
import MedexCombobox from "../../utilities/combobox";
import { useAppSelector } from "../../redux/hooks";
import RetialValueTransferTable from "./RetialValueTransferTable";
import AlertMesseages from "./AlertMesseages";
import Loader from "./Loader";




function RetailValueTransferBillInfo({
  tableItemData,
  setTableItemData,
  apiData,
  setApiData,
}: any) {
  const [allSku, setAllSku] = useState([]);
  const [selectedItemForValueTransfer, setSelectedItemForValueTransfer] =
    useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [modifiedTableItemData, setModifiedTableItemData] = useState([]);
  const [loaderForPackage, setLoaderForPackage] = useState(true);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );
  const getTaxAmount = (contest: any, taxGroups: any) => {
    console.log(contest, "contest in tax retial")
    const taxGroup = taxGroups.find(
      (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
    );

    console.log(taxGroup, 'tax grupo resulta')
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
    };
  };
  const getItems = async () => {
    
    const collectRateCardId: any = [];
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.RATE_CARDS);
      console.log(scopesFromPreference, "app scopes from preference");

      scopesFromPreference?.[0]?.preferenceInfo?.rateCards?.map((rateCardIds: any) => {
        collectRateCardId.push(rateCardIds.rateCardId);
      });
    }
    console.log("collectRateCardId",collectRateCardId)
    const skuFromRateCards = await ratecardService.allRateCardSkus(
      collectRateCardId
    );
    console.log("skuFromRateCards",skuFromRateCards)
    // const newSkuSchema: any = [];

    // skuFromRateCards?.data?.rateCards?.map((item: any) => {
    //   item?.skus?.filter((sku: any) => {
    //     // if(sku.){}
    //     const skuSchema = {
    //       clientId: item?.clientId,
    //       clientName: item?.clientName,
    //       effectiveFrom: item?.effectiveFrom,
    //       effectiveTo: item?.effectiveTo,
    //       isActive: item?.isActive,
    //       rateCardId: item?.rateCardId,
    //       rateCardName: item?.rateCardName,
    //       sku: sku,
    //     };
    //     newSkuSchema.push(skuSchema);
    //   });
    // });
    const newSkuSchema = skuFromRateCards?.data?.rateCards?.flatMap(
      (item: any) =>
        item?.skus
          ?.filter((sku: any) => sku.skuType === "package")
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
            uniqueId:`${sku.skuId}${item?.rateCardId}`
          }))
    );

    setAllSku(newSkuSchema);
    setLoaderForPackage(false)
    console.log(newSkuSchema, "getSku getSku getSku");
  };

  console.log(loaderForPackage,'loaderForPackage in value transfer')

  const addValueTransferPackage = async (item: any) => {
    console.log(item, "sku inclustion for value transfer");

    let abortFunction = false
    let itemsAllowedForValueTransfer = 0

    tableItemData?.filter((itemData: any) => {
      if (itemData?.valueTransfer === ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED) {
        itemsAllowedForValueTransfer = itemsAllowedForValueTransfer + 1
      }
      if (itemData.itemId === item.skuId) {
        setAlertMessage('Package already exist in order')
        setAlertMessageStatus(true)
        abortFunction = true
      }
    })

    if (modifiedTableItemData?.length >= itemsAllowedForValueTransfer) {
      setAlertMessage(`only ${itemsAllowedForValueTransfer} items are selected for value transfer`)
      setAlertMessageStatus(true)
      return
    }
    if (modifiedTableItemData?.length) {
      modifiedTableItemData?.filter((itemData: any) => {
        if (itemData.itemId === item.skuId) {
          setAlertMessage('Package already exist in selected table')
          setAlertMessageStatus(true)
          abortFunction = true
          return
        }
      })
    }

    if (abortFunction) {
      return
    }

    const getSku = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
      item.rateCardId,
      item?.skuId
    );
    const skuItem = getSku?.data?.ratecardSku;

    console.log(skuItem, 'sku item after selecting item')

    const valueTransferTableData: any = [...modifiedTableItemData];

    let discountApplicableInfo = {
      isDiscountApplicable: skuItem?.sku?.isDiscountApplicable ? skuItem?.sku?.isDiscountApplicable : false,
      discountType: DiscountType.PERCENTAGE,
      discount: skuItem?.sku?.discountPercent ? skuItem?.sku?.discountPercent : 0,
    };

    let inclusions = []
    for (let j = 0; j < skuItem?.sku?.inclusions?.length; j++) {
      let objInclusionsSchema: any = {};
      console.log(skuItem?.sku?.inclusions?.[j], 'skuItem?.sku?.inclusions?.[j]')
      objInclusionsSchema.itemId = skuItem?.sku?.inclusions?.[j]?.skuId;
      objInclusionsSchema.itemName = skuItem?.sku?.inclusions?.[j]?.skuName;
      objInclusionsSchema.itemCode = skuItem?.sku?.inclusions?.[j]?.skuCode;
      objInclusionsSchema.isCombinedTest = skuItem?.sku?.inclusions?.[j]?.isCombinedTest;
      objInclusionsSchema.isConsentRequired = skuItem?.sku?.inclusions?.[j]?.isConsentRequired;

      objInclusionsSchema.itemDescription =
        skuItem?.sku?.inclusions?.[j]?.skuDescription;
      objInclusionsSchema.itemType = skuItem?.sku?.inclusions?.[j]?.skuType;
      objInclusionsSchema.status = LineItemStatus.CREATED;
      (objInclusionsSchema.cancelRequestRaised = false),
        (objInclusionsSchema.statusLog = []);
      objInclusionsSchema.unitPrice = skuItem?.sku?.inclusions?.[j]?.skuPrice;
      objInclusionsSchema.quantity = skuItem?.sku?.inclusions?.[j]?.quantity
        ? skuItem?.sku?.inclusions?.[j]?.quantity
        : 1;
      objInclusionsSchema.price = skuItem?.sku?.inclusions?.[j]?.skuPrice * 1;
      objInclusionsSchema.group = {
        groupId: skuItem?.sku?.inclusions?.[j]?.skuGroup?.skuGroupId,
        groupName: skuItem?.sku?.inclusions?.[j]?.skuGroup?.skuGroupName,
      };
      objInclusionsSchema.subGroup = {
        subGroupId: skuItem?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupId,
        subGroupName:
          skuItem?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
      };


      objInclusionsSchema.taxGroupInfo = skuItem?.sku?.inclusions?.[j]
        .taxGroup
        ? skuItem?.sku?.inclusions?.[j].taxGroup
        : "";
      objInclusionsSchema.serviceType = skuItem?.sku?.inclusions?.[j]?.serviceType,
        (objInclusionsSchema.sampleTypeInfo = {
          sampleTypeId: skuItem?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeId,
          sampleTypeName: skuItem?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeName,
        }),
        (objInclusionsSchema.departmentInfo = {
          departmentId: skuItem?.sku?.inclusions?.[j]?.departmentInfo?.departmentId,
          departmentName: skuItem?.sku?.inclusions?.[j]?.departmentInfo?.departmentName,
        }),
        (objInclusionsSchema.taxGroupInfo = skuItem?.sku?.inclusions?.[j]
          .taxGroup
          ? skuItem?.sku?.inclusions?.[j].taxGroup
          : "");

      inclusions.push(objInclusionsSchema);
    }

    console.log('inclusions created')
    console.log(inclusions.length, inclusions, 'inclusions in value transfer')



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
      quantity: skuItem?.sku?.skuQuantity ? skuItem?.sku?.skuQuantity : 1,
      group: skuItem?.sku?.skuGroup,
      subGroup: skuItem?.sku?.subGroup,
      taxGroupInfo: {
        taxGroupId: skuItem?.sku?.taxGroup?.taxGroupId,
        taxGroupName: skuItem?.sku?.taxGroup?.taxGroupName,
      },
      taxGroup: {},
      taxAmount: 0,
      taxAfterDiscount: 0,
      unitPrice: skuItem?.sku?.skuPrice,
      price:
        skuItem?.sku?.skuPrice *
        (skuItem?.sku?.skuQuantity ? skuItem?.sku?.skuQuantity : 1),

      netValue:
        skuItem?.sku?.skuPrice *
        (skuItem?.sku?.skuQuantity ? skuItem?.sku?.skuQuantity : 1) +
        0,
      totalAmount:
        skuItem?.sku?.skuPrice *
        (skuItem?.sku?.skuQuantity ? skuItem?.sku?.skuQuantity : 1) +
        0,
      priceAfterDiscount:
        skuItem?.sku?.isDiscountApplicable === true &&
          skuItem?.sku?.discountPercent &&
          !apiData?.discountInfo?.planId
          ? skuItem?.sku?.skuPrice * skuItem?.sku?.skuQuantity -
          (skuItem?.sku?.skuPrice *
            skuItem?.sku?.skuQuantity *
            skuItem?.sku?.discountPercent) /
          100
          : skuItem?.sku?.skuPrice,
      totalAfterDiscount:
        (skuItem?.sku?.isDiscountApplicable === true &&
          skuItem?.sku?.discountPercent &&
          !apiData?.discountInfo?.planId
          ? skuItem?.sku?.skuPrice * skuItem?.sku?.skuQuantity -
          (skuItem?.sku?.skuPrice *
            skuItem?.sku?.skuQuantity *
            skuItem?.sku?.discountPercent) /
          100
          : skuItem?.sku?.skuPrice) + 0,
      isDiscountApplicable: skuItem?.sku?.isDiscountApplicable === true ? skuItem?.sku?.isDiscountApplicable : false,
      discountInfo: discountApplicableInfo,
      targetFacilityInfo: skuItem?.fulfillFacilityInfo,
      remarks: "",
    };

    console.log("skuItem?.sku?.isDiscountApplicable",skuItem?.sku?.isDiscountApplicable)
    const taxGroups = (await iamService.getTaxGroups())?.data
      ?.taxGroups;
    console.log(taxGroups, 'passing tax to value transfer')
    console.log(lineItemsSchema?.taxGroupInfo, 'tax info passing to fun', taxGroups)
    const { taxAmount, taxGroup, taxAfterDiscount } = getTaxAmount(
      lineItemsSchema,
      taxGroups
    );

    console.log(taxGroup, 'tax group data in value transfer')
    // lineItemsSchema.taxGroupInfo=taxGroup

    if (
      Number(apiData?.discountInfo?.discountInfo?.discountValue) > 0 &&
      apiData?.discountInfo?.planCategory !==
      DiscountApplyingAs.DiscretionaryDiscount
    ) {
      let discount = skuItem?.sku?.isDiscountApplicable === true ? apiData?.discountInfo?.discountInfo?.discountValue : 0;
      let price = lineItemsSchema.price;
      let totalAmount = lineItemsSchema.totalAmount; //because need to update totalAfterDiscount with new discount
      let tempTotalAfterDiscount = 0;
      let tempPriceAfterDiscount = 0;
      lineItemsSchema.discountInfo.discount = discount;

      lineItemsSchema.discountInfo.discountType =
        apiData?.discountInfo?.discountInfo?.discountType;

      tempTotalAfterDiscount = price - (price * discount) / 100;
      lineItemsSchema.priceAfterDiscount = Number(tempTotalAfterDiscount);
      tempPriceAfterDiscount = totalAmount - (totalAmount * discount) / 100;
      lineItemsSchema.totalAfterDiscount = Number(tempPriceAfterDiscount);
    }


    if (taxAmount || taxAfterDiscount) {
      lineItemsSchema.taxAmount = taxAmount
      lineItemsSchema.taxAfterDiscount = taxAfterDiscount
      lineItemsSchema.totalAmount =
        skuItem?.sku?.skuPrice *
        (skuItem?.sku?.skuQuantity ? skuItem?.sku?.skuQuantity : 1) +
        taxAmount

      lineItemsSchema.netValue =
        skuItem?.sku?.skuPrice *
        (skuItem?.sku?.skuQuantity ? skuItem?.sku?.skuQuantity : 1) +
        taxAmount

      lineItemsSchema.totalAfterDiscount = (skuItem?.sku?.isDiscountApplicable === true &&
        skuItem?.sku?.discountPercent &&
        !apiData?.discountInfo?.planId
        ? skuItem?.sku?.skuPrice * skuItem?.sku?.skuQuantity -
        (skuItem?.sku?.skuPrice *
          skuItem?.sku?.skuQuantity *
          skuItem?.sku?.discountPercent) /
        100
        : skuItem?.sku?.skuPrice) + taxAfterDiscount
      lineItemsSchema.taxGroup = taxGroup
    }


    console.log(taxAmount, taxAfterDiscount, 'tax amounts in value transfer')



    let tempApiData = { ...apiData };
    console.log(lineItemsSchema, "line item schema for value transfer");
    valueTransferTableData.push(lineItemsSchema);
    setModifiedTableItemData(valueTransferTableData);
    console.log("valueTransferTableData",valueTransferTableData)
   

    const objValueTransfer = {
      lineItems: valueTransferTableData,
    };
    tempApiData.valueTransferInfo = objValueTransfer;
    setApiData(tempApiData);
    return;

  };

  console.log(apiData, " api data in value");

  useEffect(() => {
    getItems();
  }, [getScopes?.length]);

  console.log(
    modifiedTableItemData,
    tableItemData,
    " all sku passing to medex"
  );
  console.log(tableItemData, 'table item data')
  return (
    <div>
      <div className="w-full py-4 pb-10 h-full">
      <div className="border-t p-4 grid grid-cols-4 mb-24 ">
            <div className="col-span-4 sm:grid sm:grid-cols-6 sm:gap-4 sm:items-center  ">
              <div className="col-span-1">

              </div>
              <label
                htmlFor="country"
                className="col-span-1  block text-md font-medium text-gray-700 sm:mt-px sm:pt-2 -ml-4 "
              >
                Add Package
              </label>
              <div className="sm:col-span-2 items-center text-sm text-gray-900 ml-7 w-full">
                <MedexCombobox
                  array={allSku}
                  idKey="uniqueId"
                  nameKey="skuName"
                  onSelect={addValueTransferPackage}
                />
              </div>
              <div className="sm:col-span-1 mr-16 mb-6 items-center text-sm text-gray-900  w-full">
                {loaderForPackage ? <Loader /> : null}
              </div>
            </div>
          </div>
          {console.log("apiDataapiDataapiDataapiDataapiData",apiData)}
        {apiData?.valueTransferInfo?.lineItems?.length ? (
          <RetialValueTransferTable
            itemData={modifiedTableItemData}
            setItemData={setModifiedTableItemData}
            apiData={apiData}
            setApiData={setApiData}
          />
        ) : null}
      </div>
      <AlertMesseages open={alertMessageStatus} setOpen={setAlertMessageStatus} message={alertMessage} />
    </div>
  );
}

export default RetailValueTransferBillInfo;
