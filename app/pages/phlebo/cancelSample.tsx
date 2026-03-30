// import { useEffect, useState } from "react";
// import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
// import CancelledSamplesPage from "../../components/Phlebo/CancelledSamplesPage";
// import LabSampleCollection from "../../components/Phlebo/LabSampleCollection";
// import { PREFERENCE_TYPES } from "../../constants";
// import { useAppSelector } from "../../redux/hooks";



// export default function cancelSample() {
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
//   const userPreferences: any = useAppSelector(
//     (state: any) => state.preferences
//   );

//   useEffect(() => {
//     if (userPreferences) {
//       getAhllAppScopes();
//     }
//   }, [userPreferences]);
//   const getAhllAppScopes = async () => {

//     if (userPreferences?.length > 0) {
//       let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
//       setOneHubUserPreferences(preferneces)
//     }
//   };

//   return (
//     <div className="-ml-10 -mr-10">



//       <main>
//         {oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage.isPhleboPageEnable ?
//           <CancelledSamplesPage/>
//           : <NotAuthorized />}
//       </main>

//     </div>
//   );
// };


import dynamic from "next/dynamic";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";

// 5) Lazy-load heavy child component to reduce initial bundle cost.
const CancelledSamplesPage = dynamic(
  () => import("../../components/Phlebo/CancelledSamplesPage")
);

export default function CancelSample() {
  // 4) Narrow Redux subscription to derive only the needed preference object.
  const oneHubUserPreference: any = useAppSelector((state: any) => {
    const preferences = state?.preferences;
    return Array.isArray(preferences)
      ? preferences.find(
        (scope: any) =>
          scope?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      )
      : undefined;
  });

  // 1) & 2) Removed local state/effect and async function; derive directly from store data.
  // 3) Use safe optional chaining across the full permission path.
  const isPhleboPageEnabled =
    oneHubUserPreference?.preferenceInfo?.phlebo?.phleboPage
      ?.isPhleboPageEnable;

  return (
    <div className="-ml-10 -mr-10">
      <main>
        {isPhleboPageEnabled ?
          <CancelledSamplesPage />
          : <NotAuthorized />}
      </main>
    </div>
  );
};