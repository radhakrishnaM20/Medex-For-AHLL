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
    depositStatus: "",
   
    referralInfo: {
        referrerTypeId:"",
        referrerType: "",
        referrerId: "",
        referrerName: "",
      },
    skus: [],
    amount: "",     // amount
    payments: [],

    convertedInfo: {
        convertedAt: "",
        convertedBy: "",
        description: "",
    },
    cancelInfo: {
        cancelledAt: "",
        cancelledBy: "",
        cancelReason: "",
        description: "",
    },
};


