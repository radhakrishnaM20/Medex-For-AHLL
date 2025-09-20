import { useEffect, useState } from "react";

import MapTemplates from "../../components/specialityTemplates/MapTemplates";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

const MapTemplatesPage = () => {
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);
  const userPreferences = useAppSelector((state: RootState) => state.preferences);

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  const getAhllAppScopes = () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS);
      setOneHubUserPreferences(preferneces);
    }
  };
  return (
    <div>
      {oneHubUserPreferences?.preferenceInfo.templates.isTemplatesActionEnable
        .config.isMapTemplatesEnable ? (
        <MapTemplates />
      ) : (
        <NotAuthorized />
      )}
    </div>
  );
};

export default MapTemplatesPage;
