import { Badge } from "antd";
import { MedexOrderStatus } from "../../models/MedexOrder";

const OrderStatusBadge = (props: any) => {
    const { status } = props;

    switch (status) {
        case MedexOrderStatus.OPEN:
            return <Badge text="Open" color="blue" className="bg-blue-50 border-blue-500 border-2 px-2 rounded-md" />;
        case MedexOrderStatus.PENDING:
            return <Badge text="Pending" color="#f59e0b" className="bg-amber-50 border-amber-500 border-2 px-2 rounded-md" />;
        case MedexOrderStatus.CANCELLATION_IN_PROGRESS:
            return <Badge text="Cancellation in Progress" status="warning" className="bg-orange-50 border-orange-500 border-2 px-2 rounded-md" />;
        case MedexOrderStatus.EMI_APPROVAL:
            return <Badge text="EMI Approval" color="cyan" className="bg-cyan-50 border-cyan-500 border-2 px-2 rounded-md" />;
        case MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER:
            return <Badge text="Cancelled with Value Transfer"  color="purple" className="bg-purple-50 border-purple-900 border-2 px-2 rounded-md"  />;
        case MedexOrderStatus.DISCOUNT_PENDING:
            return <Badge text="Discount in Progress" color="yellow" className="bg-yellow-50 border-yellow-500 border-2 px-2 rounded-md" />;
        case MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING:
            return <Badge text="Value Transfer in Progress" color="#6366f1" className="bg-indigo-100 border-indigo-500 border-2 px-2 rounded-md"  />
        case MedexOrderStatus.CANCELLED:
            return <Badge text="Cancelled" status="error" className="bg-red-50 border-red-500 border-2 px-2 rounded-md" />;
        case MedexOrderStatus.CLOSED:
            return <Badge text="Closed" status="success" className="bg-green-50 border-green-500 border-2 px-2 rounded-md" />
        default:
            return <Badge status="processing" text="None" />
    }
};

export default OrderStatusBadge;