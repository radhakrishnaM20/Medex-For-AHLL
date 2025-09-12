import React, { useEffect, useState } from "react";
import { Tabs } from "antd";

import CancellationPharmacysDashboard from "../../components/Pharmacy/Cancel/PharmacyOrderCancellation";
import { CancellationDepositsDashboard } from "../../components/Billing/CancellationDepositsDashboard";
import RateCardApprovalDashboard from "../../components/RateCardApprovals/RateCardApprovalDashboard";
import ValueTransferApprovalDashboard from "../../components/Billing/ValueTransferApprovalDashboard";
import DiscountApproval from "../../components/Pharmacy/View/Discount-Approval/DiscountApproval";
import CancellationOrdersDashboard from "../../components/Billing/CancellationOrdersDashboard";
import PendingPostBillDiscount from "../../components/Billing/PendingPostBillDiscount";
import PendingDiscountOrders from "../../components/Billing/PendingDiscountOrders";
import EmiApprovalDashboard from "../../components/Billing/EmiApprovalDashboard";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import { TabNames } from "../../models/MedexOrder";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

const tabLists: any[] = [
  {
    key: "1",
    label: TabNames.ORDERS,
    children: <CancellationOrdersDashboard />,
    accessName: "isOrdersApprovalEnable",
  },
  {
    key: "2",
    label: TabNames.DEPOSITS,
    children: <CancellationDepositsDashboard />,
    accessName: "isDepositsApprovalEnable",
  },
  {
    key: "3",
    label: TabNames.EMI,
    children: <EmiApprovalDashboard />,
    accessName: "isEmiApprovalTabEnable",
  },
  {
    key: "4",
    label: TabNames.PENDINGDISCOUNTORDERS,
    children: <PendingDiscountOrders />,
    accessName: "isPendingDiscountOrdersEnable",
  },
  {
    key: "5",
    label: TabNames.PENDINGPOSTBILLDISOCUNT,
    children: <PendingPostBillDiscount />,
    accessName: "isPendingPostbillDiscountOrdersEnable",
  },
  {
    key: "6",
    label: TabNames.VALUETRANSFER,
    children: <ValueTransferApprovalDashboard />,
    accessName: "isValueTransferEnable",
  },
  {
    key: "7",
    label: TabNames.RATECARD_APPROVAL,
    children: <RateCardApprovalDashboard />,
    accessName: "isRatecardApprovalsEnable",
  },
  {
    key: "8",
    label: TabNames.PHARMACY,
    children: <CancellationPharmacysDashboard />,
    accessName: "isPharmacyApprovalsEnable",
  },
  {
    key: "9",
    label: TabNames.PHARMACY_DISCOUNT,
    children: <DiscountApproval />,
    accessName: "isPharmacyApprovalsEnable",
  },
];

const cancellationDashboard = () => {
  // state variables
  const userPreferences = useAppSelector(
    (state: RootState) => state.preferences
  );
  // component variables
  const [accessedTabs, setAccessedTabs] = useState<any[]>(tabLists);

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
      // setOneHubUserPreferences(preferneces)
      let navPreferences: any =
        preferneces && preferneces.preferenceInfo
          ? Object.keys(preferneces.preferenceInfo?.approvals?.config).map(
              (key: any) => ({
                key: key,
                value: preferneces.preferenceInfo.approvals.config[key],
              })
            )
          : [];
      let objTabs = tabLists?.filter((defaultTabs: any) =>
        navPreferences?.some(
          (scopes: any) =>
            scopes?.key === defaultTabs?.accessName && scopes?.value === true
        )
      );
      setAccessedTabs(() => objTabs);
    }
  };

  return (
    <>
      <div className="text-base font-semibold px-2 py-3 bg-green-50 shadow-md flex gap-2 items-center text-green-900">
        <img
          src="/icons/annual-assessment-svgrepo.svg"
          alt="Empty Icon"
          width={25}
          height={25}
        />
        Approvals Dashboard
      </div>
      <div className="m-2">
        <Tabs
          className="my-2"
          animated={true}
          tabPosition={"top"}
          type="card"
          items={accessedTabs}
          destroyInactiveTabPane
        />
      </div>
    </>
  );
};

export default cancellationDashboard;
