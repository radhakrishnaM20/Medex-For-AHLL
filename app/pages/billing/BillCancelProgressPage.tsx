import { Fragment } from "react";
import BillCancelProgress from "../../components/Billing/BillCancelProgress";
import { useRouter } from "next/router";


const BillCancelProgressPage = () => {

  const router = useRouter();
  const { orderId } = router.query;

  return (
    <Fragment>
      <BillCancelProgress   />
    </Fragment>
  );
};
export default BillCancelProgressPage;
