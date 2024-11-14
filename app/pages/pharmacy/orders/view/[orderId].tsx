import { useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import { addActiveOrder, addProductsToOrder, addSelectedLineItems } from "../../../../redux/slices/pharmacyorders";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import OrderViewComponent from "../../../../components/Pharmacy/View";
import { useAppDispatch } from "../../../../redux/hooks";
import { AppDispatch } from "../../../../redux/store";

const OrderViewPage = () => {
    const router: NextRouter = useRouter();
    const { orderId }: any = router.query;
    const dispatch: AppDispatch = useAppDispatch();
    const pharmacyOrdersService = new PharmacyOrdersService();

    useEffect(() => {
        (async () => {
            let result: any = await pharmacyOrdersService.getOrders({orderId: orderId,});
            dispatch(addActiveOrder(result));
          })();

        // clean up function
        return () => {
            dispatch(addActiveOrder({}));
            dispatch(addSelectedLineItems([]));
            dispatch(addProductsToOrder([]));
        }
    },[]);

    return <OrderViewComponent />
};

export default OrderViewPage;