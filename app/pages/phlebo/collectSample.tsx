import { useEffect, useState } from "react";

import CollectSamplesPage from "../../components/Phlebo/CollectSamplesPage";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

export default function collectSample() {
  // state variables
  const userPreferences = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  const getAhllAppScopes = () => {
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
      {oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage
        .isPhleboPageEnable ? (
        <CollectSamplesPage prefInfo={oneHubUserPreferences?.preferenceInfo.phlebo} />
      ) : (
        <NotAuthorized />
      )}
    </>
  );
}
