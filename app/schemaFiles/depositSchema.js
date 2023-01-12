//@ts-nocheck
export const depositsSchema = {
  depositId: "",
  clientId: "",
  depositDisplayId:"",
  customerInfo: {
    medexUID: '',
    appUserId: '',
    appUserDisplayId: '',
    fullName: '',
    dobInEpoch:0,
    gender: '',
    email: '',
    phone: '',
    address: '',
  },

  referralInfo: {
    clientId:"",
    referralId: "",
    referralType: "",
    referralTypeId: "",
    referralName: "",
    contactInfo:{
      email: "",
      phoneNumber: "",
      address: "",
    }
  },

  employerInfo: {
    employeeId: "",
    employerId: "",
    employerName: "",
    documents: [], //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
    employerAddress: "",
  },

  skus: [],
  serviceAmount: 0,
  amount: 0,     // amount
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
  openInfo: [],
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

  rejectInfo: {
    rejectedAt: "",
   rejectedBy: "",
    rejectedReason: "",
    description: "",
  },
  checkoutId:""

};


