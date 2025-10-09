import { useEffect, useState } from "react";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import QuickEnquiry from "../../components/QuickEnquiry/QuickEnquiry";
export default function quickEnquiry() {
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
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
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };
  return (
    <div className="">
      {oneHubUserPreferences?.preferenceInfo.quickEnquiry.isEnabled ? (
        <>
          <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-2 items-center text-[#0081a0] sticky top-0 z-10">
            <img
              src="/icons/performance-inquiry.svg"
              alt="Empty Icon"
              width={25}
              height={25}
              color={"#0081a0"}
            />
            Quick Enquiry
          </div>
          <QuickEnquiry />
        </>
      ) : (
        <NotAuthorized />
      )}
    </div>
  );
}
