import CancellationOrdersDashboard from "../../components/Billing/CancellationOrdersDashboard";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import { CancellationDepositsDashboard } from "../../components/Billing/CancellationDepositsDashboard";
import CustomOrdersApproval from "../../components/Billing/CustomOrdersApprovalDashboard";
import EmiApprovalDashboard from "../../components/Billing/EmiApprovalDashboard";
import PendingDiscountOrders from "../../components/Billing/PendingDiscountOrders";
import ValueTransferApprovalDashboard from "../../components/Billing/ValueTransferApprovalDashboard"


const cancellationDashboard = () => {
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
    </div>
  );
};

export default cancellationDashboard;
