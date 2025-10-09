import { useCallback, useEffect, useState } from "react";
import { Card, Segmented } from "antd";

import CommonPharmacyApprovalDashboard from "../../components/CommanApprovalDashboard/CommonPharmacyApprovalDashboard";
import CommanDepositApprovalDashboard from "../../components/CommanApprovalDashboard/CommanDepositApprovalDashboard";
import CommanOrderApprovalDashboard from "../../components/CommanApprovalDashboard/CommanOrderApprovalDashboard";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

enum TabNames {
  ORDERS = "Orders",
  DEPOSITS = "Deposits",
  PHARMACY = "Pharmacy Orders"
}

const CommonApprovalPage = () => {
  const tabNamesList: { key: number; label: string; value: TabNames, isExists: string }[] = [
    { key: 1, label: "Orders", value: TabNames.ORDERS, isExists: "isOrdersApprovalEnable"  },
    { key: 2, label: "Deposits", value: TabNames.DEPOSITS, isExists: "isDepositsApprovalEnable" },
    { key: 3, label: "Pharmacy", value: TabNames.PHARMACY, isExists: "isPharmacyApprovalsEnable" },
  ];
  const userPreferences = useAppSelector((state: RootState) => state.preferences);
  const [availableTabsList, setAvailableTabsList] = useState<any[]>([...tabNamesList]);
  const [activeTab, setActiveTab] = useState<TabNames>(TabNames.ORDERS);

  const renderActiveTab = useCallback(() => {
    switch (activeTab) {
      case TabNames.ORDERS:
      return <CommanOrderApprovalDashboard />;
      case TabNames.DEPOSITS:
        return <CommanDepositApprovalDashboard />;
        case TabNames.PHARMACY:
        return <CommonPharmacyApprovalDashboard />;
      default:
        return <NotAuthorized />;
    }
  }, [activeTab]);

  // side-effects
    useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  function getAhllAppScopes() {
    if (userPreferences?.length > 0) {
      let preferences = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS);
      let navPreferences:any = preferences && preferences.preferenceInfo ?
        Object.keys(preferences.preferenceInfo?.approvals?.config).map((key:any) => ({
          key: key,
          value: preferences.preferenceInfo.approvals.config[key]
        })) : [];
      const objTabs = tabNamesList?.filter((defaultTabs)=>navPreferences?.some((scopes:any)=>scopes?.key === defaultTabs?.isExists && scopes?.value === true));
      setAvailableTabsList(objTabs);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-2">
      <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-2 items-center text-[#0081a0] sticky top-0 z-10">
        <img
          src="/icons/annual-assessment-svgrepo.svg"
          alt="Empty Icon"
          width={25}
          height={25}
        />
        Common Approvals Dashboard
      </div>
      <div className="grid grid-cols-1 gap-2 mx-2">
        <Segmented options={availableTabsList} block onChange={(value) => setActiveTab(value as TabNames)} />
        <Card bodyStyle={{ padding: "0" }} style={{ height: "calc(100vh - 150px)" }} className="rounded-md shadow-md">
        {renderActiveTab()}
      </Card>
      </div>
    </div>
  )
};

export default CommonApprovalPage;