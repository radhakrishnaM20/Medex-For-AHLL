import { Fragment, useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import PharmacyCancelProgress from "../../../../components/Pharmacy/Cancel/PharmacyCancelProgress";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import { useAppDispatch } from "../../../../redux/hooks";
import { AppDispatch } from "../../../../redux/store";
import { addActiveCancelOrder } from "../../../../redux/slices/pharmacyorders";


const PharmacyCancelProgressPage = () => {
  const router: NextRouter = useRouter();
  const pharmacyOrdersService = new PharmacyOrdersService();
  const dispatch: AppDispatch = useAppDispatch();

  useEffect(() => {
    (async () => {
      if (router.query?.orderId) {
        let orderId: any = router.query?.orderId;
        let result = await pharmacyOrdersService.getOrders({ orderId: orderId });
        dispatch(addActiveCancelOrder(result));

      }
    })();
  },[router.query]);

  return (
    <Fragment>
      <PharmacyCancelProgress   />
    </Fragment>
  );
};
export default PharmacyCancelProgressPage;
