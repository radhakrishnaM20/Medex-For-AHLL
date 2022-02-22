import type { NextPage } from 'next'
import Head from 'next/head'
import Image from 'next/image'
import BillingDetails from '../../components/billing/billingDetails'
import styles from '../../styles/Home.module.css'

const Home: NextPage = () => {
    return (
        <div className={styles.container}>
        
                <BillingDetails />
            
        </div>
    )
}

export default Home
