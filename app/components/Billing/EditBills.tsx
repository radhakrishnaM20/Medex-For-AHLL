import type { NextPage } from "next";
import BillingDetails from "../../components/Billing/billingDetails";
import styles from "../../styles/Home.module.css";
import BillTotal from "../../components/Billing/BillTotal";
import ItemsList from "../../components/Billing/ItemsList";
import Billinfo from "../../components/Billing/Billinfo";
import { useState, useEffect } from "react";
import axios from "axios";
import { Router, useRouter } from "next/router";




// import OrdersList from '../../components/Billing/ordersList';

const EditBills = ({ disablePost}: any) => {
  const [apiData, setApiData] = useState<any>([]);
  const router = useRouter();
  const { orderId } = router.query;
  console.log(orderId, "order id details");
  const getData = async () => {
    try {
      const GettingAxios = await axios
        .get(
          `https://payments.play.medeintegra.dev/orders/ahll/getOrdersByOrderId?orderId=${orderId}`
        )
        .then((response) => {
          const responseData = JSON.parse(JSON.stringify(response.data));
          console.log(responseData?.ahllOrder, "response data in api page");

          //   console.log(responseData.ahllOrder);
          // const ahllOrdersData = responseData.data.ahllOrder;
          setApiData(responseData.ahllOrder);
        });
    } catch (error: any) {
      console.log(error.message);
    }
  };
  useEffect(() => {
    if (orderId) {
      getData();
    }
  }, []);
  return (
    <div className={styles.container}>
      <div >
        <Billinfo  ApiData={apiData}/>
      </div>
      <div>
        <BillingDetails />
      </div>
      <div className="mb-4">
        <ItemsList  ApiData={apiData}/>
      </div>
      <div className="mb-4">
        <BillTotal />
      </div>
    </div>
  );
};

export default EditBills;
