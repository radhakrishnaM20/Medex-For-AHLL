import { useEffect, useState } from "react";

import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import SampleTransfer from "../../components/Phlebo/SampleTransfer";
import { ArrowLeftRight } from "lucide-react";

const SampleTransferPage = () => {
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
      oneHubUserPreferences?.preferenceInfo?.phlebo?.sampleTransfer
        ?.isEnabled ? (
        <>
          <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-2 items-center text-[#0081a0] sticky top-0 z-10">
            <ArrowLeftRight size={22} />
            Sample Transfer
          </div>{" "}
          <SampleTransfer
            prefInfo={oneHubUserPreferences?.preferenceInfo?.phlebo}
          />
        </>
      ) : (
        <NotAuthorized />
      )}
    </>
  );
};

export default SampleTransferPage;
