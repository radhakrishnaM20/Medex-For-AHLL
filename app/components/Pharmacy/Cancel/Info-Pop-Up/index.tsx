import { Modal } from "antd";

import { formatUnixToDDMMYYYY } from "../../../../utilities/commons";
import TransactionHistory from "../../../Billing/TransactionHistory";
import { ApprovalStatus, MedexOrderStatus } from "../../../../models/MedexOrder";
import AuditLogTable from "../../View/Audit-Log-View/AuditLogView";

const InfoPopUp = (props: any) => {
  const { orderInfo, showModal, setShowModal, selection, setSelection } = props;


  function renderStatus(status: string): string {
    switch (status) {
      case MedexOrderStatus.CANCELLATION_IN_PROGRESS:
        return "Return In Progress";
      case MedexOrderStatus.CANCELLED:
      case MedexOrderStatus.CLOSED:
      case "Cancelled":
        return "Returned";
      case MedexOrderStatus.DISCOUNT_PENDING:
        return "Discount In Progress";
      case ApprovalStatus.APPROVED:
        return "Approved";
      case ApprovalStatus.REJECTED:
        return "Rejected";
      case "Credit_Bill_Created":
        return "Self Credit Created";
      case "Cancellation Rejected":
        return "Return Rejected";
      default:
        return status;
    }
  }

  function renderContent() {
    switch (selection) {
      case "cancelInfo":
        return (
          <div>
                <div className="grid grid-cols-3 gap-4 font-semibold border-b pb-2 mb-2">
              <div>Refund Mode</div>
              <div>Return Reason</div>
              <div>Refund Remarks</div>
            </div>
              <div className="grid grid-cols-3 gap-4 py-2 border-b">
                <div>{orderInfo?.refundInfo.refundMode.includes("Cancel") ? "Return-Without-Refund" : orderInfo?.refundInfo.refundMode}</div>
                <div>{orderInfo?.cancelInfo.cancelReason}</div>
                <div>{orderInfo?.refundInfo.refundRemarks}</div>
              </div>
          </div>
        );
      case "transactions":
        return (
          <div className="">
            <TransactionHistory apiSchemaData={orderInfo} />
          </div>
        );
      case "logInfo":
        return (
          <div className="w-full">
            <AuditLogTable collection={'pharmacyorders'} documentId={orderInfo.orderId} />
          </div>
        )
      default:
        return <></>;
    }
  }

  return (
    <Modal
      title={`${
        selection === "cancelInfo" ? "Return Details" : (selection === "transactions" ? "Transactions Info" : "Log Details")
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
