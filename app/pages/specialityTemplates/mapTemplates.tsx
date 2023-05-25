import { useEffect, useState } from "react";
import { MapTemplates } from "../../components/specialityTemplates/MapTemplates"
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";

const mapTemplates = () => {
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
    <div>
      {oneHubUserPreferences?.preferenceInfo.templates.isTemplatesActionEnable.config.isMapTemplatesEnable ?

        <MapTemplates />
        : <div>not Authorized</div>}
    </div>
  )
}

export default mapTemplates