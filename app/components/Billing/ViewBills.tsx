// @ts-nocheck
import React from "react";
import style from "./Billing.module.css";
import { Router, useRouter } from "next/router";
import Link from "next/link";
import axios from "axios";
import { useState, useEffect } from "react";
import AllComponentView from "./AllComponentView";
import AHLLBilling from "../../services/ahllbilling.service";

function ViewBills() {
  const router = useRouter();
  const { orderId } = router.query;
  const Order: any = orderId;

  console.log(orderId, "hello order id details");

  const [gettingData, setGettingData] = useState<any>([]);
  const [disablePost, setDisablePost] = useState(false);

  const getData = async () => {
    try {
      const GettingAxios = await AHLLBilling.getOrdersByOrderId(Order).then(
        (response: any) => {
          const responseData = JSON.parse(JSON.stringify(response.data));
          console.log(responseData?.ahllOrder, "response data");

          //   console.log(responseData.ahllOrder);
          // const ahllOrdersData = responseData.data.ahllOrder;
          setGettingData(responseData.ahllOrder);
        }
      );
    } catch (error: any) {
      console.log(error.message);
    }
  };

  useEffect(() => {
    if (orderId) {
      // getData();
      setDisablePost(true);
    }
  }, [orderId]);

  return (
    <>
      <AllComponentView
        disablePost={disablePost}
        orderId={orderId}
        reOpenState={false}
      />
    </>
  );
}

export default ViewBills;
