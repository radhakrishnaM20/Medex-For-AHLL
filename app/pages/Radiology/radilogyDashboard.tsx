import React, { useEffect, useState } from "react";
import RadilogyDashboard from "../../components/Radiology/RadilogyDashboard";
import TabInProgress from "../../components/Radiology/TabInProgress";

/* eslint-disable react-hooks/rules-of-hooks */
import CancellationOrdersDashboard from "../../components/Billing/CancellationOrdersDashboard";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import { CancellationDepositsDashboard } from "../../components/Billing/CancellationDepositsDashboard";
import CustomOrdersApproval from "../../components/Billing/CustomOrdersApprovalDashboard";
import EmiApprovalDashboard from "../../components/Billing/EmiApprovalDashboard";
import TabReportCompleted from "../../components/Radiology/TabReportCompleted";
import TabToSignOffReports from "../../components/Radiology/TabToSignOffReports";
import TabSignedOffReports from "../../components/Radiology/TabSignedOffReports";
import TabValidated from "../../components/Radiology/TabPatientArrived";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import TabPatientArrived from "../../components/Radiology/TabPatientArrived";
import TabAddendumReports from "../../components/Radiology/TabAddendumReports";
import TabAmendmentReports from "../../components/Radiology/TabAmendmentReports";
import TabRejectedReports from "../../components/Radiology/TabRejectedReports";
import TabCancelledReports from "../../components/Radiology/TabCancelledReports";

class TabNames {
  static ALL_RECORDS = "All Tests";
  static IN_PROGRESS = "In Progress";
  static PATIENT_ARRIVED = "Patient Arrived";
  static REPORT_DRAFTED = "Report Drafted";
  static ASSIGNED_TO_DOCTOR = "Assigned to Doctor";
  static REPORT_SIGNED_OFF = "Report Signed Off";
  static ADDENDUM_REPORTS = "Addendum Reports";
  static AMENDMENT_REPORTS = "Amendment Reports";
  static REPORT_REJECTED = "Rejected Reports";
  static REPORT_CANCELLED = "Cancel Reports";
}

function radilogyDashboard() {
  const [tabs, setTabs] = useState<any>([
    {
      name: TabNames.ALL_RECORDS,
      href: "#",
      current: true,
      value: "isRadiologyAllTestsEnable",
    },
    {
      name: TabNames.IN_PROGRESS,
      href: "#",
      current: false,
      value: "isRadiologyInProgressEnable",
    },
    {
      name: TabNames.PATIENT_ARRIVED,
      href: "#",
      current: false,
      value: "isRadiologyPatientArrivedEnable",
    },
    {
      name: TabNames.REPORT_DRAFTED,
      href: "#",
      current: false,
      value: "isRadiologyReportDraftedEnable",
    },
    {
      name: TabNames.ASSIGNED_TO_DOCTOR,
      href: "#",
      current: false,
      value: "isRadiologyAssignedToDoctorEnable",
    },
    {
      name: TabNames.REPORT_SIGNED_OFF,
      href: "#",
      current: false,
      value: "isRadiologyReportSignedOffEnable",
    },
    {
      name: TabNames.ADDENDUM_REPORTS,
      href: "#",
      current: false,
      value: "isRadiologyAddendumReportsEnable",
    },
    {
      name: TabNames.AMENDMENT_REPORTS,
      href: "#",
      current: false,
      value: "isRadiologyAmendmentReportsEnable",
    },
    {
      name: TabNames.REPORT_REJECTED,
      href: "#",
      current: false,
      value: "isRadiologyRejectedReportEnable",
    },
    {
      name: TabNames.REPORT_CANCELLED,
      href: "#",
      current: false,
      value: "isRadiologyRejectedReportEnable",
    },
  ]);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  const [isPacs, setIspacs] = useState(false);

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      // debugger;
      let objIsPacs = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.IS_PACS_REQUIRED
      );
      // console.log(objIsPacs, "objIsPacsobjIsPacs");
      // if (
      //   objIsPacs === undefined ||
      //   objIsPacs === null ||
      //   objIsPacs?.preferenceInfo?.isPACSRequired === false ||
      //   !objIsPacs?.preferenceInfo?.isPACSRequired ||objIsPacs?.preferenceInfo?.isPACSRequiredForRadiology ===false ||!objIsPacs?.preferenceInfo?.isPACSRequiredForRadiology
      // ) {
      setIspacs(() =>
        objIsPacs?.preferenceInfo?.isPACSRequired === true &&
          objIsPacs?.preferenceInfo?.isPACSRequiredForRadiology === true
          ? true
          : false
      );
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);

      let navPreferences: any =
        preferneces && preferneces?.preferenceInfo?.radiologyDashBoard
          ? Object?.keys(
            preferneces.preferenceInfo.radiologyDashBoard.config
          ).map((key: any) => ({
            key: key,
            value:
              preferneces.preferenceInfo.radiologyDashBoard.config[key],
          }))
          : [];
      let objTabs = tabs?.filter((defaultTabs: any) =>
        navPreferences?.some(
          (scopes: any) =>
            scopes?.key === defaultTabs?.value && scopes?.value === true
        )
      );
      setTabs(() => objTabs);
      // } else {
      //   setIspacs(() =>
      //     objIsPacs?.preferenceInfo?.isPACSRequired === true &&
      //     objIsPacs?.preferenceInfo?.isPACSRequiredForRadiology === true
      //       ? true
      //       : false
      //   );
      //   let objTabs = tabs?.filter(
      //     (defaultTabs: any) =>
      //       defaultTabs?.value === "isRadiologyAllTestsEnable" ||
      //       defaultTabs?.value === "isRadiologyInProgressEnable" ||
      //       defaultTabs?.value === "isRadiologyRejectedReportEnable"
      //   );
      //   // console.log(objTabs, "objTabs")
      //   setTabs(() => objTabs);
      // }
    }
  };

  function onTabSelected(tab: any) {
    setTabs(
      tabs.map((t: any) => {
        t.current = t.name === tab.name;
        return t;
      })
    );
  }
  function classNames(...classes: any) {
    return classes.filter(Boolean).join(" ");
  }
  const renderSelectedTab = () => {
    const selectedTab = tabs?.find((t: any) => t?.current);
    switch (selectedTab?.name) {
      case TabNames.ALL_RECORDS:
        return <RadilogyDashboard isPacs={isPacs} />;
      case TabNames.IN_PROGRESS:
        return <TabInProgress />;
      case TabNames.PATIENT_ARRIVED:
        return <TabPatientArrived />;
      case TabNames.REPORT_DRAFTED:
        return <TabReportCompleted />;
      case TabNames.ASSIGNED_TO_DOCTOR:
        return <TabToSignOffReports />;
      case TabNames.REPORT_SIGNED_OFF:
        return <TabSignedOffReports />;
      case TabNames.ADDENDUM_REPORTS:
        return <TabAddendumReports />;
      case TabNames.AMENDMENT_REPORTS:
        return <TabAmendmentReports />;
      case TabNames.REPORT_REJECTED:
        return <TabRejectedReports />;
      case TabNames.REPORT_CANCELLED:
        return <TabCancelledReports />;
    }
  };
  // console.log(tabs, `tabstabstabs12322`)
  return (
    <div className="bg-background overflow-hidden grid grid-cols-8 gap-6 mb-4">
      <div className="col-span-8 sm:col-span-8 lg:col-span-8">
        <div className="text-left" style={{ minHeight: "350px" }}>
          <div>
            <div className="sm:hidden">
              <select
                id="tabs"
                name="tabs"
                className="block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                defaultValue={tabs.find((tab: any) => tab?.current)?.name}
              >
                {tabs.map((tab: any) => (
                  <option key={tab?.name}>{tab?.name}</option>
                ))}
              </select>
            </div>
            {tabs.length > 0 ? (
              <div className="hidden sm:block">
                <nav
                  className="relative z-0 flex divide-x divide-gray-200 shadow"
                  aria-label="Tabs"
                >
                  {tabs.map((tab: any, tabIdx: any) => (
                    <a
                      key={tab?.name}
                      onClick={() => onTabSelected(tab)}
                      className={classNames(
                        tab.current
                          ? "text-gray-900"
                          : "text-gray-500 hover:text-gray-700",
                        "group relative min-w-0 flex-1 overflow-hidden bg-white py-4 px-4 text-sm font-medium text-center hover:bg-gray-50 focus:z-10"
                      )}
                      aria-current={tab?.current ? "page" : undefined}
                    >
                      <span>{tab?.name}</span>
                      <span
                        aria-hidden="true"
                        className={classNames(
                          tab.current ? "bg-primary-500" : "bg-transparent",
                          "absolute inset-x-0 bottom-0 h-0.5"
                        )}
                      />
                    </a>
                  ))}
                </nav>
              </div>
            ) : (
              <NotAuthorized />
            )}
          </div>

          <div className="h-full">{renderSelectedTab()}</div>
        </div>
      </div>
    </div>
  );
}

export default radilogyDashboard;
