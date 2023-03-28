//@ts-nocheck
import React, { useEffect, useState } from "react";
import depositservice from "../../services/deposit.service";
import { useRouter } from "next/router";
import { DepositStatus } from "../../models/MedexOrder";
import Loader from "../Billing/Loader";
import { useAppSelector } from "../../redux/hooks";
import DepositsServicePanel from "../Billing/DepositsServicePanel";
import PatientDeposit from "../Billing/PatientDeposit";
import PatientDepositHistory from "../Billing/PatientDepositHistory";

class TabNames {
  static DEPOSIT_SERVICE = "Deposit Service";
  static DEPOSIT_UHID = "Deposit";
  // static DEPOSIT_UHID_HISTORY = "Deposit_UHID_history"
}

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}

function DepositPanel({medexUser}: any) {
  console.log(medexUser, `mobileNumberMnumber123456`);

  const [loading, setLoading] = useState(false);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [tabs, setTabs] = useState<any>([
    {
      name: TabNames.DEPOSIT_SERVICE,
      href: "#",
      current: true,
      // isActive: false,
    },
    {
      name: TabNames.DEPOSIT_UHID,
      href: "#",
      current: false,
      // isActive: false,
    },
    // {
    //   name : TabNames.DEPOSIT_UHID_HISTORY,
    //   href : "#",
    //   current: false,
    // }
  ]);

  function onTabSelected(tab: any) {
    setTabs(
      tabs.map((t: any) => {
        t.current = t.name === tab.name;
        return t;
      })
    );
  }

  const renderSelectedTab = () => {
    const selectedTab = tabs.find((t: any) => t.current === true);
    console.log(selectedTab,tabs, "selectedTabselectedTab")
    switch (selectedTab?.name) {
      case TabNames.DEPOSIT_SERVICE:
        return <DepositsServicePanel medexUser = {medexUser} />;
      case TabNames.DEPOSIT_UHID:
        return <PatientDeposit medexUser = {medexUser} />;
      // case TabNames.DEPOSIT_UHID_HISTORY:
      //   return <PatientDepositHistory appUserId = {medexUser?.appUserId} />
    }
  };

  return (
    <>
      {loading ? (
        <Loader open={loading} setOpen={setLoading} />
      ) : (
        <div className="mx-auto h-full bg-background  grid grid-cols-8 gap-6 mb-4">
          <div className="col-span-8 sm:col-span-8 lg:col-span-8 w-full">
            <div className="text-left" style={{ minHeight: "350px" }}>
              <div>
                <div className="sm:hidden">
                  <label htmlFor="tabs" className="sr-only">
                    Select a tab
                  </label>
                  {/* Use an "onChange" listener to redirect the user to the selected tab URL. */}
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
              <div className="h-full">{renderSelectedTab()}</div>
            </div>
          </div>
          <div className="h-full col-span-12 sm:col-span-12 lg:col-span-3">
            {/* <div className="bg-white shadow rounded-md">
            {routerNew.query?.showPackage === "hide" ? <div /> : null}
          </div> */}
          </div>
        </div>
      )}
    </>
  );
}

export default DepositPanel;
