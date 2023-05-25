import LeadsDashboard from "../../components/Leads/LeadsDashboard";

import { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";

export default function createLeads() {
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
   {oneHubUserPreferences?.preferenceInfo.leads.isEnabled ?
   <LeadsDashboard />
   : <NotAuthorized />}
   </>
  );
};