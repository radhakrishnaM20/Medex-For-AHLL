import React, { useEffect } from "react";
import * as Handlebars from "handlebars";

const handlebarsT = () => {
  var source = `
  
  <!DOCTYPE html>
<html>
<script>
    function approve(url) {
        window.open(url);
    }
    function reject(url) {
        window.open(url);
    }
// window.addEventListener("load", fill_template);
// alert("hello")

</script>
<!-- <script src="./orderApprovalTemplate-variables.js"></script> -->
<script src="https://cdn.jsdelivr.net/npm/handlebars@4.7.7/dist/handlebars.min.js"></script>

<!-- <script src="https://cdnjs.cloudflare.com/ajax/libs/handlebars.js/4.7.7/handlebars.min.js" integrity="sha512-RNLkV3d+aLtfcpEyFG8jRbnWHxUqVZozacROI4J2F1sTaDqo1dPQYs01OMi1t1w9Y2FdbSCDSQ2ZVdAC8bzgAg==" crossorigin="anonymous" referrerpolicy="no-referrer"></script> -->
<meta name="viewport" content="width=device-width, initial-scale=1.0">


<style>
    .button-19:after {
        background-clip: padding-box;
        background-color: #1CB0F6;
        border: solid transparent;
        border-radius: 16px;
        border-width: 0 0 4px;
        bottom: -4px;
        content: "";
        left: 0;
        position: absolute;
        right: 0;
        top: 0;
        z-index: -1;
    }

    .button-19:main,
    .button-19:focus {
        user-select: auto;
    }

    .button-19:hover:not(:disabled) {
        filter: brightness(1.1);
        -webkit-filter: brightness(1.1);
    }

    .button-19:disabled {
        cursor: auto;
    }


    .buttons {
        display: flex;
        justify-content: right;
        margin-right:10px
    }

    .approveButton {
        background-color: #4caf50;
        /* Green */
        border: none;
        color: white;
        padding: 15px 32px;
        text-align: center;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        margin: 4px 2px;
        cursor: pointer;
    }
    body{
        padding: 10px;
    }

    /* //{background-color: #f44336;} */

    .rejectButton {
        background-color: #f44336;
        border: none;
        color: white;
        padding: 15px 32px;
        text-align: center;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        margin: 4px 2px;
        cursor: pointer;
    }

    .info {
        display: flex;
    }

    .customerInfo {
        border: 2px solid;
    }

    dt {
        margin-left: 10px;
    }

    dd {
        display: block;
        margin-left: 2px;
        margin-right: 10px
    }
    
    h5 {
        margin-left: 10px;
    }

    hr {
        margin: 10px;
    }

    td,
    th {
        border: 1px solid #dddddd;
        text-align: left;
        padding: 8px;
    }
    .billInfo {
        display: flex;
        padding-top: 24px;
        padding-left: 4px;
        padding-bottom:24px;
        text-align: right;
        justify-content: space-between;
    }
    dd.billTotal{
        margin-left: 10px;
    }
    dt.billTotal{
        margin-left: 10px;
        padding-right: 10px;
    }
    span.billTotal{
        font-size: 12px;
        padding: 4px;
    }
    div.billTotal{
        border-right: 1px solid;
        padding-top : 4px
    }
    p.subject{
        font-size: 20px;
    }
   
    
</style>



<body >
    
<p class="subject">Dear Authoriser, please find the details of line items for which cancellation has been requested. Kindly do the needful. </p>
<br />
<div class="customerInfo">
    <h5>Customer Details:</h5>
    <dl class="info">
        <dt>Customer Info: </dt>
        <dd>{{customerName}}, {{customerAge}} ,{{customerGender}} </dd>
        <dt>Customer Identifier(UHID): </dt>
        <dd>{{customerUhid}}</dd>
        <dt>Contact Info: </dt>
        <dd>{{customerMobile}} | {{customerEmail}}</dd>
        <dt>Address: </dt>
        <dd>{{customerAdress}}</dd>
    </dl>
    <hr>
    <h5>Additonal Information:</h5>
    <dl class="info">
        <dt>Reason For Cancellation: </dt>
        <dd>{{orderInfo.cancellationReason}}</dd>
        <dt>Cancel Request Raised At: </dt>
        <dd>{{orderInfo.cancelReqRaisedAt}}</dd>
    </dl>
    <hr>
    <h5>Refund Details:</h5>
    <dl class="info">
        <dt>UPI ID: </dt>
        <dd>{{orderInfo.upiId}}</dd>
        <!-- <dt>Account Name: </dt>
        <dd>MAHITA SRI ARZA</dd>
        <dt>Account Number: </dt>
        <dd>5555777788883333</dd>
        <dt>IFSC: </dt>
        <dd>ICIC0000987</dd> -->
        <!-- <dt>Supporting Documents: </dt> -->
        <!-- <a>doc1</a> -->
    </dl>
    <hr>
    <h5>Cancellation Requested:</h5>
    <table>
        <thead>
            <tr>
                <th>S.No</th>
                <th>Item Details</th>
                <th>Rate Card</th>
                <!-- <th>Package Name</th> -->
                <th>Item Status</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Discount</th>
                <!-- <th>Maximum Unit Price</th> -->
                <th>Gross Value</th>
                <th>Discounted Gross</th>
                <th>Tax Amount</th>
                <!-- <th>Sponsored Amount(Percent)</th> -->
                <th>Net Value</th>
            </tr>
        </thead>
        <tbody>
            {{#each orderInfo.cancelledLineItems}}
            <tr>
                <td>1</td>
                <td>{{itemName}}, 
                    {{group}}
                    {{subGroup}}</td>
                <!-- <td>Lab Tests</td> -->
                <td>{{rateCard}}</td>
                <td>{{lineItemStatus}} </td>
                <td>{{unitPrice}}</td>
                <td>{{quantity}}</td>
                <td>{{discountVal}} </td>
                <!-- <td>Max unit price custom</td> -->
                <td>{{gross}}</td>
                <td>{{discountedGross}} </td>
                <td>{{taxAmount}}</td>
                <!-- <td>118(10%)</td> -->
                <td>{{orderInfo.lineItemInfo.netValue}}</td>
            </tr>
            {{/each}}
        </tbody>

    </table>
    <h5>Order Line Items: </h5>
    <table>
        <thead>
            <tr>
                <th>S.No</th>
                <th>Item Details</th>
                <th>Rate Card</th>
                <th>Item Status</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Discount</th>
                <th>Gross Value</th>
                <th>Discounted Gross</th>
                <th>Tax Amount</th>
                <th>Net Value</th>
            </tr>
        </thead>
        <tbody>
            {{#each orderInfo.lineItems}}
            <tr>
                <td>1</td>
                <td>{{itemName}}, 
                    {{group}}
                    {{subGroup}}</td>
                <!-- <td>Lab Tests</td> -->
                <td>{{rateCard}}</td>
                <td>{{lineItemStatus}} </td>
                <td>{{unitPrice}}</td>
                <td>{{quantity}}</td>
                <td>{{discountVal}} </td>
                <!-- <td>Max unit price custom</td> -->
                <td>{{gross}}</td>
                <td>{{discountedGross}} </td>
                <td>{{taxAmount}}</td>
                <!-- <td>118(10%)</td> -->
                <td>{{orderInfo.lineItemInfo.netValue}}</td>
            </tr>
            {{/each}}
        </tbody>
    </table>
    <div class="billInfo">
        <div class="billTotal">
            <dd class="billTotal">Total Amount</dd>
            <dt class="billTotal"><span class="billTotal">INR</span>{{orderInfo.totalAmount}}</dt>
        </div>
        <div class="billTotal">
            <dd class="billTotal">After Discount Amount</dd>
            <dt class="billTotal"><span class="billTotal">INR</span>{{orderInfo.afterDiscountAmount}}</dt>
        </div>
        <div class="billTotal">
            <dd class="billTotal">Amount Paid</dd>
            <dt class="billTotal"><span class="billTotal">INR</span>{{orderInfo.amountPaid}}</dt>
        </div>
        <div class="billTotal">
            <dd class="billTotal">Refunded Amount</dd>
            <dt class="billTotal"><span class="billTotal">INR</span>{{orderInfo.refundedAmount}}</dt>
        </div>
        <div class="billTotal">
            <dd class="billTotal">Refundable Amount</dd>
            <dt class="billTotal"><span class="billTotal">INR</span>{{orderInfo.refundableAmount}}</dt>
        </div>
        <div class="buttons">
            <button onclick="return approve('http://localhost:3000/approval/orderReject.html')" text="Approve" class="approveButton">Approve</button>
            <button onclick="return reject('http://localhost:3000/approval/orderReject.html')" text="Reject" class="rejectButton">Reject</button>
        </div>
    </div>
</div>
       
  
</body>
 
</html>`;

  var data = {
    customerName: "Mahita",
    customerAge: "22 Years",
    customerGender: "Female",
    customerUhid: "APJ1.Y0VCS2UHQ7HT",
    customerMobile: "9618703333",
    customerEmail: "mahi.arz@gmail.com",
    customerAdress: "Hitex, Hyderabad, Telangana, India",

    orderInfo: {
      orderType: "",
      orderStatus: "",

      cancellationReason: "Service unavailable at facility",
      cancelReqRaisedAt: "14-11-2022, 12:46 P.M",

      upiId: "mahita@okicici",
      accountName: "",
      accountNo: "",
      ifsc: "",

      cancelledLineItems: [
        {
          itemName: "DOPPLER CAROTIDS AND VERTEBRAL",
          group: "Cardiology",
          subGroup: "Cardiology Others",
          rateCard: "Madhapur clinic ratecard",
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
          rateCard: "Madhapur clinic ratecard",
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
          rateCard: "Madhapur clinic ratecard",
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
  const renderTemplate = (templateData: object, templateString: string) => {
    var template: any = Handlebars.compile(templateString);
    if (template) {
      return template(templateData);
    }
  };

  return <div>{renderTemplate(data, source)}</div>;
};

export default handlebarsT;
