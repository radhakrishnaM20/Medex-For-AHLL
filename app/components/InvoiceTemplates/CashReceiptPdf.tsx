//@ts-nocheck
export const  CashReceipt =(ApiData:any, contest:any) => {
	console.log(ApiData,contest,`apidata`)
	
    const totalAmount:any = contest?.paymentAmount/100

    var a = ['','one ','two ','three ','four ', 'five ','six ','seven ','eight ','nine ','ten ','eleven ','twelve ','thirteen ','fourteen ','fifteen ','sixteen ','seventeen ','eighteen ','nineteen '];
var b = ['', '', 'twenty','thirty','forty','fifty', 'sixty','seventy','eighty','ninety'];

function inWords (num:any) {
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
        <h1 style="padding-left:13rem;   white-space: nowrap; text-align:center;">Cash Receipt</h1>
        </div>
  		
        <div style="display:flex; flex-direction: row; justify-content:space-between; padding-bottom:2em;  ">
        <div  style="display:flex font-size:8px; flex-direction: column; padding-right:10rem; justify-content:space-between; ">
        <p class="mb" style="font-size:10px; font-weight: bold;overflow: hidden; white-space: nowrap; height:25px;">Receipt ID : <span style="font-weight:normal">${contest?.paymentId}</span></p>

            <p class="mb" style="font-size:10px; font-weight: bold;overflow: hidden; white-space: nowrap; height:25px;">Patient Name : <span style="font-weight:normal;" >${ApiData?.customerInfo?.fullName}</span></p>
            <p class="mb" style="font-size:10px; font-weight: bold; overflow: hidden; white-space: nowrap; height:20px;">Mobile No : <span style="font-weight:normal; ">${ApiData?.customerInfo?.phone}</span></p>
            <p class="mb" style="font-size:10px; overflow: hidden;
            white-space: nowrap; min-height:20px; font-weight: bold">Email Id : <span style="font-weight:normal">${ApiData?.customerInfo?.email}</span></p>
            <p style="font-size:10px; font-weight: bold;overflow: hidden; height:65px;">Address : <span style="font-weight:normal">${ApiData?.customerInfo?.address}</span></p>
            
        </div>
        <div class="flex column bold font-12" style="display:flex font-size:8px; flex-direction: column; padding-right:10rem;  ">
            <p class="mb" style="font-size:10px; font-weight: bold;overflow: hidden; white-space: nowrap; height:25px;">UHID : <span style="font-weight:normal">${ApiData?.orderDisplayId}</span></p>
            <p class="mb" style="font-size:10px; font-weight: bold;overflow: hidden; white-space: nowrap; height:25px;">DOA <span style="font-weight:normal">${ApiData?.openInfo?.openedAt}</span></p>
            <p style="font-size:10px; font-weight: bold;overflow: hidden; white-space: nowrap; height:25px;">Location: <span style="font-weight:normal">${ApiData?.facilityInfo?.facilityName}</span></p>
            <p style="font-size:10px; font-weight: bold;overflow: hidden; white-space: nowrap; height:25px;">Ratecard Plan: <span style="font-weight:normal">${ApiData?.rateCardInfo?.rateCardName}</span></p>

        </div>
        
		</div>
	
        <div style="border-left: 32rem solid #bbb">
		</div>

       <table style="width:100% padding-bottom:2rem">
  <tr style="width:100%;"   >
    <th style=" font-size:12px; margin: 0.9em; overflow: hidden; height:30px;
    white-space: nowrap; text-align:center; padding-right:5em ">S. No</th>
    <th style=" font-size:12px; text-align:center; margin: 0.7em; padding-right:5em;  height:30px;" >Payment date</th> 
    <th style=" font-size:12px; text-align:center; margin: 0.7em; overflow: hidden; height:30px;
    white-space: nowrap; padding-right:5em" >Payment Mode</th>
    <th style=" font-size:12px; text-align:center; overflow: hidden; height:30px;
    white-space: nowrap; margin: 0.7em; padding-right:2em" >Grand Total</th>
    
  </tr>
  <tr style="width:100%;"   >
    <td style=" font-size:12px; margin: 0.9em; overflow: hidden; height:30px;
    white-space: nowrap; text-align:center; padding-right:5em ">1</td>
    <td style=" font-size:12px; text-align:center; margin: 0.7em; padding-right:5em;  height:30px;" >${contest?.paymentDate}</td> 
    <td style=" font-size:12px; text-align:center; margin: 0.7em; overflow: hidden; height:30px;
    white-space: nowrap; padding-right:5em" >${contest?.paymentMode}</td>
    <td style=" font-size:12px; text-align:center; overflow: hidden; height:30px;
    white-space: nowrap; margin: 0.7em; padding-right:2em" >${totalAmount}</td>
    
  </tr>
 
  
  
</table>




<table style="margin-top:4rem;" >
<tr style="width:100%; "  >
    <td style=" font-size:10px; text-align:center; font-family: Tahoma, sans-serif; overflow: hidden; height:30px; 
    white-space: nowrap;  margin: 0.7em; font-weight:normal; overflow: hidden; padding-right:5em ">Bill Amount :${inWords(totalAmount)}</td>
    
   
  </tr>
</table>

<div style="border-left: 32rem solid #bbb">
		</div>

       
       

  
  </body>
  </html>
    `
}