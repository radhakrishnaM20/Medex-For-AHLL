import React, { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import { DiscountType, LineItemStatus, ValueTransferItemStatus } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import ratecardService from "../../services/ratecards.service";
import MedexCombobox from "../../utilities/combobox";
import { useAppSelector } from "../../redux/hooks";
import RetialValueTransferTable from "./RetialValueTransferTable";
import AlertMesseages from "./AlertMesseages";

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
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const getItems = async () => {
    const rateCards: any = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.RATE_CARDS
    );
    console.log(rateCards?.preferenceInfo?.rateCards, "rate cards for skus");
    const collectRateCardId: any = [];
    rateCards?.preferenceInfo?.rateCards?.map((rateCardIds: any) => {
      collectRateCardId.push(rateCardIds.rateCardId);
    });
    const skuFromRateCards = await ratecardService.allRateCardSkus(
      collectRateCardId
    );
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
          }))
    );

    setAllSku(newSkuSchema);
    console.log(newSkuSchema, "getSku getSku getSku");
  };

  const addValueTransferPackage = async (item: any) => {
    console.log(item, "sku inclustion for value transfer");

    let abortFunction=false
    let itemsAllowedForValueTransfer=0

    tableItemData?.filter((itemData:any)=>{
        if(itemData?.valueTransfer===ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED){
            itemsAllowedForValueTransfer= itemsAllowedForValueTransfer+1
        }
        if(itemData.itemId===item.skuId){
            setAlertMessage('Package already exist in order')
            setAlertMessageStatus(true)
            abortFunction=true
        }
    })

if(modifiedTableItemData?.length>=itemsAllowedForValueTransfer){
    setAlertMessage(`only ${itemsAllowedForValueTransfer} items are selected for value transfer`)
    setAlertMessageStatus(true)
    return
}
    if(modifiedTableItemData?.length){
        modifiedTableItemData?.filter((itemData:any)=>{
            if(itemData.itemId===item.skuId){
                setAlertMessage('Package already exist in selected table')
                setAlertMessageStatus(true)
                abortFunction=true
                return
            }
        })
    }

    if(abortFunction){
        return
    }

    const getSku = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
      item.rateCardId,
      item?.skuId
    );
    const skuItem = getSku?.data?.ratecardSku;

    console.log(skuItem,getSku?.data,'sku item after selecting item')

    const valueTransferTableData: any = [...modifiedTableItemData];

    let discountApplicableInfo = {
        isDiscountApplicable: skuItem?.sku?.isDiscountApplicable?skuItem?.sku?.isDiscountApplicable:false,
        discountType: DiscountType.PERCENTAGE,
        discount: skuItem?.sku?.discountPercent?skuItem?.sku?.discountPercent:0,
      };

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
      inclusions: skuItem?.sku?.inclusions,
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
        taxGroupId: skuItem?.sku?.taxGroup?.taxGroupId
          ? skuItem?.sku?.taxGroup?.taxGroupId
          : null,
        taxGroupName: skuItem?.sku?.taxGroup?.taxGroupName
          ? skuItem?.sku?.taxGroup?.taxGroupName
          : null,
      },
      unitPrice: skuItem?.sku?.skuPrice,
      price:
        skuItem?.sku?.skuPrice *
        (skuItem?.sku?.skuQuantity ? skuItem?.sku?.skuQuantity : 1),
      taxAmount: 0,
      taxAfterDiscount: 0,
      netValue:
        skuItem?.sku?.skuPrice *
          (skuItem?.sku?.skuQuantity ? skuItem?.sku?.skuQuantity : 1) +
        0, //need to add tax here
      totalAmount:
        skuItem?.sku?.skuPrice *
          (skuItem?.sku?.skuQuantity ? skuItem?.sku?.skuQuantity : 1) +
        0, //need to add tax here
      priceAfterDiscount:
        skuItem?.sku?.isDiscountApplicable &&
        skuItem?.sku?.discountPercent &&
        !apiData?.discountInfo?.planId
          ? skuItem?.sku?.skuPrice * skuItem?.sku?.skuQuantity -
            (skuItem?.sku?.skuPrice *
              skuItem?.sku?.skuQuantity *
              skuItem?.sku?.discountPercent) /
              100
          : skuItem?.sku?.skuPrice,
      totalAfterDiscount:
        (skuItem?.sku?.isDiscountApplicable &&
        skuItem?.sku?.discountPercent &&
        !apiData?.discountInfo?.planId
          ? skuItem?.sku?.skuPrice * skuItem?.sku?.skuQuantity -
            (skuItem?.sku?.skuPrice *
              skuItem?.sku?.skuQuantity *
              skuItem?.sku?.discountPercent) /
              100
          : skuItem?.sku?.skuPrice) + 0, //need to add tax after discount here
      discountInfo: discountApplicableInfo,
      targetFacilityInfo: skuItem?.fulfillFacilityInfo,
      remarks: "",
    };

    let tempApiData = { ...apiData };
    console.log(lineItemsSchema, "line item schema for value transfer");
    valueTransferTableData.push(lineItemsSchema);
    setModifiedTableItemData(valueTransferTableData);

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
  }, []);

  console.log(
    modifiedTableItemData,
    tableItemData,
    " all sku passing to medex"
  );

  return (
    <div>
      <div className="w-full py-12 h-full">
        <div className="border-t p-4 flex justify-center px-8 ">
          <div className="text-lg  mt-2 ">Add Package</div>
          <div className="px-8 w-96 ">
            {
              <MedexCombobox
                array={allSku}
                nameKey="skuName"
                idKey="skuId"
                onSelect={addValueTransferPackage}
              />
            }
          </div>
        </div>
        {console.log(
          apiData?.valueTransferInfo?.lineItems?.length,
          "apiData?.valueTransferInfo?.lineItems?.length"
        )}
        {apiData?.valueTransferInfo?.lineItems?.length ? (
          <RetialValueTransferTable
            itemData={modifiedTableItemData}
            setItemData={setModifiedTableItemData}
            apiData={apiData}
            setApiData={setApiData}
          />
        ) : null}
      </div>
      <AlertMesseages open={alertMessageStatus} setOpen={setAlertMessageStatus} message={alertMessage}/>
    </div>
  );
}

export default RetailValueTransferBillInfo;
