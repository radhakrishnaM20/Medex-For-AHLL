import type { NextPage } from "next";
import BillingDetails from "../../components/billsupportDashboard/billingDetails";
import styles from "../../styles/Home.module.css";
import BillTotal from "../../components/Billing/BillTotal";
import ItemsList from "../../components/Billing/ItemsList";
import CustomerInfo from "../../components/Billing/CustomerInfo";
import OrderList from "./pendingbilllist";

// import OrdersList from '../../components/Billing/ordersList';

const Home: NextPage = () => {
    return (
        <div className={styles.container}>
            
            <OrderList/>    
            
        </div>
    )
}

export default Home;

export async function orderByOrderId() {
    const res = await fetch(
        "https://payments.play.medeintegra.dev/orders/ahll/getOrdersByOrderId?orderId=bbed0b2e-aa7b-4d7e-a612-1ee92121fadc"
    );
    const data = await res.json();
}
