import { stringify } from "querystring";

const PrescribedInfo = {
  doctorId: "",
  doctorName: ""
}
export const ordersSchema = {
  orderDisplayId: "",
  orderBillId:"",
  clientId: "",
  status: "",
  customerInfo: {
    medexUID: "",
    appUserId: "",
    appUserDisplayId: "",
    fullName: "",
    dobInEpoch: 0,
    gender: "",
    email: "",
    phone: "",
    address: "",
    // fdeFeedback:"",
  },
  facilityInfo: {
    facilityId: "",
    facilityName: "",
  },
  referralInfo: {
    clientId: "",
    referralId: "",
    referralType: "",
    referralName: "",
    referralTypeId: "",
    contactInfo: {
      email: "",
      phoneNumber: 0,
      address: "",
    }
  },
  discountInfo: {
    discountInfo: {
      discountType:
        '',
      discountValue:
        0,
    },
    discountStatus: '',
    isApprovalRequired: false,
    isDocumentsRequired: false,
    planId: '',
    planName: '',
    planCategory: '',
  },

  employerInfo: {
    employeeId: "",
    employerId: "",
    employerName: "",
    documents: [], //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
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
  changelog: [],
  lineItems: [],

  totalAmount: 0.00,
  dueAmount: 0.00,

  employerToPay: 0.00,
  customerToPay: 0.00,
  amountPaid: 0.00,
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
  refundInfo: {
    refundMode: "",
    refundAmount: 0.00,
    refundedAmount: 0.00,
    bankDetails: {
      accountName: "",
      accountNo: "",
      ifsc: "",
      bankName:"",
      supportingDocuments: [],
    },
    sourceOfAwareness: {
      awarenessSourceName: "",
      awarenessSourceId: ""
    },
    upiDetails: {
      upiId: "",
    },
  },

  genericDocumentsUpload: [],

  RefundPatientDepositAmount: {
    refundPatientDepositAmount: 0.00,
    refundedAt: 0,
    refundIssuedBy: "string",
  },

  payments: [],
  prescribedInfo: PrescribedInfo,

  supportedDocuments: [],
  orderType: "",
  medexorderId: "",
  checkoutId: "",
  rejectInfo: {
    rejectedAt: 0,
    rejectedBy: "",
    rejectedReason: "",
    description: "",
  },
  sponsorInfo: {
    sponsorName: "",
    sponsorAmount: 0.00,
    emiDocuments: [],
    instructions: ""
  },

  customPriceRemarks: "",

  valueTransferInfo: {
    lineItems: [],
    rejectInfo: {
      rejectedAt: 0,
      rejectedBy: "",
      rejectedReason: "",
      description: "",
    },
  },
  visitDisplayId: "",
  invoiceInfo: {
    invoiceDisplayId: "",
    invoiceId: ''
  },
  totalAfterDiscount:0.00
};
