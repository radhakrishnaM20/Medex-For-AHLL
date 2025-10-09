import LeadsDashboard from "../../components/Leads/LeadsDashboard";

import { useCallback, useEffect, useState } from "react";
import { Card, Segmented } from "antd";
import "antd/dist/antd.css";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import CapDashboard from "../../components/Leads/CapDashboard";
import AppointmentDashboard from "../../components/Appointments/appointmentDashBoard";
import { useRouter } from "next/router";
import PharmacyLeads from "../../components/Leads/PharmacyLeads";

enum TabNames {
  LEADS = "Leads",
  CAP_DASHBOARD = "CAP Appointments",
  BOOK_DASHBOARD = "BOOK Appointments",
  PHARMACY_LEADS = "Pharmacy Leads",
}

export default function createLeads() {
  const [tabs, setTabs] = useState([
    { name: TabNames.LEADS, href: "#", current: true },
    { name: TabNames.PHARMACY_LEADS, href: "#", current: false },
    { name: TabNames.CAP_DASHBOARD, href: "#", current: false },
    { name: TabNames.BOOK_DASHBOARD, href: "#", current: false },
  ]);

  const tabNamesList: { key: number; label: string; value: TabNames }[] = [
    { key: 1, label: TabNames.LEADS, value: TabNames.LEADS },
    { key: 2, label: TabNames.PHARMACY_LEADS, value: TabNames.PHARMACY_LEADS },
    { key: 3, label: TabNames.CAP_DASHBOARD, value: TabNames.CAP_DASHBOARD },
    { key: 4, label: TabNames.BOOK_DASHBOARD, value: TabNames.BOOK_DASHBOARD },
  ];
  const [activeTab, setActiveTab] = useState<TabNames>(TabNames.LEADS);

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
    if (router?.query?.bookAppointment) {
      setTabs(
        tabs.map((t: any) => {
          t.current = t.name === TabNames.BOOK_DASHBOARD;
          return t;
        })
      );
    }
  }, [router?.query?.bookAppointment]);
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

  // const renderSelectedTab = () => {
  //   const selectedTab = tabs.find((t: any) => t.current);
  //   switch (selectedTab?.name) {
  //     case TabNames.LEADS:
  //       return <LeadsDashboard />;
  //     case TabNames.CAP_DASHBOARD:
  //       return <CapDashboard />;
  //     case TabNames.BOOK_DASHBOARD:
  //       return <AppointmentDashboard />;
  //     case TabNames.PHARMACY_LEADS:
  //       return <PharmacyLeads />;
  //   }
  // };

  const renderActiveTab = useCallback(() => {
    switch (activeTab) {
      case TabNames.LEADS:
        return <LeadsDashboard />;
      case TabNames.PHARMACY_LEADS:
        return <PharmacyLeads />;
      case TabNames.CAP_DASHBOARD:
        return <CapDashboard />;
      case TabNames.BOOK_DASHBOARD:
        return <AppointmentDashboard />;
      default:
        return <NotAuthorized />;
    }
  }, [activeTab]);

  return (
    <>
      <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-2 items-center text-[#0081a0] sticky top-0 z-10">
        <img
          src="/icons/man-succesing.svg"
          alt="Empty Icon"
          width={25}
          height={25}
          color={"#0081a0"}
        />
        Leads Dashboard
      </div>
      {oneHubUserPreferences?.preferenceInfo.leads.isEnabled === true ? (
        <>
          <div className="p-2 flex flex-col gap-2">
            <Segmented
              value={activeTab}
              options={tabNamesList}
              block
              onChange={(value) => setActiveTab(value as TabNames)}
            />
            <Card bodyStyle={{ padding: "0" }} className="rounded-md shadow-md">
              {renderActiveTab()}
            </Card>
          </div>
        </>
      ) : (
        <>
          <NotAuthorized />
        </>
      )}
    </>
  );
}
