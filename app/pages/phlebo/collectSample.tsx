// import { useEffect, useState } from "react";
// import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
// // import CancelledSamplesPage from "../../components/Phlebo/CancelledSamplesPage";
// import CollectSamplesPage from "../../components/Phlebo/CollectSamplesPage";
// import LabSampleCollection from "../../components/Phlebo/LabSampleCollection";
// import TransferSamplesPage from "../../components/Phlebo/TransferSamplesPage";
// import { PREFERENCE_TYPES } from "../../constants";
// import { useAppSelector } from "../../redux/hooks";



// export default function collectSample() {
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
//           <CollectSamplesPage/>
//           : <NotAuthorized />}
//       </main>

//     </div>
//   );
// };


import dynamic from "next/dynamic";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
// import CancelledSamplesPage from "../../components/Phlebo/CancelledSamplesPage";

// Lazy-load heavy page module to reduce initial bundle work.
const CollectSamplesPage = dynamic(() => import("../../components/Phlebo/CollectSamplesPage"));

// Strongly typed shape for ONEHUB preference payload used in this page.
type OneHubPreference = {
  preferenceType?: string;
  preferenceInfo?: {
    phlebo?: {
      phleboPage?: {
        isPhleboPageEnable?: boolean;
      };
    };
  };
};

export default function CollectSamplePage() {
  // Use typed selector for safer state access and better editor inference.
  const userPreferences = useAppSelector((state: RootState) => state.preferences) as OneHubPreference[];
  // Keep lookup inline and simple: this remains O(n) and avoids extra hook complexity.
  const oneHubUserPreference = userPreferences?.find(
    (scope) => scope?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
  );
  // Null-safe permission resolution so missing nested keys do not break rendering.
  const isPhleboPageEnabled =
    oneHubUserPreference?.preferenceInfo?.phlebo?.phleboPage?.isPhleboPageEnable === true;

  return (
    <div className="-ml-10 -mr-10">
      <main>
        {isPhleboPageEnabled ? <CollectSamplesPage /> : <NotAuthorized />}
      </main>

    </div>
  );
};