import { useEffect, useState } from "react";

import TransferSamplesPage from "../../components/Phlebo/TransferSamplesPage";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

export default function TransferSamplePage() {
  // state variables
  const userPreferences = useAppSelector(
    (state: RootState) => state.preferences
  );
  // component variables
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);

  // side-effects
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
        <TransferSamplesPage prefInfo={oneHubUserPreferences?.preferenceInfo} />
      ) : (
        <NotAuthorized />
      )}
    </>
  );
}
