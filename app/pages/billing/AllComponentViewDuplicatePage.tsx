import { Fragment } from "react";
import AllComponentView from "../../components/Billing/AllComponentViewDuplicate";
import { useRouter } from "next/router";

const AllComponentViewDuplicatePage = () => {
  const router = useRouter();
  const { orderId } = router.query;

  return (
    <Fragment>
      <AllComponentView   />
    </Fragment>
  );
};
export default AllComponentViewDuplicatePage;
