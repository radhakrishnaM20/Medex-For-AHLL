import { Fragment } from "react";
import BillCancelProgress from "../../components/Billing/BillCancelProgress";
import { useRouter } from "next/router";
import DepositCancelProgress from "../../components/Deposits/depositCancelProgress";

const DepositCancelProgressPage = () => {
  const router = useRouter();
  const { orderId } = router.query;

  return (
    <Fragment>
        <DepositCancelProgress />
    </Fragment>
  );
};
export default DepositCancelProgressPage;
