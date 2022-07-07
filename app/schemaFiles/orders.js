export const ordersSchema={
    clientId: "",
    status: "",
    orderId: "",
    customerInfo: {
      medexUid: '',
      appUserId: '',
      appUserDisplayId: '',
      fullName: '',
      age: '',
      gender: '',
      email: '',
      phone: '',
      address: '',
    },
    facilityInfo: {
      facilityId: "",
      facilityName: "",
    },
    referralInfo: {
      referrerId: '',
      referrerType: '',
      referrerName: '',
      referrerNameId: '',
    },

    employerInfo: {
      employerId: '',
      employerName: '',
      employeeIdentityDocuments: '', //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
      employerAddress: '',
    },
    rateCardInfo: {
      rateCardId: '',
      rateCardName: '',
    },
    agreementInfo: {
      agreementId: '',
      agreementName: ',',
      sponsorshipPercent: '',

    },
    lineItems: [],

    totalAmount: 0,

    employerToPay:0,
    customerToPay: 0,
    amountPaid: 0,
    openInfo: {
      openedAt: '',
      openedBy: "",
      description: "",
    },
    closedInfo: {
      closedAt: "",
      closedBy: "",
      description: "",
    },
    cancelInfo: {
      cancelledAt: "",
      cancelledBy: "",
      cancelReason: "",
      description: "",
    },
    payments: [],
    supportedDocuments: [],
    orderType: '',
    medexorderId:""
  };