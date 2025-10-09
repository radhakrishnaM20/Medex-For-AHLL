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
      title="Track Fulfillment Item"
      open={show}
      width={500}
      headerStyle={{ background: "oklch(97% 0.014 254.604)" }}
      onClose={() => setShow(false)}
      destroyOnClose={true}
    >
      <Descriptions layout="vertical" className="mb-4">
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
