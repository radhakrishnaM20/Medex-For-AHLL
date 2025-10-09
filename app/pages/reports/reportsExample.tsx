import { useEffect, useState } from "react";

import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import OrdersReports from "../../components/Reports/OrdersReports";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

const ReportsExample = () => {
  // state variables
  const scopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [preferences, setPreferences] = useState<any>(null);

  useEffect(() => {
    if (scopes) {
      let prefInfo: any = scopes.find(
        (item: any) =>
          item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
      );
      setPreferences(prefInfo?.preferenceInfo?.misDashboard);
    }
  }, [scopes]);

  return (
    <>
      <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-2 items-center text-[#0081a0] sticky top-0 z-10">
        <img
          src="/icons/mis-report.svg"
          alt="Empty Icon"
          width={25}
          height={25}
        />
        MIS Reports
      </div>
      {preferences?.isEnabled ? <OrdersReports /> : <NotAuthorized />}
    </>
  );
};

export default ReportsExample;
