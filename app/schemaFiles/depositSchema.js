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
    availableDeposit:"",
    amount: "",     // amount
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


