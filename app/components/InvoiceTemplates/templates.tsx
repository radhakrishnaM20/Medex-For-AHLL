// @ts-nocheck










export const EstimationInvoice =(patientDetails:any, tableItemData:any, itemData:any, itemPrice) => {
	
 
  return `

  <!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
  <html xmlns="http://www.w3.org/1999/xhtml">
  <head>
  <title>Document</title>
  
  
  </head>
  <body>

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
            <p class="mb" style="font-size:10px; font-weight: bold">Age : <span style="font-weight:normal">${patientDetails?.age ? patientDetails?.age: ""}</span></p>
            <p class="mb" style="font-size:10px; font-weight: bold">Gender: <span style="font-weight:normal"${patientDetails?.gender ? patientDetails?.gender : ""}</span></p>
            <p style="font-size:10px; overflow: hidden; white-space: nowrap; font-weight: bold; height:40px;">UHID: <span style="font-weight:normal">${patientDetails?.uhid ? patientDetails?.uhid : ""}</span></p>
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
   ${itemData}
  
  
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
