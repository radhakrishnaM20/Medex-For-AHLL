import { useEffect, useState } from "react";
import { Descriptions, Drawer, message, Skeleton } from "antd";

import StatusTimeline from "../dailogModals/status-timeline";
import cardiologyService from "../../services/cardiology.service";
import procedureService from "../../services/procedures.service";
import radiologyService from "../../services/radiology.service";
import phleboservice from "../../services/phlebo.service";
import { ahllServiceTypes } from "../../models/MedexOrder";

export default function FullfillmentSlider({
  show,
  setShow,
  selectedTrackingItem,
}: any) {
  const [loading, setLoading] = useState<boolean>(true);
  const [timeLinesList, setTimeLinesList] = useState<any>({fulfillment: selectedTrackingItem?.statusLog || []});

  async function handleTracking() {
    try {
      setLoading(true);
      let service: string = selectedTrackingItem.serviceType;
      let item: any = { fulfillment: [...selectedTrackingItem.statusLog] };
      if (service === ahllServiceTypes.AHLL_LAB_TEST_SAMPLE_COLLECTION) {
        let labRes: any = await phleboservice.getTestByTestId(
          selectedTrackingItem.itemInfo.itemId,
          selectedTrackingItem?.orderInfo?.orderDisplayId
        );
        item = {
          ...item,
          'lab': [...labRes?.data?.sampleCollectionItems[0]?.statusLog || []],
        };
      } else if (service === ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION) {
        let cardioRes: any = await cardiologyService.cardiologyTests({
          orderBillId: selectedTrackingItem?.orderInfo?.orderBillId,
          search: selectedTrackingItem?.itemInfo?.itemName,
        });
        item = {
          ...item,
          cardiology: [ ...cardioRes?.data?.data?.results[0]?.statusLog || [] ]
        }
      } else if (service === ahllServiceTypes.AHLL_RADIOLOGY_CONSULTATION) {
        let resInfo: any = await radiologyService.radiologyTests({
          orderBillId: selectedTrackingItem?.orderInfo?.orderBillId,
          search: selectedTrackingItem?.itemInfo?.itemName,
        });
        let radRes: any = resInfo?.data?.data?.results[0] || [];
        item = {
          ...item,
          radiology: [...radRes.statusLog],
        };
      } else {
        let prodRes: any = await procedureService.procedureTests({
          orderBillId: selectedTrackingItem?.orderInfo?.orderBillId,
          search: selectedTrackingItem?.itemInfo?.itemName,
        });
        item = {
          ...item,
          procedure: [ ...prodRes?.data?.data?.results[0]?.statusLog || [] ]
        }
      }
      setTimeLinesList(item);
    } catch (error: any) {
      console.error(error);
      message.error(`Error while getting track info. Try again.`, 2);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (show) {
      handleTracking();
    }
  }, [show]);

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
      { loading ? <Skeleton active /> : <StatusTimeline timelines={timeLinesList} />}
    </Drawer>
  );
}
