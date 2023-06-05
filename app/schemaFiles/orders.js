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

  totalAmount: { type: 'decimal', precision: 10, scale: 2 },
  dueAmount: { type: 'decimal', precision: 10, scale: 2 },

  employerToPay: { type: 'decimal', precision: 10, scale: 2 },
  customerToPay: { type: 'decimal', precision: 10, scale: 2 },
  amountPaid: { type: 'decimal', precision: 10, scale: 2 },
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
    refundAmount: { type: 'decimal', precision: 10, scale: 2 },
    refundedAmount: { type: 'decimal', precision: 10, scale: 2 },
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
    refundPatientDepositAmount: { type: 'decimal', precision: 10, scale: 2 },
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
    sponsorAmount: { type: 'decimal', precision: 10, scale: 2 },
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
  totalAfterDiscount:{ type: 'decimal', precision: 10, scale: 2 }
};
