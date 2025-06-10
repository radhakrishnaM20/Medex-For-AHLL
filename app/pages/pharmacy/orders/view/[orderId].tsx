import { useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import { addActiveOrder, addDiscountToOrder, addProductsToOrder, addSelectedLineItems } from "../../../../redux/slices/pharmacyorders";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import OrderViewComponent from "../../../../components/Pharmacy/View";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { AppDispatch, RootState } from "../../../../redux/store";
import iamService from "../../../../services/iam.service";
import { PREFERENCE_TYPES } from "../../../../constants";
import { MedexOrderStatus } from "../../../../models/MedexOrder";

const OrderViewPage = () => {
    const router: NextRouter = useRouter();
    const { orderId }: any = router.query;
    // state variables
    const dispatch: AppDispatch = useAppDispatch();
    const getScopes = useAppSelector((state: RootState) => state.preferences);
    // component variables 
    const pharmacyOrdersService = new PharmacyOrdersService();

    useEffect(() => {
        (async () => {
            let result: any = await pharmacyOrdersService.getOrders({orderId: orderId,});
            if (result.status === "new") {
                router.push(`/pharmacy/orders/create?orderId=${result.orderId}`);
            } else {
                if (result?.discountInfo && Object.keys(result?.discountInfo).length > 0) {
                    if (result.discountInfo.planName === "Discretionary Discount") {
                        dispatch(addDiscountToOrder(result.discountInfo));
                    } else {
                        let discount: any = await iamService.getDiscountPlanInfo(result.discountInfo.planId);
                        dispatch(addDiscountToOrder({...discount.data.discountPlan, discountStatus: result.discountInfo.discountStatus}));
                    }
                };
                dispatch(addActiveOrder(result));
            }
          })();

        // clean up function
        return () => {
            dispatch(addActiveOrder({}));
            dispatch(addSelectedLineItems([]));
            dispatch(addDiscountToOrder({}));
            dispatch(addProductsToOrder([]));
        }
    },[]);

    useEffect(() => {
        if (getScopes && Array.isArray(getScopes)) {
            let pharmacyScopes = getScopes.filter((item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS);
            let ordersEnabled = pharmacyScopes[0].preferenceInfo.pharmacy;
            if (ordersEnabled) {
                if (!ordersEnabled.createOrder.config.isPharmacyViewTransactionEnable) {
                    router.back();
                }
            } else {
                router.back();
            }
        }
    },[getScopes]);

    return <OrderViewComponent />
};

export default OrderViewPage;