import { useCallback, useEffect, useMemo, useState } from "react";
import { Tabs } from "antd";

import { RootState } from "../../redux/store";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import cardiologyService from "../../services/cardiology.service";
import TabInProgress from "../../components/Cardiology/TabInProgress";
import TabPatientArrived from "../../components/Cardiology/TabPatientArrived";
import TabAddendumReports from "../../components/Cardiology/TabAddendumReports";
import TabRejectedReports from "../../components/Cardiology/TabRejectedReports";
import TabReportCompleted from "../../components/Cardiology/TabReportCompleted";
import CardiologyDashboard from "../../components/Cardiology/CardiologyDashboard";
import TabToSignOffReports from "../../components/Cardiology/TabToSignOffReports";
import TabSignedOffReports from "../../components/Cardiology/TabSignedOffReports";
import TabAmendmentReports from "../../components/Cardiology/TabAmendmentReports";
import TabCancelledReports from "../../components/Cardiology/TabCancelledReports";

import "antd/dist/antd.css";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";

const CardiologyDashboardPage = () => {
  const [isPacs, setIsPacs] = useState(false);
  const [departments, setDepartments] = useState<any[]>([]);
  const userPreferences: any = useAppSelector(
    (state: RootState) => state.preferences
  );

  useEffect(() => {
    (async () => {
      const departs: any = await cardiologyService.getDepartmentsList();
      const data = departs?.data?.data?.departments.map((item: any) => ({
        label: item.departmentName,
        value: item.departmentId,
      }));
      setDepartments(data || []);
    })();
    
  }, []);

  const tabLists: any[] = [
    {
      key: "1",
      label: "All Tests",
      children: (
        <CardiologyDashboard isPacs={isPacs} departments={departments} />
      ),
      accessName: "isCardiologyAllTestsEnable",
    },
    {
      key: "2",
      label: "In Progress",
      children: <TabInProgress isPacs={isPacs} departments={departments} />,
      accessName: "isCardiologyInProgressEnable",
    },
    {
      key: "3",
      label: "Patient Arrived",
      children: <TabPatientArrived isPacs={isPacs} departments={departments} />,
      accessName: "isCardiologyPatientArrivedEnable",
    },
    {
      key: "4",
      label: "Report Drafted",
      children: (
        <TabReportCompleted isPacs={isPacs} departments={departments} />
      ),
      accessName: "isCardiologyReportDraftedEnable",
    },
    {
      key: "5",
      label: "Assigned to Doctor",
      children: (
        <TabToSignOffReports isPacs={isPacs} departments={departments} />
      ),
      accessName: "isCardiologyAssignedToDoctorEnable",
    },
    {
      key: "6",
      label: "Report Signed Off",
      children: (
        <TabSignedOffReports isPacs={isPacs} departments={departments} />
      ),
      accessName: "isCardiologyReportSignedOffEnable",
    },
    {
      key: "7",
      label: "Addendum Reports",
      children: (
        <TabAddendumReports isPacs={isPacs} departments={departments} />
      ),
      accessName: "isCardiologyAddendumReportsEnable",
    },
    {
      key: "8",
      label: "Amendment Reports",
      children: (
        <TabAmendmentReports isPacs={isPacs} departments={departments} />
      ),
      accessName: "isCardiologyAmendmentReportsEnable",
    },
    {
      key: "9",
      label: "Rejected Reports",
      children: (
        <TabRejectedReports isPacs={isPacs} departments={departments} />
      ),
      accessName: "isCardiologyRejectedReportsEnable",
    },
  ];

  useEffect(() => {
    if (!userPreferences) return;

    const objIsPacs = userPreferences.find(
      (pref: any) => pref?.preferenceType === PREFERENCE_TYPES?.IS_PACS_REQUIRED
    );

    if (
      objIsPacs?.preferenceInfo?.isPACSRequired &&
      objIsPacs?.preferenceInfo?.isPACSRequiredForCardiology
    ) {
      setIsPacs(true);
    } else {
      setIsPacs(false);
    }
  }, [userPreferences]);

  const accessedTabs = useMemo(() => {
    if (!userPreferences) return [];
    // Rights check
    const preferences = userPreferences.find(
      (item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
    );
    const tabPreferences = preferences?.preferenceInfo?.cardiologyDashBoard?.config || {};
    const cancelTabPreference =
      preferences?.preferenceInfo?.cardiologyActions?.config
        ?.isCardiologyCancelTestEnable;
    let tabsNew = tabLists.filter((item) => tabPreferences[item.accessName]);
    if (cancelTabPreference) {
      tabsNew.push({
        key: "10",
        label: "Cancel Reports",
        children: (
          <TabCancelledReports isPacs={isPacs} departments={departments} />
        ),
        accessName: "isCardiologyRejectedReportsEnable",
      });
    }

    return tabsNew;
  }, [departments, userPreferences, isPacs]);

  return (
    <>
      {accessedTabs.length > 0 ? <>
        <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-2 items-center text-[#0081a0] sticky top-0 z-10">
          <img
            src="/icons/cardiology-svgrepo.svg"
            alt="Empty Icon"
            width={25}
            height={25}
          />
          Cardiology Dashboard
        </div>

        <Tabs
          className="mt-2"
          animated
          tabPosition="top"
          type="card"
          items={accessedTabs}
          destroyInactiveTabPane
        />
      </> : <NotAuthorized />}
    </>
  );
};

export default CardiologyDashboardPage;
