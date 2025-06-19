/* eslint-disable react-hooks/rules-of-hooks */
import CancellationOrdersDashboard from "../../components/Billing/CancellationOrdersDashboard";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import { CancellationDepositsDashboard } from "../../components/Billing/CancellationDepositsDashboard";
import CustomOrdersApproval from "../../components/Billing/CustomOrdersApprovalDashboard";
import EmiApprovalDashboard from "../../components/Billing/EmiApprovalDashboard";
import { LabSamplesDashboard } from "../../components/Phlebo/LabSamplesDashboard"

import React, { useEffect, useState } from "react";
import { SamplesCollected } from "../../components/Phlebo/SamplesCollected";
import { SamplesTransferred } from "../../components/Phlebo/SamplesTransferred";
import { SamplesCancelled } from "../../components/Phlebo/SamplesCancelled";
import { SamplesGenerated } from "../../components/Phlebo/SamplesGenerated";

class TabNames {
  static PENDING = "Pending";
  // static GENERATED = "Generated";
  static COLLECTED = "Collected";
  static TRANSFERRED = "Transferred";
  static CANCELLED = "Cancelled";
}

const phleboDashboard = () => {
  const [tabs, setTabs] = useState<any>([
    { name: TabNames.PENDING, href: "#", current: true },
    // { name: TabNames.GENERATED, href: "#", current: true },
    { name: TabNames.COLLECTED, href: "#", current: true },
    { name: TabNames.TRANSFERRED, href: "#", current: true },
    { name: TabNames.CANCELLED, href: "#", current: true }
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
    const selectedTab = tabs?.find((t: any) => t?.current);
    switch (selectedTab?.name) {
      case TabNames.PENDING:
        return <LabSamplesDashboard />;
        // case TabNames.GENERATED:
        //   return <SamplesGenerated />;
      case TabNames.COLLECTED:
        return <SamplesCollected />;
      case TabNames.TRANSFERRED:
        return <SamplesTransferred />;
      case TabNames.CANCELLED:
        return <SamplesCancelled />;


    }
  };


  return (
    
    <div className="">
      <div className="">
        <div className="">
          <div>
            <div>
              <div className="sm:hidden">
                <select
                  id="tabs"
                  name="tabs"
                  className="block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                  defaultValue={tabs?.find((tab: any) => tab?.current)?.name}
                >
                  {tabs?.map((tab: any) => (
                    <option key={tab?.name}>{tab?.name}</option>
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
                      key={tab?.name}
                      onClick={() => onTabSelected(tab)}
                      className={classNames(
                        tab?.current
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
                          tab?.current ? "bg-primary-500" : "bg-transparent",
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

export default phleboDashboard;
