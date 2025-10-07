import { lazy, Suspense, useEffect, useState } from "react";
import { Button, Card, Col, Row, Select, Spin, Statistic, Tooltip } from "antd";
import { HomeIcon, MailIcon, PhoneIcon } from "@heroicons/react/outline";

import RichIcon from "../../../../public/images/rich.svg";
import HappyIcon from "../../../../public/images/happy.svg";
import GreedyIcon from "../../../../public/images/greedy.svg";
import ArrogantIcon from "../../../../public/images/arrogant.svg";

import { RootState } from "../../../../redux/store";
import { PREFERENCE_TYPES } from "../../../../constants";
import { useAppSelector } from "../../../../redux/hooks";
import ordersService from "../../../../services/orders.service";
import loyaltyPointsService from "../../../../services/loyaltyPoints.service";
import patientDepositService from "../../../../services/patientDeposit.service";

const LazyPieChart = lazy(() =>
  import("@ant-design/charts").then((module) => ({ default: module.Pie }))
);

const icons: any[] = [
  {
    key: "greedy",
    label: "Greedy",
    icon: <GreedyIcon width={36} height={36} />,
  },
  {
    key: "arrogant",
    label: "Arrogant",
    icon: <ArrogantIcon width={36} height={36} />,
  },
  { key: "rich", label: "Rich", icon: <RichIcon width={36} height={36} /> },
  { key: "happy", label: "Happy", icon: <HappyIcon width={36} height={36} /> },
];

const CustomerDetails = (props: any) => {
  const { loading, customerInfo } = props;
  const [loyaltyPoints, setLoyaltyPoints] = useState<any>({});
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  const [pieData, setPieData] = useState<any>({
    data: [{ key: "1", type: "Orders", value: 1 }],
    angleField: "value",
    height: 400,
    width: 400,
    colorField: "type",
    label: {
      text: "value",
      style: {
        fontWeight: "bold",
      },
    },
    innerRadius: 0.6,
    legend: {
      color: {
        title: false,
        position: "bottom",
        rowPadding: 5,
      },
    },
    annotations: [
      {
        type: "text",
        style: {
          text: "Orders",
          x: "50%",
          y: "50%",
          textAlign: "center",
          fontSize: 40,
          fontStyle: "bold",
        },
      },
    ],
  });
  const handleClick = (iconKey: string) => {
    setSelectedIcon(iconKey === selectedIcon ? null : iconKey); // Toggle selection
  };

  const getLoyaltyPointsByMobileNo = async (schema: any, isActive: boolean) => {
    try {
      const objLoyaltyPoints =
        await loyaltyPointsService.getLoyaltyPointsByMobileNo(schema);
      // const dataCharts: any = await ordersService.getCustomerOrderInfo({
      //   phoneNumber: customerInfo?.appUserInfo?.mobileNumber,
      // });
      // setPieData((prevData: any) => ({ ...prevData, data: dataCharts }));
      const depositBalance =
        await patientDepositService.getPatientDepositByAppUserDisplayId(
          customerInfo?.appUserDisplayId
        );
      let totalAmount = Number(
        parseFloat(depositBalance.data.singlePatientDepositData.totalBalance) /
          100
      ).toFixed(2);
      setLoyaltyPoints({
        ...loyaltyPoints,
        isActive: isActive,
        storeCode: schema?.StoreCode,
        businessUnit: schema?.BusinessUnit,
        depositAmt: totalAmount,
        loyaltyPoints:
          objLoyaltyPoints?.data?.customerLoyalty?.CustomerData
            ?.AvailableCredits,
        tier: objLoyaltyPoints?.data?.customerLoyalty?.CustomerData?.Tier,
      });
    } catch (err) {
      console.error(err);
    }
  };

  async function getLoyaltyPoints() {
    const oneApolloConfig = getScopes?.filter(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.ONE_APOLLO_CONFIG
    );
    // console.log(oneApolloConfig, "oneApolloConfigoneApolloConfig");

    if (oneApolloConfig?.[0]?.preferenceInfo?.isActive) {
      // alert('Hello...!!!');
      if (
        customerInfo?.appUserInfo?.mobileNumber !== undefined &&
        customerInfo?.appUserInfo?.mobileNumber !== null &&
        customerInfo?.appUserInfo?.mobileNumber !== ""
      ) {
        let schema = {
          MobileNumber: customerInfo?.appUserInfo?.mobileNumber,
          BusinessUnit: oneApolloConfig?.[0]?.preferenceInfo?.oneApolloBU,
          StoreCode: oneApolloConfig?.[0]?.preferenceInfo?.oneApolloStoreCode,
        };
        await getLoyaltyPointsByMobileNo(
          schema,
          oneApolloConfig?.[0]?.preferenceInfo?.isActive
        );
      }
    }
  }

  useEffect(() => {
    if (
      Object.keys(getScopes).length > 0 &&
      Object.keys(customerInfo).length > 0
    ) {
      getLoyaltyPoints();
    }
  }, [customerInfo]);

  return (
    <div className="mt-4">
      <Row gutter={16} className="h-full">
        <Col span={17} className="h-full">
          <Card title="General Info" bordered className="h-full mb-4">
            <div className="overflow-x-auto grid lg:grid-cols-2 md:grid-cols-1 sm:grid-cols-1 gap-4 h-full">
              <Suspense fallback={<Spin />}>
                { loading ? <></> : <LazyPieChart {...pieData} loading={loading} />}
              </Suspense>
              <div className="ml-4 flex flex-col gap-4">
                <Statistic
                  title="Loyalty Points"
                  value={
                    loyaltyPoints?.loyaltyPoints
                      ? `${loyaltyPoints?.loyaltyPoints} (${loyaltyPoints?.tier})`
                      : 0
                  }
                />
                <Statistic
                  title="Deposit Balance"
                  value={
                    loyaltyPoints?.depositAmt ? loyaltyPoints?.depositAmt : 0
                  }
                />
              </div>
            </div>
          </Card>
          {customerInfo?.employerInfo?.employerName.length > 0 && (
            <Card title="Sponsor Info">
              <div className="p-2 grid lg:grid-cols-2 md:grid-cols-1 sm:grid-cols-1 gap-4">
                <Statistic
                  title="Sponsor Name/ TPA Details"
                  valueStyle={{ fontSize: "16px" }}
                  value={customerInfo?.employerInfo?.employerName}
                />
                <Statistic
                  title="Employee Id"
                  formatter={(value: any) => <>{value}</>}
                  valueStyle={{ fontSize: "16px" }}
                  value={customerInfo?.employerInfo?.employeeId}
                />
              </div>
            </Card>
          )}
        </Col>
        <Col span={7} style={{ height: "100%" }}>
          <Card
            title="Contact Info"
            bordered
            className="mb-4"
            style={{ height: "33.3%" }}
          >
            <div
              className="flex flex-col gap-2 overflow-x-auto scrollbar-hide"
              style={{ flex: 1 }}
            >
              <Statistic
                title="Contact Details"
                prefix={<PhoneIcon width={16} height={16} />}
                valueStyle={{ fontSize: "16px", display: "flex", alignItems: "center" }}
                formatter={(value: any) => <>{value}</>}
                value={customerInfo?.appUserInfo?.mobileNumber.toString()}
              />
              <Statistic
                title=""
                prefix={<MailIcon width={16} height={16} />}
                valueStyle={{ fontSize: "16px", display: "flex", alignItems: "center" }}
                value={customerInfo?.appUserInfo?.email}
              />
              <Statistic
                title=""
                prefix={<HomeIcon width={16} height={16} />}
                valueStyle={{ fontSize: "16px", display: "flex", alignItems: "center" }}
                value={customerInfo?.appUserInfo?.temporaryAddress?.address}
              />
            </div>
          </Card>
          <Card
            title="Family Info"
            bordered
            className="mb-4"
            style={{ height: "33.3%" }}
          >
            <div className="mb-2 w-[100%]">
              <label htmlFor="familyMembers">Family Members</label>
              <Select
                id="familyMembers"
                className="w-full"
                placeholder="Select Family Members"
              />
            </div>
          </Card>
          <Card title="Customer Feedback" bordered style={{ height: "33.3%" }}>
            <div className="flex justify-around overflow-x-auto scrollbar-hide my-3 py-2">
              {icons.map(({ key, label, icon }) => (
                <Tooltip title={label}>
                  <Button
                    key={key}
                    type="link"
                    onClick={() => handleClick(key)}
                    className="cursor-pointer"
                  >
                    {icon}
                  </Button>
                </Tooltip>
              ))}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CustomerDetails;
