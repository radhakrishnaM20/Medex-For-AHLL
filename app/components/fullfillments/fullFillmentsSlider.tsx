import { Descriptions, Drawer } from "antd";
import StatusTimeline from "../dailogModals/status-timeline";

export default function FullfillmentSlider({
  show,
  setShow,
  selectedTrackingItem,
  statusesArray,
}: any) {
  return (
    <Drawer
      title="Fulfillment Tracker"
      open={show}
      width={600}
      headerStyle={{ background: "oklch(97% 0.014 254.604)", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)" }}
      onClose={() => setShow(false)}
      destroyOnClose={true}
      bodyStyle={{ padding: "8px" }}
    >
      <Descriptions layout="vertical" bordered className="mb-4">
        <Descriptions.Item label="Item Name" contentStyle={{ fontWeight: "600" }}>
          {selectedTrackingItem?.itemInfo?.itemName ||
            selectedTrackingItem?.itemName}
        </Descriptions.Item>
        <Descriptions.Item label="Item Type" contentStyle={{ fontWeight: "600" }}>
          {selectedTrackingItem?.itemInfo?.itemType ||
            selectedTrackingItem?.itemType}
        </Descriptions.Item>
        <Descriptions.Item label="Department" contentStyle={{ fontWeight: "600" }}>
          {selectedTrackingItem?.itemInfo?.department ||
            selectedTrackingItem?.department ||
            "--"}
        </Descriptions.Item>
      </Descriptions>
      <StatusTimeline statusesArray={statusesArray} />
    </Drawer>
  );
}
