import { NextRouter, useRouter } from "next/router";
import { Button, Card, Col, Descriptions, Row, Skeleton, Tag } from "antd";

import CrownIcon from "../../../../public/images/crown.svg";
import MLCIcon from "../../../../public/images/mlc.svg";

import { dateNew } from "../../ReUsableFunctions";
import { dobInEpochToAge } from "../../../../utilities/commons";

const CustomerInfo = (props: any) => {
  const router: NextRouter = useRouter();
  const { loading, activeOrder } = props;

  return (
    <div className="customer-info px-4">
      <Row gutter={[16, 16]} justify="start">
        <Col span={16} sm={24} md={24} lg={16} xl={16}>
          <Card
            style={{ height: "100%" }}
            className="bg-cyan-50 border-cyan-50 shadow-md"
          >
            <Descriptions
              title="Customer Info"
              column={{ xs: 1, sm: 2, md: 2, lg: 2, xl: 2, xxl: 4 }}
            >
              <Descriptions.Item label="Name">
                {loading ? (
                  <Skeleton.Input active className="h-6" />
                ) : (
                  activeOrder?.customerInfo?.fullName
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Age | Gender">
                {loading ? (
                  <>
                    <Skeleton.Button active className="h-6" /> &nbsp;|&nbsp;{" "}
                    <Skeleton.Button active className="h-6" />
                  </>
                ) : (
                  <>
                    {dobInEpochToAge(
                      dateNew(
                        activeOrder?.customerInfo?.appUserInfo?.dobInEpoch
                      )
                    )}{" "}
                    | {activeOrder?.customerInfo?.appUserInfo?.gender}
                  </>
                )}
              </Descriptions.Item>
              <Descriptions.Item className="pb-0" label="Customer Id">
                <Button
                  type="link"
                  onClick={() =>
                    router.push(
                      `/customer/${activeOrder?.customerInfo?.medexUID}`
                    )
                  }
                  className="flex p-0 items-start underline"
                >
                  {loading ? (
                    <Skeleton.Input active className="h-6" />
                  ) : (
                    activeOrder?.customerInfo?.appUserDisplayId
                  )}
                </Button>
              </Descriptions.Item>
              <Descriptions.Item label="Customer Type">
                {loading ? (
                  <Skeleton.Input active className="h-6" />
                ) : (
                  <>
                    {activeOrder?.customerInfo?.appUserInfo
                      ?.identificationDetails?.isCustomerVip ? (
                      <div className="self-start">
                        <Tag
                          color="gold"
                          className="font-semibold flex items-center gap-2"
                          icon={<CrownIcon width={16} height={16} />}
                        >
                          VIP
                        </Tag>
                      </div>
                    ) : (
                      <Tag
                        color="green"
                        className="font-semibold flex items-center gap-2"
                      >
                        Domestic
                      </Tag>
                    )}
                    {activeOrder?.customerInfo?.appUserInfo
                      ?.identificationDetails?.isCustomerMlc && (
                      <div className="self-start">
                        <Tag
                          color="purple"
                          className="font-semibold flex items-center gap-2"
                          icon={
                            <MLCIcon fill={"#531dab"} width={16} height={16} />
                          }
                        >
                          MLC
                        </Tag>
                      </div>
                    )}
                  </>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Mobile Number">
                {loading ? (
                  <Skeleton.Input active className="h-6" />
                ) : (
                  activeOrder?.customerInfo?.phone
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Email Id">
                {loading ? (
                  <Skeleton.Input active className="h-6" />
                ) : (
                  activeOrder?.customerInfo?.email
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Address">
                {loading ? (
                  <Skeleton.Input active className="h-6" />
                ) : (
                  activeOrder?.customerInfo?.address
                )}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col span={8} sm={24} md={24} lg={8} xl={8}>
          <Card
            style={{ height: "100%" }}
            className="bg-cyan-50 border-cyan-50 shadow-md"
          >
            <Descriptions
              title="Sponsor Info"
              column={{ xs: 1, sm: 1, md: 1, lg: 1, xl: 1, xxl: 2 }}
            >
              <Descriptions.Item label="Name">
                {loading ? (
                  <Skeleton.Input active className="h-6" />
                ) : (
                  activeOrder?.employerInfo?.employerName
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Customer Identification Number">
                {loading ? (
                  <Skeleton.Button active className="h-6" />
                ) : (
                  activeOrder?.employerInfo?.employeeId
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Supporting Documents">
                {loading ? (
                  <Skeleton.Input active className="h-6" />
                ) : (
                  <>
                    {activeOrder?.employerInfo?.documents.length > 0
                      ? ""
                      : "No Documents Available"}
                  </>
                )}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CustomerInfo;
