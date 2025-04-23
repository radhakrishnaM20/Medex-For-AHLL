import { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import { Avatar, Button, Col, Row, Skeleton, Statistic, Tooltip } from "antd";
import { HomeIcon, PhoneIcon } from "@heroicons/react/outline";
import { PencilAltIcon, PencilIcon, UserCircleIcon } from "@heroicons/react/solid";

import PharmacyOrdersService from "../../../services/pharmacyOrders.service";
import AddCustomer from "../Create/CustomerData/AddCustomer";
import CustomerOrders from "./CustomerOrders/CustomerOrders";
import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";

import "antd/dist/antd.css";

const CustomerDashboard = () => {
  const router: NextRouter = useRouter();
  const pharmacyOrdersService = new PharmacyOrdersService();
  // state variables
  const { customerInfo } = useAppSelector((state: RootState) => state.pharmacyOrders);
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
    if (customerInfo && Object.keys(customerInfo).length > 0) {
      setLoading(true);
      getCustomerStatistics();
    }
  }, [customerInfo]);

  async function getCustomerStatistics() {
    let result: any = await pharmacyOrdersService.getCustomerOrderStatistics(
      customerInfo.phoneNumber || customerInfo.appUserInfo.mobileNumber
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
        phoneNumber={customerInfo?.phoneNumber || customerInfo?.appUserInfo?.mobileNumber}
        customerInfo={customerInfo}
        mode={"edit"}
        showUserModal={editUserPopUp}
        setShowUserModal={setEditUserPopUp}
      />
      <div className="bg-background p-4 w-full flex flex-col gap-4">
        <Row gutter={16}>
          <Col xs={24} sm={8} md={8} lg={8}>
            <div className="shadow-md bg-white flex items-center justify-between rounded-md h-28 p-2">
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
                        {customerInfo?.userInfo?.dateOfBirth
                          ? customerInfo?.userInfo?.dateOfBirth
                          : (customerInfo?.appUserInfo?.dob && customerInfo?.appUserInfo?.dob !== "Invalid Date" ? customerInfo?.appUserInfo?.dob : "---")}
                      </>
                    )}
                  </div>
                </div>
              </div>
              { !router.query.prismUHID && <Button className="flex justify-center items-center" onClick={() => setEditUserPopUp(true)} type="text" icon={<PencilAltIcon width={24} height={24} />}></Button>}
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
          </Col>
          <Col xs={24} sm={8} md={8} lg={8}>
            <div className="shadow-md bg-white flex items-center rounded-md h-28 p-2">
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
          </Col>
        </Row>
        <div className="shadow-md bg-white rounded-md p-2">
          <div className="text-base font-semibold my-2">Due Orders</div>
          <CustomerOrders customerInfo={customerInfo} type="Due" />
        </div>
        <div className="shadow-md bg-white rounded-md p-2">
          <div className="text-base font-semibold my-2">Closed/ Cancelled Orders</div>
          <CustomerOrders customerInfo={customerInfo} type="Non-Due" />
        </div>
      </div>
    </>
  );
};

export default CustomerDashboard;
