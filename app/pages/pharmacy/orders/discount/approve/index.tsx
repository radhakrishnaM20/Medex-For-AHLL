import { useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import OrderDiscountPendingView from "../../../../../components/Pharmacy/View/Discount-Approval/OrderDiscountPendingView";
import PharmacyOrdersService from "../../../../../services/pharmacyOrders.service";
import { useAppDispatch } from "../../../../../redux/hooks";
import { AppDispatch } from "../../../../../redux/store";
import { addActiveOrder, addApprovalInfoToOrder } from "../../../../../redux/slices/pharmacyorders";
import ordersService from "../../../../../services/orders.service";

const DiscountApprovalView = () => {
    const router: NextRouter = useRouter();
    const pharmacyOrderService = new PharmacyOrdersService();
    const dispatch: AppDispatch = useAppDispatch();


    useEffect(() => {
        if (router.query.orderId) {
            (async () => {
                let orderId: any = router.query.orderId;
                let result: any = await pharmacyOrderService.getOrders({ orderId: orderId });
                let approvalInfo = await ordersService.getApprovalLog(orderId);
                dispatch(addActiveOrder(result));
                dispatch(addApprovalInfoToOrder(approvalInfo.data.approvalList));
            })();
        }
        
        // clean-up function
        return () => {
            dispatch(addActiveOrder({}));
            dispatch(addApprovalInfoToOrder({}));
        }
    },[router.query]);


    return (
        <div className="bg-background h-full p-2">
            <OrderDiscountPendingView />
        </div>
    )
};

export default DiscountApprovalView;