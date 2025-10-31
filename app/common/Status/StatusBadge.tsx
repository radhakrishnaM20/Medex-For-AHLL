import { Badge } from "antd";

import {
  ApprovalStatus,
  CardiologyStatus,
  CreditNoteStatus,
  DepositStatus,
  LeadsStatus,
  MedexFulfillmentStatus,
  MedexOrderStatus,
  MedexOrderType,
  RadiologyStatus,
} from "../../models/MedexOrder";
import { SAMPLE_COLLECTION_STATUS } from "../../models/LabSampleCollectionStatus";

import "antd/dist/antd.css";

type Status =
  | MedexOrderStatus
  | MedexOrderType
  | DepositStatus
  | CardiologyStatus;

const StatusBadge = (props: { status: Status }) => {
  return (
    <>
      {(() => {
        switch (props.status) {
          case SAMPLE_COLLECTION_STATUS.PENDING:
            return (
              <Badge
                text={"Pending"}
                color="yellow"
                className="bg-yellow-50 border-yellow-500 rounded-md px-2 border-2"
              />
            );
          case SAMPLE_COLLECTION_STATUS.SAMPLE_GENERATED:
            return (
              <Badge
                text={`Sample Generated`}
                color="purple"
                className="bg-purple-50 px-2 border-purple-500 border-2 rounded-md"
              />
            );
          case SAMPLE_COLLECTION_STATUS.SAMPLE_COLLECTED:
            return (
              <Badge
                text={`Sample Collected`}
                color="green"
                className="bg-green-50 px-2 border-green-500 border-2 rounded-md"
              />
            );
          case SAMPLE_COLLECTION_STATUS.SAMPLE_TRANSFERRED:
            return (
              <Badge
                text={`Sample Transferred`}
                color="blue"
                className="bg-blue-50 border-blue-500 rounded-md px-2 border-2"
              />
            );
          case "Create":
          case "pharmacy":
            return (
              <Badge text={props.status} className="capitalize" color="lime" />
            );
          case "retail":
            return (
              <Badge text={props.status} className="capitalize" color="cyan" />
            );
          case "Update":
            return <Badge text={"Update"} color="oklch(76.9% 0.188 70.08)" />;
          case "corporate_agreement":
            return (
              <Badge text={"Corporate"} color="oklch(76.9% 0.188 70.08)" />
            );
          case "processed":
            return (
              <Badge
                text="Processed"
                color="blue"
                className="bg-blue-50 border-blue-500 rounded-md px-2 border-2"
              />
            );
          case MedexFulfillmentStatus.CREATED:
            return (
              <Badge
                text={"Created"}
                color="green"
                className="bg-green-50 px-2 border-green-500 border-2 rounded-md"
              />
            );
          case "captured":
            return (
              <Badge
                text={"Captured"}
                color="green"
                className="bg-green-50 px-2 border-green-500 border-2 rounded-md"
              />
            );
          case LeadsStatus.CREATED:
            return (
              <Badge
                text={props.status}
                color="green"
                className="bg-green-50 px-2 border-green-500 border-2 rounded-md"
              />
            );
          case LeadsStatus.CONVERTED:
            return (
              <Badge
                text={props.status}
                color="yellow"
                className="bg-yellow-50 border-yellow-500 rounded-md px-2 border-2"
              />
            );
          case MedexFulfillmentStatus.INPROGRESS:
            return (
              <Badge
                text={"In Progress"}
                color="yellow"
                className="bg-yellow-50 border-yellow-500 rounded-md px-2 border-2"
              />
            );
          case MedexFulfillmentStatus.FULFILLED:
            return (
              <Badge
                text={"Fulfilled"}
                color="blue"
                className="bg-blue-50 border-blue-500 rounded-md px-2 border-2"
              />
            );
          case MedexFulfillmentStatus.CANCELLED:
            return (
              <Badge
                text={"Cancelled"}
                color="red"
                className="bg-red-50 px-2 border-red-500 border-2 rounded-md"
              />
            );
          case MedexOrderStatus.NEW:
            return (
              <Badge
                text={props.status}
                color="purple"
                className="bg-purple-50 px-2 border-purple-500 border-2 rounded-md"
              />
            );
          case DepositStatus.NEW:
            return (
              <Badge
                text={props.status}
                color="green"
                className="bg-green-50 px-2 border-green-500 border-2 rounded-md"
              />
            );
          case DepositStatus.PARTIALLY_CONVERTED:
          case DepositStatus.CONVERTED:
            return (
              <Badge
                text={props.status}
                color="yellow"
                className="bg-yellow-50 border-yellow-500 rounded-md px-2 border-2"
              />
            );
          case DepositStatus.DEPOSITED:
            return (
              <Badge
                text="Deposited"
                color="blue"
                className="bg-blue-50 border-blue-500 rounded-md px-2 border-2"
              />
            );
          case MedexOrderStatus?.OPEN:
            return (
              <Badge
                text={"Open"}
                color="green"
                className="bg-green-50 border-green-500 rounded-md px-2 border-2"
              />
            );
          case CardiologyStatus.PENDING:
            return (
              <Badge
                text={"Pending"}
                color="green"
                className="bg-green-50 px-2 border-green-500 border-2 rounded-md"
              />
            );
          case MedexOrderStatus?.PENDING:
            return (
              <Badge
                text={"Pending"}
                color="yellow"
                className="bg-yellow-50 border-yellow-500 rounded-md px-2 border-2"
              />
            );
          case MedexOrderStatus.DISCOUNT_PENDING:
          case "Discount_Pending":
            return (
              <Badge
                text={"Discount Pending"}
                color="yellow"
                className="bg-yellow-50 border-yellow-500 rounded-md px-2 border-2"
              />
            );
          case DepositStatus.CLOSED:
          case MedexOrderStatus?.CLOSED:
            return (
              <Badge
                text={"Closed"}
                color="blue"
                className="bg-blue-50 border-blue-500 rounded-md px-2 border-2"
              />
            );
          case MedexOrderStatus?.SELFCREDIT:
            return (
              <Badge
                text={"Self Credit"}
                color="purple"
                className="bg-purple-50 px-2 border-purple-500 border-2 rounded-md"
              />
            );
          case DepositStatus?.CANCELLED:
          case CardiologyStatus.CANCELLED:
          case MedexOrderStatus?.CANCELLED:
            return (
              <Badge
                text={"Cancelled"}
                color="red"
                className="bg-red-50 px-2 border-red-500 border-2 rounded-md"
              />
            );
          case CardiologyStatus.REPORT_CANCELLED:
            return (
              <Badge
                text={props.status}
                color="red"
                className="bg-red-50 px-2 border-red-500 border-2 rounded-md"
              />
            );
          case MedexOrderStatus?.CANCELLATION_IN_PROGRESS:
            return (
              <Badge
                text={"Cancellation in Progress"}
                color="orange"
                className="bg-orange-50 px-2 border-orange-500 border-2 rounded-md"
              />
            );
          case MedexOrderStatus?.VALUE_TRANSFER_APPROVAL_PENDING:
            return (
              <Badge
                text={"Value Transfer Approval Pending"}
                color="purple"
                className="bg-purple-50 px-2 border-purple-500 border-2 rounded-md"
              />
            );
          case MedexOrderStatus?.CANCELLED_WITH_VALUE_TRANSFER:
            return (
              <Badge
                text={"Cancelled with Value Transfer"}
                color="red"
                className="bg-red-50 px-2 border-red-500 border-2 rounded-md"
              />
            );
          case CardiologyStatus.PATIENT_ARRIVED:
            return (
              <Badge
                text={"Patient Arrived"}
                color="yellow"
                className="bg-yellow-50 border-yellow-500 rounded-md px-2 border-2"
              />
            );
          case CardiologyStatus.REPORT_DRAFTED:
            return (
              <Badge
                text={"Report Drafted"}
                color="blue"
                className="bg-blue-50 border-blue-500 rounded-md px-2 border-2"
              />
            );
          case CardiologyStatus.REPORT_SIGNED_OFF:
            return (
              <Badge
                text={"Report Signed off"}
                color="green"
                className="bg-green-50 border-green-500 rounded-md px-2 border-2"
              />
            );
          case CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM:
            return (
              <Badge
                text={"Report reverted for Addendum"}
                color="red"
                className="bg-red-50 px-2 border-red-500 border-2 rounded-md"
              />
            );
          case CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT:
            return (
              <Badge
                text={"Report reverted for Amendment"}
                color="red"
                className="bg-red-50 px-2 border-red-500 border-2 rounded-md"
              />
            );
          case CardiologyStatus.ASSIGNED_TO_DOCTOR:
            return (
              <Badge
                text={"Assigned To Doctor"}
                color="purple"
                className="bg-purple-50 px-2 border-purple-500 border-2 rounded-md"
              />
            );
          case RadiologyStatus.REPORT_REJECTED:
          case CardiologyStatus.REPORT_REJECTED:
            return (
              <Badge
                text={"Report Rejected"}
                color="red"
                className="bg-red-50 px-2 border-red-500 border-2 rounded-md"
              />
            );
          case ApprovalStatus.APPROVED:
            return (
              <Badge
                text={"Approved"}
                color="green"
                className="bg-green-50 px-2 border-green-500 border-2 rounded-md"
              />
            );
          case ApprovalStatus.PENDING:
            return (
              <Badge
                text={"Pending"}
                color="yellow"
                className="bg-yellow-50 border-yellow-500 rounded-md px-2 border-2"
              />
            );
          case ApprovalStatus.REJECTED:
            return (
              <Badge
                text={props.status}
                color="red"
                className="bg-red-50 px-2 border-red-500 border-2 rounded-md"
              />
            );
          case CreditNoteStatus.REFUNDED:
            return (
              <Badge
                text={"Refunded"}
                color="red"
                className="bg-red-50 px-2 border-red-500 border-2 rounded-md"
              />
            );
          case CreditNoteStatus.INITIATED:
            return (
              <Badge
                text={"Initiated"}
                color="blue"
                className="bg-blue-50 border-blue-500 rounded-md px-2 border-2"
              />
            );
          case CreditNoteStatus.PARTIALLY_REFUND:
            return (
              <Badge
                text={"Partially Refunded"}
                color="orange"
                className="bg-orange-50 px-2 border-orange-500 border-2 rounded-md"
              />
            );
          case CreditNoteStatus.CORPORATE_WITH_ZERO_REFUND:
            return (
              <Badge
                text={"Corporate with Zero Refund"}
                color="yellow"
                className="bg-yellow-50 border-yellow-500 rounded-md px-2 border-2"
              />
            );
          case "success":
          case CreditNoteStatus.CANCEL_WITHOUT_REFUND:
            return (
              <Badge
                text={"Cancel Without Refund"}
                color="green"
                className="bg-green-50 px-2 border-green-500 border-2 rounded-md"
              />
            );
          default:
            return (
              <Badge
                text={props.status}
                color="gray"
                className="bg-gray-50 border-gray-500 rounded-md px-2 border-2"
              />
            );
        }
      })()}
    </>
  );
};

export default StatusBadge;
