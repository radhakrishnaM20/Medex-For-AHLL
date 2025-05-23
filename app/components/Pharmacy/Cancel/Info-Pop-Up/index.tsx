import { Modal } from "antd";

import { formatUnixToDDMMYYYYWithTime } from "../../../../utilities/commons";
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
                <div>{orderInfo?.refundInfo?.refundMode?.includes("Cancel") ? "Return-Without-Refund" : orderInfo?.refundInfo?.refundMode === "" ? "Self Credit Return" : orderInfo?.refundInfo?.refundMode}</div>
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
      case "auditLogInfo":
        return (
          <div className="w-full" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
            <AuditLogTable collection={'pharmacyorders'} documentId={orderInfo.orderId} />
          </div>
        )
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
            <div key={`${index + 1}`} className="grid grid-cols-5 gap-4 py-2 border-b">
              <div>{index + 1}</div>
              <div>{renderStatus(item.status)}</div>
              <div>{item.emailId}</div>
              <div>{item.remarks || "-"}</div>
              <div>{formatUnixToDDMMYYYYWithTime(item.updatedAt)}</div>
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
        selection === "cancelInfo" ? "Return Details" : (selection === "transactions" ? "Transactions Info" : "Log Details")
      }`}
      open={showModal}
      destroyOnClose={true}
      className={selection === 'auditLogInfo' ? 'w-full' : "w-max"}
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
