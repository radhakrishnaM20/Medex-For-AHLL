import { Button, Modal, Statistic } from "antd";
import { formatUnixToDDMMYYYY, roundToTwo } from "../../../../utilities/commons";
import TransactionHistory from "../../../Billing/TransactionHistory";

const InfoPopUp = (props: any) => {
  const { orderInfo, showModal, setShowModal, selection, setSelection } = props;


  function renderContent() {
    switch (selection) {
      case "cancelInfo":
        return (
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
        );
      case "transactions":
        return (
          <div className="">
            {/* <div className="grid grid-cols-6 gap-4 font-semibold border-b pb-2 mb-2">
              <div>S.No</div>
              <div>Bill Paid</div>
              <div>Created At</div>
              <div>Payment Mode</div>
              <div>Payment Status</div>
              <div>Actions</div>
            </div>
            {orderInfo?.payments?.map((item: any, index: number) => (
              <div key={index} className="grid grid-cols-6 gap-4 py-2 border-b">
                <div>{index + 1}</div>
                <Statistic value={roundToTwo(item.paymentAmount/100)} precision={2} title="" valueStyle={{ fontSize: "14px" }} />
                <div>{formatUnixToDDMMYYYY(item.paymentDate)}</div>
                <div>{item.paymentMethod + " / " + item.paymentGateway}</div>
                <div>{item.paymentStatus}</div>
                <Button className="bg-blue-500 border-blue-500 text-white font-semibold w-max rounded-md">Print</Button>
              </div>
            ))} */}
            <TransactionHistory apiSchemaData={orderInfo} />
          </div>
        );
      case "logInfo":
        return (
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
        )
      default:
        return <></>;
    }
  }

  return (
    <Modal
      title={`${
        selection === "cancelInfo" ? "Cancellation Details" : (selection === "transactions" ? "Transactions Info" : "Log Details")
      }`}
      open={showModal}
      className="w-max"
      footer={""}
      onCancel={() => {
        setSelection("");
        setShowModal(false);
      }}
    >
      {renderContent()}
    </Modal>
  );
};

export default InfoPopUp;
