import CancellationOrdersDashboard from "../../components/Billing/CancellationOrdersDashboard"
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import { Dialog, Transition, Listbox } from "@headlessui/react";
import { CancellationDepositsDashboard } from "../../components/Billing/CancellationDepositsDashboard";
import CustomOrdersApproval from "../../components/Billing/CustomOrdersApprovalDashboard";
import EmiApprovalDashboard from "../../components/Billing/EmiApprovalDashboard";
import PendingDiscountOrders from "../../components/Billing/PendingDiscountOrders";
import PendingPostBillDiscount from '../../components/Billing/PendingPostBillDiscount'


const cancellationDashboard = () => {
  return (
    <div>
       <div className="p-2 text-left" style={{ minHeight: "400px" }}>
        <div>
          <Tabs>
            <div className="flex justify-between items-center">
              <TabList>
                <Tab> Orders </Tab>
                <Tab> Deposits </Tab>
                <Tab> Custom Orders </Tab>
                <Tab> EMI </Tab>
                <Tab> Pending Discounts </Tab>
                <Tab> Post Bill Discount</Tab>
              </TabList>
            </div>

            <TabPanel>
            <CancellationOrdersDashboard/>   
            </TabPanel>
            <TabPanel>
              <CancellationDepositsDashboard/>
            </TabPanel>
            <TabPanel>
              <CustomOrdersApproval/>
            </TabPanel>
            <TabPanel>
              <EmiApprovalDashboard/>
            </TabPanel>
            <TabPanel>
              <PendingDiscountOrders/>
            </TabPanel>
            <TabPanel>
              <PendingPostBillDiscount />
            </TabPanel>

          </Tabs>
        </div>
      </div>
 
    </div>
  )
}

export default cancellationDashboard