import type { NextPage } from 'next'
import Head from 'next/head'
import Image from 'next/image'
import styles from '../../styles/Home.module.css'

const UserProfile: NextPage = () => {
    return (
        <div className={styles.container}>
            <div className="flex">
                Profile Page
            </div>
        </div>
    )
}

export default UserProfile
