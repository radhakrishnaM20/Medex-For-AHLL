import { NextRouter, useRouter } from "next/router";
import OrderViewComponent from "../../../../components/Pharmacy/View";
import { useEffect } from "react";
import { AppDispatch } from "../../../../redux/store";
import { useAppDispatch } from "../../../../redux/hooks";
import { addActiveOrder, addSelectedLineItems } from "../../../../redux/slices/pharmacyorders";

const OrderViewPage = () => {
    const router: NextRouter = useRouter();
    const { orderId }: any = router.query;
    const dispatch: AppDispatch = useAppDispatch();

    useEffect(() => {

        // clean up function
        return () => {
            dispatch(addActiveOrder({}));
            dispatch(addSelectedLineItems([]));
        }
    },[]);

    return (
        <><OrderViewComponent orderId={orderId} /></>
    );
};

export default OrderViewPage;