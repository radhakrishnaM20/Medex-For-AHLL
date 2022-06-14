// @ts-nocheck





   //**************** estimate Template for display******************/



export function EstimationInvoice(patientDetails, tableItemData,itemPrice,itemData, sponsorToPay, netAmountToPayInVisit, orderDate, refferdName, facilityName,) {
    var a = ['','one ','two ','three ','four ', 'five ','six ','seven ','eight ','nine ','ten ','eleven ','twelve ','thirteen ','fourteen ','fifteen ','sixteen ','seventeen ','eighteen ','nineteen '];
var b = ['', '', 'twenty','thirty','forty','fifty', 'sixty','seventy','eighty','ninety'];

function inWords (num) {
    if ((num = num.toString()).length > 9) return 'overflow';
    let n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return; var str = '';
    str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'crore ' : '';
    str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'lakh ' : '';
    str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'thousand ' : '';
    str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'hundred ' : '';
    str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) + 'only ' : '';
    return str;
}

 
  return  `<!DOCTYPE html>
  <html lang="en">
  
  
  <head>
  
      <style>
          @import url('https://fonts.googleapis.com/css2?family=Work+Sans&display=swap');
      
          body {
              font-family: 'work sans';
              padding: 10px 10vw;
              line-height: 0.8;
              font-size: 12px;
              height: 400px;
          }
      
          .center {
              text-align: center;
          }
  
          .min-height-20{
              height: 30px;
              
          }
      
          .flex {
              display: flex;
          }
      
          .row {
              flex-direction: row;
          }
      
          .column {
              flex-direction: column;
          }
      
          .space-between {
              justify-content: space-between;
          }
      
          .box {
              height: 200px
          }
      
          .bold {
              font-weight: 600;
          }
      
          span {
              font-weight: 300;
          }
          .justify-end {
              text-align: right;
          }
          .justify-start {
              text-align: left;
          }
      
          .columns4 {
              display: grid;
              grid-template-columns: 1fr 1fr 1fr 1fr;
              width: 100%;
          }
      
          .grid {
              display: grid;
              grid-template-columns: 1fr 1fr ;
              width:310px;
              line-height: 0.7px;
          }
      
          img {
              width: auto;
              height: 100px;
          }
      
          .mb {
              margin-bottom: 0;
          }
          .width-100{
              width: 100%;
          }
          hr {
    border: 1px solid black;
    border-radius: 1px;
  }
  
      </style>
  
  </head>
  <body>
      <div>
          <img src="/ahll_logo.png" alt="logo"/>
      </div>
      <hr>
      <div>
          <h1 class="center">Estimation Invoice</h1>
      </div>
      <div class="flex row space-between ">
          <div class="grid   ">
              <p class="mb bold">Name</p><p>:${patientDetails?.fullName
                ? patientDetails?.fullName
                : patientDetails?.patientName}</p>
              <p class="mb bold">Age/Gender</p><p>:${patientDetails?.age ? patientDetails?.age : ""}/${patientDetails?.gender ? patientDetails?.gender : ""}</p>
              <p class="mb bold">Contact</p><p>:${patientDetails?.phone
                ? patientDetails?.phone
                : patientDetails?.mobileNo} </p>
              <p class="mb bold" >Address</p><p style="word-break: break-all;
              white-space: pre; padding-top:10px; overflow: hidden;line-height:1px; height:60px;">:${patientDetails?.address}</p>
              <p class="mb bold">UHID</p><p>: RKON.0000040384</p>
          </div>
          <div class="grid">
              <p class="mb bold">Bill No</p><p>: RKON-OCS-208691</p>
              <p class="mb bold">Bill/Reg date</p><p> ${orderDate}</p>
              <p class="mb bold">Reffered By</p><p>${refferdName} </p>
              <p class="mb bold">Center</p><p>: ${facilityName}</p>
              <p class="mb bold">Emp No/Auth Code</p><p>: </p>
          </div>
      </div>
  
      <hr>
      <div>
      <table class="width-100" >
          <tr class="min-height-20 center"> 
              <th>#</th>
              <th>Department</th>
              <th>Description of service</th>
              <th>SAC Code</th>
              <th>Qty</th>
              <th>Rate</th>
              <th>Gross Value</th>
              <th>Discount</th>
              <th>CGST Rate</th>
              <th>CGST Amt</th>
              <th> SGST/UTGST
                  Rate
                   </th>
              <th>SGST/UTGST
                  Amt</th>
              <th>Net Value</th>
              
              
          </tr>
         ${itemData}
         
  
      </table>
      <hr>
      
      <div class="flex row space-between">
          <div class="flex column bold">
              <p>Amount in Rupees: <span>${inWords(itemPrice)} rupees only</span></p>
          </div>
          <div class="flex column bold">
          <p class="bold">Bill amount : <span> ${itemPrice}</span></p>
          <p class="bold">Total Discount: <span> ${sponsorToPay ? sponsorToPay: 0 }</span></p>
          <p class="bold">Patient Payment : <span> ${itemPrice}</span></p>
          <p class="bold">Amount to Pay : <span> ${itemPrice}</span></p>
          <p class="bold">Authorized Signature : <span><i> Auth </i></span></p>
      </div>
      </div>
      <hr>
      <div class="bold">
          <p>Please log on to AskApollo.com for booking Appointments</p>
          <p>Consultation validity is only 7 days from the Date of Bill Generation</p>
      </div>
     
  </body>
  
  </html>
  `
}

// @ts-nocheck








   //****************estimate Template for pdf download******************/


export const EstimationInvoicePdf =(patientDetails:any, tableItemData:any, itemData:any, itemPrice) => {
	let tableData = tableItemData
	
console.log(itemPrice)
 
  return `

  <!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
  <html xmlns="http://www.w3.org/1999/xhtml">
  <head>
  <title>Document</title>
  
  
  </head>
  <body>
  <div>
  <img src="/apollo-hospitals-logo.png" alt="logo">
</div>
        <div style="display:flex; padding-top:4rem; padding-bottom:2rem; text-align:center; ">
        <h1 style="padding-left:13rem;   white-space: nowrap; text-align:center;">Estimation Invoice</h1>
        </div>
  		
        <div style="display:flex; flex-direction: row; justify-content:space-between; padding-bottom:2em;  ">
        <div  style="display:flex font-size:8px; flex-direction: column; padding-right:17rem; justify-content:space-between; ">
            <p class="mb" style="font-size:10px; font-weight: bold;overflow: hidden; white-space: nowrap; height:25px;">Patient Name : <span style="font-weight:normal;" >${patientDetails?.patientName}</span></p>
            <p class="mb" style="font-size:10px; font-weight: bold; overflow: hidden; white-space: nowrap; height:20px;">Mobile No : <span style="font-weight:normal; ">${patientDetails?.mobileNo}</span></p>
            <p class="mb" style="font-size:10px; overflow: hidden;
            white-space: nowrap; min-height:20px; font-weight: bold">Email Id : <span style="font-weight:normal">${patientDetails?.emailId}</span></p>
            <p style="font-size:10px; font-weight: bold;overflow: hidden; height:65px;">Address : <span style="font-weight:normal">${patientDetails?.address}</span></p>
            
        </div>
        <div class="flex column bold font-12" style="display:flex font-size:8px; flex-direction: column; ">
            <p class="mb" style="font-size:10px; font-weight: bold">Age : <span style="font-weight:normal">28</span></p>
            <p class="mb" style="font-size:10px; font-weight: bold">Gender: <span style="font-weight:normal">Male</span></p>
            <p style="font-size:10px; font-weight: bold">UHID: <span style="font-weight:normal">9921100221000</span></p>
        </div>
        
		</div>
	
        <div style="border-left: 32rem solid #bbb">
		</div>

       <table style="width:100% padding-bottom:2rem">
  <tr style="width:100%;"   >
    <th style=" font-size:12px; margin: 0.9em; overflow: hidden; height:30px;
    white-space: nowrap; text-align:center; padding-right:5em ">S. No</th>
    <th style=" font-size:12px; text-align:center; margin: 0.7em; padding-right:5em;  height:30px;" >Group</th> 
    <th style=" font-size:12px; text-align:center; margin: 0.7em; overflow: hidden; height:30px;
    white-space: nowrap; padding-right:5em" >Item Details</th>
    <th style=" font-size:12px; text-align:center; overflow: hidden; height:30px;
    white-space: nowrap; margin: 0.7em; padding-right:2em" >Unit Price</th>
    <th style=" font-size:12px; text-align:center; margin: 0.7em; padding-right:-1em; height:30px" >Quantity</th>
    <th style="font-size:12px; text-align:center; margin: 0.7em; padding-right:4em; height:30px" >Price</th>
  </tr>
 `+`
   ${itemData}`+`
  
  
</table>




<table style="margin-top:4rem;" >
<tr style="width:100%; "  >
    <td style=" font-size:10px; text-align:center; font-family: Tahoma, sans-serif; overflow: hidden; height:30px; 
    white-space: nowrap;  margin: 0.7em; font-weight:normal; overflow: hidden; padding-right:5em ">Bill Amount : ${itemPrice}</td>
    
   
  </tr>
</table>

<div style="border-left: 32rem solid #bbb">
		</div>

       
       

  
  </body>
  </html>
    `
}