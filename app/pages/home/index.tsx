import type { NextPage } from 'next'
import Head from 'next/head'
import Image from 'next/image'
import styles from '../../styles/Home.module.css'
import myData from './AHLLBilling.postman_collection.json'

const Home: NextPage = () => {
    
    return (
        <div className={styles.container}>
            <div className="flex">
                
                
            </div>
            console.log(myData);
        </div>
    )
}

export default Home
