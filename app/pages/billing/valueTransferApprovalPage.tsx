import { Fragment } from "react";
import ValueTransferApproval from "../../components/Billing/ValueTransferApproval";
import { useRouter } from "next/router";



const valueTransferApprovalPage = () => {

  const router = useRouter();
  const { orderId } = router.query;

  return (
    <Fragment>
      <ValueTransferApproval  />
    </Fragment>
  );
};
export default valueTransferApprovalPage;
