import { useEffect, useState } from "react";

import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import AuditLogsIcon from "../../public/icons/audit-svgrepo.svg";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import AuditDashboard from "../../components/Audit-Logs/Dashboard";

const AuditLogsView = () => {
  // state variables
  const scopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [prefInfo, setPrefInfo] = useState<any>(null);

  // side-effects
  useEffect(() => {
    if (scopes) {
      const preferences: any = scopes.find(
        (item: any) =>
          item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
      );
      const auditPref: any =
        preferences?.preferenceInfo?.auditLogs?.isEnabled || false;
      setPrefInfo(auditPref);
    }
  }, [scopes]);

  return (
    <>
      {prefInfo ? (
        <>
          <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-2 items-center text-[#0081a0] sticky top-0 z-10">
            <AuditLogsIcon width={24} height={24} />
            Audit Logs Dashboard
          </div>
          <AuditDashboard />
        </>
      ) : (
        <NotAuthorized />
      )}
    </>
  );
};

export default AuditLogsView;
