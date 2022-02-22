import type { NextPage } from 'next'
// import Head from 'next/head'
// import Image from 'next/image'
import styles from '../../styles/Home.module.css'
import BillTotal from '../../components/Billing/BillTotal';
import ItemsList from '../../components/Billing/ItemsList';
import AddItems from '../../components/Billing/AddItems';


const Billing: NextPage = () => {
    return (
        <div className={styles.container}>
            <div className='mb-4'>
                <ItemsList/>
            </div>
            <div className="mb-4">
                <BillTotal/>
            </div>
            {/* <div className="mb-4">
                <AddItems/>
            </div> */}
        </div>
    )
}

export default Billing
