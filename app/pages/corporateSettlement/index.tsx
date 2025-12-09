import { useCallback, useEffect, useState } from "react";
import { Card, Segmented } from "antd";

import CorporateWallet from "../../components/CorporateSettlement/CorporateWallet";
import CorporateSettle from "../../components/CorporateSettlement/CorporateSettle";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

enum TabNames {
  WALLET = "corporateWallet",
  SETTLE = "corporateSettlement",
}

const CorporateSettlementPage = () => {
  const scopes = useAppSelector((state: RootState) => state.preferences);
  const tabNamesList: { key: number; label: string; value: TabNames, isEnabled: string }[] = [
    { key: 1, label: "Corporate Deposit", value: TabNames.WALLET, isEnabled: "corporateDeposit" },
    { key: 2, label: "Corporate Settlement", value: TabNames.SETTLE, isEnabled: "corporateSettlement" },
  ];
  const [preferenceInfo, setPreferenceInfo] = useState<any>(null);
  const [tabsList, setTabsList] = useState<
    { key: number; label: string; value: TabNames, isEnabled: string }[]
  >([]);
  const [activeTab, setActiveTab] = useState<string>("");

  // side-effects
  useEffect(() => {
    if (scopes) {
      const prefInfo: any = scopes.find(
        (item: any) =>
          item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
      );
      let filteredTabs: any = tabNamesList.filter((item: any) => {
        let check: any = prefInfo?.preferenceInfo?.corporate;
        if (check?.[item?.isEnabled]?.isEnabled) {
          return true;
        }
      });
      setTabsList(filteredTabs);
      setPreferenceInfo(prefInfo?.preferenceInfo?.corporate);
      setActiveTab(filteredTabs[0].value);
    }
  }, [scopes]);

  const renderActiveTab = useCallback(() => {
    switch (activeTab) {
      case TabNames.WALLET:
        return <CorporateWallet prefInfo={preferenceInfo?.corporateDeposit} />;
      case TabNames.SETTLE:
        return <CorporateSettle prefInfo={preferenceInfo?.corporateSettlement} />;
      default:
        return <NotAuthorized />;
    }
  }, [activeTab]);

  return (
    <>
      {preferenceInfo?.isEnabled ? (
        <div className="p-2 flex flex-col gap-2">
          <Segmented
            value={activeTab}
            options={tabsList}
            block
            onChange={(value) => setActiveTab(value as TabNames)}
          />
          <Card bodyStyle={{ padding: "0" }} className="rounded-md shadow-md">
            {renderActiveTab()}
          </Card>
        </div>
      ) : (
        <NotAuthorized />
      )}
    </>
  );
};

export default CorporateSettlementPage;
