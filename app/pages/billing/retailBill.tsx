import React, { useEffect, useState } from 'react'
import RetailBill from '../../components/Billing/RetailBill'
import { PREFERENCE_TYPES } from '../../constants';
import { useAppSelector } from '../../redux/hooks';

function retailBill() {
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
  return (
    <div>
      {oneHubUserPreferences?.preferenceInfo.billing.billingPage.isBillingPageEnable ?
       <RetailBill />
       : <div>Not Autorized</div>}
    </div>
  )
}

export default retailBill