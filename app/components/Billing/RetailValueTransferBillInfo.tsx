import React, { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import iamService from "../../services/iam.service";
import ratecardService from "../../services/ratecards.service";
import MedexCombobox from "../../utilities/combobox";

function RetailValueTransferBillInfo() {
    const [allSku,setAllSku]=useState([])
    const getItems=async()=>{
        const rateCards: any = await iamService.getPreferenceByPreferenceType(
          PREFERENCE_TYPES.RATE_CARDS
        );
        console.log(
          rateCards?.preferenceInfo?.rateCards,
          "rate cards for skus"
        );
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
         item?.skus?.filter((sku: any) => {
        //    if (sku.skuType == "package") {
             (item.clientId = item?.clientId),
               (item.clientName = item?.clientName),
               (item.effectiveFrom = item?.effectiveFrom),
               (item.effectiveTo = item?.effectiveTo),
               (item.isActive = item?.isActive),
               (item.rateCardId = item?.rateCardId),
               (item.rateCardName = item?.rateCardName),
               (sku = sku);
             return item;
        //    }
         })
     );

        // setAllSku(newSkuSchema)
          console.log(skuFromRateCards?.data?.rateCards,'getSku getSku getSku')
    }
    useEffect(()=>{
        getItems()
    },[])
    {console.log(allSku,' all sku passing to medex')}
  return (
    <div>
      <div className="w-full py-6">
        <div className="border-t p-4 flex justify-center px-8 ">
          <div className="text-lg  mt-2">Add Package</div>
          <div className="px-8 w-96">{<MedexCombobox 
            array={allSku}
          />}</div> 
        </div>
      </div>
    </div>
  );
}

export default RetailValueTransferBillInfo;
