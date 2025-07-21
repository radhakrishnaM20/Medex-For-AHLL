import { Descriptions, Empty, List, Typography } from "antd";
import { PaperClipIcon } from "@heroicons/react/outline";

import "antd/dist/antd.css";

const BillSponsorInfo = ({ sponsorInfo }: any) => {
  function renderSupportingDocs() {
    return (
      <>
        {sponsorInfo?.documents?.length > 0 ? (
          <List
            className="w-full"
            itemLayout="horizontal"
            dataSource={sponsorInfo?.documents}
            renderItem={(doc: any) => (
              <List.Item
                actions={[
                  <a
                    href={doc?.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-500"
                  >
                    Open
                  </a>,
                ]}
              >
                <List.Item.Meta
                  className="w-max"
                  avatar={
                    <PaperClipIcon
                      className="h-5 w-5 text-gray-400"
                      aria-hidden="true"
                    />
                  }
                  title={<span>{doc?.name}</span>}
                />
              </List.Item>
            )}
          />
        ) : (
          <Empty
            description={
              <span className="text-sm text-gray-900">
                No Documents Available
              </span>
            }
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        )}
      </>
    );
  }

  return (
    <>
      <Descriptions layout="vertical">
        <Descriptions.Item
          className="text-gray-700 font-semibold"
          label="Sponsor Name"
        >
          {sponsorInfo?.employerName || "--"}
        </Descriptions.Item>
        <Descriptions.Item
          className="text-gray-700 font-semibold"
          label="Customer Identification Number"
        >
          {sponsorInfo?.employeeId || "--"}
        </Descriptions.Item>
        <Descriptions.Item
          className="text-gray-700 font-semibold"
          label="Supporting Documents"
        >
          {renderSupportingDocs()}
        </Descriptions.Item>
      </Descriptions>
    </>
  );
};

export default BillSponsorInfo;
