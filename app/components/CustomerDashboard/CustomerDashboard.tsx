import { useEffect, useState } from "react";

import CustomerCard from "./CustomerCard/CustomerCard";
import CustomerTabs from "./CustomerTabs/CustomerTabs";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import { RootState } from "../../redux/store";

const CustomerDashboard = () => {
  // state variables
  const { customerInfo } = useAppSelector((state: RootState) => state.customer);
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [activeCustomer, setActiveCustomer] = useState<any>({});
  const [customerRights, setCustomerRights] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(true);

  function getAccessibleTabs() {
    if (getScopes.length > 0) {
      let preferences: any = getScopes.find(
        (item: any) =>
          item.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      let customerRight: any = preferences.preferenceInfo.customerDashboard;
      setCustomerRights(customerRight);
    }
  }

  useEffect(() => {
    if (
      Object.keys(customerInfo).length > 0 &&
      Object.keys(getScopes).length > 0
    ) {
      setActiveCustomer(customerInfo);
      getAccessibleTabs();
      setTimeout(() => {
        setLoading(false);
      }, 500);
    }
  }, [customerInfo, getScopes]);

  return (
    <div className="relative p-2">
      <div className="bg-white flex flex-col gap-2 rounded-sm m-2">
        {/* Sticky Header */}
        <CustomerCard
          loading={loading}
          setLoading={setLoading}
          customerInfo={activeCustomer}
          customerRights={customerRights}
        />
        {/* Scrollable Card */}
        <div
          className="form overflow-auto scrollbar-hide"
          style={{ height: "calc(100vh - 290px)" }}
        >
          <CustomerTabs
            loading={loading}
            setLoading={setLoading}
            customerInfo={activeCustomer}
            customerRights={customerRights}
          />
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
