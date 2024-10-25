import { useEffect, useState } from "react";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import QuickEnquiry from "../../components/QuickEnquiry/QuickEnquiry";
export default function quickEnquiry() {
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
      {oneHubUserPreferences?.preferenceInfo.quickEnquiry.isEnabled ? 
      <main>
        <QuickEnquiry />    
      </main>
      :<NotAuthorized />}
    </div>
  );
}