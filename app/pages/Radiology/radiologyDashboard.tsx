import { useEffect, useMemo, useState } from "react";
import { Tabs } from "antd";

import RadilogyDashboard from "../../components/Radiology/RadilogyDashboard";
import TabInProgress from "../../components/Radiology/TabInProgress";
import TabPatientArrived from "../../components/Radiology/TabPatientArrived";
import TabReportCompleted from "../../components/Radiology/TabReportCompleted";
import TabToSignOffReports from "../../components/Radiology/TabToSignOffReports";
import TabSignedOffReports from "../../components/Radiology/TabSignedOffReports";
import TabAddendumReports from "../../components/Radiology/TabAddendumReports";
import TabAmendmentReports from "../../components/Radiology/TabAmendmentReports";
import TabRejectedReports from "../../components/Radiology/TabRejectedReports";
import TabCancelledReports from "../../components/Radiology/TabCancelledReports";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import radiologyService from "../../services/radiology.service";

import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

const RadiologyDashboardPage = () => {
  const [isPacs, setIsPacs] = useState(false);
  const [departments, setDepartments] = useState<any[]>([]);
  const userPreferences: any = useAppSelector(
    (state: RootState) => state.preferences
  );

  useEffect(() => {
    (async () => {
      const departs: any = await radiologyService.getDepartmentsList();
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
      children: <RadilogyDashboard isPacs={isPacs} departments={departments} />,
      accessName: "isRadiologyAllTestsEnable",
    },
    {
      key: "2",
      label: "In Progress",
      children: <TabInProgress isPacs={isPacs} departments={departments} />,
      accessName: "isRadiologyInProgressEnable",
    },
    {
      key: "3",
      label: "Patient Arrived",
      children: <TabPatientArrived isPacs={isPacs} departments={departments} />,
      accessName: "isRadiologyPatientArrivedEnable",
    },
    {
      key: "4",
      label: "Report Drafted",
      children: (
        <TabReportCompleted isPacs={isPacs} departments={departments} />
      ),
      accessName: "isRadiologyReportDraftedEnable",
    },
    {
      key: "5",
      label: "Assigned to Doctor",
      children: (
        <TabToSignOffReports isPacs={isPacs} departments={departments} />
      ),
      accessName: "isRadiologyAssignedToDoctorEnable",
    },
    {
      key: "6",
      label: "Report Signed Off",
      children: (
        <TabSignedOffReports isPacs={isPacs} departments={departments} />
      ),
      accessName: "isRadiologyReportSignedOffEnable",
    },
    {
      key: "7",
      label: "Addendum Reports",
      children: (
        <TabAddendumReports isPacs={isPacs} departments={departments} />
      ),
      accessName: "isRadiologyAddendumReportsEnable",
    },
    {
      key: "8",
      label: "Amendment Reports",
      children: (
        <TabAmendmentReports isPacs={isPacs} departments={departments} />
      ),
      accessName: "isRadiologyAmendmentReportsEnable",
    },
    {
      key: "9",
      label: "Rejected Reports",
      children: (
        <TabRejectedReports isPacs={isPacs} departments={departments} />
      ),
      accessName: "isRadiologyRejectedReportEnable",
    },
  ];

  const accessedTabs = useMemo(() => {
    if (!userPreferences) return [];

    const preferences = userPreferences.find(
      (item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
    );

    const tabPreferences =
      preferences?.preferenceInfo?.radiologyDashBoard?.config || {};
    const cancelTabPreference =
      preferences?.preferenceInfo?.radiologyActions?.config
        ?.isRadiologyCancelTestEnable;

    let tabsNew = tabLists.filter((item) => tabPreferences[item.accessName]);
    if (cancelTabPreference) {
      tabsNew.push({
        key: "10",
        label: "Cancel Reports",
        children: (
          <TabCancelledReports isPacs={isPacs} departments={departments} />
        ),
        accessName: "isRadiologyCancelTestEnable",
      });
    }

    return tabsNew;
  }, [departments, userPreferences, isPacs]);

  useEffect(() => {
    if (!userPreferences) return;

    const objIsPacs = userPreferences.find(
      (pref: any) => pref?.preferenceType === PREFERENCE_TYPES?.IS_PACS_REQUIRED
    );

    if (
      objIsPacs?.preferenceInfo?.isPACSRequired &&
      objIsPacs?.preferenceInfo?.isPACSRequiredForRadiology
    ) {
      setIsPacs(true);
    } else {
      setIsPacs(false);
    }
  }, [userPreferences]);

  return (
    <>
      {accessedTabs?.length > 0 ? (
        <>
          <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-2 items-center text-[#0081a0] sticky top-0 z-10">
            <img
              src="/icons/x-ray.svg"
              alt="Empty Icon"
              width={25}
              height={25}
            />
            Radiology Dashboard
          </div>{" "}
          <Tabs
            className="mt-2"
            animated
            tabPosition="top"
            type="card"
            items={accessedTabs}
            destroyInactiveTabPane
          />
        </>
      ) : (
        <NotAuthorized />
      )}
    </>
  );
};

export default RadiologyDashboardPage;
