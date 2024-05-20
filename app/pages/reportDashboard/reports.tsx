import { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import AppointmentDashboard from "../../components/Appointments/appointmentDashBoard";
import { useRouter } from "next/router";
import ReportDashboards from "../../components/ReportDashboards/ReportDashboards";
import OrdersReports from "../../components/Reports/OrdersReports";

class TabNames {
  static REPORTS_DASHBOARD = "REPORTS";
  static MIS_DASHBOARD = "MIS Reports";
}

export default function reports() {
  const [tabs, setTabs] = useState([
    { name: TabNames.REPORTS_DASHBOARD, href: "#", current: true },
    { name: TabNames.MIS_DASHBOARD, href: "#", current: false },
  ]);
  const router = useRouter();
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
  function classNames(...classes: any) {
    return classes.filter(Boolean).join(" ");
  }
  function onTabSelected(tab: any) {
    setTabs(
      tabs.map((t: any) => {
        t.current = t.name === tab.name;
        return t;
      })
    );
  }

  const renderSelectedTab = () => {
    const selectedTab = tabs.find((t: any) => t.current);
    switch (selectedTab?.name) {
      case TabNames.REPORTS_DASHBOARD:
        return <ReportDashboards />;
      case TabNames.MIS_DASHBOARD:
        return <OrdersReports />;
    }
  };

  return (
    <>
      <div className="mx-auto h-full bg-background grid grid-cols-8 gap-6 mb-4">
        <div className="col-span-8 sm:col-span-8 lg:col-span-8">
          <div className="text-left" style={{ minHeight: "350px" }}>
            <div>
              <div className="sm:hidden">
                <select
                  id="tabs"
                  name="tabs"
                  className="block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                >
                  {tabs.map((tab: any) => (
                    <option key={tab.name}>{tab.name}</option>
                  ))}
                </select>
              </div>
              <div className="hidden sm:block">
                <nav
                  className="relative z-0 flex divide-x divide-gray-200 shadow"
                  aria-label="Tabs"
                >
                  {tabs?.map((tab: any, tabIdx: any) => (
                    <a
                      key={tab.name}
                      onClick={() => onTabSelected(tab)}
                      className={classNames(
                        tab.current
                          ? "text-gray-900"
                          : "text-gray-500 hover:text-gray-700",
                        "group relative min-w-0 flex-1 bg-white py-4 px-4 text-sm font-medium text-center hover:bg-gray-50 focus:z-10"
                      )}
                      aria-current={tab.current ? "page" : undefined}
                    >
                      <span>{tab.name}</span>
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
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
