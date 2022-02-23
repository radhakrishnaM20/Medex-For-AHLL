import type { NextPage } from 'next'
import BillingDetails from '../../components/Billing/billingDetails';
import styles from '../../styles/Home.module.css'
import BillTotal from '../../components/Billing/BillTotal';
import ItemsList from '../../components/Billing/ItemsList';
import Billinfo from "../../components/Billing/Billinfo";


const Home: NextPage = () => {
    return (
        <div className={styles.container}>

<div>
                <Billinfo />
            </div>
            <div>
            <BillingDetails />
            </div>
            <div className='mb-4'>
                <ItemsList />
            </div>
            <div className="mb-4">
                <BillTotal />
            </div>
            {/* <div className="mb-4">
                <AddItems/>
            </div> */}
        </div>
    )
}


export default Home;