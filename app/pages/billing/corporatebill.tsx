import React, { useEffect, useState } from "react";
import CorporateBill from "../../components/Billing/CorporateBill";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";


const corporatebill = () => {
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
        <>
            {oneHubUserPreferences?.preferenceInfo.billing.billingPage.isBillingPageEnable ?
                <CorporateBill />
            : <div>Not Autorized</div>}
        </>
    )
}

export default corporatebill