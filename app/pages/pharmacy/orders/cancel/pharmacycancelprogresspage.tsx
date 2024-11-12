import { Fragment } from "react";
import PharmacyCancelProgress from "../../../../components/Pharmacy/Cancel/PharmacyCancelProgress";
import { useRouter } from "next/router";


const PharmacyCancelProgressPage = () => {

  const router = useRouter();
  const { orderId } = router.query;

  return (
    <Fragment>
      <PharmacyCancelProgress   />
    </Fragment>
  );
};
export default PharmacyCancelProgressPage;
