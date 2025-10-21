import { useEffect, useState } from "react";

import ReportDashboard from "../../components/ReportDashboards/ReportDashboards";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

export default function BillChargeReport() {
  // state variables
  const loggedInUserInfo = useAppSelector((state: RootState) => state.loggedInUserInfo);
  const scopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [templatesList, setTemplatesList] = useState<any[]>([]);

  // side-effects
  useEffect(() => {
    if (scopes) {
      const prefInfo: any = scopes.find((item: any) => item.preferenceType === PREFERENCE_TYPES.REPORT_TEMPLATES);
      setTemplatesList(prefInfo.preferenceInfo.templates);
    }
  }, [scopes]);

  return (
    <>
      { templatesList.length > 0 ? <ReportDashboard loggedInUser={loggedInUserInfo} templates={templatesList} /> : <NotAuthorized />}
    </>
  );
}
