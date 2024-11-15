import { Modal, Statistic } from "antd";
import { formatUnixToDDMMYYYY } from "../../../../utilities/commons";

const InfoPopUp = (props: any) => {
  const { orderInfo, showModal, setShowModal, selection, setSelection } = props;

  return (
    <Modal
      title={`${
        selection === "cancelInfo" ? "Cancellation Details" : "Log Details"
      }`}
      open={showModal}
      className="w-max"
      footer={""}
      onCancel={() => {
        setSelection("");
        setShowModal(false);
      }}
    >
      <div>
        {selection === "cancelInfo" ? (
            <div>
                <div className="grid grid-cols-3 gap-4 font-semibold border-b pb-2 mb-2">
              <div>Refund Mode</div>
              <div>Cancellation Reason</div>
              <div>Refund Remarks</div>
            </div>
              <div className="grid grid-cols-3 gap-4 py-2 border-b">
                <div>{orderInfo?.refundInfo.refundMode}</div>
                <div>{orderInfo?.cancelInfo.cancelReason}</div>
                <div>{orderInfo?.refundInfo.refundRemarks}</div>
              </div>
          </div>
        ) : (
          <div className="">
            <div className="grid grid-cols-5 gap-4 font-semibold border-b pb-2 mb-2">
              <div>S.No</div>
              <div>Order Status</div>
              <div>Email ID</div>
              <div>Comments</div>
              <div>Updated Date</div>
            </div>
            {orderInfo?.changelog?.map((item: any, index: number) => (
              <div key={index} className="grid grid-cols-5 gap-4 py-2 border-b">
                <div>{index + 1}</div>
                <div>{item.status}</div>
                <div>{item.emailId}</div>
                <div>{item.remarks || "-"}</div>
                <div>{formatUnixToDDMMYYYY(item.updatedAt)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default InfoPopUp;
