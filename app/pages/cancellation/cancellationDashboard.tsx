/* eslint-disable react-hooks/rules-of-hooks */
import CancellationOrdersDashboard from "../../components/Billing/CancellationOrdersDashboard";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import { CancellationDepositsDashboard } from "../../components/Billing/CancellationDepositsDashboard";
import CustomOrdersApproval from "../../components/Billing/CustomOrdersApprovalDashboard";
import EmiApprovalDashboard from "../../components/Billing/EmiApprovalDashboard";
import PendingDiscountOrders from "../../components/Billing/PendingDiscountOrders";
import ValueTransferApprovalDashboard from "../../components/Billing/ValueTransferApprovalDashboard"
import PendingPostBillDiscount from '../../components/Billing/PendingPostBillDiscount'
import React, { useEffect, useState } from "react";
import RateCardApprovalDashboard from "../../components/RateCardApprovals/RateCardApprovalDashboard";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import CancellationPharmacysDashboard from "../../components/Pharmacy/Cancel/PharmacyOrderCancellation";
import DiscountApproval from "../../components/Pharmacy/View/Discount-Approval/DiscountApproval";

class TabNames {
  static ORDERS = "Order Cancellation";
  static DEPOSITS = "Deposits";
  static CUSTOMORDERS = "Custom Orders";
  static EMI = "EMI";
  static PENDINGDISCOUNTORDERS = "Pending Discount Orders";
  static PENDINGPOSTBILLDISOCUNT = "Pending PostBill Discount orders"
  static VALUETRANSFER = "Value Transfer"
  static RATECARD_APPROVAL = "RateCard Approvals"
  static PHARMACY = "Pharmacy Cancellation";
  static PHARMACY_DISCOUNT = "Pharmacy Pending Discount Orders"
}


const cancellationDashboard = () => {

  const [tabs, setTabs] = useState([
    { name: TabNames.ORDERS, href: "#", current: true, value: "isOrdersApprovalEnable" },
    { name: TabNames.DEPOSITS, href: "#", current: false, value: "isDepositsApprovalEnable" },
    { name: TabNames.EMI, href: "#", current: false, value: "isEmiApprovalTabEnable" },
    { name: TabNames.PENDINGDISCOUNTORDERS, href: "#", current: false, value: "isPendingDiscountOrdersEnable" },
    { name: TabNames.PENDINGPOSTBILLDISOCUNT, href: "#", current: false, value: "isPendingPostbillDiscountOrdersEnable" },
    { name: TabNames.VALUETRANSFER, href: "#", current: false, value: "isValueTransferEnable" },
    { name: TabNames.RATECARD_APPROVAL, href: "#", current: false, value: "isRatecardApprovalsEnable" },
    { name: TabNames.PHARMACY, href: "#", current: false, value: "isPharmacyApprovalsEnable" },
    { name: TabNames.PHARMACY_DISCOUNT, href: "#", current: false, value: "isPharmacyApprovalsEnable" }
  ]);
  // const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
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
      // setOneHubUserPreferences(preferneces)
      let navPreferences: any = preferneces && preferneces.preferenceInfo ?
        Object.keys(preferneces.preferenceInfo?.approvals?.config).map((key: any) => ({
          key: key,
          value: preferneces.preferenceInfo.approvals.config[key]
        })) :
        [];
      let objTabs = tabs?.filter((defaultTabs) => navPreferences?.some((scopes: any) => scopes?.key === defaultTabs?.value && scopes?.value === true))
      setTabs(() => objTabs);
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
    const selectedTab = tabs.find((t: any) => t.current);
    switch (selectedTab?.name) {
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
      case TabNames.PENDINGPOSTBILLDISOCUNT:
        return <PendingPostBillDiscount />
      case TabNames.VALUETRANSFER:
        return <ValueTransferApprovalDashboard />;
      case TabNames.RATECARD_APPROVAL:
        return <RateCardApprovalDashboard />;
      case TabNames.PHARMACY:
        return <CancellationPharmacysDashboard />;
      case TabNames.PHARMACY_DISCOUNT:
        return <DiscountApproval />

    }
  };
  return (
    // overflow-scroll
    <div className="mx-auto h-full bg-background  grid grid-cols-8 gap-6 mb-4">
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

          <div className="h-full">{renderSelectedTab()}</div>
        </div>
      </div>
    </div>
  );
};

export default cancellationDashboard;
