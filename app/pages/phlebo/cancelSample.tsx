import { useEffect, useState } from "react";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import CancelledSamplesPage from "../../components/Phlebo/CancelledSamplesPage";
import LabSampleCollection from "../../components/Phlebo/LabSampleCollection";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";



export default function cancelSample() {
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
    <div className="-ml-10 -mr-10">



      <main>
        {oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage.isPhleboPageEnable ?
          <CancelledSamplesPage/>
          : <NotAuthorized />}
      </main>

    </div>
  );
};