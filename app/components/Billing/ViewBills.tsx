import React from "react";
import style from "./Billing.module.css";
import { Router, useRouter } from "next/router";
import Link from "next/link";
import axios from "axios";
import { useState, useEffect } from "react";
import AllComponentView from "./AllComponentView";
function ViewBills() {
  const router = useRouter();
  const { orderId } = router.query;
  console.log(orderId, "hello order id details");

  const [gettingData, setGettingData] = useState<any>([]);
  const [disablePost, setDisablePost] = useState(false);

  const getData = async () => {
    try {
      const GettingAxios = await axios
        .get(
          `https://payments.play.medeintegra.dev/orders/ahll/getOrdersByOrderId?orderId=${orderId}`
        )
        .then((response) => {
          const responseData = JSON.parse(JSON.stringify(response.data));
          console.log(responseData?.ahllOrder, "response data");

          //   console.log(responseData.ahllOrder);
          // const ahllOrdersData = responseData.data.ahllOrder;
          setGettingData(responseData.ahllOrder);
        });
    } catch (error: any) {
      console.log(error.message);
    }
  };
  
  // const getData = async () => {
  //   try {
  //     const GettingAxios = await axios
  //       .get(
  //         `https://payments.play.medeintegra.dev/orders/ahll/getOrdersByOrderId?orderId=${orderId}`
  //       )
  //       .then((response) => {
  //         const responseData = JSON.parse(JSON.stringify(response.data));
  //         console.log(responseData?.ahllOrder, "response data");

  //         //   console.log(responseData.ahllOrder);
  //         // const ahllOrdersData = responseData.data.ahllOrder;
  //         setGettingData(responseData.ahllOrder);
  //       });
  //   } catch (error: any) {
  //     console.log(error.message);
  //   }
  // };
  useEffect(() => {
    if (orderId) {
      // getData();
      setDisablePost(true);
    }
  }, [orderId]);
  // console.log(orderId, "order id gettin from props ");
  // console.log(gettingData, "api data from set getting data");
  return (
    <>
      {/* <fieldset className="p-3 border-r-4  w-2/5 text-sm sm:flex m-5 shadow-lg  ">
        <div className=" text-gray-700 sm:flex">
          <ul className={style.container_ul}>
            <li className={style.container_li}>
              <p className={style.container_b}> Order ID. </p>:{" "}
              <b> {gettingData?.orderId} </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}>Order Date</p>:{" "}
              <b> {gettingData.orderDate} </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}>Order Price </p>:{" "}
              <b> {gettingData.orderPrice} </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}>Discount Amount</p>:{" "}
              <b>{gettingData.discountAmount}</b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}>Status</p>:{" "}
              <b>{gettingData.status}</b>
            </li>
          </ul>
        </div>
      </fieldset> */}
      <AllComponentView disablePost={disablePost} orderId={orderId} />
    </>
  );
}

export default ViewBills;
