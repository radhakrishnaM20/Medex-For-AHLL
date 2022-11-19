const emiApprovalVariables = {
  customerName: "",
  customerAge: "",
  customerGender: "",
  customerUhid: "",
  customerMobile: "",
  customerEmail: "",
  customerAdress: "",

  orderInfo: {
    emiSponsor: "",
    remarks: "",
    emiReqRaisedAt: "",

    lineItems: {
        itemName: "",
        groupName: "",
        subGroupName: "",
        rateCard: "",
        packageName: "",
        lineItemStatus: "",
    
        unitPrice: 0,
        quantity: 0,
        discountVal: 0,
        gross: 0,
        discountedGross: 0,
        taxAmount: 0,
        sponsoredAmount: 0,
        netValue: 0,
    },

    totalAmount: 0,
    afterDiscountAmount: 0,
    amountSponsored: 0,
    amountPaid: 0,
    refundedAmount: 0,
    refundableAmount: 0,
  },
};
