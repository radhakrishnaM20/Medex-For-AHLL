
const orderApprovalVariables = {
  customerName: "Mahita",
  customerAge: "22 Years",
  customerGender: "Female",
  customerUhid: "APJ1.Y0VCS2UHQ7HT",
  customerMobile: "9618703333",
  customerEmail: "mahi.arz@gmail.com",
  customerAdress: "Hitex, Hyderabad, Telangana, India",


  orderInfo : {
    
  orderType:"",
  orderStatus:"",

  cancellationReason: "Service unavailable at facility",
  cancelReqRaisedAt: "14-11-2022, 12:46 P.M",

  upiId: "mahita@okicici",
  accountName: "",
  accountNo: "",
  ifsc: "",

  cancelledLineItems :[
    {
      itemName: "DOPPLER CAROTIDS AND VERTEBRAL",
    group: "Cardiology",
    subGroup: "Cardiology Others",
    rateCard:"Madhapur clinic ratecard",
    packageName: "",
    lineItemStatus: "cancel_requested",
  
    unitPrice: 1000,
    quantity: 1,
    discountVal: "Not Applicable",
    gross: 1000,
    discountedGross: "Not Applicable",
    taxAmount: 180,
    sponsoredAmount: 0,
    netValue: 1180,
    },
  ],

  lineItems: [
    {
    itemName: "DOPPLER CAROTIDS AND VERTEBRAL",
  group: "Cardiology",
  subGroup: "Cardiology Others",
  rateCard:"Madhapur clinic ratecard",
  packageName: "",
  lineItemStatus: "cancel_requested",

  unitPrice: 1000,
  quantity: 1,
  discountVal: "Not Applicable",
  gross: 1000,
  discountedGross: "Not Applicable",
  taxAmount: 180,
  sponsoredAmount: 0,
  netValue: 1180,
  },
  {
    itemName: "DOPPLER CAROTIDS AND VERTEBRAL",
  group: "Cardiology",
  subGroup: "Cardiology Others",
  rateCard:"Madhapur clinic ratecard",
  packageName: "",
  lineItemStatus: "cancel_requested",

  unitPrice: 1000,
  quantity: 1,
  discountVal: "Not Applicable",
  gross: 1000,
  discountedGross: "Not Applicable",
  taxAmount: 180,
  sponsoredAmount: 0,
  netValue: 1180,
  },
],
  
  totalAmount: 2360,
  afterDiscountAmount: 2360,
  amountSponsored: 0,
  amountPaid: 2360,
  refundedAmount: 0,
  refundableAmount: 1180,
  },
  
};

 function fill_template() {

  let template = Handlebars.compile(
    document.querySelector("#template").innerHTML
  );
  let filled = template(orderApprovalVariables);
  document.querySelector("#output").innerHTML = filled;
  const objHtml=document.querySelector("#output").innerHTML;
  console.log(objHtml,"objHtml");
  return objHtml;
}
window.addEventListener("load", fill_template);
