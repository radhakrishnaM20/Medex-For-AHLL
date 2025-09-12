import { useEffect, useState } from "react";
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
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

const RadiologyDashboardPage = () => {
  const [isPacs, setIsPacs] = useState(false);
  const tabLists: any[] = [
    {
      key: "1",
      label: "All Tests",
      children: <RadilogyDashboard isPacs={isPacs} />,
      accessName: "isRadiologyAllTestsEnable",
    },
    {
      key: "2",
      label: "In Progress",
      children: <TabInProgress isPacs={isPacs} />,
      accessName: "isRadiologyInProgressEnable",
    },
    {
      key: "3",
      label: "Patient Arrived",
      children: <TabPatientArrived isPacs={isPacs} />,
      accessName: "isRadiologyPatientArrivedEnable",
    },
    {
      key: "4",
      label: "Report Drafted",
      children: <TabReportCompleted isPacs={isPacs} />,
      accessName: "isRadiologyReportDraftedEnable",
    },
    {
      key: "5",
      label: "Assigned to Doctor",
      children: <TabToSignOffReports isPacs={isPacs} />,
      accessName: "isRadiologyAssignedToDoctorEnable",
    },
    {
      key: "6",
      label: "Report Signed Off",
      children: <TabSignedOffReports isPacs={isPacs} />,
      accessName: "isRadiologyReportSignedOffEnable",
    },
    {
      key: "7",
      label: "Addendum Reports",
      children: <TabAddendumReports isPacs={isPacs} />,
      accessName: "isRadiologyAddendumReportsEnable",
    },
    {
      key: "8",
      label: "Amendment Reports",
      children: <TabAmendmentReports isPacs={isPacs} />,
      accessName: "isRadiologyAmendmentReportsEnable",
    },
    {
      key: "9",
      label: "Rejected Reports",
      children: <TabRejectedReports isPacs={isPacs} />,
      accessName: "isRadiologyRejectedReportEnable",
    },
    {
      key: "10",
      label: "Cancel Reports",
      children: <TabCancelledReports isPacs={isPacs} />,
      accessName: "isRadiologyRejectedReportEnable",
    },
  ];
  const userPreferences: any = useAppSelector(
    (state: RootState) => state.preferences
  );
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  const [accessedTabs, setAccessedTabs] = useState<any[]>(tabLists);

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  async function getAhllAppScopes() {
    if (userPreferences?.length > 0) {
      let objIsPacs = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.IS_PACS_REQUIRED);
      if (objIsPacs === undefined || objIsPacs === null || objIsPacs?.preferenceInfo?.isPACSRequired === false) {
      } else {
        setIsPacs(() => (objIsPacs?.preferenceInfo?.isPACSRequired === true && objIsPacs?.preferenceInfo?.isPACSRequiredForRadiology === true) ? true : false);
      }
    }
  }

  useEffect(() => {
    let preferences = getScopes.find(
      (item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
    );
    let cancelTabPreference =
      preferences?.preferenceInfo?.radiologyActions?.config
        ?.isradiologyCancelTestEnable;
    let tabPreferences =
      preferences?.preferenceInfo?.radiologyDashBoard?.config;
    let tabsNew = tabLists.filter(
      (item: any) => tabPreferences[item.accessName]
    );
    if (cancelTabPreference) {
      tabsNew.push({
        key: "10",
        label: "Cancel Reports",
        children: <TabCancelledReports isPacs={isPacs} />,
        accessName: "isRadiologyCancelTestEnable",
      });
    }
    setAccessedTabs(tabsNew);
  }, []);
  return (
    <>
      <div className="text-base font-semibold px-2 py-3 bg-green-50 shadow-md flex gap-2 items-center text-green-900">
        <img
          src="/icons/x-ray-02-svgrepo.svg"
          alt="Empty Icon"
          width={25}
          height={25}
        />
        Radiology Dashboard
      </div>
      <Tabs
        className="my-2"
        animated={true}
        tabPosition={"top"}
        type="card"
        items={accessedTabs}
        destroyInactiveTabPane
      />
    </>
  );
};

export default RadiologyDashboardPage;
