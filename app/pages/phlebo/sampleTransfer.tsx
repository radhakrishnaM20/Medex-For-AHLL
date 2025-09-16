import { useEffect, useState } from "react";

import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import { SampleTransfer } from "../../components/Phlebo/SampleTransfer";

const SampleTransferPage = () => {
  // state variables
  const userPreferences = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);

  // side-effects
  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  async function getAhllAppScopes() {
    if (userPreferences?.length > 0) {
      const preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  }

  return (
    <>
      {oneHubUserPreferences &&
      oneHubUserPreferences?.preferenceInfo?.phlebo?.sampleTransfer?.isEnabled ? (
        <SampleTransfer />
      ) : (
        <NotAuthorized />
      )}
    </>
  );
};

export default SampleTransferPage;
