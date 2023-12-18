import React, { useEffect, useState } from 'react'
import { PREFERENCE_TYPES } from '../../constants'
import { useAppSelector } from '../../redux/hooks'
import AlertMesseages from './AlertMesseages'
import SpecialDiscountModel from './SpecialDiscountModel'

function SpecialDiscount({apiSchemaData, setApiSchemaData,updateHandler,getApprovalAuthorityForDiscount,tableItemData,setHideCancel}:any) {
    const [open,setOpen]=useState(false)
    const [alertMessage,setAlertMessage]=useState('')
    const [alertMessageStatus,setAlertMessageStatus]=useState(false)
    const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
    const userPreferences: any = useAppSelector(
      (state: any) => state.preferences
    );
  
    useEffect(() => {
      if (userPreferences) {
        getAhllAppScopes();
      }
    }, [userPreferences]);
    const getAhllAppScopes = async () => {
  
      if (userPreferences?.length > 0) {
        let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
        setOneHubUserPreferences(preferneces)
      }
  
    };
  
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
      {oneHubUserPreferences?.preferenceInfo.billing.billingPage.config.isPostBillDiscountEnable  ? 
      Number(apiSchemaData?.amountPaid) === Number(apiSchemaData?.refundAmount) ? null :
      <div className="shadow-sm cursor-pointer" onClick={() =>openPostBill()}>
        Post Billing Discount
      </div>
      :null}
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