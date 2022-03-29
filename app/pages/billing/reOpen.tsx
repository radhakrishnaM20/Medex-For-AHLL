import React from "react";
import AllComponentView from "../../components/Billing/AllComponentView";
import { useRouter } from "next/router";
function reOpen() {
  const router = useRouter();
  const { orderId } = router.query;
  return (
    <div>
      <AllComponentView reOpenState={true} orderId={orderId} />
    </div>
  );
}

export default reOpen;
