import { patientActionButtonTypes } from "../models/MedexOrder";

//@ts-nocheck
export const depositsSchema = {
  depositId: "",
  clientId: "",
  depositDisplayId: "",
  customerInfo: {
    medexUID: '',
    appUserId: '',
    appUserDisplayId: '',
    fullName: '',
    dobInEpoch: 0,
    gender: '',
    email: '',
    phone: '',
    address: '',
  },

  referralInfo: {
    clientId: "",
    referralId: "",
    referralType: "",
    referralTypeId: "",
    referralName: "",
    contactInfo: {
      email: "",
      phoneNumber: "",
      address: "",
    }
  },

  employerInfo: {
    employeeId: "",
    employerId: "",
    employerName: "",
    documents: [],
    employerAddress: "",
  },

  skus: [],
  totalAmount:0,
  paidAmount:0,
  availableAmount: 0,
  payments: [],
  depositStatus: "",
  convertedInfo: [],
  cancelInfo: {
    cancelledAt: "",
    cancelledBy: "",
    cancelReason: "",
    description: "",
  },
  facilityInfo: {
    facilityId: "",
    facilityName: "",
  },
  // openInfo: [],
  closedInfo: {
    closedAt: 0,
    closedBy: "",
    description: "",
  },
  openInfo: {
    openedAt: 0,
    openedBy: "",
    description: "",
  },

  refundInfo: {
    refundMode: "",
    refundAmount: 0,
    bankDetails: {
      accountName: "",
      accountNo: "",
      ifsc: "",
      supportingDocuments: [],
    },
    upiDetails: {
      upiId: "",
    },
  },

  rejectInfo: {
    rejectedAt: "",
    rejectedBy: "",
    rejectedReason: "",
    description: "",
  },
  checkoutId: "",
  visitDisplayId:"",
  refundedAmount:0,
  visitId:""
}

export const cancellationInfo = {
  isApproved: "",
  approvedAmount: 0,
  remarks: "",
  approverId: "",
  processedAt: 0,
}

export const lineItemsSchema = {
  aggrementInfo:{
    aggrementId:"",
    aggrementName:""
  },
  itemId: "",
  itemDisplayId: "",
  itemName: "",
  itemCode: "",
  itemDescription: "",
  itemType: "",
  status: "",
  serviceType: "",
  cancelRequestRaised: false,
  unitPrice: 0,
  price: 0,
  isCombinedTest: "",
  isConsentRequired: "",
  quantity: 0,
  maxCustomPrice: 0,
  samplTypeInfo:"",
  priceAfterDiscount:0,
  rateCardInfo:{
    rateCardId:"",
    rateCardName:""
  },
  group: {
    skuGroupId: "",
    skuGroupName: "",
  },
  subGroup: {
    skuSubGroupId: "",
    skuSubGroupName: "",
  },
  taxGroup: {
    clientId: "",
    metaInfo: {},
    taxGroupId: "",
    taxGroupName: "",
    taxes:[]
  },
  sponsorshipInfo: {
    sponsorship: 0,
    sponsorshipType: "",
  },
  discountInfo: {
    isDiscountApplicable: Boolean,
    discountPercent: 0
  },
  isHomeCollectionApplicable: Boolean,
  sacNumber: '',
  targetFacilityInfo: {
    facilityId: "",
    facilityName: "",
  },
  sampleTypeInfo: {
    sampleTypeId: '',
    sampleTypeName: '',
  },
  departmentInfo: {
    departmentId: '',
    departmentName: '',
  },
  taxAmount: 0,
  taxAfterDiscount: 0,
  netValue: 0,
  totalAfterDiscount: 0,
  cancellationInfo: cancellationInfo,
  consumedQuantity: 0,
  cancelledQuantity: 0,
  inclusions:[],
  statusLog:[],
  sponsorshipAmount:0,
  taxGroupInfo:{
    taxGroupId:"",
    taxGroupName:""
  },
  careProviderInfo:{},
  parameters:{},
  attachments:{},
  remarks:"",
  packageCategory:"",
  chargeHeadInfo :{
    chargeHeadId: '',
    chargeHeadName: '',
  },
}





