import { useEffect, useState } from "react";

import CancelledSamplesPage from "../../components/Phlebo/CancelledSamplesPage";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

export default function CancelSamplePage() {
  // state variables
  const userPreferences = useAppSelector(
    (state: RootState) => state.preferences
  );
  // component variables
  const [logosInfo, setLogosInfo] = useState<any>(null);
  const [consentInfo, setConsentInfo] = useState<any>(null);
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
      let logoPref = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES.PRINT_LOGOS
      );
      let isConsentPref = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES.CONSENT_AND_SIGNATURE
      );
      setLogosInfo(logoPref);
      setConsentInfo(isConsentPref);
      setOneHubUserPreferences(preferneces);
    }
  };

  return (
    <>
      {oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage
        .isPhleboPageEnable ? (
        <CancelledSamplesPage prefInfo={oneHubUserPreferences?.preferenceInfo} consentInfo={consentInfo} logoInfo={logosInfo}  />
      ) : (
        <NotAuthorized />
      )}
    </>
  );
}
