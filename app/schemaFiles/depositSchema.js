//@ts-nocheck
export const depositsSchema ={
    depositId: "",
    clientId: "",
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
   
    referralInfo: {
        referrerTypeId:"",
        referrerType: "",
        referrerId: "",
        referrerName: "",
      },

    skus: [],
    serviceAmount:0,
    amount: 0,     // amount
    payments: [],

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
    }
};


