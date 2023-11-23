import React, { useEffect, useState } from 'react'
import { PREFERENCE_TYPES } from '../../constants'
import { useAppSelector } from '../../redux/hooks'
import AlertMesseages from './AlertMesseages'
import SpecialDiscountModel from './SpecialDiscountModel'

function SpecialDiscount({apiSchemaData, setApiSchemaData,updateHandler,getApprovalAuthorityForDiscount,tableItemData,setHideCancel,oneHubUserPreferences}:any) {
    const [open,setOpen]=useState(false)
    const [alertMessage,setAlertMessage]=useState('')
    const [alertMessageStatus,setAlertMessageStatus]=useState(false)

   
  
   
  
    const openPostBill = () => {
      let isItemOnCancellationProgress = false;
      const Cancellation_In_Progress = "cancel_requested";
      tableItemData?.filter((item: any) => {
        if (item.status === Cancellation_In_Progress) {
          isItemOnCancellationProgress = true;
        }
      });


      if (isItemOnCancellationProgress) {
        setAlertMessage(
          "Please unselect the item of cancel to apply Post Bill Discount"
        );
        setAlertMessageStatus(true);
        return;
      }
      setHideCancel(false)
      setOpen(true);
    };
   
console.log(open,`SpecialDiscountModel11`)
  return (
    <div className="">
      {oneHubUserPreferences?.preferenceInfo.billing.billingPage.config.isPostBillDiscountEnable ? 
      <div className="shadow-sm cursor-pointer" onClick={() =>openPostBill()}>
        Post Billing Discount
      </div>
      :null}
      {
        open ?
        <div>
        <SpecialDiscountModel
          open={open}
          setOpen={setOpen}
          ApischemaData={apiSchemaData}
          setApiSchemaData={setApiSchemaData}
          updateHandler={updateHandler}
          getApprovalAuthorityForDiscount={getApprovalAuthorityForDiscount}
          tableItemData={tableItemData}
        />
      </div>:null
      }
      
      <div>
        <AlertMesseages 
          open={alertMessageStatus}
          setOpen={setAlertMessageStatus}
          message={alertMessage}
        />
      </div>
    </div>
  );
}

export default SpecialDiscount