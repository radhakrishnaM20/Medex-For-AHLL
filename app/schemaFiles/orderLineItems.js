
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

export const lineItemsSchema ={
    rateCardId:"",
    rateCardName:"",
    packageId: "",
    packageName: "",
    itemId: "",
    itemName: "",
    itemCode: "",
    itemType: "",
    itemDescription: "",
    inclusions: [],
    unitPrice: 0,
    quantity: 0,
    price: 0,
    maxCustomPrice: 0,
    group: group,
    subGroup: subGroup,
    targetFacilityInfo: targetFacilityInfo,
    remarks:"",
    isCancelled: false,
    status: "", // will be added in fulfillments
    statusLog: [] // will be added in fulfillments
}
