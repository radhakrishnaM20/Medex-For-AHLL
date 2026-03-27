import { Descriptions, Divider, Drawer, List, Typography } from "antd";
import { PaperClipIcon } from "@heroicons/react/outline";
import moment from "moment";
import Link from "next/link";

import "antd/dist/antd.css";

export default function AgreementSlider({
  apiData,
  show,
  setShow,
  agreementData,
}: any) {
  const { Text } = Typography;
  
  console.log(agreementData,"agreementDataagreementData");

  return (
    <Drawer
      width={520}
      open={show}
      destroyOnClose
      onClose={() => setShow(false)}
      title={agreementData?.agreementName}
    >
      <>
        <Descriptions
          title="Agreement Details"
          bordered
          column={1}
          size="middle"
        >
          <Descriptions.Item label="Employer Name">
            {apiData?.employerInfo?.employerName || "-"}
          </Descriptions.Item>

          <Descriptions.Item label="Sponsorship Percentage">
            {agreementData?.sponsershipPercentage
              ? `${agreementData?.sponsershipPercentage}%`
              : agreementData?.sponsorshipPercent ? `${agreementData?.sponsorshipPercent}%` : "-"}
          </Descriptions.Item>

          <Descriptions.Item label="Effective From">
            {agreementData?.effectiveFrom
              ? moment.unix(agreementData?.effectiveFrom).format("MM/DD/YYYY")
              : "-"}
          </Descriptions.Item>

          <Descriptions.Item label="Effective To">
            {agreementData?.effectiveTo
              ? moment.unix(agreementData?.effectiveTo).format("MM/DD/YYYY")
              : "-"}
          </Descriptions.Item>

          <Descriptions.Item label="Active">
            {agreementData?.isActive === true ? "Yes" : "No"}
          </Descriptions.Item>

          <Descriptions.Item label="Is Retail Billing">
            {agreementData?.isRetailBillApplied === true ? "Yes" : "No"}
          </Descriptions.Item>

          <Descriptions.Item label="Rate Card(s)">
            {agreementData?.rateCards?.length
              ? agreementData?.rateCards
                  .map((r: any) => r.rateCardName)
                  .join(", ")
              : "N/A"}
          </Descriptions.Item>

          <Descriptions.Item label="Cons. Rate Card(s)">
            {agreementData?.cntRateCards?.length
              ? agreementData?.cntRateCards
                  .map((r: any) => r.doctorRateCardName)
                  .join(", ")
              : "N/A"}
          </Descriptions.Item>
        </Descriptions>

        <Divider />

        {/* Documents List */}
        <Descriptions title="Documents" />
        {agreementData?.supportingDocuments?.length ? (
          <List
            dataSource={agreementData?.supportingDocuments}
            renderItem={(doc: any) => (
              <List.Item>
                <PaperClipIcon width={20} height={20} style={{ marginRight: 8 }} />
                <Link href={doc.url} target="_blank">
                  {doc.title}
                </Link>
              </List.Item>
            )}
          />
        ) : (
          <Text type="secondary">No documents available.</Text>
        )}

        <Divider />

        {/* Instructions For Billing */}
        <Descriptions title="Instructions For Billing" />
        {agreementData?.instructionsForBilling?.length ? (
          <List
            itemLayout="vertical"
            dataSource={agreementData?.instructionsForBilling}
            renderItem={(ins: any) => (
              <List.Item>
                <List.Item.Meta
                  title={
                    <>
                      Title: <Text type="secondary">{ins.title}</Text>
                    </>
                  }
                  description={
                    <>
                      Req:{" "}
                      {ins.isDocumentRequired === true ? (
                        <Text type="secondary">Yes</Text>
                      ) : (
                        <Text type="secondary">No</Text>
                      )}
                    </>
                  }
                />
              </List.Item>
            )}
          />
        ) : (
          <Text type="secondary">No instructions available.</Text>
        )}
      </>
    </Drawer>
  );
}
