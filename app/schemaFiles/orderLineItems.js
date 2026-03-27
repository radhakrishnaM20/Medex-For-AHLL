// @ts-nocheck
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

const  chargeHeadInfo= {
  chargeHeadId: "",
  chargeHeadName: ""
}

export const lineItemsSchema ={

  orderId: "",
  rateCardInfo: {
    rateCardId: "",
    rateCardName: "",
  },
  agreementInfo: {
    agreementId: "",
    agreementName: "",
  },
  itemId: "",
  itemName: "",
  itemCode: "",
  itemDescription: "",
  itemType: "",
  status: "",
  cancelRequestRaised: "",
  inclusions: [],
  unitPrice: 0,
  price: 0,
  isCombinedTest:"",
  isConsentRequired:"",
  quantity: 0,
  maxCustomPrice:0,
  group: {
    groupId: "",
    groupName: "",
  },
  chargeHeadInfo:chargeHeadInfo,
  subGroup: {
    subGroupId: "",
    subGroupName: "",
  },
  taxGroupInfo: {
    taxGroupId: "",
    taxGroupName: "",
  },
  sponsorshipInfo: {
    sponsorship: 0,
    sponsorshipType: "",
  },
  discountInfo: {
      isDiscountApplicable: Boolean,
      discountPercent:0
    },
  isHomeCollectioni:Boolean,
  sacNumber:'',
  targetFacilityInfo: {
    facilityId: "",
    facilityName: "",
  },
  samplTypeInfo:{
    sampleTypeId: '',
    sampleTypeName: '',
  },
  departmentInfo:{
    departmentId: '',
    departmentName: '', 
   },
  taxAmount: 0,
  taxAfterDiscount: 0,
  netValue: 0,
  totalAfterDiscount: 0,
  statusLog: [],
  remarks: "",
  cancellationInfo: cancellationInfo,
  isCancelledAfterPostBill:false

 
  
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
