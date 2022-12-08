import CancellationOrdersDashboard from "../../components/Billing/CancellationOrdersDashboard";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import { CancellationDepositsDashboard } from "../../components/Billing/CancellationDepositsDashboard";
import CustomOrdersApproval from "../../components/Billing/CustomOrdersApprovalDashboard";
import EmiApprovalDashboard from "../../components/Billing/EmiApprovalDashboard";
import PendingDiscountOrders from "../../components/Billing/PendingDiscountOrders";

const cancellationDashboard = () => {
  return (
    <div>
      <div className="p-2 text-left" style={{ minHeight: "500px" }} >
        <div className="bg-[#d5dfd5]">
          <Tabs>
            <div className="flex justify-between items-center">
              <TabList className="p-2 bg-gray-200 border rounded-md pb-2 flex mt-6 mb-2">
                <Tab className="px-4 py-1"> Orders </Tab>
                <Tab className="px-4 py-1"> Deposits </Tab>
                <Tab className="px-4 py-1"> Custom Orders </Tab>
                <Tab className="px-4 py-1"> EMI </Tab>
                <Tab className="px-4 py-1"> Pending Discounts </Tab>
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
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default cancellationDashboard;
