import { useEffect, useState } from "react";
import { Avatar, Button, Col, Row, Skeleton, Statistic, Tooltip } from "antd";
import { HomeIcon, PhoneIcon } from "@heroicons/react/outline";
import { PencilIcon } from "@heroicons/react/solid";
import { UserCircle } from "heroicons-react";

import PharmacyOrdersService from "../../../services/pharmacyOrders.service";
import AddCustomer from "../Create/CustomerData/AddCustomer";
import CustomerOrders from "./CustomerOrders/CustomerOrders";
import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";

import "antd/dist/antd.css";

const CustomerDashboard = () => {
  const pharmacyOrdersService = new PharmacyOrdersService();
  // state variables
  const { customerInfo } = useAppSelector(
    (state: RootState) => state.pharmacyOrders
  );
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [editUserPopUp, setEditUserPopUp] = useState<boolean>(false);
  const [statistics, setStatistics] = useState<any>({
    ordersList: {},
    dueAmount: 0,
    amountPaid: 0,
  });

  // side-effects
  useEffect(() => {
    if (Object.keys(customerInfo).length > 0) {
      setLoading(true);
      getCustomerStatistics();
    }
  }, [customerInfo]);

  async function getCustomerStatistics() {
    let result: any = await pharmacyOrdersService.getCustomerOrderStatistics(
      customerInfo.phoneNumber
    );
    setStatistics((prevState: any) => ({
      ...prevState,
      dueAmount: result.amountDue,
      amountPaid: result.amountPaid,
    }));
    setTimeout(() => setLoading(false), 500);
  }

  return (
    <>
      <AddCustomer
        phoneNumber={customerInfo.phoneNumber}
        customerInfo={customerInfo}
        mode={"edit"}
        showUserModal={editUserPopUp}
        setShowUserModal={setEditUserPopUp}
      />
      <div className="bg-background p-4 h-full w-full flex flex-col gap-4">
        {/* Grid Section using Row and Col from Antd */}
        <Row gutter={16}>
          <Col xs={24} sm={8} md={8} lg={8}>
            <div className="shadow-md bg-white flex items-center justify-between rounded-md h-28 p-2">
              <div className="flex gap-2 items-center">
                <Avatar
                  size={48}
                  icon={<UserCircle width={48} height={48} />}
                />
                <div className="text-base">
                  <div>
                    {loading ? (
                      <Skeleton.Button className="h-6 w-40" active />
                    ) : (
                      <>{customerInfo.fullName}</>
                    )}
                  </div>
                  <div className="text-sm">
                    {loading ? (
                      <Skeleton.Button className="h-6 w-40 pt-2 " active />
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
              <Tooltip title="Edit">
                <Button
                  className="flex items-center justify-center mb-16"
                  type="text"
                  onClick={() => setEditUserPopUp(true)}
                  icon={<PencilIcon width={20} height={20} />}
                ></Button>
              </Tooltip>
            </div>
          </Col>
          <Col xs={24} sm={8} md={8} lg={8}>
            <div className="shadow-md bg-white rounded-md h-28 p-2">
              <Statistic
                loading={loading}
                title="Contact Info"
                valueStyle={{
                  fontSize: "14px",
                  display: "flex",
                  alignItems: "center",
                }}
                formatter={(value: any) => <>{value}</>}
                value={customerInfo.phoneNumber}
                prefix={<PhoneIcon width={16} height={16} />}
              />
              {customerInfo?.addressInfo &&
                Object.keys(customerInfo?.addressInfo).length > 0 && (
                  <Statistic
                    loading={loading}
                    title=""
                    valueStyle={{
                      fontSize: "14px",
                      display: "flex",
                      alignItems: "center",
                    }}
                    formatter={(value: any) => <>{value}</>}
                    value={`${customerInfo?.addressInfo?.area}, ${customerInfo?.addressInfo?.city}, ${customerInfo?.addressInfo?.state}, ${customerInfo?.addressInfo?.country} - ${customerInfo?.addressInfo?.pincode}`}
                    prefix={<HomeIcon width={16} height={16} />}
                  />
                )}
            </div>
          </Col>
          <Col xs={24} sm={8} md={8} lg={8}>
            <div className="shadow-md bg-white flex items-center rounded-md h-28 p-2">
              <div className="flex flex-col gap-2">
                <Statistic
                  loading={loading}
                  title="Due Amount"
                  value={statistics.dueAmount}
                />
              </div>
            </div>
          </Col>
        </Row>
        <div className="shadow-md bg-white rounded-md p-2">
          <div className="text-base font-semibold my-2">Due Orders</div>
          <CustomerOrders customerInfo={customerInfo} />
        </div>
      </div>
    </>
  );
};

export default CustomerDashboard;
