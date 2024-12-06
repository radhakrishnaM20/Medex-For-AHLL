import { useEffect, useState } from "react";
import { Avatar, Button, Col, Row, Skeleton, Statistic } from "antd";
import { PhoneIcon } from "@heroicons/react/outline";
import { UserCircle } from "heroicons-react";

import PharmacyOrdersService from "../../../services/pharmacyOrders.service";
import CustomerOrders from "./CustomerOrders/CustomerOrders";
import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";

import "antd/dist/antd.css";

const CustomerDashboard = () => {
  const [loading, setLoading] = useState<boolean>(true);
  
  const [statistics, setStatistics] = useState<any>({
    ordersList: { },
    dueAmount: 0,
    amountPaid: 0,
  });
  const pharmacyOrdersService = new PharmacyOrdersService();
  const { customerInfo } = useAppSelector(
    (state: RootState) => state.pharmacyOrders
  );

  async function getCustomerStatistics() {
    let result: any = await pharmacyOrdersService.getCustomerOrderStatistics(customerInfo.phoneNumber);
    setStatistics((prevState: any) => ({ ...prevState, dueAmount: result.amountDue, amountPaid: result.amountPaid }))
    setTimeout(() => setLoading(false), 500);
  }

  useEffect(() => {
    if (Object.keys(customerInfo).length > 0) {
      getCustomerStatistics();
    }
  }, [customerInfo]);

  function handleCreateOrder() {}

  return (
    <div className="bg-background p-2 h-full w-full flex flex-col gap-4">
      {/* Profile Section */}
      <div className="shadow-md bg-white rounded-md">
        <div className="header flex items-center justify-between p-2">
          <div className="flex gap-2 items-center">
            <Avatar size={48} icon={<UserCircle width={48} height={48} />} />
            <div className="text-base">
              <div>
                {loading ? (
                  <Skeleton.Button className="h-6" active />
                ) : (
                  <>{customerInfo.fullName}</>
                )}
              </div>
              <div className="text-sm">
                {loading ? (
                  <Skeleton.Button className="h-6" active />
                ) : (
                  <>
                    {customerInfo?.userInfo?.gender} |{" "}
                    {customerInfo?.userInfo?.dateOfBirth !== "Invalid Date"
                      ? customerInfo?.userInfo?.dateOfBirth
                      : "---"}
                  </>
                )}
              </div>
            </div>
          </div>
          {/* <Button
            onClick={handleCreateOrder}
            className="bg-[#00897B] border-[#00897B] text-md text-white font-bold rounded-md shadow-md"
            style={{ height: "40px" }}
          >
            Create Order
          </Button> */}
        </div>
      </div>

      {/* Grid Section using Row and Col from Antd */}
      <Row gutter={16}>
        <Col xs={24} sm={16} md={17} lg={17}>
          <div className="shadow-md bg-white rounded-md h-40 p-2">
            <div className="flex flex-col gap-2">
              <Statistic loading={loading} title="Amount Paid" value={statistics.amountPaid} />
              <Statistic loading={loading} title="Due Amount" value={statistics.dueAmount} />
            </div>
          </div>
        </Col>
        <Col xs={24} sm={8} md={7} lg={7}>
          <div className="shadow-md bg-white rounded-md h-40 p-2">
            <Statistic
              loading={loading}
              title="Contact Info"
              valueStyle={{ fontSize: "14px" }}
              formatter={(value: any) => <>{value}</>}
              value={customerInfo.phoneNumber}
              prefix={<PhoneIcon width={16} height={16} />}
            />
          </div>
        </Col>
      </Row>
      <div className="shadow-md bg-white rounded-md p-2">
        <div className="text-base font-semibold mb-2">Due Orders</div>
        <CustomerOrders customerInfo={customerInfo} />
      </div>
    </div>
  );
};

export default CustomerDashboard;
