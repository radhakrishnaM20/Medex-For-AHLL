import { Fragment, useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import PharmacyCancelProgress from "../../../../components/Pharmacy/Cancel/PharmacyCancelProgress";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import { useAppDispatch } from "../../../../redux/hooks";
import { AppDispatch } from "../../../../redux/store";
import { addActiveCancelOrder, addActiveOrder, addApprovalInfoToOrder } from "../../../../redux/slices/pharmacyorders";
import ordersService from "../../../../services/orders.service";


const PharmacyCancelProgressPage = () => {
  const router: NextRouter = useRouter();
  const pharmacyOrdersService = new PharmacyOrdersService();
  const dispatch: AppDispatch = useAppDispatch();

  useEffect(() => {
    (async () => {
      if (router.query?.orderId) {
        let orderId: any = router.query?.orderId;
        let result = await pharmacyOrdersService.getOrders({ orderId: orderId });
        let approvalInfo = await ordersService.getApprovalLog(orderId);
        dispatch(addActiveCancelOrder(result));
        dispatch(addApprovalInfoToOrder(approvalInfo.data.approvalList));
      }
    })();


  },[router.query]);
  
  useEffect(() => {
    
    return () => {
      dispatch(addActiveCancelOrder({}));
      dispatch(addActiveOrder({}));
      dispatch(addApprovalInfoToOrder({}));
    };
  },[]);

  return (
    <Fragment>
      <PharmacyCancelProgress />
    </Fragment>
  );
};
export default PharmacyCancelProgressPage;
