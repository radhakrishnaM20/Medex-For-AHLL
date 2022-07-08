export const ordersSchema={
    rateCardId:"",
    rateCardName:"",
    itemId:"",
    itemName:"",
    itemCode:"",
    itemType:"",
    itemDescription:"",
    inclusions:[],
    unitPrice:0,
    quantity:0,
    price:0,
    group:group,
    subGroup:subGroup,
    targetFacilityInfo:targetFacilityInfo,
    remarks:"",
    isCancelled:false
}
const group={
    groupId:"",
    groupName:""
}
const subGroup={
    subGroupId:"",
    subGroupName:""
}
const targetFacilityInfo={
    facilityId:"",
    facilityName:""
}