import React from "react";
import AllComponentView from "../../components/billsupportDashboard/AllComponentView";
import { useRouter } from "next/router";
function ReOpen() {
  const router = useRouter();
  const { orderId } = router.query;
  return (
    <div>
      <AllComponentView reOpenState={true} orderId={orderId} />
    </div>
  );
}

export default ReOpen;
