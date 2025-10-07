import { Segmented, Spin } from "antd";
import { createElement, lazy, Suspense, useEffect, useState } from "react";

const CustomerDetails = lazy(() => import("./CustomerDetails/CustomerDetails"));
const Orders = lazy(() => import("./Orders/Orders"));
const Deposits = lazy(() => import("./Deposits/Deposits"));
const Appointments = lazy(() => import("./Appointments/Appointments"));
const Reports = lazy(() => import("./Reports/Reports"));
const GenericDocuments = lazy(
  () => import("./GenericDocuments/GenericDocuments")
);
const CAPAppointments = lazy(() => import("./CAPAppointments/CAPAppointments"));

const tabs: any[] = [
  {
    key: "1",
    label: "Customer Details",
    value: "isCustomerDetailsEnable",
    content: CustomerDetails,
  },
  {
    key: "2",
    label: "Orders",
    value: "isCustomerOrdersEnable",
    content: Orders,
  },
  {
    key: "3",
    label: "Deposits",
    value: "isCustomerDepositsEnable",
    content: Deposits,
  },
  {
    key: "4",
    label: "Appointments",
    value: "isCustomerAppointmentsEnable",
    content: Appointments,
  },
  {
    key: "5",
    label: "Reports",
    value: "isCustomerReportsEnable",
    content: Reports,
  },
  {
    key: "6",
    label: "Generic Documents",
    value: "isCustomerGenericDocumentsEnable",
    content: GenericDocuments,
  },
  {
    key: "7",
    label: "CAP Appointments",
    value: "isCustomerCAPLeadsEnable",
    content: CAPAppointments,
  },
];

const CustomerTabs = (props: any) => {
  const { loading, setLoading, customerInfo, customerRights } = props;
  const [tabsList, setTabsList] = useState<any[]>([
    {
      key: "1",
      label: "Customer Details",
      value: "isCustomerDetailsEnable",
      content: CustomerDetails,
    },
  ]);
  const [activeTab, setActiveTab] = useState<string>("isCustomerDetailsEnable");

  useEffect(() => {
    if (Object.keys(customerRights).length) {
      let accessTabs = tabs.filter(
        (item: any) => customerRights.customerDashboard[item.value] === true
      );
      accessTabs.push(
        ...[
          {
            key: "6",
            label: "Generic Documents",
            value: "isCustomerGenericDocumentsEnable",
            content: GenericDocuments,
          },
          {
            key: "7",
            label: "CAP Appointments",
            value: "isCustomerCAPLeadsEnable",
            content: CAPAppointments,
          },
        ]
      );
      setTabsList(accessTabs);
      setActiveTab(accessTabs[0].value);
    }
  }, [customerRights]);

  const activeTabContent = tabsList.find(
    (tab) => tab.value === activeTab
  )?.content;

  return (
    <>
      <div className="flex flex-col h-full overflow-hidden">
        {/* Sticky Segmented Control */}
        <Segmented
          value={activeTab}
          className="sticky top-0 shadow-sm z-[99]"
          style={{ zIndex: 99 }}
          options={tabsList.map((tab) => ({
            label: tab.label,
            value: tab.value,
          }))}
          onChange={(e: any) => setActiveTab(e)}
          block
        />

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <Suspense fallback={<Spin size="large" />}>
            {createElement(activeTabContent, {
              loading,
              setLoading,
              customerInfo,
              customerRights,
            })}
          </Suspense>
        </div>
      </div>
    </>
  );
};

export default CustomerTabs;
