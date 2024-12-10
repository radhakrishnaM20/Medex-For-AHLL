import LeadsDashboard from "../../components/Leads/LeadsDashboard";

import { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import CapDashboard from "../../components/Leads/CapDashboard";
import AppointmentDashboard from "../../components/Appointments/appointmentDashBoard";
import { useRouter } from "next/router";
import PharmacyLeads from "../../components/Leads/PharmacyLeads";

class TabNames {
  static LEADS = "Leads";
  static CAP_DASHBOARD = "CAP Appointments";
  static BOOK_DASHBOARD = "BOOK Appointments";
  static PHARMACY_LEADS = 'Pharmacy Leads';
}

export default function createLeads() {
  const [tabs, setTabs] = useState([
    { name: TabNames.LEADS, href: "#", current: true },
    { name: TabNames.PHARMACY_LEADS, href: "#", current: false },
    { name: TabNames.CAP_DASHBOARD, href: "#", current: false },
    { name: TabNames.BOOK_DASHBOARD, href: "#", current: false },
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
  
  useEffect(() => {
    if(router?.query?.bookAppointment){
      setTabs(
        tabs.map((t: any) => {
          t.current = t.name === TabNames.BOOK_DASHBOARD;
          return t;
        })
      );
    }
  }, [router?.query?.bookAppointment])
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
      case TabNames.LEADS:
        return <LeadsDashboard />;
      case TabNames.CAP_DASHBOARD:
        return <CapDashboard />;
      case TabNames.BOOK_DASHBOARD:
        return <AppointmentDashboard />;
      case TabNames.PHARMACY_LEADS:
        return <PharmacyLeads />;
    }
  };

  return (
    <>
      {/* {oneHubUserPreferences?.preferenceInfo.leads.isEnabled ?
   renderSelectedTab()
   : <NotAuthorized />} */}

      <div className="mx-auto h-full bg-background grid grid-cols-8 gap-6 mb-4">
        <div className="col-span-8 sm:col-span-8 lg:col-span-8">
          <div className="text-left" style={{ minHeight: "350px" }}>
            <div>
              <div className="sm:hidden">
                <select
                  id="tabs"
                  name="tabs"
                  className="block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                // defaultValue={tabs.find((tab: any) => tab.current).name}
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
            {oneHubUserPreferences?.preferenceInfo.leads.isEnabled ? (
              <div className="h-full">{renderSelectedTab()}</div>
            ) : (
              <NotAuthorized />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
