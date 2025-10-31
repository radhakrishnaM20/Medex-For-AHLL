import { useEffect, useState } from "react";

import LabSampleCollection from "../../components/Phlebo/LabSampleCollection";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";

export default function LabSampleCollectionPage() {
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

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
        <LabSampleCollection prefInfo={oneHubUserPreferences?.preferenceInfo.phlebo?.phleboPage?.config} />
      ) : (
        <NotAuthorized />
      )}
    </>
  );
}
