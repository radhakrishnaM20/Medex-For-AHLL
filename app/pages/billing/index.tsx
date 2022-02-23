import type { NextPage } from "next";
import Billinfo from "../../components/Billing/Billinfo";
import Head from "next/head";
import Image from "next/image";
import styles from "../../styles/Home.module.css";

const Billing: NextPage = () => {
  return (
    <div className={styles.container}>
      <div>
        Billing Page
        <Billinfo />
      </div>
    </div>
  );
};

export default Billing;
