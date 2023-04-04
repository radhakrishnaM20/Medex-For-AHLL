import React, { useState } from 'react'
import AlertMesseages from './AlertMesseages'
import SpecialDiscountModel from './SpecialDiscountModel'
function SpecialDiscount({discountFromOrder, setDiscountForOrder,updateHandler,getApprovalAuthorityForDiscount,tableItemData,setHideCancel}:any) {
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
  return (
    <div className="">
      <div className="shadow-sm cursor-pointer" onClick={() =>openPostBill()}>
        Post Billing Discount
      </div>
      <div>
        <SpecialDiscountModel
          open={open}
          setOpen={setOpen}
          ApischemaData={discountFromOrder}
          setApiSchemaData={setDiscountForOrder}
          updateHandler={updateHandler}
          getApprovalAuthorityForDiscount={getApprovalAuthorityForDiscount}
          tableItemData={tableItemData}
        />
      </div>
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