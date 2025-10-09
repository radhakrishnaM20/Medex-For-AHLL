import { useEffect, useState } from "react";

import DepositDashboard from "../../components/Deposits/DepositDashboard";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { Card } from "antd";

export default function DepositDashboardPage() {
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
    <>
      {oneHubUserPreferences?.preferenceInfo.deposits.isDepositDashBoard ? (
        <>
          <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-2 items-center text-[#0081a0] sticky top-0 z-10">
            <img
              src="/icons/deposit-svgrepo.svg"
              alt="Empty Icon"
              width={25}
              height={25}
            />
            Deposits Dashboard
          </div>
          <Card bodyStyle={{ padding: "0" }} style={{ height: "calc(100vh - 150px)" }} className="m-2 rounded-md shadow-md">
            <DepositDashboard />
          </Card>
        </>
      ) : (
        <NotAuthorized />
      )}
    </>
  );
}
