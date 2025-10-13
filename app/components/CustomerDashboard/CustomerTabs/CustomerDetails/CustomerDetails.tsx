import { lazy, Suspense, useEffect, useState } from "react";
import {
  Button,
  Card,
  Col,
  message,
  Row,
  Select,
  Spin,
  Statistic,
  Tooltip,
} from "antd";
import { HomeIcon, MailIcon, PhoneIcon } from "@heroicons/react/outline";

import ArrogantIcon from "../../../../public/images/arrogant.svg";
import GreedyIcon from "../../../../public/images/greedy.svg";
import HappyIcon from "../../../../public/images/happy.svg";
import RichIcon from "../../../../public/images/rich.svg";

import patientDepositService from "../../../../services/patientDeposit.service";
import loyaltyPointsService from "../../../../services/loyaltyPoints.service";
import ordersService from "../../../../services/orders.service";
import usersService from "../../../../services/users.service";
import iamService from "../../../../services/iam.service";
import { PREFERENCE_TYPES } from "../../../../constants";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { setActiveCustomer } from "../../../../redux/slices/customer";
import { AppDispatch, RootState } from "../../../../redux/store";

import "antd/dist/antd.css";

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

const { Option } = Select;

const CustomerDetails = (props: any) => {
  const { loading, setLoading, customerInfo, customerRights } = props;
  const dispatch: AppDispatch = useAppDispatch();
  const [loyaltyPoints, setLoyaltyPoints] = useState<any>({});
  const [activeIcons, setActiveIcons] = useState<string[]>([]); // selected icons
  const [savedIcons, setSavedIcons] = useState<string[]>([]); // icons saved in DB

  const [familyMembers, setFamilyMembers] = useState<any[]>([]);
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  const [pieData, setPieData] = useState<any>({
    data: [{ key: "1", type: "Orders", value: 1 }],
    angleField: "value",
    height: 200,
    width: 200,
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
     statistic: {
      title: {
        offsetY: -4,
        customHtml: () => "Total Orders",
        style: { fontSize: 14, }
      },
      content: {
        offsetY: 4,
        style: { fontWeight: 600, fontSize: 18 },
      },
    },
  });

  const getLoyaltyPointsByMobileNo = async (schema: any, isActive: boolean) => {
    try {
      const objLoyaltyPoints =
        await loyaltyPointsService.getLoyaltyPointsByMobileNo(schema);
      const dataCharts: any = await ordersService.getOrdersCharts({
        prismUHID: customerInfo?.appUserDisplayId,
      });
      setPieData((prevData: any) => ({ ...prevData, data: dataCharts }));
      const depositBalance =
        await patientDepositService.getPatientDepositByAppUserDisplayId(
          customerInfo?.appUserDisplayId
        );
      let totalAmount: string = "0";
      if (depositBalance.data.singlePatientDepositData) {
        totalAmount = Number(
          parseFloat(
            depositBalance.data.singlePatientDepositData.totalBalance
          ) / 100
        ).toFixed(2);
      }
      const faimlyMembers = await iamService.getFamilyTags(
        customerInfo.medexUID
      );
      setFamilyMembers(faimlyMembers?.data?.familyTag?.family || []);
      setSavedIcons(
        customerInfo?.appUserInfo?.fdeFeedback.map((item: any) => item.id)
      );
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

  async function handleFDEFeedback() {
    try {
      if (activeIcons.length === 0) return;
      // save to DB
      const iconsToSave = [...new Set([...savedIcons, ...activeIcons])];
      setLoading(true);
      let payload: any = {
        ...customerInfo,
        appUserInfo: {
          ...customerInfo.appUserInfo,
          fdeFeedback: iconsToSave.map((item: any) => ({
            id: item,
            title: item,
            isChecked: true,
          })),
        },
      };
      const result: any = await usersService.addUser(payload);
      if (result) {
        message.success("Feedback Saved successfully!", 2);
        let result: any = await usersService.getMedexUser(customerInfo?.medexUID);
        dispatch(setActiveCustomer(result));
        setSavedIcons(activeIcons);
        setActiveIcons([]);
      }
    } catch (error) {
      message.error(`Something went wrong. Try again.`, 2);
    } finally {
      setLoading(false);
    }
  }

  const isIconActive = (key: string) => activeIcons.includes(key) || savedIcons.includes(key);

  const handleIconClick = (key: string) => {
    if (activeIcons.includes(key)) {
      // Remove from activeIcons
      setActiveIcons((prev) => prev.filter((k) => k !== key));
    } else if (savedIcons.includes(key)) {
      // Remove from savedIcons (uncheck previously saved)
      setSavedIcons((prev) => prev.filter((k) => k !== key));
      // setActiveIcons((prev) => [...prev, key]);
    } else {
      setActiveIcons((prev) => [...prev, key]);
    }
  };

  console.log(activeIcons);

  return (
    <div className="mt-4">
      <Row gutter={16} className="h-full">
        <Col span={16} className="h-full">
          <Card bodyStyle={{ padding: "8px" }} title="General Info" bordered className="h-full mb-4">
            <div className="overflow-x-auto grid lg:grid-cols-2 md:grid-cols-1 sm:grid-cols-1 gap-4 h-full">
              <div>
                <h3 className="text-lg font-semibold mb-2">Orders Info</h3>
                <Suspense fallback={<Spin />}>
                  {loading ? (
                    <></>
                  ) : (
                    <LazyPieChart {...pieData} loading={loading} />
                  )}
                </Suspense>
              </div>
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
                  prefix={"₹"}
                  value={
                    loyaltyPoints?.depositAmt ? loyaltyPoints?.depositAmt : 0
                  }
                />
              </div>
            </div>
          </Card>
          {customerInfo?.employerInfo?.employerName?.length > 0 && (
            <Card title="Sponsor Info" bodyStyle={{ padding: "8px" }}>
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
        <Col span={8} style={{ height: "100%" }}>
          <Card
            title="Contact Info"
            bordered
            className="mb-2"
            bodyStyle={{ padding: "8px" }}
            style={{ height: "33.3%" }}
          >
            <div
              className="flex flex-col gap-2 overflow-x-auto scrollbar-hide"
              style={{ flex: 1 }}
            >
              <Statistic
                title="Contact Details"
                prefix={<PhoneIcon width={16} height={16} />}
                valueStyle={{
                  fontSize: "16px",
                  display: "flex",
                  alignItems: "center",
                }}
                formatter={(value: any) => <>{value}</>}
                value={customerInfo?.appUserInfo?.mobileNumber.toString()}
              />
              <Statistic
                title=""
                prefix={<MailIcon width={16} height={16} />}
                valueStyle={{
                  fontSize: "16px",
                  display: "flex",
                  alignItems: "center",
                }}
                value={customerInfo?.appUserInfo?.email}
              />
              <Statistic
                title=""
                prefix={<HomeIcon width={16} height={16} />}
                valueStyle={{
                  fontSize: "16px",
                  display: "flex",
                  alignItems: "center",
                }}
                value={customerInfo?.appUserInfo?.temporaryAddress?.address.replaceAll(
                  "null",
                  ""
                )}
              />
            </div>
          </Card>
          <Card
            title="Family Info"
            bordered
            className="mb-2"
            bodyStyle={{ padding: "8px" }}
            style={{ height: "33.3%" }}
          >
            <div className="mb-2 w-[100%]">
              <label htmlFor="familyMembers">Family Members</label>
              <Select
                id="familyMembers"
                className="w-full"
                placeholder="View Family Members"
              >
                {familyMembers.map((item: any) => (
                  <Option key={item.medexUID} value={item.medexUID}>
                    <div className="flex flex-col gap-1">
                      <span className="text-base font-semibold">
                        {item.fullName}
                      </span>
                      <span className="text-md font-normal italic">
                        {item.relation}
                      </span>
                    </div>
                  </Option>
                ))}
              </Select>
            </div>
          </Card>
          <Card
            title="Customer Feedback"
            bordered
            bodyStyle={{ padding: "12px" }}
          >
            <div className="flex flex-wrap gap-4 justify-start items-center">
              {icons.map(
                ({
                  key,
                  label,
                  icon,
                  bgColor,
                  selectedBgColor,
                  iconColor,
                  selectedColor,
                }) => {
                  const isActive = isIconActive(key);
                  return (
                    <Tooltip title={label} key={key}>
                      <Button
                        type="text"
                        disabled={
                          !customerRights?.config?.isCustomerFeedbackEnable
                        }
                        onClick={() => handleIconClick(key)}
                        className={`cursor-pointer h-max p-2 transition-all duration-200 rounded-full flex items-center justify-center`}
                        style={{
                          
                          backgroundColor: isActive
                            ? selectedBgColor || "#f0f0f0"
                            : bgColor || "#f0f0f0",
                          fill: isActive
                            ? selectedColor || "#0081a0"
                            : iconColor || "#000",
                        }}
                      >
                        {icon}
                      </Button>
                    </Tooltip>
                  );
                }
              )}

              {/* Submit button only if at least one icon is active */}
              {(activeIcons.length > 0) && (
                <Button
                  className="rounded-md bg-blue-50 border-blue-500 font-semibold w-max text-blue-500"
                  onClick={() => handleFDEFeedback()}
                >
                  Submit
                </Button>
              )}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CustomerDetails;
