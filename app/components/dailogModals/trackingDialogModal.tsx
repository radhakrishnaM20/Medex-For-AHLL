import { Modal } from "antd";
import StatusTimeline from "./status-timeline";

const TrackingDialogModal = (pageProps:any) => {
    const { showTrackingModal, setShowTrackingModal, selectedTrackingItem, statusesArray  } = pageProps;

    return(
        <Modal title="Track Fulfillment Item" open={showTrackingModal} onCancel={() => setShowTrackingModal(false)} footer={null}>
            <div className="flex flex-col items-start gap-4 justify-start">
                <div>Item Id: <strong>{selectedTrackingItem?.itemInfo?.itemDisplayId || selectedTrackingItem?.itemDisplayId || "--"}</strong></div>
                <div>Item Name: <strong>{selectedTrackingItem?.itemInfo?.itemName || selectedTrackingItem?.itemName || "--"}</strong></div>
                <StatusTimeline statusesArray={statusesArray} />
            </div>
        </Modal>
    )
}

export default TrackingDialogModal;