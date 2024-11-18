import { useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import { addActiveOrder, addDiscountToOrder, addProductsToOrder, addSelectedLineItems } from "../../../../redux/slices/pharmacyorders";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import OrderViewComponent from "../../../../components/Pharmacy/View";
import { useAppDispatch } from "../../../../redux/hooks";
import { AppDispatch } from "../../../../redux/store";
import iamService from "../../../../services/iam.service";

const OrderViewPage = () => {
    const router: NextRouter = useRouter();
    const { orderId }: any = router.query;
    const dispatch: AppDispatch = useAppDispatch();
    const pharmacyOrdersService = new PharmacyOrdersService();

    useEffect(() => {
        (async () => {
            let result: any = await pharmacyOrdersService.getOrders({orderId: orderId,});
            if (Object.keys(result.discountInfo).length > 0) {
                if (result.discountInfo.planName === "Discretionary Discount") {
                    dispatch(addDiscountToOrder(result.discountInfo));
                } else {
                    let discount: any = await iamService.getDiscountPlanInfo(result.discountInfo.planId);
                    dispatch(addDiscountToOrder({...discount.data.discountPlan, discountStatus: result.discountInfo.discountStatus}));
                }
            };
            dispatch(addActiveOrder(result));
          })();

        // clean up function
        return () => {
            dispatch(addActiveOrder({}));
            dispatch(addSelectedLineItems([]));
            dispatch(addDiscountToOrder({}));
            dispatch(addProductsToOrder([]));
        }
    },[]);

    return <OrderViewComponent />
};

export default OrderViewPage;