import { useEffect, useState } from "react";

import Cardiology from "../../components/Cardiology/Cardiology";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import { PREFERENCE_TYPES } from "../../constants";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";

function cardiology() {
  // state variables
  const userPreferences = useAppSelector(
    (state: RootState) => state.preferences
  );
  // component variables
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);

  useEffect(() => {
    if (userPreferences) {
      let scopesList: any = userPreferences?.find((item: any) => {
        return item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS;
      });
      let actions = scopesList
        ? scopesList.preferenceInfo?.cardiologyActions?.isEnabled
        : [];
      setIsAuthorized(actions);
    }
  }, [userPreferences]);

  return <>{isAuthorized ? <Cardiology /> : <NotAuthorized />}</>;
}

export default cardiology;
