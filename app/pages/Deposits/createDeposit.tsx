import { useEffect, useState } from "react";
import CreateDeposit from "../../components/Deposits/CreateDeposit";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";

export default function createDeposit() {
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
    <div className="">
      {oneHubUserPreferences?.preferenceInfo.deposits.isEnabled ? 
      <main>
        <CreateDeposit />    
      </main>
      :<NotAuthorized />}
    </div>
  );
};