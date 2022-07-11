import { Fragment } from "react";
import AllComponentView from "../../components/billsupportDashboard/AllComponentView";
import { useRouter } from "next/router";

const AllComponentViewPage = () => {
  const router = useRouter();
  const { orderId } = router.query;

  return (
    <Fragment>
      <AllComponentView orderId={orderId} reOpenStatus={true} />
    </Fragment>
  );
};
export default AllComponentViewPage;
