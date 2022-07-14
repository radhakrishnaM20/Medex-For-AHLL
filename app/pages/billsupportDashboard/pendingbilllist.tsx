import { Fragment } from "react"
import styles from '../../styles/Home.module.css'
import OrdersList from "../../components/billsupportDashboard/OrdersList";

const OrderList=()=>{
    return<Fragment>
         <div className={styles.container}>
            <div className="flex">
            <OrdersList />
            </div>
        </div>
    </Fragment>
}
export default OrderList;