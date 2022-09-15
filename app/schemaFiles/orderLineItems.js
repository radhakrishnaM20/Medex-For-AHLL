
const group= {
    groupId:"",
    groupName:"",
}
const subGroup = {
    subGroupId: "",
    subGroupName:"",
}
const targetFacilityInfo ={
    facilityId: "",
    facilityName:"",
}
const cancellationInfo = {
    isApproved: "",
    approvedAmount: 0,
    remarks: "",
    approverId: "",
    processedAt: 0,
  }

export const lineItemsSchema ={

    orderId: "",
    rateCardInfo: {
      rateCardId: "",
      rateCardName: "",
    },
    aggrementInfo: {
      aggrementId: "",
      aggrementName: "",
    },
    itemId: "",
    itemName: "",
    itemCode: "",
    itemDescription: "",
    itemType: "",
    status: "",
    inclusions: [],
    unitPrice: 0,
    price: 0,
    quantity: 0,
    group: {
      groupId: "",
      groupName: "",
    },
    subGroup: {
      subGroupId: "",
      subGroupName: "",
    },
    taxGroupInfo: {
      taxGroupId: "",
      taxGroupName: "",
    },
    discountInfo: {
        discount: 0,
        discountType: "",
        discountApplied: "",
      },
    targetFacilityInfo: {
      facilityId: "",
      facilityName: "",
    },
    
    taxAmount: 0,
    taxAfterDiscount: 0,
    netValue: 0,
    totalAfterDiscount: 0,
    statusLog: [],
    remarks: "",
    cancellationInfo: cancellationInfo
    
    // rateCardId:"",
    // rateCardName:"",
    // packageId: "",
    // packageName: "",
    // itemId: "",
    // itemName: "",
    // itemCode: "",
    // itemType: "",
    // itemDescription: "",
    // inclusions: [],
    // unitPrice: 0,
    // quantity: 0,
    // price: 0,
    // group: group,
    // subGroup: subGroup,
    // targetFacilityInfo: targetFacilityInfo,
    // remarks:"",
    // isCancelled: false,
    // status: "", // will be added in fulfillments
    // statusLog: [] // will be added in fulfillments
}
