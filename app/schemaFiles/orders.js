export const ordersSchema = {
  orderDisplayId: "",
  clientId: "",
  status: "",
  orderId: "",
  customerInfo: {
    medexUid: "",
    appUserId: "",
    appUserDisplayId: "",
    fullName: "",
    age: "",
    gender: "",
    email: "",
    phone: "",
    address: "",
  },
  facilityInfo: {
    facilityId: "",
    facilityName: "",
  },
  referralInfo: {
    referrerId: "",
    referrerType: "",
    referrerName: "",
    referrerNameId: "",
  },

  employerInfo: {
    employerId: "",
    employerName: "",
    employeeIdentityDocuments: "", //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
    employerAddress: "",
  },
  rateCardInfo: {
    rateCardId: "",
    rateCardName: "",
  },
  agreementInfo: {
    agreementId: "",
    agreementName: ",",
    sponsorshipPercent: "",
  },
  changelog:[],
  lineItems: [],

  totalAmount: 0,

  employerToPay: 0,
  customerToPay: 0,
  amountPaid: 0,
  openInfo: {
    openedAt: 0,
    openedBy: "",
    description: "",
  },
  closedInfo: {
    closedAt: 0,
    closedBy: "", 
    description: "",
  },
  cancelInfo: {
    cancelledAt: 0,
    cancelledBy: "",
    cancelReason: "",
    description: "",
  },
  // refundInfo: {
  //   refundTo: {
  //     refundToId: "",
  //     refundTo: "",
  //   },
  //   refundTypes: {
  //     refundTypeId: "",
  //     refundType: "",
  //     refundDetails: {},
  //     supportDocument: [],
  //   },
  // },

  refundInfo: {
    refundMode: "",
    refundAmount: 0,
    bankDetails:{
      accountName: "",
      accountNo: "",
      ifsc: "",
      supportingDocuments: [],
    },
    upiDetails: {
      upiId: "",
    },
  },
  payments: [],
  supportedDocuments: [],
  orderType: "",
  medexorderId: "",
  checkoutId:"",
  rejectInfo: {
    rejectedAt: 0,
    rejectedBy: "",
    rejectedReason: "",
    description: "",
  },
  sponsorInfo: {
    sponsorName: "",
    sponsorAmount: 0,
    emiDocuments: "",
    instructions: ""
  },
  
  customPriceRemarks : ""
};
