import CommanOrderApprovalDashboard from "../../components/CommanApprovalDashboard/CommanOrderApprovalDashboard";
import CommanDepositApprovalDashboard from "../../components/CommanApprovalDashboard/CommanDepositApprovalDashboard";
import "react-tabs/style/react-tabs.css";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import CommonPharmacyApprovalDashboard from "../../components/CommanApprovalDashboard/CommonPharmacyApprovalDashboard";

class TabNames {
  static ORDERS = "Orders";
  static DEPOSITS = "Deposits";
  static PHARMACY = "Pharmacy Orders";
}


const commanApproval = () => {

  const [tabs, setTabs] = useState([
    { name: TabNames.ORDERS, href: "#", current: true,value:"isOrdersApprovalEnable"},
    { name: TabNames.DEPOSITS, href: "#", current: false ,value:"isDepositsApprovalEnable"},
    { name: TabNames.PHARMACY, href: "#", current: false, value: "isPharmacyApprovalsEnable" }
  ]);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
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
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
      setOneHubUserPreferences(preferneces)
      let navPreferences:any = preferneces && preferneces.preferenceInfo ?
        Object.keys(preferneces.preferenceInfo?.approvals?.config).map((key:any) => ({
          key: key,
          value: preferneces.preferenceInfo.approvals.config[key]
        })) :
        [];
      let objTabs=  tabs?.filter((defaultTabs)=>navPreferences?.some((scopes:any)=>scopes?.key===defaultTabs?.value && scopes?.value===true))
        setTabs(()=>objTabs);
        // console.log(objTabs,`ArrayArray1111`)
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
    const selectedTab =tabs.find((t: any) => t.current)  ;
    switch (selectedTab?.name) {
      case TabNames.ORDERS:
        return <CommanOrderApprovalDashboard />;
      case TabNames.DEPOSITS:
        return <CommanDepositApprovalDashboard />;
      case TabNames.PHARMACY:
        return <CommonPharmacyApprovalDashboard />;
    }
  };

  return (
    <div className="mx-auto h-full bg-background overflow-hidden grid grid-cols-8 gap-6 mb-4">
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
  );
};

export default commanApproval;
