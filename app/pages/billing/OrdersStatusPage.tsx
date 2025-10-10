import { useEffect, useState } from "react";
import OrderStatus from "../../components/Billing/OrdersStatus";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import ChartsIcon from "../../public/icons/line-chart.svg";

function OrdersStatusPage() {
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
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
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };

  return (
    <div>
      {oneHubUserPreferences?.preferenceInfo.ordersChart.isEnabled ? (
        <>
          <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-2 items-center text-[#0081a0] sticky top-0 z-10">
            <ChartsIcon width={24} height={24} />
            Orders Charts Dashboard
          </div>
          <OrderStatus />
        </>
      ) : (
        <NotAuthorized />
      )}
    </div>
  );
}

export default OrdersStatusPage;
