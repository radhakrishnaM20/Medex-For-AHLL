import { useEffect, useState } from "react";
import OrderStatus from "../../components/Billing/OrdersStatus";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";



function ordersStatusPage() {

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
  console.log("oneHubUserPreferences1212",oneHubUserPreferences)

    return (
        <div>
            {oneHubUserPreferences?.preferenceInfo.ordersChart.isEnabled ? 
            <OrderStatus />
                :<div><NotAuthorized /></div>
        }
        </div>
    )
}

export default ordersStatusPage;