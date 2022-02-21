import type { NextPage } from 'next'
import Head from 'next/head'
import Image from 'next/image'
import { useAppSelector } from '../../redux/hooks'
import styles from '../../styles/Home.module.css'

const Home: NextPage = () => {
    const userInHomeComponent = useAppSelector(state => state.loggedInUserInfo)
    return (
        <div className={styles.container}>
            <div className="flex">
                Dashboard Page
            </div>
        </div>
    )
}

export default Home
