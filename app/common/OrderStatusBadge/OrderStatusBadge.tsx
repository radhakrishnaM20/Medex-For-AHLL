import { Badge } from "antd";
import { MedexFulfillmentStatus, MedexOrderStatus } from "../../models/MedexOrder";

const OrderStatusBadge = (props: any) => {
    const { status } = props;
    switch (status) {
        case MedexFulfillmentStatus.CREATED:
        case MedexOrderStatus.OPEN: {
            let text: string = MedexOrderStatus.OPEN === status ? "Open" : "Created";
            return <Badge text={text} color="blue" className="bg-blue-50 border-blue-500 border-2 px-2 rounded-md" />;
        }
        case MedexOrderStatus.PENDING:
            return <Badge text="Pending" color="#f59e0b" className="border-2 px-2 rounded-md" style={{ backgroundColor: "#fffbeb", borderColor: "#f59e0b" }} />;
        case MedexOrderStatus.CANCELLATION_IN_PROGRESS:
            return <Badge text="Cancellation in Progress" status="warning" className="bg-orange-50 border-orange-500 border-2 px-2 rounded-md" />;
        case MedexOrderStatus.EMI_APPROVAL:
            return <Badge text="EMI Approval" color="cyan" className="bg-cyan-50 border-cyan-500 border-2 px-2 rounded-md" />;
        case MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER:
            return <Badge text="Cancelled with Value Transfer"  color="purple" className="bg-purple-50 border-purple-900 border-2 px-2 rounded-md"  />;
        case MedexFulfillmentStatus.INPROGRESS:
        case MedexOrderStatus.DISCOUNT_PENDING:
            let textStr: string = MedexOrderStatus.DISCOUNT_PENDING === status ? "Discount in Progress" : "In Progress";
            return <Badge text={textStr} color="yellow" className="bg-yellow-50 border-yellow-500 border-2 px-2 rounded-md" />;
        case MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING:
            return <Badge text="Value Transfer in Progress" color="#6366f1" className="bg-indigo-100 border-indigo-500 border-2 px-2 rounded-md"  />
        case MedexOrderStatus.CANCELLED:
            return <Badge text="Cancelled" status="error" className="bg-red-50 border-red-500 border-2 px-2 rounded-md" />;
        case MedexFulfillmentStatus.FULFILLED:
        case MedexOrderStatus.CLOSED:
            let text: string = MedexOrderStatus.CLOSED === status ? "Closed" : "Fulfilled";
            return <Badge text={text} status="success" className="bg-green-50 border-green-500 border-2 px-2 rounded-md" />;
        case "retail":
            return <Badge text={"Retail"} color="#0A91B1" />;
        case "corporate_agreement":
            return <Badge text="Corporate" color="#FBBF24" />;
        default:
            return <Badge status="processing" text="None" />
    }
};

export default OrderStatusBadge;