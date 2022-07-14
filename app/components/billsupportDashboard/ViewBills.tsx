// @ts-nocheck
import React from "react";
import { Router, useRouter } from "next/router";
import { useState, useEffect } from "react";
import AllComponentView from "./AllComponentView";
import AHLLBilling from "../../services/ahllbilling.service";

function ViewBills() {
  const router = useRouter();
  const { orderId } = router.query;
  const Order: any = orderId;

  const [disablePost, setDisablePost] = useState(false);

  useEffect(() => {
    if (orderId) {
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
