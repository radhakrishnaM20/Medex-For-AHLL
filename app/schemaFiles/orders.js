// @ts-nocheck
import { stringify } from "querystring";

const PrescribedInfo = {
  doctorId: "",
  doctorName: "",
  doctorDisplayId: ""
}
export const ordersSchema = {
  orderId: null,
  orderDisplayId: "",
  orderBillId: null,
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
    reg_Date: ""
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
    discountRules: []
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
    effectiveFrom: "",
    effectiveTo: "",
    isActive: "",
    supportingDocuments: [],
    instructionsForBilling: []
  },
  changelog: [],
  lineItems: [],
  deletedLineItems: [],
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
    accountName: "",
    accountNo: "",
    ifsc: "",
    bankName: "",
    documents: []
  },
  visitId: "",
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
  refundableAmount: 0,
  valueTransferInfo: {
    lineItems: [],
    rejectInfo: {
      rejectedAt: 0,
      rejectedBy: "",
      rejectedReason: "",
      description: "",
    },
  },
  visitDisplayId: null,
  invoiceInfo: {
    invoiceDisplayId: "",
    invoiceId: ''
  },
  totalAfterDiscount: 0.00,
  valueTransferRefundedAmount: 0.00,
  valueTransferedOrderCount: 0,
  invoiceBlobUrl: "",
  valueTransferredOrderId: null,
  remarks: "",
  taxAfterDiscount: 0.00,
  orderCancellationDays: 0,
  depositId: null,
  orderCategory: null
};



export const capOrdersSchema = {
  orderId: null,
  orderDisplayId: "",
  orderBillId: null,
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
    // discountRules:[]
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
    effectiveFrom: "",
    effectiveTo: "",
    isActive: "",
    supportingDocuments: [],
    instructionsForBilling: []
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
    accountName: "",
    accountNo: "",
    ifsc: "",
    bankName: "",
    documents: []
  },
  visitId: "",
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
  refundableAmount: 0,
  valueTransferInfo: {
    lineItems: [],
    rejectInfo: {
      rejectedAt: 0,
      rejectedBy: "",
      rejectedReason: "",
      description: "",
    },
  },
  visitDisplayId: null,
  invoiceInfo: {
    invoiceDisplayId: "",
    invoiceId: ''
  },
  totalAfterDiscount: 0.00,
  valueTransferRefundedAmount: 0.00,
  valueTransferedOrderCount: 0,
  invoiceBlobUrl: "",
  taxAfterDiscount: 0,
};


export const bookOrdersSchema = {
  orderId: null,
  orderDisplayId: "",
  orderBillId: null,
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
    // discountRules:[]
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
    effectiveFrom: "",
    effectiveTo: "",
    isActive: "",
    supportingDocuments: [],
    instructionsForBilling: []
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
    accountName: "",
    accountNo: "",
    ifsc: "",
    bankName: "",
    documents: []
  },
  visitId: "",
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
  refundableAmount: 0,
  valueTransferInfo: {
    lineItems: [],
    rejectInfo: {
      rejectedAt: 0,
      rejectedBy: "",
      rejectedReason: "",
      description: "",
    },
  },
  visitDisplayId: null,
  invoiceInfo: {
    invoiceDisplayId: "",
    invoiceId: ''
  },
  totalAfterDiscount: 0.00,
  valueTransferRefundedAmount: 0.00,
  valueTransferedOrderCount: 0,
  invoiceBlobUrl: "",
  taxAfterDiscount: 0,
};

