/* eslint-disable react-hooks/rules-of-hooks */
import CancellationOrdersDashboard from "../../components/Billing/CancellationOrdersDashboard";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import { CancellationDepositsDashboard } from "../../components/Billing/CancellationDepositsDashboard";
import CustomOrdersApproval from "../../components/Billing/CustomOrdersApprovalDashboard";
import EmiApprovalDashboard from "../../components/Billing/EmiApprovalDashboard";
import PendingDiscountOrders from "../../components/Billing/PendingDiscountOrders";
import ValueTransferApprovalDashboard from "../../components/Billing/ValueTransferApprovalDashboard"

import React, { useEffect, useState } from "react";

class TabNames {
  static ORDERS = "Orders";
  static DEPOSITS = "Deposits";
  static CUSTOMORDERS = "Custom Orders";
  static EMI = "EMI";
  static PENDINGDISCOUNTORDERS = "Pending Discount Orders";
}

const cancellationDashboard = () => {
  const [tabs, setTabs] = useState<any>([
    { name: TabNames.ORDERS, href: "#", current: true },
    { name: TabNames.DEPOSITS, href: "#", current: false },
    { name: TabNames.CUSTOMORDERS, href: "#", current: false },
    { name: TabNames.EMI, href: "#", current: false },
    { name: TabNames.PENDINGDISCOUNTORDERS, href: "#", current: false },
  ]);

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
    const selectedTab = tabs.find((t: any) => t.current);
    switch (selectedTab.name) {
      case TabNames.ORDERS:
        return <CancellationOrdersDashboard />;
      case TabNames.DEPOSITS:
        return <CancellationDepositsDashboard />;
      case TabNames.CUSTOMORDERS:
        return <CustomOrdersApproval />;
      case TabNames.EMI:
        return <EmiApprovalDashboard />;
      case TabNames.PENDINGDISCOUNTORDERS:
        return <PendingDiscountOrders />;
    }
  };

  return (
    <div className="p-6 text-left" style={{ minHeight: "350px" }}>
      <Tabs>
        <div className="flex justify-between items-center pb-4 pt-1">
          <TabList>
            <Tab> Orders </Tab>
            <Tab> Deposits </Tab>
            <Tab> Custom Orders </Tab>
            <Tab> EMI </Tab>
            <Tab> Pending Discounts </Tab>
            <Tab> Value Transfer </Tab>
          </TabList>
        </div>
        <TabPanel>
          <CancellationOrdersDashboard />
        </TabPanel>
        <TabPanel>
          <CancellationDepositsDashboard />
        </TabPanel>
        <TabPanel>
          <CustomOrdersApproval />
        </TabPanel>
        <TabPanel>
          <EmiApprovalDashboard />
        </TabPanel>
        <TabPanel>
          <PendingDiscountOrders />
        </TabPanel>
        <TabPanel>
          <ValueTransferApprovalDashboard />
        </TabPanel>
      </Tabs>
    <div className="mx-auto h-full bg-background overflow-hidden grid grid-cols-8 gap-6 mb-4">
      <div className="col-span-8 sm:col-span-8 lg:col-span-8">
        <div className="text-left" style={{ minHeight: "350px" }}>
          <div>
            <div className="sm:hidden">
              <select
                id="tabs"
                name="tabs"
                className="block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                defaultValue={tabs.find((tab: any) => tab.current).name}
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
                {tabs.map((tab: any, tabIdx: any) => (
                  <a
                    key={tab.name}
                    onClick={() => onTabSelected(tab)}
                    className={classNames(
                      tab.current
                        ? "text-gray-900"
                        : "text-gray-500 hover:text-gray-700",
                      "group relative min-w-0 flex-1 overflow-hidden bg-white py-4 px-4 text-sm font-medium text-center hover:bg-gray-50 focus:z-10"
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

          <div className="h-full">{renderSelectedTab()}</div>
        </div>
      </div>
    </div>
    </div>
  );
};

export default cancellationDashboard;
