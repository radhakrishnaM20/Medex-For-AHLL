import { Fragment } from "react"
import styles from '../../styles/Home.module.css'
import EditList from '../../components/Billing/EditList';

const OrderList=()=>{
    return<Fragment>
         <div className={styles.container}>
            <div className="flex">
                
            <EditList />
            </div>
        </div>
    </Fragment>
}
export default OrderList;