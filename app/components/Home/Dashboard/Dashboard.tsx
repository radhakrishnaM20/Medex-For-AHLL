import BillingInfo from "./BillingInfo/BillingInfo";
import OrdersCount from "./OrdersCount/OrdersCount";
import Reports from "./Reports/Reports";

const HomeDashboard = () => {
    return (
        <div className="bg-slate-100 p-4">
            <div className="flex flex-col gap-4">
                <OrdersCount />
                <BillingInfo />
                <Reports />
            </div>
        </div>
    )
};

export default HomeDashboard;