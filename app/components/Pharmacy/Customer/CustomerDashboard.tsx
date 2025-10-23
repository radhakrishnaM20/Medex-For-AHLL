import { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import { Avatar, Button, Card, Col, Row, Skeleton, Statistic } from "antd";
import { HomeIcon, PhoneIcon } from "@heroicons/react/outline";
import { PencilAltIcon, UserCircleIcon } from "@heroicons/react/solid";

import PharmacyOrdersService from "../../../services/pharmacyOrders.service";
import { getDetailedAgeFromEpoch } from "../../../utilities/commons";
import AddCustomer from "../Create/CustomerData/AddCustomer";
import CustomerOrders from "./CustomerOrders/CustomerOrders";
import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";

import "antd/dist/antd.css";

const CustomerDashboard = () => {
  const pharmacyOrdersService = new PharmacyOrdersService();
  // state variables
  const { customerInfo } = useAppSelector((state: RootState) => state.pharmacyOrders);
  // component variables
  const router: NextRouter = useRouter();
  const [loading, setLoading] = useState<boolean>(true);
  const [editUserPopUp, setEditUserPopUp] = useState<boolean>(false);
  const [statistics, setStatistics] = useState<any>({
    ordersList: {},
    dueAmount: 0,
    amountPaid: 0,
  });

  // side-effects
  useEffect(() => {
    if (customerInfo && Object.keys(customerInfo).length > 0) {
      setLoading(true);
      getCustomerStatistics();
    }
  }, [customerInfo]);

  async function getCustomerStatistics() {
    let result: any = await pharmacyOrdersService.getCustomerOrderStatistics(
      customerInfo?.appUserDisplayId
    );
    setStatistics((prevState: any) => ({
      ...prevState,
      dueAmount: result.amountDue,
      amountPaid: result.amountPaid,
    }));
    setTimeout(() => setLoading(false), 500);
  }

  function routeToCreateOrderPage() {
    router.push(`/pharmacy/orders/create?customer=${customerInfo?.appUserDisplayId}`)
  }

  return (
    <>
      <AddCustomer
        phoneNumber={customerInfo?.phoneNumber || customerInfo?.appUserInfo?.mobileNumber}
        customerInfo={customerInfo}
        mode={"edit"}
        showUserModal={editUserPopUp}
        setShowUserModal={setEditUserPopUp}
      />
      <div className="p-2 w-full flex flex-col gap-1">
        <Row gutter={16}>
          <Col xs={24} sm={8} md={8} lg={8}>
          <Card bodyStyle={{ padding: "8px", height: "100px", display: "flex", alignItems:"center" }} className="rounded-md shadow-md">
            <div className="flex items-center justify-between w-full rounded-md">
              <div className="flex gap-2 items-center">
                <Avatar
                  size={48}
                  className="bg-white"
                  icon={<UserCircleIcon color="#000" width={48} height={48} />}
                />
                <div className="text-base">
                  <div>
                    {loading ? (
                      <Skeleton.Button className="h-6 w-40" active />
                    ) : (
                      <>{customerInfo.fullName || customerInfo?.appUserInfo?.fullName}</>
                    )}
                  </div>
                  <div className="text-sm">
                    {loading ? (
                      <Skeleton.Button className="h-6 w-40 pt-2 " active />
                    ) : (
                      <>
                        {customerInfo?.userInfo?.gender || customerInfo?.appUserInfo?.gender} |{" "}
                        {getDetailedAgeFromEpoch(customerInfo?.appUserInfo?.dobInEpoch) ? getDetailedAgeFromEpoch(customerInfo?.appUserInfo?.dobInEpoch) : "0"}
                      </>
                    )}
                  </div>
                </div>
              </div>
              { customerInfo?.userType === "pharmacy" && <Button className="flex justify-center items-center" onClick={() => setEditUserPopUp(true)} type="text" icon={<PencilAltIcon width={24} height={24} />}></Button>}
            </div>
          </Card>
          </Col>
          <Col xs={24} sm={8} md={8} lg={8}>
            <Card bodyStyle={{ padding: "8px", height: "100px" }} className="rounded-md shadow-md">
              <div className="">
                <Statistic
                  loading={loading}
                  title="Contact Info"
                  valueStyle={{
                    fontSize: "14px",
                    display: "flex",
                    alignItems: "center",
                  }}
                  formatter={(value: any) => <>{value}</>}
                  value={customerInfo?.phoneNumber || customerInfo?.appUserInfo?.mobileNumber}
                  prefix={<PhoneIcon width={16} height={16} />}
                />
                {customerInfo?.appUserInfo?.temporaryAddress?.address && (
                    <Statistic
                      loading={loading}
                      title=""
                      valueStyle={{
                        fontSize: "14px",
                        display: "flex",
                        alignItems: "center",
                      }}
                      formatter={(value: any) => <>{value}</>}
                      value={`${customerInfo?.appUserInfo?.temporaryAddress?.address === "undefined" ? "--" : customerInfo?.appUserInfo?.temporaryAddress?.address}`}
                      prefix={<HomeIcon width={16} height={16} />}
                    />
                  )}
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={8} md={8} lg={8}>
          <Card bodyStyle={{ padding: "8px", height: "100px" }} className="rounded-md shadow-md">
            <div className="flex items-center rounded-md">
              <div className="flex flex-col gap-2">
                <Statistic
                  loading={loading}
                  prefix={"₹"}
                  precision={2}
                  title="Due Amount"
                  value={statistics.dueAmount}
                />
              </div>
            </div>
          </Card>
          </Col>
        </Row>
        <div className="bg-white rounded-md p-2">
          <div className="flex justify-between items-center py-1">
          <div className="text-base font-semibold mb-2">Due Orders</div>
          <Button onClick={() => routeToCreateOrderPage()} className="rounded-md text-white bg-green-500 border-green-500 font-semibold" style={{height: "36px" }}>Create New Bill To Customer</Button>
          </div>
          <CustomerOrders customerInfo={customerInfo} type="Due" />
        </div>
        <div className="bg-white rounded-md p-2">
          <div className="text-base font-semibold mb-2">Closed/ Cancelled Orders</div>
          <CustomerOrders customerInfo={customerInfo} type="Non-Due" />
        </div>
      </div>
    </>
  );
};

export default CustomerDashboard;
